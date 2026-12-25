import type { ConfigBlock, ConfigModel, ModeFrame } from './types';

const INTERFACE_PREFIX_MAP: Array<[RegExp, string]> = [
  [/^(?:gigabitethernet|gigabiteth|gigabit|gigeth|gig|gi|g)(\d+(?:\/\d+)*(?:\.\d+)?)$/i, 'GigabitEthernet'],
  [/^(?:fastethernet|fasteth|fast|fa|f)(\d+(?:\/\d+)*(?:\.\d+)?)$/i, 'FastEthernet'],
  [/^(?:tengigabitethernet|tengig|ten|te)(\d+(?:\/\d+)*(?:\.\d+)?)$/i, 'TenGigabitEthernet'],
  [/^(?:ethernet|eth|e)(\d+(?:\/\d+)*(?:\.\d+)?)$/i, 'Ethernet'],
  [/^(?:serial|ser|se|s)(\d+(?:\/\d+)*(?:\.\d+)?)$/i, 'Serial'],
  [/^(?:loopback|loop|lo)(\d+)$/i, 'Loopback'],
  [/^(?:port-channel|portchannel|po)(\d+)$/i, 'Port-channel'],
  [/^(?:tunnel|tun|tu)(\d+)$/i, 'Tunnel'],
  [/^(?:vlan|vl)(\d+)$/i, 'Vlan'],
  [/^(?:mgmt|management)(\d+(?:\/\d+)*)$/i, 'Management'],
];

/**
 * Normalizes Cisco interface abbreviations (e.g. 'g0/1', 'gi0/1.50', 'po1', 'lo0', 'tu0')
 * into canonical full IOS names ('GigabitEthernet0/1', 'GigabitEthernet0/1.50', 'Port-channel1').
 */
export function normalizeInterfaceName(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return cleaned;
  for (const [pattern, canonical] of INTERFACE_PREFIX_MAP) {
    const match = cleaned.match(pattern);
    if (match) {
      return `${canonical}${match[1]}`;
    }
  }
  return cleaned;
}

/**
 * Normalizes a block header (e.g. 'interface g0/1' -> 'interface GigabitEthernet0/1',
 * 'int range g0/1' left trimmed, 'router ospf 1' lowercased command keyword).
 */
export function normalizeBlockHeader(header: string): string {
  const trimmed = header.trim().replace(/\s+/g, ' ');
  const ifMatch = trimmed.match(/^interface\s+(.+)$/i);
  if (ifMatch) {
    return `interface ${normalizeInterfaceName(ifMatch[1])}`;
  }
  const afIfMatch = trimmed.match(/^af-interface\s+(.+)$/i);
  if (afIfMatch) {
    const target = afIfMatch[1].trim();
    return target.toLowerCase() === 'default'
      ? 'af-interface default'
      : `af-interface ${normalizeInterfaceName(target)}`;
  }
  return trimmed;
}

/**
 * Normalizes interface tokens appearing inside a config command or line.
 */
export function normalizeCommandInterfaces(line: string): string {
  return line
    .trim()
    .replace(/\s+/g, ' ')
    .replace(
      /\b(source-interface|passive-interface|tunnel source|ip nhrp redirect|ip nhrp shortcut)\s+((?:gi|gig|g|fa|f|te|se|lo|po|tu|vl|eth|e)\S*)/gi,
      (_m, kw: string, intf: string) => `${kw} ${normalizeInterfaceName(intf)}`
    );
}

function isBlockStartLine(trimmed: string): boolean {
  return /^(?:interface|router|ip\s+access-list|ipv6\s+access-list|route-map|line|vlan\s+\d+|vrf\s+definition|ip\s+vrf|ip\s+dhcp\s+pool|ipv6\s+dhcp\s+pool|control-plane|policy-map|class-map|ip\s+sla\s+\d+|wlan|wireless\s+(?:profile\s+policy|tag\s+policy)|ap\s+[0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4}|telemetry\s+ietf\s+subscription|crypto\s+(?:ikev2|isakmp|ipsec|map)|flow\s+(?:record|exporter|monitor)|tacacs\s+server|radius\s+server|ipv6\s+nd\s+raguard\s+policy|ipv6\s+dhcp\s+guard\s+policy|key\s+chain|ipv6\s+router|redundancy)\b/i.test(
    trimmed
  );
}

