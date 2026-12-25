import type { TroubleshootingLabDefinition } from '../../../types/troubleshooting-lab';

export const ENARSI_BATCH_5_CROSS_LABS: TroubleshootingLabDefinition[] = [
  // =========================================================================
  // 1. ts-enarsi-cross-ospf-bfd-pbr-l2 (exam, golden-ospf-enterprise)
  // =========================================================================
  {
    id: 'ts-enarsi-cross-ospf-bfd-pbr-l2',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['ospf-advanced', 'bfd-operations', 'route-maps-pbr'],
    isCrossTopic: true,
    difficulty: 'exam',
    estimatedMinutes: 18,
    title: 'Slow Link-Failure Convergence and Dropped Priority Flows at Branch 1',
    baseTopologyId: 'golden-ospf-enterprise',
    ticket: {
      scenario:
        'Following a change window at the enterprise core, operations reported two separate degradations affecting Branch 1 (10.10.1.0/24). First, standard traffic reaches remote Branch 2 (10.10.4.1), but simulated link-down testing between R1 and R2 takes roughly 40 seconds to reconverge instead of sub-second failover. Second, priority application traffic sourced from 10.10.1.0/24 toward the external destination 172.20.4.1 is completely blackholed, even though R2 itself has reachability to 172.20.4.0/24.',
      reportedSymptoms: [
        'Link-down failover tests between R1 and R2 stall for approximately 40 seconds before traffic drains.',
        'R1 reports the fast-detection peering session to 10.10.12.2 as Down, while full routing adjacencies remain Up.',
        'Traffic from Branch 1 (10.10.1.0/24) toward 172.20.4.1 experiences 100% packet loss.',
        'Regular branch traffic from R1 toward 10.10.4.1 succeeds with low latency.',
      ],
      constraints: [
        'Maintain Area 10 stub boundaries on both R1 and R2.',
        'Keep fast link-failure detection enabled on R1 GigabitEthernet0/0 and R2 GigabitEthernet0/0.',
        'Keep policy-based routing applied on R1 GigabitEthernet0/1 for priority flows toward 172.20.4.0/24.',
        'Do not add static routes on R1.',
      ],
      successCriteria: [
        'Fast failure-detection session between R1 (10.10.12.1) and R2 (10.10.12.2) is Up/Up.',
        'OSPF adjacencies remain FULL across R1, R2, R3, and R4.',
        'ICMP probes from R1 to 172.20.4.1 succeed at 100% (5/5).',
        'No constraint violations are triggered.',
      ],
      primaryDeviceIds: ['R1', 'R2', 'R3'],
    },
    faults: [
      {
        id: 'fault-r2-bfd-disabled',
        title: 'OSPF BFD Disabled on R2 GigabitEthernet0/0',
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
                  pattern: '^bfd all-interfaces$',
                },
              ],
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/0',
              pattern: '^bfd interval\\s+',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show bfd neighbors$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.10\\.12\\.2\\b',
                replace:
                  '10.10.12.2                              1/0          Down      Down      Gi0/0',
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
            deviceId: 'R2',
            commandPattern: '^show ip ospf interface gigabitethernet0/0$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*BFD enabled$',
                remove: true,
              },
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
          'R2 GigabitEthernet0/0 retained its BFD interval timers but was missing `ip ospf bfd`, so OSPF did not register the neighbor 10.10.12.1 with BFD and relied on the 40-second OSPF dead interval for failure detection.',
        verificationCommand: 'show bfd neighbors',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'Configuring `bfd interval` alone on an interface does not create a BFD session for OSPF. Both endpoints must explicitly bind OSPF to BFD using `ip ospf bfd` (or `bfd all-interfaces` under `router ospf 1`). Restoring `ip ospf bfd` on R2 GigabitEthernet0/0 re-establishes the Up/Up session with R1 for sub-second failover.',
      },
      {
        id: 'fault-r1-pbr-bad-nexthop',
        title: 'PBR Policy Blackholes Priority Traffic to Null0',
        deviceIds: ['R1', 'R2', 'R3'],
        topicId: 'route-maps-pbr',
        configPatches: [
          {
            action: 'add-line',
            deviceId: 'R1',
            afterMatch: '^ipv6 unicast-routing$',
            value: 'ip local policy route-map PBR-PRIORITY',
          },
          {
            action: 'add-line',
            deviceId: 'R1',
            section: 'interface GigabitEthernet0/1',
            afterMatch: '^ipv6 address ',
            value: 'ip policy route-map PBR-PRIORITY',
          },
          {
            action: 'add-block',
            deviceId: 'R1',
            lines: [
              'ip access-list extended ACL-PRIORITY',
              ' permit ip 10.10.1.0 0.0.0.255 172.20.4.0 0.0.0.255',
              ' permit ip host 10.10.12.1 172.20.4.0 0.0.0.255',
            ],
          },
          {
            action: 'add-block',
            deviceId: 'R1',
            lines: [
              'route-map PBR-PRIORITY permit 10',
              ' match ip address ACL-PRIORITY',
              ' set interface Null0',
            ],
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip policy route-map PBR-PRIORITY$',
            },
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'route-map PBR-PRIORITY permit 10',
              pattern: '^match ip address ACL-PRIORITY$',
            },
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'ip access-list extended ACL-PRIORITY',
              pattern:
                '^(?:\\d+\\s+)?permit ip 10\\.10\\.1\\.0 0\\.0\\.0\\.255 172\\.20\\.4\\.0 0\\.0\\.0\\.255$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'route-map PBR-PRIORITY permit 10',
              pattern: '^set interface Null0$',
            },
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'route-map PBR-PRIORITY permit 10',
              pattern: '^set ip next-hop 10\\.10\\.12\\.2$',
            },
          ],
        },
        activeOutputOverrides: [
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
            deviceId: 'R1',
            commandPattern: '^show ip policy$',
            mode: 'replace',
            output: `Interface      Route map
Gi0/1          PBR-PRIORITY
local          PBR-PRIORITY`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show route-map$',
            mode: 'replace',
            output: `route-map PBR-PRIORITY, permit, sequence 10
  Match clauses:
    ip address (access-lists): ACL-PRIORITY
  Set clauses:
    interface Null0
  Policy routing matches: 145 packets, 14500 bytes`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%PBR-6-NEXTHOP_VALID: Route-map PBR-PRIORITY seq 10 next-hop updated; forwarding restored',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'route-map PBR-PRIORITY permit 10',
            'no set interface Null0',
            'set ip next-hop 10.10.12.2',
            'end',
          ],
        },
        rootCause:
          'Policy-based routing (`PBR-PRIORITY`) applied on R1 GigabitEthernet0/1 and locally via `ip local policy route-map PBR-PRIORITY` matched traffic to 172.20.4.0/24 and discarded it with `set interface Null0`.',
        verificationCommand: 'ping 172.20.4.1',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'When `route-map PBR-PRIORITY permit 10` contains `set interface Null0`, every matched packet—including Branch 1 transit traffic on GigabitEthernet0/1 and R1-originated traffic via `ip local policy route-map PBR-PRIORITY`—is silently dropped before normal OSPF forwarding. Removing `set interface Null0` and configuring `set ip next-hop 10.10.12.2` (the directly connected ABR R2) restores forwarding while keeping PBR active.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-keep-area10-stub-r1',
        description: 'Area 10 must remain a stub area on R1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          section: 'router ospf 1',
          pattern: '^area 10 stub$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-area10-stub-r2',
        description: 'Area 10 must remain a stub area on R2.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R2',
          section: 'router ospf 1',
          pattern: '^area 10 stub$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-r1-bfd',
        description: 'BFD must remain enabled on R1 GigabitEthernet0/0.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          section: 'interface GigabitEthernet0/0',
          pattern: '^ip ospf bfd$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-r1-pbr-gi01',
        description: 'Keep policy-based routing (PBR-PRIORITY) applied on R1 GigabitEthernet0/1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          section: 'interface GigabitEthernet0/1',
          pattern: '^ip policy route-map PBR-PRIORITY$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-static-r1',
        description: 'Do not configure static routes on R1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'R1',
          pattern: '^ip route\\s+',
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Inspect both R1 and R2 for the health of the sub-second peer-detection session, and inspect active traffic policies bound to R1 GigabitEthernet0/1 and local traffic.',
      'Run `show bfd neighbors` and `show ip ospf interface gigabitethernet0/0` on R2, and check `show ip policy` and `show route-map` on R1.',
      'On R2 GigabitEthernet0/0 (or under `router ospf 1`), re-bind OSPF to BFD. On R1, update `route-map PBR-PRIORITY permit 10` to remove `set interface Null0` and set the next-hop to the directly connected ABR (10.10.12.2).',
    ],
  },

  // =========================================================================
  // 2. ts-enarsi-cross-aaa-copp-dmvpn-l2 (exam, golden-dmvpn-sec)
  // =========================================================================
  {
    id: 'ts-enarsi-cross-aaa-copp-dmvpn-l2',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['device-access-aaa', 'router-security-copp-urpf', 'dmvpn-architecture'],
    isCrossTopic: true,
    difficulty: 'exam',
    estimatedMinutes: 18,
    title: 'SPOKE2 Overlay Outage and HUB1 Administrative Login Timeouts',
    baseTopologyId: 'golden-dmvpn-sec',
    ticket: {
      scenario:
        'After a perimeter hardening update on HUB1, Branch 2 (SPOKE2, 203.0.113.3 / 10.50.2.0/24) completely dropped off the enterprise overlay, while Branch 1 (SPOKE1, 203.0.113.2) remains online and passes traffic normally. Both spokes connect across upstream NAT-T gateways that encapsulate IPsec overlay sessions over UDP 4500. During the same incident, operations engineers attempting SSH logins to HUB1 experience severe delays and authentication timeouts before falling back to local credentials.',
      reportedSymptoms: [
        'SPOKE2 cannot establish its encrypted overlay session or exchange dynamic routes with HUB1.',
        'SPOKE1 stays fully operational and reaches HUB1 LAN 10.50.0.1 cleanly.',
        'Probes from HUB1 to SPOKE2 LAN 10.50.2.1 suffer 100% packet loss.',
        'Centralized administrative login attempts on HUB1 time out repeatedly.',
      ],
      constraints: [
        'Keep `ACL-EDGE-IN` applied inbound on HUB1 GigabitEthernet0/0.',
        'Keep `COPP-POLICY` applied inbound on HUB1 control-plane.',
        'Do not add overly broad `permit ip any any` statements to `ACL-EDGE-IN` or `ACL-COPP-MGMT`.',
        'Add only narrow protocol-specific permit entries where required.',
      ],
      successCriteria: [
        'SPOKE2 establishes its IKEv2 SA (UDP 4500), IPsec SA, DMVPN registration, and EIGRP adjacency with HUB1.',
        'HUB1 pings 10.50.2.1 with 100% success (5/5).',
        'HUB1 control-plane management policy permits TACACS+ return traffic without drops.',
        'Both security policies remain attached with zero constraint violations.',
      ],
      primaryDeviceIds: ['HUB1', 'SPOKE2'],
    },
    faults: [
      {
        id: 'fault-hub-acl-blocks-natt',
        title: 'HUB1 ACL-EDGE-IN Blocks UDP 4500 NAT-T from SPOKE2',
        deviceIds: ['HUB1', 'SPOKE1', 'SPOKE2'],
        topicId: 'dmvpn-architecture',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'HUB1',
            section: 'ip access-list extended ACL-EDGE-IN',
            match: '^permit udp any any eq non500-isakmp$',
            value: 'permit udp host 203.0.113.2 any eq non500-isakmp',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'HUB1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip access-group ACL-EDGE-IN in$',
            },
            {
              type: 'any',
              checks: [
                {
                  type: 'all',
                  checks: [
                    {
                      type: 'line-present',
                      deviceId: 'HUB1',
                      section: 'ip access-list extended ACL-EDGE-IN',
                      pattern:
                        '^(?:\\d+\\s+)?permit udp any (?:any|host 203\\.0\\.113\\.1) eq (?:non500-isakmp|4500)$',
                    },
                    {
                      type: 'line-before',
                      deviceId: 'HUB1',
                      section: 'ip access-list extended ACL-EDGE-IN',
                      firstPattern:
                        '^(?:\\d+\\s+)?permit udp any (?:any|host 203\\.0\\.113\\.1) eq (?:non500-isakmp|4500)$',
                      secondPattern: '^(?:\\d+\\s+)?deny ip any any(?:\\s+log)?$',
                    },
                  ],
                },
                {
                  type: 'all',
                  checks: [
                    {
                      type: 'line-present',
                      deviceId: 'HUB1',
                      section: 'ip access-list extended ACL-EDGE-IN',
                      pattern:
                        '^(?:\\d+\\s+)?permit udp host 203\\.0\\.113\\.3 (?:any|host 203\\.0\\.113\\.1) eq (?:non500-isakmp|4500)$',
                    },
                    {
                      type: 'line-before',
                      deviceId: 'HUB1',
                      section: 'ip access-list extended ACL-EDGE-IN',
                      firstPattern:
                        '^(?:\\d+\\s+)?permit udp host 203\\.0\\.113\\.3 (?:any|host 203\\.0\\.113\\.1) eq (?:non500-isakmp|4500)$',
                      secondPattern: '^(?:\\d+\\s+)?deny ip any any(?:\\s+log)?$',
                    },
                  ],
                },
                {
                  type: 'all',
                  checks: [
                    {
                      type: 'line-present',
                      deviceId: 'HUB1',
                      section: 'ip access-list extended ACL-EDGE-IN',
                      pattern:
                        '^(?:\\d+\\s+)?permit udp 203\\.0\\.113\\.0 0\\.0\\.0\\.255 (?:any|host 203\\.0\\.113\\.1) eq (?:non500-isakmp|4500)$',
                    },
                    {
                      type: 'line-before',
                      deviceId: 'HUB1',
                      section: 'ip access-list extended ACL-EDGE-IN',
                      firstPattern:
                        '^(?:\\d+\\s+)?permit udp 203\\.0\\.113\\.0 0\\.0\\.0\\.255 (?:any|host 203\\.0\\.113\\.1) eq (?:non500-isakmp|4500)$',
                      secondPattern: '^(?:\\d+\\s+)?deny ip any any(?:\\s+log)?$',
                    },
                  ],
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'HUB1',
            commandPattern: '^show access-lists$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*20 permit udp any any eq non500-isakmp\\b',
                replace:
                  '    20 permit udp host 203.0.113.2 any eq non500-isakmp (14 matches)',
              },
              {
                match: '^\\s*90 deny ip any any log$',
                replace: '    90 deny ip any any log (28 matches)',
              },
            ],
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show crypto ikev2 sa$',
            mode: 'replace',
            output: ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
1         203.0.113.1/4500      203.0.113.2/4500      none/none            READY
      Encr: AES-CBC, keysize: 256, PRF: SHA256, Hash: SHA256, DH Grp:14, Auth sign: PSK`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show crypto ipsec sa$',
            mode: 'replace',
            output: `interface: Tunnel0
    Crypto map tag: Tunnel0-head-0, local addr 203.0.113.1
   protected vrf: (none)
   local  ident (addr/mask/prot/port): (203.0.113.1/255.255.255.255/47/0)
   remote ident (addr/mask/prot/port): (203.0.113.2/255.255.255.255/47/0)
     #pkts encaps: 128, #pkts encrypt: 128, #pkts digest: 128
     #pkts decaps: 128, #pkts decrypt: 128, #pkts verify: 128
     #pkts compressed: 0, #pkts decompressed: 0
     status: ACTIVE(ACTIVE)`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show dmvpn$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Type:Hub, NHRP Peers:2,$',
                replace: 'Type:Hub, NHRP Peers:1,',
              },
              {
                match: '^\\s*1\\s+203\\.0\\.113\\.3\\s+10\\.200\\.0\\.3\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip nhrp$',
            mode: 'replace',
            output: `10.200.0.2/32 via 10.200.0.2
   Tunnel0 created 00:44:20, expire 00:04:12
   Type: dynamic, Flags: unique registered used
   NBMA address: 203.0.113.2`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^1\\s+10\\.200\\.0\\.3\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+10\\.50\\.2\\.0/24\\b',
                remove: true,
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
            deviceId: 'HUB1',
            commandPattern: '^traceroute 10\\.50\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.50.2.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D %\\s+10\\.50\\.2\\.0/24\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show dmvpn$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Type:Spoke, NHRP Peers:2,$',
                replace: 'Type:Spoke, NHRP Peers:1,',
              },
              {
                match: '^\\s*1\\s+203\\.0\\.113\\.3\\s+10\\.200\\.0\\.3\\b',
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
            deviceId: 'SPOKE1',
            commandPattern: '^show crypto ikev2 sa$',
            mode: 'replace',
            output: ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
1         203.0.113.2/4500      203.0.113.1/4500      none/none            READY`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show crypto ipsec sa$',
            mode: 'replace',
            output: `interface: Tunnel0
    Crypto map tag: Tunnel0-head-0, local addr 203.0.113.2
   remote  ident: (203.0.113.1/255.255.255.255/47/0)  status: ACTIVE(ACTIVE)
     #pkts encaps: 128, #pkts decaps: 128`,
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
            commandPattern: '^show crypto ikev2 sa$',
            mode: 'replace',
            output: ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
1         203.0.113.3/4500      203.0.113.1/4500      none/none            IN-NEG`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show crypto ipsec sa$',
            mode: 'replace',
            output: `interface: Tunnel0
    Crypto map tag: Tunnel0-head-0, local addr 203.0.113.3
   remote  ident: (203.0.113.1/255.255.255.255/47/0)  status: INACTIVE
     #pkts encaps: 0, #pkts decaps: 0`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show dmvpn$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Type:Spoke, NHRP Peers:2,$',
                replace: 'Type:Spoke, NHRP Peers:1,',
              },
              {
                match: '^\\s*1\\s+203\\.0\\.113\\.1\\s+10\\.200\\.0\\.1\\b',
                replace: '     1     203.0.113.1      10.200.0.1  DOWN 00:00:00    IX',
              },
              {
                match: '^\\s*1\\s+203\\.0\\.113\\.2\\s+10\\.200\\.0\\.2\\b',
                remove: true,
              },
            ],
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
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+10\\.50\\.0\\.0/24\\b',
                remove: true,
              },
              {
                match: '^D %\\s+10\\.50\\.1\\.0/24\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'replace',
            output: 'EIGRP-IPv4 Neighbors for AS(200)',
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
            deviceId: 'SPOKE2',
            commandPattern: '^traceroute 10\\.50\\.0\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.50.0.1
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
            '%CRYPTO-6-IKMP_STATE: IKEv2 SA established with 203.0.113.3 on port 4500; %DUAL-5-NBRCHANGE: EIGRP-IPv4 200: Neighbor 10.200.0.3 (Tunnel0) is up',
        },
        fixCommands: {
          HUB1: [
            'configure terminal',
            'ip access-list extended ACL-EDGE-IN',
            'no permit udp host 203.0.113.2 any eq non500-isakmp',
            'no deny ip any any log',
            '20 permit udp any any eq non500-isakmp',
            '90 deny ip any any log',
            'end',
          ],
        },
        rootCause:
          'Inbound edge ACL `ACL-EDGE-IN` on HUB1 GigabitEthernet0/0 only permitted UDP 4500 (`non500-isakmp`) from SPOKE1 (203.0.113.2), dropping SPOKE2 (203.0.113.3) IKEv2 NAT-T negotiation packets and preventing IPsec, NHRP, and EIGRP from coming up.',
        verificationCommand: 'ping 10.50.2.1',
        verificationDeviceId: 'HUB1',
        debriefExplanation:
          'Because both branch spokes traverse NAT-T gateways, IKEv2 negotiates initially on UDP 500 (`isakmp`) and then switches to UDP 4500 (`non500-isakmp`) for `IKE_AUTH` and NAT-T-encapsulated ESP traffic (matching the `/4500` SA ports on HUB1 and SPOKE1). Restricting sequence 20 in `ACL-EDGE-IN` to `host 203.0.113.2` silently dropped SPOKE2 while leaving SPOKE1 functional. Permitting UDP 4500 (`non500-isakmp`) for `203.0.113.3` (or `any`) before `deny ip any any log` restores SPOKE2 immediately.',
      },
      {
        id: 'fault-hub-copp-tacacs-drop',
        title: 'HUB1 CoPP Drops TACACS+ Control-Plane Packets',
        deviceIds: ['HUB1'],
        topicId: 'device-access-aaa',
        configPatches: [
          {
            action: 'replace-block',
            deviceId: 'HUB1',
            match: '^policy-map COPP-POLICY$',
            lines: [
              'policy-map COPP-POLICY',
              ' class CM-COPP-ROUTING',
              '  police 128000 conform-action transmit exceed-action drop',
              ' class CM-COPP-MGMT',
              '  police 64000 conform-action transmit exceed-action drop',
              ' class class-default',
              '  police 8000 conform-action drop exceed-action drop',
            ],
          },
          {
            action: 'remove-line',
            deviceId: 'HUB1',
            section: 'ip access-list extended ACL-COPP-MGMT',
            match: '^permit tcp host 10\\.50\\.0\\.50 eq tacacs any$',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'HUB1',
              section: 'control-plane',
              pattern: '^service-policy input COPP-POLICY$',
            },
            {
              type: 'line-present',
              deviceId: 'HUB1',
              section: 'ip access-list extended ACL-COPP-MGMT',
              pattern:
                '^(?:\\d+\\s+)?permit tcp (?:any|host 10\\.50\\.0\\.50|10\\.50\\.0\\.0 0\\.0\\.0\\.255) eq (?:tacacs|49) (?:any|host 10\\.50\\.0\\.1|host 203\\.0\\.113\\.1|host 10\\.200\\.0\\.1)(?:\\s+established)?$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'HUB1',
            commandPattern: '^show access-lists$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*20 permit (?:tacacs any any|tcp host 10\\.50\\.0\\.50 eq tacacs any)\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show policy-map control-plane$',
            mode: 'replace',
            output: ` Control Plane
  Service-policy input: COPP-POLICY
    Class-map: CM-COPP-ROUTING (match-all)
      482 packets, 38560 bytes
      police:
          cir 128000 bps, bc 4000 bytes
        conformed 482 packets, 38560 bytes; actions: transmit
        exceeded 0 packets, 0 bytes; actions: drop
    Class-map: CM-COPP-MGMT (match-all)
      96 packets, 8160 bytes
      police:
          cir 64000 bps, bc 2000 bytes
        conformed 96 packets, 8160 bytes; actions: transmit
        exceeded 0 packets, 0 bytes; actions: drop
    Class-map: class-default (match-any)
      38 packets, 2280 bytes
      police:
          cir 8000 bps, bc 1500 bytes
        conformed 38 packets, 2280 bytes; actions: drop
        exceeded 0 packets, 0 bytes; actions: drop`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show aaa servers$',
            mode: 'replace',
            output: `TACACS+: id 1, priority 1, vrf global
         Host: 10.50.0.50 auth-port 49 acct-port 49
         State: current DEAD, duration 00:12:40, previous duration 00:48:00
         Authen: request 12, timeouts 10, fail 2, success 0`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'HUB1',
          message:
            '%AAA-6-SERV_UP: TACACS+ server 10.50.0.50:49 is back online and responding',
        },
        fixCommands: {
          HUB1: [
            'configure terminal',
            'ip access-list extended ACL-COPP-MGMT',
            'permit tcp host 10.50.0.50 eq tacacs any',
            'end',
          ],
        },
        rootCause:
          '`permit tcp host 10.50.0.50 eq tacacs any` was removed from `ACL-COPP-MGMT`, causing TACACS+ return packets from 10.50.0.50 (TCP source port 49) to miss `CM-COPP-MGMT` and get dropped by `COPP-POLICY` `class-default`.',
        verificationCommand: 'show aaa servers',
        verificationDeviceId: 'HUB1',
        debriefExplanation:
          'When CoPP enforces a strict drop policy in `class-default`, any control-plane management protocol not explicitly classified in `CM-COPP-MGMT` is dropped. Adding `permit tcp host 10.50.0.50 eq tacacs any` (matching source port TCP 49, optionally with `established`) into `ACL-COPP-MGMT` restores TACACS+ authentication while keeping `COPP-POLICY` active.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-keep-acl-edge-in-attached',
        description: 'ACL-EDGE-IN must remain applied inbound on HUB1 GigabitEthernet0/0.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'HUB1',
          section: 'interface GigabitEthernet0/0',
          pattern: '^ip access-group ACL-EDGE-IN in$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-any-any-edge-acl',
        description: 'Do not permit `ip any any` in ACL-EDGE-IN.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'HUB1',
          section: 'ip access-list extended ACL-EDGE-IN',
          pattern: '^(?:\\d+\\s+)?permit ip any any\\b',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-copp-attached',
        description: 'COPP-POLICY must remain applied inbound on HUB1 control-plane.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'HUB1',
          section: 'control-plane',
          pattern: '^service-policy input COPP-POLICY$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-any-any-copp-acl',
        description: 'Do not permit `ip any any` in ACL-COPP-MGMT.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'HUB1',
          section: 'ip access-list extended ACL-COPP-MGMT',
          pattern: '^(?:\\d+\\s+)?permit ip any any\\b',
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Both outages originate on HUB1: check inbound perimeter packet filtering against SPOKE2 (203.0.113.3) and control-plane policing statistics against the AAA server (10.50.0.50).',
      'Compare `show access-lists`, `show policy-map control-plane`, `show aaa servers`, and `show crypto ikev2 sa` on HUB1.',
      'Permit UDP `non500-isakmp` (4500) from SPOKE2 before the deny entry in `ACL-EDGE-IN`, and add `permit tcp host 10.50.0.50 eq tacacs any` to `ACL-COPP-MGMT`.',
    ],
  },

  // =========================================================================
  // 3. ts-enarsi-cross-redist-bgp-l3 (advanced, golden-eigrp-redist)
  // =========================================================================
  {
    id: 'ts-enarsi-cross-redist-bgp-l3',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['route-redistribution', 'loop-prevention', 'ad-route-selection'],
    isCrossTopic: true,
    difficulty: 'advanced',
    estimatedMinutes: 25,
    title: 'Enterprise Routing Loops and Asymmetric Blackholes Across Dual Core Routers',
    baseTopologyId: 'golden-eigrp-redist',
    ticket: {
      scenario:
        'Following a core migration, users at the HQ edge (172.16.10.0/24 behind R1) and the remote branch (10.40.0.0/22 behind R5) are experiencing widespread instability. Traffic between R1 and R5 loops intermittently between R1 and R2, R2 selects suboptimal transit paths back toward R1 for branch destinations, and primary return traffic from R5 to 172.16.10.0/24 bypasses R2 completely. Note that operators noticed a Null0 summary entry and higher delay values on the backup path (R3-R4) during triage.',
      reportedSymptoms: [
        'Probes from R1 to 10.40.1.1 fail with TTL expiration and packet drops while bouncing between R1 and R2.',
        'R2 installs branch prefix 10.40.0.0/22 with an unexpected protocol origin and administrative distance of 85 via 10.1.12.1.',
        'R4 does not learn HQ edge subnet 172.16.10.0/24 from primary router R2 (10.1.24.1); return traffic from R5 detours exclusively via R3.',
      ],
      constraints: [
        'Do not add static routes on R1, R2, R3, or R4.',
        'Preserve dual-ASBR mutual redistribution with route tagging on both R2 and R3.',
        'Keep EIGRP stub summarization active on R5 (do not remove its `summary-address` or stub setting).',
      ],
      successCriteria: [
        'R3 blocks tag 110 routes from looping back into OSPF.',
        'R2 uses an external OSPF administrative distance above 170 so EIGRP paths to 10.40.0.0/22 are preferred.',
        'R2 injects OSPF routes into EIGRP AS 100 with a valid composite seed metric.',
        'R1 pings 10.40.1.1 and R5 traces to 172.16.10.1 via R2 (10.1.24.1) cleanly.',
      ],
      primaryDeviceIds: ['R2', 'R3', 'R4'],
    },
    faults: [
      {
        id: 'fault-r3-missing-tag-match',
        title: 'R3 Missing Tag 110 Deny Clause Allows Feedback Loop',
        deviceIds: ['R3', 'R2', 'R1'],
        topicId: 'loop-prevention',
        configPatches: [
          {
            action: 'remove-block',
            deviceId: 'R3',
            match: '^route-map RM-EIGRP-TO-OSPF deny 10$',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'section-present',
              deviceId: 'R3',
              section: '^route-map RM-EIGRP-TO-OSPF deny (?:[1-9]|1[0-9])$',
            },
            {
              type: 'line-present',
              deviceId: 'R3',
              section: '^route-map RM-EIGRP-TO-OSPF deny (?:[1-9]|1[0-9])$',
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
    tag 90
route-map RM-OSPF-TO-EIGRP, permit, sequence 20
  Set clauses:
    tag 110
route-map RM-EIGRP-TO-OSPF, permit, sequence 20
  Set clauses:
    tag 90`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.40\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.40.1.1, timeout is 2 seconds:
U.U.U
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.40\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.40.1.1
  1 10.1.12.2 1 msec 1 msec 1 msec
  2 10.1.12.1 2 msec 2 msec 2 msec
  3 10.1.12.2 3 msec 3 msec 3 msec
  4 10.1.12.1 4 msec 4 msec 4 msec`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R3',
          message:
            '%OSPF-5-SPF_RUN: Route-map RM-EIGRP-TO-OSPF updated; external tag 110 prefixes filtered',
        },
        fixCommands: {
          R3: [
            'configure terminal',
            'route-map RM-EIGRP-TO-OSPF deny 10',
            'match tag 110',
            'end',
          ],
        },
        rootCause:
          'R3 was missing `route-map RM-EIGRP-TO-OSPF deny 10` (`match tag 110`). Routes originally tagged `110` when entering EIGRP were redistributed right back into OSPF by R3 with tag `90`, creating a dual-ASBR feedback loop.',
        verificationCommand: 'traceroute 10.40.1.1',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'In dual-ASBR mutual redistribution, both ASBRs must enforce identical tag filtering in both directions. Without `deny 10 / match tag 110` on R3, OSPF-originated prefixes entering EIGRP looped back into OSPF disguised as tag 90.',
      },
      {
        id: 'fault-r2-wrong-external-ad',
        title: 'R2 External OSPF AD Set to 85 Flips Path Selection',
        deviceIds: ['R2'],
        topicId: 'ad-route-selection',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'router ospf 1',
            match: '^distance ospf external 175$',
            value: 'distance ospf external 85',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R2',
          section: 'router ospf 1',
          pattern: '^distance ospf external (?:17[1-9]|1[89]\\d|2[0-4]\\d|25[0-4])$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show ip protocols$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*Address-type: external 175$',
                replace: '    Address-type: external 85',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D\\s+10\\.1\\.34\\.0/30\\b',
                replace:
                  'O E2  10.1.34.0/30 [85/20] via 10.1.12.1, 00:08:42, GigabitEthernet0/0',
              },
              {
                match: '^D\\s+10\\.1\\.45\\.0/30\\b',
                replace:
                  'O E2  10.1.45.0/30 [85/20] via 10.1.12.1, 00:08:42, GigabitEthernet0/0',
              },
              {
                match: '^D\\s+10\\.40\\.0\\.0/22\\b',
                replace:
                  'O E2  10.40.0.0/22 [85/20] via 10.1.12.1, 00:08:42, GigabitEthernet0/0',
              },
              {
                match: '^D\\s+10\\.255\\.1\\.4/32\\b',
                replace:
                  'O E2  10.255.1.4/32 [85/20] via 10.1.12.1, 00:08:42, GigabitEthernet0/0',
              },
              {
                match: '^D\\s+10\\.255\\.1\\.5/32\\b',
                replace:
                  'O E2  10.255.1.5/32 [85/20] via 10.1.12.1, 00:08:42, GigabitEthernet0/0',
              },
            ],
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
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%RT-6-AD_CHANGE: OSPF external administrative distance updated above EIGRP external (170); RIB converged',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'router ospf 1',
            'distance ospf external 175',
            'end',
          ],
        },
        rootCause:
          'R2 had `distance ospf external 85`, which is lower than both EIGRP internal (90) and external (170) AD, causing R2 to prefer the looped OSPF external route for 10.40.0.0/22 via R1 instead of its direct EIGRP link to R4.',
        verificationCommand: 'show ip route',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'Because EIGRP external AD is 170 and internal AD is 90, setting OSPF external AD to 85 made R2 install `O E2 10.40.0.0/22 [85/20] via 10.1.12.1`. Raising it above 170 (`175` matches R3) ensures EIGRP paths win cleanly on both ASBRs. (Note: R5\'s `Null0` summary and R3\'s higher delay `500` are harmless red herrings belonging to normal primary/backup stub design.)',
      },
      {
        id: 'fault-r2-missing-seed-metric',
        title: 'R2 OSPF-to-EIGRP Redistribution Missing Seed Metric',
        deviceIds: ['R2', 'R4', 'R5'],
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
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'topology base',
              pattern:
                '^redistribute ospf 1 metric [1-9]\\d* \\d+ [1-9]\\d* [1-9]\\d* [1-9]\\d* route-map RM-OSPF-TO-EIGRP$',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'topology base',
              pattern:
                '^redistribute ospf 1 route-map RM-OSPF-TO-EIGRP metric [1-9]\\d* \\d+ [1-9]\\d* [1-9]\\d* [1-9]\\d*$',
            },
            {
              type: 'all',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'topology base',
                  pattern: '^default-metric [1-9]\\d* \\d+ [1-9]\\d* [1-9]\\d* [1-9]\\d*$',
                },
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'topology base',
                  pattern: '^redistribute ospf 1 route-map RM-OSPF-TO-EIGRP$',
                },
              ],
            },
            {
              type: 'all',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'route-map RM-OSPF-TO-EIGRP permit 20',
                  pattern: '^set metric [1-9]\\d* \\d+ [1-9]\\d* [1-9]\\d* [1-9]\\d*$',
                },
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'topology base',
                  pattern: '^redistribute ospf 1 route-map RM-OSPF-TO-EIGRP$',
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show ip eigrp topology$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^P 172\\.16\\.10\\.0/24\\b',
                remove: true,
              },
              {
                match: '^\\s*via Redistributed \\(2562560/0\\)$',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D EX\\s+172\\.16\\.10\\.0/24\\b',
                replace:
                  'D EX  172.16.10.0/24 [170/2690560] via 10.1.34.1, 00:08:15, GigabitEthernet0/1',
              },
            ],
          },
          {
            deviceId: 'R4',
            commandPattern: '^show ip eigrp topology$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^P 172\\.16\\.10\\.0/24, 1 successors, FD is 2588160$',
                replace: 'P 172.16.10.0/24, 1 successors, FD is 2690560',
              },
              {
                match: '^\\s*via 10\\.1\\.24\\.1 \\(2588160/2562560\\)',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R5',
            commandPattern: '^traceroute 172\\.16\\.10\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.16.10.1
  1 10.1.45.1 1 msec 1 msec 1 msec
  2 10.1.34.1 3 msec 3 msec 4 msec
  3 10.1.13.1 4 msec 4 msec 5 msec`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%DUAL-6-REDIST_METRIC: EIGRP-IPv4 VR(NAMED) 100 injecting OSPF 1 prefixes with configured seed metric',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'router eigrp NAMED',
            'address-family ipv4 unicast autonomous-system 100',
            'topology base',
            'redistribute ospf 1 metric 100000 10 255 1 1500 route-map RM-OSPF-TO-EIGRP',
            'exit-af-topology',
            'exit-address-family',
            'end',
          ],
        },
        rootCause:
          'R2\'s `redistribute ospf 1` under EIGRP Named Mode `topology base` lacked a seed metric (and no `default-metric` was set), assigning an infinite metric so R2 failed to advertise 172.16.10.0/24 into EIGRP AS 100.',
        verificationCommand: 'traceroute 172.16.10.1',
        verificationDeviceId: 'R5',
        debriefExplanation:
          'EIGRP requires an explicit composite seed metric (bandwidth, delay, reliability, load, MTU) when redistributing from OSPF. Without it, routes receive an infinite metric and are suppressed from updates, forcing R4 and R5 to detour through the backup ASBR R3.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-no-static-r1',
        description: 'Do not add static routes on R1.',
        violationCheck: { type: 'line-present', deviceId: 'R1', pattern: '^ip route\\s+' },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-static-r2',
        description: 'Do not add static routes on R2.',
        violationCheck: { type: 'line-present', deviceId: 'R2', pattern: '^ip route\\s+' },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-static-r3',
        description: 'Do not add static routes on R3.',
        violationCheck: { type: 'line-present', deviceId: 'R3', pattern: '^ip route\\s+' },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-static-r4',
        description: 'Do not add static routes on R4.',
        violationCheck: { type: 'line-present', deviceId: 'R4', pattern: '^ip route\\s+' },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-r2-eigrp-to-ospf',
        description: 'Preserve tagged EIGRP-to-OSPF redistribution on R2.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R2',
          section: 'router ospf 1',
          pattern: '^redistribute eigrp 100 subnets route-map RM-EIGRP-TO-OSPF$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-r3-eigrp-to-ospf',
        description: 'Preserve tagged EIGRP-to-OSPF redistribution on R3.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R3',
          section: 'router ospf 1',
          pattern: '^redistribute eigrp 100 subnets route-map RM-EIGRP-TO-OSPF$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-r5-stub',
        description: 'Keep EIGRP stub routing enabled on R5.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R5',
          section: 'address-family ipv4 unicast autonomous-system 100',
          pattern: '^eigrp stub connected summary$',
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Start by checking route tagging on R3, administrative distance values on R2, and redistributed topology entries on R2 and R4. Ignore the R5 stub summary and R3\'s higher delay.',
      'Compare `show route-map` on R2 vs R3, `show ip protocols` and `show ip route` on R2, and `show ip eigrp topology` on R2 and R4.',
      'Restore `route-map RM-EIGRP-TO-OSPF deny 10` (`match tag 110`) on R3, set `distance ospf external 175` on R2, and add `metric 100000 10 255 1 1500` to `redistribute ospf 1` under R2 EIGRP `topology base`.',
    ],
  },

  // =========================================================================
  // 4. ts-enarsi-cross-bgp-ospf-l3 (advanced, golden-bgp-dualhomed)
  // =========================================================================
  {
    id: 'ts-enarsi-cross-bgp-ospf-l3',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['bgp-advanced', 'route-maps-pbr', 'ospf-advanced'],
    isCrossTopic: true,
    difficulty: 'advanced',
    estimatedMinutes: 25,
    title: 'Dual-Homed Internet Outage and External Prefix Advertisement Failure',
    baseTopologyId: 'golden-bgp-dualhomed',
    ticket: {
      scenario:
        'After emergency maintenance in AS 65100, the enterprise suffered a severe Internet outage. Internal core router R3 can no longer reach either ISP1 (192.0.2.1) or ISP2 (198.51.100.1), and internal BGP peerings to R3 have collapsed. Meanwhile, upstream carrier ISP1 reports it is receiving zero prefixes from R1 for enterprise block 198.18.0.0/22. Engineers also noticed R2 carries extra AS-path prepending toward ISP2, though ISP2 still shows inbound policy active.',
      reportedSymptoms: [
        'R3 has no internal adjacencies to R1 or R2 and no established iBGP sessions.',
        'Pings from R3 to 192.0.2.1 and 198.51.100.1 fail with 100% packet loss.',
        'ISP1 shows 0 prefixes received from R1 (203.0.113.1), leaving enterprise block 198.18.0.0/22 unreachable via the primary exit.',
        'External prefixes advertised by R2 to Route Reflector R3 do not carry a valid reachable next-hop in AS 65100.',
      ],
      constraints: [
        'Do not redistribute BGP into OSPF on R1, R2, or R3.',
        'Do not alter BGP autonomous system numbers (keep AS 65100).',
        'Preserve the backup AS-path prepend policy in `RM-ISP2-OUT` on R2.',
        'Do not add extra static routes beyond the existing Null0 aggregate.',
      ],
      successCriteria: [
        'R3 establishes FULL OSPF adjacencies and Established iBGP sessions with R1 (10.255.2.1) and R2 (10.255.2.2).',
        'ISP1 receives and installs 198.18.0.0/22 from R1.',
        'R2 rewrites its BGP next-hop to itself when advertising eBGP routes to R3.',
        'R3 pings 192.0.2.1 and 198.51.100.1 with 100% success (5/5).',
      ],
      primaryDeviceIds: ['R1', 'R2', 'R3'],
    },
    faults: [
      {
        id: 'fault-r3-ospf-passive-link',
        title: 'R3 Core Links Set Passive Break OSPF and iBGP RR',
        deviceIds: ['R3', 'R1', 'R2'],
        topicId: 'ospf-advanced',
        configPatches: [
          {
            action: 'add-line',
            deviceId: 'R3',
            section: 'router ospf 1',
            afterMatch: '^router-id ',
            value: 'passive-interface GigabitEthernet0/0',
          },
          {
            action: 'add-line',
            deviceId: 'R3',
            section: 'router ospf 1',
            afterMatch: '^router-id ',
            value: 'passive-interface GigabitEthernet0/1',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'router ospf 1',
              pattern: '^passive-interface default$',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'router ospf 1',
              pattern: '^passive-interface GigabitEthernet0/0$',
            },
            {
              type: 'line-absent',
              deviceId: 'R3',
              section: 'router ospf 1',
              pattern: '^passive-interface GigabitEthernet0/1$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R3',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'replace',
            output: 'Neighbor ID     Pri   State           Dead Time   Address         Interface',
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip route$',
            mode: 'replace',
            output: `Codes: L - local, C - connected, S - static, O - OSPF, B - BGP
Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
C        10.20.13.0/30 is directly connected, GigabitEthernet0/0
L        10.20.13.2/32 is directly connected, GigabitEthernet0/0
C        10.20.23.0/30 is directly connected, GigabitEthernet0/1
L        10.20.23.2/32 is directly connected, GigabitEthernet0/1
C        10.255.2.3/32 is directly connected, Loopback0`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip bgp summary$',
            mode: 'replace',
            output: `BGP router identifier 10.255.2.3, local AS number 65100
Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
10.255.2.1      4        65100       0       0        1    0    0 00:14:22 Active
10.255.2.2      4        65100       0       0        1    0    0 00:14:22 Active`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip bgp$',
            mode: 'replace',
            output: `BGP table version is 1, local router ID is 10.255.2.3
Status codes: s suppressed, d damped, h history, * valid, > best, i - internal, r RIB-failure
Origin codes: i - IGP, e - EGP, ? - incomplete`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^show ip bgp neighbors$',
            mode: 'replace',
            output: `BGP neighbor is 10.255.2.1, member of peer-group RR-CLIENTS, remote AS 65100, internal link
  BGP version 4, remote router ID 0.0.0.0
  BGP state = Active
  Update source is Loopback0
  Route-Reflector Client
  For address family: IPv4 Unicast
    Prefixes Current: 0 (Consumes 0 bytes)

BGP neighbor is 10.255.2.2, member of peer-group RR-CLIENTS, remote AS 65100, internal link
  BGP version 4, remote router ID 0.0.0.0
  BGP state = Active
  Update source is Loopback0
  Route-Reflector Client
  For address family: IPv4 Unicast
    Prefixes Current: 0 (Consumes 0 bytes)`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^ping 192\\.0\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 192.0.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^ping 198\\.51\\.100\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 198.51.100.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^traceroute 192\\.0\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 192.0.2.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'R3',
            commandPattern: '^traceroute 198\\.51\\.100\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 198.51.100.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^10\\.255\\.2\\.3\\b', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O\\s+10\\.20\\.23\\.0/30\\s+\\[110/2\\]\\s+via\\s+10\\.20\\.13\\.2\\b', remove: true },
              {
                match: '^\\s*\\[110/2\\]\\s+via\\s+10\\.20\\.12\\.2\\b',
                replace: 'O        10.20.23.0/30 [110/2] via 10.20.12.2, 01:14:22, GigabitEthernet0/2',
              },
              { match: '^O\\s+10\\.255\\.2\\.3/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.2\\.3\\b',
                replace:
                  '10.255.2.3      4        65100       0       0        1    0    0 00:14:22 Active',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip bgp$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^\\* i\\s+10\\.255\\.2\\.2\\b', remove: true },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip bgp neighbors$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*BGP state = Established, up for 01:12:15$',
                replace: '  BGP state = Active',
              },
              {
                match: '^\\s*Prefixes Current: 1 \\(Consumes 80 bytes\\)$',
                replace: '    Prefixes Current: 0 (Consumes 0 bytes)',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^10\\.255\\.2\\.3\\b', remove: true },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O\\s+10\\.20\\.13\\.0/30\\s+\\[110/2\\]\\s+via\\s+10\\.20\\.23\\.2\\b', remove: true },
              {
                match: '^\\s*\\[110/2\\]\\s+via\\s+10\\.20\\.12\\.1\\b',
                replace: 'O        10.20.13.0/30 [110/2] via 10.20.12.1, 01:14:20, GigabitEthernet0/2',
              },
              { match: '^O\\s+10\\.255\\.2\\.3/32\\b', remove: true },
              {
                match: '^B\\s+192\\.0\\.2\\.0/24\\b',
                replace: 'B     192.0.2.0/24 [20/0] via 203.0.113.6, 00:14:20',
              },
              {
                match: '^B\\s+198\\.51\\.100\\.0/24\\b',
                replace: 'B     198.51.100.0/24 [20/0] via 203.0.113.6, 00:14:20',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.2\\.3\\b',
                replace:
                  '10.255.2.3      4        65100       0       0        1    0    0 00:14:22 Active',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip bgp$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^\\*>i192\\.0\\.2\\.0/24\\b', remove: true },
              {
                match: '^\\*\\s+203\\.0\\.113\\.6\\s+0\\s+100\\s+0\\s+65002 65001 i$',
                replace: '*> 192.0.2.0/24     203.0.113.6              0    100      0 65002 65001 i',
              },
              { match: '^\\* i\\s+10\\.255\\.2\\.1\\b', remove: true },
              { match: '^\\*>i198\\.51\\.100\\.0/24\\b', remove: true },
              {
                match: '^\\*\\s+203\\.0\\.113\\.6\\s+0\\s+100\\s+0\\s+65002 i$',
                replace: '*> 198.51.100.0/24  203.0.113.6              0    100      0 65002 i',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip bgp neighbors$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*BGP state = Established, up for 01:12:12$',
                replace: '  BGP state = Active',
              },
              {
                match: '^\\s*Prefixes Current: 3 \\(Consumes 240 bytes\\)$',
                replace: '    Prefixes Current: 0 (Consumes 0 bytes)',
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^traceroute 192\\.0\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 192.0.2.1
  1 203.0.113.6 15 msec 14 msec 16 msec
  2 192.0.2.1 26 msec 25 msec 27 msec`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^traceroute 198\\.51\\.100\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 198.51.100.1
  1 203.0.113.6 14 msec 15 msec 15 msec`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R3',
          message:
            '%OSPF-5-ADJCHG: Process 1, Nbr 10.255.2.1 on GigabitEthernet0/0 from LOADING to FULL; %BGP-5-ADJCHANGE: neighbor 10.255.2.1 Up',
        },
        fixCommands: {
          R3: [
            'configure terminal',
            'router ospf 1',
            'no passive-interface GigabitEthernet0/0',
            'no passive-interface GigabitEthernet0/1',
            'end',
          ],
        },
        rootCause:
          'Both core transit links (GigabitEthernet0/0 and GigabitEthernet0/1) on R3 were set to `passive-interface` under OSPF process 1, preventing Hellos, isolating R3\'s Loopback0 (10.255.2.3), and tearing down all iBGP Loopback0 sessions.',
        verificationCommand: 'show ip bgp summary',
        verificationDeviceId: 'R3',
        debriefExplanation:
          'Because iBGP uses `update-source Loopback0`, it relies completely on OSPF reachability. Suppressing OSPF Hellos on R3\'s core links caused a cascading BGP route-reflector collapse across AS 65100.',
      },
      {
        id: 'fault-r1-pl-export-wrong-len',
        title: 'R1 PL-EXPORT Uses /24 Instead of /22 for 198.18.0.0/22',
        deviceIds: ['R1', 'ISP1'],
        topicId: 'route-maps-pbr',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            match: '^ip prefix-list PL-EXPORT seq 10 permit 198\\.18\\.0\\.0/22$',
            value: 'ip prefix-list PL-EXPORT seq 10 permit 198.18.0.0/24',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R1',
          pattern: '^ip prefix-list PL-EXPORT (?:seq \\d+ )?permit 198\\.18\\.0\\.0/22(?:\\s+le\\s+\\d+)?$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show ip prefix-list$',
            mode: 'replace',
            output: `ip prefix-list PL-EXPORT: 1 entries
   seq 10 permit 198.18.0.0/24`,
          },
          {
            deviceId: 'ISP1',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^203\\.0\\.113\\.1\\b',
                replace:
                  '203.0.113.1     4        65100      81      79        5    0    0 01:12:08        0',
              },
            ],
          },
          {
            deviceId: 'ISP1',
            commandPattern: '^show ip bgp$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\*> 198\\.18\\.0\\.0/22\\b',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'ISP1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^B\\s+198\\.18\\.0\\.0/22\\b',
                remove: true,
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'ISP1',
          message:
            '%BGP-6-PREFIX_UPDATE: Received 198.18.0.0/22 from neighbor 203.0.113.1 (AS 65100)',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'no ip prefix-list PL-EXPORT seq 10',
            'ip prefix-list PL-EXPORT seq 10 permit 198.18.0.0/22',
            'end',
          ],
        },
        rootCause:
          'Prefix-list `PL-EXPORT` on R1 permitted `198.18.0.0/24` instead of an exact `/22` match for `198.18.0.0/22`, so `RM-ISP1-OUT` filtered out the enterprise aggregate toward ISP1.',
        verificationCommand: 'show ip bgp',
        verificationDeviceId: 'ISP1',
        debriefExplanation:
          'Without `ge`/`le` modifiers, an IP prefix-list requires an exact prefix-length match. Changing `198.18.0.0/24` back to `198.18.0.0/22` restores the primary outbound advertisement to ISP1.',
      },
      {
        id: 'fault-r2-missing-next-hop-self',
        title: 'R2 Missing next-hop-self Toward Route Reflector R3',
        deviceIds: ['R2', 'R3'],
        topicId: 'bgp-advanced',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'R2',
            section: 'router bgp 65100',
            match: '^neighbor 10\\.255\\.2\\.3 next-hop-self$',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R2',
          section: 'router bgp 65100',
          pattern: '^neighbor 10\\.255\\.2\\.3 next-hop-self(?:\\s+all)?$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show ip bgp neighbors$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*NEXT_HOP is always this router to this neighbor$',
                remove: true,
              },
            ],
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip bgp$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\*\\s+203\\.0\\.113\\.6\\s+0\\s+100\\s+0\\s+65002 i$',
                append: [
                  '*> 198.51.100.128/25 203.0.113.6             0    100      0 65002 i',
                ],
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
*>i192.0.2.0/24     10.255.2.1               0    200      0 65001 i
*>i198.18.0.0/22    10.255.2.1               0    100      0 i
* i                 10.255.2.2               0    100      0 i
*>i198.51.100.0/24  10.255.2.1               0    200      0 65001 65002 i
  i198.51.100.128/25 203.0.113.6             0    100      0 65002 i`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%BGP-6-NH_SELF: Updated NEXT_HOP attribute to 10.255.2.2 for iBGP peer 10.255.2.3',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'router bgp 65100',
            'neighbor 10.255.2.3 next-hop-self',
            'end',
          ],
        },
        rootCause:
          'R2 omitted `neighbor 10.255.2.3 next-hop-self`, causing eBGP-learned prefixes selected via ISP2 (such as ISP2-only prefix `198.51.100.128/25`) to retain the external link address `203.0.113.6` as NEXT_HOP when advertised to Route Reflector R3 (inaccessible via OSPF on R3).',
        verificationCommand: 'show ip bgp neighbors',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'In iBGP, routers do not change NEXT_HOP when advertising their best eBGP paths internally unless `next-hop-self` is set or the eBGP transit subnet is carried in the IGP. Without it, ISP2-only prefixes advertised by R2 to R3 appear inaccessible (missing `*`) on R3. (Shared prefixes `192.0.2.0/24` and `198.51.100.0/24` win on R1 via `LOCAL_PREF 200`, so R2 only advertises prefixes whose best path is ISP2; the `as-path prepend 65100 65100` in `RM-ISP2-OUT` is an intentional backup-exit red herring.)',
      },
    ],
    constraintChecks: [
      {
        id: 'c-no-bgp-in-ospf-r1',
        description: 'Do not redistribute BGP into OSPF on R1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'R1',
          section: 'router ospf 1',
          pattern: '^redistribute bgp\\b',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-bgp-in-ospf-r2',
        description: 'Do not redistribute BGP into OSPF on R2.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'R2',
          section: 'router ospf 1',
          pattern: '^redistribute bgp\\b',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-bgp-in-ospf-r3',
        description: 'Do not redistribute BGP into OSPF on R3.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'R3',
          section: 'router ospf 1',
          pattern: '^redistribute bgp\\b',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-as-65100-r1',
        description: 'Keep AS 65100 unchanged on R1.',
        violationCheck: { type: 'section-absent', deviceId: 'R1', section: 'router bgp 65100' },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-as-65100-r2',
        description: 'Keep AS 65100 unchanged on R2.',
        violationCheck: { type: 'section-absent', deviceId: 'R2', section: 'router bgp 65100' },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-as-65100-r3',
        description: 'Keep AS 65100 unchanged on R3.',
        violationCheck: { type: 'section-absent', deviceId: 'R3', section: 'router bgp 65100' },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-isp2-prepend',
        description: 'Preserve AS-path prepend inside RM-ISP2-OUT on R2.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R2',
          section: 'route-map RM-ISP2-OUT permit 10',
          pattern: '^set as-path prepend 65100 65100$',
        },
        penaltyMode: 'deduct-half',
      },
      {
        id: 'c-no-extra-static-r1',
        description: 'Do not add extra static routes on R1 beyond the existing Null0 aggregate.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'R1',
          pattern: '^ip route (?!198\\.18\\.0\\.0 255\\.255\\.252\\.0 Null0$)',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-extra-static-r2',
        description: 'Do not add extra static routes on R2 beyond the existing Null0 aggregate.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'R2',
          pattern: '^ip route (?!198\\.18\\.0\\.0 255\\.255\\.252\\.0 Null0$)',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-extra-static-r3',
        description: 'Do not add static routes on R3.',
        violationCheck: { type: 'line-present', deviceId: 'R3', pattern: '^ip route\\s+' },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Start at the core underlay: verify why R3 has no internal routing neighbors, then inspect outbound export policy on R1 and iBGP neighbor behavior on R2. Leave R2\'s AS-path prepend alone.',
      'Run `show ip ospf neighbor` and `show ip bgp summary` on R3, `show ip prefix-list` on R1, and `show ip bgp neighbors` on R2.',
      'Remove the passive settings on R3 GigabitEthernet0/0 and GigabitEthernet0/1, fix `PL-EXPORT` seq 10 on R1 to match `/22`, and add `neighbor 10.255.2.3 next-hop-self` under BGP on R2.',
    ],
  },

  // =========================================================================
  // 5. ts-enarsi-cross-mpls-vrf-bgp-l3 (advanced, golden-mpls-vrf)
  // =========================================================================
  {
    id: 'ts-enarsi-cross-mpls-vrf-bgp-l3',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['mpls-operations', 'mpls-l3vpn', 'vrf-lite'],
    isCrossTopic: true,
    difficulty: 'advanced',
    estimatedMinutes: 26,
    title: 'Complete Customer A WAN Outage Across Provider MPLS Core',
    baseTopologyId: 'golden-mpls-vrf',
    ticket: {
      scenario:
        'Customer A (CUST-A) reports total loss of IP connectivity between Site 1 (CE1, 172.20.1.0/24) and Site 2 (CE2, 172.20.2.0/24) following provider core changes. Provider monitoring shows PE1 and PE2 have lost their VPNv4 control-plane session, PE1 no longer reflects Site 1 routes into the customer table, and CE1 cannot form its peering with PE1. Customer B (CUST-B) shows only local PE loopbacks and no CE peers, which is normal for the lab baseline.',
      reportedSymptoms: [
        'CE1 cannot ping CE2 (172.20.2.1), and CE1\'s peering to 10.100.1.1 remains Active.',
        'PE1 and PE2 cannot establish their VPNv4 session between 10.255.3.1 and 10.255.3.3.',
        'P1 has lost its core routing and label-distribution adjacency toward PE2 (10.255.3.3).',
        'Even after core reachability is restored, PE2 does not install Customer A Site 1 routes from PE1 into the CUST-A routing table.',
      ],
      constraints: [
        'Do not leak routes between `CUST-A` (RT 65000:100) and `CUST-B` (RT 65000:200).',
        'Do not place Customer A subnets (`172.20.x.x` or `10.100.x.x`) into the global routing table.',
        'Keep MPLS LDP enabled on all core provider links (`PE1 Gi0/1`, `P1 Gi0/0`, `P1 Gi0/1`, `PE2 Gi0/1`).',
      ],
      successCriteria: [
        'P1 maintains FULL OSPF and Oper LDP adjacencies with both PE1 and PE2.',
        'PE1 and PE2 establish MP-BGP VPNv4 peering and exchange CUST-A routes cleanly.',
        'PE1 Gi0/0 binds `CUST-A` with IP 10.100.1.1/30 and establishes eBGP with CE1.',
        'CE1 pings 172.20.2.1 at 100% (5/5) with MPLS label switching intact.',
      ],
      primaryDeviceIds: ['CE1', 'PE1', 'P1', 'PE2'],
    },
    faults: [
      {
        id: 'fault-p1-ospf-core-network',
        title: 'P1 Core Link Placed in OSPF Area 1 Breaks LDP and VPNv4',
        deviceIds: ['P1', 'PE1', 'PE2'],
        topicId: 'mpls-operations',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'P1',
            section: 'router ospf 1',
            match: '^network 10\\.30\\.23\\.0 0\\.0\\.0\\.3 area 0$',
            value: 'network 10.30.23.0 0.0.0.3 area 1',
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
                  deviceId: 'P1',
                  section: 'router ospf 1',
                  pattern: '^network 10\\.30\\.23\\.0 0\\.0\\.0\\.3 area 0$',
                },
                {
                  type: 'line-absent',
                  deviceId: 'P1',
                  section: 'router ospf 1',
                  pattern: '^network 10\\.30\\.23\\.0 0\\.0\\.0\\.3 area 1$',
                },
              ],
            },
            {
              type: 'all',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'P1',
                  section: 'router ospf 1',
                  pattern: '^network 10\\.30\\.0\\.0 0\\.0\\.255\\.255 area 0$',
                },
                {
                  type: 'line-absent',
                  deviceId: 'P1',
                  section: 'router ospf 1',
                  pattern: '^network 10\\.30\\.23\\.0 0\\.0\\.0\\.3 area 1$',
                },
              ],
            },
            {
              type: 'all',
              checks: [
                {
                  type: 'line-present',
                  deviceId: 'P1',
                  section: 'router ospf 1',
                  pattern: '^network 10\\.0\\.0\\.0 0\\.255\\.255\\.255 area 0$',
                },
                {
                  type: 'line-absent',
                  deviceId: 'P1',
                  section: 'router ospf 1',
                  pattern: '^network 10\\.30\\.23\\.0 0\\.0\\.0\\.3 area 1$',
                },
              ],
            },
            {
              type: 'line-present',
              deviceId: 'P1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip ospf 1 area 0$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'P1',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^10\\.255\\.3\\.3\\b', remove: true },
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
            deviceId: 'P1',
            commandPattern: '^show mpls forwarding-table$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^201\\s+Pop Label\\s+10\\.255\\.3\\.3/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'P1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O\\s+10\\.255\\.3\\.3/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O\\s+10\\.30\\.23\\.0/30\\b', remove: true },
              { match: '^O\\s+10\\.255\\.3\\.3/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show ip route vrf cust-a$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^B\\s+10\\.100\\.2\\.0/30\\b', remove: true },
              { match: '^B\\s+172\\.20\\.2\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show mpls forwarding-table$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^100\\s+Pop Label\\s+10\\.30\\.23\\.0/30\\b', remove: true },
              { match: '^101\\s+201\\s+10\\.255\\.3\\.3/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show bgp vpnv4 unicast all summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.3\\.3\\b',
                replace:
                  '10.255.3.3      4        65000       0       0        1    0    0 00:18:10 Active',
              },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show bgp vpnv4 unicast all$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^\\s*\\*>i 10\\.100\\.2\\.0/30\\b', remove: true },
              { match: '^\\s*\\*>i 172\\.20\\.2\\.0/24\\b', remove: true },
              { match: '^\\s*\\*>i 172\\.21\\.2\\.0/24\\b', remove: true },
            ],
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
            deviceId: 'PE1',
            commandPattern: '^traceroute vrf cust-a 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.20.2.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show ip ospf neighbor$',
            mode: 'replace',
            output: 'Neighbor ID     Pri   State           Dead Time   Address         Interface',
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^O\\s+10\\.30\\.12\\.0/30\\b', remove: true },
              { match: '^O\\s+10\\.255\\.3\\.1/32\\b', remove: true },
              { match: '^O\\s+10\\.255\\.3\\.2/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show ip route vrf cust-a$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^B\\s+10\\.100\\.1\\.0/30\\b', remove: true },
              { match: '^B\\s+172\\.20\\.1\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show mpls ldp neighbor$',
            mode: 'replace',
            output: '',
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show mpls forwarding-table$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^300\\s+200\\s+10\\.255\\.3\\.1/32\\b', remove: true },
            ],
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show bgp vpnv4 unicast all summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.255\\.3\\.1\\b',
                replace:
                  '10.255.3.1      4        65000       0       0        1    0    0 00:18:10 Active',
              },
            ],
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show bgp vpnv4 unicast all$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^\\s*\\*>i 10\\.100\\.1\\.0/30\\b', remove: true },
              { match: '^\\s*\\*>i 172\\.20\\.1\\.0/24\\b', remove: true },
              { match: '^\\s*\\*>i 172\\.21\\.1\\.0/24\\b', remove: true },
            ],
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
          {
            deviceId: 'PE2',
            commandPattern: '^traceroute vrf cust-a 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.20.1.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'CE1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^B\\s+10\\.100\\.2\\.0/30\\b', remove: true },
              { match: '^B\\s+172\\.20\\.2\\.0/24\\b', remove: true },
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
            deviceId: 'CE1',
            commandPattern: '^traceroute 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.20.2.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^B\\s+10\\.100\\.1\\.0/30\\b', remove: true },
              { match: '^B\\s+172\\.20\\.1\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'CE2',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.100\\.2\\.1\\b',
                replace:
                  '10.100.2.1      4        65000      55      57        4    0    0 00:48:11        0',
              },
            ],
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
            deviceId: 'CE2',
            commandPattern: '^traceroute 172\\.20\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.20.1.1
  1  *  *  *
  2  *  *  *`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'P1',
          message:
            '%OSPF-5-ADJCHG: Process 1, Nbr 10.255.3.3 on GigabitEthernet0/1 from LOADING to FULL; %LDP-5-NBRCHG: LDP Neighbor 10.255.3.3:0 is UP',
        },
        fixCommands: {
          P1: [
            'configure terminal',
            'router ospf 1',
            'no network 10.30.23.0 0.0.0.3 area 1',
            'network 10.30.23.0 0.0.0.3 area 0',
            'end',
          ],
        },
        rootCause:
          'P1 advertised link 10.30.23.0/30 into OSPF Area 1 instead of Area 0, dropping the OSPF adjacency to PE2, breaking LDP and PE1–PE2 loopback reachability, and collapsing the MP-BGP VPNv4 session.',
        verificationCommand: 'show bgp vpnv4 unicast all summary',
        verificationDeviceId: 'PE1',
        debriefExplanation:
          'MPLS L3VPN depends on an unbroken IGP and LDP transport plane between PE loopbacks. Putting P1\'s PE2-facing link into Area 1 caused an OSPF area mismatch that cascaded into both LDP and MP-BGP VPNv4 outages.',
      },
      {
        id: 'fault-pe1-vrf-rt-typo',
        title: 'PE1 VRF CUST-A Export Route-Target Typo (65000:101)',
        deviceIds: ['PE1', 'PE2'],
        topicId: 'mpls-l3vpn',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'PE1',
            section: 'vrf definition CUST-A',
            match: '^route-target export 65000:100$',
            value: 'route-target export 65000:101',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'PE1',
              section: 'vrf definition CUST-A',
              pattern: '^route-target (?:export|both) 65000:100$',
            },
            {
              type: 'line-absent',
              deviceId: 'PE1',
              section: 'vrf definition CUST-A',
              pattern: '^route-target export 65000:101$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'PE1',
            commandPattern: '^show vrf detail$',
            mode: 'replace',
            output: `VRF CUST-A (VRF Id = 1); default RD 65000:100; default VPNID <not set>
  Interfaces:
    Gi0/0
  Address family ipv4 unicast (Table ID = 0x1):
    Export VPN route-target communities
      RT:65000:101
    Import VPN route-target communities
      RT:65000:100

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
            commandPattern: '^show ip route vrf cust-a$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^B\\s+10\\.100\\.1\\.0/30\\b', remove: true },
              { match: '^B\\s+172\\.20\\.1\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show bgp vpnv4 unicast all$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^\\s*\\*>i 10\\.100\\.1\\.0/30\\b', remove: true },
              { match: '^\\s*\\*>i 172\\.20\\.1\\.0/24\\b', remove: true },
            ],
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
            deviceId: 'CE1',
            commandPattern: '^traceroute 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.20.2.1
  1 10.100.1.1 2 msec 2 msec 3 msec
  2  *  *  *`,
          },
          {
            deviceId: 'CE2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^B\\s+10\\.100\\.1\\.0/30\\b', remove: true },
              { match: '^B\\s+172\\.20\\.1\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'CE2',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.100\\.2\\.1\\b',
                replace:
                  '10.100.2.1      4        65000      55      57        4    0    0 00:48:11        0',
              },
            ],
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
        ],
        syslogOnResolve: {
          deviceId: 'PE2',
          message:
            '%BGP-6-VPNV4_IMPORT: Imported RT 65000:100 prefixes 10.100.1.0/30 and 172.20.1.0/24 into VRF CUST-A',
        },
        fixCommands: {
          PE1: [
            'configure terminal',
            'vrf definition CUST-A',
            'no route-target export 65000:101',
            'route-target export 65000:100',
            'end',
          ],
        },
        rootCause:
          'VRF `CUST-A` on PE1 exported extended community `RT:65000:101` instead of `RT:65000:100`, so PE2 rejected the incoming VPNv4 updates because its `CUST-A` import policy only accepts `65000:100`.',
        verificationCommand: 'show ip route vrf cust-a',
        verificationDeviceId: 'PE2',
        debriefExplanation:
          'Route-Targets control VPNv4 route import and export between PEs. Changing PE1\'s `CUST-A` export RT from `65000:101` back to `65000:100` lets PE2 install Site 1 routes immediately without touching `CUST-B` (the empty-CE red herring).',
      },
      {
        id: 'fault-pe1-gi00-missing-vrf',
        title: 'PE1 GigabitEthernet0/0 Unbound from VRF CUST-A',
        deviceIds: ['PE1', 'CE1'],
        topicId: 'vrf-lite',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'PE1',
            section: 'interface GigabitEthernet0/0',
            match: '^vrf forwarding CUST-A$',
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
            commandPattern: '^show ip route vrf cust-a$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^C\\s+10\\.100\\.1\\.0/30\\b', remove: true },
              { match: '^L\\s+10\\.100\\.1\\.1/32\\b', remove: true },
              { match: '^B\\s+172\\.20\\.1\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show vrf detail$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^\\s*Gi0/0$', remove: true },
            ],
          },
          {
            deviceId: 'PE1',
            commandPattern: '^show bgp vpnv4 unicast all$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^\\s*\\*>\\s+10\\.100\\.1\\.0/30\\b', remove: true },
              { match: '^\\s*\\*>\\s+172\\.20\\.1\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'CE1',
            commandPattern: '^show ip bgp summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\.100\\.1\\.1\\b',
                replace:
                  '10.100.1.1      4        65000       0       0        1    0    0 00:18:10 Active',
              },
            ],
          },
          {
            deviceId: 'CE1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^B\\s+10\\.100\\.2\\.0/30\\b', remove: true },
              { match: '^B\\s+172\\.20\\.2\\.0/24\\b', remove: true },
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
            deviceId: 'CE1',
            commandPattern: '^traceroute 172\\.20\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 172.20.2.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show ip route vrf cust-a$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^B\\s+10\\.100\\.1\\.0/30\\b', remove: true },
              { match: '^B\\s+172\\.20\\.1\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'PE2',
            commandPattern: '^show bgp vpnv4 unicast all$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^\\s*\\*>i 10\\.100\\.1\\.0/30\\b', remove: true },
              { match: '^\\s*\\*>i 172\\.20\\.1\\.0/24\\b', remove: true },
            ],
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
        ],
        syslogOnResolve: {
          deviceId: 'PE1',
          message:
            '%BGP-5-ADJCHANGE: neighbor 10.100.1.2 (vrf CUST-A) Up',
        },
        fixCommands: {
          PE1: [
            'configure terminal',
            'interface GigabitEthernet0/0',
            'vrf forwarding CUST-A',
            'ip address 10.100.1.1 255.255.255.252',
            'no shutdown',
            'end',
          ],
        },
        rootCause:
          'PE1 GigabitEthernet0/0 lost its `vrf forwarding CUST-A` binding, moving the PE-CE link into the global table where no BGP neighbor existed for 10.100.1.2.',
        verificationCommand: 'ping 172.20.2.1',
        verificationDeviceId: 'CE1',
        debriefExplanation:
          'In IOS-XE, applying `vrf forwarding CUST-A` strips the interface IPv4 address, so you must re-apply `ip address 10.100.1.1 255.255.255.252` afterward. Once bound, PE1\'s VRF `CUST-A` eBGP session with CE1 comes up and end-to-end labeled transport recovers.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-no-leak-custb-into-custa-pe1',
        description: 'Do not leak CUST-B (65000:200) into CUST-A on PE1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'PE1',
          section: 'vrf definition CUST-A',
          pattern: '^route-target (?:import|export|both) 65000:200$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-leak-custa-into-custb-pe1',
        description: 'Do not leak CUST-A (65000:100) into CUST-B on PE1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'PE1',
          section: 'vrf definition CUST-B',
          pattern: '^route-target (?:import|export|both) 65000:100$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-leak-custb-into-custa-pe2',
        description: 'Do not leak CUST-B (65000:200) into CUST-A on PE2.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'PE2',
          section: 'vrf definition CUST-A',
          pattern: '^route-target (?:import|export|both) 65000:200$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-leak-custa-into-custb-pe2',
        description: 'Do not leak CUST-A (65000:100) into CUST-B on PE2.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'PE2',
          section: 'vrf definition CUST-B',
          pattern: '^route-target (?:import|export|both) 65000:100$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-global-custa-static-pe1',
        description: 'Do not leak Customer A routes into the global table on PE1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'PE1',
          pattern: '^ip route (?!vrf\\b)(?:172\\.20\\.|10\\.100\\.)',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-global-custa-static-p1',
        description: 'Do not leak Customer A routes into the global table on P1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'P1',
          pattern: '^ip route (?!vrf\\b)(?:172\\.20\\.|10\\.100\\.)',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-global-custa-static-pe2',
        description: 'Do not leak Customer A routes into the global table on PE2.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'PE2',
          pattern: '^ip route (?!vrf\\b)(?:172\\.20\\.|10\\.100\\.)',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-mpls-pe1-gi01',
        description: 'Keep MPLS LDP enabled on PE1 GigabitEthernet0/1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'PE1',
          section: 'interface GigabitEthernet0/1',
          pattern: '^mpls ip$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-mpls-p1-gi00',
        description: 'Keep MPLS LDP enabled on P1 GigabitEthernet0/0.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'P1',
          section: 'interface GigabitEthernet0/0',
          pattern: '^mpls ip$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-mpls-p1-gi01',
        description: 'Keep MPLS LDP enabled on P1 GigabitEthernet0/1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'P1',
          section: 'interface GigabitEthernet0/1',
          pattern: '^mpls ip$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-mpls-pe2-gi01',
        description: 'Keep MPLS LDP enabled on PE2 GigabitEthernet0/1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'PE2',
          section: 'interface GigabitEthernet0/1',
          pattern: '^mpls ip$',
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Trace the L3VPN stack from the bottom up: underlay core routing and LDP on P1 first, then MP-BGP VPNv4 and VRF route-targets on PE1/PE2, and finally the PE1-CE1 interface binding.',
      'Check `show ip ospf neighbor` and `show mpls ldp neighbor` on P1, `show bgp vpnv4 unicast all summary` and `show vrf detail` on PE1, and `show ip route vrf cust-a` on PE1 and PE2.',
      'Put P1 `10.30.23.0/30` back into OSPF area 0, fix PE1 VRF `CUST-A` export route-target to `65000:100`, and bind PE1 GigabitEthernet0/0 to `vrf forwarding CUST-A` (re-applying IP `10.100.1.1 255.255.255.252`).',
    ],
  },

  // =========================================================================
  // 6. ts-enarsi-cross-dmvpn-sec-full-l3 (advanced, golden-dmvpn-sec)
  // =========================================================================
  {
    id: 'ts-enarsi-cross-dmvpn-sec-full-l3',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['dmvpn-architecture', 'router-security-copp-urpf', 'eigrp-advanced'],
    isCrossTopic: true,
    difficulty: 'advanced',
    estimatedMinutes: 26,
    title: 'Branch Overlay Collapse and Suboptimal Spoke-to-Spoke Pathing',
    baseTopologyId: 'golden-dmvpn-sec',
    ticket: {
      scenario:
        'All remote branch offices suddenly lost connectivity to HQ (10.50.0.0/24) and each other across the encrypted overlay. HUB1 reports zero active dynamic peers and zero routing neighbors on Tunnel0. Operators inspecting HUB1 noticed one cached peer timer nearing expiration and raised concern, though that alone would not explain a full mesh outage. Once initial hub connectivity is restored, verify SPOKE1 and SPOKE2 also exchange direct overlay traffic rather than hairpinning through HUB1.',
      reportedSymptoms: [
        'Neither SPOKE1 (10.50.1.0/24) nor SPOKE2 (10.50.2.0/24) can reach HQ LAN 10.50.0.1.',
        'HUB1 shows zero dynamic NHRP registrations and zero EIGRP neighbors over Tunnel0.',
        'SPOKE1 fails to form an active encrypted data plane with HUB1 even when underlay reachability is restored.',
        'Branch-to-branch traffic from SPOKE1 to 10.50.2.1 fails to take a direct spoke-to-spoke shortcut.',
      ],
      constraints: [
        'Do not remove IPsec encryption profiles from Tunnel0 on HUB1, SPOKE1, or SPOKE2.',
        'Do not add `permit ip any any` to `ACL-EDGE-IN` on HUB1.',
        'Keep `ACL-EDGE-IN` and uRPF (`ip verify unicast source reachable-via rx`) active on HUB1 GigabitEthernet0/0.',
      ],
      successCriteria: [
        'HUB1 permits GRE underlay packets inside `ACL-EDGE-IN`.',
        'SPOKE1 matches HUB1\'s AES-256/SHA-256 transform-set (transport mode) and establishes ACTIVE IPsec protection.',
        'HUB1 restores DMVPN Phase 3 spoke-to-spoke redirect signaling on Tunnel0.',
        'SPOKE1 traces directly to 10.50.2.1 via 10.200.0.3 (single hop).',
      ],
      primaryDeviceIds: ['HUB1', 'SPOKE1', 'SPOKE2'],
    },
    faults: [
      {
        id: 'fault-hub-acl-denies-gre',
        title: 'HUB1 ACL-EDGE-IN Denies GRE Underlay Traffic',
        deviceIds: ['HUB1', 'SPOKE1', 'SPOKE2'],
        topicId: 'router-security-copp-urpf',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'HUB1',
            section: 'ip access-list extended ACL-EDGE-IN',
            match: '^permit gre any any$',
            value: 'deny gre any any log',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'HUB1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip access-group ACL-EDGE-IN in$',
            },
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              section: 'ip access-list extended ACL-EDGE-IN',
              pattern: '^(?:\\d+\\s+)?deny gre any any\\b',
            },
            {
              type: 'any',
              checks: [
                {
                  type: 'all',
                  checks: [
                    {
                      type: 'line-present',
                      deviceId: 'HUB1',
                      section: 'ip access-list extended ACL-EDGE-IN',
                      pattern:
                        '^(?:\\d+\\s+)?permit gre any (?:any|host 203\\.0\\.113\\.1)$',
                    },
                    {
                      type: 'line-before',
                      deviceId: 'HUB1',
                      section: 'ip access-list extended ACL-EDGE-IN',
                      firstPattern:
                        '^(?:\\d+\\s+)?permit gre any (?:any|host 203\\.0\\.113\\.1)$',
                      secondPattern: '^(?:\\d+\\s+)?deny ip any any(?:\\s+log)?$',
                    },
                  ],
                },
                {
                  type: 'all',
                  checks: [
                    {
                      type: 'line-present',
                      deviceId: 'HUB1',
                      section: 'ip access-list extended ACL-EDGE-IN',
                      pattern:
                        '^(?:\\d+\\s+)?permit gre 203\\.0\\.113\\.0 0\\.0\\.0\\.255 (?:any|host 203\\.0\\.113\\.1)$',
                    },
                    {
                      type: 'line-before',
                      deviceId: 'HUB1',
                      section: 'ip access-list extended ACL-EDGE-IN',
                      firstPattern:
                        '^(?:\\d+\\s+)?permit gre 203\\.0\\.113\\.0 0\\.0\\.0\\.255 (?:any|host 203\\.0\\.113\\.1)$',
                      secondPattern: '^(?:\\d+\\s+)?deny ip any any(?:\\s+log)?$',
                    },
                  ],
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'HUB1',
            commandPattern: '^show access-lists$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*40 permit gre any any\\b',
                replace: '    40 deny gre any any log (214 matches)',
              },
            ],
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show dmvpn$',
            mode: 'replace',
            output: `Type:Hub, NHRP Peers:0,

 # Ent  Peer NBMA Addr Peer Tunnel Add State  UpDn Tm Attrb
 ----- --------------- --------------- ----- -------- -----`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip nhrp$',
            mode: 'replace',
            output: `10.200.0.3/32 via 10.200.0.3
   Tunnel0 created 00:44:18, expire 00:00:42
   Type: dynamic, Flags: unique incomplete
   NBMA address: 203.0.113.3`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'replace',
            output: 'EIGRP-IPv4 Neighbors for AS(200)',
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^D\\s+10\\.50\\.1\\.0/24\\b', remove: true },
              { match: '^D\\s+10\\.50\\.2\\.0/24\\b', remove: true },
            ],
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
            deviceId: 'HUB1',
            commandPattern: '^ping 10\\.50\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.2.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^traceroute 10\\.50\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.50.2.1
  1  *  *  *
  2  *  *  *`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'replace',
            output: 'EIGRP-IPv4 Neighbors for AS(200)',
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^D\\s+10\\.50\\.0\\.0/24\\b', remove: true },
              { match: '^D %\\s+10\\.50\\.2\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show dmvpn$',
            mode: 'replace',
            output: `Type:Spoke, NHRP Peers:1,

 # Ent  Peer NBMA Addr Peer Tunnel Add State  UpDn Tm Attrb
 ----- --------------- --------------- ----- -------- -----
     1     203.0.113.1      10.200.0.1  DOWN 00:00:00    IX`,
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
            deviceId: 'SPOKE1',
            commandPattern: '^traceroute 10\\.50\\.0\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.50.0.1
  1  *  *  *
  2  *  *  *`,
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
            commandPattern: '^show dmvpn$',
            mode: 'replace',
            output: `Type:Spoke, NHRP Peers:1,

 # Ent  Peer NBMA Addr Peer Tunnel Add State  UpDn Tm Attrb
 ----- --------------- --------------- ----- -------- -----
     1     203.0.113.1      10.200.0.1  DOWN 00:00:00    IX`,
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
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^D\\s+10\\.50\\.0\\.0/24\\b', remove: true },
              { match: '^D %\\s+10\\.50\\.1\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'replace',
            output: 'EIGRP-IPv4 Neighbors for AS(200)',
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
            deviceId: 'SPOKE2',
            commandPattern: '^traceroute 10\\.50\\.0\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.50.0.1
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
            '%DUAL-5-NBRCHANGE: EIGRP-IPv4 200: Neighbor 10.200.0.3 (Tunnel0) is up: new adjacency',
        },
        fixCommands: {
          HUB1: [
            'configure terminal',
            'ip access-list extended ACL-EDGE-IN',
            'no deny gre any any log',
            'no deny ip any any log',
            '40 permit gre any any',
            '90 deny ip any any log',
            'end',
          ],
        },
        rootCause:
          'Sequence 40 in `ACL-EDGE-IN` on HUB1 GigabitEthernet0/0 was changed to `deny gre any any log`, dropping encapsulated GRE (protocol 47) packets from both spokes after decryption.',
        verificationCommand: 'show ip eigrp neighbors',
        verificationDeviceId: 'HUB1',
        debriefExplanation:
          'With IPsec transport mode over mGRE, inbound packets match ESP first and then the decrypted GRE packet can be evaluated by the inbound interface ACL. Denying GRE dropped NHRP and EIGRP across the entire hub. (The short 00:00:42 dynamic NHRP cache timer was a benign refresh red herring.)',
      },
      {
        id: 'fault-spoke1-ipsec-transform',
        title: 'SPOKE1 IPsec Transform-Set Mismatch',
        deviceIds: ['SPOKE1', 'HUB1'],
        topicId: 'dmvpn-architecture',
        dependsOnFaultIds: ['fault-hub-acl-denies-gre'],
        configPatches: [
          {
            action: 'replace-block',
            deviceId: 'SPOKE1',
            match: '^crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac$',
            lines: [
              'crypto ipsec transform-set TS-AES256 esp-aes 128 esp-sha-hmac',
              ' mode transport',
            ],
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'section-present',
              deviceId: 'SPOKE1',
              section: 'crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac',
            },
            {
              type: 'line-present',
              deviceId: 'SPOKE1',
              section: 'crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac',
              pattern: '^mode transport$',
            },
            {
              type: 'section-absent',
              deviceId: 'SPOKE1',
              section: '^crypto ipsec transform-set TS-AES256 esp-aes 128\\b',
            },
            {
              type: 'line-present',
              deviceId: 'SPOKE1',
              section: 'interface Tunnel0',
              pattern: '^tunnel protection ipsec profile IPSEC-DMVPN$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show crypto ikev2 sa$',
            mode: 'replace',
            output: ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
1         203.0.113.2/4500      203.0.113.1/4500      none/none            READY`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show crypto ipsec sa$',
            mode: 'replace',
            output: `interface: Tunnel0
    Crypto map tag: Tunnel0-head-0, local addr 203.0.113.2
   remote  ident: (203.0.113.1/255.255.255.255/47/0)  status: INACTIVE
     #pkts encaps: 0, #pkts decaps: 0`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show dmvpn$',
            mode: 'replace',
            output: `Type:Spoke, NHRP Peers:1,

 # Ent  Peer NBMA Addr Peer Tunnel Add State  UpDn Tm Attrb
 ----- --------------- --------------- ----- -------- -----
     1     203.0.113.1      10.200.0.1  DOWN 00:00:00    IX`,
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
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^D\\s+10\\.50\\.0\\.0/24\\b', remove: true },
              { match: '^D %\\s+10\\.50\\.2\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'replace',
            output: 'EIGRP-IPv4 Neighbors for AS(200)',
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
            deviceId: 'SPOKE1',
            commandPattern: '^traceroute 10\\.50\\.0\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.50.0.1
  1  *  *  *
  2  *  *  *`,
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
            deviceId: 'HUB1',
            commandPattern: '^show crypto ipsec sa$',
            mode: 'replace',
            output: `interface: Tunnel0
    Crypto map tag: Tunnel0-head-0, local addr 203.0.113.1
   protected vrf: (none)
   local  ident (addr/mask/prot/port): (203.0.113.1/255.255.255.255/47/0)
   remote ident (addr/mask/prot/port): (203.0.113.2/255.255.255.255/47/0)
     #pkts encaps: 0, #pkts encrypt: 0, #pkts digest: 0
     #pkts decaps: 0, #pkts decrypt: 0, #pkts verify: 0
     status: INACTIVE
   remote ident (addr/mask/prot/port): (203.0.113.3/255.255.255.255/47/0)
     #pkts encaps: 114, #pkts encrypt: 114, #pkts digest: 114
     #pkts decaps: 114, #pkts decrypt: 114, #pkts verify: 114
     status: ACTIVE(ACTIVE)`,
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show dmvpn$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^Type:Hub, NHRP Peers:2,$', replace: 'Type:Hub, NHRP Peers:1,' },
              { match: '^\\s*1\\s+203\\.0\\.113\\.2\\s+10\\.200\\.0\\.2\\b', remove: true },
            ],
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
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^D\\s+10\\.50\\.1\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^0\\s+10\\.200\\.0\\.2\\b', remove: true },
            ],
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
            commandPattern: '^show dmvpn$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^Type:Spoke, NHRP Peers:2,$', replace: 'Type:Spoke, NHRP Peers:1,' },
              { match: '^\\s*1\\s+203\\.0\\.113\\.2\\s+10\\.200\\.0\\.2\\b', remove: true },
            ],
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
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^D %\\s+10\\.50\\.1\\.0/24\\b', remove: true },
            ],
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show crypto ikev2 sa$',
            mode: 'replace',
            output: ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
1         203.0.113.3/4500      203.0.113.1/4500      none/none            READY`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show crypto ipsec sa$',
            mode: 'replace',
            output: `interface: Tunnel0
    Crypto map tag: Tunnel0-head-0, local addr 203.0.113.3
   remote  ident: (203.0.113.1/255.255.255.255/47/0)  status: ACTIVE(ACTIVE)
     #pkts encaps: 114, #pkts decaps: 114`,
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
          deviceId: 'SPOKE1',
          message:
            '%CRYPTO-6-IPSEC_SA_UP: IPsec SA ACTIVE for 203.0.113.1; %DUAL-5-NBRCHANGE: EIGRP-IPv4 200: Neighbor 10.200.0.1 (Tunnel0) is up',
        },
        fixCommands: {
          SPOKE1: [
            'configure terminal',
            'no crypto ipsec transform-set TS-AES256 esp-aes 128 esp-sha-hmac',
            'crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac',
            'mode transport',
            'end',
          ],
        },
        rootCause:
          'SPOKE1\'s `TS-AES256` transform-set used `esp-aes 128 esp-sha-hmac`, mismatching HUB1 and SPOKE2 (`esp-aes 256 esp-sha256-hmac`), preventing ESP Child SA negotiation on Tunnel0.',
        verificationCommand: 'show crypto ipsec sa',
        verificationDeviceId: 'SPOKE1',
        debriefExplanation:
          'IKEv2 Phase 1 can finish independently, yet if IPsec transform-sets diverge (`aes 128 / sha` vs `aes 256 / sha256`), no active ESP SA is built and NHRP/EIGRP never come up for SPOKE1. Recreating `TS-AES256` with `esp-aes 256 esp-sha256-hmac` and `mode transport` restores IPsec and overlay adjacency.',
      },
      {
        id: 'fault-hub-eigrp-nhs-enabled',
        title: 'HUB1 Missing NHRP Redirect Prevents Phase 3 Spoke-to-Spoke Shortcuts',
        deviceIds: ['HUB1', 'SPOKE1', 'SPOKE2'],
        topicId: 'dmvpn-architecture',
        dependsOnFaultIds: ['fault-hub-acl-denies-gre', 'fault-spoke1-ipsec-transform'],
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'HUB1',
            section: 'interface Tunnel0',
            match: '^ip nhrp redirect$',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'HUB1',
          section: 'interface Tunnel0',
          pattern: '^ip nhrp redirect$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D %\\s+10\\.50\\.2\\.0/24\\b',
                replace:
                  'D        10.50.2.0/24 [90/26885120] via 10.200.0.1, 00:05:14, Tunnel0',
              },
            ],
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show dmvpn$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^Type:Spoke, NHRP Peers:2,$', replace: 'Type:Spoke, NHRP Peers:1,' },
              { match: '^\\s*1\\s+203\\.0\\.113\\.3\\s+10\\.200\\.0\\.3\\b', remove: true },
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
            deviceId: 'SPOKE1',
            commandPattern: '^show crypto ikev2 sa$',
            mode: 'replace',
            output: ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
