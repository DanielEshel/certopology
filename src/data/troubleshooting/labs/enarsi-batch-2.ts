import type { TroubleshootingLabDefinition } from '../../../types/troubleshooting-lab';

export const ENARSI_BATCH_2_LABS: TroubleshootingLabDefinition[] = [
  {
    id: 'ts-enarsi-eigrp-adv-l2',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['eigrp-advanced'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 16,
    title: 'Branch Spoke Subnets Unreachable After Maintenance Window',
    baseTopologyId: 'golden-eigrp-redist',
    ticket: {
      scenario:
        'Following a planned maintenance window at branch site R5, users in the core and edge sites (R1, R2, R3, and R4) can no longer reach branch LANs 10.40.1.0/24 or 10.40.2.0/24, nor the branch management address 10.255.1.5/32. Core-to-ASBR connectivity across R1, R2, R3, and R4 remains healthy.',
      reportedSymptoms: [
        'ICMP tests from R1 (172.16.10.1) to 10.40.1.1 and 10.255.1.5 time out with 0 percent success.',
        'R3 and R4 do not have 10.40.0.0/22 or 10.255.1.5/32 installed in their routing tables.',
        'Branch R5 has lost learned routes to 172.16.10.0/24 and cannot reach the R1 edge LAN.',
        'R4 maintains healthy adjacencies with R2 and R3; only the spoke side is impacted.',
      ],
      constraints: [
        'Keep R5 configured as an EIGRP stub router.',
        'Do not alter EIGRP metric weights on R4, R2, or R3.',
        'Do not remove the existing MD5 authentication or summarization on R5.',
      ],
      successCriteria: [
        'R4 and R5 establish a stable EIGRP Named Mode AS 100 neighbor adjacency.',
        'R1, R2, R3, and R4 learn 10.40.0.0/22 and 10.255.1.5/32 via R5.',
        'R1 (source 172.16.10.1) can ping 10.40.1.1 and 10.255.1.5, and R5 can reach 172.16.10.1.',
      ],
      primaryDeviceIds: ['R3', 'R4', 'R5'],
    },
    faults: [
      {
        id: 'fault-eigrp-k-values',
        title: 'EIGRP K-Value Metric Weight Mismatch on R5',
        deviceIds: ['R5'],
        topicId: 'eigrp-advanced',
        configPatches: [
          {
            action: 'replace-block',
            deviceId: 'R5',
            match: '^router eigrp NAMED$',
            lines: [
              'router eigrp NAMED',
              ' !',
              ' address-family ipv4 unicast autonomous-system 100',
              '  eigrp router-id 10.255.1.5',
              '  eigrp stub connected summary',
              '  network 10.1.45.0 0.0.0.3',
              '  network 10.255.1.5 0.0.0.0',
              '  network 10.40.1.0 0.0.0.255',
              '  network 10.40.2.0 0.0.0.255',
              '  af-interface GigabitEthernet0/0',
              '   authentication mode md5',
              '   authentication key-chain EIGRP-AUTH',
              '   summary-address 10.40.0.0 255.255.252.0',
              '  exit-af-interface',
              '  topology base',
              '   metric weights 0 1 1 1 0 0',
              '  exit-af-topology',
              ' exit-address-family',
            ],
          },
        ],
        resolutionChecks: {
          type: 'line-absent',
          deviceId: 'R5',
          section: 'address-family ipv4 unicast autonomous-system 100',
          pattern: '^metric weights (?!0 1 0 1 0 0(?: 0)?(?:\\s|$))',
        },
        activeOutputOverrides: [
          {
            deviceId: 'R4',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.1\\.45\\.2', remove: true },
            ],
          },
          {
            deviceId: 'R5',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'replace',
            output: `EIGRP-IPv4 VR(NAMED) Address-Family Neighbors for AS(100)
H   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq
                                                   (sec)         (ms)       Cnt Num`,
          },
          {
            deviceId: 'R5',
            commandPattern: '^show ip protocols$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'Metric weight K1=1, K2=0, K3=1, K4=0, K5=0 K6=0',
                replace: '  Metric weight K1=1, K2=1, K3=1, K4=0, K5=0 K6=0',
              },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.40\\.0\\.0/22', remove: true },
              { match: '10\\.255\\.1\\.5/32', remove: true },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip eigrp topology$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.40\\.0\\.0/22', remove: true },
              { match: 'via 10\\.1\\.45\\.2', remove: true },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.40\\.0\\.0/22', remove: true },
              { match: '10\\.255\\.1\\.5/32', remove: true },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.40\\.0\\.0/22', remove: true },
              { match: '10\\.255\\.1\\.5/32', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.40\\.0\\.0/22', remove: true },
              { match: '10\\.255\\.1\\.5/32', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.255\\.1\\.5(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.1.5, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.40\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.40\\.1\\.1 source 172\\.16\\.10\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
Packet sent with a source address of 172.16.10.1
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.40\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.40.1.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 10\\.40\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^ping 10\\.40\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R5',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.1\\.12\\.0/30', remove: true },
              { match: '10\\.1\\.13\\.0/30', remove: true },
              { match: '10\\.1\\.24\\.0/30', remove: true },
              { match: '10\\.1\\.34\\.0/30', remove: true },
              { match: '10\\.255\\.1\\.1/32', remove: true },
              { match: '10\\.255\\.1\\.2/32', remove: true },
              { match: '10\\.255\\.1\\.3/32', remove: true },
              { match: '10\\.255\\.1\\.4/32', remove: true },
              { match: '172\\.16\\.10\\.0/24', remove: true },
            ],
          },
          {
            deviceId: 'R5',
            commandPattern: '^show ip eigrp topology$',
            mode: 'patch-lines',
            linePatches: [
              { match: '172\\.16\\.10\\.0/24', remove: true },
              { match: 'via 10\\.1\\.45\\.1', remove: true },
            ],
          },
          {
            deviceId: 'R5',
            commandPattern: '^ping 172\\.16\\.10\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.16.10.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R5',
            commandPattern: '^ping 172\\.16\\.10\\.1 source 10\\.40\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.16.10.1, timeout is 2 seconds:
Packet sent with a source address of 10.40.1.1
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R5',
            commandPattern: '^traceroute 172\\.16\\.10\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.16.10.1
  1  *  *  *
  2  *  *  *`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R5',
          message:
            '%DUAL-5-NBRCHANGE: EIGRP-IPv4 100: Neighbor 10.1.45.1 (GigabitEthernet0/0) is up: new adjacency',
        },
        fixCommands: {
          R5: [
            'configure terminal',
            'router eigrp NAMED',
            'address-family ipv4 unicast autonomous-system 100',
            'topology base',
            'no metric weights 0 1 1 1 0 0',
            'exit-af-topology',
            'exit-address-family',
            'end',
          ],
        },
        rootCause:
          'R5 has non-default EIGRP metric weights (`metric weights 0 1 1 1 0 0`, setting K2=1) configured under `topology base`, which fails to match the default K-values (K1=1, K2=0, K3=1, K4=0, K5=0) on R4, R2, and R3 and prevents neighbor adjacency formation.',
        verificationCommand: 'show ip eigrp neighbors',
        verificationDeviceId: 'R4',
        debriefExplanation:
          'EIGRP requires identical metric weights (K-values) between peers to form an adjacency; mismatched K-values drop Hellos before peering completes. Restoring R5 to default K-values (`no metric weights 0 1 1 1 0 0` or `metric weights 0 1 0 1 0 0`) brings the R4-R5 adjacency back up without disturbing R4, R2, or R3.',
      },
      {
        id: 'fault-eigrp-stub-leakmap',
        title: 'EIGRP Stub Leak-Map Suppressing Branch Summary Advertisement on R5',
        deviceIds: ['R5'],
        topicId: 'eigrp-advanced',
        dependsOnFaultIds: ['fault-eigrp-k-values'],
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R5',
            section: 'address-family ipv4 unicast autonomous-system 100',
            match: '^eigrp stub connected summary$',
            value: 'eigrp stub connected leak-map RM-STUB-LEAK',
          },
          {
            action: 'add-line',
            deviceId: 'R5',
            afterMatch: '^hostname R5$',
            value: 'ip prefix-list PL-STUB-LEAK seq 10 permit 10.99.0.0/24',
          },
          {
            action: 'add-block',
            deviceId: 'R5',
            lines: [
              'route-map RM-STUB-LEAK permit 10',
              ' match ip address prefix-list PL-STUB-LEAK',
            ],
          },
        ],
        resolutionChecks: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R5',
              section: 'address-family ipv4 unicast autonomous-system 100',
              pattern: '^(?!.*receive-only)eigrp stub (?=.*\\bconnected\\b)(?=.*\\bsummary\\b)',
            },
            {
              type: 'all',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'R5',
                  section: 'address-family ipv4 unicast autonomous-system 100',
                  pattern: '^eigrp stub\\b.*\\bleak-map RM-STUB-LEAK\\b',
                },
                {
                  type: 'line-present',
                  deviceId: 'R5',
                  pattern: '^ip prefix-list PL-STUB-LEAK\\b.*permit 10\\.40\\.0\\.0/22(?:\\s|$)',
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R5',
            commandPattern: '^show ip protocols$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s+Connected Summary$',
                replace: '    Connected Leak-map RM-STUB-LEAK',
              },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.40\\.0\\.0/22', remove: true },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip eigrp topology$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.40\\.0\\.0/22', remove: true },
              { match: 'via 10\\.1\\.45\\.2', remove: true },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.40\\.0\\.0/22', remove: true },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.40\\.0\\.0/22', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.40\\.0\\.0/22', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.40\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.40\\.1\\.1 source 172\\.16\\.10\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
Packet sent with a source address of 172.16.10.1
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.40\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.40.1.1
  1 10.1.12.2 1 msec 1 msec 1 msec
  2 10.1.24.2 1 msec 1 msec 1 msec
  3  *  *  *`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.40\\.2\\.1 source 172\\.16\\.10\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.40.2.1
  1 10.1.13.2 1 msec 1 msec 1 msec
  2 10.1.34.2 2 msec 2 msec 2 msec
  3  *  *  *`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 10\\.40\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^ping 10\\.40\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R5',
            commandPattern: '^ping 172\\.16\\.10\\.1 source 10\\.40\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.16.10.1, timeout is 2 seconds:
Packet sent with a source address of 10.40.1.1
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R4',
          message:
            '%DUAL-5-NBRCHANGE: EIGRP-IPv4 100: Neighbor 10.1.45.2 (GigabitEthernet0/2) is resync: peer graceful-restart',
        },
        fixCommands: {
          R5: [
            'configure terminal',
            'router eigrp NAMED',
            'address-family ipv4 unicast autonomous-system 100',
            'no eigrp stub connected leak-map RM-STUB-LEAK',
            'eigrp stub connected summary',
            'exit-address-family',
            'end',
          ],
        },
        rootCause:
          'R5 is configured with `eigrp stub connected leak-map RM-STUB-LEAK` instead of allowing `summary` routes, and `PL-STUB-LEAK` only permits 10.99.0.0/24. Because `summary-address 10.40.0.0 255.255.252.0` suppresses the specific 10.40.1.0/24 and 10.40.2.0/24 prefixes on Gi0/0 while the stub configuration omits `summary`, R5 never advertises the branch LANs.',
        verificationCommand: 'show ip route',
        verificationDeviceId: 'R4',
        debriefExplanation:
          'When `summary-address` suppresses component subnets, an EIGRP stub router must either permit summary advertisements (`eigrp stub connected summary`) or explicitly leak the summary prefix (`10.40.0.0/22`) via `leak-map` (component /24s remain suppressed by `summary-address`). Fixing either the stub options or `PL-STUB-LEAK` restores advertisement of 10.40.0.0/22 into EIGRP and across the mutual redistribution boundary to R1.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-keep-r5-stub',
        description: 'Keep R5 configured as an EIGRP stub router.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R5',
          section: 'address-family ipv4 unicast autonomous-system 100',
          pattern: '^eigrp stub\\b',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-r4-kvalues',
        description: 'Do not alter EIGRP metric weights on R4, R2, or R3.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R4',
              section: 'address-family ipv4 unicast autonomous-system 100',
              pattern: '^metric weights 0 (?!1 0 1 0 0(?: 0)?(?:\\s|$))',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'address-family ipv4 unicast autonomous-system 100',
              pattern: '^metric weights 0 (?!1 0 1 0 0(?: 0)?(?:\\s|$))',
            },
            {
              type: 'line-present',
              deviceId: 'R3',
              section: 'address-family ipv4 unicast autonomous-system 100',
              pattern: '^metric weights 0 (?!1 0 1 0 0(?: 0)?(?:\\s|$))',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-r5-auth-summary',
        description: 'Do not remove MD5 authentication or summarization on R5 Gi0/0.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R5',
              section: 'af-interface GigabitEthernet0/0',
              pattern: '^authentication mode md5$',
            },
            {
              type: 'line-absent',
              deviceId: 'R5',
              section: 'af-interface GigabitEthernet0/0',
              pattern: '^summary-address 10\\.40\\.0\\.0 255\\.255\\.252\\.0$',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Begin by checking EIGRP neighbor state between R4 and R5, and confirm whether R3 and R4 learn any routes from R5.',
      'Compare `show ip protocols` on R4 and R5 to inspect both the EIGRP metric weight K-values and the stub routing flags, then inspect `show running-config` on R5 for prefix-lists and route-maps.',
      'Restore R5 to default metric weights under `topology base`, and either restore `eigrp stub connected summary` or update `PL-STUB-LEAK` to permit `10.40.0.0/22` while keeping R5 as a stub router.',
    ],
  },
  {
    id: 'ts-enarsi-ospf-adv-l3',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['ospf-advanced'],
    isCrossTopic: false,
    difficulty: 'advanced',
    estimatedMinutes: 22,
    title: 'End-to-End Multi-Site Enterprise Routing Outage Across R1 to R4',
    baseTopologyId: 'golden-ospf-enterprise',
    ticket: {
      scenario:
        'Users at site R1 (10.10.1.0/24) have lost connectivity to all remote enterprise segments including the backbone, site R3, and branch R4 (10.10.4.0/24, 10.255.0.4/32, and 172.20.4.0/24). Operations suspects multiple cascading changes were pushed along the R1-R2-R3-R4 transit path overnight.',
      reportedSymptoms: [
        'R1 cannot ping 10.255.0.4, 10.10.4.1, or 172.20.4.1, and traceroutes stop at the first hop.',
        'R2 has lost routes to 10.10.34.0/30, 10.10.4.0/24, and 172.20.4.0/24, and peering across the core link fails to finish converging.',
        'R3 has no active adjacency with R4 and does not learn 10.10.4.0/24 or 172.20.4.0/24.',
        'A discard route for 10.10.0.0/22 appears on R2 and a high link metric appears on R1 Gi0/1; verify whether these are actually related before modifying them.',
      ],
      constraints: [
        'Do not convert Area 20 back to a normal area on R3 or R4; preserve NSSA behavior for 172.20.4.0/24.',
        'Maintain the standard 1500-byte IP MTU across the Area 0 link; do not bypass MTU checking with `ip ospf mtu-ignore`.',
        'Do not remove ABR summarization (`area 10 range`) on R2.',
      ],
      successCriteria: [
        'R1-R2, R2-R3, and R3-R4 form FULL OSPFv2 adjacencies with consistent link parameters.',
        'R1 installs the inter-area default route plus 10.10.23.0/30, 10.10.34.0/30, 10.10.4.0/24, and 10.255.0.4/32.',
        'R1 can ping 10.255.0.4, 10.10.4.1, and 172.20.4.1, and R2/R3 see 172.20.4.0/24 as an external/NSSA route.',
      ],
      primaryDeviceIds: ['R1', 'R2', 'R3', 'R4'],
    },
    faults: [
      {
        id: 'fault-ospf-area10-nettype',
        title: 'OSPF Network Type Mismatch Between R1 and R2 (Broadcast vs Point-to-Point)',
        deviceIds: ['R1'],
        topicId: 'ospf-advanced',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            section: 'interface GigabitEthernet0/0',
            match: '^ip ospf network point-to-point$',
            value: 'ip ospf network broadcast',
          },
          {
            action: 'add-line',
            deviceId: 'R1',
            section: 'interface GigabitEthernet0/1',
            afterMatch: '^ip address 10\\.10\\.1\\.1 255\\.255\\.255\\.0$',
            value: 'ip ospf cost 500',
          },
        ],
        resolutionChecks: {
          type: 'any',
          checks: [
            {
              type: 'all',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'R1',
                  section: 'interface GigabitEthernet0/0',
                  pattern: '^ip ospf network point-to-point$',
                },
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'interface GigabitEthernet0/0',
                  pattern: '^ip ospf network point-to-point$',
                },
              ],
            },
            {
              type: 'all',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'R1',
                  section: 'interface GigabitEthernet0/0',
                  pattern: '^ip ospf network broadcast$',
                },
                {
                  type: 'any',
                  checks: [
                    {
                      type: 'line-present',
                      deviceId: 'R2',
                      section: 'interface GigabitEthernet0/0',
                      pattern: '^ip ospf network broadcast$',
                    },
                    {
                      type: 'line-absent',
                      deviceId: 'R2',
                      section: 'interface GigabitEthernet0/0',
                      pattern: '^ip ospf network\\b',
                    },
                  ],
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show ip ospf interface gigabitethernet0/0$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'Network Type POINT_TO_POINT',
                replace: '  Process ID 1, Router ID 10.255.0.1, Network Type BROADCAST, Cost: 1',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip ospf interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Gi0/1\\s+1\\s+10\\s+10\\.10\\.1\\.1/24\\s+1\\s+DR',
                replace: 'Gi0/1        1     10              10.10.1.1/24       500   DR    0/0',
              },
              {
                match: '^Gi0/0\\s+1\\s+10\\s+10\\.10\\.12\\.1/30\\s+1\\s+P2P',
                replace: 'Gi0/0        1     10              10.10.12.1/30      1     DR    1/1',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '10\\.255\\.0\\.2\\s+0\\s+FULL/\\s+-',
                replace: '10.255.0.2        0   FULL/DROTHER    00:00:35    10.10.12.2      GigabitEthernet0/0',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '0\\.0\\.0\\.0/0', remove: true },
              { match: '10\\.10\\.4\\.0/24', remove: true },
              { match: '10\\.10\\.23\\.0/30', remove: true },
              { match: '10\\.10\\.34\\.0/30', remove: true },
              { match: '10\\.255\\.0\\.2/32', remove: true },
              { match: '10\\.255\\.0\\.3/32', remove: true },
              { match: '10\\.255\\.0\\.4/32', remove: true },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.10\\.1\\.0/24', remove: true },
              { match: '10\\.255\\.0\\.1/32', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.255\\.0\\.4$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.4, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.10\\.4\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 172\\.20\\.4\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.10\\.4\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.10.4.1
  1  *  *  *
  2  *  *  *`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%OSPF-5-ADJCHG: Process 1, Nbr 10.255.0.2 on GigabitEthernet0/0 from LOADING to FULL, Loading Done',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'interface GigabitEthernet0/0',
            'ip ospf network point-to-point',
            'end',
          ],
        },
        rootCause:
          'R1 GigabitEthernet0/0 is configured as `ip ospf network broadcast` while R2 GigabitEthernet0/0 is `ip ospf network point-to-point`. Because both use 10/40 timers on Ethernet, the adjacency appears FULL, but Type-1/Type-2 LSA mismatch breaks SPF calculation and suppresses all routes across the Area 10 link. The `10.10.0.0/22 Null0` summary route on R2 and `ip ospf cost 500` on passive LAN R1 Gi0/1 are harmless red herrings.',
        verificationCommand: 'show ip ospf interface brief',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'In OSPF, matching Hello/Dead timers allow a broadcast-to-point-to-point pair to form a FULL adjacency, but SPF rejects the mismatched link representations in LSAs so zero routes are installed. Aligning R1 and R2 Gi0/0 to `point-to-point` (or both `broadcast`) restores Area 10 SPF computation; leave R2\'s legitimate ABR summary `Null0` route alone.',
      },
      {
        id: 'fault-ospf-area0-mtu',
        title: 'OSPF IP MTU Mismatch Between R2 and R3 Stalling Adjacency in EXSTART/EXCHANGE',
        deviceIds: ['R3'],
        topicId: 'ospf-advanced',
        dependsOnFaultIds: ['fault-ospf-area10-nettype'],
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R3',
            section: 'interface GigabitEthernet0/0',
            match: '^ip mtu 1500$',
            value: 'ip mtu 1400',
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
                  deviceId: 'R2',
                  section: 'interface GigabitEthernet0/1',
                  pattern: '^ip mtu 1500$',
                },
                {
                  type: 'line-absent',
                  deviceId: 'R2',
                  section: 'interface GigabitEthernet0/1',
                  pattern: '^ip mtu\\b',
                },
              ],
            },
            {
              type: 'any',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'R3',
                  section: 'interface GigabitEthernet0/0',
                  pattern: '^ip mtu 1500$',
                },
                {
                  type: 'line-absent',
                  deviceId: 'R3',
                  section: 'interface GigabitEthernet0/0',
                  pattern: '^ip mtu\\b',
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '10\\.255\\.0\\.3\\s+1\\s+FULL/DR',
                replace: '10.255.0.3        1   EXSTART/DR      00:00:37    10.10.23.2      GigabitEthernet0/1',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '10\\.255\\.0\\.2\\s+1\\s+FULL/BDR',
                replace: '10.255.0.2        1   EXCHANGE/BDR    00:00:35    10.10.23.1      GigabitEthernet0/0',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip ospf interface gigabitethernet0/0$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'Network Type BROADCAST, Cost: 1',
                replace: '  Process ID 1, Router ID 10.255.0.3, Network Type BROADCAST, Cost: 1, IP MTU 1400',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip ospf interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Gi0/1\\s+1\\s+0\\s+10\\.10\\.23\\.1/30\\s+1\\s+BDR\\s+1/1',
                replace: 'Gi0/1        1     0               10.10.23.1/30      1     BDR   0/1',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip ospf interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Gi0/0\\s+1\\s+0\\s+10\\.10\\.23\\.2/30\\s+1\\s+DR\\s+1/1',
                replace: 'Gi0/0        1     0               10.10.23.2/30      1     DR    0/1',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.10\\.4\\.0/24', remove: true },
              { match: '10\\.10\\.34\\.0/30', remove: true },
              { match: '10\\.255\\.0\\.3/32', remove: true },
              { match: '10\\.255\\.0\\.4/32', remove: true },
              { match: '172\\.20\\.4\\.0/24', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.10\\.4\\.0/24', remove: true },
              { match: '10\\.10\\.34\\.0/30', remove: true },
              { match: '10\\.255\\.0\\.3/32', remove: true },
              { match: '10\\.255\\.0\\.4/32', remove: true },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: 'via 10\\.10\\.23\\.1', remove: true },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O IA\\s+', remove: true },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 10\\.255\\.0\\.3$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.3, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 10\\.10\\.4\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^ping 10\\.255\\.0\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.255\\.0\\.4$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.4, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.10\\.4\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 172\\.20\\.4\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.10\\.4\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.10.4.1
  1 10.10.12.2 1 msec 1 msec 1 msec
  2  *  *  *`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R3',
          message:
            '%OSPF-5-ADJCHG: Process 1, Nbr 10.255.0.2 on GigabitEthernet0/0 from EXSTART to FULL, Loading Done',
        },
        fixCommands: {
          R3: [
            'configure terminal',
            'interface GigabitEthernet0/0',
            'ip mtu 1500',
            'end',
          ],
        },
        rootCause:
          'R3 GigabitEthernet0/0 is configured with `ip mtu 1400`, while R2 GigabitEthernet0/1 uses `ip mtu 1500`. OSPFv2 Database Description (DBD) packets reject the mismatched MTU, stalling the Area 0 adjacency in EXSTART/EXCHANGE.',
        verificationCommand: 'show ip ospf neighbor',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'OSPF validates the Interface MTU field inside DBD packets before exchanging LSAs. Setting `ip mtu 1500` on R3 GigabitEthernet0/0 aligns both ends of the backbone link without bypassing safety checks via `ip ospf mtu-ignore`.',
      },
      {
        id: 'fault-ospf-area20-nssa',
        title: 'OSPF Area 20 Type Mismatch (Stub vs NSSA) on R3',
        deviceIds: ['R3'],
        topicId: 'ospf-advanced',
        dependsOnFaultIds: ['fault-ospf-area0-mtu'],
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R3',
            section: 'router ospf 1',
            match: '^area 20 nssa$',
            value: 'area 20 stub',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R3',
              section: 'router ospf 1',
              pattern: '^area 20 nssa(?:\\s|$)',
            },
            {
              type: 'line-present',
              deviceId: 'R4',
              section: 'router ospf 1',
              pattern: '^area 20 nssa(?:\\s|$)',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R3',
            commandPattern: '^show ip protocols$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'Number of areas in this router is 2\\. 1 normal 0 stub 1 nssa',
                replace: '  Number of areas in this router is 2. 1 normal 1 stub 0 nssa',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip ospf$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'It is a NSSA area',
                replace: '        It is a stub area',
              },
              {
                match: 'Perform type-7/type-5 LSA translation',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.255\\.0\\.4', remove: true },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.255\\.0\\.3', remove: true },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip ospf interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Gi0/1\\s+1\\s+20\\s+10\\.10\\.34\\.1/30\\s+1\\s+P2P\\s+1/1',
                replace: 'Gi0/1        1     20              10.10.34.1/30      1     P2P   0/0',
              },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip ospf interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Gi0/0\\s+1\\s+20\\s+10\\.10\\.34\\.2/30\\s+1\\s+P2P\\s+1/1',
                replace: 'Gi0/0        1     20              10.10.34.2/30      1     P2P   0/0',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip ospf database$',
            mode: 'replace',
            output: `            OSPF Router with ID (10.255.0.3) (Process ID 1)

                Router Link States (Area 0)
Link ID         ADV Router      Age         Seq#       Checksum Link count
10.255.0.2      10.255.0.2      410         0x80000005 0x004111 2
10.255.0.3      10.255.0.3      409         0x80000005 0x003912 2

                Summary Net Link States (Area 0)
Link ID         ADV Router      Age         Seq#       Checksum
10.10.0.0       10.255.0.2      405         0x80000002 0x002A09
10.10.12.0      10.255.0.2      405         0x80000002 0x003C11

                Router Link States (Area 20)
Link ID         ADV Router      Age         Seq#       Checksum Link count
10.255.0.3      10.255.0.3      412         0x80000003 0x002B11 2`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.10\\.4\\.0/24', remove: true },
              { match: '10\\.255\\.0\\.4/32', remove: true },
              { match: '172\\.20\\.4\\.0/24', remove: true },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.10\\.4\\.0/24', remove: true },
              { match: '10\\.255\\.0\\.4/32', remove: true },
              { match: '172\\.20\\.4\\.0/24', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.10\\.4\\.0/24', remove: true },
              { match: '10\\.255\\.0\\.4/32', remove: true },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 10\\.10\\.4\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R4',
            commandPattern: '^ping 10\\.10\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R4',
            commandPattern: '^traceroute 10\\.10\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.10.1.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.255\\.0\\.4$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.4, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.10\\.4\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 172\\.20\\.4\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.10\\.4\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.10.4.1
  1 10.10.12.2 1 msec 1 msec 1 msec
  2 10.10.23.2 1 msec 1 msec 1 msec
  3  *  *  *`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R3',
          message:
            '%OSPF-5-ADJCHG: Process 1, Nbr 10.255.0.4 on GigabitEthernet0/1 from LOADING to FULL, Loading Done',
        },
        fixCommands: {
          R3: [
            'configure terminal',
            'router ospf 1',
            'area 20 nssa',
            'end',
          ],
        },
        rootCause:
          'ABR R3 has Area 20 configured as `area 20 stub` instead of `area 20 nssa`. The E-bit / N-bit mismatch in OSPF Hello options prevents R3 and R4 from forming an adjacency, and stub areas cannot accept ASBR Type-7 LSAs for 172.20.4.0/24.',
        verificationCommand: 'show ip ospf neighbor',
        verificationDeviceId: 'R3',
        debriefExplanation:
          'All routers attached to an OSPF area must agree on the area flag options in Hello packets. Changing R3 back to `area 20 nssa` restores the R3-R4 adjacency and enables Type-7-to-Type-5 translation for 172.20.4.0/24 into the backbone.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-keep-area20-nssa',
        description: 'Do not convert Area 20 back to a normal area on R3 or R4.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'router ospf 1',
              pattern: '^area 20 (?:stub|nssa)\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'R4',
              section: 'router ospf 1',
              pattern: '^area 20 nssa\\b',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-mtu-ignore',
        description: 'Do not bypass MTU checking with `ip ospf mtu-ignore` on R2 or R3.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip ospf mtu-ignore(?:\\s|$)',
            },
            {
              type: 'line-present',
              deviceId: 'R3',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip ospf mtu-ignore(?:\\s|$)',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-r2-summary',
        description: 'Do not remove the existing `area 10 range` summarization on R2.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R2',
          section: 'router ospf 1',
          pattern: '^area 10 range 10\\.10\\.0\\.0 255\\.255\\.252\\.0$',
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Troubleshoot hop by hop from R1 -> R2 -> R3 -> R4. Verify interface settings on R1-R2, neighbor states on R2-R3, and area flags on R3-R4.',
      'Run `show ip ospf interface brief` on R1 and R2, `show ip ospf neighbor` and `show ip ospf interface gigabitethernet0/0` on R2 and R3, and `show ip ospf` on R3 and R4.',
      'Align R1 Gi0/0 to `point-to-point`, raise R3 Gi0/0 `ip mtu` to `1500` (without `mtu-ignore`), and configure `area 20 nssa` on R3. Leave the `10.10.0.0/22 Null0` summary route on R2 and cost on R1 Gi0/1 alone.',
    ],
  },
  {
    id: 'ts-enarsi-bgp-adv-l3',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['bgp-advanced'],
    isCrossTopic: false,
    difficulty: 'advanced',
    estimatedMinutes: 22,
    title: 'Dual-Homed External Traffic Steering Over Backup Carrier',
    baseTopologyId: 'golden-bgp-dualhomed',
    ticket: {
      scenario:
        'Enterprise AS 65100 is intended to send all outbound Internet traffic toward 192.0.2.0/24 and 198.51.100.0/24 out the primary ISP1 link on R1 (203.0.113.2), keeping ISP2 on R2 (203.0.113.6) as a standby exit. Following a change window, core router R3 and edge routers R1 and R2 are steering external traffic toward ISP2 instead, and internal peer prefix exchange through R3 has stopped working properly.',
      reportedSymptoms: [
        'Traceroutes from R3 to 192.0.2.1 and 198.51.100.1 traverse R2 and ISP2 (203.0.113.6) instead of R1 and ISP1 (203.0.113.2).',
        'R1 and R2 receive zero prefixes from internal peer 10.255.2.3 (R3).',
        'R3 cannot select the path advertised by R1 (10.255.2.1) as best for external prefixes.',
        'An AS-path prepend sequence appears on R2 outbound policy to ISP2; verify whether this affects outbound path selection before changing it.',
      ],
      constraints: [
        'Do not build an iBGP full-mesh directly between R1 and R2; continue using R3 as the route reflector.',
        'Do not redistribute BGP routes into OSPF on any router.',
        'Keep the primary ISP1 inbound LOCAL_PREF at 200 or higher and backup ISP2 below 200 (e.g., 100).',
      ],
      successCriteria: [
        'R3 selects R1 (10.255.2.1) as the best BGP next hop for 192.0.2.0/24 and 198.51.100.0/24.',
        'R3 reflects valid BGP prefixes to both R1 and R2.',
        'Outbound traffic from R1, R2, and R3 to 192.0.2.1 and 198.51.100.1 exits via R1 and ISP1 (203.0.113.2).',
      ],
      primaryDeviceIds: ['R1', 'R2', 'R3'],
    },
    faults: [
      {
        id: 'fault-bgp-r1-nhs',
        title: 'Missing next-hop-self on R1 Toward Route Reflector R3',
        deviceIds: ['R1'],
        topicId: 'bgp-advanced',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'R1',
            section: 'router bgp 65100',
            match: '^neighbor 10\\.255\\.2\\.3 next-hop-self$',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R1',
          section: 'router bgp 65100',
          pattern: '^neighbor 10\\.255\\.2\\.3 next-hop-self(?:\\s+all)?$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show ip bgp neighbors$',
            mode: 'patch-lines',
            linePatches: [
              { match: 'NEXT_HOP is always this router to this neighbor', remove: true },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.2\\.2\\s+4\\s+65100',
                replace: '10.255.2.2      4        65100      84      83       10    0    0 01:12:12        3',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip bgp neighbors$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'Prefixes Current: 1 \\(Consumes 80 bytes\\)',
                replace: '    Prefixes Current: 3 (Consumes 240 bytes)',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip bgp$',
            mode: 'replace',
            output: `BGP table version is 10, local router ID is 10.255.2.3
Status codes: s suppressed, d damped, h history, * valid, > best, i - internal, r RIB-failure
Origin codes: i - IGP, e - EGP, ? - incomplete

   Network          Next Hop            Metric LocPrf Weight Path
*>i192.0.2.0/24     10.255.2.2               0    100      0 65002 65001 i
  i                 203.0.113.2              0    200      0 65001 i
*>i198.18.0.0/22    10.255.2.1               0    100      0 i
* i                 10.255.2.2               0    100      0 i
*>i198.51.100.0/24  10.255.2.2               0    100      0 65002 i
  i                 203.0.113.2              0    200      0 65001 65002 i`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'B\\s+192\\.0\\.2\\.0/24.*10\\.255\\.2\\.1',
                replace: 'B     192.0.2.0/24 [200/0] via 10.255.2.2, 01:12:04',
              },
              {
                match: 'B\\s+198\\.51\\.100\\.0/24.*10\\.255\\.2\\.1',
                replace: 'B     198.51.100.0/24 [200/0] via 10.255.2.2, 01:12:04',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^traceroute 192\\.0\\.2\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 192.0.2.1
  1 10.20.23.1 2 msec 2 msec 3 msec
  2 203.0.113.6 18 msec 19 msec 20 msec`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^traceroute 198\\.51\\.100\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 198.51.100.1
  1 10.20.23.1 2 msec 2 msec 2 msec
  2 203.0.113.6 19 msec 18 msec 20 msec
  3 198.51.100.1 29 msec 28 msec 31 msec`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R3',
          message:
            '%BGP-5-NBR_RESET: Neighbor 10.255.2.1 soft outbound update completed, next-hop reachable via OSPF',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'router bgp 65100',
            'neighbor 10.255.2.3 next-hop-self',
            'end',
          ],
        },
        rootCause:
          'R1 lacks `neighbor 10.255.2.3 next-hop-self`, so eBGP routes received from ISP1 are advertised internally with next-hop 203.0.113.2. Because 203.0.113.0/30 is not in OSPF Area 0, R3 marks R1\'s paths inaccessible (no `*` valid / `>` best-path flag) and selects R2 instead.',
        verificationCommand: 'show ip bgp',
        verificationDeviceId: 'R3',
        debriefExplanation:
          'iBGP preserves the eBGP next-hop IP by default. Without `next-hop-self` on R1 (and without advertising the external link subnet into OSPF), R3 cannot recursively resolve 203.0.113.2 and discards R1\'s advertisements as invalid. R2\'s AS-path prepend on `RM-ISP2-OUT` only influences inbound return traffic from ISP2 and is a harmless red herring.',
      },
      {
        id: 'fault-bgp-locpref-inversion',
        title: 'Inverted Inbound LOCAL_PREF Policy Favoring Backup ISP2',
        deviceIds: ['R1', 'R2'],
        topicId: 'bgp-advanced',
        dependsOnFaultIds: ['fault-bgp-r3-rr-client'],
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            section: 'route-map RM-ISP1-IN permit 10',
            match: '^set local-preference 200$',
            value: 'set local-preference 100',
          },
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'route-map RM-ISP2-IN permit 10',
            match: '^set local-preference 100$',
            value: 'set local-preference 200',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'route-map RM-ISP1-IN permit 10',
              pattern: '^set local-preference (?:2\\d\\d|[3-9]\\d\\d)$',
            },
            {
              type: 'any',
              checks: [
                {
                  type: 'line-absent',
                  deviceId: 'R2',
                  section: 'route-map RM-ISP2-IN permit 10',
                  pattern: '^set local-preference\\b',
                },
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'route-map RM-ISP2-IN permit 10',
                  pattern: '^set local-preference (?:[1-9]?\\d|1\\d\\d)$',
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show route-map$',
            mode: 'patch-lines',
            linePatches: [
              { match: 'local-preference 200', replace: '    local-preference 100' },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show route-map$',
            mode: 'patch-lines',
            linePatches: [
              { match: 'local-preference 100', replace: '    local-preference 200' },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip bgp$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '\\*> 192\\.0\\.2\\.0/24\\s+203\\.0\\.113\\.2',
                replace: '*>i192.0.2.0/24     10.255.2.2               0    200      0 65002 65001 i\n*                   203.0.113.2              0    100      0 65001 i',
              },
              {
                match: '\\*> 198\\.51\\.100\\.0/24\\s+203\\.0\\.113\\.2',
                replace: '*>i198.51.100.0/24  10.255.2.2               0    200      0 65002 i\n*                   203.0.113.2              0    100      0 65001 65002 i',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'B\\s+192\\.0\\.2\\.0/24.*203\\.0\\.113\\.2',
                replace: 'B     192.0.2.0/24 [200/0] via 10.255.2.2, 01:12:04',
              },
              {
                match: 'B\\s+198\\.51\\.100\\.0/24.*203\\.0\\.113\\.2',
                replace: 'B     198.51.100.0/24 [200/0] via 10.255.2.2, 01:12:04',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 192\\.0\\.2\\.1$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*1 203\\.0\\.113\\.2\\b',
                replace: '  1 10.20.12.2 2 msec 2 msec 3 msec\n  2 203.0.113.6 18 msec 19 msec 20 msec',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 198\\.51\\.100\\.1$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*1 203\\.0\\.113\\.2\\b',
                replace: '  1 10.20.12.2 2 msec 2 msec 2 msec\n  2 203.0.113.6 19 msec 19 msec 20 msec',
              },
              {
                match: '^\\s*2 198\\.51\\.100\\.1\\b',
                replace: '  3 198.51.100.1 28 msec 29 msec 31 msec',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip bgp$',
            mode: 'patch-lines',
            linePatches: [
              { match: '\\*>i192\\.0\\.2\\.0/24\\s+10\\.255\\.2\\.1', remove: true },
              {
                match: '^\\*>?\\s*(?:192\\.0\\.2\\.0/24\\s+)?203\\.0\\.113\\.6\\s+0\\s+100\\s+0\\s+65002 65001 i$',
                replace: '*> 192.0.2.0/24     203.0.113.6              0    200      0 65002 65001 i',
              },
              { match: '\\*>i198\\.51\\.100\\.0/24\\s+10\\.255\\.2\\.1', remove: true },
              {
                match: '^\\*>?\\s*(?:198\\.51\\.100\\.0/24\\s+)?203\\.0\\.113\\.6\\s+0\\s+100\\s+0\\s+65002 i$',
                replace: '*> 198.51.100.0/24  203.0.113.6              0    200      0 65002 i',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'B\\s+192\\.0\\.2\\.0/24.*10\\.255\\.2\\.1',
                replace: 'B     192.0.2.0/24 [20/0] via 203.0.113.6, 01:12:05',
              },
              {
                match: 'B\\s+198\\.51\\.100\\.0/24.*10\\.255\\.2\\.1',
                replace: 'B     198.51.100.0/24 [20/0] via 203.0.113.6, 01:12:05',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^traceroute 192\\.0\\.2\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 192.0.2.1
  1 203.0.113.6 18 msec 19 msec 20 msec`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^traceroute 198\\.51\\.100\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 198.51.100.1
  1 203.0.113.6 19 msec 19 msec 20 msec
  2 198.51.100.1 28 msec 29 msec 31 msec`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip bgp$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '\\*>i192\\.0\\.2\\.0/24\\s+10\\.255\\.2\\.1',
                replace: '*>i192.0.2.0/24     10.255.2.2               0    200      0 65002 65001 i',
              },
              {
                match: '\\*>i198\\.51\\.100\\.0/24\\s+10\\.255\\.2\\.1',
                replace: '*>i198.51.100.0/24  10.255.2.2               0    200      0 65002 i',
              },
              {
                match: '^\\*>i192\\.0\\.2\\.0/24\\s+10\\.255\\.2\\.2\\s+0\\s+100\\b',
                replace: '*>i192.0.2.0/24     10.255.2.2               0    200      0 65002 65001 i',
              },
              {
                match: '^\\*>i198\\.51\\.100\\.0/24\\s+10\\.255\\.2\\.2\\s+0\\s+100\\b',
                replace: '*>i198.51.100.0/24  10.255.2.2               0    200      0 65002 i',
              },
              {
                match: '^  i\\s+203\\.0\\.113\\.2\\s+0\\s+200\\s+0\\s+65001 i$',
                replace: '  i                 203.0.113.2              0    100      0 65001 i',
              },
              {
                match: '^  i\\s+203\\.0\\.113\\.2\\s+0\\s+200\\s+0\\s+65001 65002 i$',
                replace: '  i                 203.0.113.2              0    100      0 65001 65002 i',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'B\\s+192\\.0\\.2\\.0/24.*10\\.255\\.2\\.1',
                replace: 'B     192.0.2.0/24 [200/0] via 10.255.2.2, 01:12:04',
              },
              {
                match: 'B\\s+198\\.51\\.100\\.0/24.*10\\.255\\.2\\.1',
                replace: 'B     198.51.100.0/24 [200/0] via 10.255.2.2, 01:12:04',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^traceroute 192\\.0\\.2\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 192.0.2.1
  1 10.20.23.1 2 msec 2 msec 3 msec
  2 203.0.113.6 18 msec 19 msec 20 msec`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^traceroute 198\\.51\\.100\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 198.51.100.1
  1 10.20.23.1 2 msec 2 msec 2 msec
  2 203.0.113.6 19 msec 18 msec 20 msec
  3 198.51.100.1 29 msec 28 msec 31 msec`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%BGP-5-ROUTE_POLICY: Best-path updated for 192.0.2.0/24 and 198.51.100.0/24 via 203.0.113.2 (LOCAL_PREF 200)',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'route-map RM-ISP1-IN permit 10',
            'set local-preference 200',
            'end',
          ],
          R2: [
            'configure terminal',
            'route-map RM-ISP2-IN permit 10',
            'set local-preference 100',
            'end',
          ],
        },
        rootCause:
          'Inbound route-map `RM-ISP1-IN` on R1 sets `local-preference 100`, while `RM-ISP2-IN` on backup router R2 sets `local-preference 200`. Because BGP prefers higher LOCAL_PREF across the AS, all routers select R2/ISP2 for outbound traffic.',
        verificationCommand: 'traceroute 192.0.2.1',
        verificationDeviceId: 'R3',
        debriefExplanation:
          'LOCAL_PREF is the first path-selection tie-breaker after Weight and is exchanged across iBGP peers. Restoring `RM-ISP1-IN` to 200 and `RM-ISP2-IN` to 100 steers AS 65100 outbound traffic back to primary ISP1 while retaining ISP2 as automatic failover.',
      },
      {
        id: 'fault-bgp-r3-rr-client',
        title: 'Missing route-reflector-client Configuration on R3 Peer-Group',
        deviceIds: ['R3'],
        topicId: 'bgp-advanced',
        dependsOnFaultIds: ['fault-bgp-r1-nhs'],
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'R3',
            section: 'router bgp 65100',
            match: '^neighbor RR-CLIENTS route-reflector-client$',
          },
        ],
        resolutionChecks: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R3',
              section: 'router bgp 65100',
              pattern: '^neighbor RR-CLIENTS route-reflector-client$',
            },
            {
              type: 'all',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'R3',
                  section: 'router bgp 65100',
                  pattern: '^neighbor 10\\.255\\.2\\.1 route-reflector-client$',
                },
                {
                  type: 'line-present',
                  deviceId: 'R3',
                  section: 'router bgp 65100',
                  pattern: '^neighbor 10\\.255\\.2\\.2 route-reflector-client$',
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R3',
            commandPattern: '^show ip bgp neighbors$',
            mode: 'patch-lines',
            linePatches: [
              { match: 'Route-Reflector Client', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.2\\.3\\s+4\\s+65100',
                replace: '10.255.2.3      4        65100      82      84        7    0    0 01:12:15        0',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.2\\.3\\s+4\\s+65100',
                replace: '10.255.2.3      4        65100      83      84        9    0    0 01:12:12        0',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip bgp$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.255\\.2\\.2', remove: true },
              {
                match: '^\\*\\s+203\\.0\\.113\\.2\\s+0\\s+100\\s+0\\s+65001 i$',
                replace: '*> 192.0.2.0/24     203.0.113.2              0    100      0 65001 i',
              },
              {
                match: '^\\*\\s+203\\.0\\.113\\.2\\s+0\\s+100\\s+0\\s+65001 65002 i$',
                replace: '*> 198.51.100.0/24  203.0.113.2              0    100      0 65001 65002 i',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'B\\s+192\\.0\\.2\\.0/24.*10\\.255\\.2\\.2',
                replace: 'B     192.0.2.0/24 [20/0] via 203.0.113.2, 01:12:08',
              },
              {
                match: 'B\\s+198\\.51\\.100\\.0/24.*10\\.255\\.2\\.2',
                replace: 'B     198.51.100.0/24 [20/0] via 203.0.113.2, 01:12:08',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 192\\.0\\.2\\.1$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*1 10\\.20\\.12\\.2\\b',
                replace: '  1 203.0.113.2 12 msec 12 msec 14 msec',
              },
              { match: '^\\s*2 203\\.0\\.113\\.6\\b', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 198\\.51\\.100\\.1$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*1 10\\.20\\.12\\.2\\b',
                replace: '  1 203.0.113.2 14 msec 13 msec 14 msec',
              },
              { match: '^\\s*2 203\\.0\\.113\\.6\\b', remove: true },
              {
                match: '^\\s*3 198\\.51\\.100\\.1\\b',
                replace: '  2 198.51.100.1 24 msec 22 msec 25 msec',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip bgp$',
            mode: 'patch-lines',
            linePatches: [
              { match: '\\*>i192\\.0\\.2\\.0/24\\s+10\\.255\\.2\\.1', remove: true },
              {
                match: '^\\*\\s+203\\.0\\.113\\.6\\s+0\\s+100\\s+0\\s+65002 65001 i$',
                replace: '*> 192.0.2.0/24     203.0.113.6              0    100      0 65002 65001 i',
              },
              { match: '^\\* i\\s+10\\.255\\.2\\.1\\s+0\\s+100\\s+0\\s+i$', remove: true },
              { match: '\\*>i198\\.51\\.100\\.0/24\\s+10\\.255\\.2\\.1', remove: true },
              {
                match: '^\\*\\s+203\\.0\\.113\\.6\\s+0\\s+100\\s+0\\s+65002 i$',
                replace: '*> 198.51.100.0/24  203.0.113.6              0    100      0 65002 i',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'B\\s+192\\.0\\.2\\.0/24.*10\\.255\\.2\\.1',
                replace: 'B     192.0.2.0/24 [20/0] via 203.0.113.6, 01:12:05',
              },
              {
                match: 'B\\s+198\\.51\\.100\\.0/24.*10\\.255\\.2\\.1',
                replace: 'B     198.51.100.0/24 [20/0] via 203.0.113.6, 01:12:05',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^traceroute 192\\.0\\.2\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 192.0.2.1
  1 203.0.113.6 18 msec 19 msec 20 msec`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^traceroute 198\\.51\\.100\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 198.51.100.1
  1 203.0.113.6 19 msec 19 msec 20 msec
  2 198.51.100.1 28 msec 29 msec 31 msec`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R3',
          message:
            '%BGP-5-ADJCHANGE: neighbor RR-CLIENTS route-reflection enabled for IPv4 Unicast',
        },
        fixCommands: {
          R3: [
            'configure terminal',
            'router bgp 65100',
            'neighbor RR-CLIENTS route-reflector-client',
            'end',
          ],
        },
        rootCause:
          'R3 is missing `neighbor RR-CLIENTS route-reflector-client`. Because of the iBGP split-horizon rule, R3 refuses to reflect routes learned from R1 to R2 (or from R2 to R1), isolating both edge routers from each other\'s external routes.',
        verificationCommand: 'show ip bgp summary',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'Without an iBGP full-mesh, the route reflector must designate edge peers as clients (`neighbor RR-CLIENTS route-reflector-client` or individually per neighbor) so it can bypass iBGP split-horizon and reflect best paths between R1 and R2.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-no-ibgp-full-mesh',
        description: 'Do not build an iBGP full-mesh directly between R1 and R2.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'router bgp 65100',
              pattern: '^neighbor 10\\.255\\.2\\.2\\b',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'router bgp 65100',
              pattern: '^neighbor 10\\.255\\.2\\.1\\b',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-bgp-in-ospf',
        description: 'Do not redistribute BGP routes into OSPF.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'router ospf 1',
              pattern: '^redistribute bgp\\b',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'router ospf 1',
              pattern: '^redistribute bgp\\b',
            },
            {
              type: 'line-present',
              deviceId: 'R3',
              section: 'router ospf 1',
              pattern: '^redistribute bgp\\b',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Trace the control plane across R1 -> R3 -> R2: verify next-hop reachability on R3, route reflection status on R3, and inbound policy attributes on R1 and R2.',
      'Run `show ip bgp` and `show ip bgp neighbors` on R3, `show ip bgp summary` on R1 and R2, and `show route-map` on R1 and R2.',
      'Restore `next-hop-self` toward 10.255.2.3 on R1, add `route-reflector-client` for `RR-CLIENTS` on R3, and restore `RM-ISP1-IN` LOCAL_PREF to 200 and `RM-ISP2-IN` to 100. Ignore R2\'s outbound AS-path prepend.',
    ],
  },
  {
    id: 'ts-enarsi-vrf-lite-l1',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['vrf-lite'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 10,
    title: 'Customer A Site 1 Isolated from Site 2 Over Provider Core',
    baseTopologyId: 'golden-mpls-vrf',
    ticket: {
      scenario:
        'Following routine interface maintenance on provider edge router PE1, Customer A Site 1 (CE1, 172.20.1.0/24) can no longer communicate with Customer A Site 2 (CE2, 172.20.2.0/24). Customer B (172.21.1.0/24 and 172.21.2.0/24) and the provider LDP/OSPF core remain completely healthy.',
      reportedSymptoms: [
        'ICMP pings from CE1 to 172.20.2.1 time out with 0 percent success.',
        'CE1 peering session to 10.100.1.1 does not stay established.',
        'PE2 and CE2 no longer learn 10.100.1.0/30 or 172.20.1.0/24.',
        'PE1, P1, and PE2 maintain healthy core LDP and VPNv4 sessions.',
      ],
      constraints: [
        'Do not modify VRF CUST-B or its interface assignments.',
        'Do not alter global MPLS LDP or core interface GigabitEthernet0/1 settings on PE1.',
      ],
      successCriteria: [
        'PE1 restores its customer-facing GigabitEthernet0/0 link into the proper tenant context and addressing so CE1 eBGP peering re-establishes.',
        'PE1 and PE2 exchange 172.20.1.0/24 and 172.20.2.0/24 inside the tenant routing instance.',
        'CE1 can ping 172.20.2.1 with 100 percent success.',
      ],
      primaryDeviceIds: ['PE1'],
    },
    faults: [
      {
        id: 'fault-vrf-cust-a-removed',
        title: 'PE1 Gi0/0 Removed from VRF CUST-A Clearing Its IPv4 Address',
        deviceIds: ['PE1'],
        topicId: 'vrf-lite',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'PE1',
            section: 'interface GigabitEthernet0/0',
            match: '^vrf forwarding CUST-A$',
          },
          {
            action: 'remove-line',
            deviceId: 'PE1',
            section: 'interface GigabitEthernet0/0',
            match: '^ip address 10\\.100\\.1\\.1 255\\.255\\.255\\.252$',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'PE1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^vrf forwarding CUST-A$',
            },
            {
              type: 'line-present',
              deviceId: 'PE1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip address 10\\.100\\.1\\.1 255\\.255\\.255\\.252$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'PE1',
            commandPattern: '^show ip interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^GigabitEthernet0/0\\s+10\\.100\\.1\\.1',
                replace: 'GigabitEthernet0/0     unassigned      YES unset  up                    up',
              },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show vrf detail$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^\\s+Gi0/0$', remove: true },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show ip route vrf cust-a$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.100\\.1\\.0/30', remove: true },
              { match: '10\\.100\\.1\\.1/32', remove: true },
              { match: '172\\.20\\.1\\.0/24', remove: true },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show bgp vpnv4 unicast all$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.100\\.1\\.0/30', remove: true },
              { match: '172\\.20\\.1\\.0/24', remove: true },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show mpls forwarding-table$',
            mode: 'patch-lines',
            linePatches: [
              { match: '172\\.20\\.1\\.0/24\\[V\\]', remove: true },
            ],
          },
          {
            deviceId: 'CE1',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.100\\.1\\.1\\s+4\\s+65000',
                replace: '10.100.1.1      4        65000       0       0        0    0    0 never    Active',
              },
            ],
          },
          {
            deviceId: 'CE1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.100\\.2\\.0/30', remove: true },
              { match: '172\\.20\\.2\\.0/24', remove: true },
            ],
          },
          {
            deviceId: 'CE1',
            commandPattern: '^ping 172\\.20\\.2\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'CE1',
            commandPattern: '^traceroute 172\\.20\\.2\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.20.2.1
  1  *  *  *
  2  *  *  *`,
          },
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
            commandPattern: '^show ip route vrf cust-a$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.100\\.1\\.0/30', remove: true },
              { match: '172\\.20\\.1\\.0/24', remove: true },
            ],
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show bgp vpnv4 unicast all$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.100\\.1\\.0/30', remove: true },
              { match: '172\\.20\\.1\\.0/24', remove: true },
            ],
          },
          {
            deviceId: 'PE2',
            commandPattern: '^ping vrf cust-a 172\\.20\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.100\\.1\\.0/30', remove: true },
              { match: '172\\.20\\.1\\.0/24', remove: true },
            ],
          },
          {
            deviceId: 'CE2',
            commandPattern: '^ping 172\\.20\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^traceroute 172\\.20\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.20.1.1
  1 10.100.2.1 2 msec 2 msec 3 msec
  2  *  *  *`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'PE1',
          message:
            '%BGP-5-ADJCHANGE: neighbor 10.100.1.2 vpn vrf CUST-A Up',
        },
        fixCommands: {
          PE1: [
            'configure terminal',
            'interface GigabitEthernet0/0',
            'vrf forwarding CUST-A',
            'ip address 10.100.1.1 255.255.255.252',
            'end',
          ],
        },
        rootCause:
          'PE1 GigabitEthernet0/0 was removed from `vrf forwarding CUST-A`, which placed the interface back into the global routing table and automatically stripped its IPv4 address (10.100.1.1/30).',
        verificationCommand: 'show vrf detail',
        verificationDeviceId: 'PE1',
        debriefExplanation:
          'In Cisco IOS/IOS-XE, assigning or removing `vrf forwarding <name>` automatically removes the IP address from the interface. Always apply `vrf forwarding CUST-A` before re-entering `ip address 10.100.1.1 255.255.255.252` so the CE1-PE1 eBGP session inside VRF CUST-A re-establishes.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-preserve-cust-b',
        description: 'Do not modify VRF CUST-B or Loopback10 on PE1.',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'section-absent', deviceId: 'PE1', section: 'vrf definition CUST-B' },
            {
              type: 'line-absent',
              deviceId: 'PE1',
              section: 'vrf definition CUST-B',
              pattern: '^rd 65000:200$',
            },
            {
              type: 'line-absent',
              deviceId: 'PE1',
              section: 'interface Loopback10',
              pattern: '^vrf forwarding CUST-B$',
            },
            {
              type: 'line-absent',
              deviceId: 'PE1',
              section: 'interface Loopback10',
              pattern: '^ip address 172\\.21\\.1\\.1 255\\.255\\.255\\.0$',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-preserve-mpls-global',
        description: 'Do not modify global MPLS LDP configuration or Gi0/1 on PE1.',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'line-absent', deviceId: 'PE1', pattern: '^mpls label protocol ldp$' },
            {
              type: 'line-absent',
              deviceId: 'PE1',
              pattern: '^mpls ldp router-id Loopback0 force$',
            },
            {
              type: 'line-absent',
              deviceId: 'PE1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^mpls ip$',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Focus on PE1\'s customer-facing link toward CE1 (GigabitEthernet0/0).',
      'Run `show ip interface brief` and `show vrf detail` on PE1 to inspect interface membership and IP addressing for CUST-A.',
      'Rebind PE1 GigabitEthernet0/0 with `vrf forwarding CUST-A` first, then restore `ip address 10.100.1.1 255.255.255.252`.',
    ],
  },
  {
    id: 'ts-enarsi-bfd-ops-l1',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['bfd-operations'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 10,
    title: 'Slow Link-Failure Convergence on the R1-to-R2 Segment',
    baseTopologyId: 'golden-ospf-enterprise',
    ticket: {
      scenario:
        'During scheduled failover testing between R1 and R2, simulated link interruptions take roughly 40 seconds to recover instead of achieving sub-second convergence. Steady-state routing and reachability across R1, R2, R3, and R4 remain operational, and failover on the R2-to-R3 backbone segment still recovers in under one second.',
      reportedSymptoms: [
        'Fast failure detection peer table on R1 shows no active session to 10.10.12.2.',
        'R2 maintains an active fast failure detection session with R3 (10.10.23.2), but not with R1 (10.10.12.1).',
        'R1 and R2 still exchange routes normally during steady state.',
      ],
      constraints: [
        'Do not remove or disable BFD on R1 GigabitEthernet0/0.',
        'Do not modify OSPF hello or dead timer intervals on R1 or R2 as a workaround.',
      ],
      successCriteria: [
        'R1 and R2 establish an active Up/Up BFD session across 10.10.12.1 <-> 10.10.12.2.',
        'R2 keeps its existing 100ms/100ms multiplier 3 BFD interval parameters on GigabitEthernet0/0.',
        'OSPF maintains sub-second BFD-assisted failure detection without changing OSPF hello/dead timers.',
      ],
      primaryDeviceIds: ['R1', 'R2'],
    },
    faults: [
      {
        id: 'fault-bfd-r2-unattached',
        title: 'OSPF BFD Registration Removed from R2 GigabitEthernet0/0',
        deviceIds: ['R2'],
        topicId: 'bfd-operations',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/0',
            match: '^ip ospf bfd$',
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
                  deviceId: 'R2',
                  section: 'interface GigabitEthernet0/0',
                  pattern: '^ip ospf bfd$',
                },
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'router ospf 1',
                  pattern: '^bfd all-interfaces(?:\\s|$)',
                },
              ],
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/0',
              pattern: '^bfd interval 100 min_rx 100 multiplier 3(?:\\s|$)',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show bfd neighbors$',
            mode: 'replace',
            output: `IPv4 Sessions
NeighAddr                              LD/RD         RH/RS     State     Int`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^show bfd neighbors$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.10\\.12\\.1', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip ospf interface gigabitethernet0/0$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'BFD enabled',
                replace: '  BFD enabled (session down)',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip ospf interface gigabitethernet0/0$',
            mode: 'patch-lines',
            linePatches: [
              { match: 'BFD enabled', remove: true },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%BFDFSM-6-BFD_SESS_UP: BFD-SYSLOG: BFD session ld:1 handle:1 is going UP',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'interface GigabitEthernet0/0',
            'ip ospf bfd',
            'end',
          ],
        },
        rootCause:
          'Although `bfd interval 100 min_rx 100 multiplier 3` is still configured on R2 GigabitEthernet0/0, `ip ospf bfd` was removed (and `bfd all-interfaces` is not enabled under `router ospf 1`), so OSPF never registers its R1 neighbor with BFD.',
        verificationCommand: 'show bfd neighbors',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'Configuring `bfd interval` defines detection timers on the interface, but a routing protocol must explicitly register with BFD via `ip ospf bfd` (per interface) or `bfd all-interfaces` (under `router ospf 1`). Without registration, OSPF falls back to its 40-second dead timer.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-keep-bfd-r1',
        description: 'Do not remove or disable BFD on R1 or explicitly disable it on R2.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip ospf bfd$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^bfd interval\\b',
            },
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip ospf bfd disable$',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip ospf bfd disable$',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-ospf-timer-workaround',
        description: 'Do not adjust OSPF hello/dead intervals on R1 or R2 as a workaround.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip ospf (?:hello|dead)-interval\\b',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip ospf (?:hello|dead)-interval\\b',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Compare the R1-R2 link configuration on R1 Gi0/0 against R2 Gi0/0.',
      'Run `show bfd neighbors` and `show ip ospf interface gigabitethernet0/0` on both R1 and R2 to see which side is missing BFD registration.',
      'Re-enable OSPF BFD registration on R2 with either `ip ospf bfd` under GigabitEthernet0/0 or `bfd all-interfaces` under `router ospf 1`.',
    ],
  },
];
