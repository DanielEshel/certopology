import type { Topic } from '@/types/curriculum';
import type { LabTopologyPlan, LabZoneColor } from '@/types/lab';
import type { DeviceCapability, DeviceRole } from './capabilities';
import type { ConsoleDriverType } from './protocol';
import type {
  LabManifest,
  LabManifestLink,
  LabManifestNode,
  LabManifestObjective,
  LabManifestZone,
  LabStepMeta,
} from './labManifest';

const ZONE_COLOR_HEX: Record<LabZoneColor, string> = {
  blue: '#2563eb',
  emerald: '#059669',
  amber: '#d97706',
  violet: '#7c3aed',
  cyan: '#0891b2',
  rose: '#e11d48',
  zinc: '#52525b',
};

function mapCertification(certId: string): 'CCNA' | 'ENCOR' | 'ENARSI' {
  const lower = certId.toLowerCase();
  if (lower.includes('ccna')) return 'CCNA';
  if (lower.includes('encor')) return 'ENCOR';
  return 'ENARSI';
}

function mapDeviceRole(deviceType: string): DeviceRole {
  switch (deviceType) {
    case 'router':
      return 'l3-router';
    case 'l3-switch':
      return 'l3-switch';
    case 'firewall':
      return 'firewall';
    case 'host':
    case 'server':
      return 'host';
    default:
      return 'l3-router';
  }
}

function inferDriver(deviceType: string, platform: string): ConsoleDriverType {
  const lower = platform.toLowerCase();
  if (lower.includes('vpcs')) return 'vpcs';
  if (lower.includes('frr')) return 'frr';
  if (
    deviceType === 'host' ||
    deviceType === 'server' ||
    lower.includes('linux') ||
    lower.includes('ubuntu')
  ) {
    return 'linux';
  }
  return 'cisco-ios';
}