function isSubBlockStart(parentHeader: string, trimmed: string): boolean {
  if (/^router\s+(?:bgp|eigrp|ospfv3)\b/i.test(parentHeader) || /^vrf\s+definition\b/i.test(parentHeader)) {
    return /^address-family\b/i.test(trimmed);
  }
  if (/^policy-map\b/i.test(parentHeader)) {
    return /^class\s+/i.test(trimmed);
  }
  if (/^crypto\s+ikev2\s+keyring\b/i.test(parentHeader)) {
    return /^peer\s+/i.test(trimmed);
  }
  if (/^key\s+chain\b/i.test(parentHeader)) {
    return /^key\s+\d+/i.test(trimmed);
  }
  return false;
}

function isLevel3BlockStart(subHeader: string, trimmed: string): boolean {
  if (/^address-family\b/i.test(subHeader)) {
    return /^(?:af-interface|topology)\s+/i.test(trimmed);
  }
  return false;
}

function isSubBlockEnd(trimmed: string): boolean {
  return /^exit-address-family$/i.test(trimmed);
}

function isLevel3BlockEnd(trimmed: string): boolean {
  return /^(?:exit-af-interface|exit-af-topology)$/i.test(trimmed);
}

function cloneBlock(block: ConfigBlock): ConfigBlock {
  return {
    header: block.header,
    lines: [...block.lines],
    ...(block.subBlocks ? { subBlocks: block.subBlocks.map(cloneBlock) } : {}),
  };
}

export function cloneConfigModel(model: ConfigModel): ConfigModel {
  return {
    hostname: model.hostname,
    globalLines: [...model.globalLines],
    blocks: model.blocks.map(cloneBlock),
  };
}

/**
 * Parses a raw Cisco IOS/IOS-XE running-config string into a structured ConfigModel
 * supporting top-level global lines, standard indented blocks, and nested sub-blocks
 * (BGP/EIGRP/VRF address-families, EIGRP af-interface/topology, policy-map class).
 */
export function parseRunningConfig(rawConfig: string): ConfigModel {
  const rawLines = rawConfig.replace(/\r\n/g, '\n').split('\n');
  let hostname = 'Router';
  const globalLines: string[] = [];
  const blocks: ConfigBlock[] = [];

  let currentBlock: ConfigBlock | null = null;
  let currentSubBlock: ConfigBlock | null = null;
  let currentL3Block: ConfigBlock | null = null;

  const flushL3 = () => {
    if (currentL3Block && currentSubBlock) {
      currentSubBlock.subBlocks = currentSubBlock.subBlocks ?? [];
      currentSubBlock.subBlocks.push(currentL3Block);
      currentL3Block = null;
    }
  };

  const flushSub = () => {
    flushL3();
    if (currentSubBlock && currentBlock) {
      currentBlock.subBlocks = currentBlock.subBlocks ?? [];
      currentBlock.subBlocks.push(currentSubBlock);
      currentSubBlock = null;
    }
  };

  const flushBlock = () => {
    flushSub();
    if (currentBlock) {
      blocks.push(currentBlock);
      currentBlock = null;
    }
  };

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    const isIndented = /^\s+/.test(rawLine);

    if (!trimmed || trimmed === '!') {
      if (trimmed === '!' && !isIndented && currentBlock) {
        flushBlock();
      }
      continue;
    }

    if (trimmed.startsWith('!')) {
      continue;
    }

    if (!isIndented) {
      if (trimmed.toLowerCase() === 'end') {
        flushBlock();
        continue;
      }

      const hostMatch = trimmed.match(/^hostname\s+(\S+)$/i);
      if (hostMatch) {
        flushBlock();
        hostname = hostMatch[1];
        globalLines.push(`hostname ${hostname}`);
        continue;
      }

      flushBlock();

      if (isBlockStartLine(trimmed)) {
        // Avoid treating standalone one-line commands like "vlan internal allocation policy"
        // or "ip sla schedule ..." or "ip sla 10" cleanly:
        if (/^vlan\s+internal\b/i.test(trimmed) || /^ip\s+sla\s+schedule\b/i.test(trimmed)) {
          globalLines.push(trimmed);
          continue;
        }
        currentBlock = {
          header: normalizeBlockHeader(trimmed),
          lines: [],
        };
      } else {
        globalLines.push(trimmed);
      }
      continue;
    }

    // Indented line inside a block
    if (!currentBlock) {
      globalLines.push(trimmed);
      continue;
    }

    if (currentL3Block) {
      if (isLevel3BlockEnd(trimmed)) {
        currentL3Block.lines.push(trimmed);
        flushL3();
        continue;
      }
      if (currentSubBlock && isLevel3BlockStart(currentSubBlock.header, trimmed)) {
        flushL3();
        currentL3Block = { header: normalizeBlockHeader(trimmed), lines: [] };
        continue;
      }
      if (isSubBlockEnd(trimmed)) {
        flushL3();
        currentSubBlock!.lines.push(trimmed);
        flushSub();
        continue;
      }
      currentL3Block.lines.push(trimmed);
      continue;
    }

    if (currentSubBlock) {
      if (isSubBlockEnd(trimmed)) {
        currentSubBlock.lines.push(trimmed);
        flushSub();
        continue;
      }
      if (isLevel3BlockStart(currentSubBlock.header, trimmed)) {
        currentL3Block = { header: normalizeBlockHeader(trimmed), lines: [] };
        continue;
      }
      if (isSubBlockStart(currentBlock.header, trimmed)) {
        flushSub();
        currentSubBlock = { header: normalizeBlockHeader(trimmed), lines: [] };
        continue;
      }
      currentSubBlock.lines.push(trimmed);
      continue;
    }

    if (isSubBlockStart(currentBlock.header, trimmed)) {
      currentSubBlock = { header: normalizeBlockHeader(trimmed), lines: [] };
      continue;
    }

    currentBlock.lines.push(trimmed);
  }

  flushBlock();

  return { hostname, globalLines, blocks };
}