1         203.0.113.2/4500      203.0.113.1/4500      none/none            READY`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show crypto ipsec sa$',
            mode: 'replace',
            output: `interface: Tunnel0
    Crypto map tag: Tunnel0-head-0, local addr 203.0.113.2
   remote  ident: (203.0.113.1/255.255.255.255/47/0)  status: ACTIVE(ACTIVE)
     #pkts encaps: 128, #pkts decaps: 128`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^traceroute 10\\.50\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.50.2.1
  1 10.200.0.1 13 msec 14 msec 14 msec
  2 10.200.0.3 25 msec 26 msec 27 msec`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^D %\\s+10\\.50\\.1\\.0/24\\b',
                replace:
                  'D        10.50.1.0/24 [90/26885120] via 10.200.0.1, 00:05:14, Tunnel0',
              },
            ],
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show dmvpn$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^Type:Spoke, NHRP Peers:2,$', replace: 'Type:Spoke, NHRP Peers:1,' },
              { match: '^\\s*1\\s+203\\.0\\.113\\.2\\s+10\\.200\\.0\\.2\\b', remove: true },
            ],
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
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show crypto ikev2 sa$',
            mode: 'replace',
            output: ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
1         203.0.113.3/4500      203.0.113.1/4500      none/none            READY`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show crypto ipsec sa$',
            mode: 'replace',
            output: `interface: Tunnel0
    Crypto map tag: Tunnel0-head-0, local addr 203.0.113.3
   remote  ident: (203.0.113.1/255.255.255.255/47/0)  status: ACTIVE(ACTIVE)
     #pkts encaps: 114, #pkts decaps: 114`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^traceroute 10\\.50\\.1\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.50.1.1
  1 10.200.0.1 13 msec 13 msec 15 msec
  2 10.200.0.2 25 msec 26 msec 26 msec`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'HUB1',
          message:
            '%NHRP-6-REDIRECT_ACTIVE: NHRP redirect enabled on Tunnel0; Phase 3 spoke-to-spoke shortcuts restored',
        },
        fixCommands: {
          HUB1: [
            'configure terminal',
            'interface Tunnel0',
            'ip nhrp redirect',
            'end',
          ],
        },
        rootCause:
          'HUB1 Tunnel0 was missing `ip nhrp redirect`, so the hub forwarded inter-spoke traffic through itself without sending NHRP traffic-indication redirects to trigger Phase 3 dynamic spoke-to-spoke shortcuts.',
        verificationCommand: 'traceroute 10.50.2.1',
        verificationDeviceId: 'SPOKE1',
        debriefExplanation:
          'In DMVPN Phase 3, the hub keeps default EIGRP next-hop-self behavior and sends `ip nhrp redirect` indications whenever traffic enters and exits Tunnel0 between spokes. With `ip nhrp redirect` removed, spokes stayed pinned to hub next-hop `10.200.0.1` and hairpinned all branch-to-branch traffic instead of building direct `DT2` / `D %` shortcuts using `ip nhrp shortcut`.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-keep-ipsec-hub1',
        description: 'Do not remove IPsec tunnel protection on HUB1 Tunnel0.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'HUB1',
          section: 'interface Tunnel0',
          pattern: '^tunnel protection ipsec profile IPSEC-DMVPN$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-ipsec-spoke1',
        description: 'Do not remove IPsec tunnel protection on SPOKE1 Tunnel0.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'SPOKE1',
          section: 'interface Tunnel0',
          pattern: '^tunnel protection ipsec profile IPSEC-DMVPN$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-ipsec-spoke2',
        description: 'Do not remove IPsec tunnel protection on SPOKE2 Tunnel0.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'SPOKE2',
          section: 'interface Tunnel0',
          pattern: '^tunnel protection ipsec profile IPSEC-DMVPN$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-any-any-edge-in',
        description: 'Do not permit `ip any any` in ACL-EDGE-IN on HUB1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'HUB1',
          section: 'ip access-list extended ACL-EDGE-IN',
          pattern: '^(?:\\d+\\s+)?permit ip any any\\b',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-urpf-hub1',
        description: 'Keep uRPF enabled on HUB1 GigabitEthernet0/0.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'HUB1',
          section: 'interface GigabitEthernet0/0',
          pattern: '^ip verify unicast source reachable-via rx$',
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Work outward from the hub perimeter: inspect inbound protocol filtering on HUB1, encryption transform parameters on SPOKE1, and Tunnel0 NHRP redirect behavior on HUB1. Disregard the short NHRP cache timer.',
      'Run `show access-lists` and `show dmvpn` on HUB1, `show crypto ipsec sa` on SPOKE1, and `traceroute 10.50.2.1` on SPOKE1.',
      'Permit GRE before the deny statement in `ACL-EDGE-IN` on HUB1, align SPOKE1 `TS-AES256` to `esp-aes 256 esp-sha256-hmac` with `mode transport`, and configure `ip nhrp redirect` on HUB1 Tunnel0.',
    ],
  },

  // =========================================================================
  // 7. ts-enarsi-cross-auto-dhcp-fhs-l3 (advanced, golden-assurance-auto)
  // =========================================================================
  {
    id: 'ts-enarsi-cross-auto-dhcp-fhs-l3',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: [
      'dhcp-ipv4-ipv6',
      'network-assurance-troubleshooting',
      'catalyst-center-assurance',
      'device-management',
    ],
    isCrossTopic: true,
    difficulty: 'advanced',
    estimatedMinutes: 25,
    title: 'Branch Onboarding Failure and Day-2 Assurance Telemetry Blackout',
    baseTopologyId: 'golden-assurance-auto',
    ticket: {
      scenario:
        'Following a management-plane upgrade, newly connected branch clients behind R2 (10.99.20.0/24) are unable to obtain IPv4 leases from central server NMS1 (10.99.0.10), even though IPv6 client leases continue issuing normally. At the same time, Catalyst Center (10.99.0.10) reports zero NetFlow analytics arriving from R1 and shows SW1 disconnected from both programmatic provisioning and streaming telemetry. Operators also noted a slight clock offset on R1 during checks.',
      reportedSymptoms: [
        'NMS1 holds zero active IPv4 leases for the branch pool (10.99.20.0/24), while IPv6 bindings remain active.',
        'R1 reports zero NetFlow packets reaching collector 10.99.0.10.',
        'SW1 reports its programmatic SSH management interface inactive and its streaming telemetry session disconnected.',
        'All devices remain IP-reachable on management VLAN 99 and pass ICMP tests to 10.99.0.10.',
      ],
      constraints: [
        'Keep SNMPv3 `authPriv` (`SNMP-ADMIN`, SHA/AES-128) configured on R1, R2, and SW1.',
        'Keep HTTPS-only RESTCONF (`no ip http server`, `ip http secure-server`, `restconf`) on R1, R2, and SW1.',
        'Keep central DHCP pools hosted exclusively on NMS1 (do not create local pools on R1 or R2).',
        'Do not add IPv4 static routes on R1 or R2.',
      ],
      successCriteria: [
        'R2 forwards branch IPv4 DHCP broadcasts to NMS1 (10.99.0.10) and NMS1 displays active leases.',
        'SW1 runs `netconf-yang` and connects streaming telemetry subscription 101 to 10.99.0.10 port 57500.',
        'R1 exports Flexible NetFlow (`FE-CATC`) to 10.99.0.10 with incrementing packet counts.',
        'Zero security or management-plane constraints are violated.',
      ],
      primaryDeviceIds: ['R1', 'R2', 'SW1'],
    },
    faults: [
      {
        id: 'fault-r2-missing-helper',
        title: 'R2 Branch LAN Missing IPv4 DHCP Relay',
        deviceIds: ['R2', 'NMS1'],
        topicId: 'dhcp-ipv4-ipv6',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/1',
            match: '^ip helper-address 10\\.99\\.0\\.10$',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R2',
          section: 'interface GigabitEthernet0/1',
          pattern: '^ip helper-address 10\\.99\\.0\\.10$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'NMS1',
            commandPattern: '^show ip dhcp binding$',
            mode: 'replace',
            output: `Bindings from all pools not associated with VRF:
