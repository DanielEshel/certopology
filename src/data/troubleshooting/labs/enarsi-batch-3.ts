import type { TroubleshootingLabDefinition } from '../../../types/troubleshooting-lab';

export const ENARSI_BATCH_3_LABS: TroubleshootingLabDefinition[] = [
  {
    id: 'ts-enarsi-mpls-ops-l2',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['mpls-operations'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 16,
    title: 'Customer A Site-to-Site Forwarding Outage Across MPLS Backbone',
    baseTopologyId: 'golden-mpls-vrf',
    ticket: {
      scenario:
        'Following routine maintenance on the AS 65000 provider core, Customer A reports complete loss of IP reachability between Site 1 (172.20.1.0/24) and Site 2 (172.20.2.0/24). Provider IGP adjacency across the backbone appears stable, and customer edge routers still exchange prefixes with their attached PE routers, yet transit traffic stops inside the provider core.',
      reportedSymptoms: [
        'ICMP tests from CE1 to 172.20.2.1 and from CE2 to 172.20.1.1 time out with 100 percent packet loss.',
        'Trace output from CE1 toward 172.20.2.1 reaches P1 (10.30.12.2) without label imposition and drops at the next hop.',
        'Provider edge forwarding tables lack an outgoing label-switched path toward PE2 loopback 10.255.3.3.',
        'Core router P1 maintains only a single label distribution session instead of peering with both provider edge routers.',
      ],
      constraints: [
        'Do not disable Cisco Express Forwarding (ip cef) on any provider router.',
        'Do not configure static MPLS label bindings to bypass dynamic LDP.',
        'Keep LDP configured as the active label protocol on PE1, P1, and PE2.',
      ],
      successCriteria: [
        'P1 establishes operational LDP neighbor sessions with both PE1 (10.255.3.1) and PE2 (10.255.3.3).',
        'PE2 advertises a valid LDP label binding for Loopback0 (10.255.3.3/32) to core peers.',
        'PE1 and P1 install valid outgoing labels for 10.255.3.3/32.',
        'CE1 can ping and traceroute 172.20.2.1 with MPLS labels intact.',
      ],
      primaryDeviceIds: ['P1', 'PE2', 'PE1'],
    },
    faults: [
      {
        id: 'fault-mpls-ops-p1-ldp-disabled',
        title: 'LDP disabled on P1 core interface toward PE2',
        deviceIds: ['P1'],
        topicId: 'mpls-operations',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'P1',
            section: 'interface GigabitEthernet0/1',
            match: '^mpls ip$',
          },
        ],
        resolutionChecks: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'P1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^mpls\\s+ip$',
            },
            {
              type: 'line-present',
              deviceId: 'P1',
              section: 'router ospf 1',
              pattern: '^mpls\\s+ldp\\s+autoconfig(?:\\s+area\\s+0)?$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'P1',
            commandPattern: '^show mpls interfaces$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^GigabitEthernet0/1\\s+Yes \\(ldp\\)',
                replace: 'GigabitEthernet0/1     No            No       No  No     No',
              },
            ],
          },
          {
            deviceId: 'P1',
            commandPattern: '^show mpls ldp neighbor$',
            mode: 'replace',
            output: `    Peer LDP Ident: 10.255.3.1:0; Local LDP Ident 10.255.3.2:0
        TCP connection: 10.255.3.1.38412 - 10.255.3.2.646
        State: Oper; Msgs sent/rcvd: 114/112; Downstream
        Up time: 00:52:18
        LDP discovery sources:
          GigabitEthernet0/0, Src IP addr: 10.30.12.1`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show mpls ldp neighbor$',
            mode: 'replace',
            output: 'No LDP neighbor sessions established.',
          },
          {
            deviceId: 'P1',
            commandPattern: '^show mpls forwarding-table$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^201\\s+Pop Label\\s+10\\.255\\.3\\.3/32',
                replace: '201        No Label   10.255.3.3/32    0             Gi0/1      10.30.23.2',
              },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show mpls forwarding-table$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^101\\s+201\\s+10\\.255\\.3\\.3/32',
                replace: '101        No Label   10.255.3.3/32    0             Gi0/1      10.30.12.2',
              },
            ],
          },
          {
            deviceId: 'CE1',
            commandPattern: '^ping 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^ping 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'CE1',
            commandPattern: '^traceroute 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.20.2.1
  1 10.100.1.1 2 msec 2 msec 3 msec
  2 10.30.12.2 6 msec 7 msec 7 msec
  3  *  *  *
  4  *  *  *`,
          },
          {
            deviceId: 'PE1',
            commandPattern: '^ping vrf cust-a 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^ping vrf cust-a 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'P1',
          message: '%LDP-5-NBRCHG: LDP Neighbor 10.255.3.3:0 (2) is UP',
        },
        fixCommands: {
          P1: [
            'configure terminal',
            'interface GigabitEthernet0/1',
            'mpls ip',
            'end',
          ],
        },
        rootCause:
          'P1 GigabitEthernet0/1 (facing PE2) was missing `mpls ip`, preventing LDP discovery and label exchange across the 10.30.23.0/30 core link.',
        verificationCommand: 'show mpls interfaces',
        verificationDeviceId: 'P1',
        debriefExplanation:
          'Every transit link in an MPLS LDP core must run LDP (either via `mpls ip` on the interface or `mpls ldp autoconfig` under OSPF). Without LDP on P1 Gi0/1, P1 never formed an adjacency with PE2 and could not learn a transport label for PE2 Loopback0 (10.255.3.3), breaking the LSP for VPNv4 traffic.',
      },
      {
        id: 'fault-mpls-ops-pe2-ldp-filter',
        title: 'PE2 LDP label advertisement filter suppresses 10.255.3.3/32',
        deviceIds: ['PE2'],
        topicId: 'mpls-operations',
        configPatches: [
          {
            action: 'add-line',
            deviceId: 'PE2',
            afterMatch: '^mpls ldp router-id Loopback0 force$',
            value: 'mpls ldp advertise-labels for LDP-FILTER',
          },
          {
            action: 'add-block',
            deviceId: 'PE2',
            lines: [
              'ip access-list standard LDP-FILTER',
              ' permit 10.255.3.1',
              ' permit 10.255.3.2',
            ],
          },
        ],
        resolutionChecks: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'PE2',
              pattern: '^mpls\\s+ldp\\s+advertise-labels\\s+for\\s+LDP-FILTER$',
            },
            {
              type: 'all',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'PE2',
                  section: 'ip access-list standard LDP-FILTER',
                  pattern:
                    '^(?:\\d+\\s+)?permit\\s+(?:any|(?:host\\s+)?10\\.255\\.3\\.3(?:\\s+0\\.0\\.0\\.0)?|10\\.255\\.3\\.0\\s+0\\.0\\.0\\.255|10\\.255\\.0\\.0\\s+0\\.0\\.255\\.255|10\\.0\\.0\\.0\\s+0\\.255\\.255\\.255)$',
                },
                {
                  type: 'line-absent',
                  deviceId: 'PE2',
                  section: 'ip access-list standard LDP-FILTER',
                  pattern: '^(?:\\d+\\s+)?deny\\s+(?:host\\s+)?10\\.255\\.3\\.3\\b',
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'PE2',
            commandPattern: '^show access-lists$',
            mode: 'replace',
            output: `Standard IP access list LDP-FILTER
    10 permit 10.255.3.1
    20 permit 10.255.3.2`,
          },
          {
            deviceId: 'P1',
            commandPattern: '^show mpls ldp bindings$',
            mode: 'replace',
            output: `  lib entry: 10.255.3.1/32, rev 4
        local binding:  label: 200
        remote binding: lsr: 10.255.3.1:0, label: imp-null
  lib entry: 10.255.3.2/32, rev 2
        local binding:  label: imp-null
  lib entry: 10.255.3.3/32, rev 6
        local binding:  label: 201`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show mpls ldp bindings$',
            mode: 'replace',
            output: `  lib entry: 10.255.3.1/32, rev 4
        local binding:  label: 300
        remote binding: lsr: 10.255.3.2:0, label: 200
  lib entry: 10.255.3.3/32, rev 2
        local binding:  label: imp-null (filtered outbound by LDP-FILTER)`,
          },
          {
            deviceId: 'P1',
            commandPattern: '^show mpls forwarding-table$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^201\\s+Pop Label\\s+10\\.255\\.3\\.3/32',
                replace: '201        No Label   10.255.3.3/32    0             Gi0/1      10.30.23.2',
              },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show mpls forwarding-table$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^101\\s+201\\s+10\\.255\\.3\\.3/32',
                replace: '101        No Label   10.255.3.3/32    0             Gi0/1      10.30.12.2',
              },
            ],
          },
          {
            deviceId: 'CE1',
            commandPattern: '^ping 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^ping 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'CE1',
            commandPattern: '^traceroute 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.20.2.1
  1 10.100.1.1 2 msec 2 msec 3 msec
  2 10.30.12.2 6 msec 7 msec 7 msec
  3  *  *  *
  4  *  *  *`,
          },
          {
            deviceId: 'PE1',
            commandPattern: '^ping vrf cust-a 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^ping vrf cust-a 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'PE2',
          message: '%LDP-5-LABEL_ADV: LDP outbound label binding advertised for 10.255.3.3/32 (imp-null)',
        },
        fixCommands: {
          PE2: [
            'configure terminal',
            'no mpls ldp advertise-labels for LDP-FILTER',
            'end',
          ],
        },
        rootCause:
          'PE2 configured `mpls ldp advertise-labels for LDP-FILTER`, and standard ACL `LDP-FILTER` omitted PE2\'s own Loopback0 (`10.255.3.3`). With the implicit deny, PE2 withheld its label binding for `10.255.3.3/32`, leaving P1 and PE1 with `No Label` and blackholing VPNv4 traffic.',
        verificationCommand: 'show mpls forwarding-table',
        verificationDeviceId: 'P1',
        debriefExplanation:
          'In Cisco IOS, `mpls ldp advertise-labels for <acl>` restricts outbound LDP label bindings strictly to prefixes permitted by the referenced ACL. Because `LDP-FILTER` listed only `10.255.3.1` and `10.255.3.2`, PE2 never advertised an implicit-null binding for its own BGP next-hop (`10.255.3.3/32`), breaking the end-to-end LSP even while the LDP neighbor session remained Up. Removing the filter (or permitting `10.255.3.3` in `LDP-FILTER`) restores the transport LSP.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-cef-enabled',
        description: 'Do not disable Cisco Express Forwarding (ip cef) on PE1, P1, or PE2.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'line-present', deviceId: 'PE1', pattern: '^no\\s+ip\\s+cef$' },
            { type: 'line-present', deviceId: 'P1', pattern: '^no\\s+ip\\s+cef$' },
            { type: 'line-present', deviceId: 'PE2', pattern: '^no\\s+ip\\s+cef$' },
            { type: 'line-absent', deviceId: 'PE1', pattern: '^ip\\s+cef$' },
            { type: 'line-absent', deviceId: 'P1', pattern: '^ip\\s+cef$' },
            { type: 'line-absent', deviceId: 'PE2', pattern: '^ip\\s+cef$' },
          ],
        },
      },
      {
        id: 'no-static-mpls-labels',
        description: 'Do not configure static MPLS label bindings on PE1, P1, or PE2.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'line-present', deviceId: 'PE1', pattern: '^mpls\\s+static\\b' },
            { type: 'line-present', deviceId: 'P1', pattern: '^mpls\\s+static\\b' },
            { type: 'line-present', deviceId: 'PE2', pattern: '^mpls\\s+static\\b' },
          ],
        },
      },
      {
        id: 'keep-ldp-protocol',
        description: 'Keep `mpls label protocol ldp` enabled on PE1, P1, and PE2.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'line-absent', deviceId: 'PE1', pattern: '^mpls\\s+label\\s+protocol\\s+ldp$' },
            { type: 'line-absent', deviceId: 'P1', pattern: '^mpls\\s+label\\s+protocol\\s+ldp$' },
            { type: 'line-absent', deviceId: 'PE2', pattern: '^mpls\\s+label\\s+protocol\\s+ldp$' },
          ],
        },
      },
    ],
    progressiveHints: [
      'Start on core router P1 and compare its operational MPLS interfaces and LDP sessions against PE1 and PE2.',
      'Run `show mpls interfaces` and `show mpls ldp neighbor` on P1, and inspect `show mpls forwarding-table`, `show mpls ldp bindings`, and `show access-lists` on PE2 to check whether outbound label filtering is suppressing 10.255.3.3/32.',
      'Enable LDP on P1 GigabitEthernet0/1 (`mpls ip`) and remove `mpls ldp advertise-labels for LDP-FILTER` on PE2 (or permit `10.255.3.3` in `LDP-FILTER`).',
    ],
  },
  {
    id: 'ts-enarsi-mpls-l3vpn-l3',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['mpls-l3vpn'],
    isCrossTopic: false,
    difficulty: 'advanced',
    estimatedMinutes: 24,
    title: 'Customer A Site-to-Site L3VPN Outage Across Provider AS 65000',
    baseTopologyId: 'golden-mpls-vrf',
    ticket: {
      scenario:
        'Customer A reports that traffic between Site 1 (172.20.1.0/24) and Site 2 (172.20.2.0/24) has been completely down since a provider backbone change window. The PE-CE BGP sessions on both sites remain established, and PE1 still learns Customer A Site 2 prefixes. However, CE2 no longer receives Site 1 prefixes, and transit packets fail to cross the provider core.',
      reportedSymptoms: [
        'CE1 pings to 172.20.2.1 and CE2 pings to 172.20.1.1 fail with 100 percent packet loss.',
        'CE2 receives zero prefixes from PE2 over its eBGP session, and the CUST-A routing table on PE2 lacks 172.20.1.0/24 and 10.100.1.0/30.',
        'PE2 shows zero VPNv4 prefixes received from peer 10.255.3.1 despite the iBGP session remaining established.',
        'An automated monitoring probe running inside the Customer A site cannot reach Customer B test host 172.21.2.1 (Customer A and Customer B are separate VPN tenants).',
      ],
      constraints: [
        'Keep VRFs CUST-A and CUST-B strictly isolated on both PE1 and PE2.',
        'Do not import or export route-target 65000:200 on CUST-A, and do not import or export 65000:100 on CUST-B.',
        'Do not remove or alter VRF CUST-B definitions or its RT 65000:200 policy.',
        'Do not configure static routes or GRE tunnels across the core to bypass MPLS forwarding.',
      ],
      successCriteria: [
        'PE2 receives remote Customer A VPNv4 prefixes from PE1 over the existing MP-BGP peering session.',
        'PE2 installs remote Customer A prefixes into VRF CUST-A and advertises them to CE2 while preserving tenant isolation from Customer B.',
        'An end-to-end MPLS label-switched transport path operates across PE1, P1, and PE2 for egress loopback 10.255.3.3/32.',
        'CE1 and CE2 achieve full end-to-end ICMP and label-switched traceroute reachability between 172.20.1.1 and 172.20.2.1.',
      ],
      primaryDeviceIds: ['PE1', 'PE2', 'P1'],
    },
    faults: [
      {
        id: 'fault-mpls-l3vpn-pe2-wrong-rt',
        title: 'PE2 VRF CUST-A configured with mismatched import route-target 65000:101',
        deviceIds: ['PE2'],
        topicId: 'mpls-l3vpn',
        dependsOnFaultIds: ['fault-mpls-l3vpn-pe1-ext-comm'],
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'PE2',
            section: 'vrf definition CUST-A',
            match: '^route-target import 65000:100$',
            value: 'route-target import 65000:101',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'PE2',
              section: 'vrf definition CUST-A',
              pattern: '^route-target\\s+(?:import|both)\\s+65000:100$',
            },
            {
              type: 'line-absent',
              deviceId: 'PE2',
              section: 'vrf definition CUST-A',
              pattern: '^route-target\\s+import\\s+65000:101$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'PE2',
            commandPattern: '^show bgp vpnv4 unicast all summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.3\\.1\\s+4\\s+65000',
                replace: '10.255.3.1      4        65000      61      62        8    0    0 00:48:22        1',
              },
            ],
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show bgp vpnv4 unicast all$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.100\\.1\\.0/30\\s+10\\.255\\.3\\.1', remove: true },
              { match: '172\\.20\\.1\\.0/24\\s+10\\.255\\.3\\.1', remove: true },
            ],
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show vrf detail$',
            mode: 'replace',
            output: `VRF CUST-A (VRF Id = 1); default RD 65000:100; default VPNID <not set>
  Interfaces:
    Gi0/0
  Address family ipv4 unicast (Table ID = 0x1):
    Export VPN route-target communities
      RT:65000:100
    Import VPN route-target communities
      RT:65000:101

VRF CUST-B (VRF Id = 2); default RD 65000:200; default VPNID <not set>
  Interfaces:
    Lo10
  Address family ipv4 unicast (Table ID = 0x2):
    Export VPN route-target communities
      RT:65000:200
    Import VPN route-target communities
      RT:65000:200`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show ip route vrf cust-a$',
            mode: 'replace',
            output: `Routing Table: CUST-A
Codes: L - local, C - connected, B - BGP
      10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks
C        10.100.2.0/30 is directly connected, GigabitEthernet0/0
L        10.100.2.1/32 is directly connected, GigabitEthernet0/0
B     172.20.2.0/24 [20/0] via 10.100.2.2, 00:48:12`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^show ip route$',
            mode: 'replace',
            output: `Codes: L - local, C - connected, B - BGP
      10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks
C        10.100.2.0/30 is directly connected, GigabitEthernet0/0
L        10.100.2.2/32 is directly connected, GigabitEthernet0/0
C     172.20.2.0/24 is directly connected, Loopback0
L     172.20.2.1/32 is directly connected, Loopback0`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.100\\.2\\.1\\s+4\\s+65000',
                replace: '10.100.2.1      4        65000      55      57        4    0    0 00:48:11        0',
              },
            ],
          },
          {
            deviceId: 'CE1',
            commandPattern: '^ping 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^ping 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'PE1',
            commandPattern: '^ping vrf cust-a 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^ping vrf cust-a 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'PE2',
          message:
            '%BGP-5-VPNV4_IMPORT: VRF CUST-A imported RT 65000:100 prefixes into Table ID 0x1',
        },
        fixCommands: {
          PE2: [
            'configure terminal',
            'vrf definition CUST-A',
            'no route-target import 65000:101',
            'route-target import 65000:100',
            'end',
          ],
        },
        rootCause:
          'PE2 VRF CUST-A imported route-target 65000:101 instead of 65000:100, preventing PE1-exported Customer A VPNv4 routes from entering VRF CUST-A and being advertised to CE2.',
        verificationCommand: 'show ip route vrf cust-a',
        verificationDeviceId: 'PE2',
        debriefExplanation:
          'Export and import Route-Targets must align across sites of the same L3VPN. Because PE1 exports RT 65000:100 for CUST-A while PE2 only imported RT 65000:101, even after fixing extended community propagation on PE1, PE2 still withheld 172.20.1.0/24 and 10.100.1.0/30 from VRF CUST-A and CE2. Notice also that Customer B (172.21.2.1, RT 65000:200) being unreachable from Customer A is expected tenant isolation — a classic red herring.',
      },
      {
        id: 'fault-mpls-l3vpn-pe1-ext-comm',
        title: 'PE1 VPNv4 peering missing send-community extended',
        deviceIds: ['PE1'],
        topicId: 'mpls-l3vpn',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'PE1',
            section: 'address-family vpnv4',
            match: '^neighbor 10\\.255\\.3\\.3 send-community extended$',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'PE1',
          section: 'address-family vpnv4',
          pattern: '^neighbor\\s+10\\.255\\.3\\.3\\s+send-community\\s+(?:extended|both)$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'PE2',
            commandPattern: '^show bgp vpnv4 unicast all summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.3\\.1\\s+4\\s+65000',
                replace: '10.255.3.1      4        65000      61      62        8    0    0 00:48:22        0',
              },
            ],
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show bgp vpnv4 unicast all$',
            mode: 'replace',
            output: `Route Distinguisher: 65000:100 (default for vrf CUST-A)
 *>  10.100.2.0/30    0.0.0.0                  0         32768 ?
 *>  172.20.2.0/24    10.100.2.2               0             0 65002 i
Route Distinguisher: 65000:200 (default for vrf CUST-B)
 *>  172.21.2.0/24    0.0.0.0                  0         32768 ?`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show ip route vrf cust-a$',
            mode: 'replace',
            output: `Routing Table: CUST-A
Codes: L - local, C - connected, B - BGP
      10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks
C        10.100.2.0/30 is directly connected, GigabitEthernet0/0
L        10.100.2.1/32 is directly connected, GigabitEthernet0/0
B     172.20.2.0/24 [20/0] via 10.100.2.2, 00:48:12`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^show ip route$',
            mode: 'replace',
            output: `Codes: L - local, C - connected, B - BGP
      10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks
C        10.100.2.0/30 is directly connected, GigabitEthernet0/0
L        10.100.2.2/32 is directly connected, GigabitEthernet0/0
C     172.20.2.0/24 is directly connected, Loopback0
L     172.20.2.1/32 is directly connected, Loopback0`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.100\\.2\\.1\\s+4\\s+65000',
                replace: '10.100.2.1      4        65000      55      57        4    0    0 00:48:11        0',
              },
            ],
          },
          {
            deviceId: 'CE1',
            commandPattern: '^ping 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^ping 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'PE1',
            commandPattern: '^ping vrf cust-a 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^ping vrf cust-a 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'PE1',
          message:
            '%BGP-5-VPNV4_EXTCOMM: Neighbor 10.255.3.3 extended community propagation enabled; outbound VPNv4 refresh sent',
        },
        fixCommands: {
          PE1: [
            'configure terminal',
            'router bgp 65000',
            'address-family vpnv4',
            'neighbor 10.255.3.3 send-community extended',
            'end',
          ],
        },
        rootCause:
          'PE1 was missing `neighbor 10.255.3.3 send-community extended` under `address-family vpnv4`, stripping Route-Target extended communities so PE2 discarded all incoming VPNv4 updates.',
        verificationCommand: 'show bgp vpnv4 unicast all summary',
        verificationDeviceId: 'PE2',
        debriefExplanation:
          'MP-BGP VPNv4 carries Route-Target values as BGP extended communities. If `send-community extended` (or `both`) is removed on the sending PE, remote PEs running default RT filtering discard incoming VPNv4 prefixes because no matching RT community is attached. Once restored on PE1, PE2 receives the VPNv4 routes, exposing the downstream VRF import mismatch.',
      },
      {
        id: 'fault-mpls-l3vpn-p1-ldp-disabled',
        title: 'LDP disabled on P1 GigabitEthernet0/1 breaking transport LSP',
        deviceIds: ['P1'],
        topicId: 'mpls-l3vpn',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'P1',
            section: 'interface GigabitEthernet0/1',
            match: '^mpls ip$',
          },
        ],
        resolutionChecks: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'P1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^mpls\\s+ip$',
            },
            {
              type: 'line-present',
              deviceId: 'P1',
              section: 'router ospf 1',
              pattern: '^mpls\\s+ldp\\s+autoconfig(?:\\s+area\\s+0)?$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'P1',
            commandPattern: '^show mpls interfaces$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^GigabitEthernet0/1\\s+Yes \\(ldp\\)',
                replace: 'GigabitEthernet0/1     No            No       No  No     No',
              },
            ],
          },
          {
            deviceId: 'P1',
            commandPattern: '^show mpls ldp neighbor$',
            mode: 'replace',
            output: `    Peer LDP Ident: 10.255.3.1:0; Local LDP Ident 10.255.3.2:0
        TCP connection: 10.255.3.1.38412 - 10.255.3.2.646
        State: Oper; Msgs sent/rcvd: 114/112; Downstream
        Up time: 00:52:18
        LDP discovery sources:
          GigabitEthernet0/0, Src IP addr: 10.30.12.1`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show mpls ldp neighbor$',
            mode: 'replace',
            output: 'No LDP neighbor sessions established.',
          },
          {
            deviceId: 'P1',
            commandPattern: '^show mpls forwarding-table$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^201\\s+Pop Label\\s+10\\.255\\.3\\.3/32',
                replace: '201        No Label   10.255.3.3/32    0             Gi0/1      10.30.23.2',
              },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show mpls forwarding-table$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^101\\s+201\\s+10\\.255\\.3\\.3/32',
                replace: '101        No Label   10.255.3.3/32    0             Gi0/1      10.30.12.2',
              },
            ],
          },
          {
            deviceId: 'CE1',
            commandPattern: '^ping 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^ping 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'CE1',
            commandPattern: '^traceroute 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.20.2.1
  1 10.100.1.1 2 msec 2 msec 3 msec
  2 10.30.12.2 6 msec 7 msec 7 msec
  3  *  *  *
  4  *  *  *`,
          },
          {
            deviceId: 'PE1',
            commandPattern: '^ping vrf cust-a 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^ping vrf cust-a 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'P1',
          message: '%LDP-5-NBRCHG: LDP Neighbor 10.255.3.3:0 (2) is UP',
        },
        fixCommands: {
          P1: [
            'configure terminal',
            'interface GigabitEthernet0/1',
            'mpls ip',
            'end',
          ],
        },
        rootCause:
          'LDP was disabled on P1 GigabitEthernet0/1 (facing PE2), breaking the transport LSP required to forward labeled VPNv4 packets across the BGP-free core.',
        verificationCommand: 'ping 172.20.2.1',
        verificationDeviceId: 'CE1',
        debriefExplanation:
          'In a BGP-free MPLS L3VPN core, P routers hold no customer prefixes; they rely strictly on the outer LDP transport label to reach the egress PE loopback (10.255.3.3). Even after both MP-BGP control-plane faults (PE1 extended communities and PE2 RT import) are corrected, data-plane traffic is black-holed at P1 until `mpls ip` restores the LDP session and transport LSP to PE2.',
      },
    ],
    constraintChecks: [
      {
        id: 'no-leak-cust-b-rt-on-pe1',
        description: 'Do not leak RT 65000:200 into VRF CUST-A on PE1.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'line-present',
          deviceId: 'PE1',
          section: 'vrf definition CUST-A',
          pattern: '^route-target\\s+(?:import|export|both)\\s+65000:200$',
        },
      },
      {
        id: 'no-leak-cust-b-rt-on-pe2',
        description: 'Do not leak RT 65000:200 into VRF CUST-A on PE2.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'line-present',
          deviceId: 'PE2',
          section: 'vrf definition CUST-A',
          pattern: '^route-target\\s+(?:import|export|both)\\s+65000:200$',
        },
      },
      {
        id: 'no-leak-cust-a-rt-into-cust-b',
        description: 'Do not leak RT 65000:100 into VRF CUST-B on PE1 or PE2.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'PE1',
              section: 'vrf definition CUST-B',
              pattern: '^route-target\\s+(?:import|export|both)\\s+65000:100$',
            },
            {
              type: 'line-present',
              deviceId: 'PE2',
              section: 'vrf definition CUST-B',
              pattern: '^route-target\\s+(?:import|export|both)\\s+65000:100$',
            },
          ],
        },
      },
      {
        id: 'keep-cust-b-vrf-intact',
        description: 'Keep VRF CUST-B and its RT 65000:200 import/export policy intact on PE1 and PE2.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'section-absent', deviceId: 'PE1', section: 'vrf definition CUST-B' },
            { type: 'section-absent', deviceId: 'PE2', section: 'vrf definition CUST-B' },
            {
              type: 'line-absent',
              deviceId: 'PE1',
              section: 'vrf definition CUST-B',
              pattern: '^route-target\\s+export\\s+65000:200$',
            },
            {
              type: 'line-absent',
              deviceId: 'PE1',
              section: 'vrf definition CUST-B',
              pattern: '^route-target\\s+import\\s+65000:200$',
            },
            {
              type: 'line-absent',
              deviceId: 'PE2',
              section: 'vrf definition CUST-B',
              pattern: '^route-target\\s+export\\s+65000:200$',
            },
            {
              type: 'line-absent',
              deviceId: 'PE2',
              section: 'vrf definition CUST-B',
              pattern: '^route-target\\s+import\\s+65000:200$',
            },
          ],
        },
      },
      {
        id: 'no-static-or-tunnel-bypass',
        description: 'Do not configure static routes or Tunnel interfaces on PE1, P1, or PE2 to bypass MPLS forwarding.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'line-present', deviceId: 'PE1', pattern: '^ip route\\b' },
            { type: 'line-present', deviceId: 'P1', pattern: '^ip route\\b' },
            { type: 'line-present', deviceId: 'PE2', pattern: '^ip route\\b' },
            { type: 'section-present', deviceId: 'PE1', section: '^interface Tunnel' },
            { type: 'section-present', deviceId: 'P1', section: '^interface Tunnel' },
            { type: 'section-present', deviceId: 'PE2', section: '^interface Tunnel' },
          ],
        },
      },
    ],
    progressiveHints: [
      'Work systematically across both planes: MP-BGP VPNv4 control plane between PE1 and PE2, VRF tenant policies on PE2, and MPLS transport across P1. Ignore the Customer B reachability probe.',
      'Inspect `show bgp vpnv4 unicast all summary` and `show vrf detail` on PE2, `show running-config` BGP VPNv4 settings on PE1, and `show mpls interfaces` plus `show mpls ldp neighbor` on P1.',
      'Restore `neighbor 10.255.3.3 send-community extended` under PE1 VPNv4 AF, change PE2 VRF CUST-A import RT from `65000:101` to `65000:100`, and enable `mpls ip` on P1 GigabitEthernet0/1.',
    ],
  },
  {
    id: 'ts-enarsi-dmvpn-arch-l3',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['dmvpn-architecture'],
    isCrossTopic: false,
    difficulty: 'advanced',
    estimatedMinutes: 24,
    title: 'Branch 1 Overlay Isolation and Suboptimal Spoke-to-Spoke Path',
    baseTopologyId: 'golden-dmvpn-sec',
    ticket: {
      scenario:
        'Following a DMVPN Phase 3 standardization change, Branch 1 (SPOKE1, 10.50.1.0/24) can no longer reach HQ (10.50.0.0/24) or Branch 2 (10.50.2.0/24). Underlay IPsec protection sessions across the NBMA cloud remain healthy and READY on all routers. In addition, operations wants direct spoke-to-spoke overlay forwarding restored between Branch 1 and Branch 2 without transiting HUB1.',
      reportedSymptoms: [
        'HUB1 lists only SPOKE2 (203.0.113.3 / 10.200.0.3) as an active overlay peer and EIGRP neighbor; SPOKE1 is absent.',
        'ICMP pings from SPOKE1 to 10.50.0.1 and 10.50.2.1 fail with 100 percent packet loss.',
        'Spoke-to-spoke branch routes are not learned across the overlay, and direct branch-to-branch tunnels never establish.',
        'Operators also noticed RFC 1918 deny statements with logging enabled in the perimeter filter on HUB1, though packet counters on those entries remain at zero.',
      ],
      constraints: [
        'Keep `tunnel protection ipsec profile IPSEC-DMVPN` attached to Tunnel0 on HUB1, SPOKE1, and SPOKE2.',
        'Keep dynamic multipoint GRE (`tunnel mode gre multipoint`) on Tunnel0 across all three routers; do not convert to point-to-point GRE tunnels.',
        'Do not configure static `tunnel destination` addresses on Tunnel0.',
      ],
      successCriteria: [
        'SPOKE1 registers successfully with HUB1 over Tunnel0 and forms a stable EIGRP AS 200 adjacency.',
        'HUB1 advertises learned spoke LAN prefixes back out Tunnel0 to peer spokes.',
        'Spoke-to-spoke traffic between SPOKE1 and SPOKE2 establishes a direct overlay path completing in 1 hop without transiting HUB1.',
        'Full ICMP reachability succeeds between 10.50.0.1, 10.50.1.1, and 10.50.2.1.',
      ],
      primaryDeviceIds: ['HUB1', 'SPOKE1', 'SPOKE2'],
    },
    faults: [
      {
        id: 'fault-dmvpn-spoke1-nhrp-auth',
        title: 'SPOKE1 Tunnel0 NHRP authentication string mismatch',
        deviceIds: ['SPOKE1'],
        topicId: 'dmvpn-architecture',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'SPOKE1',
            section: 'interface Tunnel0',
            match: '^ip nhrp authentication DMVPNKEY$',
            value: 'ip nhrp authentication WRONGKEY',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'SPOKE1',
          section: 'interface Tunnel0',
          pattern: '^ip\\s+nhrp\\s+authentication\\s+DMVPNKEY$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'HUB1',
            commandPattern: '^show dmvpn$',
            mode: 'replace',
            output: `Legend: Attrb --> S - Static, D - Dynamic, I - Incomplete
        N - NATed, L - Local, X - No Socket
Type:Hub, NHRP Peers:1,

 # Ent  Peer NBMA Addr Peer Tunnel Add State  UpDn Tm Attrb
 ----- --------------- --------------- ----- -------- -----
     1     203.0.113.3      10.200.0.3    UP 00:44:18     D`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip nhrp$',
            mode: 'replace',
            output: `10.200.0.3/32 via 10.200.0.3
   Tunnel0 created 00:44:18, expire 00:04:18
   Type: dynamic, Flags: unique registered used
   NBMA address: 203.0.113.3`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'replace',
            output: `EIGRP-IPv4 Neighbors for AS(200)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num
1   10.200.0.3              Tu0                      12 00:44:10   18   200  0  14`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+10\\.50\\.1\\.0/24',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show dmvpn$',
            mode: 'replace',
            output: `Type:Spoke, NHRP Peers:1,

 # Ent  Peer NBMA Addr Peer Tunnel Add State  UpDn Tm Attrb
 ----- --------------- --------------- ----- -------- -----
     1     203.0.113.1      10.200.0.1   NHRP 00:44:20    IX`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip nhrp$',
            mode: 'replace',
            output: `10.200.0.1/32 via 10.200.0.1
   Tunnel0 created 00:44:20, expire never
   Type: static, Flags: used
   NBMA address: 203.0.113.1`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'replace',
            output: `EIGRP-IPv4 Neighbors for AS(200)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip route$',
            mode: 'replace',
            output: `Codes: L - local, C - connected, D - EIGRP
      10.0.0.0/8 is variably subnetted, 4 subnets, 2 masks
C        10.50.1.0/24 is directly connected, GigabitEthernet0/1
L        10.50.1.1/32 is directly connected, GigabitEthernet0/1
C        10.200.0.0/24 is directly connected, Tunnel0
L        10.200.0.2/32 is directly connected, Tunnel0
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.0/24 is directly connected, GigabitEthernet0/0
L        203.0.113.2/32 is directly connected, GigabitEthernet0/0`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^ping 10\\.50\\.0\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.0.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^ping 10\\.50\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^ping 10\\.50\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^ping 10\\.50\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'HUB1',
          message:
            '%DUAL-5-NBRCHANGE: EIGRP-IPv4 200: Neighbor 10.200.0.2 (Tunnel0) is up: new adjacency',
        },
        fixCommands: {
          SPOKE1: [
            'configure terminal',
            'interface Tunnel0',
            'ip nhrp authentication DMVPNKEY',
            'end',
          ],
        },
        rootCause:
          'SPOKE1 Tunnel0 used `ip nhrp authentication WRONGKEY` instead of `DMVPNKEY` configured on HUB1 and SPOKE2, causing HUB1 to reject SPOKE1\'s NHRP registration requests.',
        verificationCommand: 'show dmvpn',
        verificationDeviceId: 'HUB1',
        debriefExplanation:
          'NHRP authentication strings must match identically across all hubs and spokes in a DMVPN cloud (maximum 8 characters in standard IOS plain-text mode). With `WRONGKEY` on SPOKE1 Tunnel0, HUB1 silently rejects NHRP Registration Requests, leaving SPOKE1 in `NHRP` (`IX`) state with no dynamic hub entry and preventing EIGRP over the overlay. Restoring `ip nhrp authentication DMVPNKEY` allows registration and exposes the downstream split-horizon and Phase 3 redirect faults.',
      },
      {
        id: 'fault-dmvpn-hub1-split-horizon',
        title: 'HUB1 Tunnel0 missing no ip split-horizon eigrp 200',
        deviceIds: ['HUB1'],
        topicId: 'dmvpn-architecture',
        dependsOnFaultIds: ['fault-dmvpn-spoke1-nhrp-auth'],
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'HUB1',
            section: 'interface Tunnel0',
            match: '^no ip split-horizon eigrp 200$',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'HUB1',
          section: 'interface Tunnel0',
          pattern: '^no\\s+ip\\s+split-horizon\\s+eigrp\\s+200$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+%\\s+10\\.50\\.2\\.0/24',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+%\\s+10\\.50\\.1\\.0/24',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^ping 10\\.50\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^ping 10\\.50\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^traceroute 10\\.50\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.50.2.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^traceroute 10\\.50\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.50.1.1
  1  *  *  *
  2  *  *  *`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'HUB1',
          message:
            '%DUAL-5-NBRCHANGE: EIGRP-IPv4 200: Split-horizon disabled on Tunnel0; spoke prefixes advertised',
        },
        fixCommands: {
          HUB1: [
            'configure terminal',
            'interface Tunnel0',
            'no ip split-horizon eigrp 200',
            'end',
          ],
        },
        rootCause:
          'HUB1 Tunnel0 lacked `no ip split-horizon eigrp 200`, preventing EIGRP from advertising routes learned from one spoke back out the same multipoint Tunnel0 interface to the other spoke.',
        verificationCommand: 'show ip route',
        verificationDeviceId: 'SPOKE1',
        debriefExplanation:
          'EIGRP enables split-horizon by default on multipoint GRE interfaces. On a DMVPN hub, spoke routes arrive on Tunnel0 and must be re-advertised out Tunnel0 to peer spokes (unless hub summarizes prefixes). Without `no ip split-horizon eigrp 200` on HUB1 Tunnel0, spokes only learn HQ LAN 10.50.0.0/24 and cannot reach each other.',
      },
      {
        id: 'fault-dmvpn-phase3-redirect-shortcut',
        title: 'Missing NHRP redirect on HUB1 and NHRP shortcut on spokes',
        deviceIds: ['HUB1', 'SPOKE1', 'SPOKE2'],
        topicId: 'dmvpn-architecture',
        dependsOnFaultIds: ['fault-dmvpn-spoke1-nhrp-auth', 'fault-dmvpn-hub1-split-horizon'],
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'HUB1',
            section: 'interface Tunnel0',
            match: '^ip nhrp redirect$',
          },
          {
            action: 'remove-line',
            deviceId: 'SPOKE1',
            section: 'interface Tunnel0',
            match: '^ip nhrp shortcut$',
          },
          {
            action: 'remove-line',
            deviceId: 'SPOKE2',
            section: 'interface Tunnel0',
            match: '^ip nhrp shortcut$',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'HUB1',
              section: 'interface Tunnel0',
              pattern: '^ip\\s+nhrp\\s+redirect$',
            },
            {
              type: 'line-present',
              deviceId: 'SPOKE1',
              section: 'interface Tunnel0',
              pattern: '^ip\\s+nhrp\\s+shortcut$',
            },
            {
              type: 'line-present',
              deviceId: 'SPOKE2',
              section: 'interface Tunnel0',
              pattern: '^ip\\s+nhrp\\s+shortcut$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'SPOKE1',
            commandPattern: '^traceroute 10\\.50\\.2\\.1(?:\\s|$)',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*1 10\\.200\\.0\\.3\\b',
                replace:
                  '  1 10.200.0.1 12 msec 13 msec 14 msec\n  2 10.200.0.3 24 msec 25 msec 27 msec',
              },
            ],
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^traceroute 10\\.50\\.1\\.1(?:\\s|$)',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*1 10\\.200\\.0\\.2\\b',
                replace:
                  '  1 10.200.0.1 12 msec 13 msec 14 msec\n  2 10.200.0.2 24 msec 25 msec 27 msec',
              },
            ],
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+%\\s+10\\.50\\.2\\.0/24',
                replace: 'D        10.50.2.0/24 [90/26885120] via 10.200.0.1, 00:05:14, Tunnel0',
              },
            ],
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+%\\s+10\\.50\\.1\\.0/24',
                replace: 'D        10.50.1.0/24 [90/26885120] via 10.200.0.1, 00:05:14, Tunnel0',
              },
            ],
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show dmvpn$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*1\\s+203\\.0\\.113\\.3\\s+10\\.200\\.0\\.3\\s+UP\\s+\\S+\\s+DT2$',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show dmvpn$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*1\\s+203\\.0\\.113\\.2\\s+10\\.200\\.0\\.2\\s+UP\\s+\\S+\\s+DT2$',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip nhrp$',
            mode: 'replace',
            output: `10.200.0.1/32 via 10.200.0.1
   Tunnel0 created 00:44:20, expire never
   Type: static, Flags: used
   NBMA address: 203.0.113.1`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show ip nhrp$',
            mode: 'replace',
            output: `10.200.0.1/32 via 10.200.0.1
   Tunnel0 created 00:44:18, expire never
   Type: static, Flags: used
   NBMA address: 203.0.113.1`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'SPOKE1',
          message:
            '%NHRP-6-SHORTCUT_ESTABLISHED: Dynamic NHRP shortcut installed for 10.50.2.0/24 via NBMA 203.0.113.3 on Tunnel0',
        },
        fixCommands: {
          HUB1: [
            'configure terminal',
            'interface Tunnel0',
            'ip nhrp redirect',
            'end',
          ],
          SPOKE1: [
            'configure terminal',
            'interface Tunnel0',
            'ip nhrp shortcut',
            'end',
          ],
          SPOKE2: [
            'configure terminal',
            'interface Tunnel0',
            'ip nhrp shortcut',
            'end',
          ],
        },
        rootCause:
          'HUB1 lacked `ip nhrp redirect` and SPOKE1/SPOKE2 lacked `ip nhrp shortcut` on Tunnel0, preventing DMVPN Phase 3 redirect signaling and forcing spoke-to-spoke traffic to hairpin through HUB1.',
        verificationCommand: 'traceroute 10.50.2.1',
        verificationDeviceId: 'SPOKE1',
        debriefExplanation:
          'DMVPN Phase 3 requires `ip nhrp redirect` on the hub and `ip nhrp shortcut` on spokes. When the first spoke-to-spoke packet traverses HUB1, the hub sends an NHRP Traffic Indication message so the spokes resolve each other\'s NBMA addresses directly and install NHRP override (`D %`) shortcut entries, eliminating hub hairpinning. The zero-hit RFC 1918 deny statements in HUB1\'s `ACL-EDGE-IN` are normal anti-spoofing rules and unrelated (red herring).',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-ipsec-profile-attached',
        description:
          'Keep `tunnel protection ipsec profile IPSEC-DMVPN` attached to Tunnel0 on HUB1, SPOKE1, and SPOKE2.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              section: 'interface Tunnel0',
              pattern: '^tunnel\\s+protection\\s+ipsec\\s+profile\\s+IPSEC-DMVPN$',
            },
            {
              type: 'line-absent',
              deviceId: 'SPOKE1',
              section: 'interface Tunnel0',
              pattern: '^tunnel\\s+protection\\s+ipsec\\s+profile\\s+IPSEC-DMVPN$',
            },
            {
              type: 'line-absent',
              deviceId: 'SPOKE2',
              section: 'interface Tunnel0',
              pattern: '^tunnel\\s+protection\\s+ipsec\\s+profile\\s+IPSEC-DMVPN$',
            },
          ],
        },
      },
      {
        id: 'keep-dynamic-mgre',
        description:
          'Keep `tunnel mode gre multipoint` configured on Tunnel0 across HUB1, SPOKE1, and SPOKE2.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              section: 'interface Tunnel0',
              pattern: '^tunnel\\s+mode\\s+gre\\s+multipoint$',
            },
            {
              type: 'line-absent',
              deviceId: 'SPOKE1',
              section: 'interface Tunnel0',
              pattern: '^tunnel\\s+mode\\s+gre\\s+multipoint$',
            },
            {
              type: 'line-absent',
              deviceId: 'SPOKE2',
              section: 'interface Tunnel0',
              pattern: '^tunnel\\s+mode\\s+gre\\s+multipoint$',
            },
          ],
        },
      },
      {
        id: 'no-static-tunnel-destination',
        description: 'Do not configure static `tunnel destination` entries on Tunnel0.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'HUB1',
              section: 'interface Tunnel0',
              pattern: '^tunnel\\s+destination\\b',
            },
            {
              type: 'line-present',
              deviceId: 'SPOKE1',
              section: 'interface Tunnel0',
              pattern: '^tunnel\\s+destination\\b',
            },
            {
              type: 'line-present',
              deviceId: 'SPOKE2',
              section: 'interface Tunnel0',
              pattern: '^tunnel\\s+destination\\b',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'Verify Tunnel0 overlay parameters across HUB1, SPOKE1, and SPOKE2 rather than modifying HUB1\'s edge anti-spoofing ACL (zero matches).',
      'Run `show dmvpn`, `show ip nhrp`, and `show ip eigrp neighbors` on HUB1 and SPOKE1, then check `traceroute 10.50.2.1` and `show ip route` on SPOKE1 after SPOKE1 registers.',
      'Correct SPOKE1 Tunnel0 to `ip nhrp authentication DMVPNKEY`, restore `no ip split-horizon eigrp 200` on HUB1 Tunnel0, and enable `ip nhrp redirect` on HUB1 plus `ip nhrp shortcut` on both spokes.',
    ],
  },
  {
    id: 'ts-enarsi-aaa-access-l1',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['device-access-aaa'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 10,
    title: 'Administrative SSH Access Rejected on HUB1 During Authentication Server Outage',
    baseTopologyId: 'golden-dmvpn-sec',
    ticket: {
      scenario:
        'External authentication server 10.50.0.50 is currently unreachable during scheduled data-center maintenance. Operations engineers attempting to manage HUB1 over SSH using the on-box emergency administrator account are repeatedly denied access after entering valid credentials.',
      reportedSymptoms: [
        'All SSH login attempts to HUB1 fail while server 10.50.0.50 is unreachable.',
        'Authentication counters against TACACS+ server 10.50.0.50 report timeouts with zero successful logins.',
        'The locally provisioned privilege 15 `admin` account exists on HUB1 and works via console, yet SSH sessions reject it.',
      ],
      constraints: [
        'Do not disable `aaa new-model` on HUB1.',
        'Do not remove TACACS+ as the primary authentication method or alter server 10.50.0.50.',
        'Do not enable Telnet on `line vty 0 4`; keep `transport input ssh` enforced.',
        'Keep `login authentication default` applied under `line vty 0 4`.',
      ],
      successCriteria: [
        'HUB1 keeps `aaa new-model` enabled and prioritizes `group tacacs+` first.',
        'Default AAA login authentication falls back to the local user database when TACACS+ is unreachable.',
        'VTY lines continue to enforce SSH-only access using the `default` authentication list.',
      ],
      primaryDeviceIds: ['HUB1'],
    },
    faults: [
      {
        id: 'fault-aaa-hub1-missing-local-fallback',
        title: 'HUB1 default AAA login list missing local fallback',
        deviceIds: ['HUB1'],
        topicId: 'device-access-aaa',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'HUB1',
            match: '^aaa authentication login default group tacacs\\+ local$',
            value: 'aaa authentication login default group tacacs+',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'HUB1',
              pattern:
                '^aaa\\s+authentication\\s+login\\s+default\\s+group\\s+tacacs\\+\\s+local(?:-case)?$',
            },
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              pattern: '^aaa\\s+authentication\\s+login\\s+default\\s+group\\s+tacacs\\+$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'HUB1',
            commandPattern: '^show aaa servers$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'State: current UP',
                replace: '         State: current DOWN, duration 00:14:22, previous duration 00:48:00',
              },
              {
                match: 'Authen: request 12, timeouts 0, fail 0, success 12',
                replace: '         Authen: request 12, timeouts 12, fail 0, success 0',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'HUB1',
          message:
            '%SEC_LOGIN-5-LOGIN_SUCCESS: Login Success [user: admin] [Source: 10.50.0.10] [localport: 22] via local database fallback',
        },
        fixCommands: {
          HUB1: [
            'configure terminal',
            'no aaa authentication login default',
            'aaa authentication login default group tacacs+ local',
            'end',
          ],
        },
        rootCause:
          'HUB1 `aaa authentication login default` specified `group tacacs+` with no `local` fallback method, locking out SSH administrators whenever TACACS+ server 10.50.0.50 is unreachable.',
        verificationCommand: 'show aaa servers',
        verificationDeviceId: 'HUB1',
        debriefExplanation:
          'Cisco IOS processes AAA method lists left to right. A backup method such as `local` (or `local-case`) is consulted only when the preceding server group is unreachable (timeout/error) — never merely when a user types a wrong password. Without `local` appended after `group tacacs+`, any TACACS+ outage results in a total remote lockout even when valid local accounts exist.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-aaa-new-model',
        description: 'Do not disable `aaa new-model` on HUB1.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'line-absent', deviceId: 'HUB1', pattern: '^aaa\\s+new-model$' },
            { type: 'line-present', deviceId: 'HUB1', pattern: '^no\\s+aaa\\s+new-model$' },
          ],
        },
      },
      {
        id: 'no-telnet-on-vty',
        description: 'Do not allow Telnet on HUB1 `line vty 0 4`; keep SSH-only transport.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'HUB1',
              section: 'line vty 0 4',
              pattern: '^transport\\s+input\\s+.*\\b(?:telnet|all)\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              section: 'line vty 0 4',
              pattern: '^transport\\s+input\\s+ssh$',
            },
          ],
        },
      },
      {
        id: 'keep-tacacs-primary',
        description: 'Keep `group tacacs+` as the primary authentication method in the default list.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'HUB1',
          pattern: '^aaa\\s+authentication\\s+login\\s+default\\s+group\\s+tacacs\\+',
        },
      },
      {
        id: 'keep-vty-auth-default',
        description: 'Keep `login authentication default` configured on HUB1 `line vty 0 4`.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'HUB1',
          section: 'line vty 0 4',
          pattern: '^login\\s+authentication\\s+default$',
        },
      },
    ],
    progressiveHints: [
      'Inspect the AAA login method list and server health on HUB1.',
      'Run `show aaa servers` on HUB1 to confirm TACACS+ timeouts, then inspect the `aaa authentication` lines in `show running-config`.',
      'Update `aaa authentication login default` so it queries `group tacacs+` first and falls back to `local` when the server is unavailable.',
    ],
  },
  {
    id: 'ts-enarsi-copp-urpf-l2',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['router-security-copp-urpf'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 16,
    title: 'Intermittent Spoke Adjacency Drops and Asymmetric Underlay Loss on HUB1',
    baseTopologyId: 'golden-dmvpn-sec',
    ticket: {
      scenario:
        'Following a security hardening sprint on HUB1, branch offices report unstable connectivity to HQ LAN 10.50.0.0/24. SPOKE1 experiences recurring overlay routing adjacency drops, and underlay packets arriving along asymmetric return paths on HUB1 GigabitEthernet0/0 are intermittently discarded.',
      reportedSymptoms: [
        'HUB1 GigabitEthernet0/0 logs rising verification drop counters while pings between SPOKE2 and 10.50.0.1 suffer 100 percent packet loss (0/5).',
        'Control-plane counters on HUB1 report excessive dropped packets matching the routing traffic class.',
        'SPOKE1 loses its EIGRP adjacency with HUB1 repeatedly, and HUB1 omits 10.50.1.0/24 from its routing table during flaps.',
      ],
      constraints: [
        'Do not remove `service-policy input COPP-POLICY` from HUB1 `control-plane`.',
        'Do not delete `class CM-COPP-ROUTING` from `policy-map COPP-POLICY`.',
        'Retain unicast reverse-path forwarding verification on HUB1 GigabitEthernet0/0 (do not disable verification entirely).',
        'Keep `ip access-group ACL-EDGE-IN in` applied on HUB1 GigabitEthernet0/0.',
      ],
      successCriteria: [
        'HUB1 GigabitEthernet0/0 permits valid asymmetric return traffic present in the routing table while retaining spoofing verification.',
        'HUB1 control-plane routing traffic ceases dropping under normal protocol load without removing the CoPP service policy.',
        'All spokes maintain stable EIGRP adjacencies with HUB1, and pings to 10.50.1.1 and 10.50.2.1 succeed at 100 percent.',
      ],
      primaryDeviceIds: ['HUB1'],
    },
    faults: [
      {
        id: 'fault-copp-urpf-strict-mode',
        title: 'Strict uRPF mode on HUB1 GigabitEthernet0/0 drops asymmetric underlay traffic',
        deviceIds: ['HUB1'],
        topicId: 'router-security-copp-urpf',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'HUB1',
            section: 'interface GigabitEthernet0/0',
            match: '^ip verify unicast source reachable-via rx$',
            value: 'ip verify unicast source reachable-via rx allow-default',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'HUB1',
              section: 'interface GigabitEthernet0/0',
              pattern:
                '^ip\\s+verify\\s+unicast\\s+source\\s+reachable-via\\s+any(?:\\s+allow-default)?(?:\\s+allow-self-ping)?$',
            },
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip\\s+verify\\s+unicast\\s+source\\s+reachable-via\\s+rx\\b',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip interface gigabitethernet0/0$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'IP verify source reachable-via RX',
                replace: '  IP verify source reachable-via RX, allow default',
              },
              {
                match: '0 verification drops',
                replace: '   148 verification drops',
              },
            ],
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^ping 10\\.50\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^ping 10\\.50\\.0\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.0.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'HUB1',
          message:
            '%UNICAST_RPF-5-MODE_CHANGE: GigabitEthernet0/0 uRPF switched to loose mode (reachable-via any)',
        },
        fixCommands: {
          HUB1: [
            'configure terminal',
            'interface GigabitEthernet0/0',
            'no ip verify unicast source reachable-via rx allow-default',
            'ip verify unicast source reachable-via any',
            'end',
          ],
        },
        rootCause:
          'HUB1 GigabitEthernet0/0 ran strict-mode uRPF (`reachable-via rx allow-default`), dropping valid asymmetric packets whose return path does not egress Gi0/0 (and `allow-default` had no effect because HUB1 has no default route).',
        verificationCommand: 'show ip interface gigabitethernet0/0',
        verificationDeviceId: 'HUB1',
        debriefExplanation:
          'Strict uRPF (`reachable-via rx`) drops any packet whose source reverse-path lookup does not resolve out the exact ingress interface. In topologies with asymmetric routing, loose uRPF (`reachable-via any`) accepts packets as long as the source IP appears anywhere in the FIB/routing table (excluding Null0), preserving spoofing protection against unroutable prefixes without dropping asymmetric flows.',
      },
      {
        id: 'fault-copp-policy-drops-eigrp',
        title: 'CoPP routing class policer rate-limits EIGRP at 8 kbps',
        deviceIds: ['HUB1'],
        topicId: 'router-security-copp-urpf',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'HUB1',
            section: 'class CM-COPP-ROUTING',
            match: '^police 128000 conform-action transmit exceed-action drop$',
            value: 'police 8000 conform-action transmit exceed-action drop',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              section: 'class CM-COPP-ROUTING',
              pattern: '^police\\s+8000\\b',
            },
            {
              type: 'line-present',
              deviceId: 'HUB1',
              section: 'class CM-COPP-ROUTING',
              pattern:
                '^police\\s+(?:cir\\s+)?(?:[6-9]\\d{4}|[1-9]\\d{5,})\\s+conform-action\\s+transmit\\b',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'HUB1',
            commandPattern: '^show policy-map control-plane$',
            mode: 'replace',
            output: ` Control Plane
  Service-policy input: COPP-POLICY
    Class-map: CM-COPP-ROUTING (match-all)
      482 packets, 38560 bytes
      police:
          cir 8000 bps, bc 1500 bytes
        conformed 182 packets, 14560 bytes; actions: transmit
        exceeded 300 packets, 24000 bytes; actions: drop
    Class-map: CM-COPP-MGMT (match-all)
      96 packets, 8160 bytes
      police:
          cir 64000 bps, bc 2000 bytes
        conformed 96 packets, 8160 bytes; actions: transmit
        exceeded 0 packets, 0 bytes; actions: drop`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'replace',
            output: `EIGRP-IPv4 Neighbors for AS(200)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num
1   10.200.0.3              Tu0                      10 00:00:09   18   200  0  14`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+10\\.50\\.1\\.0/24',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'replace',
            output: `EIGRP-IPv4 Neighbors for AS(200)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^ping 10\\.50\\.0\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.0.1, timeout is 2 seconds:
!....
Success rate is 20 percent (1/5), round-trip min/avg/max = 12/12/12 ms`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^ping 10\\.50\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'HUB1',
          message:
            '%DUAL-5-NBRCHANGE: EIGRP-IPv4 200: Neighbor 10.200.0.2 (Tunnel0) is up: new adjacency',
        },
        fixCommands: {
          HUB1: [
            'configure terminal',
            'policy-map COPP-POLICY',
            'class CM-COPP-ROUTING',
            'no police 8000 conform-action transmit exceed-action drop',
            'police 128000 conform-action transmit exceed-action drop',
            'end',
          ],
        },
        rootCause:
          'CoPP policy `COPP-POLICY` throttled `CM-COPP-ROUTING` (EIGRP and ICMP) down to 8000 bps, dropping control-plane packets and causing EIGRP adjacency flaps.',
        verificationCommand: 'show policy-map control-plane',
        verificationDeviceId: 'HUB1',
        debriefExplanation:
          'Overly aggressive Control Plane Policing (CoPP) on the routing class starves critical routing keepalives and updates (here, dropping 300 of 482 EIGRP/ICMP packets at 8 kbps CIR). Raising the CIR back to 128000 bps (or higher) preserves protection against control-plane floods while allowing normal EIGRP Hellos and Updates to converge cleanly without removing `COPP-POLICY`.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-copp-service-policy',
        description: 'Do not remove `service-policy input COPP-POLICY` from HUB1 `control-plane`.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'HUB1',
          section: 'control-plane',
          pattern: '^service-policy\\s+input\\s+COPP-POLICY$',
        },
      },
      {
        id: 'keep-copp-routing-class',
        description: 'Do not remove `class CM-COPP-ROUTING` from `policy-map COPP-POLICY`.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'section-absent',
          deviceId: 'HUB1',
          section: 'class CM-COPP-ROUTING',
        },
      },
      {
        id: 'keep-urpf-enabled',
        description:
          'Keep unicast RPF verification enabled on HUB1 GigabitEthernet0/0 (use loose mode rather than removing it).',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'HUB1',
          section: 'interface GigabitEthernet0/0',
          pattern: '^ip\\s+verify\\s+unicast\\s+source\\s+reachable-via\\b',
        },
      },
      {
        id: 'keep-edge-acl',
        description: 'Keep `ip access-group ACL-EDGE-IN in` applied on HUB1 GigabitEthernet0/0.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'HUB1',
          section: 'interface GigabitEthernet0/0',
          pattern: '^ip\\s+access-group\\s+ACL-EDGE-IN\\s+in$',
        },
      },
    ],
    progressiveHints: [
      'Both faults live on HUB1: check underlay ingress packet verification on GigabitEthernet0/0 and control-plane policing statistics.',
      'Run `show ip interface gigabitethernet0/0` and `show policy-map control-plane` on HUB1 to spot rising verification drops and exceeded routing-class drops.',
      'Switch GigabitEthernet0/0 uRPF to loose mode (`ip verify unicast source reachable-via any`) and raise `CM-COPP-ROUTING` policing back to `128000` bps (`conform-action transmit exceed-action drop`).',
    ],
  },
  {
    id: 'ts-enarsi-ipv6-fhs-l1',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['ipv6-first-hop-security'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 10,
    title: 'IPv6 Workstations on Access Switch Failing to Acquire Default Gateway',
    baseTopologyId: 'golden-campus-l2',
    ticket: {
      scenario:
        'After deploying IPv6 First-Hop Security hardening on access switch ASW1, dual-stack workstations connected to FastEthernet0/1 (VLAN 10) stopped receiving IPv6 default-gateway information via SLAAC. IPv4 traffic and Layer 2 connectivity to DSW1 and DSW2 remain unaffected.',
      reportedSymptoms: [
        'IPv6 clients on VLAN 10 retain link-local FE80::/10 addresses only and fail to learn a global prefix or default gateway from DSW1.',
        'IPv4 reachability between ASW1, DSW1, and R1 continues operating normally.',
        'First-hop security enforcement on ASW1 lists an unexpected attachment on the primary trunk toward DSW1.',
      ],
      constraints: [
        'Keep IPv6 RA Guard (`HOST-RA-GUARD`) enforced on end-user access port FastEthernet0/1.',
        'Keep IPv6 DHCPv6 Guard (`HOST-DHCP6-GUARD`) enforced on end-user access port FastEthernet0/1.',
        'Do not change `device-role host` inside `HOST-RA-GUARD` or `device-role client` inside `HOST-DHCP6-GUARD`.',
      ],
      successCriteria: [
        'ASW1 Port-channel2 no longer drops legitimate Router Advertisements with `HOST-RA-GUARD`.',
        'FastEthernet0/1 keeps both `HOST-RA-GUARD` and `HOST-DHCP6-GUARD` attached with host/client roles intact.',
      ],
      primaryDeviceIds: ['ASW1'],
    },
    faults: [
      {
        id: 'fault-ipv6-fhs-asw1-uplink-raguard',
        title: 'HOST-RA-GUARD attached to ASW1 router-facing uplink Port-channel2',
        deviceIds: ['ASW1'],
        topicId: 'ipv6-first-hop-security',
        configPatches: [
          {
            action: 'add-line',
            deviceId: 'ASW1',
            section: 'interface Port-channel2',
            afterMatch: '^ip arp inspection trust$',
            value: 'ipv6 nd raguard attach-policy HOST-RA-GUARD',
          },
        ],
        resolutionChecks: {
          type: 'line-absent',
          deviceId: 'ASW1',
          section: 'interface Port-channel2',
          pattern: '^ipv6\\s+nd\\s+raguard\\s+attach-policy\\s+HOST-RA-GUARD$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show ipv6 nd raguard$',
            mode: 'replace',
            output: `Target               Policy               Feature        Target range
Port-channel2        HOST-RA-GUARD        RA guard       vlan all
FastEthernet0/1      HOST-RA-GUARD        RA guard       vlan all`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'ASW1',
          message:
            '%IPV6_RAGUARD-6-POLICY_DETACH: Policy HOST-RA-GUARD removed from Port-channel2; legitimate Router Advertisements permitted',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'interface Port-channel2',
            'no ipv6 nd raguard attach-policy HOST-RA-GUARD',
            'end',
          ],
        },
        rootCause:
          'IPv6 RA Guard policy `HOST-RA-GUARD` (`device-role host`) was mistakenly attached to router-facing uplink Port-channel2 on ASW1, dropping legitimate Router Advertisements from DSW1.',
        verificationCommand: 'show ipv6 nd raguard',
        verificationDeviceId: 'ASW1',
        debriefExplanation:
          'An IPv6 RA Guard policy with `device-role host` silently drops all ICMPv6 Router Advertisement (type 134) frames entering the port. Applying it on end-user access ports (FastEthernet0/1) prevents rogue RAs, but attaching it on an uplink facing a legitimate default-gateway router (Port-channel2 to DSW1) breaks SLAAC for all downstream clients. Detach `HOST-RA-GUARD` from Port-channel2 (or attach a separate `device-role router` policy if policy tracking is desired) while leaving host/client policies active on FastEthernet0/1.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-access-ra-guard',
        description: 'Keep `HOST-RA-GUARD` attached to end-user port FastEthernet0/1 on ASW1.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'ASW1',
          section: 'interface FastEthernet0/1',
          pattern: '^ipv6\\s+nd\\s+raguard\\s+attach-policy\\s+HOST-RA-GUARD$',
        },
      },
      {
        id: 'keep-access-dhcpv6-guard',
        description: 'Keep `HOST-DHCP6-GUARD` attached to end-user port FastEthernet0/1 on ASW1.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'ASW1',
          section: 'interface FastEthernet0/1',
          pattern: '^ipv6\\s+dhcp\\s+guard\\s+attach-policy\\s+HOST-DHCP6-GUARD$',
        },
      },
      {
        id: 'keep-host-ra-policy-role',
        description: 'Keep `device-role host` inside `ipv6 nd raguard policy HOST-RA-GUARD`.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'ASW1',
          section: 'ipv6 nd raguard policy HOST-RA-GUARD',
          pattern: '^device-role\\s+host$',
        },
      },
      {
        id: 'keep-client-dhcp6-policy-role',
        description: 'Keep `device-role client` inside `ipv6 dhcp guard policy HOST-DHCP6-GUARD`.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'ASW1',
          section: 'ipv6 dhcp guard policy HOST-DHCP6-GUARD',
          pattern: '^device-role\\s+client$',
        },
      },
    ],
    progressiveHints: [
      'Review which ASW1 interfaces have IPv6 first-hop security policies attached, paying special attention to the uplink toward DSW1.',
      'Run `show ipv6 nd raguard` and `show ipv6 dhcp guard` on ASW1 to compare policies applied on FastEthernet0/1 versus Port-channel2.',
      'Remove `ipv6 nd raguard attach-policy HOST-RA-GUARD` from `interface Port-channel2` on ASW1 without altering `FastEthernet0/1` or the `HOST-RA-GUARD` policy definition.',
    ],
  },
];