function renderBlock(block: ConfigBlock, indentLevel = 0): string[] {
  const indent = ' '.repeat(indentLevel);
  const childIndent = ' '.repeat(indentLevel + 1);
  const out: string[] = [`${indent}${block.header}`];

  const trailingExitLines: string[] = [];
  for (const line of block.lines) {
    if (/^exit-(?:address-family|af-interface|af-topology)$/i.test(line)) {
      trailingExitLines.push(line);
    } else {
      out.push(`${childIndent}${line}`);
    }
  }

  if (block.subBlocks && block.subBlocks.length > 0) {
    for (const sub of block.subBlocks) {
      out.push(...renderBlock(sub, indentLevel + 1));
    }
  }

  for (const exitLine of trailingExitLines) {
    out.push(`${childIndent}${exitLine}`);
  }

  return out;
}

/**
 * Renders a ConfigModel back into canonical Cisco IOS running-config text.
 */
export function renderRunningConfig(model: ConfigModel): string {
  const lines: string[] = ['!'];
  for (const gl of model.globalLines) {
    lines.push(gl);
  }
  if (model.globalLines.length > 0) {
    lines.push('!');
  }
  for (const block of model.blocks) {
    lines.push(...renderBlock(block, 0));
    lines.push('!');
  }
  lines.push('end');
  return lines.join('\n');
}

function findOrCreateBlock(container: ConfigBlock[], rawHeader: string): ConfigBlock {
  const normalized = normalizeBlockHeader(rawHeader);
  const lower = normalized.toLowerCase();
  let existing = container.find((b) => b.header.toLowerCase() === lower);
  if (!existing) {
    existing = { header: normalized, lines: [] };
    container.push(existing);
  }
  return existing;
}

/**
 * Locates an existing block by header (case-insensitive, interface-normalized)
 * anywhere in top-level blocks or nested sub-blocks.
 */
export function findBlock(model: ConfigModel, headerPattern: string): ConfigBlock | undefined {
  const normalized = normalizeBlockHeader(headerPattern);
  const targetLower = normalized.toLowerCase();

  let regex: RegExp | null = null;
  if (/[\\^$.*+?()[\]{}|]/.test(headerPattern)) {
    try {
      regex = new RegExp(headerPattern, 'i');
    } catch {
      regex = null;
    }
  }

  const matches = (blockHeader: string): boolean => {
    const bh = normalizeBlockHeader(blockHeader);
    if (bh.toLowerCase() === targetLower) return true;
    if (bh.toLowerCase().startsWith(targetLower)) return true;
    if (regex && (regex.test(blockHeader) || regex.test(bh))) return true;
    return false;
  };

  const search = (blocks: ConfigBlock[]): ConfigBlock | undefined => {
    for (const block of blocks) {
      if (matches(block.header)) return block;
      if (block.subBlocks) {
        const nested = search(block.subBlocks);
        if (nested) return nested;
      }
    }
    return undefined;
  };

  return search(model.blocks);
}

/**
 * Collects all lines belonging to a block (including nested sub-blocks when `includeSubBlocks` is true).
 */
export function collectBlockLines(block: ConfigBlock, includeSubBlocks = true): string[] {
  const out = [...block.lines];
  if (includeSubBlocks && block.subBlocks) {
    for (const sub of block.subBlocks) {
      out.push(sub.header);
      out.push(...collectBlockLines(sub, true));
    }
  }
  return out;
}

/**
 * Single-value replacement rules for Cisco IOS lines so executing e.g.
 * `ip address 10.1.1.1 255.255.255.0` replaces the prior `ip address ...` line
 * instead of duplicating it.
 */
