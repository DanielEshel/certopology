import type { TroubleshootingLabDefinition } from '../../../types/troubleshooting-lab';

export const CCNA_BATCH_2_LABS: TroubleshootingLabDefinition[] = [
  {
    id: 'ts-ccna-vlans-trunk-l1',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-vlans-trunking'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 8,
    baseTopologyId: 'golden-campus-l2',
    title: 'IP Phones on Floor 1 Cannot Reach Their Default Gateway',
    ticket: {
      scenario:
        'Following overnight maintenance on the distribution layer, desk IP phones connected to access switch ASW1 on VLAN 20 (10.10.20.0/24) can no longer reach their default gateway (10.10.20.1) or register with the call control server. Workstations connected to the same access port on VLAN 10, wireless users on VLAN 30, and remote SSH management to ASW1 (10.10.99.10) continue operating normally.',
      reportedSymptoms: [
        'All IP phones connected to ASW1 FastEthernet0/1 fail to reach 10.10.20.1 and lose registration.',
        'Workstations on VLAN 10 connected through the same ASW1 port continue accessing internal and routed subnets normally.',
        'Wireless clients on VLAN 30 and switch management traffic on VLAN 99 are unaffected.',
      ],
      constraints: [
        'Restore only the required campus VLANs (10, 20, 30, 99) on the distribution uplink; do not permit unnecessary VLANs or `all`.',
        'Do not alter the existing EtherChannel setup or spanning-tree root placement.',
      ],
      successCriteria: [
        'VLAN 20 traffic passes cleanly across the primary uplink between ASW1 and DSW1.',
        'Only campus VLANs 10, 20, 30, and 99 are permitted across the primary ASW1–DSW1 distribution uplink.',
      ],
      primaryDeviceIds: ['ASW1', 'DSW1'],
    },
    faults: [
      {
        id: 'fault-dsw1-po2-vlan20-pruned',
        title: 'VLAN 20 Omitted from DSW1 Port-channel2 Allowed List',
        deviceIds: ['DSW1', 'ASW1'],
        topicId: 'ccna-vlans-trunking',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'DSW1',
            section: 'interface Port-channel2',
            match: '^switchport trunk allowed vlan 10,20,30,99$',
            value: 'switchport trunk allowed vlan 10,30,99',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'DSW1',
              section: 'interface Port-channel2',
              pattern: '^switchport trunk allowed vlan remove .*\\b20\\b',
            },
            {
              type: 'any',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'DSW1',
                  section: 'interface Port-channel2',
                  pattern: '^switchport trunk allowed vlan 10,20,30,99$',
                },
                {
                  type: 'line-present',
                  deviceId: 'DSW1',
                  section: 'interface Port-channel2',
                  pattern: '^switchport trunk allowed vlan add 20$',
                },
                {
                  type: 'line-present',
                  deviceId: 'DSW1',
                  section: 'interface Port-channel2',
                  pattern:
                    '^switchport trunk allowed vlan (?=.*\\b10\\b)(?=.*\\b20\\b)(?=.*\\b30\\b)(?=.*\\b99\\b)(?:10|20|30|99)(?:,(?:10|20|30|99))*$',
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'DSW1',
            commandPattern: '^show interfaces trunk$',
            mode: 'replace',
            output: `Port        Mode             Encapsulation  Status        Native vlan
Po1         on               802.1q         trunking      99
Po2         on               802.1q         trunking      99

Port        Vlans allowed on trunk
Po1         10,20,30,99
Po2         10,30,99

Port        Vlans allowed and active in management domain
Po1         10,20,30,99
Po2         10,30,99

Port        Vlans in spanning tree forwarding state and not pruned
Po1         10,20,30,99
Po2         10,30,99`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'DSW1',
          message:
            '%LINEPROTO-5-UPDOWN: Line protocol on Interface Vlan20, state verified forwarding on Port-channel2',
        },
        fixCommands: {
          DSW1: [
            'configure terminal',
            'interface Port-channel2',
            'switchport trunk allowed vlan 10,20,30,99',
            'end',
          ],
        },
        rootCause:
          'DSW1 Port-channel2 only permitted VLANs 10, 30, and 99 on the 802.1Q trunk to ASW1, dropping tagged VLAN 20 data frames and per-VLAN Rapid-PVST+ BPDUs on that trunk while VLANs 10, 30, and 99 remained unaffected. Because Rapid-PVST+ runs a separate spanning-tree instance per VLAN, omitting VLAN 20 breaks primary-path forwarding on Po2 rather than relying on an alternate port staying statically blocked.',
        verificationDeviceId: 'DSW1',
        verificationCommand: 'show interfaces trunk',
        debriefExplanation:
          'Always verify allowed VLAN lists on both ends of an 802.1Q trunk. Even when ASW1 Port-channel2 permits and forwards VLAN 20, DSW1 drops tagged frames and VLAN 20 Rapid-PVST+ BPDUs omitted from its own allowed list. In real Rapid-PVST+ operation, per-VLAN BPDUs can still arrive over an alternate allowed path (such as ASW1 GigabitEthernet0/3 toward DSW2), so Gi0/3 does not remain permanently BLK when Po2 stops passing VLAN 20 BPDUs. Restoring VLAN 20 with either `switchport trunk allowed vlan add 20` or `switchport trunk allowed vlan 10,20,30,99` restores normal primary-path voice forwarding without disrupting VLANs 10, 30, or 99.',
      },
    ],
    constraintChecks: [
      {
        id: 'constraint-no-all-vlans',
        description: 'Do not permit all VLANs or unnecessary VLANs on DSW1 Port-channel2.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'DSW1',
              section: 'interface Port-channel2',
              pattern: '^switchport trunk allowed vlan all$',
            },
            {
              type: 'line-present',
              deviceId: 'DSW1',
              section: 'interface Port-channel2',
              pattern:
                '^switchport trunk allowed vlan (?!add\\s+20$)(?!(?:10|20|30|99)(?:,(?:10|20|30|99))*$)',
            },
          ],
        },
      },
      {
        id: 'constraint-preserve-other-vlans',
        description: 'Do not drop VLAN 10, 30, or 99 from DSW1 Port-channel2.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'DSW1',
              section: 'interface Port-channel2',
              pattern: '^switchport trunk allowed vlan .*\\b10\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'DSW1',
              section: 'interface Port-channel2',
              pattern: '^switchport trunk allowed vlan .*\\b30\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'DSW1',
              section: 'interface Port-channel2',
              pattern: '^switchport trunk allowed vlan .*\\b99\\b',
            },
          ],
        },
      },
      {
        id: 'constraint-preserve-stp-root',
        description: 'Do not alter spanning-tree root placement on DSW1 or DSW2.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'DSW1',
              pattern: '^spanning-tree vlan 10,20,99 root primary$',
            },
            {
              type: 'line-absent',
              deviceId: 'DSW1',
              pattern: '^spanning-tree vlan 30 root secondary$',
            },
            {
              type: 'line-absent',
              deviceId: 'DSW2',
              pattern: '^spanning-tree vlan 30 root primary$',
            },
            {
              type: 'line-absent',
              deviceId: 'DSW2',
              pattern: '^spanning-tree vlan 10,20,99 root secondary$',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'ASW1 shows VLAN 10 and 20 assigned properly on FastEthernet0/1 and is reachable on VLAN 99. Compare the Layer 2 uplink configuration on both ends between ASW1 and DSW1.',
      'Run `show interfaces trunk` on both ASW1 and DSW1, paying close attention to Port-channel2.',
      'DSW1 Port-channel2 does not permit VLAN 20. Add VLAN 20 back to Port-channel2 on DSW1 while keeping VLANs 10, 30, and 99 intact (and avoiding `all`).',
    ],
  },
  {
    id: 'ts-ccna-cdp-lldp-lacp-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-cdp-lldp-etherchannel'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 14,
    baseTopologyId: 'golden-campus-l2',
    title: 'Distribution Inter-Switch Link Down and Redundant Uplink Unmapped',
    ticket: {
      scenario:
        'Network monitoring raised an alert that the aggregated inter-switch link between DSW1 and DSW2 is down, and routing and gateway-redundancy peers between the two distribution switches are no longer adjacent. In addition, automated topology mapping cannot see neighbor details across the redundant link connecting ASW1 and DSW2, and spanning-tree logs report inconsistent untagged frame handling on that access-to-distribution path.',
      reportedSymptoms: [
        'DSW1 and DSW2 report their aggregated bundle (Port-channel1) is down with member ports unable to form a channel.',
        'OSPF and HSRP peer status between DSW1 and DSW2 over VLAN 99 is disrupted (both switches claim the primary gateway role).',
        'Neighbor discovery protocols report no peer across the redundant GigabitEthernet0/3 link between ASW1 and DSW2.',
        'ASW1 GigabitEthernet0/3 is blocked by spanning-tree consistency protection and is not forwarding traffic normally.',
      ],
      constraints: [
        'Keep IEEE 802.3ad LACP dynamic negotiation active on Port-channel1 — do not hardcode static mode `on` or switch to PAgP.',
        'Preserve campus native VLAN 99 across distribution and access trunks — do not modify DSW2 GigabitEthernet1/0/3.',
      ],
      successCriteria: [
        'Port-channel1 bundles both GigabitEthernet1/0/1 and GigabitEthernet1/0/2 using LACP between DSW1 and DSW2.',
        'OSPF adjacency and HSRP standby roles recover between DSW1 and DSW2.',
        'The redundant ASW1–DSW2 uplink clears its spanning-tree inconsistency block and reports bidirectional neighbor visibility in topology mapping.',
      ],
      primaryDeviceIds: ['DSW1', 'DSW2', 'ASW1'],
    },
    faults: [
      {
        id: 'fault-po1-lacp-passive-passive',
        title: 'Port-channel1 Both Peers Configured for LACP Passive Mode',
        deviceIds: ['DSW1', 'DSW2'],
        topicId: 'ccna-cdp-lldp-etherchannel',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'DSW1',
            section: 'interface GigabitEthernet1/0/1',
            match: '^channel-group 1 mode active$',
            value: 'channel-group 1 mode passive',
          },
          {
            action: 'replace-line',
            deviceId: 'DSW1',
            section: 'interface GigabitEthernet1/0/2',
            match: '^channel-group 1 mode active$',
            value: 'channel-group 1 mode passive',
          },
          {
            action: 'replace-line',
            deviceId: 'DSW2',
            section: 'interface GigabitEthernet1/0/1',
            match: '^channel-group 1 mode active$',
            value: 'channel-group 1 mode passive',
          },
          {
            action: 'replace-line',
            deviceId: 'DSW2',
            section: 'interface GigabitEthernet1/0/2',
            match: '^channel-group 1 mode active$',
            value: 'channel-group 1 mode passive',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'any',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'DSW1',
                  section: 'interface GigabitEthernet1/0/1',
                  pattern: '^channel-group 1 mode active$',
                },
                {
                  type: 'line-present',
                  deviceId: 'DSW2',
                  section: 'interface GigabitEthernet1/0/1',
                  pattern: '^channel-group 1 mode active$',
                },
              ],
            },
            {
              type: 'any',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'DSW1',
                  section: 'interface GigabitEthernet1/0/2',
                  pattern: '^channel-group 1 mode active$',
                },
                {
                  type: 'line-present',
                  deviceId: 'DSW2',
                  section: 'interface GigabitEthernet1/0/2',
                  pattern: '^channel-group 1 mode active$',
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'DSW1',
            commandPattern: '^show etherchannel summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^1\\s+Po1\\(SU\\)\\s+LACP',
                replace: '1      Po1(SD)         LACP      Gi1/0/1(I)  Gi1/0/2(I)',
              },
            ],
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show etherchannel summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^1\\s+Po1\\(SU\\)\\s+LACP',
                replace: '1      Po1(SD)         LACP      Gi1/0/1(I)  Gi1/0/2(I)',
              },
            ],
          },
          {
            deviceId: 'DSW1',
            commandPattern: '^show interfaces trunk$',
            mode: 'replace',
            output: `Port        Mode             Encapsulation  Status        Native vlan
Po2         on               802.1q         trunking      99

Port        Vlans allowed on trunk
Po2         10,20,30,99

Port        Vlans allowed and active in management domain
Po2         10,20,30,99

Port        Vlans in spanning tree forwarding state and not pruned
Po2         10,20,30,99`,
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show interfaces trunk$',
            mode: 'replace',
            output: `Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/3     on               802.1q         trunking      99
Gi1/0/10    on               802.1q         trunking      99

Port        Vlans allowed on trunk
Gi1/0/3     10,20,30,99
Gi1/0/10    30,99`,
          },
          {
            deviceId: 'DSW1',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.1100
             This bridge is the root
  Bridge ID  Priority    24586  (priority 24576 sys-id-ext 10)
             Address     0011.2233.1100

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Po2                 Desg FWD 3         128.66   P2p

VLAN0030
  Spanning tree enabled protocol rstp
  Root ID    Priority    24606
             Address     0011.2233.1200
             Cost        7
             Port        66 (Port-channel2)
  Bridge ID  Priority    28702  (priority 28672 sys-id-ext 30)
             Address     0011.2233.1100

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Po2                 Root FWD 3         128.66   P2p`,
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.1100
             Cost        7
             Port        3 (GigabitEthernet1/0/3)
  Bridge ID  Priority    28682  (priority 28672 sys-id-ext 10)
             Address     0011.2233.1200

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/3             Root FWD 4         128.3    P2p

VLAN0030
  Spanning tree enabled protocol rstp
  Root ID    Priority    24606
             Address     0011.2233.1200
             This bridge is the root
  Bridge ID  Priority    24606  (priority 24576 sys-id-ext 30)
             Address     0011.2233.1200

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/3             Desg FWD 4         128.3    P2p
Gi1/0/10            Desg FWD 4         128.10   P2p`,
          },
          {
            deviceId: 'DSW1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^O\\s+10\\.255\\.10\\.12/32\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show ip route$',
            mode: 'replace',
            output: `Gateway of last resort is not set

C     10.10.10.0/24 is directly connected, Vlan10
C     10.10.20.0/24 is directly connected, Vlan20
C     10.10.30.0/24 is directly connected, Vlan30
C     10.10.99.0/24 is directly connected, Vlan99
C     10.255.10.12/32 is directly connected, Loopback0`,
          },
          {
            deviceId: 'DSW1',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.10\\.12\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'replace',
            output: `Neighbor ID     Pri   State           Dead Time   Address         Interface`,
          },
          {
            deviceId: 'DSW1',
            commandPattern: '^show standby brief$',
            mode: 'replace',
            output: `                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl10        10   110 P Active  local           unknown         10.10.10.1
Vl20        20   110 P Active  local           unknown         10.10.20.1
Vl30        30   100 P Active  local           unknown         10.10.30.1
Vl99        99   110 P Active  local           unknown         10.10.99.1`,
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show standby brief$',
            mode: 'replace',
            output: `                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl10        10   100 P Active  local           unknown         10.10.10.1
Vl20        20   100 P Active  local           unknown         10.10.20.1
Vl30        30   110 P Active  local           unknown         10.10.30.1
Vl99        99   100 P Active  local           unknown         10.10.99.1`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'DSW1',
          message:
            '%EC-5-BUNDLE: Interface GigabitEthernet1/0/1, GigabitEthernet1/0/2 joined port-channel Port-channel1',
        },
        fixCommands: {
          DSW1: [
            'configure terminal',
            'interface GigabitEthernet1/0/1',
            'channel-group 1 mode active',
            'interface GigabitEthernet1/0/2',
            'channel-group 1 mode active',
            'end',
          ],
        },
        rootCause:
          'Both DSW1 and DSW2 had GigabitEthernet1/0/1 and GigabitEthernet1/0/2 set to `channel-group 1 mode passive`. Because passive LACP interfaces only listen for LACPDUs and never initiate negotiation, Port-channel1 stayed down `(SD)` with member ports stuck stand-alone `(I)`.',
        verificationDeviceId: 'DSW1',
        verificationCommand: 'show etherchannel summary',
        debriefExplanation:
          'IEEE 802.3ad LACP requires at least one side to be `active` to initiate LACPDU negotiation; `passive`/`passive` will never form a bundle. Configuring `mode active` on each member link on DSW1 or DSW2 (including mixed per-link peers) restores `Po1(SU)` and re-establishes OSPF and HSRP across the distribution layer without resorting to static `mode on`.',
      },
      {
        id: 'fault-asw1-gi03-native-and-discovery',
        title: 'ASW1 Gi0/3 Native VLAN Drift and Disabled Neighbor Discovery',
        deviceIds: ['ASW1', 'DSW2'],
        topicId: 'ccna-cdp-lldp-etherchannel',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'ASW1',
            section: 'interface GigabitEthernet0/3',
            match: '^switchport trunk native vlan 99$',
            value: 'switchport trunk native vlan 1',
          },
          {
            action: 'add-line',
            deviceId: 'ASW1',
            section: 'interface GigabitEthernet0/3',
            afterMatch: '^switchport mode trunk$',
            value: 'no cdp enable',
          },
          {
            action: 'add-line',
            deviceId: 'ASW1',
            section: 'interface GigabitEthernet0/3',
            afterMatch: '^no cdp enable$',
            value: 'no lldp transmit',
          },
          {
            action: 'add-line',
            deviceId: 'ASW1',
            section: 'interface GigabitEthernet0/3',
            afterMatch: '^no lldp transmit$',
            value: 'no lldp receive',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/3',
              pattern: '^switchport trunk native vlan 99$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/3',
              pattern: '^no cdp enable$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/3',
              pattern: '^no lldp transmit$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/3',
              pattern: '^no lldp receive$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show interfaces trunk$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Gi0/3\\s+on\\s+802\\.1q\\s+trunking\\s+99$',
                replace: 'Gi0/3       on               802.1q         trunking      1',
              },
            ],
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
            deviceId: 'DSW2',
            commandPattern: '^show cdp neighbors$',
            mode: 'replace',
            output: `Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
DSW1             Gig 1/0/1         160              R S I WS-C3650  Gig 1/0/1
DSW1             Gig 1/0/2         160              R S I WS-C3650  Gig 1/0/2
WLC1             Gig 1/0/10        148              R H   C9800-CL  Gig 1`,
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
            commandPattern: '^show lldp neighbors$',
            mode: 'replace',
            output: `Device ID           Local Intf     Hold-time  Capability      Port ID
DSW1                Gi1/0/1        120        B,R             Gi1/0/1
WLC1                Gi1/0/10       120        B,W             Gi1`,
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
Gi0/3               Desg BKN*4         128.27   P2p *PVID_Inc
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
Gi0/3               Desg BKN*4         128.27   P2p *PVID_Inc
Po2                 Root FWD 3         128.66   P2p`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'ASW1',
          message:
            '%SPANTREE-2-UNBLOCK_CONSIST_PORT: Unblocking GigabitEthernet0/3 on VLAN0099. Port consistency restored.',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'interface GigabitEthernet0/3',
            'switchport trunk native vlan 99',
            'cdp enable',
            'lldp transmit',
            'lldp receive',
            'end',
          ],
        },
        rootCause:
          'ASW1 GigabitEthernet0/3 was set to native VLAN 1 instead of 99 (causing a PVID inconsistency block against DSW2 GigabitEthernet1/0/3), and both CDP and LLDP were disabled on the interface (`no cdp enable`, `no lldp transmit`, `no lldp receive`), blinding topology discovery on both peers.',
        verificationDeviceId: 'ASW1',
        verificationCommand: 'show lldp neighbors',
        debriefExplanation:
          'When CDP and LLDP are both disabled on an uplink, engineers lose immediate Layer 2 neighbor identification (including port IDs and CDP native VLAN mismatch warnings). Aligning ASW1 GigabitEthernet0/3 back to native VLAN 99 and re-enabling CDP and LLDP clears the STP `*PVID_Inc` block and restores topology visibility on both ASW1 and DSW2.',
      },
    ],
    constraintChecks: [
      {
        id: 'constraint-no-mode-on-po1',
        description: 'Do not use static EtherChannel mode `on` or PAgP on Port-channel1; keep LACP.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'DSW1',
              section: 'interface GigabitEthernet1/0/1',
              pattern: '^channel-group 1 mode (?:on|desirable|auto)$',
            },
            {
              type: 'line-present',
              deviceId: 'DSW1',
              section: 'interface GigabitEthernet1/0/2',
              pattern: '^channel-group 1 mode (?:on|desirable|auto)$',
            },
            {
              type: 'line-present',
              deviceId: 'DSW2',
              section: 'interface GigabitEthernet1/0/1',
              pattern: '^channel-group 1 mode (?:on|desirable|auto)$',
            },
            {
              type: 'line-present',
              deviceId: 'DSW2',
              section: 'interface GigabitEthernet1/0/2',
              pattern: '^channel-group 1 mode (?:on|desirable|auto)$',
            },
          ],
        },
      },
      {
        id: 'constraint-preserve-dsw2-native-99',
        description: 'Keep campus native VLAN 99 on DSW2 GigabitEthernet1/0/3.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'DSW2',
          section: 'interface GigabitEthernet1/0/3',
          pattern: '^switchport trunk native vlan 99$',
        },
      },
    ],
    progressiveHints: [
      'Check Layer 2 link aggregation on DSW1 and DSW2 (`Port-channel1`), and compare interface parameters plus discovery status on ASW1 GigabitEthernet0/3 versus DSW2 GigabitEthernet1/0/3.',
      'Run `show etherchannel summary` on DSW1 and DSW2, and `show interfaces trunk`, `show cdp neighbors`, and `show lldp neighbors` on ASW1.',
      'Set at least one peer of Port-channel1 (DSW1 Gi1/0/1–2 or DSW2 Gi1/0/1–2) to `channel-group 1 mode active`. On ASW1 Gi0/3, restore `switchport trunk native vlan 99`, `cdp enable`, `lldp transmit`, and `lldp receive`.',
    ],
  },
  {
    id: 'ts-ccna-rstp-stp-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-rstp-spanning-tree'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 14,
    baseTopologyId: 'golden-campus-l2',
    title: 'Suboptimal Campus L2 Forwarding Path and Unreachable Floor 1 Workstation',
    ticket: {
      scenario:
        'Users reported noticeable latency and traffic tromboning through the access closet for VLAN 10, 20, and 99 hosts — Layer 2 traffic between DSW1 and DSW2 appears to transit ASW1 instead of the distribution link. Separately, a workstation and IP phone on ASW1 FastEthernet0/1 lost link connectivity shortly after someone briefly plugged a desktop switch into the wall jack.',
      reportedSymptoms: [
        'For VLAN 10 (and VLANs 20 and 99), the distribution switches do not elect DSW1 as the active Layer 2 root.',
        'DSW2 forwards VLAN 10 traffic toward ASW1 over its single GigabitEthernet1/0/3 uplink rather than Port-channel1.',
        'ASW1 FastEthernet0/1 is currently down and the connected workstation and IP phone have no link.',
      ],
      constraints: [
        'Maintain Rapid-PVST+ mode across all switches — do not switch to MST or disable spanning-tree on any VLAN.',
        'Keep edge protection active on ASW1 FastEthernet0/1 (do not remove BPDU Guard).',
      ],
      successCriteria: [
        'DSW1 is once again the Rapid-PVST+ root bridge for VLANs 10, 20, and 99 with DSW2 forwarding via Port-channel1.',
        'ASW1 FastEthernet0/1 is restored to forwarding edge operation with fast transition and BPDU Guard enabled.',
      ],
      primaryDeviceIds: ['DSW1', 'DSW2', 'ASW1'],
    },
    faults: [
      {
        id: 'fault-asw1-stp-root-hijack',
        title: 'ASW1 Priority Override Hijacks Root Bridge for VLANs 10, 20, and 99',
        deviceIds: ['ASW1', 'DSW1', 'DSW2'],
        topicId: 'ccna-rstp-spanning-tree',
        configPatches: [
          {
            action: 'add-line',
            deviceId: 'ASW1',
            afterMatch: '^spanning-tree mode rapid-pvst$',
            value: 'spanning-tree vlan 10,20,99 priority 4096',
          },
        ],
        resolutionChecks: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              pattern: '^spanning-tree vlan 10,20,99 priority\\b',
            },
            {
              type: 'line-present',
              deviceId: 'ASW1',
              pattern:
                '^spanning-tree vlan 10,20,99 priority (?:32768|36864|40960|45056|49152|53248|57344|61440)$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    4106
             Address     0011.2233.2000
             This bridge is the root
  Bridge ID  Priority    4106   (priority 4096 sys-id-ext 10)
             Address     0011.2233.2000

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Fa0/1               Desg FWD 19        128.1    P2p Edge
Gi0/3               Desg FWD 4         128.27   P2p
Po2                 Desg FWD 3         128.66   P2p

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
Fa0/2               Desg FWD 19        128.2    P2p Edge
Gi0/3               Root FWD 4         128.27   P2p
Po2                 Altn BLK 3         128.66   P2p`,
          },
          {
            deviceId: 'DSW1',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    4106
             Address     0011.2233.2000
             Cost        3
             Port        66 (Port-channel2)
  Bridge ID  Priority    24586  (priority 24576 sys-id-ext 10)
             Address     0011.2233.1100

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Po1                 Desg FWD 3         128.65   P2p
Po2                 Root FWD 3         128.66   P2p

VLAN0030
  Spanning tree enabled protocol rstp
  Root ID    Priority    24606
             Address     0011.2233.1200
             Cost        3
             Port        65 (Port-channel1)
  Bridge ID  Priority    28702  (priority 28672 sys-id-ext 30)
             Address     0011.2233.1100

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Po1                 Root FWD 3         128.65   P2p
Po2                 Desg FWD 3         128.66   P2p`,
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    4106
             Address     0011.2233.2000
             Cost        4
             Port        3 (GigabitEthernet1/0/3)
  Bridge ID  Priority    28682  (priority 28672 sys-id-ext 10)
             Address     0011.2233.1200

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/3             Root FWD 4         128.3    P2p
Po1                 Altn BLK 3         128.65   P2p

VLAN0030
  Spanning tree enabled protocol rstp
  Root ID    Priority    24606
             Address     0011.2233.1200
             This bridge is the root
  Bridge ID  Priority    24606  (priority 24576 sys-id-ext 30)
             Address     0011.2233.1200

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/3             Desg FWD 4         128.3    P2p
Gi1/0/10            Desg FWD 4         128.10   P2p
Po1                 Desg FWD 3         128.65   P2p`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'DSW1',
          message:
            '%SPANTREE-5-ROOTCHANGE: Root Changed for vlan 10: New Root Port is none. This bridge is the root.',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'no spanning-tree vlan 10,20,99 priority',
            'end',
          ],
        },
        rootCause:
          'ASW1 carried an explicit `spanning-tree vlan 10,20,99 priority 4096`, overriding DSW1 (`root primary`, priority 24576). Because ASW1 became the root bridge, DSW2 selected its direct 1 Gbps link Gi1/0/3 (cost 4) over traversing DSW1 (cost 6), blocking Port-channel1 for VLANs 10, 20, and 99.',
        verificationDeviceId: 'DSW1',
        verificationCommand: 'show spanning-tree',
        debriefExplanation:
          'Root bridge placement governs Layer 2 path selection across the campus. Access switches should keep default priority (32768) so distribution switches using `root primary` (24576) and `root secondary` (28672) remain deterministic root bridges. Removing the priority override on ASW1 immediately restores optimal forwarding across Port-channel1 and Port-channel2.',
      },
      {
        id: 'fault-asw1-fa01-portfast-and-down',
        title: 'ASW1 Fa0/1 Missing PortFast and Disabled After BPDU Guard Trip',
        deviceIds: ['ASW1'],
        topicId: 'ccna-rstp-spanning-tree',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'ASW1',
            section: 'interface FastEthernet0/1',
            match: '^spanning-tree portfast$',
          },
          {
            action: 'replace-line',
            deviceId: 'ASW1',
            section: 'interface FastEthernet0/1',
            match: '^no shutdown$',
            value: 'shutdown',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface FastEthernet0/1',
              pattern: '^spanning-tree portfast(?:\\s+edge)?$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface FastEthernet0/1',
              pattern: '^shutdown$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show ip interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^FastEthernet0/1\\s+unassigned\\s+YES\\s+unset\\s+up\\s+up$',
                replace: 'FastEthernet0/1        unassigned      YES unset  administratively down down',
              },
            ],
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show port-security interface fastethernet0/1$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Port Status\\s*:\\s*Secure-up$',
                replace: 'Port Status                : Secure-down',
              },
            ],
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show spanning-tree$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Fa0/1\\s+Desg FWD',
                remove: true,
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'ASW1',
          message:
            '%LINK-3-UPDOWN: Interface FastEthernet0/1, changed state to up',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'interface FastEthernet0/1',
            'spanning-tree portfast',
            'no shutdown',
            'end',
          ],
        },
        rootCause:
          'ASW1 FastEthernet0/1 lacked `spanning-tree portfast` (used for immediate edge forwarding on workstation/IP phone ports) and remained administratively shut down after interface-level BPDU Guard (`spanning-tree bpduguard enable`, which trips independently of PortFast) detected BPDUs from an unauthorized desktop switch.',
        verificationDeviceId: 'ASW1',
        verificationCommand: 'show ip interface brief',
        debriefExplanation:
          'Access ports facing workstations and IP phones should run `spanning-tree portfast` for immediate edge forwarding while keeping `spanning-tree bpduguard enable` to stop rogue switches from injecting BPDUs. Once the rogue device is removed, restore the interface with `shutdown` / `no shutdown` rather than disabling BPDU Guard.',
      },
    ],
    constraintChecks: [
      {
        id: 'constraint-keep-rapid-pvst',
        description: 'Keep Rapid-PVST+ mode across all switches; do not switch to MST or legacy PVST.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'DSW1',
              pattern: '^spanning-tree mode (?:mst|pvst)$',
            },
            {
              type: 'line-present',
              deviceId: 'DSW2',
              pattern: '^spanning-tree mode (?:mst|pvst)$',
            },
            {
              type: 'line-present',
              deviceId: 'ASW1',
              pattern: '^spanning-tree mode (?:mst|pvst)$',
            },
          ],
        },
      },
      {
        id: 'constraint-no-disable-stp',
        description: 'Do not disable spanning-tree on any VLAN.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'DSW1',
              pattern: '^no spanning-tree vlan\\b',
            },
            {
              type: 'line-present',
              deviceId: 'DSW2',
              pattern: '^no spanning-tree vlan\\b',
            },
            {
              type: 'line-present',
              deviceId: 'ASW1',
              pattern: '^no spanning-tree vlan\\b',
            },
          ],
        },
      },
      {
        id: 'constraint-keep-bpduguard',
        description: 'Do not disable BPDU Guard on ASW1 FastEthernet0/1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'ASW1',
          section: 'interface FastEthernet0/1',
          pattern: '^spanning-tree bpduguard enable$',
        },
      },
    ],
    progressiveHints: [
      'Inspect the active spanning-tree root bridge for VLAN 10 across DSW1, DSW2, and ASW1, and check port state on ASW1 FastEthernet0/1.',
      'Run `show spanning-tree` on ASW1 and DSW2, and `show ip interface brief` plus `show running-config` on ASW1.',
      'Remove the lower VLAN 10,20,99 priority override on ASW1 so DSW1 resumes as root. On ASW1 FastEthernet0/1, restore immediate edge forwarding behavior and administratively re-enable the interface while keeping BPDU Guard enabled.',
    ],
  },
  {
    id: 'ts-ccna-wlc-capwap-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-cisco-wireless-wlc'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 12,
    baseTopologyId: 'golden-campus-l2',
    title: 'Access Point AP1 Dropped Offline and Corporate Wi-Fi Clients Have No Connectivity',
    ticket: {
      scenario:
        'Following wireless maintenance, floor 1 access point AP1 (connected to ASW1 FastEthernet0/2) disappeared from the Catalyst 9800-CL controller WLC1 and no longer broadcasts CORP-WIFI. Even when AP1 regains controller reachability, test clients associating to CORP-WIFI fail to receive addressing in 10.10.30.0/24 or reach gateway 10.10.30.1.',
      reportedSymptoms: [
        'WLC1 reports zero registered access points — AP1 (0011.2233.4401) is no longer joined.',
        'AP1 still receives PoE power on ASW1 FastEthernet0/2, and WLC1 management (10.10.99.20) is reachable from DSW1 and DSW2.',
        'Test wireless clients associated to CORP-WIFI cannot reach the wireless subnet gateway at 10.10.30.1.',
      ],
      constraints: [
        'Do not disable the CORP-WIFI WLAN.',
        'Do not alter WLC1 management IP address 10.10.99.20/24 or wireless management interface binding.',
      ],
      successCriteria: [
        'AP1 establishes CAPWAP discovery and registers successfully with WLC1 (10.10.99.20).',
        'Wireless clients associated to CORP-WIFI can forward data-plane traffic in 10.10.30.0/24 and reach gateway 10.10.30.1 without disrupting controller management.',
      ],
      primaryDeviceIds: ['WLC1', 'ASW1'],
    },
    faults: [
      {
        id: 'fault-asw1-fa02-ap-native-vlan',
        title: 'ASW1 Fa0/2 Untagged VLAN Prevents AP1 from Reaching WLC1',
        deviceIds: ['ASW1', 'WLC1'],
        topicId: 'ccna-cisco-wireless-wlc',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'ASW1',
            section: 'interface FastEthernet0/2',
            match: '^switchport trunk native vlan 99$',
            value: 'switchport trunk native vlan 10',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'ASW1',
          section: 'interface FastEthernet0/2',
          pattern: '^switchport trunk native vlan 99$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show interfaces trunk$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Fa0/2\\s+on\\s+802\\.1q\\s+trunking\\s+99$',
                replace: 'Fa0/2       on               802.1q         trunking      10',
              },
            ],
          },
          {
            deviceId: 'WLC1',
            commandPattern: '^show ap summary$',
            mode: 'replace',
            output: `Number of APs: 0

AP Name             Slots AP Model      Ethernet MAC   Radio MAC      Location   Country IP Address       State
-------------------------------------------------------------------------------------------------------------------`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'WLC1',
          message:
            '%CAPWAPAC_SMGR_TRACE_MESSAGE-5-AP_JOIN_DISJOIN: Chassis 1 R0/0: wncd: AP Event: AP Name: AP1 Mac: 0011.2233.4401 Session Joined',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'interface FastEthernet0/2',
            'switchport trunk native vlan 99',
            'end',
          ],
        },
        rootCause:
          'ASW1 FastEthernet0/2 had its native VLAN changed from 99 (MGMT) to 10 (DATA). Because lightweight APs send untagged management/CAPWAP control frames on the native VLAN — and VLAN 10 is also excluded from the trunk allowed VLAN list (`30,99`) — AP1 untagged frames are dropped on ingress and cannot reach VLAN 99 to discover or join WLC1 at 10.10.99.20.',
        verificationDeviceId: 'WLC1',
        verificationCommand: 'show ap summary',
        debriefExplanation:
          'In Local/FlexConnect trunked AP deployments, the switch port native VLAN must match the AP management VLAN (here VLAN 99, reachable by WLC1 Vlan99). Restoring `switchport trunk native vlan 99` on ASW1 FastEthernet0/2 restores AP1 CAPWAP discovery and registration.',
      },
      {
        id: 'fault-wlc1-gi1-wlan-vlan30',
        title: 'WLC1 GigabitEthernet1 Trunk Omits Wireless Client VLAN 30',
        deviceIds: ['WLC1'],
        topicId: 'ccna-cisco-wireless-wlc',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'WLC1',
            section: 'interface GigabitEthernet1',
            match: '^switchport trunk allowed vlan 30,99$',
            value: 'switchport trunk allowed vlan 99',
          },
        ],
        resolutionChecks: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'WLC1',
              section: 'interface GigabitEthernet1',
              pattern: '^switchport trunk allowed vlan 30,99$',
            },
            {
              type: 'line-present',
              deviceId: 'WLC1',
              section: 'interface GigabitEthernet1',
              pattern: '^switchport trunk allowed vlan add 30$',
            },
            {
              type: 'line-present',
              deviceId: 'WLC1',
              section: 'interface GigabitEthernet1',
              pattern:
                '^switchport trunk allowed vlan (?=.*\\b30\\b)(?=.*\\b99\\b)(?:30|99)(?:,(?:30|99))*$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'WLC1',
            commandPattern: '^show interfaces trunk$',
            mode: 'replace',
            output: `Port        Mode             Encapsulation  Status        Native vlan
Gi1         on               802.1q         trunking      99

Port        Vlans allowed on trunk
Gi1         99

Port        Vlans allowed and active in management domain
Gi1         99

Port        Vlans in spanning tree forwarding state and not pruned
Gi1         99`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'WLC1',
          message:
            '%LINEPROTO-5-UPDOWN: Wireless client VLAN 30 forwarding restored on GigabitEthernet1',
        },
        fixCommands: {
          WLC1: [
            'configure terminal',
            'interface GigabitEthernet1',
            'switchport trunk allowed vlan 30,99',
            'end',
          ],
        },
        rootCause:
          'WLC1 GigabitEthernet1 only permitted management VLAN 99 on its 802.1Q trunk to DSW2 GigabitEthernet1/0/10, omitting wireless client VLAN 30. Even with AP1 joined over VLAN 99, central-switched CORP-WIFI client frames on VLAN 30 could not reach the 10.10.30.1 default gateway.',
        verificationDeviceId: 'WLC1',
        verificationCommand: 'show interfaces trunk',
        debriefExplanation:
          'In central-switching wireless deployments, every VLAN mapped to a WLAN Policy Profile (`CORP-POLICY` → VLAN 30) must be allowed end-to-end across both the controller trunk (`WLC1 GigabitEthernet1`) and the upstream distribution switch trunk (`DSW2 GigabitEthernet1/0/10`). Restoring VLAN 30 with `switchport trunk allowed vlan add 30` or `switchport trunk allowed vlan 30,99` restores client data-plane forwarding without interrupting CAPWAP management on VLAN 99.',
      },
    ],
    constraintChecks: [
      {
        id: 'constraint-keep-corp-wlan-up',
        description: 'Do not shut down WLAN CORP-WIFI on WLC1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'WLC1',
          section: 'wlan CORP-WIFI 1 CORP-WIFI',
          pattern: '^shutdown$',
        },
      },
      {
        id: 'constraint-keep-wlc-mgmt-ip',
        description: 'Do not change WLC1 management IP 10.10.99.20/24, management interface binding, or VLAN 99 on GigabitEthernet1.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'WLC1',
              section: 'interface Vlan99',
              pattern: '^ip address 10\\.10\\.99\\.20 255\\.255\\.255\\.0$',
            },
            {
              type: 'line-absent',
              deviceId: 'WLC1',
              pattern: '^wireless management interface Vlan99$',
            },
            {
              type: 'line-absent',
              deviceId: 'WLC1',
              section: 'interface GigabitEthernet1',
              pattern: '^switchport trunk allowed vlan .*\\b99\\b',
            },
          ],
        },
      },
      {
        id: 'constraint-wlc-gi1-no-extra-vlans',
        description: 'Do not permit `all` or extra VLANs on WLC1 GigabitEthernet1; allow only VLANs 30 and 99.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'WLC1',
              section: 'interface GigabitEthernet1',
              pattern: '^switchport trunk allowed vlan all$',
            },
            {
              type: 'line-present',
              deviceId: 'WLC1',
              section: 'interface GigabitEthernet1',
              pattern:
                '^switchport trunk allowed vlan (?!add\\s+30$)(?!(?:30|99)(?:,(?:30|99))*$)',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'Check AP1 registration status on WLC1 and verify Layer 2 uplink settings on both ASW1 FastEthernet0/2 (toward AP1) and WLC1 GigabitEthernet1 (toward DSW2).',
      'Run `show ap summary` and `show wlan summary` on WLC1, `show interfaces trunk` on ASW1, and inspect `show running-config` on both devices.',
      'Restore ASW1 FastEthernet0/2 native VLAN to 99 so AP1 can reach WLC1 at 10.10.99.20, and restore VLAN 30 on WLC1 GigabitEthernet1 (`switchport trunk allowed vlan 30,99` or `add 30`) while preserving VLAN 99.',
    ],
  },
];
