import {
  createTopologyPlan,
  defineEncapsulatedTunnel,
  defineTunnel,
  defineZone,
} from '../../lib/topology-template';
import type { LabTopologyPlan } from '@/types/lab';

export const CCNA_LAB_TOPOLOGIES_D3_D6: Record<string, LabTopologyPlan> = {
  // =========================================================================
  // DOMAIN 3 — IP CONNECTIVITY
  // =========================================================================
  'ccna-routing-table-static': createTopologyPlan({
    topicId: 'ccna-routing-table-static',
    title: 'Dual-Stack IPv4/IPv6 Static, Default & Floating Static Failover',
    baseSummary:
      'Dual-homed enterprise edge router (R1-EDGE) connected to primary ISP1 and backup ISP2 with IPv4/IPv6 transit links before static routing is configured.',
    goalSummary:
      'Enable IPv6 unicast routing, install primary IPv4/IPv6 default static routes via ISP1, add floating static backups via ISP2 (AD 130), and verify /32 host plus link-local fully specified routes.',
    layout: 'dual-isp-edge-5',
    devices: [
      {
        id: 'lan1',
        hostname: 'HOST-A',
        role: 'Dual-Stack Test Host',
        deviceType: 'host',
        platform: 'Ubuntu Linux 24.04',
        interfaces: [
          { name: 'eth0', ipAddress: '10.1.10.25/24', connectedTo: 'R1-EDGE Gi0/0', description: 'IPv6 2001:db8:10::25/64' },
        ],
        baseConfig: [
          'hostnamectl set-hostname HOST-A',
          'ip addr add 10.1.10.25/24 dev eth0',
          'ip route add default via 10.1.10.1',
          'ip -6 addr add 2001:db8:10::25/64 dev eth0',
          'ip -6 route add default via 2001:db8:10::1',
        ],
      },
      {
        id: 'r1',
        hostname: 'R1-EDGE',
        role: 'Dual-Homed Edge Router',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '10.0.0.1/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '10.0.0.1/32', description: 'Management Router-ID' },
          { name: 'GigabitEthernet0/0', ipAddress: '10.1.10.1/24', connectedTo: 'HOST-A eth0', description: 'LAN 2001:db8:10::1/64' },
          { name: 'GigabitEthernet0/1', ipAddress: '203.0.113.1/30', connectedTo: 'ISP1-PRI Gi0/0', description: 'WAN1 2001:db8:1::1/64' },
          { name: 'GigabitEthernet0/2', ipAddress: '198.51.100.1/30', connectedTo: 'ISP2-BAK Gi0/0', description: 'WAN2 2001:db8:2::1/64' },
        ],
        baseConfig: [
          'hostname R1-EDGE',
          'interface Loopback0',
          ' ip address 10.0.0.1 255.255.255.255',
          'interface GigabitEthernet0/0',
          ' ip address 10.1.10.1 255.255.255.0',
          ' ipv6 address 2001:db8:10::1/64',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 203.0.113.1 255.255.255.252',
          ' ipv6 address 2001:db8:1::1/64',
          ' no shutdown',
          'interface GigabitEthernet0/2',
          ' ip address 198.51.100.1 255.255.255.252',
          ' ipv6 address 2001:db8:2::1/64',
          ' no shutdown',
        ],
      },
      {
        id: 'isp1',
        hostname: 'ISP1-PRI',
        role: 'Primary Transit ISP',
        deviceType: 'router',
        platform: 'Catalyst 8000v',
        loopbackIp: '203.0.113.254/32',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '203.0.113.2/30', connectedTo: 'R1-EDGE Gi0/1', description: '2001:db8:1::2/64' },
          { name: 'GigabitEthernet0/1', ipAddress: '192.0.2.1/30', connectedTo: 'REMOTE-DC Gi0/0', description: '2001:db8:201::1/64' },
        ],
        baseConfig: [
          'hostname ISP1-PRI',
          'ipv6 unicast-routing',
          'interface GigabitEthernet0/0',
          ' ip address 203.0.113.2 255.255.255.252',
          ' ipv6 address 2001:db8:1::2/64',
          ' no ip proxy-arp',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 192.0.2.1 255.255.255.252',
          ' ipv6 address 2001:db8:201::1/64',
          ' no shutdown',
        ],
      },
      {
        id: 'isp2',
        hostname: 'ISP2-BAK',
        role: 'Backup Transit ISP',
        deviceType: 'router',
        platform: 'Catalyst 8000v',
        loopbackIp: '198.51.100.254/32',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '198.51.100.2/30', connectedTo: 'R1-EDGE Gi0/2', description: 'fe80::2 link-local' },
          { name: 'GigabitEthernet0/1', ipAddress: '192.0.2.5/30', connectedTo: 'REMOTE-DC Gi0/1', description: '2001:db8:202::1/64' },
        ],
        baseConfig: [
          'hostname ISP2-BAK',
          'ipv6 unicast-routing',
          'interface GigabitEthernet0/0',
          ' ip address 198.51.100.2 255.255.255.252',
          ' ipv6 address fe80::2 link-local',
          ' ipv6 address 2001:db8:2::2/64',
          ' no ip proxy-arp',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 192.0.2.5 255.255.255.252',
          ' ipv6 address 2001:db8:202::1/64',
          ' no shutdown',
        ],
      },
      {
        id: 'dc1',
        hostname: 'REMOTE-DC',
        role: 'Remote Test Destination',
        deviceType: 'cloud',
        platform: 'Internet / Remote DC',
        loopbackIp: '192.0.2.10/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '192.0.2.10/32', description: 'IPv6 2001:db8:20::10/128' },
          { name: 'GigabitEthernet0/0', ipAddress: '192.0.2.2/30', connectedTo: 'ISP1-PRI Gi0/1' },
          { name: 'GigabitEthernet0/1', ipAddress: '192.0.2.6/30', connectedTo: 'ISP2-BAK Gi0/1' },
        ],
        baseConfig: [
          'hostname REMOTE-DC',
          'ipv6 unicast-routing',
          'interface Loopback0',
          ' ip address 192.0.2.10 255.255.255.255',
          ' ipv6 address 2001:db8:20::10/128',
        ],
      },
    ],
    links: [
      {
        id: 'L1-LAN-R1',
        source: 'lan1',
        target: 'r1',
        sourceIntf: 'eth0',
        targetIntf: 'Gi0/0',
        subnet: '10.1.10.0/24',
        sourceIp: '10.1.10.25',
        targetIp: '10.1.10.1',
      },
      {
        id: 'L2-R1-ISP1',
        source: 'r1',
        target: 'isp1',
        sourceIntf: 'Gi0/1',
        targetIntf: 'Gi0/0',
        subnet: '203.0.113.0/30',
        sourceIp: '203.0.113.1',
        targetIp: '203.0.113.2',
      },
      {
        id: 'L3-R1-ISP2',
        source: 'r1',
        target: 'isp2',
        sourceIntf: 'Gi0/2',
        targetIntf: 'Gi0/0',
        subnet: '198.51.100.0/30',
        sourceIp: '198.51.100.1',
        targetIp: '198.51.100.2',
      },
      {
        id: 'L4-ISP1-DC',
        source: 'isp1',
        target: 'dc1',
        sourceIntf: 'Gi0/1',
        targetIntf: 'Gi0/0',
        subnet: '192.0.2.0/30',
        sourceIp: '192.0.2.1',
        targetIp: '192.0.2.2',
      },
      {
        id: 'L5-ISP2-DC',
        source: 'isp2',
        target: 'dc1',
        sourceIntf: 'Gi0/1',
        targetIntf: 'Gi0/1',
        subnet: '192.0.2.4/30',
        sourceIp: '192.0.2.5',
        targetIp: '192.0.2.6',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable IPv6 Routing & Inspect Connected RIB',
        goalSummary:
          'Activate IPv6 unicast forwarding on R1-EDGE and confirm C/L connected and local host entries in both RIBs.',
        zones: [
          defineZone({
            id: 'zone-ds-lan',
            label: 'Dual-Stack LAN',
            sublabel: '10.1.10.0/24 + IPv6 /64',
            color: 'blue',
            nodeIds: ['lan1', 'r1'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'r1', label: 'IPv6 Routing ON', color: 'blue' },
        ],
        addedProtocolsByNode: { r1: ['IPv6'] },
        configDeltaByNode: {
          r1: [
            'ipv6 unicast-routing',
          ],
          isp1: [
            'ip route 10.1.10.0 255.255.255.0 203.0.113.1',
            'ipv6 route 2001:db8:10::/64 2001:db8:1::1',
          ],
          isp2: [
            'ip route 10.1.10.0 255.255.255.0 198.51.100.1',
            'ipv6 route 2001:db8:10::/64 2001:db8:2::1',
          ],
        },
        verificationChecklist: [
          { device: 'R1-EDGE', command: 'show ip route connected', expected: 'C and L (/32) entries for Gi0/0, Gi0/1, Gi0/2' },
          { device: 'R1-EDGE', command: 'show ipv6 route connected', expected: 'C (/64) and L (/128) entries present' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Configure Primary Default Static Routes (AD 1)',
        goalSummary:
          'Install IPv4 and IPv6 default routes pointing to ISP1-PRI with default Administrative Distance 1.',
        linkOverlays: [
          { linkId: 'L2-R1-ISP1', protocolBadge: 'Default S* (AD 1)', color: 'emerald', highlight: true },
          { linkId: 'L4-ISP1-DC', protocolBadge: 'Primary Transit', color: 'emerald', highlight: true },
        ],
        nodeBadges: [
          { nodeId: 'isp1', label: 'Primary GW (AD 1)', color: 'emerald' },
        ],
        addedProtocolsByNode: { r1: ['Static'], isp1: ['Static'] },
        configDeltaByNode: {
          r1: [
            'ip route 0.0.0.0 0.0.0.0 203.0.113.2',
            'ipv6 route ::/0 2001:db8:1::2',
          ],
        },
        verificationChecklist: [
          { device: 'R1-EDGE', command: 'show ip route static', expected: 'S* 0.0.0.0/0 [1/0] via 203.0.113.2' },
          { device: 'R1-EDGE', command: 'show ipv6 route static', expected: 'S ::/0 [1/0] via 2001:db8:1::2' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Add Floating Static Backup Routes (AD 130)',
        goalSummary:
          'Configure dormant IPv4/IPv6 backup default routes via ISP2-BAK using AD 130 and a link-local next hop.',
        linkOverlays: [
          { linkId: 'L3-R1-ISP2', protocolBadge: 'Floating (AD 130)', color: 'amber' },
          { linkId: 'L5-ISP2-DC', protocolBadge: 'Backup Transit', color: 'amber' },
        ],
        nodeBadges: [
          { nodeId: 'isp2', label: 'Backup GW (AD 130)', color: 'amber' },
        ],
        configDeltaByNode: {
          r1: [
            'ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/2 198.51.100.2 130',
            'ipv6 route ::/0 GigabitEthernet0/2 fe80::2 130',
          ],
        },
        verificationChecklist: [
          { device: 'R1-EDGE', command: 'show ip route 0.0.0.0', expected: 'Active via 203.0.113.2 [1/0]; AD 130 dormant' },
          { device: 'R1-EDGE', command: 'show running-config | include route', expected: 'Fully specified IPv6 link-local route with Gi0/2' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Add /32 Host Route & Verify Failover',
        goalSummary:
          'Install a specific /32 host route (LPM winner) and test automatic promotion of AD 130 when Gi0/1 shuts down.',
        tunnels: [
          defineTunnel({
            id: 'tun-lpm-host',
            source: 'r1',
            target: 'dc1',
            label: 'LPM /32 Host Policy',
            sublabel: '192.0.2.10/32 via ISP1',
            color: 'cyan',
            style: 'dashed',
            curveOffset: -68,
            bidirectional: false,
          }),
        ],
        nodeBadges: [
          { nodeId: 'dc1', label: '192.0.2.10/32', color: 'cyan' },
        ],
        configDeltaByNode: {
          r1: [
            'ip route 192.0.2.10 255.255.255.255 GigabitEthernet0/1 203.0.113.2',
            'ipv6 route 2001:db8:20::10/128 GigabitEthernet0/1 2001:db8:1::2',
            '! Test failover:',
            'interface GigabitEthernet0/1',
            ' shutdown',
          ],
        },
        verificationChecklist: [
          { device: 'R1-EDGE', command: 'show ip route 192.0.2.10', expected: 'LPM prefers /32 over /0 when Gi0/1 is up' },
          { device: 'R1-EDGE', command: 'show ip route static', expected: 'With Gi0/1 down, S* 0.0.0.0/0 [130/0] via 198.51.100.2' },
          { device: 'HOST-A', command: 'ping 192.0.2.10', expected: 'Reachable over ISP2-BAK backup path' },
        ],
      },
    ],
  }),

  'ccna-ospfv2-single-area': createTopologyPlan({
    topicId: 'ccna-ospfv2-single-area',
    title: 'Single-Area OSPFv2 Campus & WAN Core',
    baseSummary:
      'Five-device campus/branch topology with /32 Loopback0 interfaces and point-to-point /30 subnets ready for OSPFv2 Area 0 deployment.',
    goalSummary:
      'Deploy Single-Area OSPFv2 Area 0 with explicit Router-IDs, point-to-point links, passive LAN interfaces, 10G reference bandwidth cost tuning, and default route origination.',
    layout: 'diamond-5',
    devices: [
      {
        id: 'r1',
        hostname: 'R1-CAMPUS',
        role: 'Campus Core & Default GW',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '1.1.1.1/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '1.1.1.1/32', description: 'OSPF Router-ID' },
          { name: 'GigabitEthernet0/0', ipAddress: '10.12.0.1/30', connectedTo: 'R2-CORE-A Gi0/0' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.13.0.1/30', connectedTo: 'R3-CORE-B Gi0/0' },
          { name: 'GigabitEthernet0/2', ipAddress: '203.0.113.1/30', description: 'Upstream ISP Uplink' },
        ],
        baseConfig: [
          'hostname R1-CAMPUS',
          'interface Loopback0',
          ' ip address 1.1.1.1 255.255.255.255',
          'interface GigabitEthernet0/0',
          ' ip address 10.12.0.1 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.13.0.1 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/2',
          ' ip address 203.0.113.1 255.255.255.252',
          ' no shutdown',
          'ip route 0.0.0.0 0.0.0.0 203.0.113.2',
        ],
      },
      {
        id: 'r2',
        hostname: 'R2-CORE-A',
        role: 'Primary Transit Router',
        deviceType: 'router',
        platform: 'Catalyst 8000v',
        loopbackIp: '2.2.2.2/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '2.2.2.2/32', description: 'OSPF Router-ID' },
          { name: 'GigabitEthernet0/0', ipAddress: '10.12.0.2/30', connectedTo: 'R1-CAMPUS Gi0/0' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.24.0.1/30', connectedTo: 'DSW1-DIST Gi1/0/1' },
        ],
        baseConfig: [
          'hostname R2-CORE-A',
          'interface Loopback0',
          ' ip address 2.2.2.2 255.255.255.255',
          'interface GigabitEthernet0/0',
          ' ip address 10.12.0.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.24.0.1 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'r3',
        hostname: 'R3-CORE-B',
        role: 'Secondary Transit Router',
        deviceType: 'router',
        platform: 'Catalyst 8000v',
        loopbackIp: '3.3.3.3/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '3.3.3.3/32', description: 'OSPF Router-ID' },
          { name: 'GigabitEthernet0/0', ipAddress: '10.13.0.2/30', connectedTo: 'R1-CAMPUS Gi0/1' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.34.0.1/30', connectedTo: 'DSW1-DIST Gi1/0/2' },
        ],
        baseConfig: [
          'hostname R3-CORE-B',
          'interface Loopback0',
          ' ip address 3.3.3.3 255.255.255.255',
          'interface GigabitEthernet0/0',
          ' ip address 10.13.0.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.34.0.1 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'dsw1',
        hostname: 'DSW1-DIST',
        role: 'L3 Distribution Switch',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9300',
        loopbackIp: '4.4.4.4/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '4.4.4.4/32', description: 'OSPF Router-ID' },
          { name: 'GigabitEthernet1/0/1', ipAddress: '10.24.0.2/30', connectedTo: 'R2-CORE-A Gi0/1' },
          { name: 'GigabitEthernet1/0/2', ipAddress: '10.34.0.2/30', connectedTo: 'R3-CORE-B Gi0/1' },
          { name: 'GigabitEthernet1/0/3', ipAddress: '10.45.0.1/30', connectedTo: 'R4-BRANCH Gi0/0' },
          { name: 'Vlan10', ipAddress: '10.10.10.1/24', description: 'Campus User LAN' },
        ],
        baseConfig: [
          'hostname DSW1-DIST',
          'ip routing',
          'interface Loopback0',
          ' ip address 4.4.4.4 255.255.255.255',
          'interface GigabitEthernet1/0/1',
          ' no switchport',
          ' ip address 10.24.0.2 255.255.255.252',
          'interface GigabitEthernet1/0/2',
          ' no switchport',
          ' ip address 10.34.0.2 255.255.255.252',
          'interface GigabitEthernet1/0/3',
          ' no switchport',
          ' ip address 10.45.0.1 255.255.255.252',
          'interface Vlan10',
          ' ip address 10.10.10.1 255.255.255.0',
        ],
      },
      {
        id: 'r4',
        hostname: 'R4-BRANCH',
        role: 'Remote Branch Router',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '5.5.5.5/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '5.5.5.5/32', description: 'OSPF Router-ID' },
          { name: 'GigabitEthernet0/0', ipAddress: '10.45.0.2/30', connectedTo: 'DSW1-DIST Gi1/0/3' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.20.20.1/24', description: 'Branch User LAN' },
        ],
        baseConfig: [
          'hostname R4-BRANCH',
          'interface Loopback0',
          ' ip address 5.5.5.5 255.255.255.255',
          'interface GigabitEthernet0/0',
          ' ip address 10.45.0.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.20.20.1 255.255.255.0',
          ' no shutdown',
        ],
      },
    ],
    links: [
      { id: 'L1-R1-R2', source: 'r1', target: 'r2', sourceIntf: 'Gi0/0', targetIntf: 'Gi0/0', subnet: '10.12.0.0/30', sourceIp: '10.12.0.1', targetIp: '10.12.0.2' },
      { id: 'L2-R1-R3', source: 'r1', target: 'r3', sourceIntf: 'Gi0/1', targetIntf: 'Gi0/0', subnet: '10.13.0.0/30', sourceIp: '10.13.0.1', targetIp: '10.13.0.2' },
      { id: 'L3-R2-DSW', source: 'r2', target: 'dsw1', sourceIntf: 'Gi0/1', targetIntf: 'Gi1/0/1', subnet: '10.24.0.0/30', sourceIp: '10.24.0.1', targetIp: '10.24.0.2' },
      { id: 'L4-R3-DSW', source: 'r3', target: 'dsw1', sourceIntf: 'Gi0/1', targetIntf: 'Gi1/0/2', subnet: '10.34.0.0/30', sourceIp: '10.34.0.1', targetIp: '10.34.0.2' },
      { id: 'L5-DSW-R4', source: 'dsw1', target: 'r4', sourceIntf: 'Gi1/0/3', targetIntf: 'Gi0/0', subnet: '10.45.0.0/30', sourceIp: '10.45.0.1', targetIp: '10.45.0.2' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable OSPFv2 Area 0 & Router-IDs',
        goalSummary:
          'Start OSPF process 1 with explicit Router-IDs and interface-level Area 0 activation on all five devices.',
        zones: [
          defineZone({
            id: 'zone-ospf-a0',
            label: 'OSPFv2 Area 0 Backbone',
            sublabel: 'Process 1 · Single-Area LSDB',
            color: 'blue',
            nodeIds: ['r1', 'r2', 'r3', 'dsw1', 'r4'],
            dashed: true,
          }),
        ],
        addedProtocolsByNode: {
          r1: ['OSPF'],
          r2: ['OSPF'],
          r3: ['OSPF'],
          dsw1: ['OSPF'],
          r4: ['OSPF'],
        },
        configDeltaByNode: {
          r1: ['router ospf 1', ' router-id 1.1.1.1', 'interface Loopback0', ' ip ospf 1 area 0', 'interface range Gi0/0 - 1', ' ip ospf 1 area 0'],
          r2: ['router ospf 1', ' router-id 2.2.2.2', 'interface Loopback0', ' ip ospf 1 area 0', 'interface range Gi0/0 - 1', ' ip ospf 1 area 0'],
          r3: ['router ospf 1', ' router-id 3.3.3.3', 'interface Loopback0', ' ip ospf 1 area 0', 'interface range Gi0/0 - 1', ' ip ospf 1 area 0'],
          dsw1: ['router ospf 1', ' router-id 4.4.4.4', 'interface Loopback0', ' ip ospf 1 area 0', 'interface range Gi1/0/1 - 3', ' ip ospf 1 area 0', 'interface Vlan10', ' ip ospf 1 area 0'],
          r4: ['router ospf 1', ' router-id 5.5.5.5', 'interface Loopback0', ' ip ospf 1 area 0', 'interface range Gi0/0 - 1', ' ip ospf 1 area 0'],
        },
        verificationChecklist: [
          { device: 'DSW1-DIST', command: 'show ip ospf neighbor', expected: 'FULL adjacencies with 2.2.2.2, 3.3.3.3, and 5.5.5.5' },
          { device: 'R1-CAMPUS', command: 'show ip ospf interface brief', expected: 'Lo0, Gi0/0, Gi0/1 active in Area 0' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Point-to-Point Links & Passive LANs',
        goalSummary:
          'Eliminate DR/BDR election overhead on /30 transit links and suppress Hellos on user LAN segments.',
        linkOverlays: [
          { linkId: 'L1-R1-R2', protocolBadge: 'OSPF P2P', color: 'cyan' },
          { linkId: 'L2-R1-R3', protocolBadge: 'OSPF P2P', color: 'cyan' },
          { linkId: 'L5-DSW-R4', protocolBadge: 'OSPF P2P', color: 'cyan' },
        ],
        nodeBadges: [
          { nodeId: 'dsw1', label: 'Passive: Vlan10', color: 'cyan' },
          { nodeId: 'r4', label: 'Passive: Gi0/1', color: 'cyan' },
        ],
        configDeltaByNode: {
          r1: ['interface range Gi0/0 - 1', ' ip ospf network point-to-point'],
          r2: ['interface range Gi0/0 - 1', ' ip ospf network point-to-point'],
          r3: ['interface range Gi0/0 - 1', ' ip ospf network point-to-point'],
          dsw1: ['router ospf 1', ' passive-interface Vlan10', 'interface range Gi1/0/1 - 3', ' ip ospf network point-to-point'],
          r4: ['router ospf 1', ' passive-interface GigabitEthernet0/1', 'interface GigabitEthernet0/0', ' ip ospf network point-to-point'],
        },
        verificationChecklist: [
          { device: 'R1-CAMPUS', command: 'show ip ospf neighbor', expected: 'State shows FULL/ - (no DR/BDR election)' },
          { device: 'DSW1-DIST', command: 'show ip protocols', expected: 'Vlan10 listed under Passive Interface(s)' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Reference Bandwidth & Cost Path Tuning',
        goalSummary:
          'Set consistent 10 Gbps reference bandwidth across all nodes and raise R3 transit cost so R2 is preferred.',
        linkOverlays: [
          { linkId: 'L1-R1-R2', protocolBadge: 'Cost 10 (Pref)', color: 'emerald', highlight: true },
          { linkId: 'L3-R2-DSW', protocolBadge: 'Cost 10 (Pref)', color: 'emerald', highlight: true },
          { linkId: 'L2-R1-R3', protocolBadge: 'Cost 50 (Backup)', color: 'amber' },
        ],
        nodeBadges: [
          { nodeId: 'r2', label: 'Primary Transit', color: 'emerald' },
          { nodeId: 'r3', label: 'Backup (Cost 50)', color: 'amber' },
        ],
        configDeltaByNode: {
          r1: ['router ospf 1', ' auto-cost reference-bandwidth 10000', 'interface GigabitEthernet0/1', ' ip ospf cost 50'],
          r2: ['router ospf 1', ' auto-cost reference-bandwidth 10000'],
          r3: ['router ospf 1', ' auto-cost reference-bandwidth 10000', 'interface GigabitEthernet0/0', ' ip ospf cost 50'],
          dsw1: ['router ospf 1', ' auto-cost reference-bandwidth 10000', 'interface GigabitEthernet1/0/2', ' ip ospf cost 50'],
          r4: ['router ospf 1', ' auto-cost reference-bandwidth 10000'],
        },
        verificationChecklist: [
          { device: 'R4-BRANCH', command: 'show ip route 1.1.1.1', expected: 'Single best path via DSW1 → R2-CORE-A (not ECMP)' },
          { device: 'R1-CAMPUS', command: 'show ip ospf | include Reference', expected: 'Reference bandwidth unit is 10000 mbps' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Originate Default Route (O*E2)',
        goalSummary:
          'Advertise the ISP default route from R1-CAMPUS into Area 0 so DSW1 and R4-BRANCH install O*E2 0.0.0.0/0.',
        nodeBadges: [
          { nodeId: 'r1', label: 'Default Orig (O*E2)', color: 'violet' },
        ],
        configDeltaByNode: {
          r1: ['router ospf 1', ' default-information originate'],
        },
        verificationChecklist: [
          { device: 'R4-BRANCH', command: 'show ip route ospf', expected: 'O*E2 0.0.0.0/0 [110/1] via 10.45.0.1' },
          { device: 'DSW1-DIST', command: 'traceroute 203.0.113.2 source Loopback0', expected: 'Hops via 10.24.0.1 (R2-CORE-A) → 10.12.0.1' },
        ],
      },
    ],
  }),

  'ccna-fhrp-redundancy': createTopologyPlan({
    topicId: 'ccna-fhrp-redundancy',
    title: 'Dual-Distribution HSRP Active/Standby with Tracking & Preemption',
    baseSummary:
      'Redundant campus distribution switches (DSW1-ACT and DSW2-SBY) trunking VLAN 10 to ASW1-ACC and routing upstream to R1-CORE.',
    goalSummary:
      'Deploy HSRPv2 Group 10 (VIP 10.10.10.1), tune priority and preemption on DSW1-ACT, attach uplink object tracking, and validate sub-second failover.',
    layout: 'diamond-5',
    devices: [
      {
        id: 'asw1',
        hostname: 'ASW1-ACC',
        role: 'Access Switch (VLAN 10)',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9200',
        interfaces: [
          { name: 'GigabitEthernet1/0/1', ipAddress: 'Trunk VLAN 10', connectedTo: 'DSW1-ACT Gi1/0/1' },
          { name: 'GigabitEthernet1/0/2', ipAddress: 'Trunk VLAN 10', connectedTo: 'DSW2-SBY Gi1/0/1' },
          { name: 'Vlan10', ipAddress: '10.10.10.25/24', description: 'Test Host SVI (GW .1)' },
        ],
        baseConfig: [
          'hostname ASW1-ACC',
          'vlan 10',
          ' name USERS',
          'interface range Gi1/0/1 - 2',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 10',
          'interface Vlan10',
          ' ip address 10.10.10.25 255.255.255.0',
          'ip default-gateway 10.10.10.1',
        ],
      },
      {
        id: 'dsw1',
        hostname: 'DSW1-ACT',
        role: 'HSRP Active Switch',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9300',
        loopbackIp: '10.0.0.1/32',
        interfaces: [
          { name: 'GigabitEthernet1/0/1', ipAddress: 'Trunk VLAN 10', connectedTo: 'ASW1-ACC Gi1/0/1' },
          { name: 'GigabitEthernet1/0/2', ipAddress: '10.1.12.1/30', connectedTo: 'R1-CORE Gi0/0' },
          { name: 'Vlan10', ipAddress: '10.10.10.2/24', description: 'HSRP Group 10 VIP .1' },
        ],
        baseConfig: [
          'hostname DSW1-ACT',
          'ip routing',
          'vlan 10',
          'interface GigabitEthernet1/0/1',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 10',
          'interface GigabitEthernet1/0/2',
          ' no switchport',
          ' ip address 10.1.12.1 255.255.255.252',
          'interface Vlan10',
          ' ip address 10.10.10.2 255.255.255.0',
        ],
      },
      {
        id: 'dsw2',
        hostname: 'DSW2-SBY',
        role: 'HSRP Standby Switch',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9300',
        loopbackIp: '10.0.0.2/32',
        interfaces: [
          { name: 'GigabitEthernet1/0/1', ipAddress: 'Trunk VLAN 10', connectedTo: 'ASW1-ACC Gi1/0/2' },
          { name: 'GigabitEthernet1/0/2', ipAddress: '10.1.22.1/30', connectedTo: 'R1-CORE Gi0/1' },
          { name: 'Vlan10', ipAddress: '10.10.10.3/24', description: 'HSRP Group 10 VIP .1' },
        ],
        baseConfig: [
          'hostname DSW2-SBY',
          'ip routing',
          'vlan 10',
          'interface GigabitEthernet1/0/1',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 10',
          'interface GigabitEthernet1/0/2',
          ' no switchport',
          ' ip address 10.1.22.1 255.255.255.252',
          'interface Vlan10',
          ' ip address 10.10.10.3 255.255.255.0',
        ],
      },
      {
        id: 'r1',
        hostname: 'R1-CORE',
        role: 'Core WAN Router',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '10.0.0.9/32',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '10.1.12.2/30', connectedTo: 'DSW1-ACT Gi1/0/2' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.1.22.2/30', connectedTo: 'DSW2-SBY Gi1/0/2' },
          { name: 'GigabitEthernet0/2', ipAddress: '10.99.99.1/24', connectedTo: 'APP-SRV1 eth0' },
        ],
        baseConfig: [
          'hostname R1-CORE',
          'interface GigabitEthernet0/0',
          ' ip address 10.1.12.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.1.22.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/2',
          ' ip address 10.99.99.1 255.255.255.0',
          ' no shutdown',
          'ip route 10.10.10.0 255.255.255.0 10.1.12.1',
          'ip route 10.10.10.0 255.255.255.0 10.1.22.1 20',
        ],
      },
      {
        id: 'srv1',
        hostname: 'APP-SRV1',
        role: 'Data Center App Server',
        deviceType: 'server',
        platform: 'Ubuntu Server 24.04',
        interfaces: [
          { name: 'eth0', ipAddress: '10.99.99.10/24', connectedTo: 'R1-CORE Gi0/2' },
        ],
        baseConfig: [
          'hostnamectl set-hostname APP-SRV1',
          'ip addr add 10.99.99.10/24 dev eth0',
          'ip route add default via 10.99.99.1',
        ],
      },
    ],
    links: [
      { id: 'L1-ASW-DSW1', source: 'asw1', target: 'dsw1', sourceIntf: 'Gi1/0/1', targetIntf: 'Gi1/0/1', subnet: 'VLAN 10 Trunk', linkType: 'trunk' },
      { id: 'L2-ASW-DSW2', source: 'asw1', target: 'dsw2', sourceIntf: 'Gi1/0/2', targetIntf: 'Gi1/0/1', subnet: 'VLAN 10 Trunk', linkType: 'trunk' },
      { id: 'L3-DSW1-R1', source: 'dsw1', target: 'r1', sourceIntf: 'Gi1/0/2', targetIntf: 'Gi0/0', subnet: '10.1.12.0/30', sourceIp: '10.1.12.1', targetIp: '10.1.12.2' },
      { id: 'L4-DSW2-R1', source: 'dsw2', target: 'r1', sourceIntf: 'Gi1/0/2', targetIntf: 'Gi0/1', subnet: '10.1.22.0/30', sourceIp: '10.1.22.1', targetIp: '10.1.22.2' },
      { id: 'L5-R1-SRV1', source: 'r1', target: 'srv1', sourceIntf: 'Gi0/2', targetIntf: 'eth0', subnet: '10.99.99.0/24', sourceIp: '10.99.99.1', targetIp: '10.99.99.10' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Deploy HSRPv2 Group 10 Virtual Gateway',
        goalSummary:
          'Configure HSRPv2 on DSW1-ACT and DSW2-SBY SVIs sharing virtual IP 10.10.10.1 (MAC 0000.0c9f.f00a).',
        zones: [
          defineZone({
            id: 'zone-hsrp-v10',
            label: 'HSRPv2 Group 10',
            sublabel: 'VIP 10.10.10.1 · 224.0.0.102',
            color: 'blue',
            nodeIds: ['asw1', 'dsw1', 'dsw2'],
            dashed: true,
          }),
        ],
        addedProtocolsByNode: { dsw1: ['HSRP'], dsw2: ['HSRP'] },
        configDeltaByNode: {
          dsw1: ['interface Vlan10', ' standby version 2', ' standby 10 ip 10.10.10.1'],
          dsw2: ['interface Vlan10', ' standby version 2', ' standby 10 ip 10.10.10.1'],
        },
        verificationChecklist: [
          { device: 'DSW1-ACT', command: 'show standby brief', expected: 'Group 10 VIP 10.10.10.1 active/standby negotiated' },
          { device: 'ASW1-ACC', command: 'show arp | include 10.10.10.1', expected: 'Resolved to HSRPv2 vMAC 0000.0c9f.f00a' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Tune Priority (110) & Enable Preemption',
        goalSummary:
          'Guarantee DSW1-ACT becomes Active with priority 110 and fast timers (1s hello / 3s hold) with preempt enabled.',
        nodeBadges: [
          { nodeId: 'dsw1', label: 'Active (Pri 110)', color: 'emerald' },
          { nodeId: 'dsw2', label: 'Standby (Pri 100)', color: 'amber' },
        ],
        linkOverlays: [
          { linkId: 'L1-ASW-DSW1', protocolBadge: 'Active Fwd Path', color: 'emerald', highlight: true },
        ],
        configDeltaByNode: {
          dsw1: [
            'interface Vlan10',
            ' standby 10 priority 110',
            ' standby 10 preempt',
            ' standby 10 timers 1 3',
          ],
          dsw2: [
            'interface Vlan10',
            ' standby 10 priority 100',
            ' standby 10 preempt',
            ' standby 10 timers 1 3',
          ],
        },
        verificationChecklist: [
          { device: 'DSW1-ACT', command: 'show standby Vlan10', expected: 'State is Active, Priority 110, Preemption enabled' },
          { device: 'DSW2-SBY', command: 'show standby Vlan10', expected: 'State is Standby, Active router is 10.10.10.2' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Configure Uplink Object Tracking',
        goalSummary:
          'Track DSW1-ACT Gi1/0/2 line-protocol so an upstream failure drops priority by 20 (110 → 90).',
        linkOverlays: [
          { linkId: 'L3-DSW1-R1', protocolBadge: 'track 1 (-20 Pri)', color: 'violet', highlight: true },
        ],
        nodeBadges: [
          { nodeId: 'dsw1', label: 'Track 1: Up', color: 'violet' },
        ],
        configDeltaByNode: {
          dsw1: [
            'track 1 interface GigabitEthernet1/0/2 line-protocol',
            'interface Vlan10',
            ' standby 10 track 1 decrement 20',
          ],
        },
        verificationChecklist: [
          { device: 'DSW1-ACT', command: 'show track 1', expected: 'Line protocol is Up, tracked by HSRP Vlan10 Grp 10' },
          { device: 'DSW1-ACT', command: 'show standby Vlan10 | include Track', expected: 'Track object 1 state Up decrement 20' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Simulate Uplink Failover to DSW2-SBY',
        goalSummary:
          'Shut down DSW1-ACT Gi1/0/2 to confirm priority drops to 90 and DSW2-SBY preempts Active without changing host default-gateway.',
        linkOverlays: [
          { linkId: 'L2-ASW-DSW2', protocolBadge: 'Failover Active', color: 'cyan', highlight: true },
          { linkId: 'L4-DSW2-R1', protocolBadge: 'Failover Uplink', color: 'cyan', highlight: true },
        ],
        configDeltaByNode: {
          dsw1: [
            'interface GigabitEthernet1/0/2',
            ' shutdown',
          ],
        },
        verificationChecklist: [
          { device: 'DSW1-ACT', command: 'show standby brief', expected: 'State transitions Standby with Priority 90' },
          { device: 'DSW2-SBY', command: 'show standby brief', expected: 'State transitions Active holding 10.10.10.1' },
          { device: 'ASW1-ACC', command: 'ping 10.99.99.10', expected: 'Succeeds seamlessly via 10.10.10.1 → DSW2-SBY' },
        ],
      },
    ],
  }),

  'ccna-nat-pat': createTopologyPlan({
    topicId: 'ccna-nat-pat',
    title: 'Enterprise Edge Static NAT (DMZ) + Dynamic PAT Overload',
    baseSummary:
      'Boundary NAT router (R1-NAT) separating inside LAN users (10.10.10.0/24) and DMZ web server (172.16.50.10) from ISP transit (198.51.100.0/30) and the public Internet.',
    goalSummary:
      'Classify inside/outside NAT interfaces, publish DMZ-WEB via 1:1 Static NAT (203.0.113.10), configure PAT Overload for LAN users, and validate the translation table.',
    layout: 'dual-isp-edge-5',
    devices: [
      {
        id: 'pc1',
        hostname: 'LAN-PC1',
        role: 'Inside Local Host',
        deviceType: 'host',
        platform: 'Windows 11 Client',
        interfaces: [
          { name: 'eth0', ipAddress: '10.10.10.25/24', connectedTo: 'R1-NAT Gi0/0' },
        ],
        baseConfig: [
          'hostname LAN-PC1',
          'ip addr 10.10.10.25 255.255.255.0',
          'default-gateway 10.10.10.1',
        ],
      },
      {
        id: 'r1',
        hostname: 'R1-NAT',
        role: 'NAT Edge Router',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '10.0.0.1/32',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '10.10.10.1/24', connectedTo: 'LAN-PC1 eth0', description: 'Inside User LAN' },
          { name: 'GigabitEthernet0/1', ipAddress: '172.16.50.1/24', connectedTo: 'DMZ-WEB eth0', description: 'Inside DMZ Segment' },
          { name: 'GigabitEthernet0/2', ipAddress: '198.51.100.1/30', connectedTo: 'ISP-EDGE Gi0/0', description: 'Outside WAN' },
        ],
        baseConfig: [
          'hostname R1-NAT',
          'interface GigabitEthernet0/0',
          ' ip address 10.10.10.1 255.255.255.0',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 172.16.50.1 255.255.255.0',
          ' no shutdown',
          'interface GigabitEthernet0/2',
          ' ip address 198.51.100.1 255.255.255.252',
          ' no shutdown',
          'ip route 0.0.0.0 0.0.0.0 198.51.100.2',
        ],
      },
      {
        id: 'dmz1',
        hostname: 'DMZ-WEB',
        role: 'DMZ Web Server (Static)',
        deviceType: 'server',
        platform: 'Ubuntu Nginx Server',
        interfaces: [
          { name: 'eth0', ipAddress: '172.16.50.10/24', connectedTo: 'R1-NAT Gi0/1' },
        ],
        baseConfig: [
          'hostnamectl set-hostname DMZ-WEB',
          'ip addr add 172.16.50.10/24 dev eth0',
          'ip route add default via 172.16.50.1',
          'systemctl enable --now nginx',
        ],
      },
      {
        id: 'isp1',
        hostname: 'ISP-EDGE',
        role: 'Upstream ISP Router',
        deviceType: 'router',
        platform: 'Catalyst 8000v',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '198.51.100.2/30', connectedTo: 'R1-NAT Gi0/2' },
          { name: 'GigabitEthernet0/1', ipAddress: '192.0.2.1/30', connectedTo: 'INET-HOST Gi0/0' },
        ],
        baseConfig: [
          'hostname ISP-EDGE',
          'interface GigabitEthernet0/0',
          ' ip address 198.51.100.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 192.0.2.1 255.255.255.252',
          ' no shutdown',
          'ip route 203.0.113.0 255.255.255.240 198.51.100.1',
        ],
      },
      {
        id: 'ext1',
        hostname: 'INET-HOST',
        role: 'Outside Global Peer',
        deviceType: 'cloud',
        platform: 'Public Internet Host',
        loopbackIp: '192.0.2.50/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '192.0.2.50/32', description: 'External Client/Server' },
          { name: 'GigabitEthernet0/0', ipAddress: '192.0.2.2/30', connectedTo: 'ISP-EDGE Gi0/1' },
        ],
        baseConfig: [
          'hostname INET-HOST',
          'interface Loopback0',
          ' ip address 192.0.2.50 255.255.255.255',
        ],
      },
    ],
    links: [
      { id: 'L1-PC-R1', source: 'pc1', target: 'r1', sourceIntf: 'eth0', targetIntf: 'Gi0/0', subnet: '10.10.10.0/24', sourceIp: '10.10.10.25', targetIp: '10.10.10.1' },
      { id: 'L2-R1-DMZ', source: 'r1', target: 'dmz1', sourceIntf: 'Gi0/1', targetIntf: 'eth0', subnet: '172.16.50.0/24', sourceIp: '172.16.50.1', targetIp: '172.16.50.10' },
      { id: 'L3-R1-ISP', source: 'r1', target: 'isp1', sourceIntf: 'Gi0/2', targetIntf: 'Gi0/0', subnet: '198.51.100.0/30', sourceIp: '198.51.100.1', targetIp: '198.51.100.2' },
      { id: 'L4-ISP-EXT', source: 'isp1', target: 'ext1', sourceIntf: 'Gi0/1', targetIntf: 'Gi0/0', subnet: '192.0.2.0/30', sourceIp: '192.0.2.1', targetIp: '192.0.2.2' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Define NAT Inside & Outside Domains',
        goalSummary:
          'Tag LAN and DMZ interfaces as ip nat inside and ISP WAN Gi0/2 as ip nat outside on R1-NAT.',
        zones: [
          defineZone({
            id: 'zone-nat-in',
            label: 'NAT Inside (RFC 1918)',
            sublabel: 'LAN + DMZ Private Subnets',
            color: 'blue',
            nodeIds: ['pc1', 'r1', 'dmz1'],
            dashed: true,
          }),
          defineZone({
            id: 'zone-nat-out',
            label: 'NAT Outside (Public)',
            sublabel: 'RFC 5737 Test-Net Space',
            color: 'amber',
            nodeIds: ['isp1', 'ext1'],
            dashed: true,
          }),
        ],
        addedProtocolsByNode: { r1: ['NAT'] },
        configDeltaByNode: {
          r1: [
            'interface GigabitEthernet0/0',
            ' ip nat inside',
            'interface GigabitEthernet0/1',
            ' ip nat inside',
            'interface GigabitEthernet0/2',
            ' ip nat outside',
          ],
        },
        verificationChecklist: [
          { device: 'R1-NAT', command: 'show ip nat statistics | include Interfaces', expected: 'Inside: Gi0/0, Gi0/1 · Outside: Gi0/2' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Publish DMZ Server with Static 1:1 NAT',
        goalSummary:
          'Map private DMZ-WEB (172.16.50.10) permanently to public IP 203.0.113.10 for inbound HTTPS access.',
        tunnels: [
          defineTunnel({
            id: 'tun-static-nat',
            source: 'dmz1',
            target: 'ext1',
            label: 'Static NAT 1:1',
            sublabel: '172.16.50.10 ↔ 203.0.113.10',
            color: 'violet',
            style: 'dashed',
            curveOffset: -60,
            bidirectional: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'dmz1', label: 'IG: 203.0.113.10', color: 'violet' },
        ],
        configDeltaByNode: {
          r1: [
            'ip nat inside source static 172.16.50.10 203.0.113.10',
          ],
        },
        verificationChecklist: [
          { device: 'R1-NAT', command: 'show ip nat translations', expected: 'Static entry 203.0.113.10 <-> 172.16.50.10 present' },
          { device: 'INET-HOST', command: 'ping 203.0.113.10', expected: 'Replies from DMZ-WEB via static mapping' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Configure Dynamic PAT (Overload) for Users',
        goalSummary:
          'Match RFC 1918 LAN subnet with standard ACL 10 and overload outbound flows onto Gi0/2 (198.51.100.1).',
        linkOverlays: [
          { linkId: 'L3-R1-ISP', protocolBadge: 'PAT Overload', color: 'emerald', highlight: true },
        ],
        nodeBadges: [
          { nodeId: 'pc1', label: 'IL: 10.10.10.25', color: 'emerald' },
        ],
        configDeltaByNode: {
          r1: [
            'access-list 10 permit 10.10.10.0 0.0.0.255',
            'ip nat inside source list 10 interface GigabitEthernet0/2 overload',
          ],
        },
        verificationChecklist: [
          { device: 'LAN-PC1', command: 'curl -I http://192.0.2.50', expected: 'HTTP response received via PAT' },
          { device: 'R1-NAT', command: 'show ip nat translations', expected: 'tcp 198.51.100.1:<port> 10.10.10.25:<port> 192.0.2.50:80' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Audit NAT Table & Hits/Misses',
        goalSummary:
          'Verify dynamic port multiplexing counters, pool utilization, and confirm zero unexpected translation misses.',
        nodeBadges: [
          { nodeId: 'r1', label: 'Static + PAT Active', color: 'cyan' },
        ],
        configDeltaByNode: {
          r1: [
            '! Optional troubleshooting reset:',
            '! clear ip nat translation *',
          ],
        },
        verificationChecklist: [
          { device: 'R1-NAT', command: 'show ip nat statistics', expected: 'Total active translations >= 2, Hits incrementing' },
          { device: 'R1-NAT', command: 'show ip nat translations verbose', expected: 'Displays Inside Local, Inside Global, Outside Global' },
        ],
      },
    ],
  }),

  // =========================================================================
  // DOMAIN 4 — IP SERVICES
  // =========================================================================
  'ccna-dhcp-dns-ntp': createTopologyPlan({
    topicId: 'ccna-dhcp-dns-ntp',
    title: 'Centralized DHCP Server, Multi-VLAN Relay, DNS & NTP Stratum Lab',
    baseSummary:
      'Hub-and-spoke campus core (R1-CORE) bridging VLAN 10 and VLAN 20 workstations to a centralized Windows DHCP/DNS server and external Stratum 1 GPS NTP clock.',
    goalSummary:
      'Synchronize NTP Stratum hierarchy, configure DNS name resolution, deploy DHCP relay (ip helper-address) across routed client subnets, and verify leases, records, and clock sync.',
    layout: 'hub-spoke-5',
    devices: [
      {
        id: 'srv1',
        hostname: 'NET-SRV1',
        role: 'DHCP / DNS / NTP S2',
        deviceType: 'server',
        platform: 'Windows Server 2022',
        interfaces: [
          { name: 'eth0', ipAddress: '10.100.0.10/24', connectedTo: 'R1-CORE Gi0/0' },
        ],
        baseConfig: [
          'hostname NET-SRV1',
          'ip addr 10.100.0.10 255.255.255.0',
          'default-gateway 10.100.0.1',
          '! Scopes: VLAN10 10.10.10.0/24, VLAN20 10.10.20.0/24',
          '! DNS Zone: corp.local',
        ],
      },
      {
        id: 'r1',
        hostname: 'R1-CORE',
        role: 'DHCP Relay & NTP Peer',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '10.0.0.1/32',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '10.100.0.1/24', connectedTo: 'NET-SRV1 eth0', description: 'Services Subnet' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.10.10.1/24', connectedTo: 'PC-VLAN10 eth0', description: 'VLAN 10 Gateway' },
          { name: 'GigabitEthernet0/2', ipAddress: '10.10.20.1/24', connectedTo: 'PC-VLAN20 eth0', description: 'VLAN 20 Gateway' },
          { name: 'GigabitEthernet0/3', ipAddress: '198.51.100.1/30', connectedTo: 'NTP-STR1 eth0', description: 'Stratum 1 Sync Link' },
        ],
        baseConfig: [
          'hostname R1-CORE',
          'interface GigabitEthernet0/0',
          ' ip address 10.100.0.1 255.255.255.0',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.10.10.1 255.255.255.0',
          ' no shutdown',
          'interface GigabitEthernet0/2',
          ' ip address 10.10.20.1 255.255.255.0',
          ' no shutdown',
          'interface GigabitEthernet0/3',
          ' ip address 198.51.100.1 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'pc1',
        hostname: 'PC-VLAN10',
        role: 'VLAN 10 DHCP Client',
        deviceType: 'host',
        platform: 'Windows 11 Client',
        interfaces: [
          { name: 'eth0', ipAddress: 'DHCP (10.10.10.x)', connectedTo: 'R1-CORE Gi0/1' },
        ],
        baseConfig: [
          'hostname PC-VLAN10',
          'dhclient eth0',
        ],
      },
      {
        id: 'pc2',
        hostname: 'PC-VLAN20',
        role: 'VLAN 20 DHCP Client',
        deviceType: 'host',
        platform: 'Ubuntu Linux 24.04',
        interfaces: [
          { name: 'eth0', ipAddress: 'DHCP (10.10.20.x)', connectedTo: 'R1-CORE Gi0/2' },
        ],
        baseConfig: [
          'hostnamectl set-hostname PC-VLAN20',
          'dhclient eth0',
        ],
      },
      {
        id: 'ntp1',
        hostname: 'NTP-STR1',
        role: 'Stratum 1 Clock Source',
        deviceType: 'server',
        platform: 'GPS NTP Appliance',
        interfaces: [
          { name: 'eth0', ipAddress: '198.51.100.2/30', connectedTo: 'R1-CORE Gi0/3' },
        ],
        baseConfig: [
          'hostname NTP-STR1',
          'ntp stratum 1 (GPS locked)',
          'ntp authentication-key 1 md5 NTPKEY',
        ],
      },
    ],
    links: [
      { id: 'L1-SRV-R1', source: 'srv1', target: 'r1', sourceIntf: 'eth0', targetIntf: 'Gi0/0', subnet: '10.100.0.0/24', sourceIp: '10.100.0.10', targetIp: '10.100.0.1' },
      { id: 'L2-R1-PC1', source: 'r1', target: 'pc1', sourceIntf: 'Gi0/1', targetIntf: 'eth0', subnet: '10.10.10.0/24', sourceIp: '10.10.10.1' },
      { id: 'L3-R1-PC2', source: 'r1', target: 'pc2', sourceIntf: 'Gi0/2', targetIntf: 'eth0', subnet: '10.10.20.0/24', sourceIp: '10.10.20.1' },
      { id: 'L4-R1-NTP1', source: 'r1', target: 'ntp1', sourceIntf: 'Gi0/3', targetIntf: 'eth0', subnet: '198.51.100.0/30', sourceIp: '198.51.100.1', targetIp: '198.51.100.2' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Synchronize NTP Stratum Hierarchy',
        goalSummary:
          'Configure authenticated NTP client sync on R1-CORE from GPS Stratum 1 source (making R1-CORE Stratum 2).',
        linkOverlays: [
          { linkId: 'L4-R1-NTP1', protocolBadge: 'NTP Stratum 1→2', color: 'amber', highlight: true },
        ],
        nodeBadges: [
          { nodeId: 'ntp1', label: 'Stratum 1 (Ref)', color: 'amber' },
          { nodeId: 'r1', label: 'Stratum 2 Synced', color: 'amber' },
        ],
        addedProtocolsByNode: { r1: ['NTP'] },
        configDeltaByNode: {
          r1: [
            'clock timezone UTC 0',
            'ntp authenticate',
            'ntp authentication-key 1 md5 NTPKEY',
            'ntp trusted-key 1',
            'ntp server 198.51.100.2 key 1 prefer',
            'ntp update-calendar',
          ],
        },
        verificationChecklist: [
          { device: 'R1-CORE', command: 'show ntp associations', expected: '*~198.51.100.2 synced (stratum 1)' },
          { device: 'R1-CORE', command: 'show ntp status', expected: 'Clock is synchronized, stratum 2' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Configure DNS Resolver & Domain Lookup',
        goalSummary:
          'Point R1-CORE to NET-SRV1 for DNS queries inside corp.local so hostnames resolve cleanly.',
        zones: [
          defineZone({
            id: 'zone-ip-svcs',
            label: 'IP Services Core',
            sublabel: 'DHCP · DNS · NTP Stratum 2',
            color: 'blue',
            nodeIds: ['srv1', 'r1'],
            dashed: true,
          }),
        ],
        linkOverlays: [
          { linkId: 'L1-SRV-R1', protocolBadge: 'DNS UDP/53 + DHCP', color: 'blue', highlight: true },
        ],
        addedProtocolsByNode: { r1: ['DNS'] },
        configDeltaByNode: {
          r1: [
            'ip domain lookup',
            'ip domain name corp.local',
            'ip name-server 10.100.0.10',
          ],
        },
        verificationChecklist: [
          { device: 'R1-CORE', command: 'show hosts', expected: 'Default domain corp.local, name server 10.100.0.10' },
          { device: 'R1-CORE', command: 'ping net-srv1.corp.local', expected: 'Resolves to 10.100.0.10 and succeeds' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Enable Multi-VLAN DHCP Relay',
        goalSummary:
          'Configure ip helper-address on Gi0/1 and Gi0/2 to unicast broadcast DHCP DISCOVER packets to 10.100.0.10.',
        linkOverlays: [
          { linkId: 'L2-R1-PC1', protocolBadge: 'DHCP Helper', color: 'emerald', highlight: true },
          { linkId: 'L3-R1-PC2', protocolBadge: 'DHCP Helper', color: 'emerald', highlight: true },
        ],
        nodeBadges: [
          { nodeId: 'srv1', label: 'DHCP + DNS Auth', color: 'emerald' },
        ],
        addedProtocolsByNode: { r1: ['DHCP'] },
        configDeltaByNode: {
          r1: [
            'interface GigabitEthernet0/1',
            ' ip helper-address 10.100.0.10',
            'interface GigabitEthernet0/2',
            ' ip helper-address 10.100.0.10',
          ],
        },
        verificationChecklist: [
          { device: 'R1-CORE', command: 'show ip interface Gi0/1 | include Helper', expected: 'Helper address is 10.100.0.10' },
          { device: 'PC-VLAN10', command: 'ipconfig /all', expected: 'Leased 10.10.10.x, GW 10.10.10.1, DNS 10.100.0.10' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Verify DHCP DORA & DNS Client Lookups',
        goalSummary:
          'Validate end-to-end unicast DHCP relay via GIADDR and confirm both VLANs resolve DNS names and receive NTP time.',
        zones: [
          defineZone({
            id: 'zone-dhcp-clients',
            label: 'Relayed DHCP Clients',
            sublabel: 'VLAN 10 & VLAN 20 Scopes',
            color: 'cyan',
            nodeIds: ['pc1', 'pc2'],
            dashed: true,
          }),
        ],
        configDeltaByNode: {
          pc1: ['nslookup net-srv1.corp.local'],
          pc2: ['dig net-srv1.corp.local +short'],
        },
        verificationChecklist: [
          { device: 'NET-SRV1', command: 'Get-DhcpServerv4Lease', expected: 'Active leases for PC-VLAN10 & PC-VLAN20' },
          { device: 'PC-VLAN20', command: 'dig net-srv1.corp.local +short', expected: 'Returns 10.100.0.10' },
        ],
      },
    ],
  }),

  'ccna-snmp-syslog-qos-mgmt': createTopologyPlan({
    topicId: 'ccna-snmp-syslog-qos-mgmt',
    title: 'Secure SSHv2, Syslog/SNMPv3 Monitoring & QoS DSCP Marking',
    baseSummary:
      'Linear management and transit chain from ADMIN-PC through ASW1-ACC, R1-CAMPUS, and R2-WAN to centralized Syslog/SNMPv3 collector NMS-LOG1.',
    goalSummary:
      'Lock down SSHv2 remote access, stream timestamped Syslog traps and SNMPv3 authPriv telemetry to NMS-LOG1, and classify/mark Voice (EF) and Signaling (AF31) QoS queues.',
    layout: 'linear-5',
    devices: [
      {
        id: 'pc1',
        hostname: 'ADMIN-PC',
        role: 'Admin SSH Jump Host',
        deviceType: 'host',
        platform: 'macOS / Linux CLI',
        interfaces: [
          { name: 'eth0', ipAddress: '10.1.99.50/24', connectedTo: 'ASW1-ACC Gi1/0/2' },
        ],
        baseConfig: [
          'hostname ADMIN-PC',
          'ip addr 10.1.99.50/24 dev eth0',
          'ip route default via 10.1.99.1',
        ],
      },
      {
        id: 'asw1',
        hostname: 'ASW1-ACC',
        role: 'Access Switch (CoS/DSCP)',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9200',
        interfaces: [
          { name: 'Vlan99', ipAddress: '10.1.99.11/24', description: 'In-Band Mgmt SVI' },
          { name: 'GigabitEthernet1/0/2', ipAddress: 'Access VLAN 99', connectedTo: 'ADMIN-PC eth0' },
          { name: 'GigabitEthernet1/0/1', ipAddress: 'Trunk Uplink', connectedTo: 'R1-CAMPUS Gi0/0' },
        ],
        baseConfig: [
          'hostname ASW1-ACC',
          'vlan 99',
          ' name MGMT',
          'interface Vlan99',
          ' ip address 10.1.99.11 255.255.255.0',
          'ip default-gateway 10.1.99.1',
        ],
      },
      {
        id: 'r1',
        hostname: 'R1-CAMPUS',
        role: 'Campus QoS Core Router',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '10.0.0.1/32',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '10.1.99.1/24', connectedTo: 'ASW1-ACC Gi1/0/1' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.0.12.1/30', connectedTo: 'R2-WAN Gi0/0' },
        ],
        baseConfig: [
          'hostname R1-CAMPUS',
          'interface GigabitEthernet0/0',
          ' ip address 10.1.99.1 255.255.255.0',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.0.12.1 255.255.255.252',
          ' no shutdown',
          'ip route 10.2.99.0 255.255.255.0 10.0.12.2',
        ],
      },
      {
        id: 'r2',
        hostname: 'R2-WAN',
        role: 'WAN Edge LLQ Router',
        deviceType: 'router',
        platform: 'Catalyst 8000v',
        loopbackIp: '10.0.0.2/32',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '10.0.12.2/30', connectedTo: 'R1-CAMPUS Gi0/1' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.2.99.1/24', connectedTo: 'NMS-LOG1 eth0' },
        ],
        baseConfig: [
          'hostname R2-WAN',
          'interface GigabitEthernet0/0',
          ' ip address 10.0.12.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.2.99.1 255.255.255.0',
          ' no shutdown',
          'ip route 10.1.99.0 255.255.255.0 10.0.12.1',
        ],
      },
      {
        id: 'nms1',
        hostname: 'NMS-LOG1',
        role: 'Syslog & SNMPv3 Server',
        deviceType: 'server',
        platform: 'Linux NMS / rsyslog',
        interfaces: [
          { name: 'eth0', ipAddress: '10.2.99.20/24', connectedTo: 'R2-WAN Gi0/1' },
        ],
        baseConfig: [
          'hostnamectl set-hostname NMS-LOG1',
          'ip addr add 10.2.99.20/24 dev eth0',
          'ip route add default via 10.2.99.1',
          '! Listeners: UDP 514 Syslog, UDP 161/162 SNMPv3',
        ],
      },
    ],
    links: [
      { id: 'L1-PC-ASW', source: 'pc1', target: 'asw1', sourceIntf: 'eth0', targetIntf: 'Gi1/0/2', subnet: '10.1.99.0/24', sourceIp: '10.1.99.50' },
      { id: 'L2-ASW-R1', source: 'asw1', target: 'r1', sourceIntf: 'Gi1/0/1', targetIntf: 'Gi0/0', subnet: 'VLAN 99 Trunk', targetIp: '10.1.99.1', linkType: 'trunk' },
      { id: 'L3-R1-R2', source: 'r1', target: 'r2', sourceIntf: 'Gi0/1', targetIntf: 'Gi0/0', subnet: '10.0.12.0/30', sourceIp: '10.0.12.1', targetIp: '10.0.12.2' },
      { id: 'L4-R2-NMS', source: 'r2', target: 'nms1', sourceIntf: 'Gi0/1', targetIntf: 'eth0', subnet: '10.2.99.0/24', sourceIp: '10.2.99.1', targetIp: '10.2.99.20' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Harden SSHv2 Management Plane',
        goalSummary:
          'Generate 2048-bit RSA keys, force SSHv2 only, and disable insecure Telnet on VTY lines.',
        zones: [
          defineZone({
            id: 'zone-mgmt-ssh',
            label: 'SSHv2 Mgmt Plane',
            sublabel: '2048-bit RSA · VTY SSH Only',
            color: 'blue',
            nodeIds: ['pc1', 'asw1', 'r1'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'asw1', label: 'SSHv2 Only', color: 'blue' },
        ],
        addedProtocolsByNode: { asw1: ['SSHv2'], r1: ['SSHv2'], r2: ['SSHv2'] },
        configDeltaByNode: {
          r1: [
            'ip domain name corp.local',
            'username netadmin privilege 15 secret C1sc0!Lab',
            'crypto key generate rsa modulus 2048',
            'ip ssh version 2',
            'line vty 0 4',
            ' login local',
            ' transport input ssh',
          ],
          asw1: [
            'ip domain name corp.local',
            'username netadmin privilege 15 secret C1sc0!Lab',
            'crypto key generate rsa modulus 2048',
            'ip ssh version 2',
            'line vty 0 15',
            ' login local',
            ' transport input ssh',
          ],
        },
        verificationChecklist: [
          { device: 'R1-CAMPUS', command: 'show ip ssh', expected: 'SSH Enabled - version 2.0' },
          { device: 'ADMIN-PC', command: 'ssh netadmin@10.1.99.1', expected: 'Interactive encrypted session opens' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Stream Timestamped Syslog to NMS-LOG1',
        goalSummary:
          'Enable millisecond datetime timestamps and forward informational (severity 6) logs to 10.2.99.20.',
        tunnels: [
          defineTunnel({
            id: 'tun-syslog',
            source: 'r1',
            target: 'nms1',
            label: 'Syslog UDP/514',
            sublabel: 'Trap Level 6 (Info)',
            color: 'amber',
            style: 'dashed',
            curveOffset: -64,
            bidirectional: false,
          }),
        ],
        addedProtocolsByNode: { r1: ['Syslog'], r2: ['Syslog'] },
        configDeltaByNode: {
          r1: [
            'service timestamps log datetime msec localtime',
            'logging buffered 64000 informational',
            'logging trap informational',
            'logging host 10.2.99.20',
          ],
          r2: [
            'service timestamps log datetime msec localtime',
            'logging trap informational',
            'logging host 10.2.99.20',
          ],
        },
        verificationChecklist: [
          { device: 'R1-CAMPUS', command: 'show logging | include Logging to', expected: 'Logging to 10.2.99.20 (udp port 514)' },
          { device: 'NMS-LOG1', command: 'tail -n 5 /var/log/network.log', expected: 'Timestamped IOS-XE interface/SSH events visible' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Enable SNMPv3 authPriv Telemetry',
        goalSummary:
          'Configure authenticated and encrypted SNMPv3 (SHA + AES-128) polling and link-status traps toward NMS-LOG1.',
        nodeBadges: [
          { nodeId: 'nms1', label: 'SNMPv3 + Syslog', color: 'violet' },
        ],
        addedProtocolsByNode: { r1: ['SNMPv3'], r2: ['SNMPv3'] },
        configDeltaByNode: {
          r1: [
            'snmp-server group OPS v3 priv',
            'snmp-server user nmsuser OPS v3 auth sha S3cr3tAuth priv aes 128 S3cr3tPriv',
            'snmp-server host 10.2.99.20 version 3 priv nmsuser',
            'snmp-server enable traps snmp linkdown linkup',
          ],
          r2: [
            'snmp-server group OPS v3 priv',
            'snmp-server user nmsuser OPS v3 auth sha S3cr3tAuth priv aes 128 S3cr3tPriv',
            'snmp-server host 10.2.99.20 version 3 priv nmsuser',
          ],
        },
        verificationChecklist: [
          { device: 'R1-CAMPUS', command: 'show snmp user', expected: 'nmsuser uses SHA auth + AES128 privacy' },
          { device: 'NMS-LOG1', command: 'snmpwalk -v3 -l authPriv -u nmsuser 10.0.12.1 system', expected: 'Returns sysDescr and sysName R1-CAMPUS' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Apply QoS DSCP Marking & LLQ Policy',
        goalSummary:
          'Classify VoIP RTP (EF/46) and Signaling (AF31/26) and enforce priority queuing on the WAN edge uplink.',
        linkOverlays: [
          { linkId: 'L3-R1-R2', protocolBadge: 'QoS EF + AF31', color: 'emerald', highlight: true },
        ],
        nodeBadges: [
          { nodeId: 'r1', label: 'DSCP Marker', color: 'emerald' },
          { nodeId: 'r2', label: 'LLQ EF 20%', color: 'emerald' },
        ],
        addedProtocolsByNode: { r1: ['QoS'], r2: ['QoS'] },
        configDeltaByNode: {
          r1: [
            'class-map match-any VOICE',
            ' match dscp ef',
            'class-map match-any SIGNAL',
            ' match dscp af31',
            'policy-map MARK-OUT',
            ' class VOICE',
            '  set dscp ef',
            ' class SIGNAL',
            '  set dscp af31',
            'interface GigabitEthernet0/1',
            ' service-policy output MARK-OUT',
          ],
          r2: [
            'class-map match-any VOICE',
            ' match dscp ef',
            'policy-map WAN-LLQ',
            ' class VOICE',
            '  priority percent 20',
            ' class class-default',
            '  fair-queue',
            'interface GigabitEthernet0/0',
            ' service-policy output WAN-LLQ',
          ],
        },
        verificationChecklist: [
          { device: 'R2-WAN', command: 'show policy-map interface GigabitEthernet0/0', expected: 'Strict Priority queue reserved at 20% for VOICE (EF)' },
          { device: 'R1-CAMPUS', command: 'show policy-map interface GigabitEthernet0/1', expected: 'Packets matched and marked ef / af31' },
        ],
      },
    ],
  }),

  // =========================================================================
  // DOMAIN 5 — SECURITY FUNDAMENTALS
  // =========================================================================
  'ccna-security-threats-aaa-vpn': createTopologyPlan({
    topicId: 'ccna-security-threats-aaa-vpn',
    title: 'Hardened Branch Edge with Local/AAA Auth & IPsec VPN Overlay',
    baseSummary:
      'Headquarters VPN concentrator (R1-HQ) linked to Cisco ISE AAA server and two branch edge routers across an untrusted public Internet cloud (ISP-WAN).',
    goalSummary:
      'Harden router control planes with scrypt and login throttling, integrate TACACS+ AAA via Cisco ISE with local fallback, stand up GRE tunnels, and wrap them with IPsec IKEv2 ESP.',
    layout: 'hub-spoke-5',
    devices: [
      {
        id: 'hq1',
        hostname: 'R1-HQ',
        role: 'HQ VPN Concentrator',
        deviceType: 'router',
        platform: 'Catalyst 8000v',
        loopbackIp: '10.10.0.1/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '10.10.0.1/32', description: 'HQ Protected LAN' },
          { name: 'GigabitEthernet0/0', ipAddress: '203.0.113.1/30', connectedTo: 'ISP-WAN Gi0/0', description: 'Public WAN' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.10.99.1/24', connectedTo: 'ISE-AAA eth0', description: 'AAA Mgmt Segment' },
        ],
        baseConfig: [
          'hostname R1-HQ',
          'interface Loopback0',
          ' ip address 10.10.0.1 255.255.255.255',
          'interface GigabitEthernet0/0',
          ' ip address 203.0.113.1 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.10.99.1 255.255.255.0',
          ' no shutdown',
          'ip route 0.0.0.0 0.0.0.0 203.0.113.2',
        ],
      },
      {
        id: 'wan1',
        hostname: 'ISP-WAN',
        role: 'Untrusted Public WAN',
        deviceType: 'cloud',
        platform: 'Internet Transit',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '203.0.113.2/30', connectedTo: 'R1-HQ Gi0/0' },
          { name: 'GigabitEthernet0/1', ipAddress: '198.51.100.1/30', connectedTo: 'R2-BR Gi0/0' },
          { name: 'GigabitEthernet0/2', ipAddress: '192.0.2.1/30', connectedTo: 'R3-BR Gi0/0' },
        ],
        baseConfig: [
          'hostname ISP-WAN',
          '! Routes public RFC 5737 test-net prefixes only',
        ],
      },
      {
        id: 'ise1',
        hostname: 'ISE-AAA',
        role: 'TACACS+ / RADIUS Server',
        deviceType: 'server',
        platform: 'Cisco ISE 3.3',
        interfaces: [
          { name: 'eth0', ipAddress: '10.10.99.10/24', connectedTo: 'R1-HQ Gi0/1' },
        ],
        baseConfig: [
          'hostname ISE-AAA',
          'ip addr 10.10.99.10 255.255.255.0',
          '! Device Admin Policy: TACACS+ (TCP 49)',
        ],
      },
      {
        id: 'br1',
        hostname: 'R2-BR',
        role: 'Branch 1 Edge Router',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '10.20.0.1/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '10.20.0.1/32', description: 'BR1 Protected LAN' },
          { name: 'GigabitEthernet0/0', ipAddress: '198.51.100.2/30', connectedTo: 'ISP-WAN Gi0/1' },
        ],
        baseConfig: [
          'hostname R2-BR',
          'interface Loopback0',
          ' ip address 10.20.0.1 255.255.255.255',
          'interface GigabitEthernet0/0',
          ' ip address 198.51.100.2 255.255.255.252',
          ' no shutdown',
          'ip route 0.0.0.0 0.0.0.0 198.51.100.1',
        ],
      },
      {
        id: 'br2',
        hostname: 'R3-BR',
        role: 'Branch 2 Edge Router',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '10.30.0.1/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '10.30.0.1/32', description: 'BR2 Protected LAN' },
          { name: 'GigabitEthernet0/0', ipAddress: '192.0.2.2/30', connectedTo: 'ISP-WAN Gi0/2' },
        ],
        baseConfig: [
          'hostname R3-BR',
          'interface Loopback0',
          ' ip address 10.30.0.1 255.255.255.255',
          'interface GigabitEthernet0/0',
          ' ip address 192.0.2.2 255.255.255.252',
          ' no shutdown',
          'ip route 0.0.0.0 0.0.0.0 192.0.2.1',
        ],
      },
    ],
    links: [
      { id: 'L1-HQ-WAN', source: 'hq1', target: 'wan1', sourceIntf: 'Gi0/0', targetIntf: 'Gi0/0', subnet: '203.0.113.0/30', sourceIp: '203.0.113.1', targetIp: '203.0.113.2' },
      { id: 'L2-HQ-ISE', source: 'hq1', target: 'ise1', sourceIntf: 'Gi0/1', targetIntf: 'eth0', subnet: '10.10.99.0/24', sourceIp: '10.10.99.1', targetIp: '10.10.99.10' },
      { id: 'L3-WAN-BR1', source: 'wan1', target: 'br1', sourceIntf: 'Gi0/1', targetIntf: 'Gi0/0', subnet: '198.51.100.0/30', sourceIp: '198.51.100.1', targetIp: '198.51.100.2' },
      { id: 'L4-WAN-BR2', source: 'wan1', target: 'br2', sourceIntf: 'Gi0/2', targetIntf: 'Gi0/0', subnet: '192.0.2.0/30', sourceIp: '192.0.2.1', targetIp: '192.0.2.2' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Harden Edge Password & Brute-Force Policy',
        goalSummary:
          'Enable scrypt secrets, password encryption, minimum password length, and login quiet-mode throttling.',
        nodeBadges: [
          { nodeId: 'hq1', label: 'Hardened Edge', color: 'rose' },
          { nodeId: 'br2', label: 'Hardened Edge', color: 'rose' },
        ],
        configDeltaByNode: {
          hq1: [
            'service password-encryption',
            'security passwords min-length 12',
            'enable algorithm-type scrypt secret Str0ng#HQPass!',
            'login block-for 120 attempts 3 within 60',
            'username backupadm privilege 15 algorithm-type scrypt secret L0cal#F4llback',
          ],
          br2: [
            'service password-encryption',
            'enable algorithm-type scrypt secret Str0ng#BRPass!',
            'login block-for 120 attempts 3 within 60',
          ],
        },
        verificationChecklist: [
          { device: 'R1-HQ', command: 'show login', expected: 'Quiet-mode triggers 120s block after 3 failures in 60s' },
          { device: 'R1-HQ', command: 'show running-config | include secret', expected: 'Type 9 ($9$) scrypt hashes displayed' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Integrate TACACS+ AAA via Cisco ISE',
        goalSummary:
          'Activate aaa new-model pointing to ISE-AAA (TCP/49) for centralized login and command authorization with local fallback.',
        zones: [
          defineZone({
            id: 'zone-aaa-trust',
            label: 'AAA Security Domain',
            sublabel: 'TACACS+ TCP/49 + Local',
            color: 'violet',
            nodeIds: ['hq1', 'ise1'],
            dashed: true,
          }),
        ],
        linkOverlays: [
          { linkId: 'L2-HQ-ISE', protocolBadge: 'TACACS+ (TCP/49)', color: 'violet', highlight: true },
        ],
        addedProtocolsByNode: { hq1: ['AAA'] },
        configDeltaByNode: {
          hq1: [
            'aaa new-model',
            'tacacs server ISE-PRIMARY',
            ' address ipv4 10.10.99.10',
            ' key TacacsS3cr3t!',
            'aaa authentication login default group tacacs+ local',
            'aaa authorization exec default group tacacs+ local',
          ],
        },
        verificationChecklist: [
          { device: 'R1-HQ', command: 'test aaa group tacacs+ opsuser TestPass! legacy', expected: 'User was successfully authenticated by ISE-AAA' },
          { device: 'R1-HQ', command: 'show tacacs', expected: 'Active TCP/49 connection stats to 10.10.99.10' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Build Unencrypted GRE Site-to-Site Tunnel',
        goalSummary:
          'Stand up Tunnel10 (172.16.10.0/30) across ISP-WAN between R1-HQ and R3-BR (cleartext baseline before IPsec).',
        tunnels: [
          defineTunnel({
            id: 'tun-hq-br2',
            source: 'hq1',
            target: 'br2',
            label: 'Tunnel10 GRE',
            sublabel: '172.16.10.1 ↔ .2',
            color: 'cyan',
            style: 'dashed',
            curveOffset: -62,
            bidirectional: true,
          }),
        ],
        addedProtocolsByNode: { hq1: ['GRE'], br2: ['GRE'] },
        configDeltaByNode: {
          hq1: [
            'interface Tunnel10',
            ' ip address 172.16.10.1 255.255.255.252',
            ' tunnel source GigabitEthernet0/0',
            ' tunnel destination 192.0.2.2',
          ],
          br2: [
            'interface Tunnel10',
            ' ip address 172.16.10.2 255.255.255.252',
            ' tunnel source GigabitEthernet0/0',
            ' tunnel destination 203.0.113.1',
          ],
        },
        verificationChecklist: [
          { device: 'R1-HQ', command: 'show interface Tunnel10', expected: 'Line protocol is up (cleartext GRE proto 47)' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Protect GRE with IPsec IKEv2 ESP',
        goalSummary:
          'Wrap Tunnel10 in IPsec IKEv2 AES-GCM-256 encryption so branch traffic traversing ISP-WAN is confidential and authenticated.',
        zones: [
          defineZone({
            id: 'zone-vpn-overlay',
            label: 'IPsec VPN Site Overlay',
            sublabel: 'IKEv2 · AES-GCM-256',
            color: 'amber',
            nodeIds: ['hq1', 'br1', 'br2'],
            dashed: true,
          }),
        ],
        tunnels: [
          defineEncapsulatedTunnel({
            id: 'tun-hq-br2',
            source: 'hq1',
            target: 'br2',
            label: 'IPsec ESP ⊃ Tunnel10 GRE',
            sublabel: 'IKEv2 AES-GCM-256',
            curveOffset: -62,
            bidirectional: true,
            layers: [
              { name: 'IPsec ESP', detail: 'IKEv2 AES-GCM-256', color: 'amber' },
              { name: 'Tunnel10 GRE', detail: 'Proto 47 · 172.16.10.0/30', color: 'cyan' },
            ],
          }),
        ],
        addedProtocolsByNode: { hq1: ['IPsec'], br2: ['IPsec'] },
        configDeltaByNode: {
          hq1: [
            'crypto ikev2 proposal P1',
            ' encryption aes-gcm-256',
            ' prf sha256',
            ' group 19',
            'crypto ipsec transform-set TS-GCM esp-gcm 256',
            ' mode transport',
            'crypto ipsec profile VPN-PROF',
            ' set transform-set TS-GCM',
            'interface Tunnel10',
            ' tunnel protection ipsec profile VPN-PROF',
          ],
          br2: [
            'crypto ikev2 proposal P1',
            ' encryption aes-gcm-256',
            ' prf sha256',
            ' group 19',
            'crypto ipsec transform-set TS-GCM esp-gcm 256',
            ' mode transport',
            'crypto ipsec profile VPN-PROF',
            ' set transform-set TS-GCM',
            'interface Tunnel10',
            ' tunnel protection ipsec profile VPN-PROF',
          ],
        },
        verificationChecklist: [
          { device: 'R1-HQ', command: 'show crypto ikev2 sa', expected: 'SA status READY between 203.0.113.1 and 192.0.2.2' },
          { device: 'R1-HQ', command: 'show crypto ipsec sa', expected: 'pkts encaps / decaps incrementing with ESP-GCM-256' },
        ],
      },
    ],
  }),

  'ccna-ipv4-acls': createTopologyPlan({
    topicId: 'ccna-ipv4-acls',
    title: 'Multi-Zone Standard & Extended IPv4 ACL Enforcement Lab',
    baseSummary:
      'Segmented access switch separating Staff (VLAN 10) and Guest (VLAN 20) paths toward the Data Center router (R3-DC) and protected Finance server (FIN-SRV1).',
    goalSummary:
      'Lock VTY lines with a Standard Named ACL, block Guest access near the source using an Extended ACL, permit Staff HTTPS with explicit logging, and audit ACE hit counters.',
    layout: 'diamond-5',
    devices: [
      {
        id: 'asw1',
        hostname: 'ASW1-ACC',
        role: 'Access Switch (VLAN 10/20)',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9200',
        interfaces: [
          { name: 'GigabitEthernet1/0/1', ipAddress: '10.10.10.25/24', connectedTo: 'R1-STAFF Gi0/0', description: 'Staff Segment' },
          { name: 'GigabitEthernet1/0/2', ipAddress: '10.20.20.25/24', connectedTo: 'R2-GUEST Gi0/0', description: 'Guest Segment' },
        ],
        baseConfig: [
          'hostname ASW1-ACC',
          'vlan 10,20',
          'interface GigabitEthernet1/0/1',
          ' no switchport',
          ' ip address 10.10.10.25 255.255.255.0',
          'interface GigabitEthernet1/0/2',
          ' no switchport',
          ' ip address 10.20.20.25 255.255.255.0',
        ],
      },
      {
        id: 'r1',
        hostname: 'R1-STAFF',
        role: 'Staff Gateway Router',
        deviceType: 'router',
        platform: 'ISR 4331',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '10.10.10.1/24', connectedTo: 'ASW1-ACC Gi1/0/1' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.0.13.1/30', connectedTo: 'R3-DC Gi0/0' },
        ],
        baseConfig: [
          'hostname R1-STAFF',
          'interface GigabitEthernet0/0',
          ' ip address 10.10.10.1 255.255.255.0',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.0.13.1 255.255.255.252',
          ' no shutdown',
          'ip route 10.50.50.0 255.255.255.0 10.0.13.2',
        ],
      },
      {
        id: 'r2',
        hostname: 'R2-GUEST',
        role: 'Guest Gateway Router',
        deviceType: 'router',
        platform: 'ISR 4331',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '10.20.20.1/24', connectedTo: 'ASW1-ACC Gi1/0/2' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.0.23.1/30', connectedTo: 'R3-DC Gi0/1' },
        ],
        baseConfig: [
          'hostname R2-GUEST',
          'interface GigabitEthernet0/0',
          ' ip address 10.20.20.1 255.255.255.0',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.0.23.1 255.255.255.252',
          ' no shutdown',
          'ip route 10.50.50.0 255.255.255.0 10.0.23.2',
        ],
      },
      {
        id: 'r3',
        hostname: 'R3-DC',
        role: 'Data Center Edge Router',
        deviceType: 'router',
        platform: 'Catalyst 8000v',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '10.0.13.2/30', connectedTo: 'R1-STAFF Gi0/1' },
          { name: 'GigabitEthernet0/1', ipAddress: '10.0.23.2/30', connectedTo: 'R2-GUEST Gi0/1' },
          { name: 'GigabitEthernet0/2', ipAddress: '10.50.50.1/24', connectedTo: 'FIN-SRV1 eth0' },
        ],
        baseConfig: [
          'hostname R3-DC',
          'interface GigabitEthernet0/0',
          ' ip address 10.0.13.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/1',
          ' ip address 10.0.23.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet0/2',
          ' ip address 10.50.50.1 255.255.255.0',
          ' no shutdown',
        ],
      },
      {
        id: 'srv1',
        hostname: 'FIN-SRV1',
        role: 'Protected Finance Server',
        deviceType: 'server',
        platform: 'Linux App Server',
        interfaces: [
          { name: 'eth0', ipAddress: '10.50.50.10/24', connectedTo: 'R3-DC Gi0/2' },
        ],
        baseConfig: [
          'hostnamectl set-hostname FIN-SRV1',
          'ip addr add 10.50.50.10/24 dev eth0',
          'ip route add default via 10.50.50.1',
          '! Service: HTTPS TCP/443 only',
        ],
      },
    ],
    links: [
      { id: 'L1-ASW-R1', source: 'asw1', target: 'r1', sourceIntf: 'Gi1/0/1', targetIntf: 'Gi0/0', subnet: '10.10.10.0/24', sourceIp: '10.10.10.25', targetIp: '10.10.10.1' },
      { id: 'L2-ASW-R2', source: 'asw1', target: 'r2', sourceIntf: 'Gi1/0/2', targetIntf: 'Gi0/0', subnet: '10.20.20.0/24', sourceIp: '10.20.20.25', targetIp: '10.20.20.1' },
      { id: 'L3-R1-R3', source: 'r1', target: 'r3', sourceIntf: 'Gi0/1', targetIntf: 'Gi0/0', subnet: '10.0.13.0/30', sourceIp: '10.0.13.1', targetIp: '10.0.13.2' },
      { id: 'L4-R2-R3', source: 'r2', target: 'r3', sourceIntf: 'Gi0/1', targetIntf: 'Gi0/1', subnet: '10.0.23.0/30', sourceIp: '10.0.23.1', targetIp: '10.0.23.2' },
      { id: 'L5-R3-SRV', source: 'r3', target: 'srv1', sourceIntf: 'Gi0/2', targetIntf: 'eth0', subnet: '10.50.50.0/24', sourceIp: '10.50.50.1', targetIp: '10.50.50.10' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Restrict VTY Login with Standard Named ACL',
        goalSummary:
          'Allow only the Staff subnet to SSH into R3-DC using access-class on VTY 0 4.',
        zones: [
          defineZone({
            id: 'zone-dc-sec',
            label: 'Protected DC Zone',
            sublabel: '10.50.50.0/24 · HTTPS Only',
            color: 'rose',
            nodeIds: ['r3', 'srv1'],
            dashed: true,
          }),
        ],
        nodeBadges: [
          { nodeId: 'r3', label: 'VTY ACL: MGMT', color: 'violet' },
        ],
        addedProtocolsByNode: { r3: ['ACL'] },
        configDeltaByNode: {
          r3: [
            'ip access-list standard MGMT-VTY',
            ' 10 permit 10.10.10.0 0.0.0.255',
            ' 20 deny any log',
            'line vty 0 4',
            ' access-class MGMT-VTY in',
          ],
        },
        verificationChecklist: [
          { device: 'R3-DC', command: 'show access-lists MGMT-VTY', expected: 'ACE 10 permits 10.10.10.0/24; ACE 20 denies & logs' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Block Guest RFC 1918 Traffic Near Source',
        goalSummary:
          'Place Extended ACL GUEST-IN inbound on R2-GUEST Gi0/0 to drop traffic targeting internal Finance servers immediately.',
        linkOverlays: [
          { linkId: 'L2-ASW-R2', protocolBadge: 'DENY 10.50.50.0/24', color: 'rose', highlight: true },
        ],
        nodeBadges: [
          { nodeId: 'r2', label: 'Ext ACL: GUEST-IN', color: 'rose' },
        ],
        addedProtocolsByNode: { r2: ['ACL'] },
        configDeltaByNode: {
          r2: [
            'ip access-list extended GUEST-IN',
            ' 10 deny ip 10.20.20.0 0.0.0.255 10.50.50.0 0.0.0.255 log',
            ' 20 permit ip 10.20.20.0 0.0.0.255 any',
            'interface GigabitEthernet0/0',
            ' ip access-group GUEST-IN in',
          ],
        },
        verificationChecklist: [
          { device: 'R2-GUEST', command: 'show ip interface Gi0/0 | include access list', expected: 'Inbound access list is GUEST-IN' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Permit Staff HTTPS & Log Implicit Denies',
        goalSummary:
          'Filter Staff flows inbound on R1-STAFF allowing only TCP/443 to FIN-SRV1 (10.50.50.10) plus explicit deny any log.',
        linkOverlays: [
          { linkId: 'L1-ASW-R1', protocolBadge: 'PERMIT TCP/443', color: 'emerald', highlight: true },
          { linkId: 'L5-R3-SRV', protocolBadge: 'Filtered HTTPS', color: 'emerald' },
        ],
        nodeBadges: [
          { nodeId: 'r1', label: 'Ext ACL: STAFF-IN', color: 'emerald' },
        ],
        addedProtocolsByNode: { r1: ['ACL'] },
        configDeltaByNode: {
          r1: [
            'ip access-list extended STAFF-IN',
            ' 10 permit tcp 10.10.10.0 0.0.0.255 host 10.50.50.10 eq 443',
            ' 20 permit icmp 10.10.10.0 0.0.0.255 host 10.50.50.10 echo',
            ' 30 deny ip any 10.50.50.0 0.0.0.255 log',
            ' 40 permit ip any any',
            'interface GigabitEthernet0/0',
            ' ip access-group STAFF-IN in',
          ],
        },
        verificationChecklist: [
          { device: 'R1-STAFF', command: 'show access-lists STAFF-IN', expected: 'Matches incrementing on TCP/443 permit ACE 10' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Audit Hit Counters & Resequence ACEs',
        goalSummary:
          'Insert a new maintenance rule at sequence 15 and cleanly resequence STAFF-IN in increments of 10.',
        configDeltaByNode: {
          r1: [
            'ip access-list extended STAFF-IN',
            ' 15 permit tcp host 10.10.10.25 host 10.50.50.10 eq 22',
            'ip access-list resequence STAFF-IN 10 10',
          ],
        },
        verificationChecklist: [
          { device: 'R1-STAFF', command: 'show access-lists STAFF-IN', expected: 'Clean sequence numbers 10, 20, 30, 40, 50 with hits' },
          { device: 'R2-GUEST', command: 'show access-lists GUEST-IN', expected: 'ACE 10 deny log counter increments on blocked ping' },
        ],
      },
    ],
  }),

  'ccna-layer2-wireless-security': createTopologyPlan({
    topicId: 'ccna-layer2-wireless-security',
    title: 'Hardened Access Switch (Port Security, DHCP Snooping, DAI) & WPA2/3',
    baseSummary:
      'Star access layer centered on Catalyst 9200 (ASW1-ACC) connecting trusted gateway/DHCP server (R1-GW), Catalyst 9800 WLC, wired PC, and Catalyst 9120 AP.',
    goalSummary:
      'Defend Layer 2 against CAM flooding, rogue DHCP, and ARP spoofing using Port Security, DHCP Snooping, and DAI, then secure wireless clients with WPA3/802.1X over DTLS CAPWAP.',
    layout: 'star-5',
    devices: [
      {
        id: 'r1',
        hostname: 'R1-GW',
        role: 'Trusted GW & DHCP Server',
        deviceType: 'router',
        platform: 'ISR 4331',
        interfaces: [
          { name: 'GigabitEthernet0/0', ipAddress: '10.10.10.1/24', connectedTo: 'ASW1-ACC Gi1/0/1' },
        ],
        baseConfig: [
          'hostname R1-GW',
          'ip dhcp pool CORP-V10',
          ' network 10.10.10.0 255.255.255.0',
          ' default-router 10.10.10.1',
          'interface GigabitEthernet0/0',
          ' ip address 10.10.10.1 255.255.255.0',
          ' no shutdown',
        ],
      },
      {
        id: 'wlc1',
        hostname: 'WLC-9800',
        role: 'Wireless LAN Controller',
        deviceType: 'server',
        platform: 'Catalyst 9800-CL',
        interfaces: [
          { name: 'GigabitEthernet1', ipAddress: '10.10.99.10/24', connectedTo: 'ASW1-ACC Gi1/0/2' },
        ],
        baseConfig: [
          'hostname WLC-9800',
          'interface Vlan99',
          ' ip address 10.10.99.10 255.255.255.0',
        ],
      },
      {
        id: 'asw1',
        hostname: 'ASW1-ACC',
        role: 'Hardened Access Switch',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9200',
        interfaces: [
          { name: 'GigabitEthernet1/0/1', ipAddress: 'Trunk (Trusted)', connectedTo: 'R1-GW Gi0/0' },
          { name: 'GigabitEthernet1/0/2', ipAddress: 'Access VLAN 99', connectedTo: 'WLC-9800 Gi1' },
          { name: 'GigabitEthernet1/0/10', ipAddress: 'Access VLAN 10', connectedTo: 'CORP-PC eth0' },
          { name: 'GigabitEthernet1/0/20', ipAddress: 'Access VLAN 99', connectedTo: 'AP-9120 Gi0' },
        ],
        baseConfig: [
          'hostname ASW1-ACC',
          'vlan 10,99',
          'interface GigabitEthernet1/0/10',
          ' switchport mode access',
          ' switchport access vlan 10',
          'interface GigabitEthernet1/0/20',
          ' switchport mode access',
          ' switchport access vlan 99',
        ],
      },
      {
        id: 'pc1',
        hostname: 'CORP-PC',
        role: '802.1X Wired Endpoint',
        deviceType: 'host',
        platform: 'Windows 11 Client',
        interfaces: [
          { name: 'eth0', ipAddress: 'DHCP (10.10.10.x)', connectedTo: 'ASW1-ACC Gi1/0/10' },
        ],
        baseConfig: [
          'hostname CORP-PC',
          'dhclient eth0',
        ],
      },
      {
        id: 'ap1',
        hostname: 'AP-9120',
        role: 'Lightweight Access Point',
        deviceType: 'host',
        platform: 'Catalyst 9120 AP',
        interfaces: [
          { name: 'GigabitEthernet0', ipAddress: '10.10.99.21/24', connectedTo: 'ASW1-ACC Gi1/0/20' },
        ],
        baseConfig: [
          'hostname AP-9120',
          '! Joins WLC-9800 at 10.10.99.10 via CAPWAP',
        ],
      },
    ],
    links: [
      { id: 'L1-R1-ASW', source: 'r1', target: 'asw1', sourceIntf: 'Gi0/0', targetIntf: 'Gi1/0/1', subnet: '10.10.10.0/24', sourceIp: '10.10.10.1' },
      { id: 'L2-WLC-ASW', source: 'wlc1', target: 'asw1', sourceIntf: 'Gi1', targetIntf: 'Gi1/0/2', subnet: '10.10.99.0/24', sourceIp: '10.10.99.10' },
      { id: 'L3-ASW-PC', source: 'asw1', target: 'pc1', sourceIntf: 'Gi1/0/10', targetIntf: 'eth0', subnet: 'VLAN 10 Access' },
      { id: 'L4-ASW-AP', source: 'asw1', target: 'ap1', sourceIntf: 'Gi1/0/20', targetIntf: 'Gi0', subnet: 'VLAN 99 AP' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Configure Port Security & Sticky MAC',
        goalSummary:
          'Limit Gi1/0/10 to two learned MACs with sticky persistence and restrict violation logging.',
        linkOverlays: [
          { linkId: 'L3-ASW-PC', protocolBadge: 'PortSec Max 2', color: 'blue', highlight: true },
        ],
        nodeBadges: [
          { nodeId: 'pc1', label: 'Sticky MAC Bound', color: 'blue' },
        ],
        addedProtocolsByNode: { asw1: ['PortSec'] },
        configDeltaByNode: {
          asw1: [
            'interface GigabitEthernet1/0/10',
            ' switchport port-security',
            ' switchport port-security maximum 2',
            ' switchport port-security mac-address sticky',
            ' switchport port-security violation restrict',
          ],
        },
        verificationChecklist: [
          { device: 'ASW1-ACC', command: 'show port-security interface Gi1/0/10', expected: 'Secure-up, Max 2, Violation Mode Restrict' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Enable DHCP Snooping (Trust Uplink)',
        goalSummary:
          'Trust only R1-GW uplink Gi1/0/1 for DHCPOFFER/ACK replies and rate-limit untrusted client ports to 15 pps.',
        linkOverlays: [
          { linkId: 'L1-R1-ASW', protocolBadge: 'Snooping TRUST', color: 'emerald', highlight: true },
        ],
        nodeBadges: [
          { nodeId: 'r1', label: 'Trusted DHCP', color: 'emerald' },
        ],
        addedProtocolsByNode: { asw1: ['Snooping'] },
        configDeltaByNode: {
          asw1: [
            'ip dhcp snooping',
            'ip dhcp snooping vlan 10',
            'no ip dhcp snooping information option',
            'interface GigabitEthernet1/0/1',
            ' ip dhcp snooping trust',
            'interface GigabitEthernet1/0/10',
            ' ip dhcp snooping limit rate 15',
          ],
        },
        verificationChecklist: [
          { device: 'ASW1-ACC', command: 'show ip dhcp snooping', expected: 'VLAN 10 enabled; Gi1/0/1 trusted; Gi1/0/10 untrusted' },
          { device: 'ASW1-ACC', command: 'show ip dhcp snooping binding', expected: 'MAC ↔ IP ↔ VLAN 10 ↔ Gi1/0/10 binding recorded' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Enable Dynamic ARP Inspection (DAI)',
        goalSummary:
          'Validate every untrusted ARP packet against the DHCP Snooping binding table plus header consistency checks.',
        zones: [
          defineZone({
            id: 'zone-l2-guard',
            label: 'L2 Hardened Switch',
            sublabel: 'PortSec · Snooping · DAI',
            color: 'amber',
            nodeIds: ['asw1', 'pc1'],
            dashed: true,
          }),
        ],
        addedProtocolsByNode: { asw1: ['DAI'] },
        configDeltaByNode: {
          asw1: [
            'ip arp inspection vlan 10',
            'ip arp inspection validate src-mac dst-mac ip',
            'interface GigabitEthernet1/0/1',
            ' ip arp inspection trust',
          ],
        },
        verificationChecklist: [
          { device: 'ASW1-ACC', command: 'show ip arp inspection interfaces', expected: 'Gi1/0/1 Trusted; Gi1/0/10 Untrusted' },
          { device: 'ASW1-ACC', command: 'show ip arp inspection statistics vlan 10', expected: 'Valid ARP forwarded, spoofed ARP dropped' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Harden WLAN with WPA3/802.1X & CAPWAP DTLS',
        goalSummary:
          'Encrypt AP-to-WLC control traffic inside DTLS 1.2 and enforce WPA3-Enterprise GCMP/AES on corporate SSIDs.',
        tunnels: [
          defineEncapsulatedTunnel({
            id: 'tun-capwap-dtls',
            source: 'ap1',
            target: 'wlc1',
            label: 'DTLS 1.2 ⊃ CAPWAP Ctrl',
            sublabel: 'UDP 5246 · WPA3-Ent',
            curveOffset: 74,
            bidirectional: true,
            layers: [
              { name: 'DTLS 1.2', detail: 'TLS-UDP Control Security', color: 'violet' },
              { name: 'CAPWAP Ctrl', detail: 'UDP 5246 · WLC Tunnel', color: 'cyan' },
            ],
          }),
        ],
        nodeBadges: [
          { nodeId: 'wlc1', label: 'WPA3-Ent (802.1X)', color: 'violet' },
          { nodeId: 'ap1', label: 'CAPWAP Joined', color: 'cyan' },
        ],
        configDeltaByNode: {
          wlc1: [
            'wlan CORP-SECURE 10 CORP-SECURE',
            ' security wpa wpa3',
            ' security wpa akm 802.1x',
            ' no shutdown',
          ],
        },
        verificationChecklist: [
          { device: 'WLC-9800', command: 'show ap summary', expected: 'AP-9120 Registered with DTLS Encrypted control' },
          { device: 'WLC-9800', command: 'show wlan summary', expected: 'CORP-SECURE UP with WPA3/802.1X' },
        ],
      },
    ],
  }),

  // =========================================================================
  // DOMAIN 6 — AUTOMATION & PROGRAMMABILITY
  // =========================================================================
  'ccna-sdn-controller-architectures': createTopologyPlan({
    topicId: 'ccna-sdn-controller-architectures',
    title: 'Traditional Campus vs Cisco Catalyst Center SDN Controller Lab',
    baseSummary:
      'Centralized SD-Access border (R1-BORDER) interconnecting Catalyst Center, Cisco ISE policy plane, and two Catalyst 9300 fabric edge switches.',
    goalSummary:
      'Contrast decentralized hop-by-hop CLI routing with controller-led SDN: verify the routed underlay, onboard Catalyst Center & ISE southbound APIs, deploy a VXLAN SD-Access overlay, and enforce SGT policy.',
    layout: 'hub-spoke-5',
    devices: [
      {
        id: 'cat1',
        hostname: 'CAT-CTRL',
        role: 'SDN Controller (Mgmt)',
        deviceType: 'server',
        platform: 'Catalyst Center',
        interfaces: [
          { name: 'eth0', ipAddress: '10.99.0.10/24', connectedTo: 'R1-BORDER Gi1/0/1' },
          { name: 'eth1', ipAddress: '10.99.0.11/24', connectedTo: 'ISE-POL eth0', description: 'pxGrid / ERS Link' },
        ],
        baseConfig: [
          'hostname CAT-CTRL',
          'ip addr 10.99.0.10/24 (Enterprise GUI & NBI)',
          'services: Discovery, Design, Policy, Assurance',
        ],
      },
      {
        id: 'r1',
        hostname: 'R1-BORDER',
        role: 'Fabric Border & Control',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9500',
        loopbackIp: '10.0.0.1/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '10.0.0.1/32', description: 'RLOC / Underlay ID' },
          { name: 'GigabitEthernet1/0/1', ipAddress: '10.99.0.1/24', connectedTo: 'CAT-CTRL eth0' },
          { name: 'GigabitEthernet1/0/2', ipAddress: '10.12.0.1/30', connectedTo: 'EDG1-ACC Gi1/0/1' },
          { name: 'GigabitEthernet1/0/3', ipAddress: '10.13.0.1/30', connectedTo: 'EDG2-ACC Gi1/0/1' },
        ],
        baseConfig: [
          'hostname R1-BORDER',
          'ip routing',
          'interface Loopback0',
          ' ip address 10.0.0.1 255.255.255.255',
          'interface GigabitEthernet1/0/2',
          ' no switchport',
          ' ip address 10.12.0.1 255.255.255.252',
          'interface GigabitEthernet1/0/3',
          ' no switchport',
          ' ip address 10.13.0.1 255.255.255.252',
        ],
      },
      {
        id: 'ise1',
        hostname: 'ISE-POL',
        role: 'Identity & SGT Policy',
        deviceType: 'server',
        platform: 'Cisco ISE 3.3',
        interfaces: [
          { name: 'eth0', ipAddress: '10.99.0.20/24', connectedTo: 'CAT-CTRL eth1' },
        ],
        baseConfig: [
          'hostname ISE-POL',
          'ip addr 10.99.0.20/24',
          'services: RADIUS, TACACS+, pxGrid, TrustSec SGT',
        ],
      },
      {
        id: 'edg1',
        hostname: 'EDG1-ACC',
        role: 'Fabric Edge Node 1',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9300',
        loopbackIp: '10.0.0.2/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '10.0.0.2/32', description: 'VTEP / RLOC' },
          { name: 'GigabitEthernet1/0/1', ipAddress: '10.12.0.2/30', connectedTo: 'R1-BORDER Gi1/0/2' },
        ],
        baseConfig: [
          'hostname EDG1-ACC',
          'ip routing',
          'interface Loopback0',
          ' ip address 10.0.0.2 255.255.255.255',
          'interface GigabitEthernet1/0/1',
          ' no switchport',
          ' ip address 10.12.0.2 255.255.255.252',
        ],
      },
      {
        id: 'edg2',
        hostname: 'EDG2-ACC',
        role: 'Fabric Edge Node 2',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9300',
        loopbackIp: '10.0.0.3/32',
        interfaces: [
          { name: 'Loopback0', ipAddress: '10.0.0.3/32', description: 'VTEP / RLOC' },
          { name: 'GigabitEthernet1/0/1', ipAddress: '10.13.0.2/30', connectedTo: 'R1-BORDER Gi1/0/3' },
        ],
        baseConfig: [
          'hostname EDG2-ACC',
          'ip routing',
          'interface Loopback0',
          ' ip address 10.0.0.3 255.255.255.255',
          'interface GigabitEthernet1/0/1',
          ' no switchport',
          ' ip address 10.13.0.2 255.255.255.252',
        ],
      },
    ],
    links: [
      { id: 'L1-CAT-R1', source: 'cat1', target: 'r1', sourceIntf: 'eth0', targetIntf: 'Gi1/0/1', subnet: '10.99.0.0/24', sourceIp: '10.99.0.10', targetIp: '10.99.0.1' },
      { id: 'L2-CAT-ISE', source: 'cat1', target: 'ise1', sourceIntf: 'eth1', targetIntf: 'eth0', subnet: '10.99.0.0/24', sourceIp: '10.99.0.11', targetIp: '10.99.0.20' },
      { id: 'L3-R1-EDG1', source: 'r1', target: 'edg1', sourceIntf: 'Gi1/0/2', targetIntf: 'Gi1/0/1', subnet: '10.12.0.0/30', sourceIp: '10.12.0.1', targetIp: '10.12.0.2' },
      { id: 'L4-R1-EDG2', source: 'r1', target: 'edg2', sourceIntf: 'Gi1/0/3', targetIntf: 'Gi1/0/1', subnet: '10.13.0.0/30', sourceIp: '10.13.0.1', targetIp: '10.13.0.2' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Build Routed Underlay (RLOC Reachability)',
        goalSummary:
          'Establish full IP reachability between Border and Edge Loopback0 RLOCs before overlay provisioning.',
        zones: [
          defineZone({
            id: 'zone-sda-underlay',
            label: 'Routed Underlay (IS-IS)',
            sublabel: 'RLOCs 10.0.0.1–.3/32',
            color: 'blue',
            nodeIds: ['r1', 'edg1', 'edg2'],
            dashed: true,
          }),
        ],
        addedProtocolsByNode: { r1: ['IS-IS'], edg1: ['IS-IS'], edg2: ['IS-IS'] },
        configDeltaByNode: {
          r1: ['router isis', ' net 49.0001.0100.0000.0001.00', 'interface range Lo0, Gi1/0/2 - 3', ' ip router isis'],
          edg1: ['router isis', ' net 49.0001.0100.0000.0002.00', 'interface range Lo0, Gi1/0/1', ' ip router isis'],
          edg2: ['router isis', ' net 49.0001.0100.0000.0003.00', 'interface range Lo0, Gi1/0/1', ' ip router isis'],
        },
        verificationChecklist: [
          { device: 'R1-BORDER', command: 'show isis neighbors', expected: 'EDG1-ACC and EDG2-ACC adjacencies UP' },
          { device: 'EDG1-ACC', command: 'ping 10.0.0.3 source Loopback0', expected: '100% reachability between Edge VTEPs' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Onboard Catalyst Center & ISE Policy Plane',
        goalSummary:
          'Link Catalyst Center to Cisco ISE (pxGrid/ERS) and discover fabric devices via Southbound NETCONF/SNMP.',
        zones: [
          defineZone({
            id: 'zone-sdn-ctrl',
            label: 'SDN Controller Plane',
            sublabel: 'SBI NETCONF/SNMP + pxGrid',
            color: 'violet',
            nodeIds: ['cat1', 'ise1'],
            dashed: true,
          }),
        ],
        linkOverlays: [
          { linkId: 'L1-CAT-R1', protocolBadge: 'SBI: NETCONF/SSH', color: 'violet', highlight: true },
          { linkId: 'L2-CAT-ISE', protocolBadge: 'pxGrid / ERS', color: 'violet', highlight: true },
        ],
        addedProtocolsByNode: { cat1: ['REST', 'NETCONF'] },
        configDeltaByNode: {
          r1: ['netconf-yang', 'ip ssh version 2', 'snmp-server group CAT v3 priv'],
          edg1: ['netconf-yang'],
          edg2: ['netconf-yang'],
        },
        verificationChecklist: [
          { device: 'CAT-CTRL', command: 'Inventory > Managed Devices', expected: 'R1-BORDER, EDG1-ACC, EDG2-ACC Reachable & Managed' },
          { device: 'CAT-CTRL', command: 'System > Settings > ISE', expected: 'pxGrid Active and ERS API connected' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Provision VXLAN SD-Access Data-Plane Overlay',
        goalSummary:
          'Push intent-based fabric configuration so Edge nodes encapsulate endpoint frames inside VXLAN with LISP control plane.',
        tunnels: [
          defineEncapsulatedTunnel({
            id: 'tun-vxlan-sda',
            source: 'edg1',
            target: 'edg2',
            label: 'VXLAN ⊃ SD-Access Overlay',
            sublabel: 'UDP 4789 · SGT Header',
            curveOffset: 62,
            bidirectional: true,
            layers: [
              { name: 'VXLAN', detail: 'UDP 4789 · VNI Fabric', color: 'cyan' },
              { name: 'SD-Access Overlay', detail: 'LISP ID + SGT Tag', color: 'emerald' },
            ],
          }),
        ],
        addedProtocolsByNode: { r1: ['LISP'], edg1: ['VXLAN'], edg2: ['VXLAN'] },
        configDeltaByNode: {
          r1: ['! Pushed by Catalyst Center:', 'router lisp', ' locator-table default', ' instance-id 4097'],
          edg1: ['! VTEP NVE1 auto-provisioned', 'interface nve1', ' source-interface Loopback0'],
          edg2: ['! VTEP NVE1 auto-provisioned', 'interface nve1', ' source-interface Loopback0'],
        },
        verificationChecklist: [
          { device: 'R1-BORDER', command: 'show lisp instance-id 4097 ipv4 map-cache', expected: 'EID-to-RLOC mappings synced across VTEPs' },
          { device: 'EDG1-ACC', command: 'show nve peers', expected: 'Peer VTEP 10.0.0.3 UP (VXLAN)' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Enforce SGT Group-Based Policy & Assurance',
        goalSummary:
          'Apply VLAN-independent Security Group Tag contracts pushed from ISE and inspect streaming Assurance health scores.',
        nodeBadges: [
          { nodeId: 'r1', label: 'Fabric Border/CP', color: 'emerald' },
          { nodeId: 'edg1', label: 'SGT Policy Edge', color: 'cyan' },
          { nodeId: 'edg2', label: 'SGT Policy Edge', color: 'cyan' },
        ],
        configDeltaByNode: {
          edg1: ['! Group Policy Matrix:', '! SGT 10 (Staff) -> SGT 20 (Servers): Permit HTTPS'],
          edg2: ['! Streaming Telemetry -> CAT-CTRL Assurance'],
        },
        verificationChecklist: [
          { device: 'EDG1-ACC', command: 'show cts role-based permissions', expected: 'SGT 10→20 contract installed via ISE' },
          { device: 'CAT-CTRL', command: 'Assurance > Health Dashboard', expected: 'Overall Network Health green across 3 fabric nodes' },
        ],
      },
    ],
  }),

  'ccna-rest-apis-json-automation': createTopologyPlan({
    topicId: 'ccna-rest-apis-json-automation',
    title: 'RESTCONF / Catalyst Center API & Ansible/Terraform Automation Lab',
    baseSummary:
      'Automation control node (CTRL-HOST) communicating northbound with Catalyst Center REST APIs and directly with managed IOS-XE devices (R1-XE, R2-XE, DSW1-XE).',
    goalSummary:
      'Enable RESTCONF/YANG over HTTPS, authenticate to Catalyst Center northbound REST APIs with X-Auth-Token, execute JSON CRUD calls, and run idempotent Ansible/Terraform drift checks.',
    layout: 'linear-5',
    devices: [
      {
        id: 'ctrl1',
        hostname: 'CTRL-HOST',
        role: 'Ansible / TF Runner',
        deviceType: 'host',
        platform: 'Ubuntu Automation VM',
        interfaces: [
          { name: 'eth0', ipAddress: '10.99.10.50/24', connectedTo: 'CAT-API eth0' },
        ],
        baseConfig: [
          'hostnamectl set-hostname CTRL-HOST',
          'ip addr add 10.99.10.50/24 dev eth0',
          '! Tools: curl, Python requests, Ansible 2.16, Terraform 1.9',
        ],
      },
      {
        id: 'cat1',
        hostname: 'CAT-API',
        role: 'Catalyst Center NBI',
        deviceType: 'server',
        platform: 'Catalyst Center',
        interfaces: [
          { name: 'eth0', ipAddress: '10.99.10.10/24', connectedTo: 'CTRL-HOST eth0' },
          { name: 'eth1', ipAddress: '10.99.20.1/24', connectedTo: 'R1-XE Gi1' },
        ],
        baseConfig: [
          'hostname CAT-API',
          'ip addr 10.99.10.10/24 (NBI HTTPS 443)',
          'endpoint: /dna/system/api/v1/auth/token',
        ],
      },
      {
        id: 'r1',
        hostname: 'R1-XE',
        role: 'RESTCONF IOS-XE Node',
        deviceType: 'router',
        platform: 'Catalyst 8000v',
        loopbackIp: '10.0.0.11/32',
        interfaces: [
          { name: 'GigabitEthernet1', ipAddress: '10.99.20.11/24', connectedTo: 'CAT-API eth1' },
          { name: 'GigabitEthernet2', ipAddress: '10.12.0.1/30', connectedTo: 'R2-XE Gi1' },
        ],
        baseConfig: [
          'hostname R1-XE',
          'username apiops privilege 15 secret ApiPass!23',
          'interface GigabitEthernet1',
          ' ip address 10.99.20.11 255.255.255.0',
          ' no shutdown',
          'interface GigabitEthernet2',
          ' ip address 10.12.0.1 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'r2',
        hostname: 'R2-XE',
        role: 'NETCONF IOS-XE Node',
        deviceType: 'router',
        platform: 'Catalyst 8000v',
        loopbackIp: '10.0.0.12/32',
        interfaces: [
          { name: 'GigabitEthernet1', ipAddress: '10.12.0.2/30', connectedTo: 'R1-XE Gi2' },
          { name: 'GigabitEthernet2', ipAddress: '10.23.0.1/30', connectedTo: 'DSW1-XE Gi1/0/1' },
        ],
        baseConfig: [
          'hostname R2-XE',
          'username apiops privilege 15 secret ApiPass!23',
          'interface GigabitEthernet1',
          ' ip address 10.12.0.2 255.255.255.252',
          ' no shutdown',
          'interface GigabitEthernet2',
          ' ip address 10.23.0.1 255.255.255.252',
          ' no shutdown',
        ],
      },
      {
        id: 'dsw1',
        hostname: 'DSW1-XE',
        role: 'Managed Access Switch',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9300',
        loopbackIp: '10.0.0.13/32',
        interfaces: [
          { name: 'GigabitEthernet1/0/1', ipAddress: '10.23.0.2/30', connectedTo: 'R2-XE Gi2' },
        ],
        baseConfig: [
          'hostname DSW1-XE',
          'username apiops privilege 15 secret ApiPass!23',
          'interface GigabitEthernet1/0/1',
          ' no switchport',
          ' ip address 10.23.0.2 255.255.255.252',
        ],
      },
    ],
    links: [
      { id: 'L1-CTRL-CAT', source: 'ctrl1', target: 'cat1', sourceIntf: 'eth0', targetIntf: 'eth0', subnet: '10.99.10.0/24', sourceIp: '10.99.10.50', targetIp: '10.99.10.10' },
      { id: 'L2-CAT-R1', source: 'cat1', target: 'r1', sourceIntf: 'eth1', targetIntf: 'Gi1', subnet: '10.99.20.0/24', sourceIp: '10.99.20.1', targetIp: '10.99.20.11' },
      { id: 'L3-R1-R2', source: 'r1', target: 'r2', sourceIntf: 'Gi2', targetIntf: 'Gi1', subnet: '10.12.0.0/30', sourceIp: '10.12.0.1', targetIp: '10.12.0.2' },
      { id: 'L4-R2-DSW', source: 'r2', target: 'dsw1', sourceIntf: 'Gi2', targetIntf: 'Gi1/0/1', subnet: '10.23.0.0/30', sourceIp: '10.23.0.1', targetIp: '10.23.0.2' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable RESTCONF, HTTPS & YANG Models',
        goalSummary:
          'Activate local HTTPS server, RESTCONF, and AAA authorization on managed IOS-XE devices.',
        zones: [
          defineZone({
            id: 'zone-yang-fleet',
            label: 'YANG-Managed IOS-XE',
            sublabel: 'RESTCONF + NETCONF Enabled',
            color: 'blue',
            nodeIds: ['r1', 'r2', 'dsw1'],
            dashed: true,
          }),
        ],
        addedProtocolsByNode: { r1: ['RESTCONF'], r2: ['NETCONF'], dsw1: ['RESTCONF'] },
        configDeltaByNode: {
          r1: [
            'aaa new-model',
            'aaa authorization exec default local',
            'ip http secure-server',
            'restconf',
          ],
          r2: ['netconf-yang', 'ip ssh version 2'],
          dsw1: ['ip http secure-server', 'restconf'],
        },
        verificationChecklist: [
          { device: 'R1-XE', command: 'show platform software yang-management process', expected: 'restconfd and nginx both Running' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Authenticate to Catalyst Center REST API',
        goalSummary:
          'POST credentials to /dna/system/api/v1/auth/token to obtain an X-Auth-Token and GET /network-device inventory JSON.',
        linkOverlays: [
          { linkId: 'L1-CTRL-CAT', protocolBadge: 'NBI HTTPS JSON', color: 'violet', highlight: true },
        ],
        nodeBadges: [
          { nodeId: 'cat1', label: 'X-Auth-Token Ready', color: 'violet' },
        ],
        configDeltaByNode: {
          ctrl1: [
            'curl -k -X POST https://10.99.10.10/dna/system/api/v1/auth/token -u apiops:ApiPass!23',
            'curl -k -H "X-Auth-Token: $TOKEN" https://10.99.10.10/dna/intent/api/v1/network-device',
          ],
        },
        verificationChecklist: [
          { device: 'CTRL-HOST', command: 'curl -s -o /dev/null -w "%{http_code}" .../auth/token', expected: 'HTTP 200 OK returning JWT Token' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Execute RESTCONF JSON CRUD Over TLS 1.3',
        goalSummary:
          'Send a PUT request with application/yang-data+json over TLS 1.3 to create Loopback100 declaratively on R1-XE.',
        tunnels: [
          defineEncapsulatedTunnel({
            id: 'tun-restconf',
            source: 'cat1',
            target: 'r1',
            label: 'TLS 1.3 ⊃ RESTCONF HTTPS',
            sublabel: 'PUT yang-data+json',
            curveOffset: -64,
            bidirectional: true,
            layers: [
              { name: 'TLS 1.3', detail: 'TCP 443 Encrypted Transport', color: 'amber' },
              { name: 'RESTCONF HTTPS', detail: 'ietf-interfaces JSON CRUD', color: 'cyan' },
            ],
          }),
        ],
        nodeBadges: [
          { nodeId: 'r1', label: 'YANG Loopback100', color: 'cyan' },
        ],
        configDeltaByNode: {
          ctrl1: [
            'curl -k -u apiops:ApiPass!23 -X PUT \\',
            ' -H "Content-Type: application/yang-data+json" \\',
            ' -d \'{"ietf-interfaces:interface":{"name":"Loopback100","enabled":true}}\' \\',
            ' https://10.99.20.11/restconf/data/ietf-interfaces:interfaces/interface=Loopback100',
          ],
        },
        verificationChecklist: [
          { device: 'R1-XE', command: 'show ip interface brief Loopback100', expected: 'Loopback100 created with status up/up' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Idempotent Drift Check (Ansible & Terraform)',
        goalSummary:
          'Run agentless Ansible (--check) and Terraform (plan) against the fleet to verify zero drift across desired JSON/YAML state.',
        nodeBadges: [
          { nodeId: 'ctrl1', label: 'IaC Zero Drift', color: 'emerald' },
          { nodeId: 'dsw1', label: 'State Synced', color: 'emerald' },
        ],
        configDeltaByNode: {
          ctrl1: [
            'ansible-playbook -i inventory.ini site.yml --check --diff',
            'terraform plan -detailed-exitcode',
          ],
        },
        verificationChecklist: [
          { device: 'CTRL-HOST', command: 'ansible-playbook site.yml --check', expected: 'ok=3 changed=0 failed=0 (idempotent)' },
          { device: 'CTRL-HOST', command: 'terraform plan -detailed-exitcode', expected: 'Exit code 0 — No changes needed' },
        ],
      },
    ],
  }),
};