const SINGLETON_PREFIX_RULES: RegExp[] = [
  /^hostname\s+/i,
  /^description\s+/i,
  /^ip\s+address\s+/i,
  /^ip\s+mtu\s+/i,
  /^mtu\s+/i,
  /^speed\s+/i,
  /^duplex\s+/i,
  /^bandwidth\s+/i,
  /^delay\s+/i,
  /^router-id\s+/i,
  /^bgp\s+router-id\s+/i,
  /^ip\s+ospf\s+network\s+/i,
  /^ip\s+ospf\s+hello-interval\s+/i,
  /^ip\s+ospf\s+dead-interval\s+/i,
  /^ip\s+ospf\s+cost\s+/i,
  /^ip\s+ospf\s+priority\s+/i,
  /^ip\s+ospf\s+authentication-key\s+/i,
  /^ip\s+ospf\s+message-digest-key\s+\d+\s+/i,
  /^ip\s+ospf\s+\d+\s+area\s+/i,
  /^ipv6\s+ospf\s+\d+\s+area\s+/i,
  /^switchport\s+mode\s+/i,
  /^switchport\s+access\s+vlan\s+/i,
  /^switchport\s+voice\s+vlan\s+/i,
  /^switchport\s+trunk\s+native\s+vlan\s+/i,
  /^switchport\s+trunk\s+encapsulation\s+/i,
  /^switchport\s+trunk\s+allowed\s+vlan\s+(?!add\b|remove\b|except\b)/i,
  /^channel-group\s+\d+\s+/i,
  /^spanning-tree\s+vlan\s+[\d,-]+\s+priority\s+/i,
  /^spanning-tree\s+vlan\s+[\d,-]+\s+root\s+/i,
  /^standby\s+\d+\s+ip\s+/i,
  /^standby\s+\d+\s+priority\s+/i,
  /^standby\s+\d+\s+timers\s+/i,
  /^standby\s+\d+\s+track\s+/i,
  /^ip\s+policy\s+route-map\s+/i,
  /^ip\s+access-group\s+\S+\s+(in|out)$/i,
  /^ip\s+hello-interval\s+eigrp\s+\d+\s+/i,
  /^ip\s+hold-time\s+eigrp\s+\d+\s+/i,
  /^encapsulation\s+dot1q\s+/i,
  /^vrf\s+forwarding\s+/i,
  /^ip\s+vrf\s+forwarding\s+/i,
  /^tunnel\s+source\s+/i,
  /^tunnel\s+destination\s+/i,
  /^tunnel\s+mode\s+/i,
  /^tunnel\s+key\s+/i,
  /^tunnel\s+protection\s+ipsec\s+/i,
  /^ip\s+nhrp\s+network-id\s+/i,
  /^ip\s+nhrp\s+authentication\s+/i,
  /^ip\s+nhrp\s+holdtime\s+/i,
  /^rd\s+/i,
  /^metric\s+weights\s+/i,
  /^variance\s+/i,
  /^maximum-paths\s+/i,
  /^distance\s+eigrp\s+/i,
  /^distance\s+ospf\s+/i,
  /^bfd\s+interval\s+/i,
  /^ip\s+summary-address\s+eigrp\s+\d+\s+/i,
  /^summary-address\s+/i,
  /^default-router\s+/i,
  /^dns-server\s+/i,
  /^network\s+\d+\.\d+\.\d+\.\d+\s+\d+\.\d+\.\d+\.\d+$/i, // DHCP pool network
  /^set\s+local-preference\s+/i,
  /^set\s+metric\s+/i,
  /^set\s+tag\s+/i,
  /^set\s+ip\s+next-hop\s+/i,
  /^match\s+ip\s+address\s+/i,
  /^service-policy\s+(input|output)\s+/i,
  /^transport\s+input\s+/i,
  /^ip\s+ssh\s+version\s+/i,
  /^logging\s+trap\s+/i,
  /^logging\s+source-interface\s+/i,
  /^ip\s+domain-name\s+/i,
  /^ip\s+domain\s+name\s+/i,
  /^name\s+/i,
  /^state\s+/i,
  /^power\s+inline\s+/i,
  /^switchport\s+port-security\s+maximum\s+/i,
  /^aaa\s+authentication\s+login\s+default\s+/i,
  /^pre-shared-key\s+/i,
  /^mode\s+(?:transport|tunnel)$/i,
];

