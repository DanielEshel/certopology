import type { LabIntegrationModule } from '@/types/lab';

export const CCNA_LAB_INTEGRATIONS_D3_D6: LabIntegrationModule[] = [
  // =========================================================================
  // 3.1 ccna-routing-table-static
  // Base devices: lan1 (HOST-A), r1 (R1-EDGE), isp1 (ISP1-PRI), isp2 (ISP2-BAK), dc1 (REMOTE-DC)
  // =========================================================================
  {
    id: 'int-ccna-3-1x1-4-ipv6-ll-static',
    requiredMasteredTopicId: 'ccna-ipv6-addressing',
    requiredTopicTitle: 'IPv6 Addressing, Address Types, Modified EUI-64 & Neighbor Discovery',
    requiredBlueprintCode: '1.4',
    applicableToTopicIds: ['ccna-routing-table-static'],
    title: 'IPv6 Link-Local Floating Static & Neighbor Discovery Resolution',
    summary:
      'Pairs dual-stack static failover on R1-EDGE with IPv6 Neighbor Discovery (NDP) using ISP2-BAK’s deterministic link-local address (`fe80::2`) and SLAAC/EUI-64 verification on HOST-A.',
    topologyImpact:
      'Highlights IPv6 NDP next-hop resolution on `R1-EDGE Gi0/2 ↔ ISP2-BAK Gi0/0` without adding new hardware.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r1',
        target: 'isp2',
        protocolBadge: 'IPv6 LL fe80::2',
        color: 'violet',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      { device: 'isp2', label: 'NDP LL Next-Hop', color: 'violet' },
      { device: 'lan1', label: 'EUI-64 /64 Host', color: 'cyan' },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'ipv6 unicast-routing',
          'ipv6 route ::/0 GigabitEthernet0/2 fe80::2 130',
          '! Do NOT omit GigabitEthernet0/2 on link-local static routes',
        ],
      },
      {
        device: 'isp2',
        commands: [
          'interface GigabitEthernet0/0',
          ' ipv6 address fe80::2 link-local',
          ' ipv6 nd ra suppress all',
        ],
      },
    ],
    verificationCommands: [
      'show ipv6 neighbors',
      'show ipv6 route ::/0',
      'show ipv6 interface GigabitEthernet0/2',
    ],
    troubleshootingTwist:
      'Configuring `ipv6 route ::/0 fe80::2 130` without the exit interface `GigabitEthernet0/2` is rejected by IOS-XE because `fe80::/10` is non-unique across links; the router cannot decide which interface should send the Neighbor Solicitation.',
  },
  {
    id: 'int-ccna-3-1x4-1-nat-static-return',
    requiredMasteredTopicId: 'ccna-nat-pat',
    requiredTopicTitle: 'Inside Source NAT & PAT (Static, Dynamic Pool & Overload)',
    requiredBlueprintCode: '4.1',
    applicableToTopicIds: ['ccna-routing-table-static'],
    title: 'DMZ Static NAT Return Routing & Null0 Blackhole Guard',
    summary:
      'Attaches a DMZ server gateway (`DMZ-GW`) behind R1-EDGE so outbound PAT and inbound 1:1 Static NAT (`203.0.113.10`) share the primary/floating default route while preventing routing loops with a `Null0` summary guard.',
    topologyImpact:
      'Adds `DMZ-GW` (`172.16.10.0/24`) linked to R1-EDGE with NAT inside/outside tagging and a `Null0` discard route for unused public space.',
    addedDevices: [
      {
        id: 'DMZ-GW',
        hostname: 'DMZ-GW',
        role: 'DMZ Web Server Segment',
        deviceType: 'server',
        platform: 'Ubuntu Nginx Server',
        placementSide: 'top',
        baseConfig: [
          'hostnamectl set-hostname DMZ-GW',
          'ip addr add 172.16.10.10/24 dev eth0',
          'ip route add default via 172.16.10.1',
        ],
        protocols: ['NAT', 'Static'],
        badge: { label: 'DMZ 172.16.10.10', color: 'amber' },
        stepCommands: [
          '! Published globally as 203.0.113.10 via R1-EDGE static NAT',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-3-1-dmzgw-r1',
        source: 'r1',
        target: 'DMZ-GW',
        targetIntf: 'eth0',
        subnet: '172.16.10.0/24',
        sourceIp: '172.16.10.1',
        targetIp: '172.16.10.10',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'DMZ Static NAT', color: 'amber', highlight: true },
        anchorIntfCommands: ['ip nat inside'],
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'interface GigabitEthernet0/1',
          ' ip nat outside',
          'interface GigabitEthernet0/2',
          ' ip nat outside',
          'ip nat inside source static 172.16.10.10 203.0.113.10',
          'ip route 203.0.113.8 255.255.255.248 Null0',
        ],
      },
    ],
    verificationCommands: [
      'show ip nat translations',
      'show ip route 203.0.113.8',
      'show ip nat statistics',
    ],
    troubleshootingTwist:
      'When R1-EDGE fails over from ISP1-PRI (`Gi0/1`) to ISP2-BAK (`Gi0/2`), inbound return packets to `203.0.113.10` fail silently if `Gi0/2` is missing `ip nat outside`, or loop back toward ISP1-PRI if ISP1 advertises the `/29` without a `Null0` discard route.',
  },
  {
    id: 'int-ccna-3-1x3-2-ospf-vs-floating-static',
    requiredMasteredTopicId: 'ccna-ospfv2-single-area',
    requiredTopicTitle: 'Single-Area OSPFv2 Implementation & Troubleshooting',
    requiredBlueprintCode: '3.2',
    applicableToTopicIds: ['ccna-routing-table-static'],
    title: 'OSPFv2 AD 110 Preempting Floating Static AD 130 Across Dual Branches',
    summary:
      'Connects two OSPFv2 Area 0 branch routers (`BR-OSPF1` and `BR-OSPF2`) to R1-EDGE to prove that dynamic OSPF routes (AD 110) preempt floating static backups (AD 130) while still losing to primary static routes (AD 1).',
    topologyImpact:
      'Adds `BR-OSPF1` (`10.31.1.0/30`) and `BR-OSPF2` (`10.31.2.0/30`) off R1-EDGE inside an `OSPFv2 Area 0` domain competing against static default routes.',
    addedDevices: [
      {
        id: 'BR-OSPF1',
        hostname: 'BR-OSPF1',
        role: 'OSPF Branch Router 1',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '10.31.10.1/32',
        placementSide: 'left',
        baseConfig: [
          'hostname BR-OSPF1',
          'interface Loopback0',
          ' ip address 10.31.10.1 255.255.255.255',
        ],
        protocols: ['OSPF'],
        badge: { label: 'OSPF AD 110', color: 'emerald' },
        stepCommands: [
          'router ospf 1',
          ' router-id 10.31.10.1',
          ' network 10.31.1.0 0.0.0.3 area 0',
          ' network 10.31.10.1 0.0.0.0 area 0',
          ' default-information originate',
        ],
      },
      {
        id: 'BR-OSPF2',
        hostname: 'BR-OSPF2',
        role: 'OSPF Branch Router 2',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '10.31.20.1/32',
        placementSide: 'bottom',
        baseConfig: [
          'hostname BR-OSPF2',
          'interface Loopback0',
          ' ip address 10.31.20.1 255.255.255.255',
        ],
        protocols: ['OSPF'],
        badge: { label: 'OSPF Stub Branch', color: 'cyan' },
        stepCommands: [
          'router ospf 1',
          ' router-id 10.31.20.1',
          ' network 10.31.2.0 0.0.0.3 area 0',
          ' network 10.31.20.1 0.0.0.0 area 0',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-3-1-brospf1-r1',
        source: 'r1',
        target: 'BR-OSPF1',
        targetIntf: 'Gi0/0',
        subnet: '10.31.1.0/30',
        sourceIp: '10.31.1.1',
        targetIp: '10.31.1.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'OSPF Area 0', color: 'emerald', highlight: true },
        anchorIntfCommands: ['ip ospf 1 area 0', 'ip ospf network point-to-point'],
        newDeviceIntfCommands: ['ip ospf 1 area 0', 'ip ospf network point-to-point'],
      },
      {
        id: 'l-int-ccna-3-1-brospf2-r1',
        source: 'r1',
        target: 'BR-OSPF2',
        targetIntf: 'Gi0/0',
        subnet: '10.31.2.0/30',
        sourceIp: '10.31.2.1',
        targetIp: '10.31.2.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'OSPF Area 0', color: 'cyan' },
        anchorIntfCommands: ['ip ospf 1 area 0', 'ip ospf network point-to-point'],
        newDeviceIntfCommands: ['ip ospf 1 area 0', 'ip ospf network point-to-point'],
      },
    ],
    addedZones: [
      {
        id: 'zone-int-ccna-3-1-ospf-ad',
        label: 'OSPFv2 vs AD 130',
        sublabel: 'AD 110 Beats AD 130',
        color: 'emerald',
        members: ['BR-OSPF1', 'BR-OSPF2'],
        dashed: true,
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'router ospf 1',
          ' router-id 10.0.0.1',
          ' passive-interface GigabitEthernet0/0',
          ' passive-interface GigabitEthernet0/1',
          ' passive-interface GigabitEthernet0/2',
          '! When Gi0/1 shuts down, O*E2 (AD 110) beats floating static (AD 130)',
        ],
      },
    ],
    verificationCommands: [
      'show ip ospf neighbor',
      'show ip route 0.0.0.0',
      'show ip route 10.31.10.1',
    ],
    troubleshootingTwist:
      'During failover tests (shutting down `R1-EDGE Gi0/1`), traffic unexpectedly routes to `BR-OSPF1` instead of `ISP2-BAK` because `BR-OSPF1` injects an `O*E2` default route with AD 110—which beats the floating static route’s AD 130 until the floating static AD is lowered or `default-information originate` is removed on `BR-OSPF1`.',
  },

  // =========================================================================
  // 3.2 ccna-ospfv2-single-area
  // Base devices: r1 (R1-CAMPUS), r2 (R2-CORE-A), r3 (R3-CORE-B), dsw1 (DSW1-DIST), r4 (R4-BRANCH)
  // =========================================================================
  {
    id: 'int-ccna-3-2x2-2-etherchannel-ospf-cost',
    requiredMasteredTopicId: 'ccna-cdp-lldp-etherchannel',
    requiredTopicTitle: 'CDP/LLDP Neighbor Discovery & L2/L3 EtherChannel',
    requiredBlueprintCode: '2.2',
    applicableToTopicIds: ['ccna-ospfv2-single-area'],
    title: 'L3 EtherChannel Aggregation & OSPFv2 Reference-Bandwidth Cost',
    summary:
      'Models bundling dual 1 Gbps links into an L3 LACP `Port-channel1` between R2-CORE-A and DSW1-DIST, verifying physical members with CDP/LLDP and observing OSPF cost drop from 10 to 5 under a 10 Gbps reference bandwidth.',
    topologyImpact:
      'Highlights the `R2-CORE-A ↔ DSW1-DIST` transit link as a 2 Gbps L3 LACP bundle carrying OSPFv2 P2P Area 0.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r2',
        target: 'dsw1',
        protocolBadge: 'L3 Po1 · Cost 5',
        color: 'cyan',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      { device: 'r2', label: 'LACP Active · 2G', color: 'cyan' },
      { device: 'dsw1', label: 'CDP/LLDP Audited', color: 'blue' },
    ],
    configSnippets: [
      {
        device: 'r2',
        commands: [
          'lldp run',
          'interface Port-channel1',
          ' ip address 10.24.0.1 255.255.255.252',
          ' ip ospf 1 area 0',
          ' ip ospf network point-to-point',
          'router ospf 1',
          ' auto-cost reference-bandwidth 10000',
        ],
      },
      {
        device: 'dsw1',
        commands: [
          'lldp run',
          'interface Port-channel1',
          ' no switchport',
          ' ip address 10.24.0.2 255.255.255.252',
          ' ip ospf 1 area 0',
          ' ip ospf network point-to-point',
        ],
      },
    ],
    verificationCommands: [
      'show etherchannel summary',
      'show lldp neighbors',
      'show ip ospf interface Port-channel1 | include Cost',
    ],
    troubleshootingTwist:
      'Without raising `auto-cost reference-bandwidth` above 1000 Mbps on ALL routers, a 1 Gbps link and a 2 Gbps `Port-channel1` both compute to OSPF cost 1—making EtherChannel bandwidth upgrades invisible to SPF and potentially causing suboptimal ECMP across R3-CORE-B.',
  },
  {
    id: 'int-ccna-3-2x4-2-ospf-dhcp-relay-lo0',
    requiredMasteredTopicId: 'ccna-dhcp-dns-ntp',
    requiredTopicTitle: 'DHCP (Server, Client & Relay), DNS & NTP',
    requiredBlueprintCode: '4.2',
    applicableToTopicIds: ['ccna-ospfv2-single-area'],
    title: 'Multi-Hop DHCP Relay (`ip helper-address`) Dependent on OSPFv2 Area 0',
    summary:
      'Attaches a centralized DHCP/DNS server (`DHCP-CORE`) behind R1-CAMPUS so branch clients on R4-BRANCH (`10.20.20.0/24`) obtain leases across three OSPFv2 hops, proving return routing requires R4-BRANCH’s passive LAN prefix in Area 0.',
    topologyImpact:
      'Adds `DHCP-CORE` (`10.100.0.10/24`) connected to R1-CAMPUS, relaying branch DHCP requests across the OSPFv2 core.',
    addedDevices: [
      {
        id: 'DHCP-CORE',
        hostname: 'DHCP-CORE',
        role: 'Central DHCP & DNS Server',
        deviceType: 'server',
        platform: 'Windows Server 2022',
        placementSide: 'top',
        baseConfig: [
          'hostname DHCP-CORE',
          'ip addr 10.100.0.10 255.255.255.0',
          'default-gateway 10.100.0.1',
          '! Scope: Branch LAN 10.20.20.0/24',
        ],
        protocols: ['DHCP', 'DNS'],
        badge: { label: 'DHCP 10.100.0.10', color: 'emerald' },
        stepCommands: [
          '! Serves relayed DHCP DISCOVER packets with GIADDR 10.20.20.1',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-3-2-dhcp-r1',
        source: 'r1',
        target: 'DHCP-CORE',
        targetIntf: 'eth0',
        subnet: '10.100.0.0/24',
        sourceIp: '10.100.0.1',
        targetIp: '10.100.0.10',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'UDP 67/68 Relay', color: 'emerald', highlight: true },
        anchorIntfCommands: ['ip ospf 1 area 0'],
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'router ospf 1',
          ' passive-interface default',
          ' no passive-interface GigabitEthernet0/0',
          ' no passive-interface GigabitEthernet0/1',
        ],
      },
      {
        device: 'r4',
        commands: [
          'interface GigabitEthernet0/1',
          ' ip helper-address 10.100.0.10',
          ' ip ospf 1 area 0',
          'router ospf 1',
          ' passive-interface GigabitEthernet0/1',
        ],
      },
    ],
    verificationCommands: [
      'show ip route 10.100.0.10',
      'show ip interface GigabitEthernet0/1 | include Helper',
      'show ip ospf database router self-originate',
    ],
    troubleshootingTwist:
      'Branch hosts on R4-BRANCH send broadcasts and R4 relays them with `GIADDR 10.20.20.1`, yet `DHCP-CORE` replies never arrive if R4 forgets `ip ospf 1 area 0` on `Gi0/1` (passive alone suppresses Hellos but does NOT advertise the subnet into OSPF).',
  },

  // =========================================================================
  // 3.3 ccna-fhrp-redundancy
  // Base devices: asw1 (ASW1-ACC), dsw1 (DSW1-ACT), dsw2 (DSW2-SBY), r1 (R1-CORE), srv1 (APP-SRV1)
  // =========================================================================
  {
    id: 'int-ccna-3-3x2-3-hsrp-rstp-root-align',
    requiredMasteredTopicId: 'ccna-rstp-spanning-tree',
    requiredTopicTitle: 'Rapid PVST+ (RSTP 802.1w) & STP Protection Toolkit',
    requiredBlueprintCode: '2.3',
    applicableToTopicIds: ['ccna-fhrp-redundancy'],
    title: 'Aligning Rapid PVST+ Root Bridge With HSRPv2 Active Switch',
    summary:
      'Eliminates suboptimal Layer 2 hair-pinning on VLAN 10 by aligning Rapid PVST+ Root Bridge (`priority 4096`) onto HSRPv2 Active DSW1-ACT and Secondary Root (`priority 8192`) onto DSW2-SBY, while protecting access edges with PortFast and BPDU Guard.',
    topologyImpact:
      'Enforces matching L2 Root and L3 HSRP Active forwarding paths on `ASW1-ACC ↔ DSW1-ACT` with no added nodes.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'asw1',
        target: 'dsw1',
        protocolBadge: 'STP Root + HSRP Act',
        color: 'emerald',
        highlight: true,
      },
      {
        source: 'asw1',
        target: 'dsw2',
        protocolBadge: 'STP Alt / Sby',
        color: 'amber',
      },
    ],
    addedNodeBadges: [
      { device: 'dsw1', label: 'Root Pri 4096', color: 'emerald' },
      { device: 'dsw2', label: '2nd Root Pri 8192', color: 'amber' },
    ],
    configSnippets: [
      {
        device: 'dsw1',
        commands: [
          'spanning-tree mode rapid-pvst',
          'spanning-tree vlan 10 root primary',
        ],
      },
      {
        device: 'dsw2',
        commands: [
          'spanning-tree mode rapid-pvst',
          'spanning-tree vlan 10 root secondary',
        ],
      },
      {
        device: 'asw1',
        commands: [
          'spanning-tree mode rapid-pvst',
          'spanning-tree portfast edge bpduguard default',
        ],
      },
    ],
    verificationCommands: [
      'show spanning-tree vlan 10 root',
      'show standby brief',
      'show spanning-tree summary',
    ],
    troubleshootingTwist:
      'If DSW2-SBY happens to have a lower base MAC and wins STP Root Bridge while DSW1-ACT holds HSRPv2 Active, every frame from ASW1-ACC traverses DSW2-SBY first and must hairpin back across the trunk to reach DSW1-ACT—doubling distribution latency and risking uplink congestion.',
  },
  {
    id: 'int-ccna-3-3x3-2-hsrp-ospf-track',
    requiredMasteredTopicId: 'ccna-ospfv2-single-area',
    requiredTopicTitle: 'Single-Area OSPFv2 Implementation & Troubleshooting',
    requiredBlueprintCode: '3.2',
    applicableToTopicIds: ['ccna-fhrp-redundancy'],
    title: 'HSRP Object Tracking Coupled With OSPFv2 Backup Core Path',
    summary:
      'Adds a secondary OSPFv2 backup router (`WAN-BAK`) off DSW2-SBY while running OSPFv2 Area 0 across DSW1-ACT, DSW2-SBY, and R1-CORE so HSRP Active failover immediately aligns with dynamic upstream routing without static blackholes.',
    topologyImpact:
      'Adds `WAN-BAK` (`10.1.32.0/30`) connected to DSW2-SBY inside OSPFv2 Area 0 alongside HSRP track 1.',
    addedDevices: [
      {
        id: 'WAN-BAK',
        hostname: 'WAN-BAK',
        role: 'OSPF Backup Core Peer',
        deviceType: 'router',
        platform: 'Catalyst 8000v',
        loopbackIp: '10.0.0.12/32',
        placementSide: 'right',
        baseConfig: [
          'hostname WAN-BAK',
          'interface Loopback0',
          ' ip address 10.0.0.12 255.255.255.255',
        ],
        protocols: ['OSPF'],
        badge: { label: 'OSPF Backup Core', color: 'cyan' },
        stepCommands: [
          'router ospf 1',
          ' router-id 10.0.0.12',
          ' network 10.1.32.0 0.0.0.3 area 0',
          ' network 10.0.0.12 0.0.0.0 area 0',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-3-3-wanbak-dsw2',
        source: 'dsw2',
        target: 'WAN-BAK',
        targetIntf: 'Gi0/0',
        subnet: '10.1.32.0/30',
        sourceIp: '10.1.32.1',
        targetIp: '10.1.32.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'OSPF Area 0 Backup', color: 'cyan', highlight: true },
        anchorIntfCommands: ['ip ospf 1 area 0', 'ip ospf network point-to-point'],
        newDeviceIntfCommands: ['ip ospf 1 area 0', 'ip ospf network point-to-point'],
      },
    ],
    configSnippets: [
      {
        device: 'dsw1',
        commands: [
          'router ospf 1',
          ' router-id 10.0.0.1',
          ' passive-interface Vlan10',
          ' network 10.10.10.0 0.0.0.255 area 0',
          ' network 10.1.12.0 0.0.0.3 area 0',
        ],
      },
      {
        device: 'dsw2',
        commands: [
          'router ospf 1',
          ' router-id 10.0.0.2',
          ' passive-interface Vlan10',
          ' network 10.10.10.0 0.0.0.255 area 0',
          ' network 10.1.22.0 0.0.0.3 area 0',
        ],
      },
    ],
    verificationCommands: [
      'show ip ospf neighbor',
      'show standby Vlan10',
      'show ip route 10.99.99.10',
    ],
    troubleshootingTwist:
      'If `track 1` monitors only `Gi1/0/2 line-protocol` while DSW1-ACT stays physically up during a remote upstream failure, DSW1-ACT remains HSRP Active (priority 110) and only forwards correctly if OSPFv2 dynamically routes `10.99.99.10` around the fault via DSW2-SBY (`10.10.10.3`).',
  },

  // =========================================================================
  // 4.1 ccna-nat-pat
  // Base devices: pc1 (LAN-PC1), r1 (R1-NAT), dmz1 (DMZ-WEB), isp1 (ISP-EDGE), ext1 (INET-HOST)
  // =========================================================================
  {
    id: 'int-ccna-4-1x5-2-nat-acl-order',
    requiredMasteredTopicId: 'ccna-ipv4-acls',
    requiredTopicTitle: 'Standard & Extended IPv4 Access Control Lists',
    requiredBlueprintCode: '5.2',
    applicableToTopicIds: ['ccna-nat-pat'],
    title: 'NAT Order of Operations vs. Inbound & Outbound Extended ACLs',
    summary:
      'Applies an inbound Extended ACL on R1-NAT’s outside interface (`Gi0/2`) and an inside ACL on `Gi0/0`, proving Cisco IOS-XE evaluates outside-to-inside NAT **before** inbound ACLs are matched (requiring Inside Local IPs in some directions and Inside Global in others).',
    topologyImpact:
      'Enforces `ACL-OUT-IN` on `R1-NAT Gi0/2` filtering public HTTPS traffic targeting DMZ-WEB (`172.16.50.10` ↔ `203.0.113.10`).',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r1',
        target: 'isp1',
        protocolBadge: 'ACL vs NAT Order',
        color: 'rose',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      { device: 'r1', label: 'ACL: Permit 443', color: 'rose' },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'ip access-list extended ACL-OUT-IN',
          ' ! Outside->Inside: NAT runs BEFORE inbound ACL check!',
          ' 10 permit tcp any host 172.16.50.10 eq 443',
          ' 20 permit tcp any eq www 10.10.10.0 0.0.0.255 established',
          ' 30 deny ip any any log',
          'interface GigabitEthernet0/2',
          ' ip access-group ACL-OUT-IN in',
        ],
      },
    ],
    verificationCommands: [
      'show access-lists ACL-OUT-IN',
      'show ip nat translations',
      'show ip interface GigabitEthernet0/2 | include access list',
    ],
    troubleshootingTwist:
      'Engineers frequently write `permit tcp any host 203.0.113.10 eq 443` on the outside **inbound** ACL, blocking 100% of DMZ traffic—because IOS translates outside-to-inside packets FIRST, so the inbound ACL sees the Inside Local IP `172.16.50.10` instead of `203.0.113.10`!',
  },
  {
    id: 'int-ccna-4-1x4-2-nat-dns-hairpin',
    requiredMasteredTopicId: 'ccna-dhcp-dns-ntp',
    requiredTopicTitle: 'DHCP (Server, Client & Relay), DNS & NTP',
    requiredBlueprintCode: '4.2',
    applicableToTopicIds: ['ccna-nat-pat'],
    title: 'Split-Horizon DNS & NTP Port-Translated Clients Behind PAT',
    summary:
      'Attaches an internal DNS/NTP resolver (`DNS-INT`) so LAN-PC1 resolves `www.corp.local` directly to DMZ-WEB’s private IP (`172.16.50.10`) without attempting NAT hairpinning to `203.0.113.10`, while syncing external NTP through PAT UDP/123.',
    topologyImpact:
      'Adds `DNS-INT` (`10.10.20.53/24`) connected to R1-NAT serving split-horizon DNS records to inside clients.',
    addedDevices: [
      {
        id: 'DNS-INT',
        hostname: 'DNS-INT',
        role: 'Internal Split-Horizon DNS',
        deviceType: 'server',
        platform: 'BIND9 Linux DNS',
        placementSide: 'bottom',
        baseConfig: [
          'hostnamectl set-hostname DNS-INT',
          'ip addr add 10.10.20.53/24 dev eth0',
          'ip route add default via 10.10.20.1',
          '! A record: www.corp.local -> 172.16.50.10',
        ],
        protocols: ['DNS', 'NTP'],
        badge: { label: 'Split-DNS .20.53', color: 'blue' },
        stepCommands: [
          '! Returns private DMZ IP internally to avoid NAT hairpinning',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-4-1-dnsint-r1',
        source: 'r1',
        target: 'DNS-INT',
        targetIntf: 'eth0',
        subnet: '10.10.20.0/24',
        sourceIp: '10.10.20.1',
        targetIp: '10.10.20.53',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'Split-DNS UDP/53', color: 'blue', highlight: true },
        anchorIntfCommands: ['ip nat inside'],
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'ip name-server 10.10.20.53',
          'ip domain name corp.local',
          'ntp server 192.0.2.50',
          'access-list 10 permit 10.10.20.0 0.0.0.255',
        ],
      },
    ],
    verificationCommands: [
      'show ip nat translations | include udp',
      'show hosts',
      'show ntp associations',
    ],
    troubleshootingTwist:
      'If LAN-PC1 queries a public DNS server and receives `203.0.113.10` for `www.corp.local`, connections fail inside R1-NAT unless split-horizon DNS returns `172.16.50.10`—because classic IOS inside-source Static NAT does not automatically hairpin inside-to-inside flows.',
  },
  {
    id: 'int-ccna-4-1x5-1-nat-ipsec-exempt',
    requiredMasteredTopicId: 'ccna-security-threats-aaa-vpn',
    requiredTopicTitle: 'Security Concepts, Hardening, MFA, AAA & IPsec VPNs',
    requiredBlueprintCode: '5.1',
    applicableToTopicIds: ['ccna-nat-pat'],
    title: 'Site-to-Site IPsec VPN NAT Exemption Using Extended ACL',
    summary:
      'Connects a remote branch VPN peer (`BR-VPN1`) across ISP-EDGE with an IPsec ESP tunnel back to R1-NAT, demonstrating why standard `access-list 10` PAT rules break site-to-site crypto matching unless replaced by an extended NAT-exempt ACL with a leading `deny` ACE.',
    topologyImpact:
      'Adds `BR-VPN1` (`198.51.100.8/30`) off ISP-EDGE and an `IPsec ESP Tunnel` overlay back to R1-NAT.',
    addedDevices: [
      {
        id: 'BR-VPN1',
        hostname: 'BR-VPN1',
        role: 'Remote IPsec VPN Peer',
        deviceType: 'router',
        platform: 'ISR 4331',
        loopbackIp: '10.50.50.1/32',
        placementSide: 'top',
        baseConfig: [
          'hostname BR-VPN1',
          'interface Loopback0',
          ' ip address 10.50.50.1 255.255.255.255',
        ],
        protocols: ['IPsec'],
        badge: { label: 'Remote 10.50.50/24', color: 'violet' },
        stepCommands: [
          'ip route 0.0.0.0 0.0.0.0 198.51.100.9',
          '! Crypto ACL permits 10.50.50.0/24 <-> 10.10.10.0/24',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-4-1-brvpn1-isp1',
        source: 'isp1',
        target: 'BR-VPN1',
        targetIntf: 'Gi0/0',
        subnet: '198.51.100.8/30',
        sourceIp: '198.51.100.9',
        targetIp: '198.51.100.10',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'WAN Transit', color: 'zinc' },
      },
    ],
    addedTunnels: [
      {
        id: 'tun-int-ccna-4-1-ipsec',
        source: 'r1',
        target: 'BR-VPN1',
        label: 'IPsec ESP (No-NAT)',
        sublabel: '10.10.10/24 ↔ 10.50.50/24',
        color: 'violet',
        style: 'solid',
        bidirectional: true,
        encapsulationStack: [
          { name: 'IPsec ESP', detail: 'AES-GCM-256 Tunnel', color: 'violet' },
          { name: 'Private IP', detail: 'Exempt from PAT', color: 'emerald' },
        ],
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'no ip nat inside source list 10 interface GigabitEthernet0/2 overload',
          'ip access-list extended ACL-NAT-EXEMPT',
          ' 10 deny ip 10.10.10.0 0.0.0.255 10.50.50.0 0.0.0.255',
          ' 20 permit ip 10.10.10.0 0.0.0.255 any',
          'ip nat inside source list ACL-NAT-EXEMPT interface GigabitEthernet0/2 overload',
        ],
      },
    ],
    verificationCommands: [
      'show access-lists ACL-NAT-EXEMPT',
      'show ip nat translations',
      'show crypto ipsec sa',
    ],
    troubleshootingTwist:
      'Because inside-to-outside NAT executes BEFORE crypto-map encryption, leaving `access-list 10 permit 10.10.10.0 0.0.0.255` translates LAN-PC1’s source IP to `198.51.100.1`, causing it to miss the IPsec interesting-traffic ACL and exit unencrypted to the ISP!',
  },

  // =========================================================================
  // 4.2 ccna-dhcp-dns-ntp
  // Base devices: srv1 (NET-SRV1), r1 (R1-CORE), pc1 (PC-VLAN10), pc2 (PC-VLAN20), ntp1 (NTP-STR1)
  // =========================================================================
  {
    id: 'int-ccna-4-2x5-3-dhcp-snooping-relay',
    requiredMasteredTopicId: 'ccna-layer2-wireless-security',
    requiredTopicTitle: 'Layer 2 Security (Port Security, DHCP Snooping, DAI) & Wireless Security',
    requiredBlueprintCode: '5.3',
    applicableToTopicIds: ['ccna-dhcp-dns-ntp'],
    title: 'DHCP Relay Option 82 Conflict With Upstream DHCP Snooping',
    summary:
      'Examines what happens when a snooping-enabled access switch inserts DHCP Option 82 (with `giaddr 0.0.0.0`) on packets forwarded to R1-CORE’s `ip helper-address 10.100.0.10`, and resolves the silent relay drop with `ip dhcp relay information trust-all`.',
    topologyImpact:
      'Applies Option 82 trust policy on `R1-CORE` serving `PC-VLAN10` and `PC-VLAN20` without altering topology cabling.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r1',
        target: 'pc1',
        protocolBadge: 'Opt82 GIADDR 0.0.0.0',
        color: 'amber',
        highlight: true,
      },
      {
        source: 'srv1',
        target: 'r1',
        protocolBadge: 'DHCP Helper Trusted',
        color: 'emerald',
      },
    ],
    addedNodeBadges: [
      { device: 'r1', label: 'Relay Opt82 Trust', color: 'amber' },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'ip dhcp relay information trust-all',
          'interface GigabitEthernet0/1',
          ' ip helper-address 10.100.0.10',
          'interface GigabitEthernet0/2',
          ' ip helper-address 10.100.0.10',
        ],
      },
    ],
    verificationCommands: [
      'show ip dhcp relay information trusted-sources',
      'show ip interface GigabitEthernet0/1 | include Helper',
      'debug ip dhcp server packet',
    ],
    troubleshootingTwist:
      'When an access switch enables `ip dhcp snooping` with default Option 82 insertion ON, it sends frames containing Option 82 and `giaddr=0.0.0.0`—which IOS-XE `ip helper-address` drops as a spoofed relay packet until `ip dhcp relay information trust-all` (or `no ip dhcp snooping information option` on the switch) is configured.',
  },
  {
    id: 'int-ccna-4-2x2-4-dhcp-opt43-wlc',
    requiredMasteredTopicId: 'ccna-cisco-wireless-wlc',
    requiredTopicTitle: 'Cisco Wireless Architectures, AP Modes, CAPWAP & WLC Management',
    requiredBlueprintCode: '2.4',
    applicableToTopicIds: ['ccna-dhcp-dns-ntp'],
    title: 'Lightweight AP Onboarding via DHCP Option 43, DNS & NTP',
    summary:
      'Adds a Catalyst 9120 Lightweight AP (`AP-FLEX1`) on VLAN 30 discovering NET-SRV1’s WLC service using DHCP Option 43 (`f104.0a64.000a`), DNS (`CISCO-CAPWAP-CONTROLLER.corp.local`), and NTP Stratum 2 clock sync for DTLS certificate validation.',
    topologyImpact:
      'Adds `AP-FLEX1` (`10.10.30.30/24`) linked to R1-CORE reliant on DHCP Option 43, DNS, and NTP.',
    addedDevices: [
      {
        id: 'AP-FLEX1',
        hostname: 'AP-FLEX1',
        role: 'Lightweight CAPWAP AP',
        deviceType: 'host',
        platform: 'Catalyst 9120 AP',
        placementSide: 'bottom',
        baseConfig: [
          'hostname AP-FLEX1',
          '! Requests DHCP lease + Option 43 (WLC 10.100.0.10)',
          '! Fallback DNS: CISCO-CAPWAP-CONTROLLER.corp.local',
        ],
        protocols: ['DHCP', 'DNS', 'NTP'],
        badge: { label: 'Opt43 CAPWAP AP', color: 'violet' },
        stepCommands: [
          '! Validates WLC DTLS X.509 cert using NTP UTC time',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-4-2-apflex1-r1',
        source: 'r1',
        target: 'AP-FLEX1',
        targetIntf: 'Gi0',
        subnet: '10.10.30.0/24',
        sourceIp: '10.10.30.1',
        targetIp: '10.10.30.30',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'Opt43 + DNS + NTP', color: 'violet', highlight: true },
        anchorIntfCommands: ['ip helper-address 10.100.0.10'],
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'ip dhcp pool AP-MGMT-HEX-REF',
          ' option 43 hex f104.0a64.000a',
          '! Type f1, Len 04 (1 WLC), IP 0a.64.00.0a = 10.100.0.10',
          ' dns-server 10.100.0.10',
          ' domain-name corp.local',
          'ntp master 2',
        ],
      },
    ],
    verificationCommands: [
      'show ip dhcp pool AP-MGMT-HEX-REF',
      'show ntp status',
      'show hosts',
    ],
    troubleshootingTwist:
      'Even after DHCP Option 43 directs `AP-FLEX1` to the WLC IP, CAPWAP DTLS join silently fails with certificate-validity errors if NTP (`NTP-STR1`) stops syncing and the AP/WLC clock resets to an epoch year prior to the MIC/SSC certificate `Not Before` date.',
  },

  // =========================================================================
  // 4.3 ccna-snmp-syslog-qos-mgmt
  // Base devices: pc1 (ADMIN-PC), asw1 (ASW1-ACC), r1 (R1-CAMPUS), r2 (R2-WAN), nms1 (NMS-LOG1)
  // =========================================================================
  {
    id: 'int-ccna-4-3x4-2-ntp-syslog-sync',
    requiredMasteredTopicId: 'ccna-dhcp-dns-ntp',
    requiredTopicTitle: 'DHCP (Server, Client & Relay), DNS & NTP',
    requiredBlueprintCode: '4.2',
    applicableToTopicIds: ['ccna-snmp-syslog-qos-mgmt'],
    title: 'NTP-Synchronized Millisecond Syslog Correlation Across Campus & WAN',
    summary:
      'Points ASW1-ACC, R1-CAMPUS, and R2-WAN to NMS-LOG1 as their common NTP time reference with `show-timezone` millisecond log stamps so SNMPv3 traps and Syslog events align during flap forensics.',
    topologyImpact:
      'Adds an `NTP UDP/123` overlay along the `R2-WAN ↔ NMS-LOG1` management link with no extra hardware.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r2',
        target: 'nms1',
        protocolBadge: 'NTP + Syslog UDP',
        color: 'amber',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      { device: 'r1', label: 'UTC msec Timestamps', color: 'amber' },
      { device: 'nms1', label: 'NTP + Log Collector', color: 'violet' },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'clock timezone UTC 0',
          'ntp server 10.2.99.20 prefer',
          'service timestamps log datetime msec localtime show-timezone',
          'service timestamps debug datetime msec localtime show-timezone',
        ],
      },
      {
        device: 'r2',
        commands: [
          'clock timezone UTC 0',
          'ntp server 10.2.99.20 prefer',
          'service timestamps log datetime msec localtime show-timezone',
        ],
      },
      {
        device: 'asw1',
        commands: [
          'ntp server 10.2.99.20',
          'service timestamps log datetime msec localtime show-timezone',
        ],
      },
    ],
    verificationCommands: [
      'show ntp associations',
      'show clock detail',
      'show logging | include timestamps',
    ],
    troubleshootingTwist:
      'Without `ntp server 10.2.99.20` and `show-timezone`, R1-CAMPUS logs events in raw uptime (`*Mar 1 00:14:22`) while R2-WAN uses local DST—making root-cause sequencing of link-flap Syslog traps across NMS-LOG1 impossible during outages.',
  },
  {
    id: 'int-ccna-4-3x2-4-qos-wlan-trust',
    requiredMasteredTopicId: 'ccna-cisco-wireless-wlc',
    requiredTopicTitle: 'Cisco Wireless Architectures, AP Modes, CAPWAP & WLC Management',
    requiredBlueprintCode: '2.4',
    applicableToTopicIds: ['ccna-snmp-syslog-qos-mgmt'],
    title: 'Wireless WMM Platinum Voice QoS Mapped to CAPWAP DSCP EF',
    summary:
      'Connects a Catalyst 9120 AP (`AP-VOICE1`) to ASW1-ACC so Wi-Fi voice frames tagged WMM AC_VO (UP 6) are copied to the outer CAPWAP DSCP `EF` (46) header and honored by R2-WAN’s 20% strict-priority LLQ queue.',
    topologyImpact:
      'Adds `AP-VOICE1` (`10.1.98.21/24`) linked to ASW1-ACC feeding trusted DSCP EF packets toward R1-CAMPUS and R2-WAN.',
    addedDevices: [
      {
        id: 'AP-VOICE1',
        hostname: 'AP-VOICE1',
        role: 'Voice-Enabled Lightweight AP',
        deviceType: 'host',
        platform: 'Catalyst 9120 AP',
        placementSide: 'top',
        baseConfig: [
          'hostname AP-VOICE1',
          '! WLAN Profile QoS: Platinum (Voice UP 6 -> DSCP EF 46)',
        ],
        protocols: ['QoS', 'CAPWAP'],
        badge: { label: 'WMM Platinum (EF)', color: 'emerald' },
        stepCommands: [
          '! Copies inner 802.11e UP 6 to outer CAPWAP DSCP EF header',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-4-3-apvoice1-asw1',
        source: 'asw1',
        target: 'AP-VOICE1',
        targetIntf: 'Gi0',
        subnet: '10.1.98.0/24',
        sourceIp: '10.1.98.1',
        targetIp: '10.1.98.21',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'Trust DSCP EF', color: 'emerald', highlight: true },
        anchorIntfCommands: ['qos trust dscp'],
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'class-map match-any VOICE-CAPWAP',
          ' match dscp ef',
          'policy-map MARK-OUT',
          ' class VOICE-CAPWAP',
          '  set dscp ef',
        ],
      },
    ],
    verificationCommands: [
      'show policy-map interface GigabitEthernet0/1',
      'show class-map VOICE-CAPWAP',
      'show policy-map MARK-OUT',
    ],
    troubleshootingTwist:
      'Forgetting to set the WLAN QoS profile to Platinum (Voice) on the WLC leaves upstream wireless RTP packets marked `DSCP 0` (Best Effort) inside the outer CAPWAP header—starving voice packets in R2-WAN’s `class-default` queue despite LLQ being configured.',
  },
  {
    id: 'int-ccna-4-3x6-2-snmp-vs-restconf-telemetry',
    requiredMasteredTopicId: 'ccna-rest-apis-json-automation',
    requiredTopicTitle: 'REST APIs, JSON Data Encoding & Ansible/Terraform (v1.1)',
    requiredBlueprintCode: '6.2',
    applicableToTopicIds: ['ccna-snmp-syslog-qos-mgmt'],
    title: 'Dual Telemetry & Backup: SNMPv3 Polling vs. RESTCONF JSON + TFTP Archive',
    summary:
      'Adds a RESTCONF telemetry collector (`PROM-GW`) off R2-WAN and a config-backup server (`TFTP-BAK`) off ASW1-ACC to compare pull-based SNMPv3 `authPriv` MIB polling with YANG/JSON HTTPS queries and scheduled startup-config archives.',
    topologyImpact:
      'Adds `PROM-GW` (`10.2.98.30/24`) off R2-WAN and `TFTP-BAK` (`10.1.97.60/24`) off ASW1-ACC inside a `Telemetry & Archive` zone.',
    addedDevices: [
      {
        id: 'PROM-GW',
        hostname: 'PROM-GW',
        role: 'RESTCONF JSON Collector',
        deviceType: 'server',
        platform: 'Linux Python / gNMI',
        placementSide: 'top',
        baseConfig: [
          'hostnamectl set-hostname PROM-GW',
          'ip addr add 10.2.98.30/24 dev eth0',
          'ip route add default via 10.2.98.1',
        ],
        protocols: ['RESTCONF', 'JSON'],
        badge: { label: 'RESTCONF Poller', color: 'cyan' },
        stepCommands: [
          'curl -s -u nmsuser:Pass! -H "Accept: application/yang-data+json" https://10.0.12.2/restconf/data/ietf-interfaces:interfaces-state',
        ],
      },
      {
        id: 'TFTP-BAK',
        hostname: 'TFTP-BAK',
        role: 'Config Archive Server',
        deviceType: 'server',
        platform: 'Linux tftpd / SCP Host',
        placementSide: 'bottom',
        baseConfig: [
          'hostnamectl set-hostname TFTP-BAK',
          'ip addr add 10.1.97.60/24 dev eth0',
          'ip route add default via 10.1.97.1',
        ],
        protocols: ['TFTP', 'SCP'],
        badge: { label: 'Archive .97.60', color: 'blue' },
        stepCommands: [
          '! Receives IOS-XE startup-config backups on write memory',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-4-3-promgw-r2',
        source: 'r2',
        target: 'PROM-GW',
        targetIntf: 'eth0',
        subnet: '10.2.98.0/24',
        sourceIp: '10.2.98.1',
        targetIp: '10.2.98.30',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'RESTCONF HTTPS/443', color: 'cyan', highlight: true },
      },
      {
        id: 'l-int-ccna-4-3-tftpbak-asw1',
        source: 'asw1',
        target: 'TFTP-BAK',
        targetIntf: 'eth0',
        subnet: '10.1.97.0/24',
        sourceIp: '10.1.97.1',
        targetIp: '10.1.97.60',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'Archive TFTP/SCP', color: 'blue' },
      },
    ],
    configSnippets: [
      {
        device: 'r2',
        commands: [
          'ip http secure-server',
          'restconf',
          'archive',
          ' path tftp://10.1.97.60/$h-cfg',
          ' write-memory',
        ],
      },
    ],
    verificationCommands: [
      'show platform software yang-management process',
      'show archive',
      'show snmp user',
    ],
    troubleshootingTwist:
      'RESTCONF HTTPS requests to R2-WAN return HTTP 404 or 503 if `ip http secure-server` is enabled without `restconf` or `aaa authorization exec default local`—while `archive` TFTP backups silently fail over unencrypted UDP/69 if any WAN ACL omits return UDP ephemeral ports.',
  },

  // =========================================================================
  // 5.1 ccna-security-threats-aaa-vpn
  // Base devices: hq1 (R1-HQ), wan1 (ISP-WAN), ise1 (ISE-AAA), br1 (R2-BR), br2 (R3-BR)
  // =========================================================================
  {
    id: 'int-ccna-5-1x4-3-aaa-ssh-syslog-audit',
    requiredMasteredTopicId: 'ccna-snmp-syslog-qos-mgmt',
    requiredTopicTitle: 'SNMP, Syslog, QoS PHB, SSHv2 & TFTP/FTP',
    requiredBlueprintCode: '4.3',
    applicableToTopicIds: ['ccna-security-threats-aaa-vpn'],
    title: 'TACACS+ Command Accounting Paired With SSHv2 & Syslog Auth Alerts',
    summary:
      'Combines ISE-AAA TACACS+ authentication/authorization on R1-HQ with per-command accounting, strict SSHv2 transport on VTY lines, and `login on-failure log` Syslog auditing to catch brute-force attempts during quiet-mode lockouts.',
    topologyImpact:
      'Upgrades the `R1-HQ ↔ ISE-AAA` plane to full AAA command accounting and SSHv2 audit logging with no extra nodes.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'hq1',
        target: 'ise1',
        protocolBadge: 'TACACS+ Acct + Auth',
        color: 'violet',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      { device: 'hq1', label: 'SSHv2 + AAA Audit', color: 'rose' },
      { device: 'ise1', label: 'Cmd Acct Level 15', color: 'violet' },
    ],
    configSnippets: [
      {
        device: 'hq1',
        commands: [
          'aaa accounting commands 15 default start-stop group tacacs+',
          'ip ssh version 2',
          'login on-failure log',
          'login on-success log',
          'logging host 10.10.99.10',
          'line vty 0 4',
          ' transport input ssh',
        ],
      },
    ],
    verificationCommands: [
      'show ip ssh',
      'show aaa sessions',
      'show login failures',
    ],
    troubleshootingTwist:
      'Using RADIUS (UDP 1812/1813) instead of TACACS+ (TCP 49) on `R1-HQ` breaks per-command privilege-15 authorization and accounting—because RADIUS combines authentication and authorization into a single reply and does not encrypt the entire packet body (only the password field).',
  },
  {
    id: 'int-ccna-5-1x4-1-ipsec-nat-t-udp4500',
    requiredMasteredTopicId: 'ccna-nat-pat',
    requiredTopicTitle: 'Inside Source NAT & PAT (Static, Dynamic Pool & Overload)',
    requiredBlueprintCode: '4.1',
    applicableToTopicIds: ['ccna-security-threats-aaa-vpn'],
    title: 'IPsec NAT-Traversal (UDP/4500) Behind Branch PAT Gateway',
    summary:
      'Inserts a PAT edge gateway (`NAT-EDGE`) on R2-BR showing why raw IPsec ESP (IP protocol 50) has no Layer 4 port numbers for PAT overload—forcing IKEv2 NAT-T to encapsulate ESP inside UDP port `4500`.',
    topologyImpact:
      'Adds `NAT-EDGE` (`10.20.99.0/24`) off R2-BR illustrating IKEv2 UDP 500→4500 NAT-T encapsulation.',
    addedDevices: [
      {
        id: 'NAT-EDGE',
        hostname: 'NAT-EDGE',
        role: 'Branch PAT Gateway',
        deviceType: 'router',
        platform: 'ISR 4321',
        placementSide: 'right',
        baseConfig: [
          'hostname NAT-EDGE',
          '! Performs PAT Overload (UDP 500/4500) for branch client VPN',
        ],
        protocols: ['NAT', 'IPsec'],
        badge: { label: 'NAT-T UDP/4500', color: 'amber' },
        stepCommands: [
          'ip nat inside source list 10 interface GigabitEthernet0/1 overload',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-5-1-natedge-br1',
        source: 'br1',
        target: 'NAT-EDGE',
        targetIntf: 'Gi0/0',
        subnet: '10.20.99.0/24',
        sourceIp: '10.20.99.1',
        targetIp: '10.20.99.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'PAT UDP 500/4500', color: 'amber', highlight: true },
      },
    ],
    addedTunnels: [
      {
        id: 'tun-int-ccna-5-1-natt',
        source: 'hq1',
        target: 'NAT-EDGE',
        label: 'UDP 4500 ⊃ ESP',
        sublabel: 'IKEv2 NAT-T',
        color: 'amber',
        style: 'dashed',
        bidirectional: true,
        encapsulationStack: [
          { name: 'UDP 4500', detail: 'NAT-T Outer Header', color: 'amber' },
          { name: 'IPsec ESP', detail: 'AES-GCM-256', color: 'violet' },
        ],
      },
    ],
    configSnippets: [
      {
        device: 'hq1',
        commands: [
          'crypto ikev2 nat keepalive 20',
          '! Automatically shifts IKE/ESP from UDP 500 + Proto 50 -> UDP 4500',
        ],
      },
    ],
    verificationCommands: [
      'show crypto ikev2 sa detailed | include NAT|Port',
      'show crypto ipsec sa | include encaps|port',
    ],
    troubleshootingTwist:
      'Firewall rules that permit only UDP 500 and IP protocol 50 (ESP) silently blackhole IPsec data-plane traffic behind `NAT-EDGE`—because once NAT-T detects address translation during IKEv2 negotiation, both peers float all ESP packets onto UDP port `4500`.',
  },
  {
    id: 'int-ccna-5-1x3-2-gre-ipsec-ospf-mtu',
    requiredMasteredTopicId: 'ccna-ospfv2-single-area',
    requiredTopicTitle: 'Single-Area OSPFv2 Implementation & Troubleshooting',
    requiredBlueprintCode: '3.2',
    applicableToTopicIds: ['ccna-security-threats-aaa-vpn'],
    title: 'OSPFv2 Area 0 Over GRE/IPsec Tunnel10 With MTU/MSS Tuning',
    summary:
      'Attaches protected branch LAN segments (`HQ-LAN` and `BR2-LAN`) behind R1-HQ and R3-BR exchanging dynamic routes via OSPFv2 over encrypted `Tunnel10`, fixing `EXSTART` adjacency stalls with `ip mtu 1400` and `ip tcp adjust-mss 1360`.',
    topologyImpact:
      'Adds `HQ-LAN` (`10.10.10.0/24`) off R1-HQ and `BR2-LAN` (`10.30.30.0/24`) off R3-BR routed across encrypted `Tunnel10`.',
    addedDevices: [
      {
        id: 'HQ-LAN',
        hostname: 'HQ-LAN',
        role: 'HQ Protected LAN Host',
        deviceType: 'host',
        platform: 'Ubuntu Linux 24.04',
        placementSide: 'top',
        baseConfig: [
          'hostnamectl set-hostname HQ-LAN',
          'ip addr add 10.10.10.25/24 dev eth0',
          'ip route add default via 10.10.10.1',
        ],
        protocols: ['OSPF'],
        badge: { label: 'HQ 10.10.10.25', color: 'cyan' },
        stepCommands: [
          '! Reaches BR2-LAN via OSPFv2 over encrypted Tunnel10',
        ],
      },
      {
        id: 'BR2-LAN',
        hostname: 'BR2-LAN',
        role: 'Branch 2 Protected Host',
        deviceType: 'host',
        platform: 'Ubuntu Linux 24.04',
        placementSide: 'bottom',
        baseConfig: [
          'hostnamectl set-hostname BR2-LAN',
          'ip addr add 10.30.30.25/24 dev eth0',
          'ip route add default via 10.30.30.1',
        ],
        protocols: ['OSPF'],
        badge: { label: 'BR2 10.30.30.25', color: 'cyan' },
        stepCommands: [
          '! Advertised into Area 0 by R3-BR across IPsec Tunnel10',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-5-1-hqlan-hq1',
        source: 'hq1',
        target: 'HQ-LAN',
        targetIntf: 'eth0',
        subnet: '10.10.10.0/24',
        sourceIp: '10.10.10.1',
        targetIp: '10.10.10.25',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'HQ Passive LAN', color: 'cyan' },
        anchorIntfCommands: ['ip ospf 1 area 0'],
      },
      {
        id: 'l-int-ccna-5-1-br2lan-br2',
        source: 'br2',
        target: 'BR2-LAN',
        targetIntf: 'eth0',
        subnet: '10.30.30.0/24',
        sourceIp: '10.30.30.1',
        targetIp: '10.30.30.25',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'BR2 Passive LAN', color: 'cyan' },
        anchorIntfCommands: ['ip ospf 1 area 0'],
      },
    ],
    configSnippets: [
      {
        device: 'hq1',
        commands: [
          'interface Tunnel10',
          ' ip mtu 1400',
          ' ip tcp adjust-mss 1360',
          ' ip ospf 1 area 0',
          ' ip ospf network point-to-point',
          'router ospf 1',
          ' passive-interface default',
          ' no passive-interface Tunnel10',
        ],
      },
      {
        device: 'br2',
        commands: [
          'interface Tunnel10',
          ' ip mtu 1400',
          ' ip tcp adjust-mss 1360',
          ' ip ospf 1 area 0',
          ' ip ospf network point-to-point',
          'router ospf 1',
          ' passive-interface default',
          ' no passive-interface Tunnel10',
        ],
      },
    ],
    verificationCommands: [
      'show ip ospf neighbor',
      'show interface Tunnel10 | include MTU',
      'show ip route ospf',
    ],
    troubleshootingTwist:
      'OSPFv2 neighbors over `Tunnel10` hang indefinitely in `EXSTART/EXCHANGE` (or large TLS payloads stall after ping succeeds) if GRE + IPsec ESP overhead shrinks effective MTU below 1500 bytes and `ip mtu 1400` / `ip tcp adjust-mss 1360` are omitted on either endpoint.',
  },

  // =========================================================================
  // 5.2 ccna-ipv4-acls
  // Base devices: asw1 (ASW1-ACC), r1 (R1-STAFF), r2 (R2-GUEST), r3 (R3-DC), srv1 (FIN-SRV1)
  // =========================================================================
  {
    id: 'int-ccna-5-2x3-2-acl-ospf-multicast',
    requiredMasteredTopicId: 'ccna-ospfv2-single-area',
    requiredTopicTitle: 'Single-Area OSPFv2 Implementation & Troubleshooting',
    requiredBlueprintCode: '3.2',
    applicableToTopicIds: ['ccna-ipv4-acls'],
    title: 'Extended Transit ACL Dropping OSPFv2 Multicast Hellos (Proto 89)',
    summary:
      'Illustrates how applying a strict RFC-1918 deny ACL onto a routed OSPFv2 core link (`R1-STAFF ↔ R3-DC`) drops multicast `224.0.0.5` Hellos (IP protocol 89) via the implicit `deny ip any any` until explicitly permitted.',
    topologyImpact:
      'Adds an `OSPF Proto 89 Permit` overlay between R1-STAFF and R3-DC with no additional devices.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r1',
        target: 'r3',
        protocolBadge: 'Permit OSPF (89)',
        color: 'emerald',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      { device: 'r3', label: 'ACL Allow 224.0.0.5', color: 'emerald' },
    ],
    configSnippets: [
      {
        device: 'r3',
        commands: [
          'ip access-list extended DC-CORE-IN',
          ' 10 permit ospf any host 224.0.0.5',
          ' 20 permit ospf any host 224.0.0.6',
          ' 30 permit tcp 10.10.10.0 0.0.0.255 host 10.50.50.10 eq 443',
          ' 40 deny ip any 10.50.50.0 0.0.0.255 log',
          'interface GigabitEthernet0/0',
          ' ip access-group DC-CORE-IN in',
        ],
      },
    ],
    verificationCommands: [
      'show ip ospf neighbor',
      'show access-lists DC-CORE-IN',
    ],
    troubleshootingTwist:
      'Removing `permit ospf any host 224.0.0.5` keeps static pings working for 40 seconds until the OSPF Dead timer expires, abruptly tearing down the adjacency and dropping all dynamic routes without logging any obvious interface link-down event.',
  },
  {
    id: 'int-ccna-5-2x4-3-acl-log-syslog-snmp',
    requiredMasteredTopicId: 'ccna-snmp-syslog-qos-mgmt',
    requiredTopicTitle: 'SNMP, Syslog, QoS PHB, SSHv2 & TFTP/FTP',
    requiredBlueprintCode: '4.3',
    applicableToTopicIds: ['ccna-ipv4-acls'],
    title: 'ACL Hit Logging to Syslog Collector & SNMPv3 Access-List Restriction',
    summary:
      'Attaches a central SIEM/Syslog collector (`SIEM-LOG`) in the protected Data Center behind R3-DC to capture `GUEST-IN` and `STAFF-IN` deny-log events via UDP/514 while locking SNMPv3 queries with Standard ACL `MGMT-VTY`.',
    topologyImpact:
      'Adds `SIEM-LOG` (`10.50.60.99/24`) connected to R3-DC receiving ACL deny Syslog streams and authorized SNMPv3 polls.',
    addedDevices: [
      {
        id: 'SIEM-LOG',
        hostname: 'SIEM-LOG',
        role: 'Syslog & SNMPv3 SIEM',
        deviceType: 'server',
        platform: 'Linux rsyslog / SIEM',
        placementSide: 'right',
        baseConfig: [
          'hostnamectl set-hostname SIEM-LOG',
          'ip addr add 10.50.60.99/24 dev eth0',
          'ip route add default via 10.50.60.1',
        ],
        protocols: ['Syslog', 'SNMPv3'],
        badge: { label: 'SIEM 10.50.60.99', color: 'amber' },
        stepCommands: [
          '! Receives %SEC-6-IPACCESSLOGP hits from R1-STAFF & R2-GUEST',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-5-2-siem-r3',
        source: 'r3',
        target: 'SIEM-LOG',
        targetIntf: 'eth0',
        subnet: '10.50.60.0/24',
        sourceIp: '10.50.60.1',
        targetIp: '10.50.60.99',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'ACL Log -> UDP/514', color: 'amber', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'r3',
        commands: [
          'ip access-list standard SNMP-ALLOW',
          ' 10 permit host 10.50.60.99',
          ' 20 deny any log',
          'snmp-server group OPS v3 priv access SNMP-ALLOW',
          'logging trap informational',
          'logging host 10.50.60.99',
        ],
      },
      {
        device: 'r2',
        commands: [
          'logging host 10.50.60.99',
          'ip route 10.50.60.0 255.255.255.0 10.0.23.2',
        ],
      },
    ],
    verificationCommands: [
      'show logging | include SEC-6-IPACCESSLOG',
      'show snmp group',
      'show access-lists SNMP-ALLOW',
    ],
    troubleshootingTwist:
      'Attaching `log` to an ACE forces punting matched packets from CEF hardware forwarding to the router CPU—so a DDoS flood matching `deny ip any any log` on R2-GUEST can spike CPU utilization unless `log` is rate-limited (`ip access-list logging interval`) or omitted on high-rate drops.',
  },

  // =========================================================================
  // 5.3 ccna-layer2-wireless-security
  // Base devices: r1 (R1-GW), wlc1 (WLC-9800), asw1 (ASW1-ACC), pc1 (CORP-PC), ap1 (AP-9120)
  // =========================================================================
  {
    id: 'int-ccna-5-3x2-1-dai-vlan-trunk-trust',
    requiredMasteredTopicId: 'ccna-vlans-trunking',
    requiredTopicTitle: 'VLANs, 802.1Q Trunking, DTP/VTP & Inter-VLAN Routing',
    requiredBlueprintCode: '2.1',
    applicableToTopicIds: ['ccna-layer2-wireless-security'],
    title: 'Hardened 802.1Q Trunking (No-DTP, Native VLAN 999) & Per-VLAN DAI',
    summary:
      'Pairs L2 security on ASW1-ACC with 802.1Q trunk hardening toward R1-GW: disables Dynamic Trunking Protocol (`nonegotiate`), isolates the native VLAN to unused VLAN `999`, prunes allowed VLANs to `10,99`, and ensures DHCP Snooping/DAI cover every active VLAN.',
    topologyImpact:
      'Hardens the `R1-GW ↔ ASW1-ACC` uplink trunk with DTP disabled and native VLAN 999 isolation.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r1',
        target: 'asw1',
        protocolBadge: '802.1Q No-DTP · NV999',
        color: 'cyan',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      { device: 'asw1', label: 'Native 999 Pruned', color: 'cyan' },
    ],
    configSnippets: [
      {
        device: 'asw1',
        commands: [
          'vlan 999',
          ' name NATIVE_UNUSED',
          'interface GigabitEthernet1/0/1',
          ' switchport mode trunk',
          ' switchport trunk native vlan 999',
          ' switchport trunk allowed vlan 10,99',
          ' switchport nonegotiate',
          'ip dhcp snooping vlan 10,99',
          'ip arp inspection vlan 10,99',
        ],
      },
    ],
    verificationCommands: [
      'show interfaces trunk',
      'show interfaces GigabitEthernet1/0/1 switchport | include Negotiation|Native',
      'show ip dhcp snooping',
    ],
    troubleshootingTwist:
      'Adding a new VLAN on the trunk without also adding it to `ip dhcp snooping vlan` and `ip arp inspection vlan` leaves it unprotected—whereas leaving native VLAN 1 active on unused access ports exposes the switch to double-tagged VLAN hopping attacks.',
  },
  {
    id: 'int-ccna-5-3x5-1-dot1x-ise-radius',
    requiredMasteredTopicId: 'ccna-security-threats-aaa-vpn',
    requiredTopicTitle: 'Security Concepts, Hardening, MFA, AAA & IPsec VPNs',
    requiredBlueprintCode: '5.1',
    applicableToTopicIds: ['ccna-layer2-wireless-security'],
    title: 'Centralized WPA3-Enterprise & 802.1X via RADIUS/ISE',
    summary:
      'Connects a Cisco ISE RADIUS server (`ISE-RAD1`) to WLC-9800 so both wireless WPA3-Enterprise (`CORP-SECURE`) clients and wired 802.1X endpoints (`CORP-PC`) authenticate with unique per-user EAP credentials over UDP 1812/1813 instead of a shared PSK.',
    topologyImpact:
      'Adds `ISE-RAD1` (`10.10.98.50/24`) linked to WLC-9800 running 802.1X RADIUS AAA.',
    addedDevices: [
      {
        id: 'ISE-RAD1',
        hostname: 'ISE-RAD1',
        role: '802.1X RADIUS Server',
        deviceType: 'server',
        platform: 'Cisco ISE 3.3',
        placementSide: 'top',
        baseConfig: [
          'hostname ISE-RAD1',
          'ip addr 10.10.98.50 255.255.255.0',
          '! RADIUS Auth UDP 1812, Acct UDP 1813',
        ],
        protocols: ['AAA', 'RADIUS'],
        badge: { label: 'RADIUS UDP/1812', color: 'violet' },
        stepCommands: [
          '! Issues per-user PMK/VLAN assignment for WPA3-Enterprise',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-5-3-iserad1-wlc1',
        source: 'wlc1',
        target: 'ISE-RAD1',
        targetIntf: 'eth0',
        subnet: '10.10.98.0/24',
        sourceIp: '10.10.98.10',
        targetIp: '10.10.98.50',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'RADIUS 1812/1813', color: 'violet', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'wlc1',
        commands: [
          'radius server ISE-RAD1',
          ' address ipv4 10.10.98.50 auth-port 1812 acct-port 1813',
          ' key RadS3cr3t!',
          'aaa group server radius DOT1X-GRP',
          ' server name ISE-RAD1',
          'aaa authentication dot1x DOT1X-LIST group DOT1X-GRP',
        ],
      },
    ],
    verificationCommands: [
      'show aaa servers',
      'show wlan name CORP-SECURE',
      'show wireless client summary',
    ],
    troubleshootingTwist:
      'If WLC-9800 fails to reach `ISE-RAD1` (or uses the wrong shared secret), WPA3-Enterprise 802.1X EAP exchanges time out completely and **no** client can associate—unlike WPA2/3-Personal PSK which relies on no external AAA server.',
  },

  // =========================================================================
  // 6.1 ccna-sdn-controller-architectures
  // Base devices: cat1 (CAT-CTRL), r1 (R1-BORDER), ise1 (ISE-POL), edg1 (EDG1-ACC), edg2 (EDG2-ACC)
  // =========================================================================
  {
    id: 'int-ccna-6-1x1-5-sdn-wlan-assurance',
    requiredMasteredTopicId: 'ccna-wireless-fundamentals',
    requiredTopicTitle: 'Wireless RF Principles, Channels, SSID & Wi-Fi Standards',
    requiredBlueprintCode: '1.5',
    applicableToTopicIds: ['ccna-sdn-controller-architectures'],
    title: 'Catalyst Center AI Ops Replacing Static RF Channel Tuning',
    summary:
      'Contrasts manual autonomous AP channel/power tuning against Catalyst Center AI Ops Assurance, which collects continuous telemetry on 2.4/5/6 GHz Wi-Fi 6E channel width, SNR, interference, and roaming times across the fabric edge.',
    topologyImpact:
      'Highlights AI Ops RF telemetry collection on `CAT-CTRL` and fabric edges with no extra physical nodes.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'cat1',
        target: 'r1',
        protocolBadge: 'AI Ops RF Telemetry',
        color: 'cyan',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      { device: 'cat1', label: 'AI RRM + Assurance', color: 'cyan' },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          '! Streaming telemetry pushed toward Catalyst Center Assurance:',
          'telemetry ietf subscription 101',
          ' encoding encode-kvgpb',
          ' stream yang-push',
          ' receiver ip address 10.99.0.10 25103 protocol grpc-tcp',
        ],
      },
    ],
    verificationCommands: [
      'show telemetry ietf subscription 101 summary',
      'show netconf-yang sessions',
    ],
    troubleshootingTwist:
      'Deploying 80 MHz channels in a high-density 5 GHz campus causes severe co-channel interference even when Catalyst Center Assurance is green on CPU/memory—AI Ops surfaces the RF retry spike and recommends narrowing back to non-overlapping 20/40 MHz channels.',
  },
  {
    id: 'int-ccna-6-1x4-3-sdn-telemetry-ntp',
    requiredMasteredTopicId: 'ccna-snmp-syslog-qos-mgmt',
    requiredTopicTitle: 'SNMP, Syslog, QoS PHB, SSHv2 & TFTP/FTP',
    requiredBlueprintCode: '4.3',
    applicableToTopicIds: ['ccna-sdn-controller-architectures'],
    title: 'SDN Assurance Baselines Built on SNMPv3, Syslog & NTP',
    summary:
      'Attaches a central Syslog/NTP anchor (`SYSLOG-AI`) off R1-BORDER because Cisco Catalyst Center requires synchronized NTP clocks, SNMPv3 reachability, and Syslog trap feeds across every managed switch before generating AI Ops anomaly timelines.',
    topologyImpact:
      'Adds `SYSLOG-AI` (`10.99.1.50/24`) connected to R1-BORDER supplying Syslog/NTP/SNMPv3 baseline inputs.',
    addedDevices: [
      {
        id: 'SYSLOG-AI',
        hostname: 'SYSLOG-AI',
        role: 'Assurance Syslog & NTP',
        deviceType: 'server',
        platform: 'Linux rsyslog + chrony',
        placementSide: 'bottom',
        baseConfig: [
          'hostnamectl set-hostname SYSLOG-AI',
          'ip addr add 10.99.1.50/24 dev eth0',
          'ip route add default via 10.99.1.1',
        ],
        protocols: ['Syslog', 'NTP', 'SNMPv3'],
        badge: { label: 'NTP + Log 10.99.1.50', color: 'amber' },
        stepCommands: [
          '! Feeds clock-aligned Syslog events into Catalyst Center Assurance',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-6-1-syslogai-r1',
        source: 'r1',
        target: 'SYSLOG-AI',
        targetIntf: 'eth0',
        subnet: '10.99.1.0/24',
        sourceIp: '10.99.1.1',
        targetIp: '10.99.1.50',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'SNMPv3/Syslog/NTP', color: 'amber', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'ntp server 10.99.1.50',
          'logging host 10.99.1.50',
          'snmp-server user catops CAT v3 auth sha C4tAuth! priv aes 128 C4tPriv!',
          'snmp-server host 10.99.0.10 version 3 priv catops',
        ],
      },
    ],
    verificationCommands: [
      'show ntp status',
      'show snmp user',
      'show logging | include 10.99.1.50',
    ],
    troubleshootingTwist:
      'Catalyst Center discovers R1-BORDER as “Managed” via SSH/NETCONF yet displays blank Assurance health timelines whenever SNMPv3 `authPriv` credentials mismatch or UDP 162/514 traps are dropped on the management segment.',
  },
  {
    id: 'int-ccna-6-1x1-3-sdn-underlay-vlsm',
    requiredMasteredTopicId: 'ccna-ipv4-subnetting-vlsm',
    requiredTopicTitle: 'IPv4 Addressing, Subnetting, VLSM, Private IPs & Client OS Verification',
    requiredBlueprintCode: '1.3',
    applicableToTopicIds: ['ccna-sdn-controller-architectures'],
    title: 'Non-Overlapping VLSM Underlay Pools for SD-Access Fabric Scaling',
    summary:
      'Adds a redundant fabric border node (`BORDER-BK`) consuming a dedicated `/30` transit link (`10.14.0.0/30`) and `/32` Loopback0 RLOC (`10.0.0.4/32`), illustrating how Catalyst Center LAN Automation requires strictly non-overlapping VLSM pools.',
    topologyImpact:
      'Adds `BORDER-BK` (`10.14.0.0/30`, Lo0 `10.0.0.4/32`) connected to R1-BORDER inside the `IS-IS Underlay` domain.',
    addedDevices: [
      {
        id: 'BORDER-BK',
        hostname: 'BORDER-BK',
        role: 'Secondary Fabric Border',
        deviceType: 'l3-switch',
        platform: 'Catalyst 9500',
        loopbackIp: '10.0.0.4/32',
        placementSide: 'right',
        baseConfig: [
          'hostname BORDER-BK',
          'ip routing',
          'interface Loopback0',
          ' ip address 10.0.0.4 255.255.255.255',
        ],
        protocols: ['IS-IS', 'LISP'],
        badge: { label: 'RLOC 10.0.0.4/32', color: 'emerald' },
        stepCommands: [
          'router isis',
          ' net 49.0001.0100.0000.0004.00',
          'interface Loopback0',
          ' ip router isis',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-6-1-borderbk-r1',
        source: 'r1',
        target: 'BORDER-BK',
        targetIntf: 'Gi1/0/1',
        subnet: '10.14.0.0/30',
        sourceIp: '10.14.0.1',
        targetIp: '10.14.0.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'VLSM /30 Underlay', color: 'emerald', highlight: true },
        anchorIntfCommands: ['ip router isis'],
        newDeviceIntfCommands: ['ip router isis'],
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          '! Dedicated LAN Automation IP Pool: 10.14.0.0/24 carved into /30s & /32s',
          'router isis',
          ' passive-interface Loopback0',
        ],
      },
    ],
    verificationCommands: [
      'show isis neighbors',
      'show ip interface brief | include Loopback|10.14',
      'ping 10.0.0.4 source Loopback0',
    ],
    troubleshootingTwist:
      'Overlapping a Catalyst Center LAN Automation IP pool with an existing `/24` campus subnet causes immediate VTEP/RLOC duplication errors—because SD-Access requires unique `/32` Loopback0 reachability between every Border and Fabric Edge node.',
  },

  // =========================================================================
  // 6.2 ccna-rest-apis-json-automation
  // Base devices: ctrl1 (CTRL-HOST), cat1 (CAT-API), r1 (R1-XE), r2 (R2-XE), dsw1 (DSW1-XE)
  // =========================================================================
  {
    id: 'int-ccna-6-2x5-1-api-token-rbac-sec',
    requiredMasteredTopicId: 'ccna-security-threats-aaa-vpn',
    requiredTopicTitle: 'Security Concepts, Hardening, MFA, AAA & IPsec VPNs',
    requiredBlueprintCode: '5.1',
    applicableToTopicIds: ['ccna-rest-apis-json-automation'],
    title: 'Hardening RESTCONF & Catalyst Center APIs (RBAC, TLS Certs, AAA)',
    summary:
      'Eliminates insecure `-k` / `verify=False` shortcuts and hardcoded admin secrets on CTRL-HOST by enforcing CA-verified TLS 1.3 certificates, AAA exec authorization, least-privilege RBAC API accounts, and automatic `X-Auth-Token` rotation.',
    topologyImpact:
      'Hardens the `CTRL-HOST ↔ CAT-API ↔ R1-XE` HTTPS control plane with no additional topology nodes.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'ctrl1',
        target: 'cat1',
        protocolBadge: 'TLS 1.3 + RBAC Token',
        color: 'rose',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      { device: 'ctrl1', label: 'No -k · Env Secrets', color: 'rose' },
      { device: 'r1', label: 'AAA + Priv-15 RBAC', color: 'violet' },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'aaa new-model',
          'aaa authentication login default local',
          'aaa authorization exec default local',
          'ip http secure-server',
          'no ip http server',
        ],
      },
      {
        device: 'ctrl1',
        commands: [
          'curl --cacert /etc/ssl/corp-ca.pem -H "X-Auth-Token: $CAT_TOKEN" \\',
          ' https://10.99.10.10/dna/intent/api/v1/network-device',
        ],
      },
    ],
    verificationCommands: [
      'show ip http server status',
      'show aaa method-lists all',
    ],
    troubleshootingTwist:
      'Enabling `restconf` on R1-XE while omitting `aaa authorization exec default local` causes RESTCONF calls to fail with HTTP `401 Unauthorized` even when the username and password are correct—and disabling TLS certificate checks (`-k`) leaves bearer tokens exposed to MiTM interception.',
  },
  {
    id: 'int-ccna-6-2x1-2-ansible-vlan-intfs',
    requiredMasteredTopicId: 'ccna-cabling-interfaces-switching',
    requiredTopicTitle: 'Physical Media, Cabling, PoE, Interface Diagnostics & Ethernet Switching',
    requiredBlueprintCode: '1.2',
    applicableToTopicIds: ['ccna-rest-apis-json-automation'],
    title: 'GitOps Drift Audits for Interface Descriptions, Speed/Duplex & Errors',
    summary:
      'Attaches a GitOps CI/CD repository server (`GIT-CI`) to CTRL-HOST so Ansible playbooks continuously audit IOS-XE physical interface baselines (duplex, speed, CRC/input errors, descriptions) in JSON via RESTCONF/NETCONF and alert on drift.',
    topologyImpact:
      'Adds `GIT-CI` (`10.99.11.60/24`) linked to CTRL-HOST running declarative interface-baseline checks across the IOS-XE chain.',
    addedDevices: [
      {
        id: 'GIT-CI',
        hostname: 'GIT-CI',
        role: 'GitOps Repo & CI Runner',
        deviceType: 'server',
        platform: 'GitLab CE Runner',
        placementSide: 'top',
        baseConfig: [
          'hostnamectl set-hostname GIT-CI',
          'ip addr add 10.99.11.60/24 dev eth0',
          '! Stores desired-state JSON/YAML interface baselines',
        ],
        protocols: ['JSON', 'YAML'],
        badge: { label: 'GitOps CI .11.60', color: 'emerald' },
        stepCommands: [
          '! Triggers Ansible --check --diff on every merge request',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-6-2-gitci-ctrl1',
        source: 'ctrl1',
        target: 'GIT-CI',
        targetIntf: 'eth0',
        subnet: '10.99.11.0/24',
        sourceIp: '10.99.11.50',
        targetIp: '10.99.11.60',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'GitOps YAML/JSON', color: 'emerald', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'ctrl1',
        commands: [
          'ansible-playbook -i inventory.ini check-intfs.yml --check --diff',
          '# Compares speed/duplex, CRC counters, and description JSON',
        ],
      },
      {
        device: 'r2',
        commands: [
          'interface GigabitEthernet2',
          ' description MANAGED-BY-ANSIBLE-UPLINK',
        ],
      },
    ],
    verificationCommands: [
      'show interfaces GigabitEthernet2 | include Description|duplex|CRC',
      'show platform software yang-management process',
    ],
    troubleshootingTwist:
      'Ansible playbooks parsing raw `show interfaces` text break when IOS-XE line formats vary between Catalyst 8000v and Catalyst 9300—whereas querying the YANG `ietf-interfaces` JSON schema over RESTCONF returns standardized counters across all platforms (and catches half-duplex late collisions immediately).',
  },
];
