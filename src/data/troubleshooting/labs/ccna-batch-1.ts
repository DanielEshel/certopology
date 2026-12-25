import type { TroubleshootingLabDefinition } from '../../../types/troubleshooting-lab';

export const CCNA_BATCH_1_LABS: TroubleshootingLabDefinition[] = [
  {
    id: 'ts-ccna-net-arch-l1',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-network-architectures'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 8,
    baseTopologyId: 'golden-campus-l2',
    title: 'Loss of Redundant Distribution Path and Suboptimal Wireless Flow at ASW1',
    ticket: {
      scenario:
        'During a routine campus resiliency audit, operations engineers observed that access switch ASW1 is forwarding all user and wireless VLAN traffic across a single distribution path toward DSW1 instead of utilizing its dual-homed collapsed-core design. Wireless traffic in VLAN 30 is traversing DSW1 and Port-channel1 to reach DSW2, removing direct Layer 2 redundancy between ASW1 and DSW2.',
      reportedSymptoms: [
        'ASW1 no longer maintains a neighbor adjacency with DSW2.',
        'VLAN 30 traffic from ASW1 traverses Port-channel2 toward DSW1 instead of taking the direct path to DSW2.',
        'Campus dual-homed resiliency between ASW1 and the distribution tier is lost.',
      ],
      constraints: [
        'Do not disable Port-channel1 on DSW1 or DSW2.',
        'Do not remove VLAN 10, 20, or 30 definitions on DSW1 or DSW2.',
        'Keep Port-channel2 active between ASW1 and DSW1.',
      ],
      successCriteria: [
        'ASW1 restores its direct redundant link and neighbor adjacency to DSW2.',
        'Spanning tree on ASW1 elects GigabitEthernet0/3 as the Root forwarding port for VLAN 30.',
        'Port-channel1 and VLAN 10/20/30 definitions remain intact across the distribution tier.',
      ],
      primaryDeviceIds: ['ASW1', 'DSW1', 'DSW2'],
    },
    faults: [
      {
        id: 'fault-asw1-redundant-uplink-down',
        title: 'ASW1 redundant uplink to DSW2 is shut down',
        deviceIds: ['ASW1'],
        topicId: 'ccna-network-architectures',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'ASW1',
            section: 'interface GigabitEthernet0/3',
            match: '^no shutdown$',
            value: 'shutdown',
          },
        ],
        resolutionChecks: {
          type: 'line-absent',
          deviceId: 'ASW1',
          section: 'interface GigabitEthernet0/3',
          pattern: '^shutdown$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show ip interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^GigabitEthernet0/3\\s+unassigned\\s+YES unset\\s+up\\s+up$',
                replace: 'GigabitEthernet0/3     unassigned      YES unset  administratively down down',
              },
            ],
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show interfaces trunk$',
            mode: 'replace',
            output: `Port        Mode             Encapsulation  Status        Native vlan
Fa0/2       on               802.1q         trunking      99
Po2         on               802.1q         trunking      99

Port        Vlans allowed on trunk
Fa0/2       30,99
Po2         10,20,30,99

Port        Vlans in spanning tree forwarding state and not pruned
Fa0/2       30,99
Po2         10,20,30,99`,
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.1100
             Cost        3
             Port        66 (Port-channel2)
  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     0011.2233.2000

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Fa0/1               Desg FWD 19        128.1    P2p Edge
Po2                 Root FWD 3         128.66   P2p

VLAN0030
  Spanning tree enabled protocol rstp
  Root ID    Priority    24606
             Address     0011.2233.1200
             Cost        6
             Port        66 (Port-channel2)
  Bridge ID  Priority    32798  (priority 32768 sys-id-ext 30)
             Address     0011.2233.2000

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Fa0/2               Desg FWD 19        128.2    P2p Edge
Po2                 Root FWD 3         128.66   P2p`,
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show cdp neighbors$',
            mode: 'replace',
            output: `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
DSW1             Gig 0/1           155              R S I WS-C3650  Gig 1/0/3
DSW1             Gig 0/2           155              R S I WS-C3650  Gig 1/0/4
AP1              Fas 0/2           149              T     AIR-AP280 Gig 0`,
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show lldp neighbors$',
            mode: 'replace',
            output: `Device ID           Local Intf     Hold-time  Capability      Port ID
DSW1                Gi0/1          120        B,R             Gi1/0/3
AP1                 Fa0/2          120        B,W             Gi0`,
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show ip interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^GigabitEthernet1/0/3\\s+unassigned\\s+YES unset\\s+up\\s+up$',
                replace: 'GigabitEthernet1/0/3   unassigned      YES unset  down                  down',
              },
            ],
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show interfaces trunk$',
            mode: 'replace',
            output: `Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/10    on               802.1q         trunking      99
Po1         on               802.1q         trunking      99

Port        Vlans allowed on trunk
Gi1/0/10    30,99
Po1         10,20,30,99`,
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.1100
             Cost        3
             Port        65 (Port-channel1)
  Bridge ID  Priority    28682  (priority 28672 sys-id-ext 10)
             Address     0011.2233.1200

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Po1                 Root FWD 3         128.65   P2p

VLAN0030
  Spanning tree enabled protocol rstp
  Root ID    Priority    24606
             Address     0011.2233.1200
             This bridge is the root
  Bridge ID  Priority    24606  (priority 24576 sys-id-ext 30)
             Address     0011.2233.1200

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/10            Desg FWD 4         128.10   P2p
Po1                 Desg FWD 3         128.65   P2p`,
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show cdp neighbors$',
            mode: 'replace',
            output: `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
DSW1             Gig 1/0/1         160              R S I WS-C3650  Gig 1/0/1
DSW1             Gig 1/0/2         160              R S I WS-C3650  Gig 1/0/2
WLC1             Gig 1/0/10        148              R H   C9800-CL  Gig 1`,
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show lldp neighbors$',
            mode: 'replace',
            output: `Device ID           Local Intf     Hold-time  Capability      Port ID
DSW1                Gi1/0/1        120        B,R             Gi1/0/1
WLC1                Gi1/0/10       120        B,W             Gi1`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'ASW1',
          message:
            '%LINK-3-UPDOWN: Interface GigabitEthernet0/3, changed state to up\n%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/3, changed state to up',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'interface GigabitEthernet0/3',
            'no shutdown',
            'end',
          ],
        },
        rootCause:
          'ASW1 uplink interface GigabitEthernet0/3 to secondary distribution switch DSW2 was administratively shut down, collapsing dual-homed access-to-distribution redundancy into a single uplink via DSW1.',
        verificationCommand: 'show spanning-tree',
        verificationDeviceId: 'ASW1',
        debriefExplanation:
          'In a collapsed-core campus architecture, each access switch connects to both distribution switches (DSW1 and DSW2) so failure of either distribution node or uplink preserves connectivity and supports per-VLAN load balancing (VLAN 10/20/99 rooted on DSW1, VLAN 30 rooted on DSW2). Re-enabling GigabitEthernet0/3 on ASW1 restores the 802.1Q trunk to DSW2 and returns VLAN 30 to its optimal direct Root path.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-dsw1-po1-up',
        description: 'Do not disable Port-channel1 on DSW1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'DSW1',
          section: 'interface Port-channel1',
          pattern: '^shutdown$',
        },
      },
      {
        id: 'keep-dsw2-po1-up',
        description: 'Do not disable Port-channel1 on DSW2.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'DSW2',
          section: 'interface Port-channel1',
          pattern: '^shutdown$',
        },
      },
      {
        id: 'keep-dsw1-po2-up',
        description: 'Do not disable Port-channel2 on DSW1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'DSW1',
          section: 'interface Port-channel2',
          pattern: '^shutdown$',
        },
      },
      {
        id: 'keep-dsw1-vlans',
        description: 'Do not remove VLAN 10, 20, or 30 definitions on DSW1 or DSW2.',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'section-absent', deviceId: 'DSW1', section: 'vlan 10' },
            { type: 'section-absent', deviceId: 'DSW1', section: 'vlan 20' },
            { type: 'section-absent', deviceId: 'DSW1', section: 'vlan 30' },
            { type: 'section-absent', deviceId: 'DSW2', section: 'vlan 10' },
            { type: 'section-absent', deviceId: 'DSW2', section: 'vlan 20' },
            { type: 'section-absent', deviceId: 'DSW2', section: 'vlan 30' },
          ],
        },
      },
      {
        id: 'keep-asw1-po2-up',
        description: 'Do not disable Port-channel2 on ASW1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'ASW1',
          section: 'interface Port-channel2',
          pattern: '^shutdown$',
        },
      },
    ],
    progressiveHints: [
      'Start on ASW1 and compare its active Layer 2 uplinks and neighbors against the dual-homed topology diagram.',
      'Run `show ip interface brief`, `show interfaces trunk`, and `show cdp neighbors` on ASW1 (and check `GigabitEthernet1/0/3` on DSW2).',
      'Restore the administrative state of the redundant uplink interface connecting ASW1 to DSW2 so VLAN 30 returns to its direct trunk.',
    ],
  },

  {
    id: 'ts-ccna-cabling-intf-l1',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-cabling-interfaces-switching'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 8,
    baseTopologyId: 'golden-campus-l2',
    title: 'Degraded Uplink Throughput and Single-Member Port-Channel on ASW1',
    ticket: {
      scenario:
        'Users connected to access switch ASW1 report sluggish file transfers and intermittent voice call quality drops when reaching services across the distribution tier. Monitoring telemetry indicates that EtherChannel Po2 between ASW1 and DSW1 is operating at half its expected aggregate bandwidth, and physical error counters are climbing steadily on ASW1 GigabitEthernet0/1.',
      reportedSymptoms: [
        'Port-channel2 between ASW1 and DSW1 has dropped from two bundled member links to one.',
        'Interface counters on ASW1 GigabitEthernet0/1 record steadily rising CRC and input errors, while the peer side reports late collisions.',
        'Throughput from ASW1 toward DSW1 is degraded during peak utilization.',
      ],
      constraints: [
        'Do not hardcode fixed speed or duplex values on Port-channel2 member uplinks.',
        'Do not shut down active user ports on ASW1 (such as FastEthernet0/1).',
      ],
      successCriteria: [
        'Both GigabitEthernet0/1 and GigabitEthernet0/2 return to bundled (P) state inside Port-channel2.',
        'ASW1 GigabitEthernet0/1 negotiates 1000Mb/s Full Duplex cleanly without CRC errors or late collisions.',
        'User access port FastEthernet0/1 remains operational.',
      ],
      primaryDeviceIds: ['ASW1', 'DSW1'],
    },
    faults: [
      {
        id: 'fault-asw1-gi0-1-speed-duplex',
        title: 'ASW1 GigabitEthernet0/1 hardcoded to 100Mb/s full duplex',
        deviceIds: ['ASW1'],
        topicId: 'ccna-cabling-interfaces-switching',
        configPatches: [
          {
            action: 'add-line',
            deviceId: 'ASW1',
            section: 'interface GigabitEthernet0/1',
            afterMatch: '^channel-group 2 mode active$',
            value: 'speed 100',
          },
          {
            action: 'add-line',
            deviceId: 'ASW1',
            section: 'interface GigabitEthernet0/1',
            afterMatch: '^speed 100$',
            value: 'duplex full',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^speed (?:10|100|auto\\s+(?:10|100))$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^duplex (?:half|full)$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show etherchannel summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^2\\s+Po2\\(SU\\)\\s+LACP\\s+Gi0/1\\(P\\)\\s+Gi0/2\\(P\\)$',
                replace: '2      Po2(SU)         LACP      Gi0/1(s)    Gi0/2(P)',
              },
            ],
          },
          {
            deviceId: 'DSW1',
            commandPattern: '^show etherchannel summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^2\\s+Po2\\(SU\\)\\s+LACP\\s+Gi1/0/3\\(P\\)\\s+Gi1/0/4\\(P\\)$',
                replace: '2      Po2(SU)         LACP      Gi1/0/3(s)  Gi1/0/4(P)',
              },
            ],
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show interfaces (?:gigabitethernet|gi)0/1$',
            mode: 'replace',
            output: `GigabitEthernet0/1 is up, line protocol is up (connected)
  Hardware is Gigabit Ethernet, address is 0011.2233.2001 (bia 0011.2233.2001)
  MTU 1500 bytes, BW 100000 Kbit/sec, DLY 100 usec,
     reliability 214/255, txload 18/255, rxload 24/255
  Encapsulation ARPA, loopback not set
  Full-duplex, 100Mb/s, media type is 10/100/1000BaseTX
  input flow-control is off, output flow-control is unsupported
     1482 input errors, 1294 CRC, 0 frame, 0 overrun, 0 ignored
     0 output errors, 0 collisions, 0 interface resets`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'ASW1',
          message:
            '%EC-5-BUNDLE: Interface GigabitEthernet0/1 joined port-channel Port-channel2\n%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/1, changed state to up',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'interface GigabitEthernet0/1',
            'speed auto',
            'duplex auto',
            'end',
          ],
        },
        rootCause:
          'ASW1 GigabitEthernet0/1 was statically forced to speed 100 and duplex full while DSW1 GigabitEthernet1/0/3 remained auto-negotiating. IEEE 802.3 parallel detection forces DSW1 to 100Mb/s half duplex, creating a real duplex mismatch (CRC/input errors on ASW1, late collisions on DSW1) and LACP suspension of the member link.',
        verificationCommand: 'show etherchannel summary',
        verificationDeviceId: 'ASW1',
        debriefExplanation:
          'When one end of a 10/100/1000Base-T link hardcodes 100Mb/s full duplex and the peer uses auto-negotiation, parallel detection brings the peer up at 100Mb/s half duplex. The full-duplex side records CRC/input errors while the half-duplex side records late collisions. LACP also suspends member interfaces whose operational speed or duplex differs from the active port-channel parameters. Restoring auto-negotiation aligns both peers to 1000Mb/s full duplex and re-bundles GigabitEthernet0/1.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-asw1-fa0-1-up',
        description: 'Do not shut down working user access port FastEthernet0/1 on ASW1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'ASW1',
          section: 'interface FastEthernet0/1',
          pattern: '^shutdown$',
        },
      },
      {
        id: 'require-autoneg-gi0-1',
        description: 'Maintain auto-negotiation standards on Port-channel2 member uplinks instead of hardcoding fixed speed/duplex.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^speed 1000$',
            },
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/2',
              pattern: '^(?:speed (?:10|100|1000)|duplex (?:half|full))$',
            },
            {
              type: 'line-present',
              deviceId: 'DSW1',
              section: 'interface GigabitEthernet1/0/3',
              pattern: '^(?:speed (?:10|100|1000)|duplex (?:half|full))$',
            },
            {
              type: 'line-present',
              deviceId: 'DSW1',
              section: 'interface GigabitEthernet1/0/4',
              pattern: '^(?:speed (?:10|100|1000)|duplex (?:half|full))$',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'Inspect EtherChannel status and uplink port counters on ASW1 to identify which Port-channel2 member stopped bundling.',
      'Run `show etherchannel summary` and `show interfaces gigabitethernet0/1` on ASW1 to check negotiated speed, duplex, CRC errors, and late collisions.',
      'Return the affected uplink member interface on ASW1 to auto-negotiation for both speed and duplex rather than forcing fixed values.',
    ],
  },

  {
    id: 'ts-ccna-ipv4-vlsm-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-ipv4-subnetting-vlsm'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 12,
    baseTopologyId: 'golden-branch-services',
    title: 'Remote Server Site and External Destination Unreachable From Branch',
    ticket: {
      scenario:
        'Users at the branch campus and remote server site report complete loss of connectivity to shared services host 10.1.1.10 (DNS/NTP/Syslog) as well as external internet destination 198.51.100.10. NTP synchronization to 10.1.1.10 has dropped across both routers, and the upstream ISP reported dropping transit traffic from R1 due to a prefix policy violation on the WAN link.',
      reportedSymptoms: [
        'ICMP probes to server 10.1.1.10 fail from R1, R2, and SW1; traceroute from R1 bounces repeatedly between R1 and R2.',
        'ICMP probes to external host 198.51.100.10 fail from both R1 and R2.',
        'NTP associations referencing 10.1.1.10 report zero reachability on R1 and R2.',
      ],
      constraints: [
        'Preserve the assigned VLSM addressing blocks (203.0.113.0/30 WAN, 10.1.0.0/24 Branch LAN, 10.1.12.0/30 P2P, and 10.1.1.0/26 Server LAN).',
        'Do not renumber ISP1 or modify R1 static route 10.1.1.0/26.',
      ],
      successCriteria: [
        'All assigned VLSM subnets match the addressing plan with zero overlap.',
        'Both 10.1.1.10 and 198.51.100.10 are reachable from branch devices with zero routing loops.',
        'ISP1 addressing and all other assigned VLSM subnets remain unchanged.',
      ],
      primaryDeviceIds: ['R1', 'R2', 'ISP1'],
    },
    faults: [
      {
        id: 'fault-r1-wan-vlsm-mask',
        title: 'R1 WAN uplink configured with /29 instead of /30 mask',
        deviceIds: ['R1'],
        topicId: 'ccna-ipv4-subnetting-vlsm',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            section: 'interface GigabitEthernet0/0',
            match: '^ip address 203\\.0\\.113\\.1 255\\.255\\.255\\.252$',
            value: 'ip address 203.0.113.1 255.255.255.248',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R1',
          section: 'interface GigabitEthernet0/0',
          pattern: '^ip address 203\\.0\\.113\\.1 255\\.255\\.255\\.252$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^C\\s+203\\.0\\.113\\.0/30 is directly connected, GigabitEthernet0/0$',
                replace: 'C        203.0.113.0/29 is directly connected, GigabitEthernet0/0',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show interfaces gigabitethernet0/0$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*Internet address is 203\\.0\\.113\\.1/30$',
                replace: '  Internet address is 203.0.113.1/29',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 198\\.51\\.100\\.10$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 198.51.100.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 198\\.51\\.100\\.10$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 198.51.100.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 198\\.51\\.100\\.10$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 198.51.100.10
  1  *  *  *
  2  *  *  *`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%SYS-5-CONFIG_I: Configured from console by console\n%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/0, changed state to up',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'interface GigabitEthernet0/0',
            'ip address 203.0.113.1 255.255.255.252',
            'end',
          ],
        },
        rootCause:
          'R1 WAN interface GigabitEthernet0/0 was configured with a /29 mask (255.255.255.248) instead of the assigned /30 mask (255.255.255.252), overlapping adjacent provider /30 space (203.0.113.4/30) and triggering ISP transit prefix-policy drops (with broadcast disagreement 203.0.113.7 vs 203.0.113.3 as a secondary defect).',
        verificationCommand: 'ping 198.51.100.10',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'Point-to-point WAN links should use a /30 (255.255.255.252, 2 usable host addresses) as allocated by the ISP. On plain Ethernet, 203.0.113.1/29 and 203.0.113.2/30 could still ARP for unicast, so the transit outage here is driven by ISP prefix-policy enforcement and overlap with adjacent carrier space (203.0.113.4/30), alongside directed-broadcast disagreement (203.0.113.7 vs 203.0.113.3).',
      },
      {
        id: 'fault-r2-lan-vlsm-mask',
        title: 'R2 server LAN interface configured with /29 instead of /26 mask',
        deviceIds: ['R2'],
        topicId: 'ccna-ipv4-subnetting-vlsm',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/1',
            match: '^ip address 10\\.1\\.1\\.1 255\\.255\\.255\\.192$',
            value: 'ip address 10.1.1.1 255.255.255.248',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R2',
          section: 'interface GigabitEthernet0/1',
          pattern: '^ip address 10\\.1\\.1\\.1 255\\.255\\.255\\.192$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^C\\s+10\\.1\\.1\\.0/26 is directly connected, GigabitEthernet0/1$',
                replace: 'C     10.1.1.0/29 is directly connected, GigabitEthernet0/1',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 10\\.1\\.1\\.10$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.1\\.1\\.10$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'SW1',
            commandPattern: '^ping 10\\.1\\.1\\.10$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.1\\.1\\.10$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.1.1.10
  1 10.1.12.2 1 msec 1 msec 1 msec
  2 10.1.12.1 2 msec 2 msec 2 msec
  3 10.1.12.2 2 msec 2 msec 2 msec
  4 10.1.12.1 3 msec 3 msec 3 msec`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ntp associations$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\*~10\\.1\\.1\\.10\\s+\\.GPS\\.',
                replace: ' ~10.1.1.10       .INIT.          16      -     64     0  0.000   0.000 16.000',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ntp associations$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\*~10\\.1\\.1\\.10\\s+\\.GPS\\.',
                replace: ' ~10.1.1.10       .INIT.          16      -     64     0  0.000   0.000 16.000',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ntp status$',
            mode: 'replace',
            output: `Clock is unsynchronized, stratum 16, no reference clock
nominal freq is 250.0000 Hz, actual freq is 250.0000 Hz, precision is 2**10`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ntp status$',
            mode: 'replace',
            output: `Clock is unsynchronized, stratum 16, no reference clock
nominal freq is 250.0000 Hz, actual freq is 250.0000 Hz, precision is 2**10`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%NTP-5-PEERSYNC: NTP synced to peer 10.1.1.10 (stratum 2)',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'interface GigabitEthernet0/1',
            'ip address 10.1.1.1 255.255.255.192',
            'end',
          ],
        },
        rootCause:
          'R2 server LAN interface GigabitEthernet0/1 was assigned a /29 mask (255.255.255.248, valid hosts 10.1.1.1-10.1.1.6) instead of /26 (255.255.255.192, valid hosts 10.1.1.1-10.1.1.62), placing server 10.1.1.10 outside the connected subnet and creating a routing loop with R1.',
        verificationCommand: 'ping 10.1.1.10',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'With 10.1.1.0/29 configured on R2 GigabitEthernet0/1, R2 treats only 10.1.1.1 through 10.1.1.6 as locally connected. Traffic destined to server 10.1.1.10 matches R2 default route 0.0.0.0/0 back to R1 (10.1.12.1), while R1 static route 10.1.1.0/26 sends it straight back to R2 (10.1.12.2), forming a forwarding loop. Updating R2 GigabitEthernet0/1 to 255.255.255.192 (/26) matches the assigned server site block and R1 DHCP/ACL/route definitions.',
      },
    ],
    constraintChecks: [
      {
        id: 'preserve-isp1-wan-ip',
        description: 'Do not renumber ISP1 GigabitEthernet0/0.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'ISP1',
          section: 'interface GigabitEthernet0/0',
          pattern: '^ip address 203\\.0\\.113\\.2 255\\.255\\.255\\.252$',
        },
      },
      {
        id: 'preserve-r1-p2p-ip',
        description: 'Preserve the assigned 10.1.12.0/30 addressing on R1 GigabitEthernet0/2.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          section: 'interface GigabitEthernet0/2',
          pattern: '^ip address 10\\.1\\.12\\.1 255\\.255\\.255\\.252$',
        },
      },
      {
        id: 'preserve-r1-lan-ip',
        description: 'Preserve the assigned 10.1.0.0/24 addressing on R1 GigabitEthernet0/1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          section: 'interface GigabitEthernet0/1',
          pattern: '^ip address 10\\.1\\.0\\.1 255\\.255\\.255\\.0$',
        },
      },
      {
        id: 'preserve-r1-server-static',
        description: 'Do not modify R1 static route for 10.1.1.0/26.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          pattern: '^ip route 10\\.1\\.1\\.0 255\\.255\\.255\\.192 10\\.1\\.12\\.2$',
        },
      },
      {
        id: 'preserve-r2-p2p-ip',
        description: 'Preserve the assigned 10.1.12.0/30 addressing on R2 GigabitEthernet0/0.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R2',
          section: 'interface GigabitEthernet0/0',
          pattern: '^ip address 10\\.1\\.12\\.2 255\\.255\\.255\\.252$',
        },
      },
    ],
    progressiveHints: [
      'Compare the connected prefix lengths installed on R1 and R2 against the topology zone labels and ISP1/DHCP pool allocations.',
      'Run `show ip route` on both R1 and R2, and check `show interfaces gigabitethernet0/0` on R1 to inspect the exact CIDR mask on each link.',
      'Calculate the valid host range for the mask currently on R2 GigabitEthernet0/1 (does it include 10.1.1.10?) and align R1 GigabitEthernet0/0 back to the ISP-assigned /30 mask.',
    ],
  },

  {
    id: 'ts-ccna-ipv6-addr-l1',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-ipv6-addressing'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 8,
    baseTopologyId: 'golden-assurance-auto',
    title: 'Branch Client IPv6 Connectivity and Address Assignment Failure',
    ticket: {
      scenario:
        'Branch users behind router R2 report normal IPv4 access and monitoring remains green over IPv4. However, dual-stack hosts on the branch LAN cannot obtain IPv6 global unicast addresses or communicate with management server NMS1 (2001:db8:99:0::10) over IPv6, and NMS1 lists zero active IPv6 DHCP bindings for the branch prefix.',
      reportedSymptoms: [
        'Branch hosts on R2 GigabitEthernet0/1 do not receive IPv6 Router Advertisements or default gateway discovery.',
        'IPv6 reachability between R2 branch LAN (2001:db8:99:20::1) and NMS1 (2001:db8:99:0::10) fails completely.',
        'NMS1 reports no active IPv6 DHCP bindings for 2001:db8:99:20::/64 while IPv4 DHCP and OSPF continue operating normally.',
      ],
      constraints: [
        'Do not modify IPv4 OSPF configuration on R2.',
        'Do not alter existing IPv4 interface addressing on R2.',
      ],
      successCriteria: [
        'R2 forwards IPv6 packets between GigabitEthernet0/1 and GigabitEthernet0/0 using its configured IPv6 default route.',
        'R2 resumes sending Router Advertisements on GigabitEthernet0/1 and branch IPv6 clients obtain leases from NMS1.',
        'IPv4 OSPF and interface addressing remain untouched.',
      ],
      primaryDeviceIds: ['R2', 'NMS1'],
    },
    faults: [
      {
        id: 'fault-r2-ipv6-unicast-routing-off',
        title: 'IPv6 unicast routing is not enabled on R2',
        deviceIds: ['R2'],
        topicId: 'ccna-ipv6-addressing',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'R2',
            match: '^ipv6 unicast-routing$',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              pattern: '^ipv6 unicast-routing$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              pattern: '^no ipv6 unicast-routing$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'NMS1',
            commandPattern: '^show ipv6 dhcp binding$',
            mode: 'replace',
            output: '% No active IPv6 DHCP bindings.',
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ipv6 route$',
            mode: 'replace',
            output: `IPv6 Routing Table - default - 0 entries`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ipv6 interface (?:gigabitethernet|gi)0/1$',
            mode: 'replace',
            output: `GigabitEthernet0/1 is up, line protocol is up
  IPv6 is enabled, link-local address is FE80::2
  Global unicast address(es):
    2001:DB8:99:20::1, subnet is 2001:DB8:99:20::/64
  Joined group address(es):
    FF02::1
    FF02::1:FF00:1
    FF02::1:FF00:2
  MTU is 1500 bytes
  Hosts use stateless autoconfig for addresses.`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 2001:db8:99:0::10$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 2001:DB8:99:0::10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'NMS1',
            commandPattern: '^ping 2001:db8:99:20::1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 2001:DB8:99:20::1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%IPV6-5-ROUTING: IPv6 unicast routing enabled; Router Advertisements active on GigabitEthernet0/1',
        },
        fixCommands: {
          R2: ['configure terminal', 'ipv6 unicast-routing', 'end'],
        },
        rootCause:
          'Global IPv6 packet forwarding (`ipv6 unicast-routing`) was absent from R2, leaving interfaces with valid IPv6 addresses while preventing R2 from joining the All-Routers multicast group (FF02::2), sending Router Advertisements, forwarding IPv6 traffic, or installing static IPv6 routes.',
        verificationCommand: 'ping 2001:db8:99:0::10',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'On Cisco IOS/IOS-XE routers, assigning IPv6 addresses to interfaces enables host-level IPv6 only—it does NOT enable routing or Router Advertisements. Without `ipv6 unicast-routing` in global configuration, the router never joins `FF02::2`, never sends RAs for SLAAC/DHCPv6 discovery on GigabitEthernet0/1, and does not forward transit IPv6 packets or install static IPv6 routes into the RIB.',
      },
    ],
    constraintChecks: [
      {
        id: 'preserve-r2-ospf',
        description: 'Do not modify IPv4 OSPF configuration on R2.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'router ospf 1',
              pattern: '^network 10\\.99\\.12\\.0 0\\.0\\.0\\.3 area 0$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'router ospf 1',
              pattern: '^network 10\\.99\\.20\\.0 0\\.0\\.0\\.255 area 0$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'router ospf 1',
              pattern: '^passive-interface GigabitEthernet0/1$',
            },
          ],
        },
      },
      {
        id: 'preserve-r2-ipv4-addrs',
        description: 'Do not modify existing IPv4 interface addressing on R2.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip address 10\\.99\\.12\\.2 255\\.255\\.255\\.252$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip address 10\\.99\\.20\\.1 255\\.255\\.255\\.0$',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'IPv4 works end to end and R2 interfaces already display valid IPv6 addresses, so focus on R2 IPv6 routing behavior.',
      'Check `show ipv6 route` and `show ipv6 interface gigabitethernet0/1` on R2 (look closely at joined multicast groups and whether `FF02::2` appears).',
      'Enable global IPv6 packet forwarding on R2 so the router participates as a router rather than an IPv6 host.',
    ],
  },

  {
    id: 'ts-ccna-wireless-fund-l1',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-wireless-fundamentals'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 8,
    baseTopologyId: 'golden-campus-l2',
    title: 'Floor 1 Wireless SSID Unavailable and Clients Unable to Associate',
    ticket: {
      scenario:
        'Employees on Floor 1 report that the CORP-WIFI wireless SSID is no longer broadcasting and laptops cannot associate. Wired workstations connected to access switch ASW1 work normally, and wireless controller WLC1 remains reachable on management VLAN 99 with its WLAN profile in the UP state.',
      reportedSymptoms: [
        'Access point AP1 on Floor 1 is no longer listed as registered on WLC1.',
        'ASW1 detects no CDP or LLDP neighbor on FastEthernet0/2, and the physical link remains down.',
        'Wired access port FastEthernet0/1 on ASW1 and controller management on WLC1 are unaffected.',
      ],
      constraints: [
        'Keep AP1 attached to switchport FastEthernet0/2 on ASW1.',
        'Preserve VLAN 99 as the native management VLAN and VLAN 30/99 trunking on FastEthernet0/2.',
      ],
      successCriteria: [
        'AP1 powers on and establishes link/neighbor discovery on ASW1 FastEthernet0/2.',
        'WLC1 lists AP1 as Registered on management VLAN 99.',
        'CORP-WIFI remains enabled and FastEthernet0/2 retains its VLAN 30/99 trunk settings.',
      ],
      primaryDeviceIds: ['ASW1', 'WLC1'],
    },
    faults: [
      {
        id: 'fault-asw1-ap-poe-disabled',
        title: 'Inline power delivery disabled on ASW1 AP uplink FastEthernet0/2',
        deviceIds: ['ASW1'],
        topicId: 'ccna-wireless-fundamentals',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'ASW1',
            section: 'interface FastEthernet0/2',
            match: '^power inline auto$',
            value: 'power inline never',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface FastEthernet0/2',
              pattern: '^power inline never$',
            },
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface FastEthernet0/2',
              pattern:
                '^power inline (?:auto|static)(?:\\s+max\\s+(?:15[4-9]\\d{2}|1[6-9]\\d{3}|[2-9]\\d{4}|\\d{6,}))?$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show power inline$',
            mode: 'replace',
            output: `Available:370.0(w)  Used:0.0(w)  Remaining:370.0(w)

Interface Admin  Oper       Power   Device              Class Max
                            (Watts)
--------- ------ ---------- ------- ------------------- ----- ----
Fa0/1     auto   off        0.0     n/a                 n/a   30.0
Fa0/2     off    off        0.0     n/a                 n/a   30.0`,
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show ip interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^FastEthernet0/2\\s+unassigned\\s+YES unset\\s+up\\s+up$',
                replace: 'FastEthernet0/2        unassigned      YES unset  down                  down',
              },
            ],
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show interfaces trunk$',
            mode: 'replace',
            output: `Port        Mode             Encapsulation  Status        Native vlan
Gi0/3       on               802.1q         trunking      99
Po2         on               802.1q         trunking      99

Port        Vlans allowed on trunk
Gi0/3       10,20,30,99
Po2         10,20,30,99

Port        Vlans in spanning tree forwarding state and not pruned
Gi0/3       30
Po2         10,20,99`,
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.1100
             Cost        3
             Port        66 (Port-channel2)
  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     0011.2233.2000

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Fa0/1               Desg FWD 19        128.1    P2p Edge
Gi0/3               Altn BLK 4         128.27   P2p
Po2                 Root FWD 3         128.66   P2p

