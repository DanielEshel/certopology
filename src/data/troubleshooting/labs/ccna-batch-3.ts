import type { TroubleshootingLabDefinition } from '../../../types/troubleshooting-lab';

export const CCNA_BATCH_3_LABS: TroubleshootingLabDefinition[] = [
  {
    id: 'ts-ccna-static-route-l1',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-routing-table-static'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 8,
    title: 'Remote Branch Server Site Cannot Reach External Destinations',
    baseTopologyId: 'golden-branch-services',
    ticket: {
      scenario:
        'After routine maintenance on the remote branch router R2, hosts on the 10.1.1.0/26 server LAN can still reach the point-to-point interface on R1 (10.1.12.1) and local servers, but all traffic destined for the main branch LAN (10.1.0.0/24) and external Internet test server (198.51.100.10) times out.',
      reportedSymptoms: [
        'Ping from R2 to the ISP test server 198.51.100.10 returns 0 percent success.',
        'Ping from R2 to the main branch LAN gateway 10.1.0.1 fails completely.',
        'Direct connectivity from R2 to R1 transit IP 10.1.12.1 and local server 10.1.1.10 remains healthy.',
        'Traceroute from R2 toward 198.51.100.10 stalls without reaching R1.',
      ],
      constraints: [
        'Do not introduce dynamic routing protocols on R2; fix the static forwarding entry.',
        'Preserve ACL-SERVERS applied outbound on R2 GigabitEthernet0/1.',
      ],
      successCriteria: [
        'R2 forwards off-site and main-branch IPv4 traffic via R1 (10.1.12.1).',
        'R2 pings 10.1.0.1 and 198.51.100.10 with 100 percent success.',
      ],
      primaryDeviceIds: ['R2'],
    },
    faults: [
      {
        id: 'flt-r2-static-nexthop',
        title: 'Wrong Next-Hop IP on R2 Default Static Route',
        deviceIds: ['R2'],
        topicId: 'ccna-routing-table-static',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            match: '^ip route 0\\.0\\.0\\.0 0\\.0\\.0\\.0 10\\.1\\.12\\.1$',
            value: 'ip route 0.0.0.0 0.0.0.0 10.1.1.2',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              pattern: '^ip route 0\\.0\\.0\\.0 0\\.0\\.0\\.0 10\\.1\\.1\\.2(?:\\s|$)',
            },
            {
              type: 'any',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  pattern: '^ip route 0\\.0\\.0\\.0 0\\.0\\.0\\.0 10\\.1\\.12\\.1(?:\\s+1)?$',
                },
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  pattern:
                    '^ip route 0\\.0\\.0\\.0 0\\.0\\.0\\.0 (?:GigabitEthernet0/0|Gi0/0|Gig0/0|G0/0) 10\\.1\\.12\\.1(?:\\s+1)?$',
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Gateway of last resort is 10\\.1\\.12\\.1 to network 0\\.0\\.0\\.0$',
                replace: 'Gateway of last resort is 10.1.1.2 to network 0.0.0.0',
              },
              {
                match: '^S\\*\\s+0\\.0\\.0\\.0/0 \\[1/0\\] via 10\\.1\\.12\\.1$',
                replace: 'S*    0.0.0.0/0 [1/0] via 10.1.1.2',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 10\\.1\\.0\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.0.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 198\\.51\\.100\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 198.51.100.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^traceroute 198\\.51\\.100\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 198.51.100.10
  1  *  *  *
  2  *  *  *`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message: '%IPRT-5-ROUTE_UPDATE: Static default route 0.0.0.0/0 installed via 10.1.12.1',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'no ip route 0.0.0.0 0.0.0.0 10.1.1.2',
            'ip route 0.0.0.0 0.0.0.0 10.1.12.1',
            'end',
          ],
        },
        rootCause:
          'The static default route on R2 pointed to an unused local LAN IP (10.1.1.2) instead of the upstream peer R1 on the point-to-point link (10.1.12.1).',
        verificationCommand: 'ping 198.51.100.10',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'Because 10.1.1.2 falls within the directly connected subnet 10.1.1.0/26 on GigabitEthernet0/1, IOS installed the default static route (S* 0.0.0.0/0) and sent all off-site traffic into an unreachable local ARP target. Removing the bad static route and installing 0.0.0.0/0 via 10.1.12.1 restores forwarding to R1 and onward to the main branch and ISP.',
      },
    ],
    constraintChecks: [
      {
        id: 'cst-r2-no-dynamic-routing',
        description: 'Do not introduce dynamic routing protocols on R2.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'section-present', deviceId: 'R2', section: '^router\\s+ospf\\b' },
            { type: 'section-present', deviceId: 'R2', section: '^router\\s+eigrp\\b' },
            { type: 'section-present', deviceId: 'R2', section: '^router\\s+rip\\b' },
            { type: 'section-present', deviceId: 'R2', section: '^router\\s+bgp\\b' },
          ],
        },
      },
      {
        id: 'cst-r2-preserve-acl-servers',
        description: 'Keep ACL-SERVERS applied outbound on R2 GigabitEthernet0/1.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/1',
            pattern: '^ip access-group ACL-SERVERS out$',
          },
        },
      },
    ],
    progressiveHints: [
      'Start on R2 by comparing reachability to directly connected peer 10.1.12.1 versus off-site destinations (10.1.0.1 and 198.51.100.10).',
      'Run show ip route on R2 and inspect the Gateway of last resort and the next-hop IP address on the 0.0.0.0/0 entry.',
      'Remove the static default route referencing 10.1.1.2 on R2 and configure the default static route pointing to R1 at 10.1.12.1.',
    ],
  },
  {
    id: 'ts-ccna-ospfv2-single-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-ospfv2-single-area'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 14,
    title: 'OSPFv2 Adjacency Loss Between R1 and R2 Isolates Branch LAN',
    baseTopologyId: 'golden-ospf-enterprise',
    ticket: {
      scenario:
        'Following a change window affecting the R1–R2 point-to-point transit link (10.10.12.0/30), R1 no longer forms a dynamic routing adjacency with R2. Users on R1 LAN (10.10.1.0/24) cannot reach R4 LAN (10.10.4.0/24) or core loopbacks, while R2–R3 and R3–R4 remain fully operational.',
      reportedSymptoms: [
        'R1 and R2 no longer appear in each other’s OSPF neighbor tables.',
        'R1 lacks dynamically learned routes including 10.10.4.0/24 and 10.255.0.4/32.',
        'Ping from R1 to 10.10.4.1, 10.255.0.4, and 172.20.4.1 returns 0 percent success, and R4 cannot ping 10.10.1.1.',
        'Traceroute from R1 to 10.10.4.1 fails immediately at the first hop.',
      ],
      constraints: [
        'Keep all existing OSPF router-IDs unchanged on R1, R2, R3, and R4.',
        'Preserve passive interface suppression on user-facing LANs (R1 GigabitEthernet0/1 and R4 GigabitEthernet0/1).',
      ],
      successCriteria: [
        'R1 and R2 establish a FULL OSPFv2 adjacency over GigabitEthernet0/0.',
        'R1 learns 10.10.4.0/24 and 10.255.0.4/32 and pings 10.10.4.1 with 100 percent success.',
      ],
      primaryDeviceIds: ['R1', 'R2'],
    },
    faults: [
      {
        id: 'flt-r1-ospf-passive-transit',
        title: 'Passive-Interface Applied to R1 Transit Link GigabitEthernet0/0',
        deviceIds: ['R1'],
        topicId: 'ccna-ospfv2-single-area',
        configPatches: [
          {
            action: 'add-line',
            deviceId: 'R1',
            section: 'router ospf 1',
            afterMatch: '^passive-interface GigabitEthernet0/1$',
            value: 'passive-interface GigabitEthernet0/0',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'router ospf 1',
              pattern: '^passive-interface\\s+(?:GigabitEthernet0/0|Gi0/0|Gig0/0|G0/0)$',
            },
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'router ospf 1',
              pattern: '^passive-interface\\s+(?:GigabitEthernet0/1|Gi0/1|Gig0/1|G0/1)$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show ip protocols$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*GigabitEthernet0/1$',
                replace: '    GigabitEthernet0/0\n    GigabitEthernet0/1',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip ospf interface gigabitethernet0/0$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*Hello due in 00:00:04$',
                replace: '    No Hellos (Passive interface)',
              },
              {
                match: '^\\s*Neighbor Count is 1, Adjacent neighbor count is 1$',
                replace: '  Neighbor Count is 0, Adjacent neighbor count is 0',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip ospf interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Gi0/0\\s+1\\s+10\\s+10\\.10\\.12\\.1/30\\s+1\\s+P2P\\s+1/1$',
                replace: 'Gi0/0        1     10              10.10.12.1/30      1     P2P   0/0',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'replace',
            output: 'Neighbor ID     Pri   State           Dead Time   Address         Interface',
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.0\\.1\\s+',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'replace',
            output: `Codes: C - connected, L - local, O - OSPF, IA - OSPF inter area
Gateway of last resort is not set

C     10.10.1.0/24 is directly connected, GigabitEthernet0/1
C     10.10.12.0/30 is directly connected, GigabitEthernet0/0
C     10.255.0.1/32 is directly connected, Loopback0`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O\\s+10\\.10\\.0\\.0/22\\b', remove: true },
              { match: '^O\\s+10\\.10\\.1\\.0/24\\b', remove: true },
              { match: '^O\\s+10\\.255\\.0\\.1/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.10\\.4\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.255\\.0\\.4(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.4, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 172\\.20\\.4\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R4',
            commandPattern: '^ping 10\\.10\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.10\\.4\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.10.4.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show bfd neighbors$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.10\\.12\\.2\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show bfd neighbors$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.10\\.12\\.1\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O IA\\s+10\\.10\\.0\\.0/22\\b', remove: true },
              { match: '^O IA\\s+10\\.255\\.0\\.1/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O IA\\s+10\\.10\\.0\\.0/22\\b', remove: true },
              { match: '^O IA\\s+10\\.255\\.0\\.1/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^ping 10\\.255\\.0\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R4',
            commandPattern: '^traceroute 10\\.10\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.10.1.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip ospf database$',
            mode: 'replace',
            output: `            OSPF Router with ID (10.255.0.1) (Process ID 1)

                Router Link States (Area 10)
Link ID         ADV Router      Age         Seq#       Checksum Link count
10.255.0.1      10.255.0.1      412         0x80000004 0x004A12 4`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%OSPF-5-ADJCHG: Process 1, Nbr 10.255.0.2 on GigabitEthernet0/0 from DOWN to INIT, 1-Way Received',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'router ospf 1',
            'no passive-interface GigabitEthernet0/0',
            'end',
          ],
        },
        rootCause:
          'passive-interface GigabitEthernet0/0 was configured under router ospf 1 on R1, suppressing OSPF Hello packets across the transit link to R2.',
        verificationCommand: 'show ip ospf neighbor',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'A passive interface advertises its connected subnet into OSPF without sending or processing Hello packets on that link. Applying passive-interface to user-facing GigabitEthernet0/1 is best practice, but applying it to the transit link GigabitEthernet0/0 blocks neighbor discovery with R2.',
      },
      {
        id: 'flt-r2-ospf-timers',
        title: 'OSPFv2 Hello/Dead Timer Mismatch on R2 GigabitEthernet0/0',
        deviceIds: ['R1', 'R2'],
        topicId: 'ccna-ospfv2-single-area',
        configPatches: [
          {
            action: 'add-line',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/0',
            afterMatch: '^ip ospf network point-to-point$',
            value: 'ip ospf hello-interval 5',
          },
          {
            action: 'add-line',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/0',
            afterMatch: '^ip ospf hello-interval 5$',
            value: 'ip ospf dead-interval 20',
          },
        ],
        resolutionChecks: {
          type: 'any',
          checks: [
            {
              type: 'all',
              checks: [
                {
                  type: 'line-absent',
                  deviceId: 'R2',
                  section: 'interface GigabitEthernet0/0',
                  pattern: '^ip ospf hello-interval\\s+(?!10$)\\d+$',
                },
                {
                  type: 'line-absent',
                  deviceId: 'R2',
                  section: 'interface GigabitEthernet0/0',
                  pattern: '^ip ospf dead-interval\\s+(?!40$)\\d+$',
                },
                {
                  type: 'line-absent',
                  deviceId: 'R1',
                  section: 'interface GigabitEthernet0/0',
                  pattern: '^ip ospf hello-interval\\s+(?!10$)\\d+$',
                },
                {
                  type: 'line-absent',
                  deviceId: 'R1',
                  section: 'interface GigabitEthernet0/0',
                  pattern: '^ip ospf dead-interval\\s+(?!40$)\\d+$',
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
                  pattern: '^ip ospf hello-interval\\s+5$',
                },
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'interface GigabitEthernet0/0',
                  pattern: '^ip ospf hello-interval\\s+5$',
                },
                {
                  type: 'any',
                  checks: [
                    {
                      type: 'line-present',
                      deviceId: 'R1',
                      section: 'interface GigabitEthernet0/0',
                      pattern: '^ip ospf dead-interval\\s+20$',
                    },
                    {
                      type: 'line-absent',
                      deviceId: 'R1',
                      section: 'interface GigabitEthernet0/0',
                      pattern: '^ip ospf dead-interval\\s+',
                    },
                  ],
                },
                {
                  type: 'any',
                  checks: [
                    {
                      type: 'line-present',
                      deviceId: 'R2',
                      section: 'interface GigabitEthernet0/0',
                      pattern: '^ip ospf dead-interval\\s+20$',
                    },
                    {
                      type: 'line-absent',
                      deviceId: 'R2',
                      section: 'interface GigabitEthernet0/0',
                      pattern: '^ip ospf dead-interval\\s+',
                    },
                  ],
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show ip ospf interface gigabitethernet0/0$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5$',
                replace: '  Timer intervals configured, Hello 5, Dead 20, Wait 20, Retransmit 5',
              },
              {
                match: '^\\s*Neighbor Count is 1, Adjacent neighbor count is 1$',
                replace: '  Neighbor Count is 0, Adjacent neighbor count is 0',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip ospf interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Gi0/0\\s+1\\s+10\\s+10\\.10\\.12\\.2/30\\s+1\\s+P2P\\s+1/1$',
                replace: 'Gi0/0        1     10              10.10.12.2/30      1     P2P   0/0',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'replace',
            output: 'Neighbor ID     Pri   State           Dead Time   Address         Interface',
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.0\\.1\\s+',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'replace',
            output: `Codes: C - connected, L - local, O - OSPF, IA - OSPF inter area
Gateway of last resort is not set

C     10.10.1.0/24 is directly connected, GigabitEthernet0/1
C     10.10.12.0/30 is directly connected, GigabitEthernet0/0
C     10.255.0.1/32 is directly connected, Loopback0`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O\\s+10\\.10\\.0\\.0/22\\b', remove: true },
              { match: '^O\\s+10\\.10\\.1\\.0/24\\b', remove: true },
              { match: '^O\\s+10\\.255\\.0\\.1/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.10\\.4\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.255\\.0\\.4(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.4, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 172\\.20\\.4\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 172.20.4.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R4',
            commandPattern: '^ping 10\\.10\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.1.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.10\\.4\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.10.4.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show bfd neighbors$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.10\\.12\\.2\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show bfd neighbors$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.10\\.12\\.1\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O IA\\s+10\\.10\\.0\\.0/22\\b', remove: true },
              { match: '^O IA\\s+10\\.255\\.0\\.1/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O IA\\s+10\\.10\\.0\\.0/22\\b', remove: true },
              { match: '^O IA\\s+10\\.255\\.0\\.1/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^ping 10\\.255\\.0\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.255.0.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R4',
            commandPattern: '^traceroute 10\\.10\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.10.1.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip ospf database$',
            mode: 'replace',
            output: `            OSPF Router with ID (10.255.0.1) (Process ID 1)

                Router Link States (Area 10)
Link ID         ADV Router      Age         Seq#       Checksum Link count
10.255.0.1      10.255.0.1      412         0x80000004 0x004A12 4`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%OSPF-5-ADJCHG: Process 1, Nbr 10.255.0.1 on GigabitEthernet0/0 from LOADING to FULL, Loading Done',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'interface GigabitEthernet0/0',
            'no ip ospf hello-interval 5',
            'no ip ospf dead-interval 20',
            'end',
          ],
        },
        rootCause:
          'R2 GigabitEthernet0/0 used custom OSPF timers (Hello 5 / Dead 20) while R1 remained at default timers (Hello 10 / Dead 40), preventing adjacency formation.',
        verificationCommand: 'show ip ospf neighbor',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'OSPFv2 neighbors must agree on both Hello and Dead intervals before transitioning beyond Init. Restoring R2 GigabitEthernet0/0 to the default 10/40 timers (or configuring matching 5/20 timers on R1 GigabitEthernet0/0) resolves the mismatch and brings the adjacency to FULL once Hellos are active on both ends.',
      },
    ],
    constraintChecks: [
      {
        id: 'cst-r1-keep-rid',
        description: 'Keep R1 OSPF router-id set to 10.255.0.1.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R1',
            section: 'router ospf 1',
            pattern: '^router-id\\s+10\\.255\\.0\\.1$',
          },
        },
      },
      {
        id: 'cst-r2-keep-rid',
        description: 'Keep R2 OSPF router-id set to 10.255.0.2.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R2',
            section: 'router ospf 1',
            pattern: '^router-id\\s+10\\.255\\.0\\.2$',
          },
        },
      },
      {
        id: 'cst-r3-keep-rid',
        description: 'Keep R3 OSPF router-id set to 10.255.0.3.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R3',
            section: 'router ospf 1',
            pattern: '^router-id\\s+10\\.255\\.0\\.3$',
          },
        },
      },
      {
        id: 'cst-r4-keep-rid',
        description: 'Keep R4 OSPF router-id set to 10.255.0.4.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R4',
            section: 'router ospf 1',
            pattern: '^router-id\\s+10\\.255\\.0\\.4$',
          },
        },
      },
      {
        id: 'cst-r1-keep-passive-lan',
        description: 'Preserve passive-interface GigabitEthernet0/1 on R1.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R1',
            section: 'router ospf 1',
            pattern: '^passive-interface\\s+(?:GigabitEthernet0/1|Gi0/1|Gig0/1|G0/1)$',
          },
        },
      },
      {
        id: 'cst-r4-keep-passive-lan',
        description: 'Preserve passive-interface GigabitEthernet0/1 on R4.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R4',
            section: 'router ospf 1',
            pattern: '^passive-interface\\s+(?:GigabitEthernet0/1|Gi0/1|Gig0/1|G0/1)$',
          },
        },
      },
    ],
    progressiveHints: [
      'Compare OSPF participation and interface parameters on R1 and R2 for the 10.10.12.0/30 link (GigabitEthernet0/0).',
      'Run show ip protocols on R1 and show ip ospf interface gigabitethernet0/0 on both R1 and R2 to spot suppressed hellos and differing timers.',
      'Remove the passive-interface statement for GigabitEthernet0/0 under router ospf 1 on R1 (keeping GigabitEthernet0/1 passive), and align the Hello/Dead timers on GigabitEthernet0/0 by restoring R2 to default (10/40) or setting R1 to 5/20.',
    ],
  },
  {
    id: 'ts-ccna-fhrp-hsrp-l1',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-fhrp-redundancy'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 8,
    title: 'VLAN 10 Traffic Fails to Fail Back to Primary Distribution Switch DSW1',
    baseTopologyId: 'golden-campus-l2',
    ticket: {
      scenario:
        'After DSW1 experienced a brief power event and returned online, campus operations noticed that VLAN 10 (DATA) default-gateway forwarding remains on secondary distribution switch DSW2 (10.10.10.3) instead of returning to primary distribution switch DSW1 (10.10.10.2). VLAN 20 and VLAN 99 returned to DSW1 normally.',
      reportedSymptoms: [
        'DSW2 remains the Active gateway for VLAN 10 virtual IP 10.10.10.1 while DSW1 stays in Standby.',
        'DSW1 continues to display a higher gateway priority (110) than DSW2 (100) for VLAN 10.',
        'VLAN 20 and VLAN 99 are Active on DSW1 as designed.',
        'VLAN 10 hosts retain reachability through 10.10.10.1, but traffic traverses DSW2 suboptimally.',
      ],
      constraints: [
        'Preserve the campus virtual gateway IP address 10.10.10.1 so endpoints require zero reconfiguration.',
        'Do not alter VLAN 30 primary ownership on DSW2.',
      ],
      successCriteria: [
        'DSW1 reclaims and maintains the Active role for VLAN 10 group 10 after recovery.',
        'DSW2 returns to Standby for VLAN 10 with virtual IP 10.10.10.1 preserved.',
      ],
      primaryDeviceIds: ['DSW1', 'DSW2'],
    },
    faults: [
      {
        id: 'flt-dsw1-hsrp-no-preempt',
        title: 'HSRP Preemption Disabled on DSW1 Vlan10',
        deviceIds: ['DSW1', 'DSW2'],
        topicId: 'ccna-fhrp-redundancy',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'DSW1',
            section: 'interface Vlan10',
            match: '^standby 10 preempt$',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'DSW1',
              section: 'interface Vlan10',
              pattern: '^standby\\s+10\\s+preempt(?:\\s+delay.*)?$',
            },
            {
              type: 'line-present',
              deviceId: 'DSW1',
              section: 'interface Vlan10',
              pattern: '^standby\\s+10\\s+ip\\s+10\\.10\\.10\\.1$',
            },
            {
              type: 'line-present',
              deviceId: 'DSW1',
              section: 'interface Vlan10',
              pattern: '^standby\\s+10\\s+priority\\s+(?:10[1-9]|1[1-9]\\d|2[0-4]\\d|25[0-5])$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'DSW1',
            commandPattern: '^show standby brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Vl10\\s+10\\s+110\\s+P\\s+Active\\s+local\\s+10\\.10\\.10\\.3\\s+10\\.10\\.10\\.1$',
                replace: 'Vl10        10   110   Standby 10.10.10.3      local           10.10.10.1',
              },
            ],
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show standby brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Vl10\\s+10\\s+100\\s+P\\s+Standby\\s+10\\.10\\.10\\.2\\s+local\\s+10\\.10\\.10\\.1$',
                replace: 'Vl10        10   100 P Active  local           10.10.10.2      10.10.10.1',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'DSW1',
          message: '%HSRP-5-STATECHANGE: Vlan10 Grp 10 state Standby -> Active',
        },
        fixCommands: {
          DSW1: [
            'configure terminal',
            'interface Vlan10',
            'standby 10 preempt',
            'end',
          ],
        },
        rootCause:
          'standby 10 preempt was absent from DSW1 interface Vlan10, so DSW1 could not reclaim the Active role from lower-priority DSW2 after recovering.',
        verificationCommand: 'show standby brief',
        verificationDeviceId: 'DSW1',
        debriefExplanation:
          'By default, HSRP preemption is disabled. Even though DSW1 has priority 110 versus DSW2 priority 100, it stays in Standby after rebooting because DSW2 already holds the Active role. Enabling standby 10 preempt on DSW1 Vlan10 forces immediate failback to the primary switch without altering the virtual gateway IP 10.10.10.1.',
      },
    ],
    constraintChecks: [
      {
        id: 'cst-dsw1-preserve-vip10',
        description: 'Preserve virtual gateway IP 10.10.10.1 on DSW1 Vlan10.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'DSW1',
            section: 'interface Vlan10',
            pattern: '^standby\\s+10\\s+ip\\s+10\\.10\\.10\\.1$',
          },
        },
      },
      {
        id: 'cst-dsw2-preserve-vip10',
        description: 'Preserve virtual gateway IP 10.10.10.1 on DSW2 Vlan10.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'DSW2',
            section: 'interface Vlan10',
            pattern: '^standby\\s+10\\s+ip\\s+10\\.10\\.10\\.1$',
          },
        },
      },
      {
        id: 'cst-dsw2-preserve-vlan30',
        description: 'Preserve DSW2 HSRP priority 110 on Vlan30.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'DSW2',
            section: 'interface Vlan30',
            pattern: '^standby\\s+30\\s+priority\\s+110$',
          },
        },
      },
    ],
    progressiveHints: [
      'Inspect first-hop gateway status for VLAN 10 on both DSW1 and DSW2, comparing it against VLAN 20 and VLAN 99.',
      'Run show standby brief on DSW1 and inspect the P column on the Vl10 row.',
      'Enter interface Vlan10 on DSW1 and enable HSRP preemption for group 10 while leaving priority and virtual IP unchanged.',
    ],
  },
  {
    id: 'ts-ccna-nat-pat-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-nat-pat'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 12,
    title: 'Branch LAN and Remote Site Lose External Internet Connectivity Through R1',
    baseTopologyId: 'golden-branch-services',
    ticket: {
      scenario:
        'After a perimeter cutover on branch hub router R1, hosts on both the local branch LAN (10.1.0.0/24) and remote site LAN (10.1.1.0/26) cannot reach public Internet server 198.51.100.10. Router R1 itself can still ping both ISP1 (203.0.113.2) and 198.51.100.10 directly, and internal routing between R1 and R2 functions normally.',
      reportedSymptoms: [
        'No active dynamic address translations are created on R1 for either 10.1.0.0/24 or 10.1.1.0/26.',
        'Ping from R2 to 198.51.100.10 returns 0 percent success, while R1 directly pings 198.51.100.10 at 100 percent.',
        'Internal pings from R1 to 10.1.1.10 and from R2 to 10.1.0.1 remain healthy.',
      ],
      constraints: [
        'Continue using interface overload PAT on GigabitEthernet0/0; do not create a dynamic address pool.',
        'Keep ACL-NAT as the source-matching standard ACL referenced by the overload command.',
      ],
      successCriteria: [
        'R1 translates internal traffic using the correct WAN and LAN interface roles across GigabitEthernet0/0, GigabitEthernet0/1, and GigabitEthernet0/2.',
        'Both 10.1.0.0/24 and 10.1.1.0/26 are translated via GigabitEthernet0/0 overload and reach 198.51.100.10.',
      ],
      primaryDeviceIds: ['R1'],
    },
    faults: [
      {
        id: 'flt-r1-nat-directions',
        title: 'Reversed NAT Inside/Outside Roles on R1 WAN and LAN Interfaces',
        deviceIds: ['R1'],
        topicId: 'ccna-nat-pat',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            section: 'interface GigabitEthernet0/0',
            match: '^ip nat outside$',
            value: 'ip nat inside',
          },
          {
            action: 'replace-line',
            deviceId: 'R1',
            section: 'interface GigabitEthernet0/1',
            match: '^ip nat inside$',
            value: 'ip nat outside',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip nat outside$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip nat inside$',
            },
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip nat inside$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip nat outside$',
            },
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/2',
              pattern: '^ip nat inside$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show ip nat statistics$',
            mode: 'replace',
            output: `Total active translations: 0 (0 static, 0 dynamic; 0 extended)
Peak translations: 0
Outside interfaces:
  GigabitEthernet0/1
Inside interfaces:
  GigabitEthernet0/0 , GigabitEthernet0/2
Hits: 0  Misses: 48
Expired translations: 0`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip nat translations$',
            mode: 'replace',
            output: 'Pro Inside global      Inside local       Outside local      Outside global',
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 198\\.51\\.100\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 198.51.100.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^traceroute 198\\.51\\.100\\.10(?:\\s|$)',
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
            '%NAT-6-CONFIG: NAT roles updated (GigabitEthernet0/0 outside, GigabitEthernet0/1 inside)',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'interface GigabitEthernet0/0',
            'ip nat outside',
            'exit',
            'interface GigabitEthernet0/1',
            'ip nat inside',
            'end',
          ],
        },
        rootCause:
          'ip nat inside was applied to WAN interface GigabitEthernet0/0 and ip nat outside was applied to LAN interface GigabitEthernet0/1, preventing outbound PAT translation.',
        verificationCommand: 'show ip nat statistics',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'NAT inside-to-outside translation requires packets to arrive on an inside-marked interface and exit an outside-marked interface. Reversing the tags between GigabitEthernet0/0 and GigabitEthernet0/1 broke dynamic overload translation for all branch traffic leaving toward ISP1.',
      },
      {
        id: 'flt-r1-nat-acl-remote',
        title: 'Remote Branch Subnet 10.1.1.0/26 Omitted from ACL-NAT',
        deviceIds: ['R1'],
        topicId: 'ccna-nat-pat',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'R1',
            section: 'ip access-list standard ACL-NAT',
            match: '^permit 10\\.1\\.1\\.0 0\\.0\\.0\\.63$',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R1',
          section: 'ip access-list standard ACL-NAT',
          pattern: '^(?:\\d+\\s+)?permit\\s+10\\.1\\.1\\.0\\s+0\\.0\\.0\\.63$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show access-lists$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*20 permit 10\\.1\\.1\\.0, wildcard bits 0\\.0\\.0\\.63',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip nat statistics$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Total active translations: 2 \\(0 static, 2 dynamic; 2 extended\\)$',
                replace: 'Total active translations: 1 (0 static, 1 dynamic; 1 extended)',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip nat translations$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^tcp\\s+203\\.0\\.113\\.1:49152\\s+10\\.1\\.1\\.10:49152\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 198\\.51\\.100\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 198.51.100.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^traceroute 198\\.51\\.100\\.10(?:\\s|$)',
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
            '%NAT-6-CREATED: Dynamic translation created 10.1.1.10:49152 -> 203.0.113.1:49152',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'ip access-list standard ACL-NAT',
            'permit 10.1.1.0 0.0.0.63',
            'end',
          ],
        },
        rootCause:
          'Standard access list ACL-NAT omitted permit 10.1.1.0 0.0.0.63, excluding the remote server site from PAT overload.',
        verificationCommand: 'show access-lists',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'Even after WAN and LAN NAT interface roles are corrected, R1 only translates source addresses permitted by ACL-NAT. Adding permit 10.1.1.0 0.0.0.63 restores outbound PAT overload for the remote branch server LAN.',
      },
    ],
    constraintChecks: [
      {
        id: 'cst-r1-keep-pat-overload',
        description: 'Continue using interface overload PAT on GigabitEthernet0/0 with ACL-NAT.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R1',
            pattern:
              '^ip nat inside source list ACL-NAT interface (?:GigabitEthernet0/0|Gi0/0|Gig0/0|G0/0) overload$',
          },
        },
      },
      {
        id: 'cst-r1-no-nat-pool',
        description: 'Do not replace interface overload with a dynamic NAT address pool.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'line-present',
          deviceId: 'R1',
          pattern: '^ip nat pool\\s+',
        },
      },
      {
        id: 'cst-r1-keep-branch-nat-permit',
        description: 'Keep 10.1.0.0/24 permitted inside ACL-NAT.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R1',
            section: 'ip access-list standard ACL-NAT',
            pattern: '^(?:\\d+\\s+)?permit\\s+10\\.1\\.0\\.0\\s+0\\.0\\.0\\.255$',
          },
        },
      },
      {
        id: 'cst-r1-keep-p2p-nat-permit',
        description: 'Keep 10.1.12.0/30 permitted inside ACL-NAT.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R1',
            section: 'ip access-list standard ACL-NAT',
            pattern: '^(?:\\d+\\s+)?permit\\s+10\\.1\\.12\\.0\\s+0\\.0\\.0\\.3$',
          },
        },
      },
    ],
    progressiveHints: [
      'Examine translation statistics and source-matching policies on R1.',
      'Run show ip nat statistics, show ip nat translations, and show access-lists on R1 to inspect interface roles and permitted internal subnets.',
      'Set GigabitEthernet0/0 as outside and GigabitEthernet0/1 as inside on R1, and add permit 10.1.1.0 0.0.0.63 to ACL-NAT.',
    ],
  },
  {
    id: 'ts-ccna-dhcp-dns-ntp-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-dhcp-dns-ntp'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 12,
    title: 'Remote Branch Clients Cannot Obtain IP Leases and R2 Clock Drifts',
    baseTopologyId: 'golden-branch-services',
    ticket: {
      scenario:
        'Workstations connected to the remote site LAN (10.1.1.0/26) off R2 fail to receive dynamic IPv4 addresses from the centralized server on R1, while clients on the main branch LAN (10.1.0.0/24) obtain leases normally. Separately, log timestamps generated by R2 have drifted out of alignment with R1 and the site time source (10.1.1.10).',
      reportedSymptoms: [
        'No active lease appears for the 10.1.1.0/26 scope on R1 even though the remote pool is configured there.',
        'R2 reports its system clock as unsynchronized at stratum 16 with zero poll reachability.',
        'R1 and SW1 maintain synchronized time with 10.1.1.10, and R2 can ping both 10.1.12.1 and 10.1.1.10.',
      ],
      constraints: [
        'Do not convert R2 into a local DHCP server; keep centralized address allocation on R1.',
        'Do not remove ACL-SERVERS from R2 GigabitEthernet0/1.',
      ],
      successCriteria: [
        'R2 forwards client address requests from GigabitEthernet0/1 to R1.',
        'R2 synchronizes its system clock with authoritative time source 10.1.1.10.',
      ],
      primaryDeviceIds: ['R1', 'R2'],
    },
    faults: [
      {
        id: 'flt-r2-dhcp-helper-target',
        title: 'Wrong ip helper-address Target on R2 GigabitEthernet0/1',
        deviceIds: ['R1', 'R2'],
        topicId: 'ccna-dhcp-dns-ntp',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/1',
            match: '^ip helper-address 10\\.1\\.12\\.1$',
            value: 'ip helper-address 10.1.0.2',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip helper-address 10\\.1\\.0\\.2$',
            },
            {
              type: 'any',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'interface GigabitEthernet0/1',
                  pattern: '^ip helper-address 10\\.1\\.12\\.1$',
                },
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'interface GigabitEthernet0/1',
                  pattern: '^ip helper-address 10\\.1\\.0\\.1$',
                },
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'interface GigabitEthernet0/1',
                  pattern: '^ip helper-address 10\\.1\\.255\\.1$',
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show ip dhcp binding$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.1\\.1\\.16\\s+',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip dhcp pool$',
            mode: 'replace',
            output: `Pool BRANCH-LAN :
 Utilization mark (high/low)    : 100 / 0
 Subnet size (first/next)       : 0 / 0
 Total addresses                : 254
 Leased addresses               : 1
 Excluded addresses             : 10

Pool REMOTE-LAN :
 Utilization mark (high/low)    : 100 / 0
 Subnet size (first/next)       : 0 / 0
 Total addresses                : 62
 Leased addresses               : 0
 Excluded addresses             : 15`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message: '%DHCPD-6-LEASE_ASSIGN: Assigned 10.1.1.16 from pool REMOTE-LAN via relay 10.1.1.1',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'interface GigabitEthernet0/1',
            'no ip helper-address 10.1.0.2',
            'ip helper-address 10.1.12.1',
            'end',
          ],
        },
        rootCause:
          'ip helper-address on R2 GigabitEthernet0/1 pointed to SW1 (10.1.0.2) instead of centralized DHCP server R1 (10.1.12.1).',
        verificationCommand: 'show ip dhcp binding',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'Routers drop Layer 2 broadcast DHCP DISCOVER messages unless ip helper-address forwards them as unicast to the DHCP server. Because R2 relayed requests to switch SW1 (10.1.0.2), R1 never received discoveries for REMOTE-LAN. Pointing ip helper-address to R1 (10.1.12.1) restores centralized leasing.',
      },
      {
        id: 'flt-r2-ntp-server-ip',
        title: 'Misconfigured NTP Server Address on R2',
        deviceIds: ['R2'],
        topicId: 'ccna-dhcp-dns-ntp',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            match: '^ntp server 10\\.1\\.1\\.10$',
            value: 'ntp server 10.1.1.25',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              pattern: '^ntp server 10\\.1\\.1\\.25(?:\\s|$)',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              pattern: '^ntp server 10\\.1\\.1\\.10(?:\\s|$)',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show ntp associations$',
            mode: 'replace',
            output: `  address         ref clock       st   when   poll reach  delay  offset   disp
 ~10.1.1.25       .INIT.          16      -     64     0  0.000   0.000 16000.
 * sys.peer, # selected, + candidate, - outlyer, x falseticker, ~ configured`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ntp status$',
            mode: 'replace',
            output: 'Clock is unsynchronized, stratum 16, no reference clock',
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message: '%NTP-5-SYNC: System clock synchronized to stratum 1 source 10.1.1.10',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'no ntp server 10.1.1.25',
            'ntp server 10.1.1.10',
            'end',
          ],
        },
        rootCause:
          'R2 was configured with an unreachable NTP server address (10.1.1.25) instead of the authoritative site time server (10.1.1.10).',
        verificationCommand: 'show ntp status',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'NTP reachability stays at 0 and the clock remains stratum 16 unsynchronized when pointing to a host that is not serving NTP. Replacing ntp server 10.1.1.25 with ntp server 10.1.1.10 restores synchronization with the site GPS reference.',
      },
    ],
    constraintChecks: [
      {
        id: 'cst-r2-no-local-dhcp-pool',
        description: 'Do not configure a local DHCP server pool on R2.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'section-present',
          deviceId: 'R2',
          section: '^ip dhcp pool\\b',
        },
      },
      {
        id: 'cst-r2-keep-acl-servers',
        description: 'Keep ACL-SERVERS applied outbound on R2 GigabitEthernet0/1.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/1',
            pattern: '^ip access-group ACL-SERVERS out$',
          },
        },
      },
    ],
    progressiveHints: [
      'Verify centralized lease bindings on R1 and check both relay forwarding and clock synchronization settings on R2.',
      'Run show ip dhcp binding and show ip dhcp pool on R1, and run show ntp status and show ntp associations on R2 alongside checking GigabitEthernet0/1 on R2.',
      'Replace R2 GigabitEthernet0/1 ip helper-address 10.1.0.2 with R1 (10.1.12.1), and replace ntp server 10.1.1.25 with 10.1.1.10 on R2.',
    ],
  },
  {
    id: 'ts-ccna-snmp-syslog-qos-l1',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-snmp-syslog-qos-mgmt'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 8,
    title: 'NMS1 Stopped Receiving Routine Informational Events from R1',
    baseTopologyId: 'golden-assurance-auto',
    ticket: {
      scenario:
        'Catalyst Center appliance NMS1 (10.99.0.10) still receives telemetry and SNMPv3 polling from R1, and both R2 and SW1 continue forwarding routine event logs normally. Since a recent hardening change on R1, routine informational events (such as interface state transitions) no longer arrive at NMS1.',
      reportedSymptoms: [
        'NMS1 receives zero informational-level event messages from R1, while only the highest-severity emergency events still register.',
        'R1 can ping NMS1 (10.99.0.10) at 100 percent and SNMPv3 polling continues succeeding.',
        'R2 and SW1 both report active informational event delivery to 10.99.0.10.',
      ],
      constraints: [
        'Do not lower SNMPv3 security level below authPriv on R1.',
        'Keep NMS1 (10.99.0.10) as the log destination with GigabitEthernet0/0 as the source interface.',
      ],
      successCriteria: [
        'R1 forwards informational-severity (level 6) events to 10.99.0.10.',
        'SNMPv3 group GRP-ADMIN and user SNMP-ADMIN remain configured with authPriv (SHA + AES128).',
      ],
      primaryDeviceIds: ['R1'],
    },
    faults: [
      {
        id: 'flt-r1-syslog-trap-severity',
        title: 'Syslog Trap Severity Set to Emergencies on R1',
        deviceIds: ['R1'],
        topicId: 'ccna-snmp-syslog-qos-mgmt',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            match: '^logging trap informational$',
            value: 'logging trap emergencies',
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
                  deviceId: 'R1',
                  pattern: '^logging trap (?:informational|6)$',
                },
                {
                  type: 'line-absent',
                  deviceId: 'R1',
                  pattern: '^logging trap\\b',
                },
              ],
            },
            {
              type: 'line-present',
              deviceId: 'R1',
              pattern: '^logging host 10\\.99\\.0\\.10$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show logging$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*Trap logging: level informational, 48 message lines logged$',
                replace: '    Trap logging: level emergencies, 0 message lines logged',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%SYS-6-LOGGINGHOST_STARTSTOP: Logging to host 10.99.0.10 port 514 started - trap level informational',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'logging trap informational',
            'end',
          ],
        },
        rootCause:
          'R1 trap logging severity was set to emergencies (level 0), suppressing alerts through informational (levels 1–6) from reaching NMS1.',
        verificationCommand: 'show logging',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'Syslog severity levels run from 0 (emergencies, most severe) to 7 (debugging, least severe). Setting logging trap emergencies sends only level 0 events to the collector. Changing it back to logging trap informational (level 6) resumes forwarding of link changes and routine operational messages to 10.99.0.10.',
      },
    ],
    constraintChecks: [
      {
        id: 'cst-r1-keep-snmpv3-group',
        description: 'Do not lower SNMPv3 group GRP-ADMIN below authPriv (priv).',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R1',
            pattern: '^snmp-server group GRP-ADMIN v3 priv\\b',
          },
        },
      },
      {
        id: 'cst-r1-keep-snmpv3-user',
        description: 'Keep SNMPv3 user SNMP-ADMIN configured with SHA auth and AES128 priv.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R1',
            pattern: '^snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth sha \\S+ priv aes 128\\b',
          },
        },
      },
      {
        id: 'cst-r1-no-snmp-downgrade',
        description: 'Do not configure noauth SNMPv3 or SNMPv1/v2c traps on R1.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'line-present',
          deviceId: 'R1',
          pattern: '^snmp-server (?:(?:group|host) .*\\b(?:noauth|version (?:1|2c?))\\b|community\\b)',
        },
      },
      {
        id: 'cst-r1-keep-syslog-source',
        description: 'Preserve GigabitEthernet0/0 as the logging source interface on R1.',
        penaltyMode: 'deduct-half',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R1',
            pattern: '^logging source-interface GigabitEthernet0/0$',
          },
        },
      },
    ],
    progressiveHints: [
      'Compare event-reporting settings on R1 against healthy peers R2 and SW1.',
      'Run show logging on R1 and inspect the Trap logging severity line.',
      'Change the logging trap threshold on R1 back to informational (level 6) while keeping SNMPv3 authPriv and host 10.99.0.10 unchanged.',
    ],
  },
];