function inferCapabilitiesFromText(text: string, role: DeviceRole): DeviceCapability[] {
  if (role === 'host') return ['host-ping-trace'];

  const lower = text.toLowerCase();
  const caps = new Set<DeviceCapability>();

  if (role === 'l2-switch' || role === 'l3-switch') {
    if (/\bvlan\b|trunk|802\.1q/.test(lower)) caps.add('vlan');
    if (/\bstp\b|rstp|spanning-tree/.test(lower)) caps.add('stp-rstp');
    if (/etherchannel|lacp|port-channel/.test(lower)) caps.add('etherchannel-lacp');
    if (/dhcp snooping|arp inspection|\bdai\b|port-security/.test(lower)) caps.add('l2-security');
  }

  if (/\bospfv3\b/.test(lower)) caps.add('ospfv3');
  if (/\bospf\b|ospfv2/.test(lower)) caps.add('ospfv2');
  if (/eigrp.*named|address-family ipv4 unicast/.test(lower)) caps.add('eigrp-named');
  if (/\beigrp\b/.test(lower)) caps.add('eigrp');
  if (/\brip\b/.test(lower)) caps.add('rip');
  if (/mp-bgp|vpnv4|vpnv6/.test(lower)) caps.add('mp-bgp');
  if (/\bbgp\b/.test(lower)) caps.add('bgp');
  if (/mpls.*ldp|\bldp\b/.test(lower)) caps.add('mpls-ldp');
  if (/mpls.*l3vpn|l3vpn|vpnv4/.test(lower)) caps.add('mpls-l3vpn');
  if (/\bvrf\b/.test(lower)) caps.add('vrf-lite');
  if (/\bdmvpn\b|nhrp/.test(lower)) caps.add('dmvpn');
  if (/\bgre\b|tunnel mode gre/.test(lower)) caps.add('gre');
  if (/ipsec|ikev2|crypto isakmp/.test(lower)) caps.add('ipsec');
  if (/\bbfd\b/.test(lower)) caps.add('bfd');
  if (/\bpbr\b|route-map/.test(lower)) caps.add('pbr');
  if (/ipv6/.test(lower)) caps.add('ipv6');
  if (/\bnat\b|\bpat\b|ip nat/.test(lower)) caps.add('nat');
  if (/\bdhcp\b|ip dhcp pool/.test(lower)) caps.add('dhcp-server');
  if (/\bhsrp\b|\bvrrp\b|standby /.test(lower)) caps.add('hsrp-vrrp');
  if (/\bacl\b|access-list/.test(lower)) caps.add('acl');
  if (/\baaa\b|tacacs|radius/.test(lower)) caps.add('aaa-radius-tacacs');
  if (/ip sla|track /.test(lower)) caps.add('sla-tracking');

  if (caps.size === 0) {
    caps.add(role === 'l2-switch' ? 'vlan' : 'static-routing');
  }

  return Array.from(caps);
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function shortHostOctet(ip?: string): string | undefined {
  if (!ip) return undefined;
  const clean = ip.split('/')[0].trim();
  const parts = clean.split('.');
  if (parts.length === 4) return `.${parts[3]}`;
  return clean;
}

function rewriteLinesWithPortTemplates(
  lines: string[],
  devPortMap: Map<string, string> | undefined,
): string {
  if (!devPortMap || devPortMap.size === 0) return lines.join('\n');

  return lines
    .map((line) => {
      let out = line;
      for (const [intfName, portKey] of devPortMap.entries()) {
        const candidates = new Set<string>([intfName]);
        const giShort = intfName.match(/^Gi(\d+(?:\/\d+)*)$/i);
        if (giShort) candidates.add(`GigabitEthernet${giShort[1]}`);
        const giFull = intfName.match(/^GigabitEthernet(\d+(?:\/\d+)*)$/i);
        if (giFull) candidates.add(`Gi${giFull[1]}`);

        const faShort = intfName.match(/^Fa(\d+(?:\/\d+)*)$/i);
        if (faShort) candidates.add(`FastEthernet${faShort[1]}`);
        const faFull = intfName.match(/^FastEthernet(\d+(?:\/\d+)*)$/i);
        if (faFull) candidates.add(`Fa${faFull[1]}`);

        const ethShort = intfName.match(/^(?:Eth?|e)(\d+(?:\/\d+)*)$/i);
        if (ethShort) {
          candidates.add(`Ethernet${ethShort[1]}`);
          candidates.add(`Eth${ethShort[1]}`);
          candidates.add(`e${ethShort[1]}`);
        }
        const ethFull = intfName.match(/^Ethernet(\d+(?:\/\d+)*)$/i);
        if (ethFull) {
          candidates.add(`Eth${ethFull[1]}`);
          candidates.add(`e${ethFull[1]}`);
        }

        const serShort = intfName.match(/^Se(\d+(?:\/\d+)*)$/i);
        if (serShort) candidates.add(`Serial${serShort[1]}`);
        const serFull = intfName.match(/^Serial(\d+(?:\/\d+)*)$/i);
        if (serFull) candidates.add(`Se${serFull[1]}`);

        for (const cand of candidates) {
          const re = new RegExp(`\\b${escapeRegExp(cand)}\\b`, 'g');
          out = out.replace(re, `{{ ports.${portKey} }}`);
        }
      }
      return out;
    })
    .join('\n');
}

/**
 * Returns ordered step metadata for a Certopology LabTopologyPlan
 * (Step 0 = Base Topology, Steps 1..N = incremental protocol/policy steps).
 */
export function getLabStepsMeta(plan: LabTopologyPlan): LabStepMeta[] {
  const steps: LabStepMeta[] = [
    {
      stepIndex: 0,
      label: 'Step 0',
      title: 'Base Topology',
      description: plan.baseSummary || 'Initial L1/L2/L3 addressing and base router configuration.',
      hasConfig: plan.devices.some((d) => (d.baseConfig?.length ?? 0) > 0),
      objectiveCount: 0,
    },
  ];

  const sortedPlanSteps = [...plan.steps].sort((a, b) => a.stepNumber - b.stepNumber);
  for (const step of sortedPlanSteps) {
    const hasConfig = Object.values(step.configDeltaByNode ?? {}).some(
      (lines) => Array.isArray(lines) && lines.length > 0,
    );
    steps.push({
      stepIndex: step.stepNumber,
      label: `Step ${step.stepNumber}`,
      title: step.title,
      description: step.goalSummary,
      hasConfig,
      objectiveCount: step.verificationChecklist?.length ?? 0,
    });
  }

  return steps;
}

/**
 * Returns ordered step metadata for a standalone LabManifest (such as pilotLabs.ts).
 */
export function getManifestStepsMeta(manifest: LabManifest): LabStepMeta[] {
  if (!manifest.steps || manifest.steps.length === 0) {
    return [
      {
        stepIndex: 0,
        label: 'Step 0',
        title: 'Base Topology',
        description: manifest.summary,
        hasConfig: manifest.nodes.some((n) => Boolean(n.baseConfigTemplate)),
        objectiveCount: manifest.objectives?.length ?? 0,
      },
    ];
  }

  return manifest.steps.map((s) => ({
    stepIndex: s.stepIndex,
    label: `Step ${s.stepIndex}`,
    title: s.title,
    description: s.description,
    hasConfig:
      s.stepIndex === 0
        ? manifest.nodes.some((n) => Boolean(n.baseConfigTemplate))
        : Object.keys(s.configDeltaByNode ?? {}).length > 0,
    objectiveCount: s.objectives?.length ?? 0,
  }));
}

/**
 * Adapts a standalone multi-step LabManifest (e.g. from pilotLabs.ts) to a specific stepIndex
 * while preserving invariant node coordinates and port keys.
 */
export function adaptManifestForStep(manifest: LabManifest, stepIndex: number): LabManifest {
  if (!manifest.steps || manifest.steps.length === 0) {
    return manifest;
  }

  const maxStep = Math.max(...manifest.steps.map((s) => s.stepIndex));
  const clamped = Math.max(0, Math.min(stepIndex, maxStep));
  const activeStepDef =
    manifest.steps.find((s) => s.stepIndex === clamped) ?? manifest.steps[0];

  const zoneMap = new Map<string, LabManifestZone>();
  const linkProtoMap = new Map<string, string>();
  const cumulativeConfigsByNode: Record<string, string> = {};
  const stepDeltaConfigsByNode: Record<string, string> = {};

  for (const node of manifest.nodes) {
    if (node.baseConfigTemplate) {
      cumulativeConfigsByNode[node.id] = node.baseConfigTemplate;
    }
  }

  for (const s of manifest.steps) {
    if (s.stepIndex > clamped) break;
    for (const z of s.zones ?? []) {
      zoneMap.set(z.id, z);
    }
    for (const [linkId, proto] of Object.entries(s.linkProtocolOverrides ?? {})) {
      linkProtoMap.set(linkId, proto);
    }
    if (s.stepIndex > 0 && s.configDeltaByNode) {
      for (const [nodeId, delta] of Object.entries(s.configDeltaByNode)) {
        if (!delta.trim()) continue;
        cumulativeConfigsByNode[nodeId] = cumulativeConfigsByNode[nodeId]
          ? `${cumulativeConfigsByNode[nodeId]}\n!\n${delta}`
          : delta;
        if (s.stepIndex === clamped) {
          stepDeltaConfigsByNode[nodeId] = delta;
        }
      }
    }
  }

  if (clamped === 0) {
    for (const node of manifest.nodes) {
      if (node.baseConfigTemplate) {
        stepDeltaConfigsByNode[node.id] = node.baseConfigTemplate;
      }
    }
  }

  return {
    ...manifest,
    stepIndex: clamped,
    totalSteps: maxStep,
    titleSubtitle: `Step ${clamped} of ${maxStep} · ${activeStepDef.title}`,
    zones: zoneMap.size > 0 ? Array.from(zoneMap.values()) : manifest.zones,
    links: manifest.links.map((l) => ({
      ...l,
      protocolLabel: linkProtoMap.get(l.id) ?? l.protocolLabel,
    })),
    objectives: activeStepDef.objectives ?? [],
    stepDeltaConfigsByNode,
    cumulativeConfigsByNode,
  };
}

/**
 * Step-aware adapter from a Certopology Topic + LabTopologyPlan into a Universal GNS3 LabManifest.
 *
 * CRITICAL INVARIANT: The node list, node `(x, y)` coordinates, and link portKeys (`p0`, `p1`, ...)
 * are computed from the FULL lab device/link set so switching steps NEVER shifts already-spawned
 * GNS3 routers out of alignment with drawings.
 */
export function adaptLabStepToGns3Manifest(
  topic: Topic,
  plan: LabTopologyPlan,
  stepIndex: number,
): LabManifest {
  const certification = mapCertification(topic.certId);
  const sortedSteps = [...plan.steps].sort((a, b) => a.stepNumber - b.stepNumber);
  const maxStep = sortedSteps.reduce((max, s) => Math.max(max, s.stepNumber), 0);
  const clampedStep = Math.max(0, Math.min(stepIndex, maxStep));

  // Collect ALL unique devices & links across base + all steps (invariant node set & coords)
  const deviceMap = new Map(plan.devices.map((d) => [d.id, d]));
  const linkMap = new Map(plan.links.map((l) => [l.id, l]));

  for (const step of sortedSteps) {
    for (const d of step.addedDevices ?? []) {
      if (!deviceMap.has(d.id)) deviceMap.set(d.id, d);
    }
    for (const l of step.addedLinks ?? []) {
      if (!linkMap.has(l.id)) linkMap.set(l.id, l);
    }
  }

  // Deterministic logical portKeys (p0, p1, ...) per device based on the full link set
  const intfToPortKey = new Map<string, Map<string, string>>();
  const portKeyToIntf = new Map<string, Record<string, string>>();

  const allocatePortKey = (nodeId: string, intfName: string): string => {
    let map = intfToPortKey.get(nodeId);
    if (!map) {
      map = new Map();
      intfToPortKey.set(nodeId, map);
    }
    const existing = map.get(intfName);
    if (existing) return existing;

    const key = `p${map.size}`;
    map.set(intfName, key);

    const rev = portKeyToIntf.get(nodeId) ?? {};
    rev[key] = intfName;
    portKeyToIntf.set(nodeId, rev);
    return key;
  };

  // Pre-allocate portKeys in deterministic order across all links
  const allValidLinks = Array.from(linkMap.values()).filter(
    (l) => deviceMap.has(l.source) && deviceMap.has(l.target),
  );
  for (const l of allValidLinks) {
    allocatePortKey(l.source, l.sourceIntf);
    allocatePortKey(l.target, l.targetIntf);
  }

  // Compute cumulative zones, link protocol badges, tunnel notes, and configs up to clampedStep
  const zoneMap = new Map<string, LabManifestZone>();
  const linkProtocolMap = new Map<string, string>();
  const tunnelBadgeByPair = new Map<string, string>();
  const objectives: LabManifestObjective[] = [];
  const activeStepObj = sortedSteps.find((s) => s.stepNumber === clampedStep);

  const cumulativeRawLinesByNode = new Map<string, string[]>();
  const stepDeltaRawLinesByNode = new Map<string, string[]>();

  for (const dev of deviceMap.values()) {
    const baseLines = dev.baseConfig ? [...dev.baseConfig] : [];
    cumulativeRawLinesByNode.set(dev.id, [...baseLines]);
    if (clampedStep === 0 && baseLines.length > 0) {
      stepDeltaRawLinesByNode.set(dev.id, [...baseLines]);
    }
  }

  for (const step of sortedSteps) {
    if (step.stepNumber > clampedStep) break;

    for (const removedId of step.replaceZoneIds ?? []) {
      zoneMap.delete(removedId);
    }
    for (const z of step.zones ?? []) {
      zoneMap.set(z.id, {
        id: z.id,
        label: z.sublabel ? `${z.label} (${z.sublabel})` : z.label,
        color: ZONE_COLOR_HEX[z.color] ?? '#2563eb',
        nodeIds: z.nodeIds,
      });
    }
    for (const lo of step.linkOverlays ?? []) {
      if (lo.protocolBadge) {
        linkProtocolMap.set(lo.linkId, lo.protocolBadge);
      }
    }
    for (const t of step.tunnels ?? []) {
      const pairKey = [t.source, t.target].sort().join('::');
      tunnelBadgeByPair.set(pairKey, t.label);
    }

    // Accumulate per-step config deltas
    for (const [nodeId, deltaLines] of Object.entries(step.configDeltaByNode ?? {})) {
      if (!deltaLines || deltaLines.length === 0) continue;
      const existing = cumulativeRawLinesByNode.get(nodeId) ?? [];
      if (existing.length > 0) {
        existing.push('!');
      }
      existing.push(...deltaLines);
      cumulativeRawLinesByNode.set(nodeId, existing);

      if (step.stepNumber === clampedStep) {
        stepDeltaRawLinesByNode.set(nodeId, [...deltaLines]);
      }
    }

    // Step-scoped verification objectives for clampedStep
    if (step.stepNumber === clampedStep) {
      for (let i = 0; i < (step.verificationChecklist?.length ?? 0); i++) {
        const check = step.verificationChecklist[i];
        const matchedDev = Array.from(deviceMap.values()).find(
          (d) =>
            d.id.toLowerCase() === check.device.toLowerCase() ||
            d.hostname.toLowerCase() === check.device.toLowerCase() ||
            d.hostname.toLowerCase().startsWith(check.device.toLowerCase()),
        );
        if (!matchedDev) continue;

        const isPing = /^ping\b/i.test(check.command.trim());
        objectives.push({
          id: `step-${step.stepNumber}-chk-${i}`,
          title: `${matchedDev.hostname}: ${check.expected}`,
          nodeId: matchedDev.id,
          command: check.command,
          assertion: isPing
            ? { type: 'pingSuccess' }
            : {
                type: 'contains',
                value: check.expected.split(/\s+/).slice(0, 2).join(' '),
              },
        });
      }
    }
  }

  const links: LabManifestLink[] = allValidLinks.map((l) => {
    const aPortKey = allocatePortKey(l.source, l.sourceIntf);
    const bPortKey = allocatePortKey(l.target, l.targetIntf);
    const pairKey = [l.source, l.target].sort().join('::');
    const protoBadge = linkProtocolMap.get(l.id) ?? tunnelBadgeByPair.get(pairKey);

    return {
      id: l.id,
      linkType: l.linkType === 'serial' ? 'serial' : 'ethernet',
      protocolLabel: protoBadge,
      subnetLabel: l.subnet || undefined,
      aIpLabel: shortHostOctet(l.sourceIp),
      bIpLabel: shortHostOctet(l.targetIp),
      a: { nodeId: l.source, portKey: aPortKey },
      b: { nodeId: l.target, portKey: bPortKey },
    };
  });

  const topicText = `${topic.title} ${topic.subtitle} ${plan.title} ${plan.baseSummary} ${plan.goalSummary}`;
  const stepDeltaConfigsByNode: Record<string, string> = {};
  const cumulativeConfigsByNode: Record<string, string> = {};

  const nodes: LabManifestNode[] = Array.from(deviceMap.values()).map((dev) => {
    const role = mapDeviceRole(dev.deviceType);
    const driver = inferDriver(dev.deviceType, dev.platform);
    const devPortMap = intfToPortKey.get(dev.id);
    const minPorts = Math.max(1, devPortMap?.size ?? 1);

    const baseConfigTemplate =
      dev.baseConfig && dev.baseConfig.length > 0
        ? rewriteLinesWithPortTemplates(dev.baseConfig, devPortMap)
        : undefined;

    const deltaLines = stepDeltaRawLinesByNode.get(dev.id);
    if (deltaLines && deltaLines.length > 0) {
      stepDeltaConfigsByNode[dev.id] = rewriteLinesWithPortTemplates(deltaLines, devPortMap);
    }

    const cumLines = cumulativeRawLinesByNode.get(dev.id);
    if (cumLines && cumLines.length > 0) {
      cumulativeConfigsByNode[dev.id] = rewriteLinesWithPortTemplates(cumLines, devPortMap);
    }

    const devText = `${topicText} ${dev.role} ${(dev.baseConfig ?? []).join(' ')}`;

    return {
      id: dev.id,
      label: dev.hostname,
      subtitle: dev.loopbackIp ? `Lo0: ${dev.loopbackIp}` : dev.role,
      role,
      driver,
      x: dev.x,
      y: dev.y,
      minPorts,
      requiredCapabilities: inferCapabilitiesFromText(devText, role),
      baseConfigTemplate,
      logicalPortNames: portKeyToIntf.get(dev.id),
    };
  });

  const stepLabel =
    clampedStep === 0
      ? `Step 0 of ${maxStep} · Base Topology`
      : `Step ${clampedStep} of ${maxStep} · ${activeStepObj?.title ?? `Step ${clampedStep}`}`;

  return {
    labId: `topic-${topic.id}`,
    title: plan.title || topic.title,
    titleSubtitle: maxStep > 0 ? stepLabel : undefined,
    certification,
    summary: activeStepObj?.goalSummary || plan.baseSummary || topic.subtitle,
    nodes,
    links,
    zones: Array.from(zoneMap.values()),
    objectives: objectives.slice(0, 12),
    stepIndex: clampedStep,
    totalSteps: maxStep,
    stepDeltaConfigsByNode,
    cumulativeConfigsByNode,
  };
}

/**
 * Backward-compatible helper that adapts a Certopology Topic + LabTopologyPlan
 * at its final goal step (all zones & overlays).
 */
export function adaptLabToGns3Manifest(
  topic: Topic,
  plan: LabTopologyPlan,
): LabManifest {
  const maxStep = plan.steps.reduce((max, s) => Math.max(max, s.stepNumber), 0);
  return adaptLabStepToGns3Manifest(topic, plan, maxStep);
}