VLAN0030
  Spanning tree enabled protocol rstp
  Root ID    Priority    24606
             Address     0011.2233.1200
             Cost        4
             Port        27 (GigabitEthernet0/3)
  Bridge ID  Priority    32798  (priority 32768 sys-id-ext 30)
             Address     0011.2233.2000

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi0/3               Root FWD 4         128.27   P2p
Po2                 Altn BLK 3         128.66   P2p`,
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show cdp neighbors$',
            mode: 'replace',
            output: `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
DSW1             Gig 0/1           155              R S I WS-C3650  Gig 1/0/3
DSW1             Gig 0/2           155              R S I WS-C3650  Gig 1/0/4
DSW2             Gig 0/3           152              R S I WS-C3650  Gig 1/0/3`,
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show lldp neighbors$',
            mode: 'replace',
            output: `Device ID           Local Intf     Hold-time  Capability      Port ID
DSW1                Gi0/1          120        B,R             Gi1/0/3
DSW2                Gi0/3          120        B,R             Gi1/0/3`,
          },
          {
            deviceId: 'WLC1',
            commandPattern: '^show ap summary$',
            mode: 'replace',
            output: `Number of APs: 0`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'ASW1',
          message:
            '%ILPOWER-5-POWER_GRANTED: Interface Fa0/2: Power granted\n%LINK-3-UPDOWN: Interface FastEthernet0/2, changed state to up',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'interface FastEthernet0/2',
            'no power inline never',
            'power inline auto',
            'end',
          ],
        },
        rootCause:
          'ASW1 FastEthernet0/2 had `power inline never` configured, turning off IEEE 802.3af/at PoE delivery to lightweight access point AP1 so the AP remained unpowered and unregistered on WLC1.',
        verificationCommand: 'show power inline',
        verificationDeviceId: 'ASW1',
        debriefExplanation:
          'Lightweight access points such as the AIR-AP2802I typically rely on PoE (802.3af/at/bt) from their attached access switchport to boot and form a CAPWAP tunnel to the WLC. Because `power inline never` turns off inline power on FastEthernet0/2, the physical link stays down/down, no CDP/LLDP neighbor appears, and WLC1 shows zero registered APs even though the controller and WLAN profile are healthy. Setting `power inline auto` restores automatic PoE negotiation and brings AP1 back online.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-ap-native-vlan',
        description: 'Preserve VLAN 99 as the native management VLAN on ASW1 FastEthernet0/2.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'ASW1',
          section: 'interface FastEthernet0/2',
          pattern: '^switchport trunk native vlan 99$',
        },
      },
      {
        id: 'keep-ap-allowed-vlans',
        description: 'Preserve allowed VLANs 30,99 and trunk mode on ASW1 FastEthernet0/2.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface FastEthernet0/2',
              pattern: '^switchport trunk allowed vlan 30,99$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface FastEthernet0/2',
              pattern: '^switchport mode trunk$',
            },
          ],
        },
      },
      {
        id: 'keep-ap-port-up',
        description: 'Do not administratively shut down ASW1 FastEthernet0/2.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'ASW1',
          section: 'interface FastEthernet0/2',
          pattern: '^shutdown$',
        },
      },
    ],
    progressiveHints: [
      'Confirm WLC1 status first (`show ap summary` and `show wlan summary`), then trace Layer 1/2 connectivity to AP1 on ASW1 FastEthernet0/2.',
      'Check `show power inline` and `show ip interface brief` on ASW1 to see why the attached AP is not powering up or forming a link.',
      'Re-enable automatic inline power delivery on ASW1 FastEthernet0/2 while keeping its trunk VLAN configuration intact.',
    ],
  },
];
