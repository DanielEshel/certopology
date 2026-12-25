import type { Gns3TemplateSummary } from './protocol';
import {
  buildCapabilityMatrix,
  type CapabilityMatrix,
  type DeviceRole,
} from './capabilities';

export interface DeviceProfile {
  id: string;
  name: string;
  role: DeviceRole;
  notes: string;
  match: (t: Gns3TemplateSummary) => 'high' | 'medium' | null;
  capabilities: CapabilityMatrix;
}

function haystack(t: Gns3TemplateSummary): string {
  return [t.name, t.imageFilename, t.platform, t.templateType, t.category]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

export const DEVICE_PROFILES: DeviceProfile[] = [
  {
    id: 'cisco-csr1000v',
    name: 'Cisco CSR1000v / Cat8000v',
    role: 'l3-router',
    notes: 'Full IOS-XE enterprise routing, MPLS L3VPN, DMVPN, IPsec, BFD, and LISP.',
    match: (t) => {
      const text = haystack(t);
      if (/csr1000v|c8000v|cat8000v|iosxe/i.test(t.imageFilename ?? '')) return 'high';
      if (/csr\s*1000v|cat(alyst)?\s*8000v|c8000v/i.test(text)) return 'high';
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      'cli-cisco-ios': 'supported',
      'cli-cisco-iosxe': 'supported',
      'static-routing': 'supported',
      ospfv2: 'supported',
      ospfv3: 'supported',
      eigrp: 'supported',
      'eigrp-named': 'supported',
      rip: 'supported',
      pbr: 'supported',
      'vrf-lite': 'supported',
      bfd: 'supported',
      bgp: 'supported',
      'mp-bgp': 'supported',
      'mpls-ldp': 'supported',
      'mpls-l3vpn': 'supported',
      gre: 'supported',
      dmvpn: 'supported',
      ipsec: 'supported',
      'vxlan-evpn': 'partial',
      lisp: 'supported',
      ipv6: 'supported',
      nat: 'supported',
      'dhcp-server': 'supported',
      'hsrp-vrrp': 'supported',
      acl: 'supported',
      'aaa-radius-tacacs': 'supported',
      'sla-tracking': 'supported',
      'host-ping-trace': 'supported',
    }),
  },
  {
    id: 'cisco-iosvl2',
    name: 'Cisco IOSvL2',
    role: 'l3-switch',
    notes: 'Full L2 switching (VLAN, STP, LACP, L2 security) plus SVI/L3 IGP routing; no MPLS/DMVPN/NAT.',
    match: (t) => {
      const text = haystack(t);
      if (/vios_l2|iosvl2/i.test(t.imageFilename ?? '')) return 'high';
      if (/iosv\s*-?\s*l2|vios\s*-?\s*l2/i.test(text)) return 'high';
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      'cli-cisco-ios': 'supported',
      vlan: 'supported',
      'stp-rstp': 'supported',
      'etherchannel-lacp': 'supported',
      'l2-security': 'supported',
      'svi-routed-ports': 'supported',
      'static-routing': 'supported',
      ospfv2: 'supported',
      ospfv3: 'supported',
      eigrp: 'supported',
      rip: 'supported',
      pbr: 'supported',
      'vrf-lite': 'partial',
      bgp: 'partial',
      'hsrp-vrrp': 'supported',
      ipv6: 'supported',
      'dhcp-server': 'supported',
      acl: 'supported',
      'aaa-radius-tacacs': 'supported',
      'sla-tracking': 'supported',
      'host-ping-trace': 'supported',
    }),
  },
  {
    id: 'cisco-iosv',
    name: 'Cisco IOSv',
    role: 'l3-router',
    notes: 'Full CCNA/ENARSI routing, MPLS L3VPN, DMVPN, IPsec, BFD, VRF-Lite, and services.',
    match: (t) => {
      const text = haystack(t);
      if (/vios-adventerprise|iosv(?!l2)/i.test(t.imageFilename ?? '')) return 'high';
      if (/\biosv\b|\bvios\b/i.test(text) && !/l2|switch/i.test(text)) return 'high';
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      'cli-cisco-ios': 'supported',
      'static-routing': 'supported',
      ospfv2: 'supported',
      ospfv3: 'supported',
      eigrp: 'supported',
      'eigrp-named': 'supported',
      rip: 'supported',
      pbr: 'supported',
      'vrf-lite': 'supported',
      bfd: 'supported',
      bgp: 'supported',
      'mp-bgp': 'supported',
      'mpls-ldp': 'supported',
      'mpls-l3vpn': 'supported',
      gre: 'supported',
      dmvpn: 'supported',
      ipsec: 'supported',
      ipv6: 'supported',
      nat: 'supported',
      'dhcp-server': 'supported',
      'hsrp-vrrp': 'supported',
      acl: 'supported',
      'aaa-radius-tacacs': 'supported',
      'sla-tracking': 'supported',
      'host-ping-trace': 'supported',
    }),
  },
  {
    id: 'cisco-iou-l2',
    name: 'Cisco IOU / IOL L2',
    role: 'l3-switch',
    notes: 'Lightweight Cisco IOU L2/L3 switch; L2 security features have occasional image quirks.',
    match: (t) => {
      const img = (t.imageFilename ?? '').toLowerCase();
      const text = haystack(t);
      if (/i86bi[-_]linux[-_]l2|l2[-_]adventerprise/i.test(img)) return 'high';
      if (t.templateType === 'iou' && (t.category === 'switch' || /\bl2\b|switch/i.test(text))) {
        return 'high';
      }
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      'cli-cisco-ios': 'supported',
      vlan: 'supported',
      'stp-rstp': 'supported',
      'etherchannel-lacp': 'supported',
      'l2-security': 'partial',
      'svi-routed-ports': 'supported',
      'static-routing': 'supported',
      ospfv2: 'supported',
      ospfv3: 'supported',
      eigrp: 'supported',
      rip: 'supported',
      pbr: 'supported',
      'vrf-lite': 'partial',
      bgp: 'partial',
      'hsrp-vrrp': 'supported',
      ipv6: 'supported',
      'dhcp-server': 'supported',
      acl: 'supported',
      'aaa-radius-tacacs': 'supported',
      'sla-tracking': 'supported',
      'host-ping-trace': 'supported',
    }),
  },
  {
    id: 'cisco-iou-l3',
    name: 'Cisco IOU / IOL L3',
    role: 'l3-router',
    notes: 'Fast, lightweight Cisco L3 router; IPsec and BFD support varies by IOU build.',
    match: (t) => {
      const img = (t.imageFilename ?? '').toLowerCase();
      if (/i86bi[-_]linux[-_]l3|l3[-_]adventerprise/i.test(img)) return 'high';
      if (t.templateType === 'iou') return 'medium';
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      'cli-cisco-ios': 'supported',
      'static-routing': 'supported',
      ospfv2: 'supported',
      ospfv3: 'supported',
      eigrp: 'supported',
      'eigrp-named': 'supported',
      rip: 'supported',
      pbr: 'supported',
      'vrf-lite': 'supported',
      bfd: 'partial',
      bgp: 'supported',
      'mp-bgp': 'supported',
      'mpls-ldp': 'supported',
      'mpls-l3vpn': 'supported',
      gre: 'supported',
      dmvpn: 'supported',
      ipsec: 'partial',
      ipv6: 'supported',
      nat: 'supported',
      'dhcp-server': 'supported',
      'hsrp-vrrp': 'supported',
      acl: 'supported',
      'aaa-radius-tacacs': 'supported',
      'sla-tracking': 'supported',
      'host-ping-trace': 'supported',
    }),
  },
  {
    id: 'cisco-dynamips-c7200',
    name: 'Cisco c7200 (Dynamips)',
    role: 'l3-router',
    notes: 'Classic Dynamips c7200 router supporting MPLS L3VPN, BGP, DMVPN, IPsec, and BFD.',
    match: (t) => {
      const text = haystack(t);
      if (t.platform?.toLowerCase() === 'c7200' || /c7200/i.test(t.imageFilename ?? '')) return 'high';
      if (t.templateType === 'dynamips' && /7200/i.test(text)) return 'high';
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      'cli-cisco-ios': 'supported',
      'static-routing': 'supported',
      ospfv2: 'supported',
      ospfv3: 'supported',
      eigrp: 'supported',
      'eigrp-named': 'partial',
      rip: 'supported',
      pbr: 'supported',
      'vrf-lite': 'supported',
      bfd: 'supported',
      bgp: 'supported',
      'mp-bgp': 'supported',
      'mpls-ldp': 'supported',
      'mpls-l3vpn': 'supported',
      gre: 'supported',
      dmvpn: 'supported',
      ipsec: 'supported',
      ipv6: 'supported',
      nat: 'supported',
      'dhcp-server': 'supported',
      'hsrp-vrrp': 'supported',
      acl: 'supported',
      'aaa-radius-tacacs': 'supported',
      'sla-tracking': 'supported',
      'host-ping-trace': 'supported',
    }),
  },
  {
    id: 'cisco-dynamips-legacy',
    name: 'Cisco Dynamips Legacy (c3725/c3600/c2691)',
    role: 'l3-router',
    notes: 'IOS 12.4-era Dynamips router; MPLS/IPv6/DMVPN depend on image feature set; no Named EIGRP or BFD.',
    match: (t) => {
      const plat = (t.platform ?? '').toLowerCase();
      if (/^c(3725|3745|36\d\d|2691|2600|1700)/.test(plat)) return 'high';
      if (t.templateType === 'dynamips') return 'medium';
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      'cli-cisco-ios': 'supported',
      'static-routing': 'supported',
      ospfv2: 'supported',
      ospfv3: 'partial',
      eigrp: 'supported',
      rip: 'supported',
      pbr: 'supported',
      'vrf-lite': 'partial',
      bgp: 'supported',
      'mp-bgp': 'partial',
      'mpls-ldp': 'partial',
      'mpls-l3vpn': 'partial',
      gre: 'supported',
      dmvpn: 'partial',
      ipsec: 'partial',
      ipv6: 'partial',
      nat: 'supported',
      'dhcp-server': 'supported',
      'hsrp-vrrp': 'supported',
      acl: 'supported',
      'aaa-radius-tacacs': 'supported',
      'sla-tracking': 'supported',
      'host-ping-trace': 'supported',
    }),
  },
  {
    id: 'cisco-nexus-9k',
    name: 'Cisco Nexus 9000v (NX-OSv)',
    role: 'l3-switch',
    notes: 'Data-center NX-OS switch supporting VXLAN EVPN, BGP, OSPF, VRF, BFD, and L2 switching.',
    match: (t) => {
      const text = haystack(t);
      if (/nexus9|nxosv|n9kv/i.test(t.imageFilename ?? '')) return 'high';
      if (/nexus\s*9|nx-?osv/i.test(text)) return 'high';
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      vlan: 'supported',
      'stp-rstp': 'supported',
      'etherchannel-lacp': 'supported',
      'svi-routed-ports': 'supported',
      'static-routing': 'supported',
      ospfv2: 'supported',
      ospfv3: 'supported',
      'vrf-lite': 'supported',
      bfd: 'supported',
      bgp: 'supported',
      'mp-bgp': 'supported',
      'vxlan-evpn': 'supported',
      ipv6: 'supported',
      'hsrp-vrrp': 'supported',
      acl: 'supported',
      'host-ping-trace': 'supported',
    }),
  },
  {
    id: 'frr-docker',
    name: 'FRRouting (Docker)',
    role: 'l3-router',
    notes: 'Open-source Linux routing container (vtysh) with OSPF, BGP, VRF, BFD, and VXLAN EVPN; no Cisco IOS CLI or EIGRP.',
    match: (t) => {
      const text = haystack(t);
      if (/frrouting|\/frr\b/i.test(t.imageFilename ?? '')) return 'high';
      if (t.templateType === 'docker' && /\bfrr\b|frrouting/i.test(text)) return 'high';
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      'cli-frr': 'supported',
      'cli-linux': 'supported',
      'static-routing': 'supported',
      ospfv2: 'supported',
      ospfv3: 'supported',
      rip: 'supported',
      pbr: 'supported',
      'vrf-lite': 'supported',
      bfd: 'supported',
      bgp: 'supported',
      'mp-bgp': 'supported',
      'mpls-ldp': 'partial',
      gre: 'supported',
      'vxlan-evpn': 'supported',
      ipv6: 'supported',
      'host-ping-trace': 'supported',
      'host-ssh-http': 'supported',
    }),
  },
  {
    id: 'gns3-eth-switch',
    name: 'GNS3 Built-in Ethernet Switch',
    role: 'l2-switch',
    notes: 'Unmanaged GUI-only switch; static VLAN port assignment only, no CLI, STP, or EtherChannel.',
    match: (t) => {
      if (t.templateType === 'ethernet_switch') return 'high';
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      vlan: 'partial',
    }),
  },
  {
    id: 'vpcs',
    name: 'VPCS (Virtual PC Simulator)',
    role: 'host',
    notes: 'Ultra-lightweight GNS3 host for ping, traceroute, DHCP client, and default gateway tests.',
    match: (t) => {
      if (t.templateType === 'vpcs') return 'high';
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      'cli-vpcs': 'supported',
      'host-ping-trace': 'supported',
      'static-routing': 'partial',
    }),
  },
  {
    id: 'linux-host',
    name: 'Linux Host (Docker / TinyCore)',
    role: 'host',
    notes: 'General-purpose Linux end-host with ping, traceroute, SSH/HTTP tools, IPv6, and static routes.',
    match: (t) => {
      const text = haystack(t);
      if (
        (t.templateType === 'docker' || t.category === 'guest') &&
        /alpine|ubuntu|debian|endhost|network[_-]?automation|tinycore|webterm|ipterm/i.test(text)
      ) {
        return 'high';
      }
      if (t.templateType === 'docker' && t.category === 'guest') return 'medium';
      return null;
    },
    capabilities: buildCapabilityMatrix('unsupported', {
      'cli-linux': 'supported',
      'host-ping-trace': 'supported',
      'host-ssh-http': 'supported',
      ipv6: 'supported',
      'static-routing': 'supported',
    }),
  },
  {
    id: 'unknown-generic',
    name: 'Unclassified Template',
    role: 'unknown',
    notes: 'Could not fingerprint this image automatically. Use "Override Profile" to classify it.',
    match: () => null,
    capabilities: buildCapabilityMatrix('unknown', {}),
  },
];

export const DEVICE_PROFILE_BY_ID = new Map<string, DeviceProfile>(
  DEVICE_PROFILES.map((p) => [p.id, p]),
);
