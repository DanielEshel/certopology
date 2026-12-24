import {
  createTopologyPlan,
  defineEncapsulatedTunnel,
  defineTunnel,
  defineZone,
} from '../../lib/topology-template';
import type { LabTopologyPlan } from '@/types/lab';

export const CCNA_LAB_TOPOLOGIES_D1_D2: Record<string, LabTopologyPlan> = {
  /* -------------------------------------------------------------------------- */
  /* 1. Network Architectures (Domain 1.1) — diamond-5                          */
  /* -------------------------------------------------------------------------- */
  'ccna-network-architectures': createTopologyPlan({
    topicId: 'ccna-network-architectures',
    title: 'Enterprise 3-Tier Campus + WAN/Cloud Edge',
    baseSummary:
      'Dual-homed access switch (ACC-SW1) connecting to redundant distribution/core switches (DIST-SW1, DIST-SW2), WAN edge router (EDGE-R1), and cloud/ISP server edge (WAN-SRV1).',
    goalSummary:
      'Validate campus tier roles, Ethernet II/ARP gateway resolution, Layer 3 WAN egress, and hardened SSH/TCP management plane.',
    layout: 'diamond-5',
    devices: [
      {
        id: 'sw1',
        hostname: 'ACC-SW1',
        role: 'Access Layer Switch',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9200',
        loopbackIp: '10.255.1.10/32',
        interfaces: [
          {
            name: 'Vlan20',
            ipAddress: '10.10.20.10/24',
            description: 'Access Mgmt / Client VLAN 20',
          },
          {
            name: 'Gi1/0/23',
            ipAddress: 'trunk',
            connectedTo: 'DIST-SW1 Gi1/0/1',
            description: 'Primary Uplink to DIST-SW1',
          },
          {
            name: 'Gi1/0/24',
            ipAddress: 'trunk',
            connectedTo: 'DIST-SW2 Gi1/0/1',
            description: 'Secondary Uplink to DIST-SW2',
          },
        ],
        baseConfig: [
          'hostname ACC-SW1',
          'vlan 20',
          ' name USERS',
          'interface Vlan20',
          ' ip address 10.10.20.10 255.255.255.0',
          ' no shutdown',
          'ip default-gateway 10.10.20.1',
          'interface GigabitEthernet1/0/23',
          ' description To DIST-SW1 Gi1/0/1',
          ' switchport mode trunk',
          ' no shutdown',
          'interface GigabitEthernet1/0/24',
          ' description To DIST-SW2 Gi1/0/1',
          ' switchport mode trunk',
          ' no shutdown',
        ],
      },
      {
        id: 'dsw1',
        hostname: 'DIST-SW1',
        role: 'Dist / Core Switch 1',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9300',
        loopbackIp: '10.255.1.1/32',
        interfaces: [
          {
            name: 'Loopback0',
            ipAddress: '10.255.1.1/32',
            description: 'Router-ID & Mgmt',
          },
          {
            name: 'Vlan20',
            ipAddress: '10.10.20.1/24',
            description: 'Default Gateway VLAN 20',
          },
          {
            name: 'Gi1/0/1',
            ipAddress: 'trunk',
            connectedTo: 'ACC-SW1 Gi1/0/23',
            description: 'Downlink to ACC-SW1',
          },
          {
            name: 'Te1/1/1',
            ipAddress: '10.10.1.1/30',
            connectedTo: 'EDGE-R1 Gi1',
            description: 'L3 Uplink to EDGE-R1',
          },
          {
            name: 'Te1/1/2',
            ipAddress: '10.10.12.1/30',
            connectedTo: 'DIST-SW2 Te1/1/2',
            description: 'L3 Peer Link to DIST-SW2',
          },
        ],
        baseConfig: [
          'hostname DIST-SW1',
          'ip routing',
          'interface Loopback0',
          ' ip address 10.255.1.1 255.255.255.255',
          'interface Vlan20',
          ' ip address 10.10.20.1 255.255.255.0',
          ' no shutdown',
          'interface TenGigabitEthernet1/1/1',
          ' description To EDGE-R1 Gi1',
          ' no switchport',
          ' ip address 10.10.1.1 255.255.255.252',
          ' no shutdown',
          'interface TenGigabitEthernet1/1/2',
          ' description To DIST-SW2 Te1/1/2',
          ' no switchport',
          ' ip address 10.10.12.1 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'dsw2',
        hostname: 'DIST-SW2',
        role: 'Dist / Core Switch 2',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9300',
        loopbackIp: '10.255.1.2/32',
        interfaces: [
          {
            name: 'Loopback0',
            ipAddress: '10.255.1.2/32',
            description: 'Router-ID & Mgmt',
          },
          {
            name: 'Gi1/0/1',
            ipAddress: 'trunk',
            connectedTo: 'ACC-SW1 Gi1/0/24',
            description: 'Downlink to ACC-SW1',
          },
          {
            name: 'Te1/1/1',
            ipAddress: '10.10.2.1/30',
            connectedTo: 'EDGE-R1 Gi2',
            description: 'L3 Uplink to EDGE-R1',
          },
          {
            name: 'Te1/1/2',
            ipAddress: '10.10.12.2/30',
            connectedTo: 'DIST-SW1 Te1/1/2',
            description: 'L3 Peer Link to DIST-SW1',
          },
        ],
        baseConfig: [
          'hostname DIST-SW2',
          'ip routing',
          'interface Loopback0',
          ' ip address 10.255.1.2 255.255.255.255',
          'interface TenGigabitEthernet1/1/1',
          ' description To EDGE-R1 Gi2',
          ' no switchport',
          ' ip address 10.10.2.1 255.255.255.252',
          ' no shutdown',
          'interface TenGigabitEthernet1/1/2',
          ' description To DIST-SW1 Te1/1/2',
          ' no switchport',
          ' ip address 10.10.12.2 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'r1',
        hostname: 'EDGE-R1',
        role: 'WAN Edge Router',
        deviceType: 'router',
        platform: 'Cisco Catalyst 8000v',
        loopbackIp: '10.255.1.3/32',
        interfaces: [
          {
            name: 'Loopback0',
            ipAddress: '10.255.1.3/32',
            description: 'Router-ID Loopback',
          },
          {
            name: 'Gi1',
            ipAddress: '10.10.1.2/30',
            connectedTo: 'DIST-SW1 Te1/1/1',
            description: 'Primary Core Link',
          },
          {
            name: 'Gi2',
            ipAddress: '10.10.2.2/30',
            connectedTo: 'DIST-SW2 Te1/1/1',
            description: 'Secondary Core Link',
          },
          {
            name: 'Gi3',
            ipAddress: '203.0.113.2/30',
            connectedTo: 'WAN-SRV1 eth0',
            description: 'ISP / Cloud Edge Hand-off',
          },
        ],
        baseConfig: [
          'hostname EDGE-R1',
          'interface Loopback0',
          ' ip address 10.255.1.3 255.255.255.255',
          'interface GigabitEthernet1',
          ' ip address 10.10.1.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet2',
          ' ip address 10.10.2.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet3',
          ' ip address 203.0.113.2 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'cloud1',
        hostname: 'WAN-SRV1',
        role: 'ISP / Cloud DNS Edge',
        deviceType: 'cloud',
        platform: 'Cloud Edge Simulator',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '203.0.113.1/30',
            connectedTo: 'EDGE-R1 Gi3',
            description: 'Public WAN / DNS Server',
          },
        ],
        baseConfig: [
          '! WAN-SRV1 Cloud / DNS Edge',
          'ip addr add 203.0.113.1/30 dev eth0',
          'ip route add 10.10.0.0/16 via 203.0.113.2',
        ],
      },
    ],
    links: [
      {
        id: 'na-sw1-dsw1',
        source: 'sw1',
        target: 'dsw1',
        sourceIntf: 'Gi1/0/23',
        targetIntf: 'Gi1/0/1',
        subnet: 'VLAN 20 Trunk',
        linkType: 'trunk',
      },
      {
        id: 'na-sw1-dsw2',
        source: 'sw1',
        target: 'dsw2',
        sourceIntf: 'Gi1/0/24',
        targetIntf: 'Gi1/0/1',
        subnet: 'VLAN 20 Trunk',
        linkType: 'trunk',
      },
      {
        id: 'na-dsw1-dsw2',
        source: 'dsw1',
        target: 'dsw2',
        sourceIntf: 'Te1/1/2',
        targetIntf: 'Te1/1/2',
        subnet: '10.10.12.0/30',
        sourceIp: '10.10.12.1',
        targetIp: '10.10.12.2',
        linkType: 'ethernet',
      },
      {
        id: 'na-dsw1-r1',
        source: 'dsw1',
        target: 'r1',
        sourceIntf: 'Te1/1/1',
        targetIntf: 'Gi1',
        subnet: '10.10.1.0/30',
        sourceIp: '10.10.1.1',
        targetIp: '10.10.1.2',
        linkType: 'ethernet',
      },
      {
        id: 'na-dsw2-r1',
        source: 'dsw2',
        target: 'r1',
        sourceIntf: 'Te1/1/1',
        targetIntf: 'Gi2',
        subnet: '10.10.2.0/30',
        sourceIp: '10.10.2.1',
        targetIp: '10.10.2.2',
        linkType: 'ethernet',
      },
      {
        id: 'na-r1-cloud1',
        source: 'r1',
        target: 'cloud1',
        sourceIntf: 'Gi3',
        targetIntf: 'eth0',
        subnet: '203.0.113.0/30',
        sourceIp: '203.0.113.2',
        targetIp: '203.0.113.1',
        linkType: 'ethernet',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Baseline 3-Tier Roles & L1/L2 Links',
        goalSummary:
          'Verify hardware inventory, IOS-XE version, and up/up state across Access, Distribution/Core, and WAN Edge tiers.',
        zones: [
          defineZone({
            id: 'z-na-access',
            label: 'Access Tier',
            sublabel: 'L2 Switching',
            color: 'cyan',
            nodeIds: ['sw1'],
            dashed: true,
          }),
          defineZone({
            id: 'z-na-dist',
            label: 'Dist / Core Tier',
            sublabel: 'Redundant L3 Agg',
            color: 'blue',
            nodeIds: ['dsw1', 'dsw2'],
            dashed: true,
          }),
          defineZone({
            id: 'z-na-wan',
            label: 'WAN Edge & Cloud',
            sublabel: 'Public /30 Edge',
            color: 'amber',
            nodeIds: ['r1', 'cloud1'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'sw1', label: 'VLAN20 .10', color: 'cyan' },
          { nodeId: 'dsw1', label: 'Core L3 GW', color: 'blue' },
          { nodeId: 'r1', label: 'WAN Border', color: 'amber' },
        ],
        linkOverlays: [
          { linkId: 'na-sw1-dsw1', protocolBadge: 'L2 Trunk', color: 'cyan' },
          { linkId: 'na-dsw1-r1', protocolBadge: 'L3 Core /30', color: 'blue' },
          { linkId: 'na-r1-cloud1', protocolBadge: 'WAN Hand-off', color: 'amber' },
        ],
        configDeltaByNode: {
          sw1: ['interface Vlan20', ' description Campus Access Mgmt'],
          r1: ['interface GigabitEthernet3', ' description Public ISP Link'],
        },
        verificationChecklist: [
          {
            device: 'EDGE-R1',
            command: 'show ip interface brief',
            expected: 'Gi1, Gi2, Gi3 show up/up with assigned IPv4 addresses',
          },
          {
            device: 'ACC-SW1',
            command: 'show version',
            expected: 'Catalyst 9200 IOS-XE image and uptime displayed',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'ARP Resolution & Ethernet II GW Lookup',
        goalSummary:
          'Trigger ARP broadcasts inside VLAN 20 and confirm remote destinations resolve to the local gateway MAC.',
        nodeBadges: [
          { nodeId: 'sw1', label: 'GW 10.10.20.1', color: 'emerald' },
          { nodeId: 'dsw1', label: 'ARP Cache OK', color: 'emerald' },
        ],
        linkOverlays: [
          {
            linkId: 'na-sw1-dsw1',
            protocolBadge: 'ARP / Eth II',
            color: 'emerald',
            highlight: true,
          },
        ],
        configDeltaByNode: {
          sw1: ['! Clear stale entries & ping gateway', '! ping 10.10.20.1'],
          dsw1: ['interface Vlan20', ' ip proxy-arp'],
        },
        verificationChecklist: [
          {
            device: 'DIST-SW1',
            command: 'show arp',
            expected: '10.10.20.10 mapped to ACC-SW1 VLAN20 MAC address',
          },
          {
            device: 'ACC-SW1',
            command: 'show arp',
            expected: '10.10.20.1 resolved on Vlan20 for remote egress',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'IPv4 Campus Routing & WAN Egress',
        goalSummary:
          'Establish default and return routes across Distribution/Core and WAN Edge to reach cloud server 203.0.113.1.',
        replaceZoneIds: ['z-na-access', 'z-na-dist', 'z-na-wan'],
        zones: [
          defineZone({
            id: 'z-na-campus',
            label: 'Enterprise Campus',
            sublabel: '10.10.0.0/16 Internal',
            color: 'emerald',
            nodeIds: ['sw1', 'dsw1', 'dsw2', 'r1'],
            dashed: true,
          }),
          defineZone({
            id: 'z-na-cloud',
            label: 'External Cloud',
            sublabel: '203.0.113.0/30',
            color: 'amber',
            nodeIds: ['cloud1'],
            dashed: true,
          }),
        ],
        linkOverlays: [
          {
            linkId: 'na-dsw1-r1',
            protocolBadge: 'Default → R1',
            color: 'emerald',
            highlight: true,
          },
          {
            linkId: 'na-dsw2-r1',
            protocolBadge: 'Backup → R1',
            color: 'blue',
          },
          {
            linkId: 'na-r1-cloud1',
            protocolBadge: '0.0.0.0/0 → ISP',
            color: 'amber',
            highlight: true,
          },
        ],
        configDeltaByNode: {
          dsw1: ['ip route 0.0.0.0 0.0.0.0 10.10.1.2'],
          dsw2: ['ip route 0.0.0.0 0.0.0.0 10.10.2.2'],
          r1: [
            'ip route 0.0.0.0 0.0.0.0 203.0.113.1',
            'ip route 10.10.20.0 255.255.255.0 10.10.1.1',
            'ip route 10.10.20.0 255.255.255.0 10.10.2.1 20',
          ],
        },
        verificationChecklist: [
          {
            device: 'EDGE-R1',
            command: 'show ip route',
            expected: 'Default route via 203.0.113.1 and LAN route via 10.10.1.1',
          },
          {
            device: 'ACC-SW1',
            command: 'ping 203.0.113.1',
            expected: '5/5 ICMP echo replies from WAN-SRV1',
          },
        ],
      },
      {
        stepNumber: 4,
        title: 'SSH Management & TCP/UDP Baseline',
        goalSummary:
          'Secure management access with SSHv2 (TCP/22), configure DNS/NTP toward WAN-SRV1, and inspect socket states.',
        nodeBadges: [
          { nodeId: 'r1', label: 'SSHv2 TCP/22', color: 'violet' },
          { nodeId: 'cloud1', label: 'DNS/NTP .1', color: 'amber' },
        ],
        linkOverlays: [
          {
            linkId: 'na-r1-cloud1',
            protocolBadge: 'SSH / DNS / NTP',
            color: 'violet',
            highlight: true,
          },
        ],
        configDeltaByNode: {
          r1: [
            'ip domain name lab.local',
            'crypto key generate rsa modulus 2048',
            'ip ssh version 2',
            'username admin privilege 15 secret Cisco123!',
            'ip name-server 203.0.113.1',
            'ntp server 203.0.113.1',
            'line vty 0 4',
            ' login local',
            ' transport input ssh',
          ],
        },
        verificationChecklist: [
          {
            device: 'EDGE-R1',
            command: 'show ip ssh',
            expected: 'SSH Enabled - version 2.0',
          },
          {
            device: 'EDGE-R1',
            command: 'show tcp brief',
            expected: 'Active SSH session on local port 22 in ESTAB state',
          },
        ],
      },
    ],
  }),

  /* -------------------------------------------------------------------------- */
  /* 2. Cabling, Interfaces & Switching (Domain 1.2 & 1.3) — star-5             */
  /* -------------------------------------------------------------------------- */
  'ccna-cabling-interfaces-switching': createTopologyPlan({
    topicId: 'ccna-cabling-interfaces-switching',
    title: 'Campus Access Switching, Media, PoE & Duplex Diagnostics',
    baseSummary:
      'Fiber distribution core (CORE-SW1) linked via 10GBASE-SR to a PoE+ access switch (ACCESS-SW1) serving a Class 6 AP (AP1-POE) and two test clients (PC1, PC2).',
    goalSummary:
      'Verify SFP optics and PoE power budgets, observe CAM MAC learning/filtering, diagnose a half/full duplex mismatch, and restore auto-negotiation.',
    layout: 'star-5',
    devices: [
      {
        id: 'core1',
        hostname: 'CORE-SW1',
        role: 'Fiber Distribution Switch',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9500',
        loopbackIp: '10.255.2.1/32',
        interfaces: [
          {
            name: 'Vlan10',
            ipAddress: '10.10.10.1/24',
            description: 'VLAN 10 Gateway',
          },
          {
            name: 'Te1/1/1',
            ipAddress: 'trunk',
            connectedTo: 'ACCESS-SW1 Te1/1/1',
            description: '10GBASE-SR Multimode Fiber',
          },
        ],
        baseConfig: [
          'hostname CORE-SW1',
          'vlan 10',
          ' name CAMPUS_DATA',
          'interface Vlan10',
          ' ip address 10.10.10.1 255.255.255.0',
          ' no shutdown',
          'interface TenGigabitEthernet1/1/1',
          ' description 10GBASE-SR to ACCESS-SW1',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 10',
          ' no shutdown',
        ],
      },
      {
        id: 'ap1',
        hostname: 'AP1-POE',
        role: 'PoE+ AP (Class 6 PD)',
        deviceType: 'host',
        platform: 'Catalyst 9136I AP',
        interfaces: [
          {
            name: 'mGig0',
            ipAddress: '10.10.10.21/24',
            connectedTo: 'ACCESS-SW1 Gi1/0/1',
            description: '802.3bt Type 3 PoE Uplink',
          },
        ],
        baseConfig: [
          '! AP1-POE Powered Device',
          '! Draws 802.3bt Class 6 (51W PD / 60W PSE)',
          'ip addr 10.10.10.21/24 gw 10.10.10.1',
        ],
      },
      {
        id: 'sw1',
        hostname: 'ACCESS-SW1',
        role: 'PoE+ Access Switch',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9300-48P',
        loopbackIp: '10.255.2.2/32',
        interfaces: [
          {
            name: 'Vlan10',
            ipAddress: '10.10.10.2/24',
            description: 'Management SVI',
          },
          {
            name: 'Te1/1/1',
            ipAddress: 'trunk',
            connectedTo: 'CORE-SW1 Te1/1/1',
            description: 'SFP-10GBASE-SR Uplink',
          },
          {
            name: 'Gi1/0/1',
            ipAddress: 'access v10',
            connectedTo: 'AP1-POE mGig0',
            description: 'PoE++ Access Port',
          },
          {
            name: 'Gi1/0/12',
            ipAddress: 'access v10',
            connectedTo: 'PC1 eth0',
            description: 'Cat6 Copper to PC1',
          },
          {
            name: 'Gi1/0/13',
            ipAddress: 'access v10',
            connectedTo: 'PC2 eth0',
            description: 'Cat6 Copper to PC2',
          },
        ],
        baseConfig: [
          'hostname ACCESS-SW1',
          'vlan 10',
          ' name CAMPUS_DATA',
          'interface Vlan10',
          ' ip address 10.10.10.2 255.255.255.0',
          ' no shutdown',
          'interface TenGigabitEthernet1/1/1',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 10',
          'interface range GigabitEthernet1/0/1, Gi1/0/12-13',
          ' switchport mode access',
          ' switchport access vlan 10',
          ' no shutdown',
        ],
      },
      {
        id: 'pc1',
        hostname: 'PC1',
        role: 'Test Client (Duplex Lab)',
        deviceType: 'host',
        platform: 'Linux Workstation',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '10.10.10.11/24',
            connectedTo: 'ACCESS-SW1 Gi1/0/12',
            description: 'Cat6 UTP Patch',
          },
        ],
        baseConfig: [
          '! PC1 Linux Endpoint',
          'ip addr add 10.10.10.11/24 dev eth0',
          'ip route add default via 10.10.10.1',
        ],
      },
      {
        id: 'pc2',
        hostname: 'PC2',
        role: 'Test Client (Peer)',
        deviceType: 'host',
        platform: 'Linux Workstation',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '10.10.10.12/24',
            connectedTo: 'ACCESS-SW1 Gi1/0/13',
            description: 'Cat6 UTP Patch',
          },
        ],
        baseConfig: [
          '! PC2 Linux Endpoint',
          'ip addr add 10.10.10.12/24 dev eth0',
          'ip route add default via 10.10.10.1',
        ],
      },
    ],
    links: [
      {
        id: 'cab-core-sw1',
        source: 'core1',
        target: 'sw1',
        sourceIntf: 'Te1/1/1',
        targetIntf: 'Te1/1/1',
        subnet: '10G-SR Fiber',
        linkType: 'trunk',
      },
      {
        id: 'cab-sw1-ap1',
        source: 'sw1',
        target: 'ap1',
        sourceIntf: 'Gi1/0/1',
        targetIntf: 'mGig0',
        subnet: '10.10.10.0/24',
        targetIp: '10.10.10.21',
        linkType: 'ethernet',
      },
      {
        id: 'cab-sw1-pc1',
        source: 'sw1',
        target: 'pc1',
        sourceIntf: 'Gi1/0/12',
        targetIntf: 'eth0',
        subnet: '10.10.10.0/24',
        targetIp: '10.10.10.11',
        linkType: 'ethernet',
      },
      {
        id: 'cab-sw1-pc2',
        source: 'sw1',
        target: 'pc2',
        sourceIntf: 'Gi1/0/13',
        targetIntf: 'eth0',
        subnet: '10.10.10.0/24',
        targetIp: '10.10.10.12',
        linkType: 'ethernet',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Audit Optics, Media & PoE+ Budget',
        goalSummary:
          'Verify 10GBASE-SR multimode fiber SFP status on Te1/1/1 and 802.3bt Class 6 PoE allocation on Gi1/0/1.',
        zones: [
          defineZone({
            id: 'z-cab-vlan10',
            label: 'VLAN 10 Access LAN',
            sublabel: '10.10.10.0/24 · PoE+ Edge',
            color: 'cyan',
            nodeIds: ['core1', 'sw1', 'ap1', 'pc1', 'pc2'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'ap1', label: 'PoE Class 6', color: 'amber' },
          { nodeId: 'sw1', label: 'SVI 10.10.10.2', color: 'cyan' },
        ],
        linkOverlays: [
          { linkId: 'cab-core-sw1', protocolBadge: 'SFP-10G-SR', color: 'violet', highlight: true },
          { linkId: 'cab-sw1-ap1', protocolBadge: '802.3bt PoE', color: 'amber' },
          { linkId: 'cab-sw1-pc1', protocolBadge: 'Cat6 1G-Full', color: 'emerald' },
          { linkId: 'cab-sw1-pc2', protocolBadge: 'Cat6 1G-Full', color: 'emerald' },
        ],
        configDeltaByNode: {
          sw1: [
            'interface GigabitEthernet1/0/1',
            ' description AP1-POE 802.3bt',
            ' power inline auto',
          ],
        },
        verificationChecklist: [
          {
            device: 'ACCESS-SW1',
            command: 'show power inline',
            expected: 'Gi1/0/1 shows on with IEEE Class 6 and budget margin',
          },
          {
            device: 'ACCESS-SW1',
            command: 'show interfaces status',
            expected: 'Te1/1/1 reports SFP-10GBase-SR, Gi1/0/12-13 a-full a-1000',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'CAM Table Learning & Unicast Filtering',
        goalSummary:
          'Clear dynamic MAC entries, ping PC2 from PC1, and confirm source MAC learning and unicast switching.',
        nodeBadges: [
          { nodeId: 'sw1', label: 'CAM 300s Aging', color: 'blue' },
          { nodeId: 'pc2', label: 'MAC Learned', color: 'blue' },
        ],
        linkOverlays: [
          { linkId: 'cab-sw1-pc1', protocolBadge: 'Src MAC Learn', color: 'blue', highlight: true },
          { linkId: 'cab-sw1-pc2', protocolBadge: 'Unicast Filter', color: 'blue', highlight: true },
        ],
        configDeltaByNode: {
          sw1: [
            'mac address-table aging-time 300',
            '! clear mac address-table dynamic',
          ],
        },
        verificationChecklist: [
          {
            device: 'ACCESS-SW1',
            command: 'show mac address-table dynamic',
            expected: 'PC1 (Gi1/0/12) and PC2 (Gi1/0/13) listed DYNAMIC in VLAN 10',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'Diagnose Half/Full Duplex Mismatch',
        goalSummary:
          'Reproduce a speed 100 / duplex half mismatch on Gi1/0/12 against PC1 hardcoded 100/full and inspect error counters.',
        nodeBadges: [
          { nodeId: 'pc1', label: 'CRC / Frame Err', color: 'rose' },
        ],
        linkOverlays: [
          {
            linkId: 'cab-sw1-pc1',
            protocolBadge: '100/Half! LateCol',
            color: 'rose',
            highlight: true,
          },
        ],
        configDeltaByNode: {
          sw1: [
            'interface GigabitEthernet1/0/12',
            ' speed 100',
            ' duplex half',
            '! clear counters GigabitEthernet1/0/12',
          ],
        },
        verificationChecklist: [
          {
            device: 'ACCESS-SW1',
            command: 'show interfaces Gi1/0/12',
            expected: 'Rising late collisions on half-duplex switch side',
          },
          {
            device: 'PC1',
            command: 'ip -s link show eth0',
            expected: 'Rising RX CRC / frame errors on full-duplex client',
          },
        ],
      },
      {
        stepNumber: 4,
        title: 'Restore Auto-Negotiation & MDIX',
        goalSummary:
          'Re-enable auto-negotiation on both ends, clear counters, and verify zero new CRC, runts, or late collisions.',
        nodeBadges: [
          { nodeId: 'pc1', label: 'a-1000 a-full OK', color: 'emerald' },
        ],
        linkOverlays: [
          {
            linkId: 'cab-sw1-pc1',
            protocolBadge: 'Auto 1G-Full OK',
            color: 'emerald',
            highlight: true,
          },
        ],
        configDeltaByNode: {
          sw1: [
            'interface GigabitEthernet1/0/12',
            ' speed auto',
            ' duplex auto',
            ' mdix auto',
          ],
        },
        verificationChecklist: [
          {
            device: 'ACCESS-SW1',
            command: 'show interfaces status | inc Gi1/0/12',
            expected: 'Gi1/0/12 connected a-full a-1000 10/100/1000BaseTX',
          },
          {
            device: 'ACCESS-SW1',
            command: 'show interfaces Gi1/0/12 counters errors',
            expected: 'Zero incrementing FCS/CRC, runts, or late collisions',
          },
        ],
      },
    ],
  }),

  /* -------------------------------------------------------------------------- */
  /* 3. IPv4 Subnetting & VLSM (Domain 1.6 & 1.7) — dual-isp-edge-5             */
  /* -------------------------------------------------------------------------- */
  'ccna-ipv4-subnetting-vlsm': createTopologyPlan({
    topicId: 'ccna-ipv4-subnetting-vlsm',
    title: 'Multi-Site Enterprise VLSM & Subnet Allocation',
    baseSummary:
      'Carve 192.168.50.0/24 into non-overlapping /25 (Engineering), /26 (Sales), /27 (Reserved IoT), and /30 (WAN P2P) subnets anchored at R1-BRANCH toward R2-WAN-CORE and HQ-DC-SRV.',
    goalSummary:
      'Implement exact VLSM boundaries with zero overlap, summarize four contiguous HQ /24 networks into 10.10.16.0/22, and verify host masks and default gateways.',
    layout: 'dual-isp-edge-5',
    devices: [
      {
        id: 'eng1',
        hostname: 'ENG-LAN',
        role: 'Engineering Host (/25)',
        deviceType: 'host',
        platform: 'Linux Client',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '192.168.50.15/25',
            connectedTo: 'R1-BRANCH Gi1',
            description: 'GW 192.168.50.1 (126 hosts)',
          },
        ],
        baseConfig: [
          '! Engineering LAN (192.168.50.0/25)',
          'ip addr add 192.168.50.15/25 dev eth0',
          'ip route add default via 192.168.50.1',
        ],
      },
      {
        id: 'r1',
        hostname: 'R1-BRANCH',
        role: 'Branch VLSM Gateway',
        deviceType: 'router',
        platform: 'Cisco Catalyst 8000v',
        loopbackIp: '10.255.3.1/32',
        interfaces: [
          {
            name: 'Loopback0',
            ipAddress: '10.255.3.1/32',
            description: 'Router-ID Loopback',
          },
          {
            name: 'Gi1',
            ipAddress: '192.168.50.1/25',
            connectedTo: 'ENG-LAN eth0',
            description: 'Engineering /25 GW',
          },
          {
            name: 'Gi2',
            ipAddress: '192.168.50.129/26',
            connectedTo: 'SALES-LAN eth0',
            description: 'Sales /26 GW',
          },
          {
            name: 'Gi3',
            ipAddress: '192.168.50.241/30',
            connectedTo: 'R2-WAN-CORE Gi1',
            description: 'WAN P2P /30 Link',
          },
        ],
        baseConfig: [
          'hostname R1-BRANCH',
          'interface Loopback0',
          ' ip address 10.255.3.1 255.255.255.255',
          'interface GigabitEthernet1',
          ' description Engineering /25',
          ' ip address 192.168.50.1 255.255.255.128',
          ' no shutdown',
          'interface GigabitEthernet2',
          ' description Sales /26',
          ' ip address 192.168.50.129 255.255.255.192',
          ' no shutdown',
          'interface GigabitEthernet3',
          ' description WAN P2P /30',
          ' ip address 192.168.50.241 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'sales1',
        hostname: 'SALES-LAN',
        role: 'Sales Host (/26)',
        deviceType: 'host',
        platform: 'Windows / Linux Host',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '192.168.50.140/26',
            connectedTo: 'R1-BRANCH Gi2',
            description: 'GW 192.168.50.129 (62 hosts)',
          },
        ],
        baseConfig: [
          '! Sales LAN (192.168.50.128/26)',
          'ip addr add 192.168.50.140/26 dev eth0',
          'ip route add default via 192.168.50.129',
        ],
      },
      {
        id: 'r2',
        hostname: 'R2-WAN-CORE',
        role: 'WAN Core & Summary Peer',
        deviceType: 'router',
        platform: 'Cisco Catalyst 8000v',
        loopbackIp: '10.255.3.2/32',
        interfaces: [
          {
            name: 'Loopback0',
            ipAddress: '10.255.3.2/32',
            description: 'Router-ID Loopback',
          },
          {
            name: 'Gi1',
            ipAddress: '192.168.50.242/30',
            connectedTo: 'R1-BRANCH Gi3',
            description: 'Branch WAN /30 Peer',
          },
          {
            name: 'Gi2',
            ipAddress: '10.10.18.1/24',
            connectedTo: 'HQ-DC-SRV eth0',
            description: 'HQ App Subnet (10.10.18.0/24)',
          },
        ],
        baseConfig: [
          'hostname R2-WAN-CORE',
          'interface Loopback0',
          ' ip address 10.255.3.2 255.255.255.255',
          'interface GigabitEthernet1',
          ' ip address 192.168.50.242 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet2',
          ' ip address 10.10.18.1 255.255.255.0',
          ' no shutdown',
        ],
      },
      {
        id: 'hq1',
        hostname: 'HQ-DC-SRV',
        role: 'HQ Summary Target Server',
        deviceType: 'server',
        platform: 'Linux App Server',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '10.10.18.10/24',
            connectedTo: 'R2-WAN-CORE Gi2',
            description: 'Inside 10.10.16.0/22 Block',
          },
        ],
        baseConfig: [
          '! HQ Server inside 10.10.16.0/22 summary',
          'ip addr add 10.10.18.10/24 dev eth0',
          'ip route add default via 10.10.18.1',
        ],
      },
    ],
    links: [
      {
        id: 'vlsm-eng-r1',
        source: 'eng1',
        target: 'r1',
        sourceIntf: 'eth0',
        targetIntf: 'Gi1',
        subnet: '192.168.50.0/25',
        sourceIp: '192.168.50.15',
        targetIp: '192.168.50.1',
        linkType: 'ethernet',
      },
      {
        id: 'vlsm-r1-sales',
        source: 'r1',
        target: 'sales1',
        sourceIntf: 'Gi2',
        targetIntf: 'eth0',
        subnet: '192.168.50.128/26',
        sourceIp: '192.168.50.129',
        targetIp: '192.168.50.140',
        linkType: 'ethernet',
      },
      {
        id: 'vlsm-r1-r2',
        source: 'r1',
        target: 'r2',
        sourceIntf: 'Gi3',
        targetIntf: 'Gi1',
        subnet: '192.168.50.240/30',
        sourceIp: '192.168.50.241',
        targetIp: '192.168.50.242',
        linkType: 'ethernet',
      },
      {
        id: 'vlsm-r2-hq',
        source: 'r2',
        target: 'hq1',
        sourceIntf: 'Gi2',
        targetIntf: 'eth0',
        subnet: '10.10.18.0/24',
        sourceIp: '10.10.18.1',
        targetIp: '10.10.18.10',
        linkType: 'ethernet',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Assign Non-Overlapping VLSM Subnets',
        goalSummary:
          'Verify /25 (126 hosts), /26 (62 hosts), and /30 (2 hosts) carved sequentially from 192.168.50.0/24.',
        zones: [
          defineZone({
            id: 'z-vlsm-branch',
            label: '192.168.50.0/24 VLSM',
            sublabel: '/25 · /26 · /30 No Overlap',
            color: 'cyan',
            nodeIds: ['eng1', 'r1', 'sales1', 'r2'],
            dashed: true,
          }),
        ],
        linkOverlays: [
          { linkId: 'vlsm-eng-r1', protocolBadge: '/25 · 126 Hosts', color: 'cyan' },
          { linkId: 'vlsm-r1-sales', protocolBadge: '/26 · 62 Hosts', color: 'blue' },
          { linkId: 'vlsm-r1-r2', protocolBadge: '/30 · 2 Hosts', color: 'amber' },
        ],
        configDeltaByNode: {
          r1: [
            '! .0/25  -> .1 to .126 (bcast .127)',
            '! .128/26 -> .129 to .190 (bcast .191)',
            '! .240/30 -> .241 to .242 (bcast .243)',
          ],
        },
        verificationChecklist: [
          {
            device: 'R1-BRANCH',
            command: 'show ip interface brief',
            expected: 'Gi1, Gi2, Gi3 up/up with .1, .129, and .241',
          },
          {
            device: 'R1-BRANCH',
            command: 'show ip route connected',
            expected: 'Non-overlapping /25, /26, and /30 connected prefixes',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Add /27 Spare & HQ /24 Networks',
        goalSummary:
          'Allocate 192.168.50.192/27 (30 hosts) for IoT growth on R1 and contiguous 10.10.16-19.0/24 networks on R2.',
        zones: [
          defineZone({
            id: 'z-vlsm-hq',
            label: '10.10.16.0/22 HQ',
            sublabel: 'Four Contiguous /24s',
            color: 'violet',
            nodeIds: ['r2', 'hq1'],
            dashed: true,
          }),
        ],
        addedInterfacesByNode: {
          r1: [
            {
              name: 'Loopback10',
              ipAddress: '192.168.50.193/27',
              description: 'Reserved IoT /27 (30 hosts)',
            },
          ],
          r2: [
            {
              name: 'Loopback16',
              ipAddress: '10.10.16.1/24',
              description: 'HQ Block 16',
            },
            {
              name: 'Loopback17',
              ipAddress: '10.10.17.1/24',
              description: 'HQ Block 17',
            },
            {
              name: 'Loopback19',
              ipAddress: '10.10.19.1/24',
              description: 'HQ Block 19',
            },
          ],
        },
        nodeBadges: [
          { nodeId: 'r1', label: 'Lo10 .193/27', color: 'cyan' },
          { nodeId: 'r2', label: '10.10.16-19/24', color: 'violet' },
        ],
        configDeltaByNode: {
          r1: [
            'interface Loopback10',
            ' description Reserved IoT /27',
            ' ip address 192.168.50.193 255.255.255.224',
          ],
          r2: [
            'interface Loopback16',
            ' ip address 10.10.16.1 255.255.255.0',
            'interface Loopback17',
            ' ip address 10.10.17.1 255.255.255.0',
            'interface Loopback19',
            ' ip address 10.10.19.1 255.255.255.0',
          ],
        },
        verificationChecklist: [
          {
            device: 'R2-WAN-CORE',
            command: 'show ip route connected',
            expected: '10.10.16.0/24 through 10.10.19.0/24 present',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'Install Exact /22 & /24 Summary Routes',
        goalSummary:
          'Point a single exact 10.10.16.0/22 summary route toward R2 and return 192.168.50.0/24 summary toward R1.',
        linkOverlays: [
          {
            linkId: 'vlsm-r1-r2',
            protocolBadge: 'Summary /22 ⇄ /24',
            color: 'emerald',
            highlight: true,
          },
        ],
        configDeltaByNode: {
          r1: ['ip route 10.10.16.0 255.255.252.0 192.168.50.242'],
          r2: ['ip route 192.168.50.0 255.255.255.0 192.168.50.241'],
        },
        verificationChecklist: [
          {
            device: 'R1-BRANCH',
            command: 'show ip route 10.10.18.10',
            expected: 'Matches 10.10.16.0/22 via 192.168.50.242',
          },
          {
            device: 'R1-BRANCH',
            command: 'ping 10.10.19.1',
            expected: '5/5 replies from HQ loopback inside /22 summary',
          },
        ],
      },
      {
        stepNumber: 4,
        title: 'Verify Client Masks & Gateways',
        goalSummary:
          'Confirm ENG-LAN (/25) and SALES-LAN (/26) match their exact subnet masks, default gateways, and HQ reachability.',
        nodeBadges: [
          { nodeId: 'eng1', label: 'GW .1 (/25)', color: 'emerald' },
          { nodeId: 'sales1', label: 'GW .129 (/26)', color: 'emerald' },
          { nodeId: 'hq1', label: 'Reachable OK', color: 'emerald' },
        ],
        configDeltaByNode: {
          eng1: ['! ip addr && ip route', '! ping 10.10.18.10'],
          sales1: ['! ip addr && ip route', '! ping 10.10.18.10'],
        },
        verificationChecklist: [
          {
            device: 'ENG-LAN',
            command: 'ip route',
            expected: '192.168.50.0/25 dev eth0; default via 192.168.50.1',
          },
          {
            device: 'SALES-LAN',
            command: 'ip neigh show',
            expected: 'ARP entry resolved for default gateway 192.168.50.129',
          },
        ],
      },
    ],
  }),

  /* -------------------------------------------------------------------------- */
  /* 4. IPv6 Addressing (Domain 1.8 & 1.9) — linear-5                           */
  /* -------------------------------------------------------------------------- */
  'ccna-ipv6-addressing': createTopologyPlan({
    topicId: 'ccna-ipv6-addressing',
    title: 'Dual-Stack IPv6 GUA, Link-Local, EUI-64 & NDP Lab',
    baseSummary:
      'Linear dual-stack path from SLAAC client (PC1-SLAAC) through ACCESS-SW1 and R1-GW across an EUI-64 P2P link to R2-PEER and server SRV1-V6.',
    goalSummary:
      'Enable IPv6 unicast routing, assign deterministic Link-Local gateways, derive Modified EUI-64 addresses, verify SLAAC/NDP, and validate dual-stack reachability.',
    layout: 'linear-5',
    devices: [
      {
        id: 'pc1',
        hostname: 'PC1-SLAAC',
        role: 'SLAAC Client Endpoint',
        deviceType: 'host',
        platform: 'Linux Client',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '2001:db8:10::/64',
            connectedTo: 'ACCESS-SW1 Gi1/0/1',
            description: 'SLAAC Auto + Dual-Stack',
          },
        ],
        baseConfig: [
          '! PC1-SLAAC Endpoint',
          '! Accepts ICMPv6 RA from R1-GW (fe80::1)',
          'ip addr add 10.10.10.15/24 dev eth0',
        ],
      },
      {
        id: 'sw1',
        hostname: 'ACCESS-SW1',
        role: 'L2 Access Switch',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9200',
        interfaces: [
          {
            name: 'Vlan10',
            ipAddress: '10.10.10.2/24',
            description: 'IPv4 Mgmt SVI',
          },
          {
            name: 'Gi1/0/1',
            ipAddress: 'access v10',
            connectedTo: 'PC1-SLAAC eth0',
            description: 'SLAAC Client Port',
          },
          {
            name: 'Gi1/0/24',
            ipAddress: 'access v10',
            connectedTo: 'R1-GW Gi1',
            description: 'Uplink to IPv6 Gateway',
          },
        ],
        baseConfig: [
          'hostname ACCESS-SW1',
          'vlan 10',
          ' name V6_CLIENTS',
          'interface range GigabitEthernet1/0/1, Gi1/0/24',
          ' switchport mode access',
          ' switchport access vlan 10',
          ' no shutdown',
        ],
      },
      {
        id: 'r1',
        hostname: 'R1-GW',
        role: 'IPv6 LAN Gateway',
        deviceType: 'router',
        platform: 'Cisco Catalyst 8000v',
        loopbackIp: '2001:db8::1/128',
        interfaces: [
          {
            name: 'Loopback0',
            ipAddress: '2001:db8::1/128',
            description: 'IPv6 Loopback ID',
          },
          {
            name: 'Gi1',
            ipAddress: '2001:db8:10::1/64',
            connectedTo: 'ACCESS-SW1 Gi1/0/24',
            description: 'LAN GW (fe80::1)',
          },
          {
            name: 'Gi2',
            ipAddress: '2001:db8:12::/64',
            connectedTo: 'R2-PEER Gi1',
            description: 'P2P EUI-64 Transit',
          },
        ],
        baseConfig: [
          'hostname R1-GW',
          'interface GigabitEthernet1',
          ' ip address 10.10.10.1 255.255.255.0',
          ' no shutdown',
          'interface GigabitEthernet2',
          ' ip address 10.10.12.1 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'r2',
        hostname: 'R2-PEER',
        role: 'IPv6 Core Peer',
        deviceType: 'router',
        platform: 'Cisco Catalyst 8000v',
        loopbackIp: '2001:db8::2/128',
        interfaces: [
          {
            name: 'Loopback0',
            ipAddress: '2001:db8::2/128',
            description: 'IPv6 Loopback ID',
          },
          {
            name: 'Gi1',
            ipAddress: '2001:db8:12::/64',
            connectedTo: 'R1-GW Gi2',
            description: 'P2P EUI-64 Transit',
          },
          {
            name: 'Gi2',
            ipAddress: '2001:db8:20::1/64',
            connectedTo: 'SRV1-V6 eth0',
            description: 'Server GW (fe80::2)',
          },
        ],
        baseConfig: [
          'hostname R2-PEER',
          'interface GigabitEthernet1',
          ' ip address 10.10.12.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet2',
          ' ip address 10.10.20.1 255.255.255.0',
          ' no shutdown',
        ],
      },
      {
        id: 'srv1',
        hostname: 'SRV1-V6',
        role: 'Dual-Stack Server',
        deviceType: 'server',
        platform: 'Linux App Server',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '2001:db8:20::10/64',
            connectedTo: 'R2-PEER Gi2',
            description: 'Dual-Stack Target',
          },
        ],
        baseConfig: [
          '! SRV1-V6 Dual-Stack Server',
          'ip -6 addr add 2001:db8:20::10/64 dev eth0',
          'ip -6 route add default via fe80::2 dev eth0',
          'ip addr add 10.10.20.10/24 dev eth0',
          'ip route add default via 10.10.20.1',
        ],
      },
    ],
    links: [
      {
        id: 'v6-pc1-sw1',
        source: 'pc1',
        target: 'sw1',
        sourceIntf: 'eth0',
        targetIntf: 'Gi1/0/1',
        subnet: '2001:db8:10::/64',
        linkType: 'ethernet',
      },
      {
        id: 'v6-sw1-r1',
        source: 'sw1',
        target: 'r1',
        sourceIntf: 'Gi1/0/24',
        targetIntf: 'Gi1',
        subnet: '2001:db8:10::/64',
        targetIp: '2001:db8:10::1',
        linkType: 'ethernet',
      },
      {
        id: 'v6-r1-r2',
        source: 'r1',
        target: 'r2',
        sourceIntf: 'Gi2',
        targetIntf: 'Gi1',
        subnet: '2001:db8:12::/64',
        linkType: 'ethernet',
      },
      {
        id: 'v6-r2-srv1',
        source: 'r2',
        target: 'srv1',
        sourceIntf: 'Gi2',
        targetIntf: 'eth0',
        subnet: '2001:db8:20::/64',
        sourceIp: '2001:db8:20::1',
        targetIp: '2001:db8:20::10',
        linkType: 'ethernet',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable IPv6 Routing & Link-Local GWs',
        goalSummary:
          'Turn on ipv6 unicast-routing so routers join FF02::2, and assign static GUAs plus manual fe80:: link-local addresses.',
        zones: [
          defineZone({
            id: 'z-v6-lan',
            label: 'LAN 2001:db8:10::/64',
            sublabel: 'SLAAC + fe80::1 GW',
            color: 'cyan',
            nodeIds: ['pc1', 'sw1', 'r1'],
            dashed: true,
          }),
          defineZone({
            id: 'z-v6-srv',
            label: 'SRV 2001:db8:20::/64',
            sublabel: 'Static GUA + fe80::2',
            color: 'violet',
            nodeIds: ['r2', 'srv1'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'r1', label: 'fe80::1 FF02::2', color: 'cyan' },
          { nodeId: 'r2', label: 'fe80::2 FF02::2', color: 'violet' },
        ],
        configDeltaByNode: {
          r1: [
            'ipv6 unicast-routing',
            'interface GigabitEthernet1',
            ' ipv6 address fe80::1 link-local',
            ' ipv6 address 2001:db8:10::1/64',
          ],
          r2: [
            'ipv6 unicast-routing',
            'interface GigabitEthernet2',
            ' ipv6 address fe80::2 link-local',
            ' ipv6 address 2001:db8:20::1/64',
          ],
        },
        verificationChecklist: [
          {
            device: 'R1-GW',
            command: 'show ipv6 interface Gi1',
            expected: 'Shows FE80::1, 2001:DB8:10::1, and FF02::2 group',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Modified EUI-64 P2P & Link-Local Routes',
        goalSummary:
          'Configure 2001:db8:12::/64 eui-64 on the transit link and route across link-local next hops.',
        nodeBadges: [
          { nodeId: 'r1', label: 'EUI-64 Gi2', color: 'blue' },
          { nodeId: 'r2', label: 'EUI-64 Gi1', color: 'blue' },
        ],
        linkOverlays: [
          {
            linkId: 'v6-r1-r2',
            protocolBadge: 'EUI-64 · fe80::',
            color: 'blue',
            highlight: true,
          },
        ],
        configDeltaByNode: {
          r1: [
            'interface GigabitEthernet2',
            ' ipv6 address fe80::1 link-local',
            ' ipv6 address 2001:db8:12::/64 eui-64',
            'ipv6 route 2001:db8:20::/64 GigabitEthernet2 fe80::2',
          ],
          r2: [
            'interface GigabitEthernet1',
            ' ipv6 address fe80::2 link-local',
            ' ipv6 address 2001:db8:12::/64 eui-64',
            'ipv6 route 2001:db8:10::/64 GigabitEthernet1 fe80::1',
          ],
        },
        verificationChecklist: [
          {
            device: 'R1-GW',
            command: 'show ipv6 interface brief Gi2',
            expected: 'IID derived from BIA MAC with FFFE inserted & bit 7 flipped',
          },
          {
            device: 'R1-GW',
            command: 'show interface Gi2 | inc bia',
            expected: 'Confirm MAC matches EUI-64 [EUI] host bits',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'SLAAC Auto-Config, DAD & NDP Cache',
        goalSummary:
          'Verify Router Advertisements populate PC1-SLAAC with a /64 GUA, DAD completes cleanly, and NDP resolves MACs.',
        tunnels: [
          defineTunnel({
            id: 'tun-v6-ra',
            source: 'r1',
            target: 'pc1',
            label: 'ICMPv6 RS/RA (SLAAC)',
            sublabel: 'FF02::1 / FF02::2',
            color: 'emerald',
            style: 'dashed',
            curveOffset: -72,
            bidirectional: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'pc1', label: 'SLAAC + DAD OK', color: 'emerald' },
        ],
        linkOverlays: [
          { linkId: 'v6-pc1-sw1', protocolBadge: 'NDP NS/NA', color: 'emerald' },
          { linkId: 'v6-sw1-r1', protocolBadge: 'NDP NS/NA', color: 'emerald' },
        ],
        configDeltaByNode: {
          r1: ['! Verify RA advertisement defaults on Gi1'],
          pc1: ['! ping -6 2001:db8:10::1'],
        },
        verificationChecklist: [
          {
            device: 'R1-GW',
            command: 'show ipv6 neighbors',
            expected: 'PC1 GUA & FE80:: address in REACH/STALE state with MAC',
          },
        ],
      },
      {
        stepNumber: 4,
        title: 'Dual-Stack IPv4 + IPv6 End-to-End Test',
        goalSummary:
          'Add matching IPv4 static routes alongside IPv6 to validate full dual-stack forwarding to SRV1-V6.',
        zones: [
          defineZone({
            id: 'z-v6-dual',
            label: 'Dual-Stack Core',
            sublabel: 'IPv4 + IPv6 Static',
            color: 'amber',
            nodeIds: ['r1', 'r2'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'srv1', label: 'Dual-Stack OK', color: 'emerald' },
        ],
        configDeltaByNode: {
          r1: ['ip route 10.10.20.0 255.255.255.0 10.10.12.2'],
          r2: ['ip route 10.10.10.0 255.255.255.0 10.10.12.1'],
        },
        verificationChecklist: [
          {
            device: 'R1-GW',
            command: 'show ipv6 route',
            expected: 'Static route to 2001:db8:20::/64 via FE80::2 Gi2',
          },
          {
            device: 'PC1-SLAAC',
            command: 'ping -6 2001:db8:20::10',
            expected: 'End-to-end IPv6 ICMP echo reply from SRV1-V6',
          },
        ],
      },
    ],
  }),

  /* -------------------------------------------------------------------------- */
  /* 5. Wireless Fundamentals (Domain 1.11) — star-5                            */
  /* -------------------------------------------------------------------------- */
  'ccna-wireless-fundamentals': createTopologyPlan({
    topicId: 'ccna-wireless-fundamentals',
    title: 'Multi-Cell Campus 2.4/5 GHz Channel Plan & Roaming Lab',
    baseSummary:
      'Catalyst 9800-CL controller (WLC1) and PoE+ access switch (SW1-POE) feeding three Catalyst 9130AX APs (AP1-WEST, AP2-EAST, AP3-CONF) across Floor 1 RF cells.',
    goalSummary:
      'Build a non-overlapping 2.4 GHz (1/6/11) and 5 GHz UNII-1/3 channel plan, enforce WPA2/WPA3 security with band steering, and validate inter-cell roaming.',
    layout: 'star-5',
    devices: [
      {
        id: 'wlc1',
        hostname: 'WLC1',
        role: 'Catalyst 9800-CL WLC',
        deviceType: 'server',
        platform: 'Cisco C9800-CL WLC',
        interfaces: [
          {
            name: 'Gi1',
            ipAddress: '10.10.100.10/24',
            connectedTo: 'SW1-POE Gi1/0/24',
            description: 'Wireless Mgmt VLAN 100',
          },
        ],
        baseConfig: [
          'hostname WLC1',
          'vlan 100',
          ' name AP_MGMT',
          'interface Vlan100',
          ' ip address 10.10.100.10 255.255.255.0',
          ' no shutdown',
        ],
      },
      {
        id: 'ap1',
        hostname: 'AP1-WEST',
        role: 'Floor 1 West AP',
        deviceType: 'host',
        platform: 'Catalyst 9130AX AP',
        interfaces: [
          {
            name: 'Gi0',
            ipAddress: '10.10.100.21/24',
            connectedTo: 'SW1-POE Gi1/0/1',
            description: '2.4G Ch1 | 5G Ch36',
          },
        ],
        baseConfig: [
          '! AP1-WEST Floor 1 West',
          '! 2.4 GHz Ch 1 (20 MHz) | 5 GHz Ch 36 (UNII-1)',
          'ip addr 10.10.100.21/24 gw 10.10.100.1',
        ],
      },
      {
        id: 'sw1',
        hostname: 'SW1-POE',
        role: 'PoE+ Access Switch',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9300',
        loopbackIp: '10.255.5.1/32',
        interfaces: [
          {
            name: 'Vlan100',
            ipAddress: '10.10.100.1/24',
            description: 'AP Mgmt Gateway',
          },
          {
            name: 'Gi1/0/24',
            ipAddress: 'trunk',
            connectedTo: 'WLC1 Gi1',
            description: 'Trunk to WLC1',
          },
          {
            name: 'Gi1/0/1',
            ipAddress: 'access v100',
            connectedTo: 'AP1-WEST Gi0',
            description: 'PoE+ AP1 Uplink',
          },
          {
            name: 'Gi1/0/2',
            ipAddress: 'access v100',
            connectedTo: 'AP2-EAST Gi0',
            description: 'PoE+ AP2 Uplink',
          },
          {
            name: 'Gi1/0/3',
            ipAddress: 'access v100',
            connectedTo: 'AP3-CONF Gi0',
            description: 'PoE+ AP3 Uplink',
          },
        ],
        baseConfig: [
          'hostname SW1-POE',
          'vlan 100',
          ' name AP_MGMT',
          'vlan 110',
          ' name CORP_WIFI',
          'interface Vlan100',
          ' ip address 10.10.100.1 255.255.255.0',
          ' no shutdown',
          'interface GigabitEthernet1/0/24',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 100,110',
          'interface range GigabitEthernet1/0/1-3',
          ' switchport mode access',
          ' switchport access vlan 100',
          ' no shutdown',
        ],
      },
      {
        id: 'ap2',
        hostname: 'AP2-EAST',
        role: 'Floor 1 East AP',
        deviceType: 'host',
        platform: 'Catalyst 9130AX AP',
        interfaces: [
          {
            name: 'Gi0',
            ipAddress: '10.10.100.22/24',
            connectedTo: 'SW1-POE Gi1/0/2',
            description: '2.4G Ch6 | 5G Ch44',
          },
        ],
        baseConfig: [
          '! AP2-EAST Floor 1 East',
          '! 2.4 GHz Ch 6 (20 MHz) | 5 GHz Ch 44 (UNII-1)',
          'ip addr 10.10.100.22/24 gw 10.10.100.1',
        ],
      },
      {
        id: 'ap3',
        hostname: 'AP3-CONF',
        role: 'Conference Rm AP',
        deviceType: 'host',
        platform: 'Catalyst 9130AX AP',
        interfaces: [
          {
            name: 'Gi0',
            ipAddress: '10.10.100.23/24',
            connectedTo: 'SW1-POE Gi1/0/3',
            description: '2.4G Ch11 | 5G Ch149',
          },
        ],
        baseConfig: [
          '! AP3-CONF Conference Room',
          '! 2.4 GHz Ch 11 (20 MHz) | 5 GHz Ch 149 (UNII-3)',
          'ip addr 10.10.100.23/24 gw 10.10.100.1',
        ],
      },
    ],
    links: [
      {
        id: 'wf-wlc-sw1',
        source: 'wlc1',
        target: 'sw1',
        sourceIntf: 'Gi1',
        targetIntf: 'Gi1/0/24',
        subnet: 'VLAN 100,110',
        linkType: 'trunk',
      },
      {
        id: 'wf-sw1-ap1',
        source: 'sw1',
        target: 'ap1',
        sourceIntf: 'Gi1/0/1',
        targetIntf: 'Gi0',
        subnet: '10.10.100.0/24',
        targetIp: '10.10.100.21',
        linkType: 'ethernet',
      },
      {
        id: 'wf-sw1-ap2',
        source: 'sw1',
        target: 'ap2',
        sourceIntf: 'Gi1/0/2',
        targetIntf: 'Gi0',
        subnet: '10.10.100.0/24',
        targetIp: '10.10.100.22',
        linkType: 'ethernet',
      },
      {
        id: 'wf-sw1-ap3',
        source: 'sw1',
        target: 'ap3',
        sourceIntf: 'Gi1/0/3',
        targetIntf: 'Gi0',
        subnet: '10.10.100.0/24',
        targetIp: '10.10.100.23',
        linkType: 'ethernet',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: '2.4 GHz Non-Overlapping Plan (1/6/11)',
        goalSummary:
          'Lock 2.4 GHz radios to 20 MHz width using channels 1, 6, and 11 to eliminate adjacent-channel interference.',
        zones: [
          defineZone({
            id: 'z-wf-campus',
            label: 'VLAN 100 AP Mgmt + RF',
            sublabel: '2.4 GHz Ch 1 / 6 / 11',
            color: 'cyan',
            nodeIds: ['wlc1', 'sw1', 'ap1', 'ap2', 'ap3'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'ap1', label: '2.4G Ch1 · 20MHz', color: 'cyan' },
          { nodeId: 'ap2', label: '2.4G Ch6 · 20MHz', color: 'cyan' },
          { nodeId: 'ap3', label: '2.4G Ch11 · 20MHz', color: 'cyan' },
        ],
        configDeltaByNode: {
          wlc1: [
            'ap dot11 24ghz rrm channel dca chan-width 20',
            'ap dot11 24ghz rrm channel dca add 1',
            'ap dot11 24ghz rrm channel dca add 6',
            'ap dot11 24ghz rrm channel dca add 11',
          ],
        },
        verificationChecklist: [
          {
            device: 'WLC1',
            command: 'show ap dot11 24ghz summary',
            expected: 'AP1/AP2/AP3 Up, Width 20, channels 1, 6, and 11',
          },
        ],
      },
      {
        stepNumber: 2,
        title: '5 GHz UNII-1/3 DCA & DFS Policy',
        goalSummary:
          'Assign non-DFS UNII-1 and UNII-3 channels (36, 44, 149) for stable voice/video cells with 40 MHz bonding.',
        linkOverlays: [
          { linkId: 'wf-sw1-ap1', protocolBadge: '5G Ch36 UNII-1', color: 'blue', highlight: true },
          { linkId: 'wf-sw1-ap2', protocolBadge: '5G Ch44 UNII-1', color: 'blue', highlight: true },
          { linkId: 'wf-sw1-ap3', protocolBadge: '5G Ch149 UNII-3', color: 'violet', highlight: true },
        ],
        configDeltaByNode: {
          wlc1: [
            'ap dot11 5ghz rrm channel dca chan-width 40',
            'ap dot11 5ghz rrm channel dca remove 120',
            'ap dot11 5ghz rrm channel dca add 36',
            'ap dot11 5ghz rrm channel dca add 44',
            'ap dot11 5ghz rrm channel dca add 149',
          ],
        },
        verificationChecklist: [
          {
            device: 'WLC1',
            command: 'show ap dot11 5ghz channel',
            expected: 'AUTO DCA enabled, 40 MHz width, non-DFS UNII-1/3 list',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'WPA2/WPA3 Security & Band Steering',
        goalSummary:
          'Provision Corp-WiFi with AES encryption, WPA2/WPA3 transition security, and 5 GHz client band steering.',
        nodeBadges: [
          { nodeId: 'wlc1', label: 'WPA2/WPA3 AES', color: 'emerald' },
        ],
        linkOverlays: [
          { linkId: 'wf-wlc-sw1', protocolBadge: 'Trunk V100,110', color: 'emerald', highlight: true },
        ],
        configDeltaByNode: {
          wlc1: [
            'wlan Corp-WiFi 1 Corp-WiFi',
            ' security wpa wpa2',
            ' security wpa wpa3',
            ' security wpa akm dot1x',
            ' band-select',
            ' no shutdown',
          ],
        },
        verificationChecklist: [
          {
            device: 'WLC1',
            command: 'show wlan summary',
            expected: 'Corp-WiFi UP with WPA2/WPA3 AES and 802.1X',
          },
        ],
      },
      {
        stepNumber: 4,
        title: 'Inter-AP Cell Overlap & Fast Roaming',
        goalSummary:
          'Verify 15-20% cell overlap (-67 dBm edge) between adjacent APs so clients roam cleanly across Floor 1.',
        tunnels: [
          defineTunnel({
            id: 'tun-wf-roam1',
            source: 'ap1',
            target: 'ap2',
            label: '802.11 Roam Cell',
            sublabel: '-67 dBm Overlap',
            color: 'amber',
            style: 'dashed',
            curveOffset: -64,
            bidirectional: true,
          }),
          defineTunnel({
            id: 'tun-wf-roam2',
            source: 'ap1',
            target: 'ap3',
            label: '5 GHz Ch36 ↔ Ch149',
            sublabel: 'Fast Transition',
            color: 'violet',
            style: 'dashed',
            curveOffset: -92,
            bidirectional: true,
          }),
        ],
        configDeltaByNode: {
          wlc1: [
            'wlan Corp-WiFi 1 Corp-WiFi',
            ' security ft adaptive',
            ' no shutdown',
          ],
        },
        verificationChecklist: [
          {
            device: 'WLC1',
            command: 'show wireless client summary',
            expected: 'Dual-band clients in Run state on 5 GHz (11ax)',
          },
        ],
      },
    ],
  }),

  /* -------------------------------------------------------------------------- */
  /* 6. VLANs, Trunking & Inter-VLAN Routing (Domain 2.1, 2.2) — diamond-5      */
  /* -------------------------------------------------------------------------- */
  'ccna-vlans-trunking': createTopologyPlan({
    topicId: 'ccna-vlans-trunking',
    title: 'Multi-Switch VLANs, 802.1Q Trunks, Voice VLAN & ROAS/SVI',
    baseSummary:
      'Access switch (SW1-ACCESS) serving workstation + IP phone (PC1-PHONE) with hardened 802.1Q trunks to multilayer switch (DSW1-L3) and ROAS router (R1-ROAS), plus server SRV1-V20.',
    goalSummary:
      'Configure VTP transparent mode, data/voice access ports, static DTP-free 802.1Q trunks with native VLAN 999, and inter-VLAN routing via SVIs and ROAS.',
    layout: 'diamond-5',
    devices: [
      {
        id: 'pc1',
        hostname: 'PC1-PHONE',
        role: 'PC + Cisco IP Phone',
        deviceType: 'host',
        platform: 'Endpoint + 8845 Phone',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '10.1.10.50/24',
            connectedTo: 'SW1-ACCESS Gi1/0/5',
            description: 'Data V10 + Voice V150',
          },
        ],
        baseConfig: [
          '! PC1 behind IP Phone (VLAN 10 untagged, VLAN 150 voice)',
          'ip addr add 10.1.10.50/24 dev eth0',
          'ip route add default via 10.1.10.1',
        ],
      },
      {
        id: 'sw1',
        hostname: 'SW1-ACCESS',
        role: 'Access Layer Switch',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9200',
        interfaces: [
          {
            name: 'Gi1/0/5',
            ipAddress: 'access v10/150',
            connectedTo: 'PC1-PHONE eth0',
            description: 'PC Data + Voice Port',
          },
          {
            name: 'Gi1/0/24',
            ipAddress: 'trunk',
            connectedTo: 'DSW1-L3 Gi1/0/24',
            description: '802.1Q Trunk to DSW1',
          },
          {
            name: 'Gi1/0/23',
            ipAddress: 'trunk',
            connectedTo: 'R1-ROAS Gi0/0',
            description: '802.1Q Trunk to R1 ROAS',
          },
        ],
        baseConfig: [
          'hostname SW1-ACCESS',
          'interface GigabitEthernet1/0/5',
          ' description PC1 + IP Phone',
          ' no shutdown',
        ],
      },
      {
        id: 'dsw1',
        hostname: 'DSW1-L3',
        role: 'Multilayer Switch (SVIs)',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9300',
        loopbackIp: '10.255.6.1/32',
        interfaces: [
          {
            name: 'Loopback0',
            ipAddress: '10.255.6.1/32',
            description: 'Router-ID Loopback',
          },
          {
            name: 'Gi1/0/24',
            ipAddress: 'trunk',
            connectedTo: 'SW1-ACCESS Gi1/0/24',
            description: '802.1Q Trunk from SW1',
          },
          {
            name: 'Gi1/0/1',
            ipAddress: '10.1.99.1/30',
            connectedTo: 'R1-ROAS Gi0/1',
            description: 'L3 Transit to R1-ROAS',
          },
          {
            name: 'Gi1/0/10',
            ipAddress: 'access v20',
            connectedTo: 'SRV1-V20 eth0',
            description: 'Server VLAN 20 Port',
          },
        ],
        baseConfig: [
          'hostname DSW1-L3',
          'interface GigabitEthernet1/0/1',
          ' no switchport',
          ' ip address 10.1.99.1 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'r1',
        hostname: 'R1-ROAS',
        role: 'ROAS Branch Router',
        deviceType: 'router',
        platform: 'Cisco ISR 4331',
        loopbackIp: '10.255.6.2/32',
        interfaces: [
          {
            name: 'Loopback0',
            ipAddress: '10.255.6.2/32',
            description: 'Router-ID Loopback',
          },
          {
            name: 'Gi0/0',
            ipAddress: 'trunk roas',
            connectedTo: 'SW1-ACCESS Gi1/0/23',
            description: 'ROAS Parent Trunk',
          },
          {
            name: 'Gi0/1',
            ipAddress: '10.1.99.2/30',
            connectedTo: 'DSW1-L3 Gi1/0/1',
            description: 'L3 Transit to DSW1',
          },
        ],
        baseConfig: [
          'hostname R1-ROAS',
          'interface GigabitEthernet0/0',
          ' no ip address',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.1.99.2 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'srv1',
        hostname: 'SRV1-V20',
        role: 'VLAN 20 App Server',
        deviceType: 'server',
        platform: 'Linux Server',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '10.1.20.10/24',
            connectedTo: 'DSW1-L3 Gi1/0/10',
            description: 'VLAN 20 Server Host',
          },
        ],
        baseConfig: [
          '! SRV1-V20 Server in VLAN 20',
          'ip addr add 10.1.20.10/24 dev eth0',
          'ip route add default via 10.1.20.1',
        ],
      },
    ],
    links: [
      {
        id: 'vl-pc1-sw1',
        source: 'pc1',
        target: 'sw1',
        sourceIntf: 'eth0',
        targetIntf: 'Gi1/0/5',
        subnet: 'V10 / Voice V150',
        sourceIp: '10.1.10.50',
        linkType: 'ethernet',
      },
      {
        id: 'vl-sw1-dsw1',
        source: 'sw1',
        target: 'dsw1',
        sourceIntf: 'Gi1/0/24',
        targetIntf: 'Gi1/0/24',
        subnet: '802.1Q · N999',
        linkType: 'trunk',
      },
      {
        id: 'vl-sw1-r1',
        source: 'sw1',
        target: 'r1',
        sourceIntf: 'Gi1/0/23',
        targetIntf: 'Gi0/0',
        subnet: 'ROAS · N999',
        linkType: 'trunk',
      },
      {
        id: 'vl-dsw1-r1',
        source: 'dsw1',
        target: 'r1',
        sourceIntf: 'Gi1/0/1',
        targetIntf: 'Gi0/1',
        subnet: '10.1.99.0/30',
        sourceIp: '10.1.99.1',
        targetIp: '10.1.99.2',
        linkType: 'ethernet',
      },
      {
        id: 'vl-dsw1-srv1',
        source: 'dsw1',
        target: 'srv1',
        sourceIntf: 'Gi1/0/10',
        targetIntf: 'eth0',
        subnet: '10.1.20.0/24',
        targetIp: '10.1.20.10',
        linkType: 'ethernet',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create VLANs & Set VTP Transparent',
        goalSummary:
          'Lock switches to VTP transparent mode (revision 0) and define VLANs 10, 20, 30, 150, and unused native VLAN 999.',
        zones: [
          defineZone({
            id: 'z-vl-vtp',
            label: 'VTP Transparent (Rev 0)',
            sublabel: 'VLAN 10, 20, 30, 150, 999',
            color: 'cyan',
            nodeIds: ['sw1', 'dsw1'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'sw1', label: 'VTP Transp Rev 0', color: 'cyan' },
          { nodeId: 'dsw1', label: 'VTP Transp Rev 0', color: 'cyan' },
        ],
        configDeltaByNode: {
          sw1: [
            'vtp mode transparent',
            'vlan 10',
            ' name USERS',
            'vlan 20',
            ' name SERVERS',
            'vlan 30',
            ' name GUEST_ROAS',
            'vlan 150',
            ' name VOICE',
            'vlan 999',
            ' name NATIVE_UNUSED',
          ],
          dsw1: [
            'vtp mode transparent',
            'vlan 10',
            ' name USERS',
            'vlan 20',
            ' name SERVERS',
            'vlan 30',
            ' name GUEST_ROAS',
            'vlan 150',
            ' name VOICE',
            'vlan 999',
            ' name NATIVE_UNUSED',
          ],
        },
        verificationChecklist: [
          {
            device: 'SW1-ACCESS',
            command: 'show vlan brief',
            expected: 'VLANs 10, 20, 30, 150, and 999 active',
          },
          {
            device: 'SW1-ACCESS',
            command: 'show vtp status',
            expected: 'VTP Operating Mode: Transparent, Revision 0',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Access Port & Auxiliary Voice VLAN',
        goalSummary:
          'Configure SW1 Gi1/0/5 as a static access port in VLAN 10 with tagged voice VLAN 150, and DSW1 Gi1/0/10 in VLAN 20.',
        nodeBadges: [
          { nodeId: 'pc1', label: 'V10 + Voice V150', color: 'amber' },
          { nodeId: 'srv1', label: 'VLAN 20 Access', color: 'blue' },
        ],
        linkOverlays: [
          { linkId: 'vl-pc1-sw1', protocolBadge: 'Untag V10 + Tag V150', color: 'amber', highlight: true },
          { linkId: 'vl-dsw1-srv1', protocolBadge: 'Access VLAN 20', color: 'blue' },
        ],
        configDeltaByNode: {
          sw1: [
            'interface GigabitEthernet1/0/5',
            ' switchport mode access',
            ' switchport access vlan 10',
            ' switchport voice vlan 150',
            ' switchport nonegotiate',
          ],
          dsw1: [
            'interface GigabitEthernet1/0/10',
            ' switchport mode access',
            ' switchport access vlan 20',
            ' switchport nonegotiate',
          ],
        },
        verificationChecklist: [
          {
            device: 'SW1-ACCESS',
            command: 'show interfaces Gi1/0/5 switchport',
            expected: 'Static access, DTP Off, Access VLAN 10, Voice VLAN 150',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'Harden 802.1Q Trunks (Native 999)',
        goalSummary:
          'Configure static dot1q trunks with DTP disabled, native VLAN 999, and explicit allowed VLAN lists.',
        tunnels: [
          defineTunnel({
            id: 'tun-vl-dot1q',
            source: 'sw1',
            target: 'dsw1',
            label: '802.1Q Trunk (N999)',
            sublabel: 'Allowed 10,20,30,150,999',
            color: 'violet',
            style: 'solid',
            curveOffset: -58,
            bidirectional: true,
          }),
        ],
        linkOverlays: [
          { linkId: 'vl-sw1-r1', protocolBadge: '802.1Q No-DTP N999', color: 'violet', highlight: true },
        ],
        configDeltaByNode: {
          sw1: [
            'interface GigabitEthernet1/0/24',
            ' switchport trunk encapsulation dot1q',
            ' switchport mode trunk',
            ' switchport trunk native vlan 999',
            ' switchport trunk allowed vlan 10,20,30,150,999',
            ' switchport nonegotiate',
            'interface GigabitEthernet1/0/23',
            ' switchport trunk encapsulation dot1q',
            ' switchport mode trunk',
            ' switchport trunk native vlan 999',
            ' switchport trunk allowed vlan 30,999',
            ' switchport nonegotiate',
          ],
          dsw1: [
            'interface GigabitEthernet1/0/24',
            ' switchport trunk encapsulation dot1q',
            ' switchport mode trunk',
            ' switchport trunk native vlan 999',
            ' switchport trunk allowed vlan 10,20,30,150,999',
            ' switchport nonegotiate',
          ],
        },
        verificationChecklist: [
          {
            device: 'SW1-ACCESS',
            command: 'show interfaces trunk',
            expected: 'Mode on, 802.1q, Native VLAN 999, DTP disabled',
          },
        ],
      },
      {
        stepNumber: 4,
        title: 'Inter-VLAN Routing: SVI & ROAS',
        goalSummary:
          'Enable ip routing and SVIs on DSW1-L3 (VLAN 10/20/150) plus dot1q subinterfaces on R1-ROAS (VLAN 30/999).',
        zones: [
          defineZone({
            id: 'z-vl-routed',
            label: 'Inter-VLAN Routing',
            sublabel: 'SVI (10/20/150) + ROAS (30)',
            color: 'emerald',
            nodeIds: ['dsw1', 'r1'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'dsw1', label: 'SVI .10/.20/.150', color: 'emerald' },
          { nodeId: 'r1', label: 'ROAS Gi0/0.30', color: 'emerald' },
        ],
        configDeltaByNode: {
          dsw1: [
            'ip routing',
            'interface Vlan10',
            ' ip address 10.1.10.1 255.255.255.0',
            ' no shutdown',
            'interface Vlan20',
            ' ip address 10.1.20.1 255.255.255.0',
            ' no shutdown',
            'interface Vlan150',
            ' ip address 10.1.150.1 255.255.255.0',
            ' no shutdown',
            'ip route 10.1.30.0 255.255.255.0 10.1.99.2',
          ],
          r1: [
            '! Alternate ROAS pattern: Gi0/0.10/.20',
            'interface GigabitEthernet0/0.30',
            ' encapsulation dot1Q 30',
            ' ip address 10.1.30.1 255.255.255.0',
            'interface GigabitEthernet0/0.999',
            ' encapsulation dot1Q 999 native',
            'ip route 10.1.0.0 255.255.0.0 10.1.99.1',
          ],
        },
        verificationChecklist: [
          {
            device: 'DSW1-L3',
            command: 'show ip interface brief',
            expected: 'Vlan10, Vlan20, and Vlan150 SVIs up/up',
          },
          {
            device: 'PC1-PHONE',
            command: 'ping 10.1.20.10',
            expected: 'Inter-VLAN ping reaches SRV1-V20 via DSW1-L3',
          },
        ],
      },
    ],
  }),

  /* -------------------------------------------------------------------------- */
  /* 7. CDP/LLDP & EtherChannel (Domain 2.3, 2.4) — diamond-5                   */
  /* -------------------------------------------------------------------------- */
  'ccna-cdp-lldp-etherchannel': createTopologyPlan({
    topicId: 'ccna-cdp-lldp-etherchannel',
    title: 'CDP/LLDP Discovery & L2/L3 LACP/PAgP EtherChannel',
    baseSummary:
      'Access switch (ACC-SW1) with an untrusted ISP edge hand-off (ISP-EDGE), dual-homed via L2 LACP Po1 (to DIST-SW1) and L2 PAgP Po2 (to DIST-SW2), plus L3 LACP Po10 between distribution switches.',
    goalSummary:
      'Enable LLDP while disabling discovery on untrusted edge ports, bundle L2 LACP/PAgP and L3 routed EtherChannels, and optimize load-balancing hashing.',
    layout: 'diamond-5',
    devices: [
      {
        id: 'ext1',
        hostname: 'ISP-EDGE',
        role: 'Untrusted External Peer',
        deviceType: 'cloud',
        platform: 'ISP Hand-off',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '198.51.100.1/30',
            connectedTo: 'ACC-SW1 Gi1/0/1',
            description: 'Untrusted External Link',
          },
        ],
        baseConfig: [
          '! ISP-EDGE External Peer (Untrusted)',
          '! Must NOT receive CDP or LLDP frames',
        ],
      },
      {
        id: 'sw1',
        hostname: 'ACC-SW1',
        role: 'Access Layer Switch',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9200',
        interfaces: [
          {
            name: 'Vlan10',
            ipAddress: '10.10.10.11/24',
            description: 'Mgmt SVI',
          },
          {
            name: 'Gi1/0/1',
            ipAddress: '198.51.100.2/30',
            connectedTo: 'ISP-EDGE eth0',
            description: 'Untrusted Edge Port',
          },
          {
            name: 'Gi1/0/23-24',
            ipAddress: 'Po1 LACP',
            connectedTo: 'DIST-SW1 Gi1/0/1-2',
            description: 'L2 LACP Trunk Bundle',
          },
          {
            name: 'Gi1/0/21-22',
            ipAddress: 'Po2 PAgP',
            connectedTo: 'DIST-SW2 Gi1/0/1-2',
            description: 'L2 PAgP Trunk Bundle',
          },
        ],
        baseConfig: [
          'hostname ACC-SW1',
          'vlan 10,20,99',
          'interface Vlan10',
          ' ip address 10.10.10.11 255.255.255.0',
          ' no shutdown',
        ],
      },
      {
        id: 'dsw2',
        hostname: 'DIST-SW2',
        role: 'Distribution L3 Switch 2',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9300',
        loopbackIp: '10.255.7.2/32',
        interfaces: [
          {
            name: 'Loopback0',
            ipAddress: '10.255.7.2/32',
            description: 'Router-ID Loopback',
          },
          {
            name: 'Gi1/0/1-2',
            ipAddress: 'Po2 PAgP',
            connectedTo: 'ACC-SW1 Gi1/0/21-22',
            description: 'L2 PAgP Bundle',
          },
          {
            name: 'Te1/1/1-2',
            ipAddress: '10.255.12.2/30',
            connectedTo: 'DIST-SW1 Te1/1/1-2',
            description: 'L3 Po10 LACP Bundle',
          },
        ],
        baseConfig: [
          'hostname DIST-SW2',
          'ip routing',
          'vlan 10,20,99',
          'interface Loopback0',
          ' ip address 10.255.7.2 255.255.255.255',
        ],
      },
      {
        id: 'dsw1',
        hostname: 'DIST-SW1',
        role: 'Distribution L3 Switch 1',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9300',
        loopbackIp: '10.255.7.1/32',
        interfaces: [
          {
            name: 'Loopback0',
            ipAddress: '10.255.7.1/32',
            description: 'Router-ID Loopback',
          },
          {
            name: 'Gi1/0/1-2',
            ipAddress: 'Po1 LACP',
            connectedTo: 'ACC-SW1 Gi1/0/23-24',
            description: 'L2 LACP Bundle',
          },
          {
            name: 'Te1/1/1-2',
            ipAddress: '10.255.12.1/30',
            connectedTo: 'DIST-SW2 Te1/1/1-2',
            description: 'L3 Po10 LACP Bundle',
          },
          {
            name: 'Gi1/0/10',
            ipAddress: 'access v20',
            connectedTo: 'SRV-MGMT eth0',
            description: 'Server VLAN 20 Port',
          },
        ],
        baseConfig: [
          'hostname DIST-SW1',
          'ip routing',
          'vlan 10,20,99',
          'interface Loopback0',
          ' ip address 10.255.7.1 255.255.255.255',
          'interface Vlan20',
          ' ip address 10.10.20.1 255.255.255.0',
          ' no shutdown',
        ],
      },
      {
        id: 'srv1',
        hostname: 'SRV-MGMT',
        role: 'NMS / Server Host',
        deviceType: 'server',
        platform: 'Linux NMS Server',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '10.10.20.10/24',
            connectedTo: 'DIST-SW1 Gi1/0/10',
            description: 'LLDP-Aware Server',
          },
        ],
        baseConfig: [
          '! SRV-MGMT Server',
          'ip addr add 10.10.20.10/24 dev eth0',
          'ip route add default via 10.10.20.1',
        ],
      },
    ],
    links: [
      {
        id: 'ec-ext-sw1',
        source: 'ext1',
        target: 'sw1',
        sourceIntf: 'eth0',
        targetIntf: 'Gi1/0/1',
        subnet: '198.51.100.0/30',
        sourceIp: '198.51.100.1',
        targetIp: '198.51.100.2',
        linkType: 'ethernet',
      },
      {
        id: 'ec-sw1-dsw1',
        source: 'sw1',
        target: 'dsw1',
        sourceIntf: 'Gi1/0/23-24',
        targetIntf: 'Gi1/0/1-2',
        subnet: 'Po1 L2 Trunk',
        linkType: 'trunk',
      },
      {
        id: 'ec-sw1-dsw2',
        source: 'sw1',
        target: 'dsw2',
        sourceIntf: 'Gi1/0/21-22',
        targetIntf: 'Gi1/0/1-2',
        subnet: 'Po2 L2 Trunk',
        linkType: 'trunk',
      },
      {
        id: 'ec-dsw1-dsw2',
        source: 'dsw1',
        target: 'dsw2',
        sourceIntf: 'Te1/1/1-2',
        targetIntf: 'Te1/1/1-2',
        subnet: '10.255.12.0/30',
        sourceIp: '10.255.12.1',
        targetIp: '10.255.12.2',
        linkType: 'ethernet',
      },
      {
        id: 'ec-dsw1-srv1',
        source: 'dsw1',
        target: 'srv1',
        sourceIntf: 'Gi1/0/10',
        targetIntf: 'eth0',
        subnet: '10.10.20.0/24',
        targetIp: '10.10.20.10',
        linkType: 'ethernet',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable LLDP & Harden Untrusted Edge',
        goalSummary:
          'Verify CDP defaults, enable IEEE 802.1AB LLDP globally, and suppress both protocols on Gi1/0/1 facing ISP-EDGE.',
        zones: [
          defineZone({
            id: 'z-ec-disc',
            label: 'CDP + LLDP Domain',
            sublabel: '01:00:0c:cc:cc:cc & 0x88CC',
            color: 'cyan',
            nodeIds: ['sw1', 'dsw1', 'dsw2', 'srv1'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'sw1', label: 'LLDP Run', color: 'cyan' },
          { nodeId: 'dsw1', label: 'LLDP Run', color: 'cyan' },
        ],
        linkOverlays: [
          {
            linkId: 'ec-ext-sw1',
            protocolBadge: 'CDP / LLDP OFF',
            color: 'rose',
            highlight: true,
          },
        ],
        configDeltaByNode: {
          sw1: [
            'lldp run',
            'interface GigabitEthernet1/0/1',
            ' no cdp enable',
            ' no lldp transmit',
            ' no lldp receive',
          ],
          dsw1: ['lldp run'],
          dsw2: ['lldp run'],
        },
        verificationChecklist: [
          {
            device: 'ACC-SW1',
            command: 'show lldp neighbors detail',
            expected: 'DIST-SW1/SW2 discovered; zero frames on Gi1/0/1',
          },
          {
            device: 'ACC-SW1',
            command: 'show cdp neighbors',
            expected: 'DIST-SW1 & DIST-SW2 visible with platform and port ID',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Bundle L2 LACP (Po1) & PAgP (Po2)',
        goalSummary:
          'Aggregate Gi1/0/23-24 with IEEE LACP active (Po1) and Gi1/0/21-22 with Cisco PAgP desirable (Po2).',
        tunnels: [
          defineTunnel({
            id: 'tun-ec-po1',
            source: 'sw1',
            target: 'dsw1',
            label: 'Po1 LACP Trunk (SU)',
            sublabel: '802.1AX active · V10,20,99',
            color: 'emerald',
            style: 'double',
            curveOffset: -58,
            bidirectional: true,
          }),
        ],
        linkOverlays: [
          { linkId: 'ec-sw1-dsw2', protocolBadge: 'Po2(SU) PAgP', color: 'blue', highlight: true },
        ],
        configDeltaByNode: {
          sw1: [
            'interface range GigabitEthernet1/0/23-24',
            ' switchport trunk encapsulation dot1q',
            ' switchport mode trunk',
            ' switchport trunk native vlan 99',
            ' switchport trunk allowed vlan 10,20,99',
            ' channel-group 1 mode active',
            'interface range GigabitEthernet1/0/21-22',
            ' switchport trunk encapsulation dot1q',
            ' switchport mode trunk',
            ' switchport trunk native vlan 99',
            ' channel-group 2 mode desirable',
          ],
          dsw1: [
            'interface range GigabitEthernet1/0/1-2',
            ' switchport trunk encapsulation dot1q',
            ' switchport mode trunk',
            ' switchport trunk native vlan 99',
            ' switchport trunk allowed vlan 10,20,99',
            ' channel-group 1 mode active',
          ],
          dsw2: [
            'interface range GigabitEthernet1/0/1-2',
            ' switchport trunk encapsulation dot1q',
            ' switchport mode trunk',
            ' switchport trunk native vlan 99',
            ' channel-group 2 mode desirable',
          ],
        },
        verificationChecklist: [
          {
            device: 'ACC-SW1',
            command: 'show etherchannel summary',
            expected: 'Po1(SU) LACP and Po2(SU) PAgP with (P) members',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'Build L3 Routed LACP Bundle (Po10)',
        goalSummary:
          'Convert Te1/1/1-2 on DIST-SW1 and DIST-SW2 to routed ports and bind 10.255.12.0/30 directly onto Port-channel10.',
        nodeBadges: [
          { nodeId: 'dsw1', label: 'Po10 .1/30 (RU)', color: 'violet' },
          { nodeId: 'dsw2', label: 'Po10 .2/30 (RU)', color: 'violet' },
        ],
        linkOverlays: [
          {
            linkId: 'ec-dsw1-dsw2',
            protocolBadge: 'Po10(RU) LACP L3',
            color: 'violet',
            highlight: true,
          },
        ],
        configDeltaByNode: {
          dsw1: [
            'interface range TenGigabitEthernet1/1/1-2',
            ' no switchport',
            ' channel-group 10 mode active',
            'interface Port-channel10',
            ' no switchport',
            ' ip address 10.255.12.1 255.255.255.252',
          ],
          dsw2: [
            'interface range TenGigabitEthernet1/1/1-2',
            ' no switchport',
            ' channel-group 10 mode active',
            'interface Port-channel10',
            ' no switchport',
            ' ip address 10.255.12.2 255.255.255.252',
          ],
        },
        verificationChecklist: [
          {
            device: 'DIST-SW1',
            command: 'show etherchannel summary',
            expected: 'Po10(RU) LACP with Te1/1/1(P) and Te1/1/2(P)',
          },
          {
            device: 'DIST-SW1',
            command: 'ping 10.255.12.2',
            expected: '5/5 ICMP echo replies across routed L3 bundle',
          },
        ],
      },
      {
        stepNumber: 4,
        title: 'Optimize EtherChannel Load Balancing',
        goalSummary:
          'Switch hashing from MAC-only to src-dst-mixed-ip-port so routed flows distribute evenly across bundle members.',
        nodeBadges: [
          { nodeId: 'sw1', label: 'Hash: IP+Port', color: 'amber' },
          { nodeId: 'dsw2', label: 'Hash: IP+Port', color: 'amber' },
        ],
        configDeltaByNode: {
          sw1: ['port-channel load-balance src-dst-mixed-ip-port'],
          dsw1: ['port-channel load-balance src-dst-mixed-ip-port'],
          dsw2: ['port-channel load-balance src-dst-mixed-ip-port'],
        },
        verificationChecklist: [
          {
            device: 'DIST-SW1',
            command: 'show etherchannel load-balance',
            expected: 'Source-Destination IP and TCP/UDP port hashing active',
          },
        ],
      },
    ],
  }),

  /* -------------------------------------------------------------------------- */
  /* 8. RSTP / Rapid PVST+ Spanning Tree (Domain 2.5) — diamond-5               */
  /* -------------------------------------------------------------------------- */
  'ccna-rstp-spanning-tree': createTopologyPlan({
    topicId: 'ccna-rstp-spanning-tree',
    title: 'Rapid PVST+ Root Bridge, Costs, PortFast & BPDU Guard',
    baseSummary:
      'Redundant diamond campus where ACCESS-SW1 and ACCESS-SW2 dual-home to DIST-SW1 (Root VLAN 10) and DIST-SW2 (Root VLAN 20), protecting edge host PC1-HOST.',
    goalSummary:
      'Align per-VLAN Rapid PVST+ roots, inspect Root/Designated/Alternate roles and path costs, harden access ports with PortFast/BPDU Guard, and deploy Root/Loop Guard.',
    layout: 'diamond-5',
    devices: [
      {
        id: 'asw1',
        hostname: 'ACCESS-SW1',
        role: 'Access Switch 1',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9200',
        interfaces: [
          {
            name: 'Gi1/0/23',
            ipAddress: 'trunk',
            connectedTo: 'DIST-SW1 Gi1/0/1',
            description: 'Uplink to DIST-SW1',
          },
          {
            name: 'Gi1/0/24',
            ipAddress: 'trunk',
            connectedTo: 'DIST-SW2 Gi1/0/1',
            description: 'Uplink to DIST-SW2',
          },
        ],
        baseConfig: [
          'hostname ACCESS-SW1',
          'vlan 10,20',
          'interface range GigabitEthernet1/0/23-24',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 10,20',
          ' no shutdown',
        ],
      },
      {
        id: 'dsw1',
        hostname: 'DIST-SW1',
        role: 'Root V10 / Sec V20',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9300',
        interfaces: [
          {
            name: 'Gi1/0/1',
            ipAddress: 'trunk',
            connectedTo: 'ACCESS-SW1 Gi1/0/23',
            description: 'Downlink to ACCESS-SW1',
          },
          {
            name: 'Gi1/0/2',
            ipAddress: 'trunk',
            connectedTo: 'ACCESS-SW2 Gi1/0/23',
            description: 'Downlink to ACCESS-SW2',
          },
          {
            name: 'Gi1/0/23',
            ipAddress: 'trunk',
            connectedTo: 'DIST-SW2 Gi1/0/23',
            description: 'Inter-Dist Peer Trunk',
          },
        ],
        baseConfig: [
          'hostname DIST-SW1',
          'vlan 10,20',
          'interface range GigabitEthernet1/0/1-2, Gi1/0/23',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 10,20',
          ' no shutdown',
        ],
      },
      {
        id: 'dsw2',
        hostname: 'DIST-SW2',
        role: 'Root V20 / Sec V10',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9300',
        interfaces: [
          {
            name: 'Gi1/0/1',
            ipAddress: 'trunk',
            connectedTo: 'ACCESS-SW1 Gi1/0/24',
            description: 'Downlink to ACCESS-SW1',
          },
          {
            name: 'Gi1/0/2',
            ipAddress: 'trunk',
            connectedTo: 'ACCESS-SW2 Gi1/0/24',
            description: 'Downlink to ACCESS-SW2',
          },
          {
            name: 'Gi1/0/23',
            ipAddress: 'trunk',
            connectedTo: 'DIST-SW1 Gi1/0/23',
            description: 'Inter-Dist Peer Trunk',
          },
        ],
        baseConfig: [
          'hostname DIST-SW2',
          'vlan 10,20',
          'interface range GigabitEthernet1/0/1-2, Gi1/0/23',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 10,20',
          ' no shutdown',
        ],
      },
      {
        id: 'asw2',
        hostname: 'ACCESS-SW2',
        role: 'Access Switch 2 (Edge)',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9200',
        interfaces: [
          {
            name: 'Gi1/0/23',
            ipAddress: 'trunk',
            connectedTo: 'DIST-SW1 Gi1/0/2',
            description: 'Uplink to DIST-SW1',
          },
          {
            name: 'Gi1/0/24',
            ipAddress: 'trunk',
            connectedTo: 'DIST-SW2 Gi1/0/2',
            description: 'Uplink to DIST-SW2',
          },
          {
            name: 'Gi1/0/10',
            ipAddress: 'access v10',
            connectedTo: 'PC1-HOST eth0',
            description: 'Edge Host Access Port',
          },
        ],
        baseConfig: [
          'hostname ACCESS-SW2',
          'vlan 10,20',
          'interface range GigabitEthernet1/0/23-24',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 10,20',
          'interface GigabitEthernet1/0/10',
          ' switchport mode access',
          ' switchport access vlan 10',
          ' no shutdown',
        ],
      },
      {
        id: 'pc1',
        hostname: 'PC1-HOST',
        role: 'Access Edge Host',
        deviceType: 'host',
        platform: 'Workstation Endpoint',
        interfaces: [
          {
            name: 'eth0',
            ipAddress: '10.10.10.50/24',
            connectedTo: 'ACCESS-SW2 Gi1/0/10',
            description: 'Edge PortFast Target',
          },
        ],
        baseConfig: [
          '! PC1-HOST Access Workstation',
          'ip addr add 10.10.10.50/24 dev eth0',
        ],
      },
    ],
    links: [
      {
        id: 'stp-asw1-dsw1',
        source: 'asw1',
        target: 'dsw1',
        sourceIntf: 'Gi1/0/23',
        targetIntf: 'Gi1/0/1',
        subnet: 'VLAN 10,20',
        linkType: 'trunk',
      },
      {
        id: 'stp-asw1-dsw2',
        source: 'asw1',
        target: 'dsw2',
        sourceIntf: 'Gi1/0/24',
        targetIntf: 'Gi1/0/1',
        subnet: 'VLAN 10,20',
        linkType: 'trunk',
      },
      {
        id: 'stp-dsw1-dsw2',
        source: 'dsw1',
        target: 'dsw2',
        sourceIntf: 'Gi1/0/23',
        targetIntf: 'Gi1/0/23',
        subnet: 'V10,20 Peer',
        linkType: 'trunk',
      },
      {
        id: 'stp-dsw1-asw2',
        source: 'dsw1',
        target: 'asw2',
        sourceIntf: 'Gi1/0/2',
        targetIntf: 'Gi1/0/23',
        subnet: 'VLAN 10,20',
        linkType: 'trunk',
      },
      {
        id: 'stp-dsw2-asw2',
        source: 'dsw2',
        target: 'asw2',
        sourceIntf: 'Gi1/0/2',
        targetIntf: 'Gi1/0/24',
        subnet: 'VLAN 10,20',
        linkType: 'trunk',
      },
      {
        id: 'stp-asw2-pc1',
        source: 'asw2',
        target: 'pc1',
        sourceIntf: 'Gi1/0/10',
        targetIntf: 'eth0',
        subnet: '10.10.10.0/24',
        targetIp: '10.10.10.50',
        linkType: 'ethernet',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Rapid PVST+ & Load-Shared Roots',
        goalSummary:
          'Enable rapid-pvst on all switches and split root ownership: DIST-SW1 primary for VLAN 10 (24586), DIST-SW2 for VLAN 20 (24596).',
        zones: [
          defineZone({
            id: 'z-stp-domain',
            label: 'Rapid PVST+ Domain',
            sublabel: '802.1w · Per-VLAN Root',
            color: 'blue',
            nodeIds: ['asw1', 'dsw1', 'dsw2', 'asw2'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'dsw1', label: 'Root V10 (24586)', color: 'emerald' },
          { nodeId: 'dsw2', label: 'Root V20 (24596)', color: 'violet' },
        ],
        configDeltaByNode: {
          asw1: ['spanning-tree mode rapid-pvst'],
          asw2: ['spanning-tree mode rapid-pvst'],
          dsw1: [
            'spanning-tree mode rapid-pvst',
            'spanning-tree vlan 10 root primary',
            'spanning-tree vlan 20 root secondary',
          ],
          dsw2: [
            'spanning-tree mode rapid-pvst',
            'spanning-tree vlan 20 root primary',
            'spanning-tree vlan 10 root secondary',
          ],
        },
        verificationChecklist: [
          {
            device: 'DIST-SW1',
            command: 'show spanning-tree root',
            expected: 'DIST-SW1 root 24586 (V10); DIST-SW2 root 24596 (V20)',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Port Roles, Costs & Altn BLK Failover',
        goalSummary:
          'Verify VLAN 10 Root FWD toward DIST-SW1, Altn BLK toward DIST-SW2, and 1G short (4) vs long (20000) path costs.',
        linkOverlays: [
          { linkId: 'stp-asw1-dsw1', protocolBadge: 'V10 Root FWD (4)', color: 'emerald', highlight: true },
          { linkId: 'stp-asw1-dsw2', protocolBadge: 'V10 Altn BLK', color: 'amber', highlight: true },
          { linkId: 'stp-dsw1-asw2', protocolBadge: 'V10 Root FWD (4)', color: 'emerald' },
          { linkId: 'stp-dsw2-asw2', protocolBadge: 'V10 Altn BLK', color: 'amber' },
          { linkId: 'stp-dsw1-dsw2', protocolBadge: 'Desg FWD P2p', color: 'blue' },
        ],
        configDeltaByNode: {
          asw1: [
            '! Test cost / failover on Gi1/0/23',
            '! interface GigabitEthernet1/0/23 -> spanning-tree vlan 10 cost 4',
          ],
        },
        verificationChecklist: [
          {
            device: 'ACCESS-SW1',
            command: 'show spanning-tree vlan 10',
            expected: 'Gi1/0/23 Root FWD (P2p); Gi1/0/24 Altn BLK ready for <1s failover',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'PortFast, BPDU, Root & Loop Guards',
        goalSummary:
          'Harden edge access port with PortFast + BPDU Guard, protect dist downlinks with Root Guard, and add Loop Guard on uplinks.',
        nodeBadges: [
          { nodeId: 'dsw1', label: 'Root Guard Gi1/0/1-2', color: 'cyan' },
          { nodeId: 'dsw2', label: 'Root Guard Gi1/0/1-2', color: 'cyan' },
          { nodeId: 'asw2', label: 'PortFast+BPDUgrd', color: 'emerald' },
        ],
        configDeltaByNode: {
          asw2: [
            'interface GigabitEthernet1/0/10',
            ' spanning-tree portfast edge',
            ' spanning-tree bpduguard enable',
            'interface range GigabitEthernet1/0/23-24',
            ' spanning-tree guard loop',
          ],
          asw1: [
            'interface range GigabitEthernet1/0/23-24',
            ' spanning-tree guard loop',
          ],
          dsw1: [
            'interface range GigabitEthernet1/0/1-2',
            ' spanning-tree guard root',
          ],
          dsw2: [
            'interface range GigabitEthernet1/0/1-2',
            ' spanning-tree guard root',
          ],
        },
        verificationChecklist: [
          {
            device: 'ACCESS-SW2',
            command: 'show spanning-tree int Gi1/0/10 detail',
            expected: 'Portfast edge mode and BPDU guard enabled',
          },
        ],
      },
      {
        stepNumber: 4,
        title: 'Err-Disable Recovery for Rogue BPDU',
        goalSummary:
          'Verify BPDU Guard places rogue switch ports into err-disabled and configure automatic recovery timer.',
        linkOverlays: [
          {
            linkId: 'stp-asw2-pc1',
            protocolBadge: 'BPDU err-dis!',
            color: 'rose',
            highlight: true,
          },
        ],
        nodeBadges: [
          { nodeId: 'pc1', label: 'Rogue BPDU Test', color: 'rose' },
        ],
        configDeltaByNode: {
          asw2: [
            'errdisable recovery cause bpduguard',
            'errdisable recovery interval 300',
          ],
        },
        verificationChecklist: [
          {
            device: 'ACCESS-SW2',
            command: 'show interfaces status err-disabled',
            expected: 'Gi1/0/10 listed with reason bpduguard during test',
          },
          {
            device: 'DIST-SW1',
            command: 'show spanning-tree inconsistentports',
            expected: 'No unexpected *ROOT_Inc on inter-distribution trunk',
          },
        ],
      },
    ],
  }),

  /* -------------------------------------------------------------------------- */
  /* 9. Cisco Wireless Architectures & WLC (Domain 2.6–2.9) — star-5            */
  /* -------------------------------------------------------------------------- */
  'ccna-cisco-wireless-wlc': createTopologyPlan({
    topicId: 'ccna-cisco-wireless-wlc',
    title: 'Split-MAC WLC + Lightweight AP CAPWAP Provisioning & LAG',
    baseSummary:
      'Catalyst 9800-CL controller (WLC1-9800) linked via LACP Po1 LAG to PoE+ switch (SW1-ACCESS), DHCP Option 43 core (CORE1-DHCP), Local-mode AP1-LOCAL, and FlexConnect AP2-FLEX.',
    goalSummary:
      'Encode DHCP Option 43 hex for L3 discovery, bundle WLC LAG trunks, verify DTLS-encrypted CAPWAP tunnels, and compare Local vs. FlexConnect switching.',
    layout: 'star-5',
    devices: [
      {
        id: 'wlc1',
        hostname: 'WLC1-9800',
        role: 'Catalyst 9800-CL WLC',
        deviceType: 'server',
        platform: 'Cisco C9800-CL WLC',
        interfaces: [
          {
            name: 'Vlan100',
            ipAddress: '10.10.100.5/24',
            description: 'Wireless Mgmt Interface',
          },
          {
            name: 'Te0/0/0-1',
            ipAddress: 'Po1 LAG',
            connectedTo: 'SW1-ACCESS Te1/1/2-3',
            description: 'LACP LAG Trunk (100/110/120)',
          },
        ],
        baseConfig: [
          'hostname WLC1-9800',
          'vlan 100,110,120',
          'interface Vlan100',
          ' ip address 10.10.100.5 255.255.255.0',
          ' no shutdown',
        ],
      },
      {
        id: 'core1',
        hostname: 'CORE1-DHCP',
        role: 'L3 Core & DHCP Server',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9500',
        loopbackIp: '10.255.9.1/32',
        interfaces: [
          {
            name: 'Vlan100',
            ipAddress: '10.10.100.1/24',
            description: 'AP Mgmt Gateway',
          },
          {
            name: 'Vlan110',
            ipAddress: '10.10.110.1/24',
            description: 'Corp WiFi Data GW',
          },
          {
            name: 'Vlan120',
            ipAddress: '10.10.120.1/24',
            description: 'Corp Voice WiFi GW',
          },
          {
            name: 'Te1/1/1',
            ipAddress: 'trunk',
            connectedTo: 'SW1-ACCESS Te1/1/1',
            description: 'Trunk V100/110/120',
          },
        ],
        baseConfig: [
          'hostname CORE1-DHCP',
          'ip routing',
          'vlan 100,110,120',
          'interface Vlan100',
          ' ip address 10.10.100.1 255.255.255.0',
          ' no shutdown',
          'interface Vlan110',
          ' ip address 10.10.110.1 255.255.255.0',
          ' no shutdown',
          'interface Vlan120',
          ' ip address 10.10.120.1 255.255.255.0',
          ' no shutdown',
        ],
      },
      {
        id: 'sw1',
        hostname: 'SW1-ACCESS',
        role: 'PoE+ Access Switch',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9300',
        interfaces: [
          {
            name: 'Te1/1/1',
            ipAddress: 'trunk',
            connectedTo: 'CORE1-DHCP Te1/1/1',
            description: 'Core Uplink Trunk',
          },
          {
            name: 'Te1/1/2-3',
            ipAddress: 'Po1 LAG',
            connectedTo: 'WLC1-9800 Te0/0/0-1',
            description: 'WLC LACP LAG Trunk',
          },
          {
            name: 'Gi1/0/1',
            ipAddress: 'access v100',
            connectedTo: 'AP1-LOCAL Gi0',
            description: 'Local-Mode AP Port',
          },
          {
            name: 'Gi1/0/2',
            ipAddress: 'trunk N100',
            connectedTo: 'AP2-FLEX Gi0',
            description: 'FlexConnect Trunk Port',
          },
        ],
        baseConfig: [
          'hostname SW1-ACCESS',
          'vlan 100,110,120',
          'interface TenGigabitEthernet1/1/1',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 100,110,120',
          ' no shutdown',
        ],
      },
      {
        id: 'ap1',
        hostname: 'AP1-LOCAL',
        role: 'Local-Mode LAP',
        deviceType: 'host',
        platform: 'Catalyst 9120AXI AP',
        interfaces: [
          {
            name: 'Gi0',
            ipAddress: '10.10.100.21/24',
            connectedTo: 'SW1-ACCESS Gi1/0/1',
            description: 'Central CAPWAP Tunnel',
          },
        ],
        baseConfig: [
          '! AP1-LOCAL (DHCP Option 43 client)',
          '! Mode: Local (central switching via WLC1)',
        ],
      },
      {
        id: 'ap2',
        hostname: 'AP2-FLEX',
        role: 'FlexConnect LAP',
        deviceType: 'host',
        platform: 'Catalyst 9120AXI AP',
        interfaces: [
          {
            name: 'Gi0',
            ipAddress: '10.10.100.22/24',
            connectedTo: 'SW1-ACCESS Gi1/0/2',
            description: 'Local Switching Trunk',
          },
        ],
        baseConfig: [
          '! AP2-FLEX (DHCP Option 43 client)',
          '! Mode: FlexConnect (local switching VLAN 110/120)',
        ],
      },
    ],
    links: [
      {
        id: 'wlc-wlc-sw1',
        source: 'wlc1',
        target: 'sw1',
        sourceIntf: 'Te0/0/0-1',
        targetIntf: 'Te1/1/2-3',
        subnet: 'Po1 LAG Trunk',
        linkType: 'trunk',
      },
      {
        id: 'wlc-core-sw1',
        source: 'core1',
        target: 'sw1',
        sourceIntf: 'Te1/1/1',
        targetIntf: 'Te1/1/1',
        subnet: 'VLAN 100,110,120',
        linkType: 'trunk',
      },
      {
        id: 'wlc-sw1-ap1',
        source: 'sw1',
        target: 'ap1',
        sourceIntf: 'Gi1/0/1',
        targetIntf: 'Gi0',
        subnet: 'Access V100',
        targetIp: '10.10.100.21',
        linkType: 'ethernet',
      },
      {
        id: 'wlc-sw1-ap2',
        source: 'sw1',
        target: 'ap2',
        sourceIntf: 'Gi1/0/2',
        targetIntf: 'Gi0',
        subnet: 'Trunk N100',
        targetIp: '10.10.100.22',
        linkType: 'trunk',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'DHCP Option 43 Discovery (f104)',
        goalSummary:
          'Configure CORE1-DHCP Option 43 hex f1040a0a6405 so APs discover WLC1-9800 (10.10.100.5) automatically.',
        zones: [
          defineZone({
            id: 'z-wlc-mgmt',
            label: 'VLAN 100 AP Mgmt',
            sublabel: '10.10.100.0/24 · Opt 43',
            color: 'cyan',
            nodeIds: ['wlc1', 'core1', 'sw1', 'ap1', 'ap2'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'core1', label: 'Opt 43 f104...', color: 'amber' },
          { nodeId: 'wlc1', label: 'WLC 10.10.100.5', color: 'cyan' },
        ],
        configDeltaByNode: {
          core1: [
            'ip dhcp excluded-address 10.10.100.1 10.10.100.20',
            'ip dhcp pool AP_MGMT',
            ' network 10.10.100.0 255.255.255.0',
            ' default-router 10.10.100.1',
            ' option 43 hex f1040a0a6405',
          ],
        },
        verificationChecklist: [
          {
            device: 'CORE1-DHCP',
            command: 'show ip dhcp binding',
            expected: 'AP1/AP2 lease 10.10.100.21/.22 with Option 43',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'WLC LACP LAG (Po1) & AP Ports',
        goalSummary:
          'Bundle Te0/0/0-1 into LACP Po1 (allowed 100,110,120), set AP1 access VLAN 100, and AP2 trunk native 100.',
        linkOverlays: [
          { linkId: 'wlc-wlc-sw1', protocolBadge: 'Po1(SU) LACP LAG', color: 'emerald', highlight: true },
          { linkId: 'wlc-sw1-ap1', protocolBadge: 'Access VLAN 100', color: 'cyan' },
          { linkId: 'wlc-sw1-ap2', protocolBadge: 'Trunk N100/110/120', color: 'blue', highlight: true },
        ],
        configDeltaByNode: {
          wlc1: [
            'interface range TenGigabitEthernet0/0/0-1',
            ' channel-group 1 mode active',
            'interface Port-channel1',
            ' switchport mode trunk',
            ' switchport trunk allowed vlan 100,110,120',
          ],
          sw1: [
            'interface range TenGigabitEthernet1/1/2-3',
            ' switchport mode trunk',
            ' switchport trunk allowed vlan 100,110,120',
            ' channel-group 1 mode active',
            'interface GigabitEthernet1/0/1',
            ' switchport mode access',
            ' switchport access vlan 100',
            'interface GigabitEthernet1/0/2',
            ' switchport mode trunk',
            ' switchport trunk native vlan 100',
            ' switchport trunk allowed vlan 100,110,120',
          ],
        },
        verificationChecklist: [
          {
            device: 'SW1-ACCESS',
            command: 'show etherchannel summary',
            expected: 'Po1(SU) LACP with Te1/1/2(P) and Te1/1/3(P)',
          },
          {
            device: 'SW1-ACCESS',
            command: 'show interfaces trunk',
            expected: 'Po1 and Gi1/0/2 trunking VLANs 100,110,120',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'CAPWAP DTLS Join & WLAN QoS',
        goalSummary:
          'Bring up encrypted CAPWAP tunnels (UDP 5246/5247) and provision CORP-WIFI (Silver) and CORP-VOICE (Platinum).',
        tunnels: [
          defineEncapsulatedTunnel({
            id: 'tun-capwap-ap1',
            source: 'ap1',
            target: 'wlc1',
            curveOffset: -22,
            bidirectional: true,
            label: 'DTLS 1.2 ⊃ CAPWAP Data',
            sublabel: 'UDP 5246/5247 Central',
            layers: [
              { name: 'DTLS 1.2', detail: 'UDP 5246 Ctrl', color: 'amber' },
              { name: 'CAPWAP Data', detail: 'UDP 5247 Tun', color: 'cyan' },
            ],
          }),
          defineEncapsulatedTunnel({
            id: 'tun-capwap-ap2',
            source: 'ap2',
            target: 'wlc1',
            curveOffset: 56,
            bidirectional: true,
            label: 'DTLS 1.2 ⊃ CAPWAP Ctrl',
            sublabel: 'UDP 5246 Control Only',
            layers: [
              { name: 'DTLS 1.2', detail: 'UDP 5246 Auth', color: 'amber' },
              { name: 'CAPWAP Ctrl', detail: 'Split-MAC Mgmt', color: 'violet' },
            ],
          }),
        ],
        configDeltaByNode: {
          wlc1: [
            'wlan CORP-WIFI 1 CORP-WIFI',
            ' security wpa wpa2',
            ' security wpa akm dot1x',
            ' no shutdown',
            'wlan CORP-VOICE 2 CORP-VOICE',
            ' security wpa wpa2',
            ' security wpa akm dot1x',
            ' no shutdown',
            '! Policy: V110 Silver QoS, V120 Platinum QoS',
          ],
        },
        verificationChecklist: [
          {
            device: 'WLC1-9800',
            command: 'show ap summary',
            expected: 'AP1-LOCAL and AP2-FLEX both Registered',
          },
          {
            device: 'WLC1-9800',
            command: 'show wlan summary',
            expected: 'CORP-WIFI & CORP-VOICE UP with expected security',
          },
        ],
      },
      {
        stepNumber: 4,
        title: 'FlexConnect Local Switching Cutover',
        goalSummary:
          'Switch AP2-FLEX to FlexConnect local switching so client VLAN 110/120 traffic exits directly via SW1 Gi1/0/2.',
        nodeBadges: [
          { nodeId: 'ap1', label: 'Central Tunnel', color: 'cyan' },
          { nodeId: 'ap2', label: 'Local Switch V110', color: 'emerald' },
        ],
        linkOverlays: [
          {
            linkId: 'wlc-sw1-ap2',
            protocolBadge: 'Local Exit V110/120',
            color: 'emerald',
            highlight: true,
          },
        ],
        configDeltaByNode: {
          wlc1: [
            'wireless profile policy FLEX-POLICY',
            ' no central switching',
            ' vlan 110',
            ' no shutdown',
            'ap AP2-FLEX',
            ' policy-tag FLEX-TAG',
          ],
        },
        verificationChecklist: [
          {
            device: 'WLC1-9800',
            command: 'show wireless client summary',
            expected: 'AP2-FLEX clients Run state with 10.10.110.x DHCP lease',
          },
        ],
      },
    ],
  }),
};