function getTargetLineList(model: ConfigModel, modeStack: ModeFrame[]): string[] {
  const top = modeStack[modeStack.length - 1];
  if (!top || top.mode === 'global-config') {
    return model.globalLines;
  }

  if (!top.context) {
    return model.globalLines;
  }

  const topBlock = findOrCreateBlock(model.blocks, top.context);
  if (!top.subContext) {
    return topBlock.lines;
  }

  topBlock.subBlocks = topBlock.subBlocks ?? [];
  const subBlock = findOrCreateBlock(topBlock.subBlocks, top.subContext);
  if (!top.nestedContext) {
    return subBlock.lines;
  }

  subBlock.subBlocks = subBlock.subBlocks ?? [];
  const l3Block = findOrCreateBlock(subBlock.subBlocks, top.nestedContext);
  return l3Block.lines;
}

function removeMatchingLine(lines: string[], targetCmd: string): boolean {
  const targetLower = targetCmd.trim().toLowerCase().replace(/\s+/g, ' ');
  const targetTokens = targetLower.split(' ');
  const beforeLen = lines.length;

  // Special handling for `no switchport trunk allowed vlan add X`
  const remAllowedMatch = targetLower.match(/^switchport\s+trunk\s+allowed\s+vlan\s+remove\s+([\d,-]+)$/);
  if (remAllowedMatch) {
    // Treated as additive mutation elsewhere
    return false;
  }

  // Exact match or prefix match (e.g. `no ip route 0.0.0.0 0.0.0.0` or `no neighbor 1.2.3.4 next-hop-self`)
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const lineLower = lines[i].trim().toLowerCase().replace(/\s+/g, ' ');
    if (lineLower === targetLower) {
      lines.splice(i, 1);
      continue;
    }
    // Match `no passive-interface GigabitEthernet0/0` against `passive-interface GigabitEthernet0/0`
    // or `no ip access-group ACL-1 in` against `ip access-group ACL-1 in`
    // or `no ip ospf mtu-ignore` against `ip ospf mtu-ignore`
    if (
      targetTokens.length >= 2 &&
      lineLower.startsWith(`${targetLower} `) &&
      !targetLower.startsWith('access-list ') &&
      !targetLower.startsWith('ip prefix-list ') &&
      !targetLower.startsWith('permit ') &&
      !targetLower.startsWith('deny ')
    ) {
      lines.splice(i, 1);
      continue;
    }
    // Match ACL sequence number deletion: `no 10` removes line starting with `10 `
    if (/^\d+$/.test(targetLower) && lineLower.startsWith(`${targetLower} `)) {
      lines.splice(i, 1);
    }
  }

  return lines.length !== beforeLen;
}

