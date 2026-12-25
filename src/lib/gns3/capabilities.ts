export type DeviceRole =
  | 'l3-router'
  | 'l2-switch'
  | 'l3-switch'
  | 'host'
  | 'firewall'
  | 'unknown';

export type SupportLevel = 'supported' | 'partial' | 'unsupported' | 'unknown';

export type CapabilitySource = 'fingerprint' | 'user_override' | 'verified_probe';

export type DeviceCapability =
  // CLI / OS
  | 'cli-cisco-ios'
  | 'cli-cisco-iosxe'
  | 'cli-frr'
  | 'cli-linux'
  | 'cli-vpcs'
  // L2
  | 'vlan'
  | 'stp-rstp'
  | 'etherchannel-lacp'
  | 'l2-security'
  | 'svi-routed-ports'
  // Routing / IGP
  | 'static-routing'
  | 'ospfv2'
  | 'ospfv3'
  | 'eigrp'
  | 'eigrp-named'
  | 'rip'
  | 'pbr'
  | 'vrf-lite'
  | 'bfd'
  // BGP / MPLS / Overlays
  | 'bgp'
  | 'mp-bgp'
  | 'mpls-ldp'
  | 'mpls-l3vpn'
  | 'gre'
  | 'dmvpn'
  | 'ipsec'
  | 'vxlan-evpn'
  | 'lisp'
  // Services / Host
  | 'ipv6'
  | 'nat'
  | 'dhcp-server'
  | 'hsrp-vrrp'
  | 'acl'
  | 'aaa-radius-tacacs'
  | 'sla-tracking'
  | 'host-ping-trace'
  | 'host-ssh-http';

export type CapabilityCategory =
  | 'CLI'
  | 'Switching'
  | 'Routing'
  | 'MPLS & BGP'
  | 'Overlays & VPN'
  | 'Services'
  | 'Host';

export interface CapabilityMeta {
  label: string;
  category: CapabilityCategory;
}

export const CAPABILITY_META: Record<DeviceCapability, CapabilityMeta> = {
  'cli-cisco-ios': { label: 'Cisco IOS CLI', category: 'CLI' },
  'cli-cisco-iosxe': { label: 'Cisco IOS-XE CLI', category: 'CLI' },
  'cli-frr': { label: 'FRRouting CLI', category: 'CLI' },
  'cli-linux': { label: 'Linux Shell', category: 'CLI' },
  'cli-vpcs': { label: 'VPCS CLI', category: 'CLI' },

  vlan: { label: 'VLANs & 802.1Q', category: 'Switching' },
  'stp-rstp': { label: 'STP / RSTP', category: 'Switching' },
  'etherchannel-lacp': { label: 'EtherChannel / LACP', category: 'Switching' },
  'l2-security': { label: 'L2 Security (DAI/DHCP Snooping)', category: 'Switching' },
  'svi-routed-ports': { label: 'SVI / Routed Ports', category: 'Switching' },

  'static-routing': { label: 'Static Routing', category: 'Routing' },
  ospfv2: { label: 'OSPFv2', category: 'Routing' },
  ospfv3: { label: 'OSPFv3', category: 'Routing' },
  eigrp: { label: 'EIGRP', category: 'Routing' },
  'eigrp-named': { label: 'EIGRP Named Mode', category: 'Routing' },
  rip: { label: 'RIP', category: 'Routing' },
  pbr: { label: 'Policy-Based Routing', category: 'Routing' },
  'vrf-lite': { label: 'VRF-Lite', category: 'Routing' },
  bfd: { label: 'BFD', category: 'Routing' },

  bgp: { label: 'BGP', category: 'MPLS & BGP' },
  'mp-bgp': { label: 'MP-BGP', category: 'MPLS & BGP' },
  'mpls-ldp': { label: 'MPLS LDP', category: 'MPLS & BGP' },
  'mpls-l3vpn': { label: 'MPLS L3VPN', category: 'MPLS & BGP' },

  gre: { label: 'GRE Tunnels', category: 'Overlays & VPN' },
  dmvpn: { label: 'DMVPN', category: 'Overlays & VPN' },
  ipsec: { label: 'IPsec VPN', category: 'Overlays & VPN' },
  'vxlan-evpn': { label: 'VXLAN EVPN', category: 'Overlays & VPN' },
  lisp: { label: 'LISP', category: 'Overlays & VPN' },

  ipv6: { label: 'IPv6', category: 'Services' },
  nat: { label: 'NAT / PAT', category: 'Services' },
  'dhcp-server': { label: 'DHCP Server', category: 'Services' },
  'hsrp-vrrp': { label: 'HSRP / VRRP', category: 'Services' },
  acl: { label: 'ACLs', category: 'Services' },
  'aaa-radius-tacacs': { label: 'AAA (RADIUS/TACACS+)', category: 'Services' },
  'sla-tracking': { label: 'IP SLA & Tracking', category: 'Services' },

  'host-ping-trace': { label: 'Ping / Traceroute', category: 'Host' },
  'host-ssh-http': { label: 'SSH / HTTP Client', category: 'Host' },
};

export const ALL_CAPABILITIES = Object.keys(CAPABILITY_META) as DeviceCapability[];

export const ROLE_LABELS: Record<DeviceRole, string> = {
  'l3-router': 'L3 Router',
  'l2-switch': 'L2 Switch',
  'l3-switch': 'L3 Switch',
  host: 'Host',
  firewall: 'Firewall',
  unknown: 'Unknown',
};

export type CapabilityMatrix = Record<DeviceCapability, SupportLevel>;

export function buildCapabilityMatrix(
  defaultLevel: SupportLevel,
  overrides: Partial<CapabilityMatrix>,
): CapabilityMatrix {
  const matrix = {} as CapabilityMatrix;
  for (const cap of ALL_CAPABILITIES) {
    matrix[cap] = overrides[cap] ?? defaultLevel;
  }
  return matrix;
}
