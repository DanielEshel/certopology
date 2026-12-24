import type { LabIntegrationModule } from '@/types/lab';

export const CCNA_LAB_INTEGRATIONS_D1_D2: LabIntegrationModule[] = [
  // =========================================================================
  // 1.1 ccna-network-architectures
  // Base devices: sw1 (ACC-SW1), dsw1 (DIST-SW1), dsw2 (DIST-SW2), r1 (EDGE-R1), cloud1 (WAN-SRV1)
  // =========================================================================
  {
    id: 'int-ccna-1-1-x-3-3-hsrp-dual-dist',
    requiredMasteredTopicId: 'ccna-fhrp-redundancy',
    requiredTopicTitle: 'First Hop Redundancy Protocols (HSRP, VRRP & GLBP)',
    requiredBlueprintCode: '3.3',
    applicableToTopicIds: ['ccna-network-architectures'],
    title: 'HSRP Active/Standby Gateway for the Dual-Homed Access Tier',
    summary:
      'Turns the redundant distribution pair (DIST-SW1 and DIST-SW2) into a single HSRP Group 20 virtual default gateway (10.10.20.254) for ACC-SW1 VLAN 20 instead of relying on DIST-SW1 alone.',
    topologyImpact:
      'Adds HSRP v2 peering across the DIST-SW1/DIST-SW2 VLAN 20 domain (VIP 10.10.20.254, MAC 0000.0c9f.f014) and repoints ACC-SW1 default-gateway to the VIP.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'sw1',
        target: 'dsw1',
        protocolBadge: 'HSRP Active .254',
        color: 'emerald',
        highlight: true,
      },
      {
        source: 'sw1',
        target: 'dsw2',
        protocolBadge: 'HSRP Standby .254',
        color: 'blue',
      },
    ],
    addedNodeBadges: [
      { device: 'dsw1', label: 'HSRP Pri 110 Pre', color: 'emerald' },
      { device: 'dsw2', label: 'HSRP Pri 100', color: 'blue' },
      { device: 'sw1', label: 'GW 10.10.20.254', color: 'cyan' },
    ],
    configSnippets: [
      {
        device: 'dsw1',
        commands: [
          'interface Vlan20',
          ' standby version 2',
          ' standby 20 ip 10.10.20.254',
          ' standby 20 priority 110',
          ' standby 20 preempt',
        ],
      },
      {
        device: 'dsw2',
        commands: [
          'vlan 20',
          ' name USERS',
          'interface Vlan20',
          ' ip address 10.10.20.2 255.255.255.0',
          ' standby version 2',
          ' standby 20 ip 10.10.20.254',
          ' standby 20 priority 100',
          ' no shutdown',
        ],
      },
      {
        device: 'sw1',
        commands: ['ip default-gateway 10.10.20.254'],
      },
    ],
    verificationCommands: [
      'show standby brief',
      'show arp Vlan20',
      'show ip default-gateway',
    ],
    troubleshootingTwist:
      'If ACC-SW1 keeps `ip default-gateway 10.10.20.1` instead of VIP `10.10.20.254`, management traffic drops completely when DIST-SW1 fails even though `show standby brief` confirms DIST-SW2 promoted to Active cleanly.',
  },
  {
    id: 'int-ccna-1-1-x-4-3-syslog-ntp-mgmt',
    requiredMasteredTopicId: 'ccna-snmp-syslog-qos-mgmt',
    requiredTopicTitle: 'SNMP, Syslog, QoS PHB, SSHv2 & TFTP/FTP',
    requiredBlueprintCode: '4.3',
    applicableToTopicIds: ['ccna-network-architectures'],
    title: 'Centralized Syslog, SNMPv3 & Management Telemetry Across Campus Tiers',
    summary:
      'Attaches a dedicated monitoring server (NMS-SRV1) to DIST-SW1 so Access, Distribution, and WAN Edge tiers send timestamped Syslog (UDP/514) and SNMPv3 authPriv telemetry from deterministic Loopback0 sources.',
    topologyImpact:
      'Adds NMS-SRV1 (10.10.90.10/24) connected to DIST-SW1, collecting Syslog, SNMPv3 informs, and NTP-correlated interface events across all tiers.',
    addedDevices: [
      {
        id: 'nms1',
        hostname: 'NMS-SRV1',
        role: 'Syslog & SNMPv3 NMS',
        deviceType: 'server',
        platform: 'Linux NMS Collector',
        placementSide: 'left',
        baseConfig: [
          '! NMS-SRV1 Telemetry Server',
          '! Listens on UDP/514 (Syslog) & UDP/162 (SNMPv3 Traps)',
        ],
        protocols: ['Syslog', 'SNMPv3'],
        badge: { label: 'Syslog/SNMPv3', color: 'cyan' },
        stepCommands: [
          '! Verify incoming traps from 10.255.1.1, 10.255.1.2, 10.255.1.3',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-1-1-nms-dsw1',
        source: 'dsw1',
        target: 'nms1',
        targetIntf: 'eth0',
        subnet: '10.10.90.0/24',
        sourceIp: '10.10.90.1',
        targetIp: '10.10.90.10',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'Syslog / SNMPv3', color: 'cyan', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'dsw1',
        commands: [
          'service timestamps log datetime msec localtime show-timezone',
          'logging source-interface Loopback0',
          'logging host 10.10.90.10',
          'logging trap informational',
          'snmp-server group OPS v3 priv',
          'snmp-server user netops OPS v3 auth sha AuthPass123 priv aes 128 PrivPass123',
        ],
      },
      {
        device: 'r1',
        commands: [
          'logging source-interface Loopback0',
          'logging host 10.10.90.10',
          'ip route 10.10.90.0 255.255.255.0 10.10.1.1',
        ],
      },
    ],
    verificationCommands: [
      'show logging',
      'show snmp user',
      'show snmp group',
    ],
    troubleshootingTwist:
      'Omitting `logging source-interface Loopback0` causes EDGE-R1 to send Syslog from its transit /30 IP `10.10.1.2`, breaking firewall rules keyed on `10.255.1.3` and preventing correlation when primary link `Te1/1/1` flaps.',
  },
  {
    id: 'int-ccna-1-1-x-5-1-branch-aaa-vpn',
    requiredMasteredTopicId: 'ccna-security-threats-aaa-vpn',
    requiredTopicTitle: 'Security Concepts, Hardening, MFA, AAA & IPsec VPNs',
    requiredBlueprintCode: '5.1',
    applicableToTopicIds: ['ccna-network-architectures'],
    title: 'TACACS+ AAA Control Plane & Site-to-Site IPsec VPN Branch Edge',
    summary:
      'Extends the enterprise campus with an internal AAA server (ISE-AAA1) off DIST-SW2 for TACACS+ SSHv2 login/accounting and a remote branch router (BR-VPN-R1) terminating an encrypted IPsec IKEv2 tunnel on EDGE-R1.',
    topologyImpact:
      'Adds ISE-AAA1 (10.10.51.10/24) linked to DIST-SW2 and BR-VPN-R1 (198.51.100.2/30) linked to EDGE-R1, introducing AAA authentication and a site-to-site IPsec overlay.',
    addedDevices: [
      {
        id: 'ise1',
        hostname: 'ISE-AAA1',
        role: 'TACACS+ / RADIUS AAA',
        deviceType: 'server',
        platform: 'Cisco ISE Appliance',
        placementSide: 'bottom',
        baseConfig: [
          '! ISE-AAA1 TACACS+ Server (TCP/49)',
          '! Clients: 10.255.1.1, 10.255.1.2, 10.255.1.3',
        ],
        protocols: ['TACACS+', 'AAA'],
        badge: { label: 'TACACS+ TCP/49', color: 'violet' },
        stepCommands: [
          '! Authenticate netops via TACACS+ with local fallback',
        ],
      },
      {
        id: 'br1',
        hostname: 'BR-VPN-R1',
        role: 'Remote Branch VPN Peer',
        deviceType: 'router',
        platform: 'Cisco Catalyst 8000v',
        loopbackIp: '10.255.51.1/32',
        placementSide: 'right',
        extraInterfaces: [
          {
            name: 'Loopback10',
            ipAddress: '10.51.10.1/24',
            description: 'Branch Protected LAN',
          },
        ],
        baseConfig: [
          'hostname BR-VPN-R1',
          'interface Loopback0',
          ' ip address 10.255.51.1 255.255.255.255',
          'interface Loopback10',
          ' ip address 10.51.10.1 255.255.255.0',
        ],
        protocols: ['IPsec', 'IKEv2'],
        badge: { label: 'Branch VPN Peer', color: 'amber' },
        stepCommands: [
          'crypto ikev2 proposal P1',
          ' encryption aes-cbc-256',
          ' integrity sha256',
          ' group 14',
          'ip route 10.10.20.0 255.255.255.0 198.51.100.1',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-1-1-ise-dsw2',
        source: 'dsw2',
        target: 'ise1',
        targetIntf: 'eth0',
        subnet: '10.10.51.0/24',
        sourceIp: '10.10.51.1',
        targetIp: '10.10.51.10',
        linkType: 'ethernet',
      },
      {
        id: 'l-int-ccna-1-1-br-r1',
        source: 'r1',
        target: 'br1',
        targetIntf: 'Gi1',
        subnet: '198.51.100.0/30',
        sourceIp: '198.51.100.1',
        targetIp: '198.51.100.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'IPsec Underlay', color: 'amber', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'aaa new-model',
          'tacacs server ISE-MAIN',
          ' address ipv4 10.10.51.10',
          ' key TacacsKey123!',
          'aaa authentication login VTY_SSH group tacacs+ local',
          'line vty 0 4',
          ' login authentication VTY_SSH',
          ' transport input ssh',
          'ip route 10.10.51.0 255.255.255.0 10.10.2.1',
        ],
      },
      {
        device: 'dsw2',
        commands: [
          'ip route 10.51.10.0 255.255.255.0 10.10.2.2',
        ],
      },
    ],
    verificationCommands: [
      'show aaa servers',
      'show crypto ikev2 sa',
      'show crypto ipsec sa',
    ],
    troubleshootingTwist:
      'Operators assume `aaa authentication login VTY_SSH group tacacs+ local` accepts the local emergency account whenever a TACACS+ password is mistyped—in reality, IOS only falls back to `local` when ISE-AAA1 is completely unreachable (timeout), not on an explicit Reject.',
  },

  // =========================================================================
  // 1.2 ccna-cabling-interfaces-switching
  // Base devices: core1 (CORE-SW1), ap1 (AP1-POE), sw1 (ACCESS-SW1), pc1 (PC1), pc2 (PC2)
  // =========================================================================
  {
    id: 'int-ccna-1-2-x-2-2-lldp-poe-tlvs',
    requiredMasteredTopicId: 'ccna-cdp-lldp-etherchannel',
    requiredTopicTitle: 'CDP/LLDP Neighbor Discovery & L2/L3 EtherChannel',
    requiredBlueprintCode: '2.2',
    applicableToTopicIds: ['ccna-cabling-interfaces-switching'],
    title: 'LLDP-MED & CDP Power Negotiation for Class 6 PoE++ APs',
    summary:
      'Activates IEEE 802.1AB LLDP alongside CDP on CORE-SW1 and ACCESS-SW1 so AP1-POE negotiates full 802.3bt Class 6 power (51W PD / 60W PSE) rather than clamping to 15.4W 802.3af fallback.',
    topologyImpact:
      'Enables LLDP TLV power negotiation over the ACCESS-SW1↔AP1-POE link and cross-vendor fiber neighbor discovery on the 10GBASE-SR uplink to CORE-SW1.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'sw1',
        target: 'ap1',
        protocolBadge: 'LLDP-MED 60W PoE',
        color: 'amber',
        highlight: true,
      },
      {
        source: 'core1',
        target: 'sw1',
        protocolBadge: 'CDP + LLDP 10G',
        color: 'cyan',
      },
    ],
    addedNodeBadges: [
      { device: 'ap1', label: 'LLDP-MED Class 6', color: 'amber' },
      { device: 'sw1', label: 'LLDP Run + PoE', color: 'cyan' },
    ],
    configSnippets: [
      {
        device: 'sw1',
        commands: [
          'lldp run',
          'interface GigabitEthernet1/0/1',
          ' cdp enable',
          ' lldp transmit',
          ' lldp receive',
          ' power inline auto',
        ],
      },
      {
        device: 'core1',
        commands: ['lldp run'],
      },
    ],
    verificationCommands: [
      'show power inline GigabitEthernet1/0/1 detail',
      'show lldp neighbors detail',
      'show cdp neighbors GigabitEthernet1/0/1 detail',
    ],
    troubleshootingTwist:
      'Disabling both CDP and LLDP on Gi1/0/1 for "security hardening" leaves hardware classification capped below 51W on Catalyst 9136I APs, silently forcing AP1-POE into low-power mode that disables its 6 GHz radio and halves MIMO spatial streams.',
  },
  {
    id: 'int-ccna-1-2-x-5-3-portsec-edge',
    requiredMasteredTopicId: 'ccna-layer2-wireless-security',
    requiredTopicTitle: 'Layer 2 Security (Port Security, DHCP Snooping, DAI) & Wireless Security',
    requiredBlueprintCode: '5.3',
    applicableToTopicIds: ['ccna-cabling-interfaces-switching'],
    title: 'Port Security Sticky MACs & Rogue Hub Detection on Copper Access Ports',
    summary:
      'Hardens existing Cat6 copper access ports (PC1 and PC2) on ACCESS-SW1 with sticky Port Security (max 1 MAC, restrict/shutdown) and attaches a rogue test workstation (ROGUE-PC1) to verify violation handling.',
    topologyImpact:
      'Adds ROGUE-PC1 (10.10.98.2/30) on ACCESS-SW1 to simulate unauthorized MAC injection while applying `switchport port-security` on PC1 (Gi1/0/12) and PC2 (Gi1/0/13).',
    addedDevices: [
      {
        id: 'rogue1',
        hostname: 'ROGUE-PC1',
        role: 'Unauthorized Test Host',
        deviceType: 'host',
        platform: 'Linux MAC-Spoof Tester',
        placementSide: 'right',
        baseConfig: [
          '! ROGUE-PC1 Test Endpoint',
          '! Simulates excess MAC frames triggering err-disable',
        ],
        protocols: ['PortSec'],
        badge: { label: 'Excess MAC Test', color: 'rose' },
        stepCommands: [
          '! Connect behind hub or send spoofed source MAC',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-1-2-rogue-sw1',
        source: 'sw1',
        target: 'rogue1',
        targetIntf: 'eth0',
        subnet: '10.10.98.0/30',
        sourceIp: '10.10.98.1',
        targetIp: '10.10.98.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'Violation Test', color: 'rose', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'sw1',
        commands: [
          'interface range GigabitEthernet1/0/12-13',
          ' switchport mode access',
          ' switchport port-security',
          ' switchport port-security maximum 1',
          ' switchport port-security mac-address sticky',
          ' switchport port-security violation shutdown',
          'errdisable recovery cause psecure-violation',
          'errdisable recovery interval 300',
        ],
      },
    ],
    verificationCommands: [
      'show port-security interface GigabitEthernet1/0/12',
      'show port-security address',
      'show interfaces status err-disabled',
    ],
    troubleshootingTwist:
      'Enabling `switchport port-security` without first setting `switchport mode access` fails because dynamic desirable/auto ports reject Port Security; furthermore, moving PC1 from Gi1/0/12 to Gi1/0/13 trips err-disable if sticky MACs were saved to running/startup config.',
  },

  // =========================================================================
  // 1.3 ccna-ipv4-subnetting-vlsm
  // Base devices: eng1 (ENG-LAN), r1 (R1-BRANCH), sales1 (SALES-LAN), r2 (R2-WAN-CORE), hq1 (HQ-DC-SRV)
  // Step 2 adds Lo10 (192.168.50.193/27) on r1 and Lo16/17/19 (10.10.16,17,19.1/24) on r2
  // =========================================================================
  {
    id: 'int-ccna-1-3-x-3-2-ospf-vlsm-masks',
    requiredMasteredTopicId: 'ccna-ospfv2-single-area',
    requiredTopicTitle: 'Single-Area OSPFv2 Implementation & Troubleshooting',
    requiredBlueprintCode: '3.2',
    applicableToTopicIds: ['ccna-ipv4-subnetting-vlsm'],
    title: 'OSPFv2 Exact Wildcard Masks for VLSM /25, /26, /27 & /30 Boundaries',
    summary:
      'Replaces static summary routes between R1-BRANCH and R2-WAN-CORE with single-area OSPFv2 (Area 0) using exact wildcard masks (`0.0.0.127`, `0.0.0.63`, `0.0.0.31`, `0.0.0.3`) and passive LAN interfaces.',
    topologyImpact:
      'Forms an OSPFv2 Point-to-Point adjacency across the 192.168.50.240/30 WAN link while advertising VLSM branch subnets and the 10.10.16.0/22 HQ prefixes.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r1',
        target: 'r2',
        protocolBadge: 'OSPF A0 /30 P2P',
        color: 'emerald',
        highlight: true,
      },
      {
        source: 'eng1',
        target: 'r1',
        protocolBadge: 'Passive /25',
        color: 'cyan',
      },
      {
        source: 'r1',
        target: 'sales1',
        protocolBadge: 'Passive /26',
        color: 'blue',
      },
    ],
    addedNodeBadges: [
      { device: 'r1', label: 'OSPF RID .3.1', color: 'emerald' },
      { device: 'r2', label: 'OSPF RID .3.2', color: 'emerald' },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'interface GigabitEthernet3',
          ' ip ospf network point-to-point',
          'interface Loopback10',
          ' ip ospf network point-to-point',
          'router ospf 1',
          ' router-id 10.255.3.1',
          ' passive-interface default',
          ' no passive-interface GigabitEthernet3',
          ' network 192.168.50.0 0.0.0.127 area 0',
          ' network 192.168.50.128 0.0.0.63 area 0',
          ' network 192.168.50.192 0.0.0.31 area 0',
          ' network 192.168.50.240 0.0.0.3 area 0',
        ],
      },
      {
        device: 'r2',
        commands: [
          'interface GigabitEthernet1',
          ' ip ospf network point-to-point',
          'router ospf 1',
          ' router-id 10.255.3.2',
          ' passive-interface default',
          ' no passive-interface GigabitEthernet1',
          ' network 192.168.50.240 0.0.0.3 area 0',
          ' network 10.10.16.0 0.0.3.255 area 0',
        ],
      },
    ],
    verificationCommands: [
      'show ip ospf neighbor',
      'show ip ospf interface brief',
      'show ip route ospf',
    ],
    troubleshootingTwist:
      'Forgetting `ip ospf network point-to-point` on R1-BRANCH `Loopback10` (192.168.50.193/27) forces OSPF to advertise it to R2-WAN-CORE as a `/32` host route instead of `/27`, breaking subnet verification scripts expecting `192.168.50.192/27`.',
  },
  {
    id: 'int-ccna-1-3-x-4-2-dhcp-vlsm-scopes',
    requiredMasteredTopicId: 'ccna-dhcp-dns-ntp',
    requiredTopicTitle: 'DHCP (Server, Client & Relay), DNS & NTP',
    requiredBlueprintCode: '4.2',
    applicableToTopicIds: ['ccna-ipv4-subnetting-vlsm'],
    title: 'Centralized DHCP Relay Serving Non-Overlapping /25 and /26 VLSM Scopes',
    summary:
      'Attaches a centralized DHCP/DNS server (DHCP-SRV1) to R2-WAN-CORE and configures `ip helper-address` on R1-BRANCH Gi1 (/25) and Gi2 (/26) so unicast GIADDR relays select the exact matching VLSM pool.',
    topologyImpact:
      'Adds DHCP-SRV1 (10.10.25.2/30) off R2-WAN-CORE, relaying DHCPv4 Discover broadcasts from ENG-LAN (.0/25) and SALES-LAN (.128/26) across the /30 WAN link.',
    addedDevices: [
      {
        id: 'dhcp1',
        hostname: 'DHCP-SRV1',
        role: 'Central DHCP & DNS',
        deviceType: 'server',
        platform: 'Linux ISC-DHCP / Bind',
        placementSide: 'right',
        baseConfig: [
          '! DHCP-SRV1 Scopes:',
          '! ENG: 192.168.50.0/25 gw .1 (.10-.126)',
          '! SALES: 192.168.50.128/26 gw .129 (.135-.190)',
        ],
        protocols: ['DHCP', 'DNS'],
        badge: { label: 'DHCP /25 & /26', color: 'cyan' },
        stepCommands: [
          '! Relay matches GIADDR 192.168.50.1 (/25) vs .129 (/26)',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-1-3-dhcp-r2',
        source: 'r2',
        target: 'dhcp1',
        targetIntf: 'eth0',
        subnet: '10.10.25.0/30',
        sourceIp: '10.10.25.1',
        targetIp: '10.10.25.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'DHCP Relay UDP/67', color: 'cyan', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'interface GigabitEthernet1',
          ' ip helper-address 10.10.25.2',
          'interface GigabitEthernet2',
          ' ip helper-address 10.10.25.2',
          'ip route 10.10.25.0 255.255.255.252 192.168.50.242',
        ],
      },
    ],
    verificationCommands: [
      'show ip interface GigabitEthernet1 | include Helper',
      'show ip dhcp relay information trusted-sources',
      'show ip route 10.10.25.0',
    ],
    troubleshootingTwist:
      'Misconfiguring the Sales DHCP scope mask as `255.255.255.128` (/25) instead of `255.255.255.192` (/26) causes SALES-LAN (192.168.50.140) to treat Engineering (192.168.50.15) as on-link and ARP directly instead of forwarding to gateway `192.168.50.129`.',
  },
  {
    id: 'int-ccna-1-3-x-5-2-iot-dmz-acl-vlsm',
    requiredMasteredTopicId: 'ccna-ipv4-acls',
    requiredTopicTitle: 'Standard & Extended IPv4 Access Control Lists',
    requiredBlueprintCode: '5.2',
    applicableToTopicIds: ['ccna-ipv4-subnetting-vlsm'],
    title: 'Carving /28 & /30 VLSM Blocks With Wildcard Extended ACL Isolation',
    summary:
      'Allocates the remaining unused tail of 192.168.50.0/24—a /28 subnet (192.168.50.224/28) for IOT-GW1 and a /30 (192.168.50.244/30) for PARTNER-R1—then enforces exact wildcard-bit isolation with an extended ACL on R1-BRANCH.',
    topologyImpact:
      'Adds IOT-GW1 (192.168.50.226/28) and PARTNER-R1 (192.168.50.246/30) off R1-BRANCH without overlapping .0/25, .128/26, .192/27, or .240/30.',
    addedDevices: [
      {
        id: 'iot1',
        hostname: 'IOT-GW1',
        role: 'IoT Sensor Hub (/28)',
        deviceType: 'host',
        platform: 'Embedded Linux Hub',
        placementSide: 'bottom',
        baseConfig: [
          '! IOT-GW1 Subnet: 192.168.50.224/28 (14 hosts)',
          '! Usable: .225-.238 | Bcast: .239',
        ],
        protocols: ['ACL'],
        badge: { label: 'IoT .224/28', color: 'amber' },
        stepCommands: ['! Permitted only to HQ-DC-SRV 10.10.18.10'],
      },
      {
        id: 'part1',
        hostname: 'PARTNER-R1',
        role: 'Partner Edge (/30)',
        deviceType: 'router',
        platform: 'Cisco ISR 4321',
        loopbackIp: '172.30.1.1/32',
        placementSide: 'left',
        baseConfig: [
          'hostname PARTNER-R1',
          'interface Loopback0',
          ' ip address 172.30.1.1 255.255.255.255',
        ],
        protocols: ['Static', 'ACL'],
        badge: { label: 'Partner .244/30', color: 'violet' },
        stepCommands: [
          'ip route 10.10.16.0 255.255.252.0 192.168.50.245',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-1-3-iot-r1',
        source: 'r1',
        target: 'iot1',
        targetIntf: 'eth0',
        subnet: '192.168.50.224/28',
        sourceIp: '192.168.50.225',
        targetIp: '192.168.50.226',
        linkType: 'ethernet',
        anchorIntfCommands: ['ip access-group ACL_IOT_ISOLATE in'],
        overlay: { protocolBadge: 'ACL .224/28', color: 'amber', highlight: true },
      },
      {
        id: 'l-int-ccna-1-3-part-r1',
        source: 'r1',
        target: 'part1',
        targetIntf: 'Gi1',
        subnet: '192.168.50.244/30',
        sourceIp: '192.168.50.245',
        targetIp: '192.168.50.246',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'P2P .244/30', color: 'violet' },
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'ip access-list extended ACL_IOT_ISOLATE',
          ' permit ip 192.168.50.224 0.0.0.15 host 10.10.18.10',
          ' deny ip 192.168.50.224 0.0.0.15 192.168.50.0 0.0.0.127 log',
          ' deny ip 192.168.50.224 0.0.0.15 192.168.50.128 0.0.0.63 log',
          ' deny ip any any log',
        ],
      },
    ],
    verificationCommands: [
      'show access-lists ACL_IOT_ISOLATE',
      'show ip route connected',
    ],
    troubleshootingTwist:
      'Entering the subnet mask `255.255.255.240` instead of wildcard `0.0.0.15` (or miscalculating `192.168.50.224/28` vs `.240/30` block boundaries) silently matches unrelated octets and breaks IoT reporting to HQ-DC-SRV (`10.10.18.10`).',
  },

  // =========================================================================
  // 1.4 ccna-ipv6-addressing
  // Base devices: pc1 (PC1-SLAAC), sw1 (ACCESS-SW1), r1 (R1-GW), r2 (R2-PEER), srv1 (SRV1-V6)
  // =========================================================================
  {
    id: 'int-ccna-1-4-x-3-1-ipv6-static-floating',
    requiredMasteredTopicId: 'ccna-routing-table-static',
    requiredTopicTitle: 'Routing Table Lookup, Forwarding Decisions & IPv4/IPv6 Static Routing',
    requiredBlueprintCode: '3.1',
    applicableToTopicIds: ['ccna-ipv6-addressing'],
    title: 'IPv6 Fully Specified Link-Local Routes, Default ::/0 & Floating Static AD 200',
    summary:
      'Compares fully specified IPv6 static routes (`Gi2 fe80::2`) against recursive global next-hops on R1-GW and R2-PEER, adding a default `::/0` route and an AD 200 floating static backup entry.',
    topologyImpact:
      'Overlays static IPv6 RIB precedence verification across the R1-GW↔R2-PEER EUI-64 transit link toward SRV1-V6 (2001:db8:20::10/64).',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r1',
        target: 'r2',
        protocolBadge: '::/0 + AD 200 Backup',
        color: 'emerald',
        highlight: true,
      },
      {
        source: 'r2',
        target: 'srv1',
        protocolBadge: '2001:db8:20::/64',
        color: 'violet',
      },
    ],
    addedNodeBadges: [
      { device: 'r1', label: 'v6 Static + AD 200', color: 'emerald' },
      { device: 'r2', label: 'Return ::/0 & /64', color: 'violet' },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'ipv6 route 2001:db8:20::/64 GigabitEthernet2 fe80::2',
          'ipv6 route 2001:db8::2/128 GigabitEthernet2 fe80::2',
          'ipv6 route ::/0 GigabitEthernet2 fe80::2 200',
        ],
      },
      {
        device: 'r2',
        commands: [
          'ipv6 route 2001:db8:10::/64 GigabitEthernet1 fe80::1',
          'ipv6 route 2001:db8::1/128 GigabitEthernet1 fe80::1',
        ],
      },
    ],
    verificationCommands: [
      'show ipv6 route static',
      'show ipv6 cef 2001:db8:20::10',
      'traceroute ipv6 2001:db8:20::10',
    ],
    troubleshootingTwist:
      'Entering `ipv6 route 2001:db8:20::/64 fe80::2` without the outgoing interface (`GigabitEthernet2`) is rejected by IOS-XE because link-local `fe80::` prefixes are valid on every IPv6 link simultaneously and require an explicit exit interface for disambiguation.',
  },
  {
    id: 'int-ccna-1-4-x-4-2-dhcpv6-dns-ntp',
    requiredMasteredTopicId: 'ccna-dhcp-dns-ntp',
    requiredTopicTitle: 'DHCP (Server, Client & Relay), DNS & NTP',
    requiredBlueprintCode: '4.2',
    applicableToTopicIds: ['ccna-ipv6-addressing'],
    title: 'Stateless DHCPv6 (O-Flag), IPv6 DNS & NTP Services Alongside SLAAC',
    summary:
      'Attaches an IPv6 DNS/DHCPv6/NTP server (DHCPV6-DNS1) to R1-GW and sets the ICMPv6 RA Other Config flag (`O=1`, `M=0`) so PC1-SLAAC keeps SLAAC addressing while fetching DNS server `2001:db8:53::10` via Stateless DHCPv6.',
    topologyImpact:
      'Adds DHCPV6-DNS1 (2001:db8:53::10/64) linked to R1-GW, forwarding Stateless DHCPv6 UDP 546/547 queries from the PC1-SLAAC LAN.',
    addedDevices: [
      {
        id: 'dhcpv6',
        hostname: 'DHCPV6-DNS1',
        role: 'Stateless DHCPv6 / DNS',
        deviceType: 'server',
        platform: 'Linux Kea / Bind9',
        placementSide: 'top',
        baseConfig: [
          '! Stateless DHCPv6 (UDP/547) + DNS (AAAA) + NTP',
          'ip -6 addr add 2001:db8:53::10/64 dev eth0',
        ],
        protocols: ['DHCPv6', 'DNSv6'],
        badge: { label: 'O-Flag DNS/NTP', color: 'cyan' },
        stepCommands: [
          '! Hands out DNS 2001:db8:53::10 and lab.local domain',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-1-4-dhcpv6-r1',
        source: 'r1',
        target: 'dhcpv6',
        targetIntf: 'eth0',
        subnet: '2001:db8:53::/64',
        sourceIp: '2001:db8:53::1',
        targetIp: '2001:db8:53::10',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'DHCPv6 / DNSv6', color: 'cyan', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'ipv6 dhcp pool STATELESS_DNS',
          ' dns-server 2001:db8:53::10',
          ' domain-name lab.local',
          'interface GigabitEthernet1',
          ' ipv6 nd other-config-flag',
          ' ipv6 dhcp server STATELESS_DNS',
          'ntp server 2001:db8:53::10',
        ],
      },
    ],
    verificationCommands: [
      'show ipv6 interface GigabitEthernet1 | include ND|Other|Managed',
      'show ipv6 dhcp pool',
      'show ntp associations',
    ],
    troubleshootingTwist:
      'Setting `ipv6 nd managed-config-flag` (M=1) instead of `ipv6 nd other-config-flag` (O=1) instructs PC1-SLAAC to request a full Stateful IPv6 lease from a pool containing no `address prefix`, leaving clients with DNS timeouts and missing leases.',
  },

  // =========================================================================
  // 1.5 ccna-wireless-fundamentals
  // Base devices: wlc1 (WLC1), ap1 (AP1-WEST), sw1 (SW1-POE), ap2 (AP2-EAST), ap3 (AP3-CONF)
  // =========================================================================
  {
    id: 'int-ccna-1-5-x-5-3-wpa3-pmf-ssid',
    requiredMasteredTopicId: 'ccna-layer2-wireless-security',
    requiredTopicTitle: 'Layer 2 Security (Port Security, DHCP Snooping, DAI) & Wireless Security',
    requiredBlueprintCode: '5.3',
    applicableToTopicIds: ['ccna-wireless-fundamentals'],
    title: 'WPA2/WPA3-SAE Transition Mode, 802.11w PMF & Client Isolation',
    summary:
      'Hardens the 2.4/5 GHz RF cells on WLC1 with WPA3-SAE transition security, Optional Protected Management Frames (802.11w) to stop deauth spoofing, and Peer-to-Peer blocking inside VLAN 110.',
    topologyImpact:
      'Enforces CCMP-AES encryption and management-frame protection on Corp-WiFi across AP1-WEST, AP2-EAST, and AP3-CONF without altering physical cabling.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'sw1',
        target: 'ap2',
        protocolBadge: 'WPA3-SAE + PMF',
        color: 'emerald',
        highlight: true,
      },
      {
        source: 'sw1',
        target: 'ap1',
        protocolBadge: '802.11w Opt PMF',
        color: 'violet',
      },
    ],
    addedNodeBadges: [
      { device: 'wlc1', label: 'WPA3 + P2P Block', color: 'emerald' },
      { device: 'ap3', label: '5GHz SAE Active', color: 'violet' },
    ],
    configSnippets: [
      {
        device: 'wlc1',
        commands: [
          'wlan Corp-WiFi 1 Corp-WiFi',
          ' shutdown',
          ' security wpa psk set-key ascii 0 StrongPassphrase2026!',
          ' security wpa akm sae',
          ' security wpa akm psk',
          ' security pmf optional',
          ' peer-to-peer-blocking action drop',
          ' no shutdown',
        ],
      },
    ],
    verificationCommands: [
      'show wlan name Corp-WiFi',
      'show wireless client summary detail',
    ],
    troubleshootingTwist:
      'Setting `security pmf mandatory` on a mixed WPA2/WPA3 transition SSID silently rejects legacy 2.4 GHz IoT and 802.11n clients that cannot negotiate 802.11w Protected Management Frames, even though Wi-Fi 6 laptops join normally on 5 GHz.',
  },
  {
    id: 'int-ccna-1-5-x-4-3-wlc-qos-platinum-rf',
    requiredMasteredTopicId: 'ccna-snmp-syslog-qos-mgmt',
    requiredTopicTitle: 'SNMP, Syslog, QoS PHB, SSHv2 & TFTP/FTP',
    requiredBlueprintCode: '4.3',
    applicableToTopicIds: ['ccna-wireless-fundamentals'],
    title: 'WMM Platinum QoS (DSCP EF/46) & SNMPv3 RF Telemetry Collector',
    summary:
      'Adds a monitoring server (NMS-RF1) off SW1-POE to collect SNMPv3 traps and Syslog DFS radar events from WLC1 while aligning wired DSCP 46 (EF) voice markings with wireless WMM AC_VO queues.',
    topologyImpact:
      'Adds NMS-RF1 (10.10.105.2/30) connected to SW1-POE to monitor 2.4/5 GHz channel changes, noise floor spikes, and QoS packet markings.',
    addedDevices: [
      {
        id: 'nmsrf1',
        hostname: 'NMS-RF1',
        role: 'RF SNMPv3 / Syslog',
        deviceType: 'server',
        platform: 'Linux RF Telemetry',
        placementSide: 'left',
        baseConfig: [
          '! NMS-RF1 Wireless Telemetry',
          '! Receives DFS & DCA traps (UDP/162) + Syslog (UDP/514)',
        ],
        protocols: ['SNMPv3', 'QoS'],
        badge: { label: 'DFS & QoS Mon', color: 'cyan' },
        stepCommands: [
          '! Correlates 5 GHz radar evacuations with AP1-AP3 uptime',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-1-5-nmsrf-sw1',
        source: 'sw1',
        target: 'nmsrf1',
        targetIntf: 'eth0',
        subnet: '10.10.105.0/30',
        sourceIp: '10.10.105.1',
        targetIp: '10.10.105.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'SNMPv3 / DFS Log', color: 'cyan', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'sw1',
        commands: [
          'class-map match-all VOICE_EF',
          ' match dscp ef',
          'policy-map AP_EDGE_QOS',
          ' class VOICE_EF',
          '  priority percent 20',
          'interface range GigabitEthernet1/0/1-3',
          ' service-policy output AP_EDGE_QOS',
        ],
      },
      {
        device: 'wlc1',
        commands: [
          'logging host 10.10.105.2',
          'snmp-server host 10.10.105.2 version 3 priv rfops',
          'wireless profile policy VOICE-RF-POL',
          ' qos-level platinum',
        ],
      },
    ],
    verificationCommands: [
      'show policy-map interface GigabitEthernet1/0/1 output',
      'show logging | include DFS|RADAR',
      'show wireless profile policy detailed VOICE-RF-POL',
    ],
    troubleshootingTwist:
      'If wired switchports strip or remark DSCP 46 (EF) down to Best Effort (0), WLC1 cannot map voice frames into the WMM AC_VO (Platinum) hardware queue—causing jitter and dropped calls on congested 2.4 GHz cells.',
  },

  // =========================================================================
  // 2.1 ccna-vlans-trunking
  // Base devices: pc1 (PC1-PHONE), sw1 (SW1-ACCESS), dsw1 (DSW1-L3), r1 (R1-ROAS), srv1 (SRV1-V20)
  // =========================================================================
  {
    id: 'int-ccna-2-1-x-3-3-hsrp-svi-redundancy',
    requiredMasteredTopicId: 'ccna-fhrp-redundancy',
    requiredTopicTitle: 'First Hop Redundancy Protocols (HSRP, VRRP & GLBP)',
    requiredBlueprintCode: '3.3',
    applicableToTopicIds: ['ccna-vlans-trunking'],
    title: 'HSRPv2 Gateway Redundancy Across Multilayer SVI and ROAS Router',
    summary:
      'Extends VLAN 10 and 20 trunks to R1-ROAS so DSW1-L3 SVIs and R1-ROAS dot1q subinterfaces pair via HSRPv2 (Groups 10 & 20, VIPs .254), protecting PC1-PHONE and SRV1-V20 against gateway loss.',
    topologyImpact:
      'Turns DSW1-L3 (Active Pri 110) and R1-ROAS (Standby Pri 100) into redundant HSRPv2 gateways across the SW1-ACCESS dual 802.1Q trunks.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'sw1',
        target: 'dsw1',
        protocolBadge: 'HSRPv2 Active .254',
        color: 'emerald',
        highlight: true,
      },
      {
        source: 'sw1',
        target: 'r1',
        protocolBadge: 'HSRPv2 Standby',
        color: 'blue',
      },
    ],
    addedNodeBadges: [
      { device: 'dsw1', label: 'SVI Active 110', color: 'emerald' },
      { device: 'r1', label: 'ROAS Standby 100', color: 'blue' },
    ],
    configSnippets: [
      {
        device: 'dsw1',
        commands: [
          'interface Vlan10',
          ' standby version 2',
          ' standby 10 ip 10.1.10.254',
          ' standby 10 priority 110',
          ' standby 10 preempt',
          'interface Vlan20',
          ' standby version 2',
          ' standby 20 ip 10.1.20.254',
          ' standby 20 priority 110',
          ' standby 20 preempt',
        ],
      },
      {
        device: 'r1',
        commands: [
          'interface GigabitEthernet0/0.10',
          ' encapsulation dot1Q 10',
          ' ip address 10.1.10.2 255.255.255.0',
          ' standby version 2',
          ' standby 10 ip 10.1.10.254',
          ' standby 10 priority 100',
        ],
      },
    ],
    verificationCommands: [
      'show standby brief',
      'show interfaces trunk',
    ],
    troubleshootingTwist:
      'Mixing `standby version 1` (multicast `224.0.0.2`) on R1-ROAS with `standby version 2` (`224.0.0.102`) on DSW1-L3 prevents hellos from matching, causing dual-Active split-brain gateways for VLAN 10.',
  },
  {
    id: 'int-ccna-2-1-x-5-2-svi-intervlan-acl',
    requiredMasteredTopicId: 'ccna-ipv4-acls',
    requiredTopicTitle: 'Standard & Extended IPv4 Access Control Lists',
    requiredBlueprintCode: '5.2',
    applicableToTopicIds: ['ccna-vlans-trunking'],
    title: 'Guest VLAN 30 Segmentation via Inbound Extended ACL on ROAS Subinterface',
    summary:
      'Adds a Guest workstation (GUEST-PC1) in VLAN 30 routed via R1-ROAS Gi0/0.30 and applies an inbound extended ACL closest to the source to block RFC 1918 access to SRV1-V20 (10.1.20.10) and PC1-PHONE (10.1.10.50).',
    topologyImpact:
      'Adds GUEST-PC1 (10.1.30.50/24) on SW1-ACCESS, isolating Guest VLAN 30 traffic at R1-ROAS Gi0/0.30 before it crosses the L3 transit link to DSW1-L3.',
    addedDevices: [
      {
        id: 'guest1',
        hostname: 'GUEST-PC1',
        role: 'Guest VLAN 30 Host',
        deviceType: 'host',
        platform: 'BYOD Guest Laptop',
        placementSide: 'left',
        baseConfig: [
          '! GUEST-PC1 in VLAN 30 (10.1.30.50/24)',
          '! Default GW: R1-ROAS Gi0/0.30 (10.1.30.1)',
        ],
        protocols: ['VLAN30', 'ACL'],
        badge: { label: 'Guest V30 Isolated', color: 'rose' },
        stepCommands: ['! Verify ping to 10.1.20.10 is blocked by ACL'],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-2-1-guest-sw1',
        source: 'sw1',
        target: 'guest1',
        targetIntf: 'eth0',
        subnet: '10.1.30.0/24',
        sourceIp: '10.1.30.2',
        targetIp: '10.1.30.50',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'VLAN 30 Guest', color: 'rose', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'ip access-list extended ACL_GUEST_V30_IN',
          ' permit udp any eq bootpc any eq bootps',
          ' deny ip 10.1.30.0 0.0.0.255 10.1.10.0 0.0.0.255 log',
          ' deny ip 10.1.30.0 0.0.0.255 10.1.20.0 0.0.0.255 log',
          ' deny ip 10.1.30.0 0.0.0.255 10.1.150.0 0.0.0.255 log',
          ' permit ip 10.1.30.0 0.0.0.255 any',
          'interface GigabitEthernet0/0.30',
          ' ip access-group ACL_GUEST_V30_IN in',
        ],
      },
    ],
    verificationCommands: [
      'show access-lists ACL_GUEST_V30_IN',
      'show ip interface GigabitEthernet0/0.30 | include access',
    ],
    troubleshootingTwist:
      'Placing `ACL_GUEST_V30_IN` outbound on R1-ROAS `Gi0/1` wastes router CPU switching unauthorized packets and forgets to protect the Voice VLAN 150 or router management interfaces when placed after ingress routing lookup.',
  },
  {
    id: 'int-ccna-2-1-x-4-2-dhcp-relay-multivlan',
    requiredMasteredTopicId: 'ccna-dhcp-dns-ntp',
    requiredTopicTitle: 'DHCP (Server, Client & Relay), DNS & NTP',
    requiredBlueprintCode: '4.2',
    applicableToTopicIds: ['ccna-vlans-trunking'],
    title: 'Multi-VLAN DHCP Relay & Option 150 Voice Boot Provisioning',
    summary:
      'Connects a centralized DHCP server (DHCP-CORE1) to DSW1-L3 and relays broadcasts from Data VLAN 10, Auxiliary Voice VLAN 150, and Guest VLAN 30 (across R1-ROAS) using `ip helper-address`.',
    topologyImpact:
      'Adds DHCP-CORE1 (10.1.50.2/30) off DSW1-L3 with unicast DHCP relay reaching both local SVIs and R1-ROAS subinterface Gi0/0.30.',
    addedDevices: [
      {
        id: 'dhcpcore1',
        hostname: 'DHCP-CORE1',
        role: 'Data & Voice DHCP/TFTP',
        deviceType: 'server',
        platform: 'Linux DHCP + CUCM TFTP',
        placementSide: 'right',
        baseConfig: [
          '! Pools: V10 (10.1.10.0/24), V150 (10.1.150.0/24 Opt 150), V30 (10.1.30.0/24)',
        ],
        protocols: ['DHCP', 'Opt150'],
        badge: { label: 'DHCP + Opt 150', color: 'amber' },
        stepCommands: ['! Option 150 advertises TFTP 10.1.50.2 to IP phones'],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-2-1-dhcp-dsw1',
        source: 'dsw1',
        target: 'dhcpcore1',
        targetIntf: 'eth0',
        subnet: '10.1.50.0/30',
        sourceIp: '10.1.50.1',
        targetIp: '10.1.50.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'Relay + Opt 150', color: 'amber', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'dsw1',
        commands: [
          'interface Vlan10',
          ' ip helper-address 10.1.50.2',
          'interface Vlan150',
          ' ip helper-address 10.1.50.2',
        ],
      },
      {
        device: 'r1',
        commands: [
          'ip route 10.1.50.0 255.255.255.252 10.1.99.1',
          'interface GigabitEthernet0/0.30',
          ' ip helper-address 10.1.50.2',
        ],
      },
    ],
    verificationCommands: [
      'show ip interface Vlan150 | include Helper',
      'show ip dhcp relay information trusted-sources',
    ],
    troubleshootingTwist:
      'Forgetting `option 150 ip 10.1.50.2` in the Voice VLAN 150 scope leaves the Cisco 8845 IP phone behind PC1-PHONE stuck in "Registering" even though it received a valid `10.1.150.x` IP lease, and omitting the route to `10.1.50.0/30` on R1-ROAS breaks VLAN 30 relay completely.',
  },

  // =========================================================================
  // 2.2 ccna-cdp-lldp-etherchannel
  // Base devices: ext1 (ISP-EDGE), sw1 (ACC-SW1), dsw2 (DIST-SW2), dsw1 (DIST-SW1), srv1 (SRV-MGMT)
  // =========================================================================
  {
    id: 'int-ccna-2-2-x-3-2-ospf-l3-portchannel',
    requiredMasteredTopicId: 'ccna-ospfv2-single-area',
    requiredTopicTitle: 'Single-Area OSPFv2 Implementation & Troubleshooting',
    requiredBlueprintCode: '3.2',
    applicableToTopicIds: ['ccna-cdp-lldp-etherchannel'],
    title: 'Single-Area OSPFv2 Adjacency Over Routed LACP Port-channel10',
    summary:
      'Runs OSPFv2 Area 0 directly over the routed Layer 3 LACP bundle (Port-channel10, 10.255.12.0/30) between DIST-SW1 and DIST-SW2 using `point-to-point` network type so losing one 10G member preserves adjacency.',
    topologyImpact:
      'Establishes a resilient OSPF adjacency over Po10(RU) without DR/BDR election, advertising both distribution Loopback0 addresses and SRV-MGMT VLAN 20.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'dsw1',
        target: 'dsw2',
        protocolBadge: 'OSPF A0 on Po10',
        color: 'emerald',
        highlight: true,
      },
      {
        source: 'dsw1',
        target: 'srv1',
        protocolBadge: 'Passive V20',
        color: 'cyan',
      },
    ],
    addedNodeBadges: [
      { device: 'dsw1', label: 'OSPF Po10 P2P', color: 'emerald' },
      { device: 'dsw2', label: 'OSPF Po10 P2P', color: 'emerald' },
    ],
    configSnippets: [
      {
        device: 'dsw1',
        commands: [
          'interface Port-channel10',
          ' ip ospf network point-to-point',
          ' ip ospf 1 area 0',
          'router ospf 1',
          ' router-id 10.255.7.1',
          ' passive-interface Vlan20',
          ' network 10.255.7.1 0.0.0.0 area 0',
          ' network 10.10.20.0 0.0.0.255 area 0',
        ],
      },
      {
        device: 'dsw2',
        commands: [
          'interface Port-channel10',
          ' ip ospf network point-to-point',
          ' ip ospf 1 area 0',
          'router ospf 1',
          ' router-id 10.255.7.2',
          ' network 10.255.7.2 0.0.0.0 area 0',
        ],
      },
    ],
    verificationCommands: [
      'show ip ospf neighbor',
      'show ip ospf interface Port-channel10',
      'show etherchannel 10 summary',
    ],
    troubleshootingTwist:
      'Applying `ip ospf 1 area 0` or IP addressing onto physical member `TenGigabitEthernet1/1/1` instead of logical `Port-channel10` causes member incompatibility `(s)` suspended states and silently drops the OSPF neighbor when a single fiber strand flaps.',
  },
  {
    id: 'int-ccna-2-2-x-6-1-catalyst-center-discovery',
    requiredMasteredTopicId: 'ccna-sdn-controller-architectures',
    requiredTopicTitle: 'Controller-Based SDN, Cisco Catalyst Center & AI Ops (v1.1)',
    requiredBlueprintCode: '6.1',
    applicableToTopicIds: ['ccna-cdp-lldp-etherchannel'],
    title: 'Cisco Catalyst Center Underlay Topology Discovery via CDP, LLDP & SNMPv3',
    summary:
      'Connects a Cisco Catalyst Center controller (CAT-CENTER) to DIST-SW2 to crawl internal CDP/LLDP neighbor tables and verify Po1/Po2/Po10 EtherChannel bundle health inside SDN Assurance.',
    topologyImpact:
      'Adds CAT-CENTER (10.10.200.2/30) off DIST-SW2 performing southbound SSH, SNMPv3, and LLDP-backed fabric discovery.',
    addedDevices: [
      {
        id: 'catc1',
        hostname: 'CAT-CENTER',
        role: 'SDN Controller (DNAC)',
        deviceType: 'server',
        platform: 'Cisco Catalyst Center',
        placementSide: 'right',
        baseConfig: [
          '! Cisco Catalyst Center Appliance (10.10.200.2/30)',
          '! Discovery: CDP/LLDP crawl + SNMPv3 + SSH',
        ],
        protocols: ['SDN', 'LLDP'],
        badge: { label: 'Catalyst Center', color: 'violet' },
        stepCommands: ['! Crawls seed 10.255.7.2 via SNMPv3 + LLDP'],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-2-2-catc-dsw2',
        source: 'dsw2',
        target: 'catc1',
        targetIntf: 'eth0',
        subnet: '10.10.200.0/30',
        sourceIp: '10.10.200.1',
        targetIp: '10.10.200.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'SDN Discovery', color: 'violet', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'dsw2',
        commands: [
          'lldp run',
          'snmp-server group DNAC v3 priv',
          'snmp-server user dnac_ro DNAC v3 auth sha DnacAuth123 priv aes 128 DnacPriv123',
        ],
      },
      {
        device: 'sw1',
        commands: [
          'lldp run',
          '! Keep ISP-EDGE Gi1/0/1 suppressed; keep Po1/Po2 LLDP enabled',
        ],
      },
    ],
    verificationCommands: [
      'show lldp neighbors',
      'show cdp entry * protocol',
      'show snmp user',
    ],
    troubleshootingTwist:
      'Copying `no lldp transmit` / `no cdp enable` from the untrusted ISP-EDGE port (`Gi1/0/1`) onto internal uplinks (`Gi1/0/21-24`) breaks Catalyst Center graph correlation, rendering ACC-SW1 as an isolated device with missing EtherChannel links.',
  },
  {
    id: 'int-ccna-2-2-x-6-2-restconf-lacp-audit',
    requiredMasteredTopicId: 'ccna-rest-apis-json-automation',
    requiredTopicTitle: 'REST APIs, JSON Data Encoding & Ansible/Terraform (v1.1)',
    requiredBlueprintCode: '6.2',
    applicableToTopicIds: ['ccna-cdp-lldp-etherchannel'],
    title: 'RESTCONF JSON Audit of LACP Bundle State & Member Suspension',
    summary:
      'Attaches an automation host (AUTO-CTRL1) to DIST-SW1 to poll YANG-modeled LACP operational telemetry over HTTPS/443 RESTCONF, parsing JSON output to flag suspended `(s)` or stand-alone `(I)` EtherChannel members.',
    topologyImpact:
      'Adds AUTO-CTRL1 (10.10.202.2/30) off DIST-SW1 executing read-only RESTCONF GET queries returning JSON for Po1 and Po10.',
    addedDevices: [
      {
        id: 'auto1',
        hostname: 'AUTO-CTRL1',
        role: 'Ansible / RESTCONF Host',
        deviceType: 'server',
        platform: 'Linux Python/Ansible',
        placementSide: 'bottom',
        baseConfig: [
          '! AUTO-CTRL1 (10.10.202.2/30)',
          '! GET /restconf/data/Cisco-IOS-XE-lacp-oper:lacp-state',
        ],
        protocols: ['RESTCONF', 'JSON'],
        badge: { label: 'RESTCONF HTTPS', color: 'cyan' },
        stepCommands: ['! Header: Accept: application/yang-data+json'],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-2-2-auto-dsw1',
        source: 'dsw1',
        target: 'auto1',
        targetIntf: 'eth0',
        subnet: '10.10.202.0/30',
        sourceIp: '10.10.202.1',
        targetIp: '10.10.202.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'RESTCONF TCP/443', color: 'cyan', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'dsw1',
        commands: [
          'ip http secure-server',
          'ip http authentication local',
          'restconf',
          'username apiops privilege 15 secret ApiPass2026!',
        ],
      },
    ],
    verificationCommands: [
      'show platform software yang-management process',
      'show ip http server status',
      'show lacp neighbor',
    ],
    troubleshootingTwist:
      'Sending RESTCONF requests with `Accept: application/json` instead of `application/yang-data+json` triggers HTTP 406 Not Acceptable, and omitting `ip http secure-server` refuses TCP/443 even though SSH CLI automation works.',
  },

  // =========================================================================
  // 2.3 ccna-rstp-spanning-tree
  // Base devices: asw1 (ACCESS-SW1), dsw1 (DIST-SW1), dsw2 (DIST-SW2), asw2 (ACCESS-SW2), pc1 (PC1-HOST)
  // =========================================================================
  {
    id: 'int-ccna-2-3-x-3-3-rstp-hsrp-root-align',
    requiredMasteredTopicId: 'ccna-fhrp-redundancy',
    requiredTopicTitle: 'First Hop Redundancy Protocols (HSRP, VRRP & GLBP)',
    requiredBlueprintCode: '3.3',
    applicableToTopicIds: ['ccna-rstp-spanning-tree'],
    title: 'Aligning Rapid PVST+ Root Bridges With HSRP Active Gateways',
    summary:
      'Pairs Rapid PVST+ Root Primary ownership directly with HSRP Active priority on DIST-SW1 (VLAN 10) and DIST-SW2 (VLAN 20) so L2 forwarding and L3 first-hop routing follow identical zero-hairpin paths.',
    topologyImpact:
      'Synchronizes STP VLAN 10/20 Root FWD paths with HSRP Active VIP forwarding across the existing redundant distribution diamond.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'asw1',
        target: 'dsw1',
        protocolBadge: 'V10 Root + HSRP Act',
        color: 'emerald',
        highlight: true,
      },
      {
        source: 'asw1',
        target: 'dsw2',
        protocolBadge: 'V20 Root + HSRP Act',
        color: 'violet',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      { device: 'dsw1', label: 'V10 Root+HSRP 110', color: 'emerald' },
      { device: 'dsw2', label: 'V20 Root+HSRP 110', color: 'violet' },
    ],
    configSnippets: [
      {
        device: 'dsw1',
        commands: [
          'interface Vlan10',
          ' ip address 10.10.10.2 255.255.255.0',
          ' standby version 2',
          ' standby 10 ip 10.10.10.1',
          ' standby 10 priority 110',
          ' standby 10 preempt',
          'interface Vlan20',
          ' ip address 10.10.20.2 255.255.255.0',
          ' standby version 2',
          ' standby 20 ip 10.10.20.1',
          ' standby 20 priority 100',
        ],
      },
      {
        device: 'dsw2',
        commands: [
          'interface Vlan10',
          ' ip address 10.10.10.3 255.255.255.0',
          ' standby version 2',
          ' standby 10 ip 10.10.10.1',
          ' standby 10 priority 100',
          'interface Vlan20',
          ' ip address 10.10.20.3 255.255.255.0',
          ' standby version 2',
          ' standby 20 ip 10.10.20.1',
          ' standby 20 priority 110',
          ' standby 20 preempt',
        ],
      },
    ],
    verificationCommands: [
      'show spanning-tree root',
      'show standby brief',
    ],
    troubleshootingTwist:
      'Making DIST-SW2 HSRP Active for VLAN 10 while DIST-SW1 remains Rapid PVST+ Root forces every frame from PC1-HOST up ACCESS-SW2→DIST-SW1 and horizontally across the peer trunk to DIST-SW2 (double-hop hairpin congestion).',
  },
  {
    id: 'int-ccna-2-3-x-5-3-dhcp-snoop-dai-portfast',
    requiredMasteredTopicId: 'ccna-layer2-wireless-security',
    requiredTopicTitle: 'Layer 2 Security (Port Security, DHCP Snooping, DAI) & Wireless Security',
    requiredBlueprintCode: '5.3',
    applicableToTopicIds: ['ccna-rstp-spanning-tree'],
    title: 'DHCP Snooping & DAI Trust Alignment With RSTP Alternate Uplinks',
    summary:
      'Attaches a rogue DHCP server (ROGUE-DHCP1) to ACCESS-SW1 to prove why DHCP Snooping and Dynamic ARP Inspection (DAI) must trust BOTH the Root FWD uplink (`Gi1/0/23`) and the Alternate BLK uplink (`Gi1/0/24`) ahead of RSTP failover.',
    topologyImpact:
      'Adds ROGUE-DHCP1 (10.10.97.2/30) on untrusted ACCESS-SW1 edge, enforcing trusted snooping/DAI state across both distribution uplinks.',
    addedDevices: [
      {
        id: 'rdhcp1',
        hostname: 'ROGUE-DHCP1',
        role: 'Rogue DHCP Test Host',
        deviceType: 'host',
        platform: 'Linux Spoofer',
        placementSide: 'bottom',
        baseConfig: [
          '! ROGUE-DHCP1 Unauthorized Server',
          '! Emits bogus DHCP Offers + ARP spoofs on untrusted port',
        ],
        protocols: ['Snooping', 'DAI'],
        badge: { label: 'Untrusted Edge', color: 'rose' },
        stepCommands: ['! Offers dropped by DHCP Snooping on access port'],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-2-3-rdhcp-asw1',
        source: 'asw1',
        target: 'rdhcp1',
        targetIntf: 'eth0',
        subnet: '10.10.97.0/30',
        sourceIp: '10.10.97.1',
        targetIp: '10.10.97.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'Untrusted DHCP', color: 'rose', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'asw1',
        commands: [
          'ip dhcp snooping',
          'ip dhcp snooping vlan 10,20',
          'ip arp inspection vlan 10,20',
          'interface range GigabitEthernet1/0/23-24',
          ' ip dhcp snooping trust',
          ' ip arp inspection trust',
        ],
      },
      {
        device: 'asw2',
        commands: [
          'ip dhcp snooping',
          'ip dhcp snooping vlan 10,20',
          'ip arp inspection vlan 10,20',
          'interface range GigabitEthernet1/0/23-24',
          ' ip dhcp snooping trust',
          ' ip arp inspection trust',
        ],
      },
    ],
    verificationCommands: [
      'show ip dhcp snooping',
      'show ip arp inspection vlan 10',
      'show ip dhcp snooping binding',
    ],
    troubleshootingTwist:
      'Trusting only the currently forwarding Root Port (`Gi1/0/23`) works during normal operation, but the instant Rapid PVST+ fails over to Alternate uplink `Gi1/0/24` (<1s), DHCP Offers and ARP replies from DIST-SW2 are silently dropped as untrusted.',
  },
  {
    id: 'int-ccna-2-3-x-2-2-rstp-etherchannel-cost',
    requiredMasteredTopicId: 'ccna-cdp-lldp-etherchannel',
    requiredTopicTitle: 'CDP/LLDP Neighbor Discovery & L2/L3 EtherChannel',
    requiredBlueprintCode: '2.2',
    applicableToTopicIds: ['ccna-rstp-spanning-tree'],
    title: 'Lowering RSTP Path Cost (4 → 3) With Dual-Link LACP EtherChannel',
    summary:
      'Adds a third access switch (ASW3-BUNDL) serving a backup server (SRV-BACKUP), dual-homed via a 2-link LACP EtherChannel (`Po1`, short STP cost `3`) to DIST-SW1 and a single 1G link (cost `4`) to DIST-SW2 to prove bundle cost beats single links.',
    topologyImpact:
      'Adds ASW3-BUNDL (10.10.81.2/30 to DIST-SW1 Po1) and SRV-BACKUP (10.10.83.2/30), demonstrating how RSTP aggregates link bandwidth into a lower port cost.',
    addedDevices: [
      {
        id: 'asw3',
        hostname: 'ASW3-BUNDL',
        role: 'LACP Bundle Access SW',
        deviceType: 'l3-switch',
        platform: 'Cisco Catalyst 9200',
        placementSide: 'left',
        baseConfig: [
          'hostname ASW3-BUNDL',
          'spanning-tree mode rapid-pvst',
          'vlan 10,20',
        ],
        protocols: ['RSTP', 'LACP'],
        badge: { label: 'Po1 Cost 3 FWD', color: 'emerald' },
        stepCommands: [
          'interface Port-channel1',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 10,20',
        ],
      },
      {
        id: 'srvbkp',
        hostname: 'SRV-BACKUP',
        role: 'Backup Storage Server',
        deviceType: 'server',
        platform: 'Linux NAS Host',
        placementSide: 'top',
        baseConfig: [
          '! SRV-BACKUP (10.10.83.2/30)',
          '! Reaches VLAN 10 Root via ASW3-BUNDL Po1 (cost 3)',
        ],
        protocols: ['VLAN10'],
        badge: { label: 'Backup NAS', color: 'cyan' },
        stepCommands: ['! Verify active path traverses DIST-SW1 Po1'],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-2-3-asw3-dsw1',
        source: 'dsw1',
        target: 'asw3',
        targetIntf: 'Po1',
        subnet: '10.10.81.0/30',
        sourceIp: '10.10.81.1',
        targetIp: '10.10.81.2',
        linkType: 'trunk',
        overlay: { protocolBadge: 'LACP Po1 Cost 3', color: 'emerald', highlight: true },
      },
      {
        id: 'l-int-ccna-2-3-bkp-asw3',
        source: 'asw3',
        target: 'srvbkp',
        targetIntf: 'eth0',
        subnet: '10.10.83.0/30',
        sourceIp: '10.10.83.1',
        targetIp: '10.10.83.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'Edge PortFast', color: 'cyan' },
      },
    ],
    configSnippets: [
      {
        device: 'dsw1',
        commands: [
          'spanning-tree vlan 10 cost 3',
          '! Note: 2x 1G LACP Po1 auto-calculates short cost 3 (vs cost 4 single 1G)',
        ],
      },
    ],
    verificationCommands: [
      'show spanning-tree vlan 10',
      'show etherchannel summary',
    ],
    troubleshootingTwist:
      'Cabling two 1G links without LACP bundling leaves Rapid PVST+ treating each link independently at cost `4`, blocking the second link entirely; bundling into `Po1` drops the short-mode cost to `3` and can shift downstream Root Port selection unexpectedly.',
  },

  // =========================================================================
  // 2.4 ccna-cisco-wireless-wlc
  // Base devices: wlc1 (WLC1-9800), core1 (CORE1-DHCP), sw1 (SW1-ACCESS), ap1 (AP1-LOCAL), ap2 (AP2-FLEX)
  // =========================================================================
  {
    id: 'int-ccna-2-4-x-4-1-guest-flex-nat-pat',
    requiredMasteredTopicId: 'ccna-nat-pat',
    requiredTopicTitle: 'Inside Source NAT & PAT (Static, Dynamic Pool & Overload)',
    requiredBlueprintCode: '4.1',
    applicableToTopicIds: ['ccna-cisco-wireless-wlc'],
    title: 'NAT/PAT Overload for FlexConnect Local-Exit Wi-Fi Clients',
    summary:
      'Separates Local-mode central CAPWAP traffic (AP1-LOCAL) from FlexConnect local-switching clients (AP2-FLEX VLAN 110) and applies PAT overload (`ip nat inside` on Vlan110) at CORE1-DHCP for RFC 1918 egress translation.',
    topologyImpact:
      'Highlights the divergent data plane between centralized CAPWAP (AP1-LOCAL→WLC1) and FlexConnect local-VLAN exit (AP2-FLEX→SW1→CORE1 NAT/PAT).',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'sw1',
        target: 'ap2',
        protocolBadge: 'Flex V110 → PAT',
        color: 'emerald',
        highlight: true,
      },
      {
        source: 'core1',
        target: 'sw1',
        protocolBadge: 'NAT Inside V110',
        color: 'amber',
      },
    ],
    addedNodeBadges: [
      { device: 'core1', label: 'PAT Overload V110', color: 'amber' },
      { device: 'ap2', label: 'Local Exit + NAT', color: 'emerald' },
    ],
    configSnippets: [
      {
        device: 'core1',
        commands: [
          'ip access-list standard ACL_WIFI_NAT',
          ' permit 10.10.110.0 0.0.0.255',
          'interface Vlan110',
          ' ip nat inside',
          'interface Loopback99',
          ' description Simulated Outside ISP (203.0.113.1/30)',
          ' ip address 203.0.113.1 255.255.255.252',
          ' ip nat outside',
          'ip nat inside source list ACL_WIFI_NAT interface Loopback99 overload',
        ],
      },
    ],
    verificationCommands: [
      'show ip nat translations',
      'show ip nat statistics',
      'show wireless client summary',
    ],
    troubleshootingTwist:
      'Marking `ip nat inside` only on AP Management `Vlan100` instead of client `Vlan110` drops outbound internet access for FlexConnect clients on AP2-FLEX because their frames exit locally onto VLAN 110 without ever riding the CAPWAP data tunnel.',
  },
  {
    id: 'int-ccna-2-4-x-5-1-wlc-dot1x-aaa-ise',
    requiredMasteredTopicId: 'ccna-security-threats-aaa-vpn',
    requiredTopicTitle: 'Security Concepts, Hardening, MFA, AAA & IPsec VPNs',
    requiredBlueprintCode: '5.1',
    applicableToTopicIds: ['ccna-cisco-wireless-wlc'],
    title: 'Split-MAC WPA2/WPA3-Enterprise 802.1X Authentication via RADIUS/ISE',
    summary:
      'Attaches a RADIUS/ISE appliance (ISE-RADIUS1) to CORE1-DHCP and integrates Catalyst 9800-CL WLANs (CORP-WIFI & CORP-VOICE) for centralized 802.1X EAP authentication (UDP/1812) and accounting (UDP/1813).',
    topologyImpact:
      'Adds ISE-RADIUS1 (10.10.181.10/24) off CORE1-DHCP, serving Split-MAC RADIUS NAS requests terminated at WLC1-9800 (10.10.100.5).',
    addedDevices: [
      {
        id: 'iserad1',
        hostname: 'ISE-RADIUS1',
        role: 'RADIUS / 802.1X Server',
        deviceType: 'server',
        platform: 'Cisco ISE Appliance',
        placementSide: 'right',
        baseConfig: [
          '! ISE-RADIUS1 (10.10.181.10/24)',
          '! UDP/1812 Auth, UDP/1813 Acct | NAS: 10.10.100.5 (WLC)',
        ],
        protocols: ['RADIUS', '802.1X'],
        badge: { label: 'RADIUS 1812/1813', color: 'violet' },
        stepCommands: ['! Trust WLC1-9800 Mgmt IP, NOT individual AP IPs'],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-2-4-ise-core1',
        source: 'core1',
        target: 'iserad1',
        targetIntf: 'eth0',
        subnet: '10.10.181.0/24',
        sourceIp: '10.10.181.1',
        targetIp: '10.10.181.10',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'RADIUS UDP/1812', color: 'violet', highlight: true },
      },
    ],
    configSnippets: [
      {
        device: 'wlc1',
        commands: [
          'aaa new-model',
          'radius server ISE_WIFI',
          ' address ipv4 10.10.181.10 auth-port 1812 acct-port 1813',
          ' key RadiusSecret2026!',
          'aaa group server radius WIFI_RAD_GRP',
          ' server name ISE_WIFI',
          'aaa authentication dot1x WIFI_AUTH group WIFI_RAD_GRP',
          'ip route 10.10.181.0 255.255.255.0 10.10.100.1',
        ],
      },
    ],
    verificationCommands: [
      'show aaa servers',
      'show wireless client summary',
      'show wlan name CORP-WIFI',
    ],
    troubleshootingTwist:
      'Adding AP1-LOCAL (`10.10.100.21`) as the RADIUS NAS client on ISE-RADIUS1 instead of WLC1-9800 (`10.10.100.5`) breaks every 802.1X sign-in because the WLC terminates RADIUS exchanges on behalf of Lightweight APs in Split-MAC mode.',
  },
  {
    id: 'int-ccna-2-4-x-6-2-wlc-netconf-api-ops',
    requiredMasteredTopicId: 'ccna-rest-apis-json-automation',
    requiredTopicTitle: 'REST APIs, JSON Data Encoding & Ansible/Terraform (v1.1)',
    requiredBlueprintCode: '6.2',
    applicableToTopicIds: ['ccna-cisco-wireless-wlc'],
    title: 'WLC RESTCONF JSON AP Telemetry & Automated Syslog Event Streaming',
    summary:
      'Connects an automation engine (DNAC-AUTO1) and a telemetry collector (SYSLOG-TEL1) to CORE1-DHCP so RESTCONF HTTPS GET polls C9800-CL YANG operational JSON (`ap-oper-data`) while DTLS/CAPWAP flap logs stream in real time.',
    topologyImpact:
      'Adds DNAC-AUTO1 (10.10.191.2/30) and SYSLOG-TEL1 (10.10.192.2/30) attached to CORE1-DHCP monitoring WLC1-9800.',
    addedDevices: [
      {
        id: 'dnacauto1',
        hostname: 'DNAC-AUTO1',
        role: 'RESTCONF API Poller',
        deviceType: 'server',
        platform: 'Python / Ansible Node',
        placementSide: 'top',
        baseConfig: [
          '! DNAC-AUTO1 (10.10.191.2/30)',
          '! GET /restconf/data/Cisco-IOS-XE-wireless-ap-oper:ap-oper-data',
        ],
        protocols: ['RESTCONF', 'JSON'],
        badge: { label: 'RESTCONF AP API', color: 'cyan' },
        stepCommands: ['! Parses JSON list of Registered LAPs + DTLS status'],
      },
      {
        id: 'wlog1',
        hostname: 'SYSLOG-TEL1',
        role: 'CAPWAP Syslog Collector',
        deviceType: 'server',
        platform: 'Linux Syslog / Grafana',
        placementSide: 'bottom',
        baseConfig: [
          '! SYSLOG-TEL1 (10.10.192.2/30)',
          '! UDP/514 CAPWAP join/disassociate event sink',
        ],
        protocols: ['Syslog'],
        badge: { label: 'CAPWAP Events', color: 'amber' },
        stepCommands: ['! Alerts if AP1-LOCAL or AP2-FLEX drops DTLS'],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-ccna-2-4-auto-core1',
        source: 'core1',
        target: 'dnacauto1',
        targetIntf: 'eth0',
        subnet: '10.10.191.0/30',
        sourceIp: '10.10.191.1',
        targetIp: '10.10.191.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'YANG JSON API', color: 'cyan', highlight: true },
      },
      {
        id: 'l-int-ccna-2-4-log-core1',
        source: 'core1',
        target: 'wlog1',
        targetIntf: 'eth0',
        subnet: '10.10.192.0/30',
        sourceIp: '10.10.192.1',
        targetIp: '10.10.192.2',
        linkType: 'ethernet',
        overlay: { protocolBadge: 'Syslog UDP/514', color: 'amber' },
      },
    ],
    configSnippets: [
      {
        device: 'wlc1',
        commands: [
          'ip http secure-server',
          'restconf',
          'username netauto privilege 15 secret WlcApi2026!',
          'logging source-interface Vlan100',
          'logging host 10.10.192.2',
        ],
      },
    ],
    verificationCommands: [
      'show platform software yang-management process',
      'show ap summary',
      'show logging | include CAPWAP',
    ],
    troubleshootingTwist:
      'Polling `Cisco-IOS-XE-wireless-ap-oper` with a read-only privilege 1 user returns HTTP 403/401, and omitting `logging source-interface Vlan100` hides CAPWAP disconnect events from SYSLOG-TEL1 if WLC1-9800 responds from another SVI.',
  },
];
