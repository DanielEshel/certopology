import type { TroubleshootingLabDefinition } from '../../../types/troubleshooting-lab';

export const ENARSI_BATCH_1_LABS: TroubleshootingLabDefinition[] = [
  {
    id: 'ts-enarsi-ad-select-l1',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['ad-route-selection'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 10,
    title: 'Asymmetric Headquarters Return Path via Border Router R2',
    baseTopologyId: 'golden-eigrp-redist',
    ticket: {
      scenario:
        'Following a change window on border router R2, operations telemetry flagged asymmetric forwarding for traffic returning from the branch environment toward the headquarters LAN (172.16.10.0/24) and core loopbacks. Physical links and dynamic routing adjacencies remain healthy, yet R2 forwards headquarters-bound packets toward R4 instead of directly across GigabitEthernet0/0 to R1.',
      reportedSymptoms: [
        'On R2, routing entries for 172.16.10.0/24, 10.1.13.0/30, 10.255.1.1/32, and 10.255.1.3/32 point toward next-hop 10.1.24.2 (R4) instead of directly toward 10.1.12.1 (R1).',
        'OSPF and EIGRP neighbor sessions on R2, R3, and R4 remain up and stable.',
        'Direct reachability from R2 to 10.40.1.1 continues to succeed.',
      ],
      constraints: [
        'Do not disable or isolate any backup links on R2 or R3.',
        'Preserve existing OSPF peering between R2 and R1.',
      ],
      successCriteria: [
        'R2 installs headquarters and OSPF core prefixes (including 172.16.10.0/24 and 10.255.1.1/32) via GigabitEthernet0/0 (10.1.12.1).',
        'R2 prefers OSPF internal paths over externally learned EIGRP paths across the dual-ASBR boundary.',
      ],
      primaryDeviceIds: ['R2', 'R1', 'R4'],
    },
    faults: [
      {
        id: 'fault-r2-eigrp-ext-ad',
        title: 'Lowered EIGRP External Administrative Distance on R2',
        deviceIds: ['R2'],
        topicId: 'ad-route-selection',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'topology base',
            match: '^distance eigrp 90 170$',
            value: 'distance eigrp 90 100',
          },
        ],
        resolutionChecks: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'topology base',
              pattern: '^distance eigrp 90 (?:11[1-9]|1[2-9]\\d|2[0-4]\\d|25[0-4])$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'topology base',
              pattern: '^distance eigrp\\b',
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
                match: '^O\\s+10\\.1\\.13\\.0/30\\b',
                replace:
                  'D EX  10.1.13.0/30 [100/2716160] via 10.1.24.2, 00:08:14, GigabitEthernet0/1',
              },
              {
                match: '^O\\s+10\\.255\\.1\\.1/32\\b',
                replace:
                  'D EX  10.255.1.1/32 [100/2716160] via 10.1.24.2, 00:08:14, GigabitEthernet0/1',
              },
              {
                match: '^O\\s+10\\.255\\.1\\.3/32\\b',
                replace:
                  'D EX  10.255.1.3/32 [100/2716160] via 10.1.24.2, 00:08:14, GigabitEthernet0/1',
              },
              {
                match: '^O\\s+172\\.16\\.10\\.0/24\\b',
                replace:
                  'D EX  172.16.10.0/24 [100/2716160] via 10.1.24.2, 00:08:14, GigabitEthernet0/1',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip eigrp topology$',
            mode: 'replace',
            output: `EIGRP-IPv4 VR(NAMED) Topology Table for AS(100)/ID(10.255.1.2)
Codes: P - Passive, A - Active, U - Update, Q - Query, R - Reply
P 10.40.0.0/22, 1 successors, FD is 294400
        via 10.1.24.2 (294400/268800), GigabitEthernet0/1
P 172.16.10.0/24, 1 successors, FD is 2716160
        via 10.1.24.2 (2716160/2690560), GigabitEthernet0/1
P 10.255.1.5/32, 1 successors, FD is 294400
        via 10.1.24.2 (294400/268800), GigabitEthernet0/1`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip protocols$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'Distance: internal 90 external 170',
                replace: '  Distance: internal 90 external 100',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%ROUTING-5-RTB: RIB preference updated for EIGRP-IPv4 AS(100); OSPF internal routes reinstalled via 10.1.12.1',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'router eigrp NAMED',
            'address-family ipv4 unicast autonomous-system 100',
            'topology base',
            'distance eigrp 90 170',
            'end',
          ],
        },
        rootCause:
          'R2 had its EIGRP external administrative distance modified from 170 to 100 inside the Named Mode IPv4 topology base, causing externally redistributed EIGRP routes (AD 100) to outrank native OSPF internal routes (AD 110).',
        verificationCommand: 'show ip route',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'In dual-ASBR OSPF/EIGRP environments, keeping EIGRP external AD (default 170) higher than OSPF internal AD (110) ensures each router prefers native intra-domain routes over redistributed copies. Setting EIGRP external AD to 100 flipped route selection so R2 preferred D EX routes learned through R4 over direct OSPF routes from R1.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-backup-links-up',
        description: 'Do not shut down interfaces on R2 or R3.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/0',
              pattern: '^shutdown$',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^shutdown$',
            },
            {
              type: 'line-present',
              deviceId: 'R3',
              section: 'interface GigabitEthernet0/0',
              pattern: '^shutdown$',
            },
            {
              type: 'line-present',
              deviceId: 'R3',
              section: 'interface GigabitEthernet0/1',
              pattern: '^shutdown$',
            },
          ],
        },
      },
      {
        id: 'keep-r2-ospf-peering',
        description: 'Keep OSPF peering between R2 and R1 intact.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'section-absent',
              deviceId: 'R2',
              section: 'router ospf 1',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'router ospf 1',
              pattern: '^network 10\\.1\\.12\\.0 0\\.0\\.0\\.3 area 0$',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'Focus your inspection on border router R2 and compare how it selects routes to headquarters subnets such as 172.16.10.0/24.',
      'Run `show ip route` and `show ip protocols` on R2 to compare the protocol codes and administrative distance values assigned to OSPF and EIGRP external routes.',
      'Restore the EIGRP external administrative distance inside R2 Named Mode `topology base` back to a value higher than OSPF internal AD (default is 170).',
    ],
  },
  {
    id: 'ts-enarsi-pbr-rmap-l2',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['route-maps-pbr'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 15,
    title: 'Branch Subnet Blackhole and Misdirected VIP Application Path from HQ LAN',
    baseTopologyId: 'golden-eigrp-redist',
    ticket: {
      scenario:
        'Users on the headquarters LAN (172.16.10.0/24) connected to R1 report complete packet loss when attempting to reach Branch LAN 1 (10.40.1.0/24). Meanwhile, traffic to Branch App LAN 2 (10.40.2.0/24) succeeds, but path monitoring confirms it traverses the primary R2 transit path instead of the designated secondary R3 transit path (10.1.13.2). Router-originated probes from R1 to 10.40.1.1 still succeed.',
      reportedSymptoms: [
        'Pings from 172.16.10.1 to 10.40.1.1 fail completely (0/5), while un-sourced pings from R1 to 10.40.1.1 succeed (5/5).',
        'Traceroute from 172.16.10.1 to 10.40.2.1 traverses 10.1.12.2 (R2) instead of 10.1.13.2 (R3).',
        'All OSPF and EIGRP adjacencies across R1, R2, R3, R4, and R5 remain healthy.',
      ],
      constraints: [
        'Keep policy steering active on R1 GigabitEthernet0/1 for the designated VIP application flow (172.16.10.0/24 to 10.40.2.0/24).',
        'Do not work around the steering issue by adding a static route for 10.40.2.0/24 on R1.',
      ],
      successCriteria: [
        'Traffic from 172.16.10.1 to 10.40.1.1 succeeds over normal routing via R2.',
        'Traffic from 172.16.10.1 to 10.40.2.1 is steered via R3 (10.1.13.2) through the active interface policy on GigabitEthernet0/1.',
      ],
      primaryDeviceIds: ['R1', 'R2', 'R3'],
    },
    faults: [
      {
        id: 'fault-r1-pbr-wrong-acl',
        title: 'PBR Classification ACL Matches Branch LAN 1 Instead of App LAN 2',
        deviceIds: ['R1'],
        topicId: 'route-maps-pbr',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            section: 'ip access-list extended ACL-APP',
            match: '^permit ip 172\\.16\\.10\\.0 0\\.0\\.0\\.255 10\\.40\\.2\\.0 0\\.0\\.0\\.255$',
            value: 'permit ip 172.16.10.0 0.0.0.255 10.40.1.0 0.0.0.255',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'ip access-list extended ACL-APP',
              pattern: '^(?:\\d+\\s+)?permit ip 172\\.16\\.10\\.0 0\\.0\\.0\\.255 10\\.40\\.2\\.0 0\\.0\\.0\\.255$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'ip access-list extended ACL-APP',
              pattern: 'permit ip 172\\.16\\.10\\.0 0\\.0\\.0\\.255 10\\.40\\.1\\.0 0\\.0\\.0\\.255$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show access-lists$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '10 permit ip 172\\.16\\.10\\.0 0\\.0\\.0\\.255 10\\.40\\.2\\.0 0\\.0\\.0\\.255',
                replace:
                  '    10 permit ip 172.16.10.0 0.0.0.255 10.40.1.0 0.0.0.255 (84 matches)',
              },
            ],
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
            commandPattern: '^ping 10\\.40\\.2\\.1 source 172\\.16\\.10\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.2.1, timeout is 2 seconds:
Packet sent with a source address of 172.16.10.1
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 2/3/4 ms`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.40\\.2\\.1 source 172\\.16\\.10\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.40.2.1
  1 10.1.12.2 1 msec 1 msec 1 msec
  2 10.1.24.2 1 msec 1 msec 1 msec
  3 10.1.45.2 2 msec 2 msec 2 msec`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%SEC-6-ACLCHG: Extended access-list ACL-APP updated to match destination 10.40.2.0/24',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'ip access-list extended ACL-APP',
            'no permit ip 172.16.10.0 0.0.0.255 10.40.1.0 0.0.0.255',
            'permit ip 172.16.10.0 0.0.0.255 10.40.2.0 0.0.0.255',
            'end',
          ],
        },
        rootCause:
          'Extended ACL ACL-APP on R1 permitted destination 10.40.1.0/24 instead of 10.40.2.0/24, capturing general branch traffic into PBR-APP while letting VIP app traffic bypass policy routing.',
        verificationCommand: 'ping 10.40.1.1 source 172.16.10.1',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'PBR applies only to inbound packets on GigabitEthernet0/1 that match ACL-APP (not locally generated router traffic). Matching 10.40.1.0/24 subjected Branch LAN 1 to the faulty `Null0` policy action and left Branch App LAN 2 on the standard R2 path.',
      },
      {
        id: 'fault-r1-pbr-bad-nexthop',
        title: 'PBR Route-Map Discards Matched Traffic via Null0',
        deviceIds: ['R1'],
        topicId: 'route-maps-pbr',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            section: 'route-map PBR-APP permit 10',
            match: '^set ip next-hop 10\\.1\\.13\\.2$',
            value: 'set interface Null0',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'route-map PBR-APP permit 10',
              pattern: '^set ip next-hop (?:verify-availability\\s+)?10\\.1\\.13\\.2(?:\\s|$)',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'route-map PBR-APP permit 10',
              pattern: '^set interface Null0\\b',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show route-map$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'ip next-hop 10\\.1\\.13\\.2',
                replace: '    interface Null0',
              },
              {
                match: 'Policy routing matches:',
                replace: '  Policy routing matches: 84 packets, 8400 bytes',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.40\\.2\\.1 source 172\\.16\\.10\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.2.1, timeout is 2 seconds:
Packet sent with a source address of 172.16.10.1
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.40\\.2\\.1 source 172\\.16\\.10\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.40.2.1
  1  *  *  *
  2  *  *  *`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%PBR-5-NH_REACH: Route-map PBR-APP sequence 10 action updated from Null0 to next-hop 10.1.13.2 (GigabitEthernet0/2)',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'route-map PBR-APP permit 10',
            'no set interface Null0',
            'set ip next-hop 10.1.13.2',
            'end',
          ],
        },
        rootCause:
          'Route-map PBR-APP sequence 10 directed matched traffic to `set interface Null0` instead of next-hop `10.1.13.2`, blackholing all policy-matched flows.',
        verificationCommand: 'traceroute 10.40.2.1 source 172.16.10.1',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'On the 10.1.13.0/30 transit link, R1 is 10.1.13.1 and R3 is 10.1.13.2. Configuring `set interface Null0` drops every packet matched by `ACL-APP`; replacing it with `set ip next-hop 10.1.13.2` steers VIP application flows across R3.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-pbr-attached',
        description: 'Keep `ip policy route-map` active on R1 GigabitEthernet0/1.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'not',
          check: {
            type: 'line-present',
            deviceId: 'R1',
            section: 'interface GigabitEthernet0/1',
            pattern: '^ip policy route-map\\s+PBR-APP$',
          },
        },
      },
      {
        id: 'no-static-vip-override',
        description: 'Do not add a static route for 10.40.2.0/24 on R1.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'line-present',
          deviceId: 'R1',
          pattern: '^ip route\\s+10\\.40\\.2\\.0\\s+255\\.255\\.255\\.0\\b',
        },
      },
    ],
    progressiveHints: [
      'Start on R1, where inbound traffic from 172.16.10.0/24 enters GigabitEthernet0/1, and verify why router-originated probes behave differently from LAN-sourced flows.',
      'Run `show ip policy`, `show access-lists`, and `show route-map` on R1 to inspect both the matched destination subnet and the configured forwarding action.',
      'Update `ACL-APP` on R1 to match `10.40.2.0/24` instead of `10.40.1.0/24`, remove `set interface Null0` from `PBR-APP`, and set the next-hop to R3 GigabitEthernet0/0 (`10.1.13.2`).',
    ],
  },
  {
    id: 'ts-enarsi-loop-prev-l2',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['loop-prevention'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 16,
    title: 'Dual-ASBR Redistribution Loop-Prevention Audit and Failover Risk',
    baseTopologyId: 'golden-eigrp-redist',
    ticket: {
      scenario:
        'During a post-maintenance audit of the dual-ASBR boundary connecting OSPF Area 0 and EIGRP AS 100, operations discovered incomplete loop-prevention filtering on both R2 and R3. Steady-state forwarding still prefers native intra-domain routes because of tuned administrative distances, but a topology shift or AD reset would allow redistributed prefixes to feed back across domains and trigger suboptimal failover paths.',
      reportedSymptoms: [
        'Redistribution audit checks flagged asymmetric loop-prevention rules between R2 and R3 at the OSPF/EIGRP boundary.',
        'R2 EIGRP topology lists 172.16.10.0/24 received back from R4 (2716160/2690560) alongside its locally redistributed entry.',
        'Both border routers risk re-injecting externally redistributed prefixes back into their originating routing domain during failover events.',
        'All OSPF and EIGRP neighbor sessions on R1 through R5 remain up.',
      ],
      constraints: [
        'Maintain full dual-ASBR redundancy — do not remove routing exchange statements or attached policies on R2 or R3.',
        'Preserve existing outbound route-tag marking on both border routers.',
      ],
      successCriteria: [
        'Both R2 and R3 block OSPF-originated routes from returning into OSPF and block EIGRP-originated routes from returning into EIGRP.',
        'Steady-state and failover transit between R1 (172.16.10.1) and R5 (10.40.1.1) remains loop-free across both ASBRs.',
      ],
      primaryDeviceIds: ['R2', 'R3', 'R1', 'R5'],
    },
    faults: [
      {
        id: 'fault-r2-missing-tag-110-deny',
        title: 'Missing Tag 110 Deny Clause in R2 RM-EIGRP-TO-OSPF',
        deviceIds: ['R2'],
        topicId: 'loop-prevention',
        configPatches: [
          {
            action: 'remove-block',
            deviceId: 'R2',
            match: '^route-map RM-EIGRP-TO-OSPF deny 10$',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'section-present',
              deviceId: 'R2',
              section: '^route-map RM-EIGRP-TO-OSPF deny (?:[1-9]|1\\d)$',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: '^route-map RM-EIGRP-TO-OSPF deny (?:[1-9]|1\\d)$',
              pattern: '^match tag 110$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show route-map$',
            mode: 'replace',
            output: `route-map RM-OSPF-TO-EIGRP, deny, sequence 10
  Match clauses:
    tag 90
  Set clauses:
route-map RM-OSPF-TO-EIGRP, permit, sequence 20
  Match clauses:
  Set clauses:
    tag 110
route-map RM-EIGRP-TO-OSPF, permit, sequence 20
  Match clauses:
  Set clauses:
    tag 90`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip eigrp topology$',
            mode: 'replace',
            output: `EIGRP-IPv4 VR(NAMED) Topology Table for AS(100)/ID(10.255.1.2)
Codes: P - Passive, A - Active, U - Update, Q - Query, R - Reply
P 10.40.0.0/22, 1 successors, FD is 294400
        via 10.1.24.2 (294400/268800), GigabitEthernet0/1
P 172.16.10.0/24, 1 successors, FD is 2562560
        via Redistributed (2562560/0)
        via 10.1.24.2 (2716160/2690560), GigabitEthernet0/1
P 10.255.1.5/32, 1 successors, FD is 294400
        via 10.1.24.2 (294400/268800), GigabitEthernet0/1`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%OSPF-5-REDIST_POLICY: Route-map RM-EIGRP-TO-OSPF deny 10 active; tag 110 feedback filtered',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'route-map RM-EIGRP-TO-OSPF deny 10',
            'match tag 110',
            'end',
          ],
        },
        rootCause:
          'R2 was missing the `deny 10` clause matching tag 110 in `RM-EIGRP-TO-OSPF`, allowing OSPF-originated prefixes injected into EIGRP by R3 to loop back into OSPF and strip their origin tag during failover or AD changes.',
        verificationCommand: 'show route-map',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'Mutual redistribution requires matching deny clauses before the permit-and-tag sequence on every ASBR. Without `deny 10` matching tag 110 on R2, routes entering EIGRP from R3 can be re-injected into OSPF tagged 90 during failover, breaking loop prevention.',
      },
      {
        id: 'fault-r3-missing-tag-90-deny',
        title: 'Missing Tag 90 Deny Clause in R3 RM-OSPF-TO-EIGRP',
        deviceIds: ['R3'],
        topicId: 'loop-prevention',
        configPatches: [
          {
            action: 'remove-block',
            deviceId: 'R3',
            match: '^route-map RM-OSPF-TO-EIGRP deny 10$',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'section-present',
              deviceId: 'R3',
              section: '^route-map RM-OSPF-TO-EIGRP deny (?:[1-9]|1\\d)$',
            },
            {
              type: 'line-present',
              deviceId: 'R3',
              section: '^route-map RM-OSPF-TO-EIGRP deny (?:[1-9]|1\\d)$',
              pattern: '^match tag 90$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R3',
            commandPattern: '^show route-map$',
            mode: 'replace',
            output: `route-map RM-OSPF-TO-EIGRP, permit, sequence 20
  Set clauses:
    tag 110
route-map RM-EIGRP-TO-OSPF, deny, sequence 10
  Match clauses:
    tag 110
route-map RM-EIGRP-TO-OSPF, permit, sequence 20
  Set clauses:
    tag 90`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R3',
          message:
            '%EIGRP-5-REDIST_POLICY: Route-map RM-OSPF-TO-EIGRP deny 10 active; tag 90 feedback filtered',
        },
        fixCommands: {
          R3: [
            'configure terminal',
            'route-map RM-OSPF-TO-EIGRP deny 10',
            'match tag 90',
            'end',
          ],
        },
        rootCause:
          'R3 was missing the `deny 10` clause matching tag 90 in `RM-OSPF-TO-EIGRP`, leaving R3 unable to block EIGRP-originated prefixes injected into OSPF by R2 from re-entering EIGRP during failover or AD resets.',
        verificationCommand: 'show route-map',
        verificationDeviceId: 'R3',
        debriefExplanation:
          'Without `deny 10` matching tag 90 on R3, `10.40.0.0/22` learned from OSPF (tagged 90 by R2) is not blocked by policy audit checks; if R3 loses its native EIGRP path during failover, it will re-inject `10.40.0.0/22` into EIGRP tagged 110 and risk a routing loop.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-dual-asbr-redistribution',
        description: 'Keep mutual redistribution and loop-prevention route-maps active on both R2 and R3.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'router ospf 1',
              pattern: '^redistribute eigrp 100\\b.*route-map RM-EIGRP-TO-OSPF\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'topology base',
              pattern: '^redistribute ospf 1\\b.*route-map RM-OSPF-TO-EIGRP\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'router ospf 1',
              pattern: '^redistribute eigrp 100\\b.*route-map RM-EIGRP-TO-OSPF\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'topology base',
              pattern: '^redistribute ospf 1\\b.*route-map RM-OSPF-TO-EIGRP\\b',
            },
          ],
        },
      },
      {
        id: 'keep-outbound-tags',
        description: 'Preserve outbound `set tag 110` and `set tag 90` marking on R2 and R3.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'route-map RM-OSPF-TO-EIGRP permit 20',
              pattern: '^set tag 110$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'route-map RM-EIGRP-TO-OSPF permit 20',
              pattern: '^set tag 90$',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'route-map RM-OSPF-TO-EIGRP permit 20',
              pattern: '^set tag 110$',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'route-map RM-EIGRP-TO-OSPF permit 20',
              pattern: '^set tag 90$',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'Inspect both border routers (R2 and R3) where routes cross between the OSPF and EIGRP routing domains.',
      'Run `show route-map` and `show ip eigrp topology` on R2 and R3 and compare the deny clauses of `RM-EIGRP-TO-OSPF` and `RM-OSPF-TO-EIGRP` across both routers.',
      'Restore `deny 10` matching tag 110 in `RM-EIGRP-TO-OSPF` on R2, and `deny 10` matching tag 90 in `RM-OSPF-TO-EIGRP` on R3 (using sequence numbers lower than 20).',
    ],
  },
  {
    id: 'ts-enarsi-redist-adv-l3',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['route-redistribution'],
    isCrossTopic: false,
    difficulty: 'advanced',
    estimatedMinutes: 22,
    title: 'Failover to Secondary Border Router R3 with Inter-Domain Feedback Anomalies',
    baseTopologyId: 'golden-eigrp-redist',
    ticket: {
      scenario:
        'Following maintenance at the dual-ASBR transit boundary, all HQ-to-branch and branch-to-HQ flows unexpectedly shifted onto secondary border router R3 instead of primary border router R2, even though primary transit links have optimal cost and delay. Additionally, a policy audit on R3 flagged a non-compliant return-filtering rule that compromises loop prevention during failover. All physical interfaces and neighbor sessions between R1, R2, R3, R4, and R5 remain up.',
      reportedSymptoms: [
        'On R1, all branch and EIGRP transit routes (including 10.40.0.0/22 and 10.255.1.5/32) resolve via R3 (10.1.13.2) instead of R2 (10.1.12.2).',
        'On R4, all headquarters and OSPF prefixes (including 172.16.10.0/24 and 10.255.1.1/32) resolve via R3 (10.1.34.1) instead of R2 (10.1.24.1).',
        'Policy audit inspection of R3 route-maps flags an inverted tag-deny rule in OSPF-to-EIGRP redistribution.',
        'R1 GigabitEthernet0/1 reports no active dynamic neighbor formation on the user-facing edge LAN.',
      ],
      constraints: [
        'Do not configure any static default route (`0.0.0.0/0`) on any router.',
        'Preserve route-tag 110 (OSPF-to-EIGRP) and tag 90 (EIGRP-to-OSPF) loop-prevention policies across R2 and R3.',
        'Restore full primary forwarding via R2 without shutting down R3.',
      ],
      successCriteria: [
        'R2 exports OSPF prefixes into EIGRP with a valid finite metric and exports classless EIGRP prefixes into OSPF.',
        'R3 filters tag 90 prefixes from re-entering EIGRP, restoring symmetric failover loop prevention.',
        'Both R1 and R4 select R2 as the primary next-hop for cross-domain traffic.',
      ],
      primaryDeviceIds: ['R2', 'R3', 'R4', 'R1'],
    },
    faults: [
      {
        id: 'fault-r2-missing-eigrp-seed-metric',
        title: 'Missing Seed Metric on R2 OSPF-to-EIGRP Redistribution',
        deviceIds: ['R2'],
        topicId: 'route-redistribution',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'topology base',
            match: '^redistribute ospf 1 metric 100000 10 255 1 1500 route-map RM-OSPF-TO-EIGRP$',
            value: 'redistribute ospf 1 route-map RM-OSPF-TO-EIGRP',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'topology base',
              pattern: '^redistribute ospf 1\\b.*route-map RM-OSPF-TO-EIGRP\\b',
            },
            {
              type: 'any',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'topology base',
                  pattern:
                    '^redistribute ospf 1\\b(?=.*\\bmetric\\s+\\d+\\s+\\d+\\s+\\d+\\s+\\d+\\s+\\d+\\b)(?=.*\\broute-map RM-OSPF-TO-EIGRP\\b).*$',
                },
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'topology base',
                  pattern: '^default-metric\\s+\\d+\\s+\\d+\\s+\\d+\\s+\\d+\\s+\\d+$',
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show ip eigrp topology$',
            mode: 'replace',
            output: `EIGRP-IPv4 VR(NAMED) Topology Table for AS(100)/ID(10.255.1.2)
Codes: P - Passive, A - Active, U - Update, Q - Query, R - Reply
P 10.40.0.0/22, 1 successors, FD is 294400
        via 10.1.24.2 (294400/268800), GigabitEthernet0/1
P 172.16.10.0/24, 1 successors, FD is 2716160
        via 10.1.24.2 (2716160/2690560), GigabitEthernet0/1
P 10.255.1.5/32, 1 successors, FD is 294400
        via 10.1.24.2 (294400/268800), GigabitEthernet0/1`,
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D EX\\s+10\\.1\\.12\\.0/30\\b',
                replace:
                  'D EX  10.1.12.0/30 [170/2690560] via 10.1.34.1, 00:11:04, GigabitEthernet0/1',
              },
              {
                match: '^D EX\\s+10\\.1\\.13\\.0/30\\b',
                replace:
                  'D EX  10.1.13.0/30 [170/2690560] via 10.1.34.1, 00:11:04, GigabitEthernet0/1',
              },
              {
                match: '^D EX\\s+10\\.255\\.1\\.1/32\\b',
                replace:
                  'D EX  10.255.1.1/32 [170/2690560] via 10.1.34.1, 00:11:04, GigabitEthernet0/1',
              },
              {
                match: '^D EX\\s+10\\.255\\.1\\.2/32\\b',
                replace:
                  'D EX  10.255.1.2/32 [170/2690560] via 10.1.34.1, 00:11:04, GigabitEthernet0/1',
              },
              {
                match: '^D EX\\s+10\\.255\\.1\\.3/32\\b',
                replace:
                  'D EX  10.255.1.3/32 [170/2690560] via 10.1.34.1, 00:11:04, GigabitEthernet0/1',
              },
              {
                match: '^D EX\\s+172\\.16\\.10\\.0/24\\b',
                replace:
                  'D EX  172.16.10.0/24 [170/2690560] via 10.1.34.1, 00:11:04, GigabitEthernet0/1',
              },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip eigrp topology$',
            mode: 'replace',
            output: `EIGRP-IPv4 VR(NAMED) Topology Table for AS(100)/ID(10.255.1.4)
P 10.40.0.0/22, 1 successors, FD is 268800
        via 10.1.45.2 (268800/128256), GigabitEthernet0/2
P 172.16.10.0/24, 1 successors, FD is 2690560
        via 10.1.34.1 (2690560/2562560), GigabitEthernet0/1`,
          },
          {
            deviceId: 'R5',
            commandPattern: '^traceroute 172\\.16\\.10\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.16.10.1
  1 10.1.45.1 1 msec 1 msec 1 msec
  2 10.1.34.1 2 msec 2 msec 2 msec
  3 10.1.13.1 3 msec 3 msec 3 msec`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%EIGRP-5-NBRUPDATE: Process NAMED AS(100) began advertising redistributed OSPF 1 routes with finite seed metric',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'router eigrp NAMED',
            'address-family ipv4 unicast autonomous-system 100',
            'topology base',
            'redistribute ospf 1 metric 100000 10 255 1 1500 route-map RM-OSPF-TO-EIGRP',
            'end',
          ],
        },
        rootCause:
          'R2 redistributed OSPF 1 into EIGRP Named Mode AS 100 without specifying a seed metric (and with no `default-metric`), so EIGRP treated redistributed routes as infinite metric and suppressed them, forcing R4 to use R3.',
        verificationCommand: 'show ip route',
        verificationDeviceId: 'R4',
        debriefExplanation:
          'EIGRP requires an explicit 5-tuple seed metric (`bw delay reliability load mtu`) or `default-metric` when redistributing from OSPF. Without it, R2 silently drops OSPF-to-EIGRP redistribution, masking the failure behind backup ASBR R3.',
      },
      {
        id: 'fault-r2-missing-ospf-subnets',
        title: 'Missing subnets Keyword on R2 EIGRP-to-OSPF Redistribution',
        deviceIds: ['R2'],
        topicId: 'route-redistribution',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'router ospf 1',
            match: '^redistribute eigrp 100 subnets route-map RM-EIGRP-TO-OSPF$',
            value: 'redistribute eigrp 100 route-map RM-EIGRP-TO-OSPF',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R2',
          section: 'router ospf 1',
          pattern:
            '^redistribute eigrp 100\\b(?=.*\\bsubnets\\b)(?=.*\\broute-map RM-EIGRP-TO-OSPF\\b).*$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show ip protocols$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: 'eigrp 100, includes subnets in redistribution, route-map RM-EIGRP-TO-OSPF',
                replace: '    eigrp 100, route-map RM-EIGRP-TO-OSPF',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^O E2\\s+10\\.1\\.24\\.0/30\\b',
                replace:
                  'O E2  10.1.24.0/30 [110/20] via 10.1.13.2, 00:11:02, GigabitEthernet0/2',
              },
              {
                match: '^O E2\\s+10\\.1\\.34\\.0/30\\b',
                replace:
                  'O E2  10.1.34.0/30 [110/20] via 10.1.13.2, 00:11:02, GigabitEthernet0/2',
              },
              {
                match: '^O E2\\s+10\\.1\\.45\\.0/30\\b',
                replace:
                  'O E2  10.1.45.0/30 [110/20] via 10.1.13.2, 00:11:02, GigabitEthernet0/2',
              },
              {
                match: '^O E2\\s+10\\.40\\.0\\.0/22\\b',
                replace:
                  'O E2  10.40.0.0/22 [110/20] via 10.1.13.2, 00:11:02, GigabitEthernet0/2',
              },
              {
                match: '^O E2\\s+10\\.255\\.1\\.4/32\\b',
                replace:
                  'O E2  10.255.1.4/32 [110/20] via 10.1.13.2, 00:11:02, GigabitEthernet0/2',
              },
              {
                match: '^O E2\\s+10\\.255\\.1\\.5/32\\b',
                replace:
                  'O E2  10.255.1.5/32 [110/20] via 10.1.13.2, 00:11:02, GigabitEthernet0/2',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.40\\.1\\.1$',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.40.1.1
  1 10.1.13.2 1 msec 1 msec 1 msec
  2 10.1.34.2 2 msec 2 msec 2 msec
  3 10.1.45.2 3 msec 3 msec 3 msec`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%OSPF-5-EXT_LSA: Process 1 Type-5 LSAs regenerated with classless EIGRP subnets via RM-EIGRP-TO-OSPF',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'router ospf 1',
            'redistribute eigrp 100 subnets route-map RM-EIGRP-TO-OSPF',
            'end',
          ],
        },
        rootCause:
          'R2 omitted the `subnets` keyword on `redistribute eigrp 100` under `router ospf 1`, dropping all VLSM/classless `10.x.x.x` prefixes from R2 Type-5 LSAs and forcing R1 to take R3.',
        verificationCommand: 'show ip route',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'By default, OSPF redistribution advertises only classful network boundaries unless the `subnets` keyword is included. Because every branch prefix is a subnet of 10.0.0.0/8, R2 stopped injecting branch routes into Area 0 while R3 kept forwarding them.',
      },
      {
        id: 'fault-r3-asymmetric-tag-filter',
        title: 'Inverted Tag Filter in R3 RM-OSPF-TO-EIGRP',
        deviceIds: ['R3'],
        topicId: 'route-redistribution',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R3',
            section: 'route-map RM-OSPF-TO-EIGRP deny 10',
            match: '^match tag 90$',
            value: 'match tag 110',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R3',
              section: 'route-map RM-OSPF-TO-EIGRP deny (?:[1-9]|1\\d)$',
              pattern: '^match tag 90$',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'route-map RM-OSPF-TO-EIGRP deny (?:[1-9]|1\\d)$',
              pattern: '^match tag 110$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R3',
            commandPattern: '^show route-map$',
            mode: 'replace',
            output: `route-map RM-OSPF-TO-EIGRP, deny, sequence 10
  Match clauses:
    tag 110
route-map RM-OSPF-TO-EIGRP, permit, sequence 20
  Set clauses:
    tag 110
route-map RM-EIGRP-TO-OSPF, deny, sequence 10
  Match clauses:
    tag 110
route-map RM-EIGRP-TO-OSPF, permit, sequence 20
  Set clauses:
    tag 90`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R3',
          message:
            '%EIGRP-5-REDIST_POLICY: Route-map RM-OSPF-TO-EIGRP deny 10 restored to match tag 90; feedback loop cleared',
        },
        fixCommands: {
          R3: [
            'configure terminal',
            'route-map RM-OSPF-TO-EIGRP deny 10',
            'no match tag 110',
            'match tag 90',
            'end',
          ],
        },
        rootCause:
          'R3 matched tag 110 instead of tag 90 in `RM-OSPF-TO-EIGRP deny 10`, leaving R3 unable to block EIGRP-originated routes (tagged 90 by R2) from leaking back into EIGRP during failover or AD changes.',
        verificationCommand: 'show route-map',
        verificationDeviceId: 'R3',
        debriefExplanation:
          'Tag-based mutual redistribution requires symmetric filtering on every ASBR: routes leaving EIGRP are tagged 90 and must be denied on return from OSPF during failover audits (even when native EIGRP AD 90 beats OSPF external AD 175 in steady state). Note that `passive-interface GigabitEthernet0/1` on R1 is an intentional red herring securing the stub user LAN.',
      },
    ],
    constraintChecks: [
      {
        id: 'no-static-default-route',
        description: 'Do not configure any static default route (`0.0.0.0/0`) on any router.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'line-present', deviceId: 'R1', pattern: '^ip route\\s+0\\.0\\.0\\.0\\s+0\\.0\\.0\\.0\\b' },
            { type: 'line-present', deviceId: 'R2', pattern: '^ip route\\s+0\\.0\\.0\\.0\\s+0\\.0\\.0\\.0\\b' },
            { type: 'line-present', deviceId: 'R3', pattern: '^ip route\\s+0\\.0\\.0\\.0\\s+0\\.0\\.0\\.0\\b' },
            { type: 'line-present', deviceId: 'R4', pattern: '^ip route\\s+0\\.0\\.0\\.0\\s+0\\.0\\.0\\.0\\b' },
            { type: 'line-present', deviceId: 'R5', pattern: '^ip route\\s+0\\.0\\.0\\.0\\s+0\\.0\\.0\\.0\\b' },
          ],
        },
      },
      {
        id: 'preserve-tag-110-policy',
        description: 'Preserve tag 110 marking and route-map attachment on OSPF-to-EIGRP redistribution.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'route-map RM-OSPF-TO-EIGRP permit 20',
              pattern: '^set tag 110$',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'route-map RM-OSPF-TO-EIGRP permit 20',
              pattern: '^set tag 110$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'topology base',
              pattern: '^redistribute ospf 1\\b.*route-map RM-OSPF-TO-EIGRP\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'topology base',
              pattern: '^redistribute ospf 1\\b.*route-map RM-OSPF-TO-EIGRP\\b',
            },
          ],
        },
      },
      {
        id: 'preserve-tag-90-policy',
        description: 'Preserve tag 90 marking and route-map attachment on EIGRP-to-OSPF redistribution.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'route-map RM-EIGRP-TO-OSPF permit 20',
              pattern: '^set tag 90$',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'route-map RM-EIGRP-TO-OSPF permit 20',
              pattern: '^set tag 90$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'router ospf 1',
              pattern: '^redistribute eigrp 100\\b.*route-map RM-EIGRP-TO-OSPF\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'router ospf 1',
              pattern: '^redistribute eigrp 100\\b.*route-map RM-EIGRP-TO-OSPF\\b',
            },
          ],
        },
      },
      {
        id: 'preserve-existing-deny-tags',
        description: 'Keep R2 tag 90/110 deny clauses and R3 tag 110 deny clause intact.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'route-map RM-OSPF-TO-EIGRP deny 10',
              pattern: '^match tag 90$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'route-map RM-EIGRP-TO-OSPF deny 10',
              pattern: '^match tag 110$',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'route-map RM-EIGRP-TO-OSPF deny 10',
              pattern: '^match tag 110$',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'Compare both border routers (R2 and R3) rather than changing R1 — note whether R1 GigabitEthernet0/1 is simply an end-host LAN segment.',
      'Run `show ip protocols`, `show ip eigrp topology`, and `show route-map` on R2 and R3 to inspect seed metrics, classless prefix handling, and tag-deny clauses side by side.',
      'On R2, add the EIGRP seed metric under `topology base` and `subnets` under `router ospf 1`; on R3, remove `match tag 110` from `RM-OSPF-TO-EIGRP deny 10` and replace it with `match tag 90`.',
    ],
  },
  {
    id: 'ts-enarsi-summ-l1',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['route-summarization'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 10,
    title: 'Overly Broad Branch Prefix Advertised Across Core and Headquarters',
    baseTopologyId: 'golden-eigrp-redist',
    ticket: {
      scenario:
        'Following branch expansion planning, core router R4 and headquarters router R1 began displaying a single 10.40.0.0/16 prefix pointing toward branch router R5, even though R5 hosts only two /24 LANs (10.40.1.0/24 and 10.40.2.0/24). Traffic addressed to sibling 10.40.x.x prefixes outside the branch is being pulled toward R5 and dropped.',
      reportedSymptoms: [
        'R4, R2, R3, and R1 install 10.40.0.0/16 via the path to R5 instead of the tightest power-of-two summary covering 10.40.1.0/24 and 10.40.2.0/24.',
        'R5 contains a Null0 entry for 10.40.0.0/16 in its routing table.',
        'Reachability to 10.40.1.1 and 10.40.2.1 itself continues to succeed.',
      ],
      constraints: [
        'Keep prefix aggregation configured on branch boundary router R5 only; do not advertise individual /24 subnets by removing the aggregate.',
        'Do not configure manual aggregation on core router R4.',
        'Keep R5 EIGRP stub configuration enabled.',
      ],
      successCriteria: [
        'R5 advertises the tightest supernet covering 10.40.1.0/24 and 10.40.2.0/24 (10.40.0.0/22) toward R4.',
        'R4, R2, R3, and R1 install 10.40.0.0/22 rather than 10.40.0.0/16.',
      ],
      primaryDeviceIds: ['R5', 'R4', 'R1'],
    },
    faults: [
      {
        id: 'fault-r5-overbroad-summary',
        title: 'Overly Broad /16 Manual Summary on R5 Uplink',
        deviceIds: ['R5'],
        topicId: 'route-summarization',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R5',
            section: 'af-interface GigabitEthernet0/0',
            match: '^summary-address 10\\.40\\.0\\.0 255\\.255\\.252\\.0$',
            value: 'summary-address 10.40.0.0 255.255.0.0',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R5',
              section: 'af-interface GigabitEthernet0/0',
              pattern: '^summary-address 10\\.40\\.0\\.0(?:\\s+255\\.255\\.252\\.0|/22)$',
            },
            {
              type: 'line-absent',
              deviceId: 'R5',
              section: 'af-interface GigabitEthernet0/0',
              pattern: '^summary-address 10\\.40\\.0\\.0(?:\\s+255\\.255\\.0\\.0|/16)$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R5',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+10\\.40\\.0\\.0/22 is a summary',
                replace: 'D     10.40.0.0/16 is a summary, 00:14:22, Null0',
              },
            ],
          },
          {
            deviceId: 'R5',
            commandPattern: '^show ip eigrp topology$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^P 10\\.40\\.0\\.0/22,',
                replace: 'P 10.40.0.0/16, 1 successors, FD is 128256',
              },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+10\\.40\\.0\\.0/22\\b',
                replace:
                  'D     10.40.0.0/16 [90/268800] via 10.1.45.2, 00:14:22, GigabitEthernet0/2',
              },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip eigrp topology$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^P 10\\.40\\.0\\.0/22,',
                replace: 'P 10.40.0.0/16, 1 successors, FD is 268800',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+10\\.40\\.0\\.0/22\\b',
                replace:
                  'D     10.40.0.0/16 [90/294400] via 10.1.24.2, 00:14:20, GigabitEthernet0/1',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip eigrp topology$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^P 10\\.40\\.0\\.0/22,',
                replace: 'P 10.40.0.0/16, 1 successors, FD is 294400',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+10\\.40\\.0\\.0/22\\b',
                replace:
                  'D     10.40.0.0/16 [90/396800] via 10.1.34.2, 00:14:20, GigabitEthernet0/1',
              },
            ],
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip eigrp topology$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^P 10\\.40\\.0\\.0/22,',
                replace: 'P 10.40.0.0/16, 1 successors, FD is 396800',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^O E2\\s+10\\.40\\.0\\.0/22\\b',
                replace:
                  'O E2  10.40.0.0/16 [110/20] via 10.1.12.2, 00:14:18, GigabitEthernet0/0',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R5',
          message:
            '%DUAL-5-NBRCHANGE: EIGRP-IPv4 100: Summary prefix updated to 10.40.0.0/22 on GigabitEthernet0/0',
        },
        fixCommands: {
          R5: [
            'configure terminal',
            'router eigrp NAMED',
            'address-family ipv4 unicast autonomous-system 100',
            'af-interface GigabitEthernet0/0',
            'summary-address 10.40.0.0 255.255.252.0',
            'end',
          ],
        },
        rootCause:
          'R5 advertised `summary-address 10.40.0.0 255.255.0.0` (/16) instead of `10.40.0.0 255.255.252.0` (/22) on `af-interface GigabitEthernet0/0`, blackholing sibling 10.40.x.x subnets via its Null0 discard route.',
        verificationCommand: 'show ip route',
        verificationDeviceId: 'R4',
        debriefExplanation:
          'The tightest power-of-two summary covering 10.40.1.0/24 and 10.40.2.0/24 is 10.40.0.0/22 (mask 255.255.252.0). Using /16 attracted traffic for unassigned or sibling 10.40.4.0–10.40.255.255 ranges straight into R5 Null0.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-r5-summary-configured',
        description: 'Do not delete the manual summary on R5 GigabitEthernet0/0.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R5',
          section: 'af-interface GigabitEthernet0/0',
          pattern: '^summary-address\\s+',
        },
      },
      {
        id: 'no-summary-on-r4',
        description: 'Do not configure manual summarization on core router R4.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R4',
              section: 'af-interface GigabitEthernet0/0',
              pattern: '^summary-address\\s+',
            },
            {
              type: 'line-present',
              deviceId: 'R4',
              section: 'af-interface GigabitEthernet0/1',
              pattern: '^summary-address\\s+',
            },
            {
              type: 'line-present',
              deviceId: 'R4',
              section: 'af-interface GigabitEthernet0/2',
              pattern: '^summary-address\\s+',
            },
          ],
        },
      },
      {
        id: 'keep-r5-stub-mode',
        description: 'Keep EIGRP stub routing enabled on R5.',
        penaltyMode: 'fail-lab',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R5',
          section: 'address-family ipv4 unicast autonomous-system 100',
          pattern: '^eigrp stub\\b',
        },
      },
    ],
    progressiveHints: [
      'Trace where the `10.40.0.0/16` entry originates by examining branch stub router R5 and upstream core router R4.',
      'Run `show ip route` and `show ip eigrp topology` on R5 and R4 to verify the exact prefix length of the locally generated Null0 entry.',
      'Inside R5 Named Mode `af-interface GigabitEthernet0/0`, tighten the prefix mask to the smallest CIDR block covering both `10.40.1.0/24` and `10.40.2.0/24` (`/22`, `255.255.252.0`).',
    ],
  },
];