function upsertLine(lines: string[], cmd: string, mode: ModeFrame['mode']): void {
  const normalized = cmd.trim().replace(/\s+/g, ' ');
  const lower = normalized.toLowerCase();

  // Handle `no shutdown` / `shutdown`
  if (lower === 'shutdown') {
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      if (lines[i].trim().toLowerCase() === 'no shutdown') lines.splice(i, 1);
    }
    if (!lines.some((l) => l.trim().toLowerCase() === 'shutdown')) {
      lines.push('shutdown');
    }
    return;
  }

  // Handle `ip nat inside` / `ip nat outside` mutual exclusion
  if (lower === 'ip nat inside' || lower === 'ip nat outside') {
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      const l = lines[i].trim().toLowerCase();
      if (l === 'ip nat inside' || l === 'ip nat outside') lines.splice(i, 1);
    }
    lines.push(normalized);
    return;
  }

  // Handle `switchport trunk allowed vlan add <list>`
  const vlanAddMatch = normalized.match(/^switchport\s+trunk\s+allowed\s+vlan\s+add\s+([\d,\-\s]+)$/i);
  if (vlanAddMatch) {
    const newVlans = parseVlanList(vlanAddMatch[1]);
    const idx = lines.findIndex((l) =>
      /^switchport\s+trunk\s+allowed\s+vlan\s+(?!add\b|remove\b)/i.test(l.trim())
    );
    if (idx >= 0) {
      const existingStr = lines[idx].trim().replace(/^switchport\s+trunk\s+allowed\s+vlan\s+/i, '');
      const merged = Array.from(new Set([...parseVlanList(existingStr), ...newVlans])).sort(
        (a, b) => a - b
      );
      lines[idx] = `switchport trunk allowed vlan ${formatVlanList(merged)}`;
      return;
    }
    lines.push(normalized);
    return;
  }

  // Handle `switchport trunk allowed vlan remove <list>`
  const vlanRemMatch = normalized.match(/^switchport\s+trunk\s+allowed\s+vlan\s+remove\s+([\d,\-\s]+)$/i);
  if (vlanRemMatch) {
    const toRemove = new Set(parseVlanList(vlanRemMatch[1]));
    const idx = lines.findIndex((l) =>
      /^switchport\s+trunk\s+allowed\s+vlan\s+(?!add\b|remove\b)/i.test(l.trim())
    );
    if (idx >= 0) {
      const existingStr = lines[idx].trim().replace(/^switchport\s+trunk\s+allowed\s+vlan\s+/i, '');
      const kept = parseVlanList(existingStr).filter((v) => !toRemove.has(v));
      lines[idx] =
        kept.length > 0
          ? `switchport trunk allowed vlan ${formatVlanList(kept)}`
          : 'switchport trunk allowed vlan none';
      return;
    }
    return;
  }

  // Handle `no ip ...` negation lines explicitly kept for defaults like `no ip domain-lookup` / `no ip split-horizon`
  if (
    lower.startsWith('no ip split-horizon') ||
    lower.startsWith('no ip next-hop-self') ||
    lower.startsWith('no ip domain-lookup') ||
    lower.startsWith('no ip domain lookup') ||
    lower.startsWith('no auto-summary') ||
    lower.startsWith('no synchronization') ||
    lower.startsWith('no passive-interface') ||
    lower.startsWith('no bgp ') ||
    lower.startsWith('no shutdown')
  ) {
    // Check singleton removal first
    if (lower === 'no shutdown') {
      for (let i = lines.length - 1; i >= 0; i -= 1) {
        if (lines[i].trim().toLowerCase() === 'shutdown') lines.splice(i, 1);
      }
      if (!lines.some((l) => l.trim().toLowerCase() === 'no shutdown')) {
        lines.push('no shutdown');
      }
      return;
    }
  }

  // Handle ACL lines inside std/ext NACL (keep ordered by sequence or append)
  if (mode === 'config-std-nacl' || mode === 'config-ext-nacl') {
    const seqMatch = normalized.match(/^(\d+)\s+(.+)$/);
    if (seqMatch) {
      const seqNum = Number(seqMatch[1]);
      const existingIdx = lines.findIndex((l) => l.trim().startsWith(`${seqNum} `));
      if (existingIdx >= 0) {
        lines[existingIdx] = normalized;
        return;
      }
      // Insert in numeric sequence order (using implicit 10, 20, 30... if unnumbered)
      const hasAnyExplicitSeq = lines.some((l) => /^\d+\s+/.test(l.trim()));
      const insertIdx = lines.findIndex((l, idx) => {
        const m = l.trim().match(/^(\d+)\s+/);
        const lineSeq = m ? Number(m[1]) : !hasAnyExplicitSeq ? (idx + 1) * 10 : -1;
        return lineSeq > seqNum;
      });
      if (insertIdx >= 0) {
        lines.splice(insertIdx, 0, normalized);
      } else {
        lines.push(normalized);
      }
      return;
    }
    if (!lines.some((l) => l.trim().toLowerCase() === lower)) {
      lines.push(normalized);
    }
    return;
  }

  // Handle `standby X preempt` vs `no standby X preempt`
  // Handle `neighbor X route-map Y in|out` singleton replacement per direction
  const nbrRmMatch = lower.match(/^(neighbor\s+\S+\s+route-map)\s+\S+\s+(in|out)$/);
  if (nbrRmMatch) {
    const prefix = nbrRmMatch[1];
    const dir = nbrRmMatch[2];
    const re = new RegExp(`^${escapeRegExp(prefix)}\\s+\\S+\\s+${dir}$`, 'i');
    const idx = lines.findIndex((l) => re.test(l.trim()));
    if (idx >= 0) {
      lines[idx] = normalized;
      return;
    }
  }

  // Handle `neighbor X prefix-list Y in|out` singleton replacement per direction
  const nbrPlMatch = lower.match(/^(neighbor\s+\S+\s+prefix-list)\s+\S+\s+(in|out)$/);
  if (nbrPlMatch) {
    const prefix = nbrPlMatch[1];
    const dir = nbrPlMatch[2];
    const re = new RegExp(`^${escapeRegExp(prefix)}\\s+\\S+\\s+${dir}$`, 'i');
    const idx = lines.findIndex((l) => re.test(l.trim()));
    if (idx >= 0) {
      lines[idx] = normalized;
      return;
    }
  }

  // Handle `neighbor X remote-as Y`
  const nbrAsMatch = lower.match(/^(neighbor\s+\S+\s+remote-as)\s+\d+$/);
  if (nbrAsMatch) {
    const re = new RegExp(`^${escapeRegExp(nbrAsMatch[1])}\\s+\\d+$`, 'i');
    const idx = lines.findIndex((l) => re.test(l.trim()));
    if (idx >= 0) {
      lines[idx] = normalized;
      return;
    }
  }

  // Handle `area X stub ...` / `area X nssa ...` replacement for same area
  const areaTypeMatch = lower.match(/^(area\s+\S+)\s+(stub|nssa)\b/);
  if (areaTypeMatch) {
    const re = new RegExp(`^${escapeRegExp(areaTypeMatch[1])}\\s+(?:stub|nssa)\\b`, 'i');
    const idx = lines.findIndex((l) => re.test(l.trim()));
    if (idx >= 0) {
      lines[idx] = normalized;
      return;
    }
  }

  // Handle `redistribute ospf|eigrp|bgp|connected|static` replacement
  const redistMatch = lower.match(/^(redistribute\s+(?:ospf|eigrp|bgp|rip|connected|static)(?:\s+\S+)?)\b/);
  if (redistMatch) {
    const re = new RegExp(`^${escapeRegExp(redistMatch[1])}(?:\\s|$)`, 'i');
    const idx = lines.findIndex((l) => re.test(l.trim()));
    if (idx >= 0) {
      lines[idx] = normalized;
      return;
    }
  }

  // Handle `ip ospf authentication` vs `ip ospf authentication message-digest`
  if (/^ip\s+ospf\s+authentication(?:\s+message-digest|\s+null)?$/i.test(lower)) {
    const idx = lines.findIndex((l) =>
      /^ip\s+ospf\s+authentication(?:\s+message-digest|\s+null)?$/i.test(l.trim())
    );
    if (idx >= 0) {
      lines[idx] = normalized;
      return;
    }
  }

  // Handle `ip helper-address` (allow multiple unique helper addresses, just dedupe exact)
  // Handle `ip access-group` (singleton per direction)
  const aclGrpMatch = lower.match(/^ip\s+access-group\s+\S+\s+(in|out)$/);
  if (aclGrpMatch) {
    const dir = aclGrpMatch[1];
    const re = new RegExp(`^ip\\s+access-group\\s+\\S+\\s+${dir}$`, 'i');
    const idx = lines.findIndex((l) => re.test(l.trim()));
    if (idx >= 0) {
      lines[idx] = normalized;
      return;
    }
  }

  // General singleton rules
  for (const rule of SINGLETON_PREFIX_RULES) {
    const m = normalized.match(rule);
    if (m) {
      const prefixKey = m[0].toLowerCase();
      // For `standby X` / `ip access-group`, check prefix match directly
      const idx = lines.findIndex((l) => {
        const lm = l.trim().match(rule);
        return Boolean(lm && lm[0].toLowerCase() === prefixKey);
      });
      if (idx >= 0) {
        lines[idx] = normalized;
        return;
      }
      break;
    }
  }

  // Deduplicate exact line
  if (!lines.some((l) => l.trim().toLowerCase() === lower)) {
    // Also remove exact negation counterpart (e.g. adding `passive-interface g0/0` removes `no passive-interface g0/0`)
    const negLower = `no ${lower}`;
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      if (lines[i].trim().toLowerCase() === negLower) {
        lines.splice(i, 1);
      }
    }
    lines.push(normalized);
  }
}

