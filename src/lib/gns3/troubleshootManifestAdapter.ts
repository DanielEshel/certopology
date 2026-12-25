import type {
  GoldenDevice,
  GoldenTopology,
  TroubleshootingLabDefinition,
} from '@/types/troubleshooting-lab';
import type { DeviceCapability, DeviceRole } from './capabilities';
import type { ConsoleDriverType } from './protocol';
import type {
  LabManifest,
  LabManifestLink,
  LabManifestNode,
  LabManifestObjective,
  LabManifestZone,
} from './labManifest';

const ZONE_COLOR_HEX: Record<string, string> = {
  blue: '#2563eb',
  emerald: '#059669',
  amber: '#d97706',
  violet: '#7c3aed',
  cyan: '#0891b2',
  rose: '#e11d48',
  zinc: '#52525b',
};

function mapRole(deviceType: GoldenDevice['deviceType']): DeviceRole {
  switch (deviceType) {
    case 'l2-switch':
      return 'l2-switch';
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

function inferDriver(deviceType: GoldenDevice['deviceType'], platform: string): ConsoleDriverType {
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

function inferCapabilities(device: GoldenDevice, text: string): DeviceCapability[] {
  const role = mapRole(device.deviceType);
  if (role === 'host') return ['host-ping-trace'];

  const lower = `${text} ${device.goldenConfig}`.toLowerCase();
  const caps = new Set<DeviceCapability>();

  if (role === 'l2-switch' || role === 'l3-switch') {
    if (/\bvlan\b|trunk|802\.1q/.test(lower)) caps.add('vlan');
    if (/\bstp\b|rstp|spanning-tree/.test(lower)) caps.add('stp-rstp');
    if (/etherchannel|lacp|port-channel/.test(lower)) caps.add('etherchannel-lacp');
    if (/dhcp snooping|arp inspection|\bdai\b|port-security/.test(lower)) caps.add('l2-security');
  }
  if (/\bospfv3\b/.test(lower)) caps.add('ospfv3');
  if (/\bospf\b/.test(lower)) caps.add('ospfv2');
  if (/\beigrp\b/.test(lower)) caps.add('eigrp');
  if (/mp-bgp|vpnv4|vpnv6/.test(lower)) caps.add('mp-bgp');
  if (/\bbgp\b/.test(lower)) caps.add('bgp');
  if (/mpls.*ldp|\bmpls ip\b/.test(lower)) caps.add('mpls-ldp');
  if (/vpnv4|l3vpn/.test(lower)) caps.add('mpls-l3vpn');
  if (/\bvrf\b/.test(lower)) caps.add('vrf-lite');
  if (/\bdmvpn\b|nhrp/.test(lower)) caps.add('dmvpn');
  if (/tunnel mode gre/.test(lower)) caps.add('gre');
  if (/ipsec|ikev2/.test(lower)) caps.add('ipsec');
  if (/\bbfd\b/.test(lower)) caps.add('bfd');
  if (/route-map|\bpbr\b/.test(lower)) caps.add('pbr');
  if (/ipv6/.test(lower)) caps.add('ipv6');
  if (/ip nat/.test(lower)) caps.add('nat');
  if (/ip dhcp pool/.test(lower)) caps.add('dhcp-server');
  if (/standby /.test(lower)) caps.add('hsrp-vrrp');
  if (/access-list/.test(lower)) caps.add('acl');
  if (/aaa |tacacs|radius/.test(lower)) caps.add('aaa-radius-tacacs');
  if (/ip sla/.test(lower)) caps.add('sla-tracking');

  if (caps.size === 0) {
    caps.add(role === 'l2-switch' ? 'vlan' : 'static-routing');
  }
  return Array.from(caps);
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function rewritePorts(configText: string, devPortMap: Map<string, string> | undefined): string {
  if (!devPortMap || devPortMap.size === 0) return configText;
  return configText
    .split(/\r?\n/)
    .map((line) => {
      let out = line;
      for (const [intfName, portKey] of devPortMap.entries()) {
        const candidates = new Set<string>([intfName]);
        const gi = intfName.match(/^(?:GigabitEthernet|Gi)(\d+(?:\/\d+)*)$/i);
        if (gi) {
          candidates.add(`GigabitEthernet${gi[1]}`);
          candidates.add(`Gi${gi[1]}`);
        }
        const fa = intfName.match(/^(?:FastEthernet|Fa)(\d+(?:\/\d+)*)$/i);
        if (fa) {
          candidates.add(`FastEthernet${fa[1]}`);
          candidates.add(`Fa${fa[1]}`);
        }
        const eth = intfName.match(/^(?:Ethernet|Eth|e)(\d+(?:\/\d+)*)$/i);
        if (eth) {
          candidates.add(`Ethernet${eth[1]}`);
          candidates.add(`Eth${eth[1]}`);
        }
        const ser = intfName.match(/^(?:Serial|Se)(\d+(?:\/\d+)*)$/i);
        if (ser) {
          candidates.add(`Serial${ser[1]}`);
          candidates.add(`Se${ser[1]}`);
        }
        for (const cand of candidates) {
          out = out.replace(new RegExp(`\\b${escapeRegExp(cand)}\\b`, 'g'), `{{ ports.${portKey} }}`);
        }
      }
      return out;
    })
    .join('\n');
}

/**
 * Adapts a GoldenTopology + TroubleshootingLabDefinition + materialized broken configs
 * into a standard GNS3 LabManifest compatible with the existing v4 bridge extension.
 */
export function adaptTroubleshootingLabToGns3Manifest(
  topology: GoldenTopology,
  lab: TroubleshootingLabDefinition,
  brokenConfigs: Record<string, string>
): LabManifest {
  const intfToPortKey = new Map<string, Map<string, string>>();
  const portKeyToIntf = new Map<string, Record<string, string>>();

  const alloc = (nodeId: string, intfName: string): string => {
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

  const physicalLinks = topology.links.filter(
    (l) => !/^port-channel|^tunnel/i.test(l.sourceIntf) && !/^port-channel|^tunnel/i.test(l.targetIntf)
  );
  const links: LabManifestLink[] = physicalLinks.map((l) => ({
    id: l.id,
    linkType: l.linkType === 'serial' ? 'serial' : 'ethernet',
    protocolLabel: l.label,
    subnetLabel: l.subnet,
    a: { nodeId: l.source, portKey: alloc(l.source, l.sourceIntf) },
    b: { nodeId: l.target, portKey: alloc(l.target, l.targetIntf) },
  }));

  const nodes: LabManifestNode[] = topology.devices.map((dev) => {
    const devPortMap = intfToPortKey.get(dev.id);
    const rawBroken = brokenConfigs[dev.id] ?? dev.goldenConfig;
    return {
      id: dev.id,
      label: dev.hostname,
      subtitle: dev.loopbackIp ? `Lo0: ${dev.loopbackIp}` : dev.role,
      role: mapRole(dev.deviceType),
      driver: inferDriver(dev.deviceType, dev.platform),
      x: dev.x,
      y: dev.y,
      minPorts: Math.max(1, devPortMap?.size ?? 1),
      requiredCapabilities: inferCapabilities(dev, `${lab.title} ${topology.name}`),
      baseConfigTemplate: rewritePorts(rawBroken, devPortMap),
      logicalPortNames: portKeyToIntf.get(dev.id),
    };
  });

  const zones: LabManifestZone[] = (topology.zones ?? []).map((z) => ({
    id: z.id,
    label: z.sublabel ? `${z.label} (${z.sublabel})` : z.label,
    color: ZONE_COLOR_HEX[z.color] ?? '#2563eb',
    nodeIds: z.nodeIds,
  }));

  const objectives: LabManifestObjective[] = lab.faults.map((f) => ({
    id: f.id,
    title: `${f.verificationDeviceId}: ${f.verificationCommand}`,
    nodeId: f.verificationDeviceId,
    command: f.verificationCommand,
    assertion: /^ping\b/i.test(f.verificationCommand.trim())
      ? { type: 'pingSuccess' }
      : { type: 'contains', value: 'FULL' },
  }));

  return {
    labId: `ts-${lab.id}`,
    title: lab.title,
    titleSubtitle: `Troubleshooting · ${lab.difficulty.toUpperCase()}`,
    certification: lab.certId === 'ccna-200-301' ? 'CCNA' : 'ENARSI',
    summary: lab.ticket.scenario,
    nodes,
    links,
    zones,
    objectives,
  };
}