IP address       Client-ID/              Lease expiration        Type
                 Hardware address/
                 User name`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ip interface gigabitethernet0/1$',
            mode: 'replace',
            output: `GigabitEthernet0/1 is up, line protocol is up
  Internet address is 10.99.20.1/24
  Broadcast address is 255.255.255.255
  Helper address is not set`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%DHCP-6-RELAY_FORWARD: Forwarding BOOTREQUEST from GigabitEthernet0/1 to 10.99.0.10',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'interface GigabitEthernet0/1',
            'ip helper-address 10.99.0.10',
            'end',
          ],
        },
        rootCause:
          'R2 GigabitEthernet0/1 retained `ipv6 dhcp relay destination` but was missing `ip helper-address 10.99.0.10`, so IPv4 DHCP broadcasts never reached NMS1.',
        verificationCommand: 'show ip dhcp binding',
        verificationDeviceId: 'NMS1',
        debriefExplanation:
          'Routers drop Layer 2 IPv4 broadcasts by default. Restoring `ip helper-address 10.99.0.10` on R2 GigabitEthernet0/1 relays client DISCOVER messages as unicast to NMS1 while keeping centralized DHCP management intact.',
      },
      {
        id: 'fault-sw1-netconf-telemetry',
        title: 'SW1 NETCONF-YANG Disabled and Wrong gRPC Telemetry Port',
        deviceIds: ['SW1'],
        topicId: 'catalyst-center-assurance',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'SW1',
            match: '^netconf-yang$',
          },
          {
            action: 'replace-line',
            deviceId: 'SW1',
            section: 'telemetry ietf subscription 101',
            match: '^receiver ip address 10\\.99\\.0\\.10 57500 protocol grpc-tcp$',
            value: 'receiver ip address 10.99.0.10 57555 protocol grpc-tcp',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'SW1',
              pattern: '^netconf-yang$',
            },
            {
              type: 'line-present',
              deviceId: 'SW1',
              section: 'telemetry ietf subscription 101',
              pattern: '^receiver ip address 10\\.99\\.0\\.10 57500 protocol grpc-tcp$',
            },
            {
              type: 'line-absent',
              deviceId: 'SW1',
              section: 'telemetry ietf subscription 101',
              pattern: '57555',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'SW1',
            commandPattern: '^show netconf-yang status$',
            mode: 'replace',
            output: `netconf-yang: disabled