/**
 * Applies a configuration command inside the active mode stack, mutating `model` in place.
 * Returns any feedback string (empty string on normal silent IOS success).
 */
export function applyConfigCommand(
  model: ConfigModel,
  modeStack: ModeFrame[],
  rawCmd: string
): string {
  const top = modeStack[modeStack.length - 1];
  if (!top) return '';

  const cmd = normalizeCommandInterfaces(rawCmd.trim());
  if (!cmd) return '';

  // Global hostname update
  if (top.mode === 'global-config') {
    const hostMatch = cmd.match(/^hostname\s+(\S+)$/i);
    if (hostMatch) {
      model.hostname = hostMatch[1];
      upsertLine(model.globalLines, `hostname ${hostMatch[1]}`, top.mode);
      return '';
    }

    // `no interface ...` / `no router ...` / `no route-map ...` / `no ip access-list ...`
    const noBlockMatch = cmd.match(
      /^no\s+((?:interface|router|route-map|ip\s+access-list(?:\s+(?:standard|extended))?|ipv6\s+access-list|ip\s+dhcp\s+pool|vlan|vrf\s+definition|ip\s+vrf|ip\s+sla|policy-map|class-map|crypto\s+ipsec\s+transform-set)\s+\S.*)$/i
    );
    if (noBlockMatch) {
      const targetHdr = normalizeBlockHeader(noBlockMatch[1]).toLowerCase();
      const idx = model.blocks.findIndex(
        (b) => b.header.toLowerCase() === targetHdr || b.header.toLowerCase().endsWith(targetHdr)
      );
      if (idx >= 0) {
        model.blocks.splice(idx, 1);
        return '';
      }
    }

    // `no ip prefix-list <name> [seq N]`
    const noPlMatch = cmd.match(/^no\s+(ip\s+prefix-list\s+\S+)(?:\s+seq\s+(\d+))?/i);
    if (noPlMatch) {
      if (noPlMatch[2]) {
        const re = new RegExp(`^${escapeRegExp(noPlMatch[1])}\\s+seq\\s+${noPlMatch[2]}\\b`, 'i');
        model.globalLines = model.globalLines.filter((l) => !re.test(l.trim()));
      } else {
        removeMatchingLine(model.globalLines, noPlMatch[1]);
      }
      return '';
    }

    // `no ip route ...` exact or prefix
    const noGlobal = cmd.match(/^no\s+(.+)$/i);
    if (noGlobal) {
      removeMatchingLine(model.globalLines, noGlobal[1]);
      return '';
    }

    upsertLine(model.globalLines, cmd, top.mode);
    return '';
  }

  // Sub-modes
  const targetLines = getTargetLineList(model, modeStack);

  // Explicit `no ...` handling inside submodes
  const noMatch = cmd.match(/^no\s+(.+)$/i);
  if (noMatch) {
    const inner = noMatch[1].trim();
    const innerLower = inner.toLowerCase();

    // `no shutdown` adds explicit `no shutdown` and strips `shutdown`
    if (innerLower === 'shutdown' || innerLower === 'shut') {
      upsertLine(targetLines, 'no shutdown', top.mode);
      return '';
    }

    // Special EIGRP/OSPF/BGP negated directives that are meaningful in running-config
    if (
      innerLower.startsWith('ip split-horizon') ||
      innerLower.startsWith('ip next-hop-self') ||
      innerLower === 'auto-summary' ||
      innerLower === 'synchronization' ||
      innerLower.startsWith('passive-interface') ||
      innerLower.startsWith('neighbor ') && innerLower.endsWith(' next-hop-self') ||
      innerLower.startsWith('neighbor ') && innerLower.endsWith(' shutdown')
    ) {
      const removed = removeMatchingLine(targetLines, inner);
      // Keep explicit `no passive-interface ...`, `no ip split-horizon ...`, `no ip next-hop-self ...`
      if (
        innerLower.startsWith('passive-interface') ||
        innerLower.startsWith('ip split-horizon') ||
        innerLower.startsWith('ip next-hop-self') ||
        innerLower === 'auto-summary'
      ) {
        upsertLine(targetLines, `no ${inner}`, top.mode);
        return '';
      }
      if (removed) return '';
    }

    // Handle `no <seq>` against unnumbered ACL lines (IOS default numbering: 10, 20, 30...)
    if (
      (top.mode === 'config-ext-nacl' || top.mode === 'config-std-nacl') &&
      /^\d+$/.test(inner)
    ) {
      const removedExplicit = removeMatchingLine(targetLines, inner);
      if (!removedExplicit) {
        const seqNum = Number(inner);
        const hasAnyExplicitSeq = targetLines.some((l) => /^\d+\s+/.test(l.trim()));
        if (!hasAnyExplicitSeq && seqNum >= 10 && seqNum % 10 === 0) {
          const idx = seqNum / 10 - 1;
          if (idx >= 0 && idx < targetLines.length) {
            targetLines.splice(idx, 1);
          }
        }
      }
      return '';
    }

    // Normal removal: remove matching line(s) from targetLines
    removeMatchingLine(targetLines, inner);
    return '';
  }

  upsertLine(targetLines, cmd, top.mode);
  return '';
}

function parseVlanList(raw: string): number[] {
  const out: number[] = [];
  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (!trimmed || trimmed.toLowerCase() === 'none') continue;
    const range = trimmed.match(/^(\d+)\s*-\s*(\d+)$/);
    if (range) {
      const start = Number(range[1]);
      const end = Number(range[2]);
      for (let v = start; v <= end && v <= 4094; v += 1) out.push(v);
    } else if (/^\d+$/.test(trimmed)) {
      out.push(Number(trimmed));
    }
  }
  return out;
}

function formatVlanList(vlans: number[]): string {
  if (vlans.length === 0) return 'none';
  const sorted = Array.from(new Set(vlans)).sort((a, b) => a - b);
  const parts: string[] = [];
  let start = sorted[0];
  let end = sorted[0];
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i] === end + 1) {
      end = sorted[i];
    } else {
      parts.push(start === end ? `${start}` : `${start}-${end}`);
      start = sorted[i];
      end = sorted[i];
    }
  }
  parts.push(start === end ? `${start}` : `${start}-${end}`);
  return parts.join(',');
}

export function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
