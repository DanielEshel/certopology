import type { OsDialect } from './protocol';

export interface DialectAdaptContext {
  isRoutedPortByInterface?: Record<string, boolean>;
}

export interface DialectAdaptResult {
  lines: string[];
  notes: string[];
}

const LOGICAL_INTF_RE = /^(Loopback|Lo|Vlan|Tunnel|Tu|Null|Port-channel|Po|BDI|BVI)/i;
const ETHERNET_INTF_RE = /^(Ethernet|Eth|FastEthernet|Fa|GigabitEthernet|Gi|TenGigabitEthernet|Te)/i;

interface InterfaceBlock {
  headerIndex: number;
  intfName: string;
  bodyIndices: number[];
}

/**
 * Adapts rendered Cisco CLI configuration lines to the target node's discovered OS dialect.
 */
export function adaptConfigLinesForDialect(
  inputLines: string[],
  dialect: OsDialect,
  context?: DialectAdaptContext,
): DialectAdaptResult {
  const notes: string[] = [];

  if (
    dialect === 'vpcs' ||
    dialect === 'linux' ||
    dialect === 'frr' ||
    dialect === 'unknown'
  ) {
    return { lines: [...inputLines], notes };
  }

  // First pass: line-level & VRF-block translations
  const stage1: string[] = [];
  let inLegacyVrfDef = false;

  for (const rawLine of inputLines) {
    const trimmed = rawLine.trim();
    const indent = rawLine.match(/^(\s*)/)?.[1] ?? '';

    if (dialect === 'cisco-ios-12') {
      const vrfDefMatch = trimmed.match(/^vrf\s+definition\s+(\S+)/i);
      if (vrfDefMatch) {
        inLegacyVrfDef = true;
        stage1.push(`ip vrf ${vrfDefMatch[1]}`);
        notes.push(`Translated "vrf definition ${vrfDefMatch[1]}" -> "ip vrf ${vrfDefMatch[1]}" for IOS 12.`);
        continue;
      }
      if (inLegacyVrfDef) {
        if (/^address-family\s+ipv4/i.test(trimmed) || /^exit-address-family/i.test(trimmed)) {
          continue;
        }
        if (!/^\s+/.test(rawLine) && trimmed !== '!') {
          inLegacyVrfDef = false;
        }
      }
      const vrfFwdMatch = trimmed.match(/^vrf\s+forwarding\s+(\S+)/i);
      if (vrfFwdMatch) {
        stage1.push(`${indent}ip vrf forwarding ${vrfFwdMatch[1]}`);
        notes.push(`Translated "vrf forwarding ${vrfFwdMatch[1]}" -> "ip vrf forwarding ${vrfFwdMatch[1]}" for IOS 12.`);
        continue;
      }
      const namedEigrpMatch = trimmed.match(/^router\s+eigrp\s+([A-Za-z][A-Za-z0-9_-]*)$/i);
      if (namedEigrpMatch) {
        notes.push(
          `Named EIGRP ("router eigrp ${namedEigrpMatch[1]}") is not supported on IOS 12.4 — classic "router eigrp <ASN>" is required.`,
        );
      }
    }

    if (dialect === 'cisco-ios-xe') {
      if (/^switchport\s+trunk\s+encapsulation\s+dot1q$/i.test(trimmed)) {
        notes.push('Stripped "switchport trunk encapsulation dot1q" on IOS-XE router.');
        continue;
      }
      if (/^no\s+ip\s+domain-lookup$/i.test(trimmed)) {
        stage1.push(`${indent}no ip domain lookup`);
        continue;
      }
      if (/^ip\s+cef$/i.test(trimmed)) {
        notes.push('Skipped standalone "ip cef" (always enabled on IOS-XE).');
        continue;
      }
      if (/^switchport\b/i.test(trimmed)) {
        notes.push(`Note: L2 command "${trimmed}" is not supported on router-only IOS-XE.`);
      }
    }

    if (dialect === 'cisco-nxos') {
      const vrfFwdMatch = trimmed.match(/^(?:ip\s+)?vrf\s+forwarding\s+(\S+)/i);
      if (vrfFwdMatch) {
        stage1.push(`${indent}vrf member ${vrfFwdMatch[1]}`);
        notes.push(`Translated VRF forwarding -> "vrf member ${vrfFwdMatch[1]}" for NX-OS.`);
        continue;
      }
      if (/^write\s+memory$/i.test(trimmed) || /^wr\s+mem$/i.test(trimmed)) {
        stage1.push('copy running-config startup-config');
        notes.push('Translated "write memory" -> "copy running-config startup-config" for NX-OS.');
        continue;
      }
    }

    stage1.push(rawLine);
  }

  // Second pass: interface-block analysis (no switchport, dot1q encap, serial-on-ethernet guard)
  const blocks: InterfaceBlock[] = [];
  let currentBlock: InterfaceBlock | null = null;

  for (let i = 0; i < stage1.length; i++) {
    const line = stage1[i];
    const trimmed = line.trim();
    const intfMatch = trimmed.match(/^interface\s+(\S+)/i);
    if (intfMatch) {
      currentBlock = { headerIndex: i, intfName: intfMatch[1], bodyIndices: [] };
      blocks.push(currentBlock);
      continue;
    }
    if (currentBlock) {
      if (/^\s+/.test(line)) {
        currentBlock.bodyIndices.push(i);
      } else {
        currentBlock = null;
      }
    }
  }

  const insertAfter = new Map<number, string[]>();
  const insertBefore = new Map<number, string[]>();
  const skipIndices = new Set<number>();

  for (const block of blocks) {
    const isLogical = LOGICAL_INTF_RE.test(block.intfName);
    const isEthernet = ETHERNET_INTF_RE.test(block.intfName);
    const bodyLines = block.bodyIndices.map((idx) => stage1[idx].trim());

    const hasIpAddr =
      bodyLines.some((l) => /^(?:ip|ipv6)\s+address\b/i.test(l)) ||
      Boolean(context?.isRoutedPortByInterface?.[block.intfName]);
    const hasNoSwitchport = bodyLines.some((l) => /^no\s+switchport$/i.test(l));
    const trunkIdxInBody = bodyLines.findIndex((l) => /^switchport\s+mode\s+trunk$/i.test(l));
    const hasDot1qEncap = bodyLines.some((l) =>
      /^switchport\s+trunk\s+encapsulation\s+dot1q$/i.test(l),
    );

    // L2/L3 Switch & NX-OS: insert "no switchport" for routed physical ports
    if (
      (dialect === 'cisco-ios-15-l2' || dialect === 'cisco-nxos') &&
      !isLogical &&
      hasIpAddr &&
      !hasNoSwitchport
    ) {
      const list = insertAfter.get(block.headerIndex) ?? [];
      list.push(' no switchport');
      insertAfter.set(block.headerIndex, list);
      notes.push(`Inserted "no switchport" on routed interface ${block.intfName} (${dialect}).`);
    }

    // L2/L3 Switch: ensure "switchport trunk encapsulation dot1q" precedes "switchport mode trunk"
    if (dialect === 'cisco-ios-15-l2' && trunkIdxInBody !== -1 && !hasDot1qEncap) {
      const targetIdx = block.bodyIndices[trunkIdxInBody];
      const list = insertBefore.get(targetIdx) ?? [];
      list.push(' switchport trunk encapsulation dot1q');
      insertBefore.set(targetIdx, list);
      notes.push(`Inserted "switchport trunk encapsulation dot1q" before trunk mode on ${block.intfName}.`);
    }

    // Serial-only commands on Ethernet interface guard
    if (isEthernet) {
      for (const idx of block.bodyIndices) {
        const t = stage1[idx].trim();
        if (/^clock\s+rate\b/i.test(t) || /^encapsulation\s+(hdlc|ppp)\b/i.test(t)) {
          skipIndices.add(idx);
          notes.push(`Skipped serial-only command "${t}" on Ethernet interface ${block.intfName}.`);
        }
      }
    }
  }

  const finalLines: string[] = [];
  for (let i = 0; i < stage1.length; i++) {
    if (skipIndices.has(i)) continue;
    const before = insertBefore.get(i);
    if (before) finalLines.push(...before);
    finalLines.push(stage1[i]);
    const after = insertAfter.get(i);
    if (after) finalLines.push(...after);
  }

  return { lines: finalLines, notes };
}

/**
 * Adapts a verification command for a node's OS dialect and OS-verified interface map.
 */
export function adaptVerificationCommand(
  cmd: string,
  dialect: OsDialect,
  logicalNodeId?: string,
  osInterfaceMap?: Record<string, string>,
): string {
  let out = cmd.trim();

  if (logicalNodeId && osInterfaceMap) {
    out = out.replace(
      /\{\{\s*(?:ports\.)?([a-zA-Z0-9_-]+)\s*\}\}/g,
      (match, portKey: string) => osInterfaceMap[`${logicalNodeId}:${portKey}`] ?? match,
    );
  }

  if (dialect === 'cisco-ios-12') {
    out = out.replace(/^show\s+vrf\b/i, 'show ip vrf');
  } else if (dialect === 'cisco-nxos') {
    out = out.replace(/^show\s+ip\s+vrf\b/i, 'show vrf');
  }

  return out;
}