netconf-yang ssh port: 830`,
          },
          {
            deviceId: 'SW1',
            commandPattern: '^show telemetry ietf subscription all$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*10\\.99\\.0\\.10\\s+57500\\s+grpc-tcp\\s+Connected$',
                replace:
                  '    10.99.0.10                               57555    grpc-tcp         Connecting',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'SW1',
          message:
            '%DMI-5-SYNC_NEEDED: netconf-yang enabled; %MDT-6-SUB_CONNECTED: Subscription 101 connected to 10.99.0.10:57500',
        },
        fixCommands: {
          SW1: [
            'configure terminal',
            'netconf-yang',
            'telemetry ietf subscription 101',
            'no receiver ip address 10.99.0.10 57555 protocol grpc-tcp',
            'receiver ip address 10.99.0.10 57500 protocol grpc-tcp',
            'end',
          ],
        },
        rootCause:
          'SW1 had `netconf-yang` removed and its streaming telemetry receiver pointed to TCP port `57555` instead of Catalyst Center\'s listening port `57500`, cutting off Day-2 automation and model-driven telemetry.',
        verificationCommand: 'show telemetry ietf subscription all',
        verificationDeviceId: 'SW1',
        debriefExplanation:
          'Catalyst Center uses NETCONF-YANG over SSH port 830 for model-driven provisioning and gRPC port 57500 for `yang-push` telemetry ingestion. Re-enabling `netconf-yang` and fixing the receiver port to `57500` reconnects SW1.',
      },
      {
        id: 'fault-r1-netflow-wrong-dest',
        title: 'R1 NetFlow Exporter Targets Wrong Collector IP',
        deviceIds: ['R1'],
        topicId: 'network-assurance-troubleshooting',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            section: 'flow exporter FE-CATC',
            match: '^destination 10\\.99\\.0\\.10$',
            value: 'destination 10.99.0.20',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'flow exporter FE-CATC',
              pattern: '^destination 10\\.99\\.0\\.10$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'flow exporter FE-CATC',
              pattern: '^destination 10\\.99\\.0\\.20$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show flow exporter fe-catc$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*Destination IP address: 10\\.99\\.0\\.10$',
                replace: '    Destination IP address: 10.99.0.20',
              },
              {
                match: '^\\s*Packets sent:\\s+148$',
                replace: '    Packets sent:           0',
              },
              {
                match: '^\\s*Bytes sent:\\s+84216$',
                replace: '    Bytes sent:             0',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ntp associations$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\*~10\\.99\\.0\\.10\\b',
                replace:
                  '*~10.99.0.10      127.127.1.0      2     18     64   377  1.042  48.210  0.840',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%FLOW_EXP-6-CONNECTED: Flow Exporter FE-CATC sending NetFlow-v9 records to 10.99.0.10:2055',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'flow exporter FE-CATC',
            'no destination 10.99.0.20',
            'destination 10.99.0.10',
            'end',
          ],
        },
        rootCause:
          'R1\'s Flexible NetFlow exporter `FE-CATC` targeted `10.99.0.20` instead of NMS1 (`10.99.0.10`), causing all flow records to miss the assurance collector. (The 48 ms NTP offset on R1 is a harmless synchronized red herring.)',
        verificationCommand: 'show flow exporter fe-catc',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'Even when the flow monitor and cache are active on R1 GigabitEthernet0/1, exporting to the wrong destination IP (`10.99.0.20`) sends zero analytics to Catalyst Center (`10.99.0.10`). Updating the exporter destination restores NetFlow visibility; the NTP offset shown on R1 remains synchronized (`*~`) and needs no change.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-keep-snmpv3-r1',
        description: 'Keep SNMPv3 authPriv user configured on R1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          pattern: '^snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth sha \\S+ priv aes 128 \\S+$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-snmpv3-r2',
        description: 'Keep SNMPv3 authPriv user configured on R2.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R2',
          pattern: '^snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth sha \\S+ priv aes 128 \\S+$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-snmpv3-sw1',
        description: 'Keep SNMPv3 authPriv user configured on SW1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'SW1',
          pattern: '^snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth sha \\S+ priv aes 128 \\S+$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-https-only-r1',
        description: 'Keep HTTP disabled and HTTPS RESTCONF enabled on R1.',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'line-present', deviceId: 'R1', pattern: '^ip http server$' },
            { type: 'line-absent', deviceId: 'R1', pattern: '^ip http secure-server$' },
            { type: 'line-absent', deviceId: 'R1', pattern: '^restconf$' },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-https-only-r2',
        description: 'Keep HTTP disabled and HTTPS RESTCONF enabled on R2.',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'line-present', deviceId: 'R2', pattern: '^ip http server$' },
            { type: 'line-absent', deviceId: 'R2', pattern: '^ip http secure-server$' },
            { type: 'line-absent', deviceId: 'R2', pattern: '^restconf$' },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-https-only-sw1',
        description: 'Keep HTTP disabled and HTTPS RESTCONF enabled on SW1.',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'line-present', deviceId: 'SW1', pattern: '^ip http server$' },
            { type: 'line-absent', deviceId: 'SW1', pattern: '^ip http secure-server$' },
            { type: 'line-absent', deviceId: 'SW1', pattern: '^restconf$' },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-local-dhcp-r1',
        description: 'Keep DHCP centralized on NMS1 (do not create local pools on R1).',
        violationCheck: {
          type: 'section-present',
          deviceId: 'R1',
          section: '^ip dhcp pool\\b',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-local-dhcp-r2',
        description: 'Keep DHCP centralized on NMS1 (do not create local pools on R2).',
        violationCheck: {
          type: 'section-present',
          deviceId: 'R2',
          section: '^ip dhcp pool\\b',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-keep-dhcp-pool-nms1',
        description: 'Keep DHCP pool BRANCH-LAN configured on NMS1.',
        violationCheck: {
          type: 'section-absent',
          deviceId: 'NMS1',
          section: 'ip dhcp pool BRANCH-LAN',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-ipv4-static-r1',
        description: 'Do not add IPv4 static routes on R1.',
        violationCheck: { type: 'line-present', deviceId: 'R1', pattern: '^ip route\\s+' },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'c-no-ipv4-static-r2',
        description: 'Do not add IPv4 static routes on R2.',
        violationCheck: { type: 'line-present', deviceId: 'R2', pattern: '^ip route\\s+' },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Check three separate Day-2 services against central server 10.99.0.10: IPv4 client relay on R2, flow export target on R1, and programmatic telemetry settings on SW1. The R1 clock offset is harmless.',
      'Run `show ip interface gigabitethernet0/1` on R2, `show flow exporter fe-catc` on R1, and `show netconf-yang status` plus `show telemetry ietf subscription all` on SW1.',
      'Restore `ip helper-address 10.99.0.10` on R2 GigabitEthernet0/1, point R1 `flow exporter FE-CATC` to `destination 10.99.0.10`, and enable `netconf-yang` plus receiver port `57500` on SW1.',
    ],
  },
];
