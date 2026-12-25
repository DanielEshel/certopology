import type {
  ConfigAssertion,
  TroubleshootingLabDefinition,
} from '../../../types/troubleshooting-lab';

const STP_PRIMARY_PRIORITIES = [0, 4096, 8192, 12288, 16384, 20480, 24576] as const;

function vlanStpPattern(vlan: number, suffix: string): string {
  return `^spanning-tree vlan (?:[0-9]+,)*${vlan}(?:,[0-9]+)* ${suffix}$`;
}

function buildStpRootCheck(vlans: number[]): ConfigAssertion {
  return {
    type: 'all',
    checks: vlans.map((vlan) => ({
      type: 'all',
      checks: [
        {
          type: 'line-absent',
          deviceId: 'DSW2',
          pattern: vlanStpPattern(vlan, 'root primary'),
        },
        {
          type: 'any',
          checks: STP_PRIMARY_PRIORITIES.map((dsw1Prio) => {
            const dsw1Match: ConfigAssertion =
              dsw1Prio === 24576
                ? {
                    type: 'any',
                    checks: [
                      {
                        type: 'line-present',
                        deviceId: 'DSW1',
                        pattern: vlanStpPattern(vlan, 'root primary'),
                      },
                      {
                        type: 'line-present',
                        deviceId: 'DSW1',
                        pattern: vlanStpPattern(vlan, 'priority 24576'),
                      },
                    ],
                  }
                : {
                    type: 'line-present',
                    deviceId: 'DSW1',
                    pattern: vlanStpPattern(vlan, `priority ${dsw1Prio}`),
                  };

            const rejectDsw2EqualOrLower: ConfigAssertion[] =
              STP_PRIMARY_PRIORITIES.filter((p) => p <= dsw1Prio).map((p) => ({
                type: 'line-absent',
                deviceId: 'DSW2',
                pattern: vlanStpPattern(vlan, `priority ${p}`),
              }));

            return {
              type: 'all',
              checks: [dsw1Match, ...rejectDsw2EqualOrLower],
            };
          }),
        },
      ],
    })),
  };
}

export const CCNA_BATCH_5_CROSS_LABS: TroubleshootingLabDefinition[] = [
  // =========================================================================
  // 1. ts-ccna-cross-campus-vlan-hsrp-l2 (Exam / L2)
  //    Topics: ccna-vlans-trunking, ccna-fhrp-redundancy
  //    Base: golden-campus-l2 | Devices: ASW1, DSW1, DSW2
  // =========================================================================
  {
    id: 'ts-ccna-cross-campus-vlan-hsrp-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-vlans-trunking', 'ccna-fhrp-redundancy'],
    isCrossTopic: true,
    difficulty: 'exam',
    estimatedMinutes: 15,
    baseTopologyId: 'golden-campus-l2',
    title: 'Dual Active Gateways and Management Timeouts on Campus Access',
    ticket: {
      scenario:
        'Following a late-night maintenance window in the distribution layer, monitoring alerts report that both DSW1 and DSW2 are claiming the active gateway role for the wired DATA subnet (10.10.10.0/24). At the same time, operators cannot reach ASW1 (10.10.99.10) from the distribution switches or campus edge router, and console logs on the access switch contain recurring trunk-layer warnings.',
      reportedSymptoms: [
        'DSW1 and DSW2 both report active gateway status for 10.10.10.1 with no recognized standby peer.',
        'ICMP probes from R1 and DSW1 to ASW1 (10.10.99.10) fail with 100% packet loss.',
        'ASW1 fails to reach 10.10.99.1 and 10.10.99.2 across its primary uplink.',
        'Recurring STP PVID_Inc alerts appear on Port-channel2 on ASW1.',
      ],
      constraints: [
        'Keep DSW1 as the active HSRP router for VLAN 10 without changing client gateway IPs (10.10.10.1).',
        'Do not change SVI IP addresses on DSW1, DSW2, or ASW1.',
        'Preserve the campus native VLAN 99 standard on DSW1 Port-channel2.',
      ],
      successCriteria: [
        'DSW1 is Active and DSW2 is Standby for HSRP group 10 (virtual IP 10.10.10.1).',
        'Port-channel1 on DSW2 carries all required campus VLANs (10, 20, 30, 99).',
        'Native VLAN on ASW1 Port-channel2 aligns with DSW1 Port-channel2 (VLAN 99).',
        'Management reachability between R1, DSW1, and ASW1 (10.10.99.10) is restored.',
      ],
      primaryDeviceIds: ['DSW1', 'DSW2', 'ASW1'],
    },
    faults: [
      {
        id: 'f-dsw2-po1-vlan10',
        title: 'VLAN 10 Pruned from DSW2 Port-channel1 Trunk',
        deviceIds: ['DSW2'],
        topicId: 'ccna-fhrp-redundancy',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'DSW2',
            section: 'interface Port-channel1',
            match: '^switchport trunk allowed vlan 10,20,30,99$',
            value: 'switchport trunk allowed vlan 20,30,99',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'DSW2',
              section: 'interface Port-channel1',
              pattern: '^switchport trunk allowed vlan (?:except|remove)\\b',
            },
            {
              type: 'any',
              checks: [
                {
                  type: 'line-absent',
                  deviceId: 'DSW2',
                  section: 'interface Port-channel1',
                  pattern: '^switchport trunk allowed vlan\\b',
                },
                {
                  type: 'line-present',
                  deviceId: 'DSW2',
                  section: 'interface Port-channel1',
                  pattern: '^switchport trunk allowed vlan (?:all|1-4094)$',
                },
                {
                  type: 'all',
                  checks: [
                    {
                      type: 'line-present',
                      deviceId: 'DSW2',
                      section: 'interface Port-channel1',
                      pattern: '^switchport trunk allowed vlan (?:.*\\b10\\b|10-20\\b)',
                    },
                    {
                      type: 'line-present',
                      deviceId: 'DSW2',
                      section: 'interface Port-channel1',
                      pattern: '^switchport trunk allowed vlan (?:.*\\b20\\b|10-20\\b)',
                    },
                    {
                      type: 'line-present',
                      deviceId: 'DSW2',
                      section: 'interface Port-channel1',
                      pattern: '^switchport trunk allowed vlan .*\\b30\\b',
                    },
                    {
                      type: 'line-present',
                      deviceId: 'DSW2',
                      section: 'interface Port-channel1',
                      pattern: '^switchport trunk allowed vlan .*\\b99\\b',
                    },
                  ],
                },
              ],
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'DSW2',
            commandPattern: '^show interfaces trunk$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Po1\\s+10,20,30,99$',
                replace: 'Po1         20,30,99',
              },
            ],
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    28682
             Address     0011.2233.1200
             This bridge is the root
  Bridge ID  Priority    28682  (priority 28672 sys-id-ext 10)
             Address     0011.2233.1200

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/3             Desg FWD 4         128.3    P2p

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
          {
            deviceId: 'DSW1',
            commandPattern: '^show standby brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match:
                  '^Vl10\\s+10\\s+110\\s+P\\s+Active\\s+local\\s+10\\.10\\.10\\.3\\s+10\\.10\\.10\\.1$',
                replace:
                  'Vl10        10   110 P Active  local           unknown         10.10.10.1',
              },
            ],
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show standby brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match:
                  '^Vl10\\s+10\\s+100\\s+P\\s+Standby\\s+10\\.10\\.10\\.2\\s+local\\s+10\\.10\\.10\\.1$',
                replace:
                  'Vl10        10   100 P Active  local           unknown         10.10.10.1',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'DSW2',
          message:
            '%HSRP-5-STATECHANGE: Vlan10 Grp 10 state Active -> Standby (neighbor 10.10.10.2)',
        },
        fixCommands: {
          DSW2: [
            'configure terminal',
            'interface Port-channel1',
            'switchport trunk allowed vlan 10,20,30,99',
            'end',
          ],
        },
        rootCause:
          'VLAN 10 was pruned from the allowed VLAN list on DSW2 Port-channel1, blocking HSRP multicast hellos between DSW1 and DSW2 and causing both switches to elect themselves Active for group 10.',
        verificationCommand: 'show standby brief',
        verificationDeviceId: 'DSW2',
        debriefExplanation:
          'HSRP group 10 exchanges hello packets inside VLAN 10 between DSW1 (10.10.10.2, priority 110) and DSW2 (10.10.10.3, priority 100). Removing VLAN 10 from Port-channel1 on DSW2 isolated both SVIs at Layer 2, producing a split-brain Active/Active condition. Restoring VLAN 10 to the trunk allowed list re-establishes HSRP peering so DSW1 remains Active and DSW2 transitions cleanly back to Standby.',
      },
      {
        id: 'f-asw1-po2-native',
        title: 'Native VLAN Inconsistency on ASW1 Port-channel2',
        deviceIds: ['ASW1'],
        topicId: 'ccna-vlans-trunking',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'ASW1',
            section: 'interface Port-channel2',
            match: '^switchport trunk native vlan 99$',
            value: 'switchport trunk native vlan 1',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'ASW1',
          section: 'interface Port-channel2',
          pattern: '^switchport trunk native vlan 99$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show interfaces trunk$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Po2\\s+on\\s+802\\.1q\\s+trunking\\s+99$',
                replace:
                  'Po2         on               802.1q         trunking      1',
              },
            ],
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^ping 10\\.10\\.99\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^ping 10\\.10\\.99\\.2(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.2, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'DSW1',
            commandPattern: '^ping 10\\.10\\.99\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.10\\.99\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.99.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'ASW1',
          message:
            '%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN on Port-channel2 resolved to 99 matching DSW1 Port-channel2',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'interface Port-channel2',
            'switchport trunk native vlan 99',
            'end',
          ],
        },
        rootCause:
          'ASW1 Port-channel2 was set to native VLAN 1 while DSW1 Port-channel2 uses native VLAN 99, causing untagged management VLAN 99 frames from DSW1 to land in VLAN 1 on ASW1.',
        verificationCommand: 'show interfaces trunk',
        verificationDeviceId: 'ASW1',
        debriefExplanation:
          'On 802.1Q trunks, frames belonging to the native VLAN are transmitted untagged. When DSW1 sends untagged VLAN 99 frames over Port-channel2, ASW1 places them into VLAN 1 instead of VLAN 99, breaking management SVI reachability and generating CDP/STP mismatch warnings. Setting ASW1 Port-channel2 back to native VLAN 99 restores alignment with DSW1 and clears the management outage.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-dsw1-hsrp-active',
        description:
          'Keep DSW1 as the active HSRP router for VLAN 10 (priority above 100, preempt enabled, and VIP 10.10.10.1 unchanged).',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'DSW1',
              section: 'interface Vlan10',
              pattern: '^standby 10 ip 10\\.10\\.10\\.1$',
            },
            {
              type: 'line-absent',
              deviceId: 'DSW1',
              section: 'interface Vlan10',
              pattern: '^standby 10 priority (?:10[1-9]|1[1-9]\\d|2\\d\\d)\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'DSW1',
              section: 'interface Vlan10',
              pattern: '^standby 10 preempt$',
            },
            {
              type: 'line-present',
              deviceId: 'DSW2',
              section: 'interface Vlan10',
              pattern: '^standby 10 priority (?:10[1-9]|1[1-9]\\d|2\\d\\d)\\b',
            },
          ],
        },
      },
      {
        id: 'c-keep-gateway-ips',
        description:
          'Do not modify Vlan10 SVI IP addresses on DSW1/DSW2 or DSW2 Vlan10 HSRP VIP.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'DSW1',
              section: 'interface Vlan10',
              pattern: '^ip address 10\\.10\\.10\\.2 255\\.255\\.255\\.0$',
            },
            {
              type: 'line-absent',
              deviceId: 'DSW2',
              section: 'interface Vlan10',
              pattern: '^ip address 10\\.10\\.10\\.3 255\\.255\\.255\\.0$',
            },
            {
              type: 'line-absent',
              deviceId: 'DSW2',
              section: 'interface Vlan10',
              pattern: '^standby 10 ip 10\\.10\\.10\\.1$',
            },
          ],
        },
      },
      {
        id: 'c-dsw1-native-99',
        description: 'Preserve native VLAN 99 on DSW1 Port-channel2.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'DSW1',
          section: 'interface Port-channel2',
          pattern: '^switchport trunk native vlan 99$',
        },
      },
    ],
    progressiveHints: [
      'Inspect Layer 2 trunk parameters on both distribution-to-distribution (DSW2 Port-channel1) and distribution-to-access (ASW1 Port-channel2) uplinks.',
      'Run `show standby brief` and `show interfaces trunk` on DSW1, DSW2, and ASW1 to compare allowed VLAN lists and native VLANs side by side.',
      'Ensure VLAN 10 is included in the allowed list on DSW2 Port-channel1 and restore native VLAN 99 on ASW1 Port-channel2 without altering HSRP priorities or VIPs.',
    ],
  },

  // =========================================================================
  // 2. ts-ccna-cross-branch-nat-acl-l2 (Exam / L2)
  //    Topics: ccna-nat-pat, ccna-ipv4-acls
  //    Base: golden-branch-services | Devices: R1, R2
  // =========================================================================
  {
    id: 'ts-ccna-cross-branch-nat-acl-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-nat-pat', 'ccna-ipv4-acls'],
    isCrossTopic: true,
    difficulty: 'exam',
    estimatedMinutes: 15,
    baseTopologyId: 'golden-branch-services',
    title: 'Remote Server Subnet Unable to Access External HTTPS Services',
    ticket: {
      scenario:
        'Servers on the remote branch subnet (10.1.1.0/26 behind R2) can communicate with branch LAN hosts (10.1.0.0/24) and ping their local gateway, but outbound HTTPS connections and external ICMP checks toward 198.51.100.10 time out. Meanwhile, branch LAN clients (10.1.0.0/24) continue browsing external services normally via R1.',
      reportedSymptoms: [
        'Outbound TCP/443 sessions from 10.1.1.10 to 198.51.100.10 never complete their handshake.',
        'R1 shows active external translation entries for 10.1.0.0/24 hosts but none for 10.1.1.10.',
        'Return TCP sessions and ICMP echo replies forwarded toward the 10.1.1.0/26 server subnet on R2 are dropped and logged.',
      ],
      constraints: [
        'Retain PAT overload on R1 GigabitEthernet0/0 using ACL-NAT.',
        'Keep unauthorized inbound traffic (including Telnet) blocked by ACL-SERVERS on R2.',
        'Do not add an overly permissive `permit ip any any` rule to ACL-SERVERS or remove the ACL binding from GigabitEthernet0/1.',
      ],
      successCriteria: [
        'R1 ACL-NAT permits the 10.1.1.0/26 remote server subnet for PAT overload.',
        'R2 ACL-SERVERS allows return established TCP sessions and ICMP echo-reply packets to 10.1.1.0/26.',
        'Explicit deny-and-log protection remains at the end of ACL-SERVERS.',
      ],
      primaryDeviceIds: ['R1', 'R2'],
    },
    faults: [
      {
        id: 'f-r1-nat-acl-subnet',
        title: 'Remote Server Subnet Omitted from R1 ACL-NAT',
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
          pattern: '^(?:\\d+\\s+)?permit 10\\.1\\.1\\.0 0\\.0\\.0\\.63$',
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
            commandPattern: '^show ip nat translations$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^tcp\\s+203\\.0\\.113\\.1:49152\\s+10\\.1\\.1\\.10:49152',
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
                match: '^Total active translations: 2 ',
                replace:
                  'Total active translations: 1 (0 static, 1 dynamic; 1 extended)',
              },
              {
                match: '^Hits: 1284\\s+Misses: 16$',
                replace: 'Hits: 1260  Misses: 16',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%NAT-6-TRANSLATE: Dynamic PAT overload active for source 10.1.1.10 -> 203.0.113.1',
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
          'R1 standard access list ACL-NAT did not permit 10.1.1.0/26, so packets from the remote server subnet exited GigabitEthernet0/0 without PAT translation to 203.0.113.1.',
        verificationCommand: 'show access-lists',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'R1 performs PAT overload (`ip nat inside source list ACL-NAT interface GigabitEthernet0/0 overload`) only for source addresses matched by ACL-NAT. Because 10.1.1.0 0.0.0.63 was absent, traffic from 10.1.1.10 left with a private RFC1918 source IP and failed to receive return traffic from ISP1. Adding the /26 permit entry (wildcard 0.0.0.63) restores translation.',
      },
      {
        id: 'f-r2-acl-return-traffic',
        title: 'Missing Established TCP and Echo-Reply Permits in R2 ACL-SERVERS',
        deviceIds: ['R2'],
        topicId: 'ccna-ipv4-acls',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'R2',
            section: 'ip access-list extended ACL-SERVERS',
            match: '^permit tcp any 10\\.1\\.1\\.0 0\\.0\\.0\\.63 established$',
          },
          {
            action: 'remove-line',
            deviceId: 'R2',
            section: 'ip access-list extended ACL-SERVERS',
            match: '^permit icmp any 10\\.1\\.1\\.0 0\\.0\\.0\\.63 echo-reply$',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-before',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              firstPattern:
                '^(?:\\d+\\s+)?permit tcp any 10\\.1\\.1\\.0 0\\.0\\.0\\.63 established$',
              secondPattern: '^(?:\\d+\\s+)?deny ip any any log$',
            },
            {
              type: 'line-before',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              firstPattern:
                '^(?:\\d+\\s+)?permit icmp any 10\\.1\\.1\\.0 0\\.0\\.0\\.63 echo-reply$',
              secondPattern: '^(?:\\d+\\s+)?deny ip any any log$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show access-lists$',
            mode: 'patch-lines',
            linePatches: [
              {
                match:
                  '^\\s*90 permit tcp any 10\\.1\\.1\\.0 0\\.0\\.0\\.63 established',
                remove: true,
              },
              {
                match:
                  '^\\s*100 permit icmp any 10\\.1\\.1\\.0 0\\.0\\.0\\.63 echo-reply',
                remove: true,
              },
              {
                match: '^\\s*110 deny ip any any log$',
                replace: '    110 deny ip any any log (29 matches)',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%SEC-6-IPACCESSLOGP: ACL-SERVERS updated; return established TCP and ICMP echo-reply flows permitted to 10.1.1.0/26',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'ip access-list extended ACL-SERVERS',
            'no deny ip any any log',
            'permit tcp any 10.1.1.0 0.0.0.63 established',
            'permit icmp any 10.1.1.0 0.0.0.63 echo-reply',
            'deny ip any any log',
            'end',
          ],
        },
        rootCause:
          'Extended ACL ACL-SERVERS applied outbound on R2 GigabitEthernet0/1 lacked the permit rules for established TCP sessions and ICMP echo replies destined to 10.1.1.0/26, dropping external return packets at the final deny entry.',
        verificationCommand: 'show access-lists',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'Because ACL-SERVERS filters traffic exiting GigabitEthernet0/1 toward the 10.1.1.0/26 server subnet, return traffic from external servers must match an explicit permit entry before `deny ip any any log`. Removing `deny ip any any log`, re-adding `established` (for return TCP ACK/RST traffic) and `echo-reply` (for ping responses), and re-appending `deny ip any any log` restores external return connectivity while keeping Telnet and unsolicited inbound traffic blocked.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-keep-pat-overload',
        description:
          'Retain PAT overload on R1 GigabitEthernet0/0 and NAT interface directions.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern:
                '^ip nat inside source list ACL-NAT interface GigabitEthernet0/0 overload$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip nat outside$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/2',
              pattern: '^ip nat inside$',
            },
          ],
        },
      },
      {
        id: 'c-no-permit-any-any-or-telnet',
        description:
          'Do not add `permit ip any any`, broad `any -> 10.1.1.0/26` permits, permit Telnet, or remove the explicit deny or ACL binding on R2.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?permit ip any any',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?permit ip any 10\\.1\\.1\\.0 0\\.0\\.0\\.63',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?permit tcp any 10\\.1\\.1\\.0 0\\.0\\.0\\.63$',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?permit tcp any .* eq (?:23|telnet)\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?deny ip any any',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip access-group ACL-SERVERS out$',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'line vty 0 4',
              pattern: '^transport input .*telnet',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'Trace both directions of a session from 10.1.1.10 to 198.51.100.10: outbound translation on R1 and inbound-to-server filtering on R2.',
      'Run `show access-lists`, `show ip nat translations`, and `show ip nat statistics` on R1, and `show access-lists` on R2 to spot unmatched subnets and incrementing deny counters.',
      'Add `10.1.1.0 0.0.0.63` to R1 ACL-NAT, then place `established` TCP and `echo-reply` ICMP permits before `deny ip any any log` in R2 ACL-SERVERS.',
    ],
  },

  // =========================================================================
  // 3. ts-ccna-cross-ospf-dhcp-l2 (Exam / L2)
  //    Topics: ccna-routing-table-static, ccna-dhcp-dns-ntp
  //    Base: golden-branch-services | Devices: R1, R2
  // =========================================================================
  {
    id: 'ts-ccna-cross-ospf-dhcp-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: [
      'ccna-routing-table-static',
      'ccna-dhcp-dns-ntp',
    ],
    isCrossTopic: true,
    difficulty: 'exam',
    estimatedMinutes: 16,
    baseTopologyId: 'golden-branch-services',
    title: 'Branch Static Return Routing and DHCP Relay Failure',
    ticket: {
      scenario:
        'Endpoints deployed on the remote server LAN (10.1.1.0/26) fail to obtain IPv4 addresses automatically from the DHCP server pool hosted on R1. Simultaneously, hosts in the branch campus (SW1 and R1) report complete loss of reachability to 10.1.1.10, disrupting centralized DNS and Syslog services.',
      reportedSymptoms: [
        'R1 shows zero active leases inside the REMOTE-LAN pool while BRANCH-LAN continues leasing normally.',
        'ICMP echo requests from R1 and SW1 to 10.1.1.10 time out with 0% success.',
        'Traceroute from R1 toward 10.1.1.10 exits toward the ISP link (203.0.113.2) instead of the branch peer.',
      ],
      constraints: [
        'Do not disable ACL-SERVERS or remove its binding on R2 GigabitEthernet0/1.',
        'Do not configure static DHCP host bindings; clients must receive dynamic leases from REMOTE-LAN.',
        'Do not remove the ISP default route on R1.',
      ],
      successCriteria: [
        'R1 routes 10.1.1.0/26 via next-hop 10.1.12.2 (R2).',
        'R2 GigabitEthernet0/1 relays DHCP broadcasts to a reachable R1 interface (10.1.12.1 or 10.1.0.1).',
        'R1 and SW1 can ping 10.1.1.10 and REMOTE-LAN displays leased client addresses.',
      ],
      primaryDeviceIds: ['R1', 'R2'],
    },
    faults: [
      {
        id: 'f-r1-static-return-route',
        title: 'Static Return Route on R1 Directed Toward ISP1',
        deviceIds: ['R1'],
        topicId: 'ccna-routing-table-static',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            match: '^ip route 10\\.1\\.1\\.0 255\\.255\\.255\\.192 10\\.1\\.12\\.2$',
            value: 'ip route 10.1.1.0 255.255.255.192 203.0.113.2',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              pattern: '^ip route 10\\.1\\.1\\.0 255\\.255\\.255\\.192 (?:GigabitEthernet0/2 )?10\\.1\\.12\\.2$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern:
                '^ip route 10\\.1\\.1\\.0 255\\.255\\.255\\.192 (?:GigabitEthernet0/0 )?203\\.0\\.113\\.2$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^S\\s+10\\.1\\.1\\.0/26 \\[1/0\\] via 10\\.1\\.12\\.2$',
                replace: 'S        10.1.1.0/26 [1/0] via 203.0.113.2',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ntp status$',
            mode: 'replace',
            output: `Clock is unsynchronized, stratum 16, no reference clock`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ntp associations$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\*~10\\.1\\.1\\.10',
                replace: ' ~10.1.1.10       .INIT.          16    128     64     0  0.000   0.000  16000.',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.1\\.1\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'SW1',
            commandPattern: '^ping 10\\.1\\.1\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.1\\.1\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.1.1.10
  1 203.0.113.2 2 msec 2 msec 2 msec
  2 * * *`,
          },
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
          message:
            '%RT-5-UPDATE: Static route 10.1.1.0/26 updated via 10.1.12.2; reachability to 10.1.1.10 restored',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'no ip route 10.1.1.0 255.255.255.192 203.0.113.2',
            'ip route 10.1.1.0 255.255.255.192 10.1.12.2',
            'end',
          ],
        },
        rootCause:
          'R1 had its static return route for 10.1.1.0/26 directed to ISP1 (203.0.113.2) instead of R2 (10.1.12.2), black-holing both server traffic and relayed DHCP offers.',
        verificationCommand: 'show ip route',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'In routed topologies—whether using static routes as deployed here or dynamic routing like single-area OSPFv2—the DHCP server must have a valid return path to the client subnet carried in the relay agent GIADDR field. Pointing 10.1.1.0/26 to 203.0.113.2 sent branch server traffic and DHCP replies to the ISP instead of R2 (10.1.12.2). Correcting the next hop restores bidirectional reachability.',
      },
      {
        id: 'f-r2-dhcp-helper',
        title: 'Invalid DHCP Relay Target on R2 GigabitEthernet0/1',
        deviceIds: ['R2'],
        topicId: 'ccna-dhcp-dns-ntp',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/1',
            match: '^ip helper-address 10\\.1\\.12\\.1$',
            value: 'ip helper-address 10.1.0.254',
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
                  pattern: '^ip helper-address 10\\.1\\.12\\.1$',
                },
                {
                  type: 'line-present',
                  deviceId: 'R2',
                  section: 'interface GigabitEthernet0/1',
                  pattern: '^ip helper-address 10\\.1\\.0\\.1$',
                },
              ],
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip helper-address 10\\.1\\.0\\.254$',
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
          deviceId: 'R2',
          message:
            '%DHCPD-6-RELAY: GigabitEthernet0/1 relay forwarding DHCP requests to 10.1.12.1',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'interface GigabitEthernet0/1',
            'no ip helper-address 10.1.0.254',
            'ip helper-address 10.1.12.1',
            'end',
          ],
        },
        rootCause:
          'R2 GigabitEthernet0/1 forwarded relayed DHCP broadcasts to a nonexistent host (10.1.0.254) instead of R1 (10.1.12.1).',
        verificationCommand: 'show ip dhcp binding',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'DHCP relay converts broadcast DHCPDISCOVER packets arriving on R2 GigabitEthernet0/1 into unicast packets addressed to the configured helper IP. Forwarding to 10.1.0.254 dropped every request before it ever reached the R1 DHCP server process. Removing the dead helper target and setting 10.1.12.1 enables dynamic leasing from pool REMOTE-LAN.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-keep-acls',
        description:
          'Keep ACL-SERVERS bound outbound on R2 GigabitEthernet0/1 without `permit ip any any`.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip access-group ACL-SERVERS out$',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?permit ip any any',
            },
          ],
        },
      },
      {
        id: 'c-no-static-dhcp-bindings',
        description:
          'Do not convert REMOTE-LAN to static host bindings or delete the dynamic pool.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'ip dhcp pool REMOTE-LAN',
              pattern: '^network 10\\.1\\.1\\.0 255\\.255\\.255\\.192$',
            },
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'ip dhcp pool REMOTE-LAN',
              pattern: '^host\\s+',
            },
          ],
        },
      },
      {
        id: 'c-keep-default-route',
        description: 'Retain the primary default route to ISP1 (203.0.113.2) on R1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          pattern: '^ip route 0\\.0\\.0\\.0 0\\.0\\.0\\.0 203\\.0\\.113\\.2$',
        },
      },
    ],
    progressiveHints: [
      'Verify both the forwarding path from R1 to 10.1.1.0/26 and the DHCP relay settings on R2 GigabitEthernet0/1.',
      'Run `show ip route` and `traceroute 10.1.1.10` on R1, check `show ip dhcp binding` / `show ip dhcp pool`, and inspect `show running-config` for GigabitEthernet0/1 on R2.',
      'Repoint R1 static route 10.1.1.0/26 to 10.1.12.2 and update the helper address on R2 GigabitEthernet0/1 to 10.1.12.1 (removing 10.1.0.254).',
    ],
  },

  // =========================================================================
  // 4. ts-ccna-cross-campus-full-l3 (Advanced / L3 — 3 Cascading + Red Herring)
  //    Topics: ccna-cdp-lldp-etherchannel, ccna-rstp-spanning-tree, ccna-layer2-wireless-security
  //    Base: golden-campus-l2 | Devices: DSW1, DSW2, ASW1
  // =========================================================================
  {
    id: 'ts-ccna-cross-campus-full-l3',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: [
      'ccna-cdp-lldp-etherchannel',
      'ccna-rstp-spanning-tree',
      'ccna-layer2-wireless-security',
    ],
    isCrossTopic: true,
    difficulty: 'advanced',
    estimatedMinutes: 22,
    baseTopologyId: 'golden-campus-l2',
    title:
      'Degraded Access Uplink Capacity, Suboptimal Forwarding Path, and Endpoint Address Timeouts',
    ticket: {
      scenario:
        'Following an unscheduled switch reload and rack cabling work in Building A, the helpdesk reports three compounding campus issues centered on ASW1: peak uplink bandwidth between ASW1 and DSW1 dropped in half, VLAN 10 traffic from ASW1 traverses the secondary distribution link toward DSW2 instead of DSW1, and clients relying on Port-channel2 for dynamic IPv4 assignment fail to receive leases. Technicians also noted that FastEthernet0/24 link is down.',
      reportedSymptoms: [
        'DSW1 and ASW1 report only a single active physical member inside Port-channel2.',
        'ASW1 forwards VLAN 10 frames via GigabitEthernet0/3 toward DSW2 while Port-channel2 remains in blocking role.',
        'DHCP server offers arriving on Port-channel2 are dropped by access-layer filtering.',
        'FastEthernet0/24 link is down on ASW1.',
      ],
      constraints: [
        'Do not disable DHCP snooping or Dynamic ARP Inspection on VLANs 10, 20, and 30.',
        'Do not remove Port-Security from ASW1 FastEthernet0/1.',
        'Keep LACP standards-based negotiation on Port-channel2 (do not switch to static `mode on` or PAgP `desirable`/`auto`).',
        'Do not remove DAI trust settings from ASW1 uplinks.',
      ],
      successCriteria: [
        'Both GigabitEthernet0/1 and GigabitEthernet0/2 on ASW1 are bundled in LACP Port-channel2.',
        'DSW1 is restored as the Rapid-PVST+ root bridge for VLANs 10, 20, and 99 (DSW2 secondary).',
        'ASW1 Port-channel2 is configured as a trusted DHCP snooping uplink while all security controls remain enabled.',
      ],
      primaryDeviceIds: ['DSW1', 'DSW2', 'ASW1'],
    },
    faults: [
      {
        id: 'f-po2-member',
        title: 'ASW1 GigabitEthernet0/2 Removed from LACP Port-channel2',
        deviceIds: ['ASW1'],
        topicId: 'ccna-cdp-lldp-etherchannel',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'ASW1',
            section: 'interface GigabitEthernet0/2',
            match: '^channel-group 2 mode active$',
            value: 'switchport access vlan 10',
          },
          {
            action: 'add-line',
            deviceId: 'ASW1',
            section: 'interface GigabitEthernet0/2',
            afterMatch: '^switchport access vlan 10$',
            value: 'switchport mode access',
          },
          {
            action: 'add-block',
            deviceId: 'ASW1',
            lines: [
              'interface FastEthernet0/24',
              ' description Printer Port',
              ' switchport access vlan 10',
              ' switchport mode access',
              ' shutdown',
            ],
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
                  deviceId: 'ASW1',
                  section: 'interface GigabitEthernet0/2',
                  pattern: '^channel-group 2 mode active$',
                },
                {
                  type: 'line-present',
                  deviceId: 'ASW1',
                  section: 'interface GigabitEthernet0/2',
                  pattern: '^channel-group 2 mode passive$',
                },
              ],
            },
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/2',
              pattern: '^switchport mode trunk$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/2',
              pattern: '^switchport access vlan 10$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/2',
              pattern: '^switchport mode access$',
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
                match: '^2\\s+Po2\\(SU\\)\\s+LACP\\s+Gi1/0/3\\(P\\)\\s+Gi1/0/4\\(P\\)$',
                replace:
                  '2      Po2(SU)         LACP      Gi1/0/3(P)  Gi1/0/4(I)',
              },
            ],
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show etherchannel summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^2\\s+Po2\\(SU\\)\\s+LACP\\s+Gi0/1\\(P\\)\\s+Gi0/2\\(P\\)$',
                replace: '2      Po2(SU)         LACP      Gi0/1(P)',
              },
            ],
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show vlan brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^10\\s+DATA\\s+active\\s+Fa0/1$',
                replace: '10   DATA                             active    Fa0/1, Gi0/2',
              },
            ],
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show ip interface brief$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^FastEthernet0/2\\s+',
                replace:
                  'FastEthernet0/2        unassigned      YES unset  up                    up\nFastEthernet0/24       unassigned      YES unset  administratively down down',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'ASW1',
          message:
            '%EC-5-BUNDLE: Interface GigabitEthernet0/2 joined port-channel Port-channel2',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'interface GigabitEthernet0/2',
            'no switchport access vlan 10',
            'switchport mode trunk',
            'channel-group 2 mode active',
            'end',
          ],
        },
        rootCause:
          'ASW1 GigabitEthernet0/2 was set as a standalone access port in VLAN 10 instead of a member of LACP Port-channel2, leaving DSW1 GigabitEthernet1/0/4 unbundled (`I`) and halving Po2 capacity.',
        verificationCommand: 'show etherchannel summary',
        verificationDeviceId: 'ASW1',
        debriefExplanation:
          'An EtherChannel requires every member link on both switches to negotiate compatibly and share trunking attributes. Because ASW1 GigabitEthernet0/2 left Port-channel2 and reverted to access mode, DSW1 Gi1/0/4 ceased receiving LACP PDUs and entered stand-alone (`I`) state. Meanwhile, the unused shutdown FastEthernet0/24 interface is a harmless red herring staged for future use.',
      },
      {
        id: 'f-stp-root',
        title: 'Inverted Rapid-PVST+ Root Bridge Priority for VLANs 10, 20, and 99',
        deviceIds: ['DSW1', 'DSW2'],
        topicId: 'ccna-rstp-spanning-tree',
        dependsOnFaultIds: ['f-po2-member'],
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'DSW1',
            match: '^spanning-tree vlan 10,20,99 root primary$',
            value: 'spanning-tree vlan 10,20,99 root secondary',
          },
          {
            action: 'replace-line',
            deviceId: 'DSW2',
            match: '^spanning-tree vlan 10,20,99 root secondary$',
            value: 'spanning-tree vlan 10,20,99 root primary',
          },
        ],
        resolutionChecks: buildStpRootCheck([10, 20, 99]),
        activeOutputOverrides: [
          {
            deviceId: 'DSW1',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.1200
             Cost        3
             Port        65 (Port-channel1)
  Bridge ID  Priority    28682  (priority 28672 sys-id-ext 10)
             Address     0011.2233.1100

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Po1                 Root FWD 3         128.65   P2p
Po2                 Desg FWD 4         128.66   P2p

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
Po2                 Desg FWD 4         128.66   P2p`,
          },
          {
            deviceId: 'DSW2',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.1200
             This bridge is the root
  Bridge ID  Priority    24586  (priority 24576 sys-id-ext 10)
             Address     0011.2233.1200

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/3             Desg FWD 4         128.3    P2p
Po1                 Desg FWD 3         128.65   P2p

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
          {
            deviceId: 'ASW1',
            commandPattern: '^show interfaces trunk$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Gi0/3\\s+30$',
                replace: 'Gi0/3       10,20,30,99',
              },
              {
                match: '^Po2\\s+10,20,99$',
                replace: 'Po2         none',
              },
            ],
          },
          {
            deviceId: 'ASW1',
            commandPattern: '^show spanning-tree$',
            mode: 'replace',
            output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.1200
             Cost        4
             Port        27 (GigabitEthernet0/3)
  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     0011.2233.2000

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Fa0/1               Desg FWD 19        128.1    P2p Edge
Gi0/3               Root FWD 4         128.27   P2p
Po2                 Altn BLK 4         128.66   P2p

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
Po2                 Altn BLK 4         128.66   P2p`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'DSW1',
          message:
            '%SPANTREE-5-ROOTCHANGE: Root changed for vlan 10,20,99: new root port is None (local bridge 0011.2233.1100)',
        },
        fixCommands: {
          DSW1: [
            'configure terminal',
            'no spanning-tree vlan 10,20,99 root secondary',
            'spanning-tree vlan 10,20,99 root primary',
            'end',
          ],
          DSW2: [
            'configure terminal',
            'no spanning-tree vlan 10,20,99 root primary',
            'spanning-tree vlan 10,20,99 root secondary',
            'end',
          ],
        },
        rootCause:
          'Rapid-PVST+ root bridge priorities for VLANs 10, 20, and 99 were inverted, making DSW2 root primary and forcing ASW1 to forward VLAN 10 traffic over the single 1G GigabitEthernet0/3 uplink instead of Port-channel2.',
        verificationCommand: 'show spanning-tree',
        verificationDeviceId: 'ASW1',
        debriefExplanation:
          'Rapid-PVST+ elects the root bridge per VLAN. With DSW2 set to `root primary` (priority 24576) and DSW1 set to `root secondary` (priority 28672) for VLANs 10, 20, and 99, ASW1 elected Gi0/3 as its Root port and blocked Port-channel2—decoupling Layer 2 forwarding from the active HSRP gateway on DSW1. Restoring DSW1 as root primary aligns STP and HSRP on the bundled uplink once Po2 members are restored.',
      },
      {
        id: 'f-snooping-trust',
        title: 'Untrusted DHCP Snooping Uplink on ASW1 Port-channel2',
        deviceIds: ['ASW1'],
        topicId: 'ccna-layer2-wireless-security',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'ASW1',
            section: 'interface Port-channel2',
            match: '^ip dhcp snooping trust$',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface Port-channel2',
              pattern: '^ip dhcp snooping trust$',
            },
            {
              type: 'line-present',
              deviceId: 'ASW1',
              pattern: '^ip dhcp snooping vlan 10,20,30$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show ip dhcp snooping$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Port-channel2\\s+yes\\s+yes\\s+unlimited$',
                replace:
                  'Port-channel2              no         no              unlimited',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'ASW1',
          message:
            '%DHCP_SNOOPING-6-TRUST: Port-channel2 transitioned to trusted interface for VLANs 10,20,30',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'interface Port-channel2',
            'ip dhcp snooping trust',
            'end',
          ],
        },
        rootCause:
          'DHCP snooping trust was absent on ASW1 Port-channel2, causing the switch to silently drop legitimate DHCP server replies (DHCPOFFER/DHCPACK) arriving over the primary distribution uplink.',
        verificationCommand: 'show ip dhcp snooping',
        verificationDeviceId: 'ASW1',
        debriefExplanation:
          'While STP was inverted onto GigabitEthernet0/3 (which remained trusted), the untrusted state of Port-channel2 was partially masked for VLAN 10. As soon as DSW1 reclaimed root bridge status and VLAN 10 moved back onto Port-channel2, DHCP snooping dropped every server response arriving on Po2. Marking Port-channel2 trusted resolves the DHCP outage while keeping rogue-server protection intact on access ports.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-keep-dhcp-snooping',
        description:
          'Do not disable global DHCP snooping or remove VLANs 10,20,30 from snooping.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              pattern: '^ip dhcp snooping$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              pattern: '^ip dhcp snooping vlan 10,20,30$',
            },
          ],
        },
      },
      {
        id: 'c-keep-dai-and-trust',
        description:
          'Do not disable Dynamic ARP Inspection or remove DAI trust on ASW1 uplinks.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              pattern: '^ip arp inspection vlan 10,20,30$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface Port-channel2',
              pattern: '^ip arp inspection trust$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/3',
              pattern: '^ip arp inspection trust$',
            },
          ],
        },
      },
      {
        id: 'c-keep-port-security',
        description:
          'Do not disable or remove Port-Security on ASW1 FastEthernet0/1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'ASW1',
          section: 'interface FastEthernet0/1',
          pattern: '^switchport port-security$',
        },
      },
      {
        id: 'c-keep-lacp',
        description:
          'Keep LACP standards-based negotiation on Port-channel2 (no static `mode on` or PAgP `desirable`/`auto`).',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^channel-group 2 mode (?:on|desirable|auto)\\b',
            },
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface GigabitEthernet0/2',
              pattern: '^channel-group 2 mode (?:on|desirable|auto)\\b',
            },
            {
              type: 'line-present',
              deviceId: 'DSW1',
              section: 'interface GigabitEthernet1/0/3',
              pattern: '^channel-group 2 mode (?:on|desirable|auto)\\b',
            },
            {
              type: 'line-present',
              deviceId: 'DSW1',
              section: 'interface GigabitEthernet1/0/4',
              pattern: '^channel-group 2 mode (?:on|desirable|auto)\\b',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'Examine the Port-channel2 bundle state, per-VLAN STP root roles, and DHCP snooping trust table across DSW1, DSW2, and ASW1.',
      'Run `show etherchannel summary`, `show spanning-tree`, and `show ip dhcp snooping` on ASW1 (and compare `show spanning-tree` / `show etherchannel summary` on DSW1 and DSW2).',
      'Return ASW1 GigabitEthernet0/2 to trunked LACP group 2, set DSW1 as root primary (DSW2 secondary) for VLANs 10,20,99, and restore `ip dhcp snooping trust` on ASW1 Port-channel2.',
    ],
  },

  // =========================================================================
  // 5. ts-ccna-cross-branch-edge-l3 (Advanced / L3 — 3 Cascading + Red Herring)
  //    Topics: ccna-ipv4-subnetting-vlsm, ccna-nat-pat, ccna-ipv4-acls, ccna-dhcp-dns-ntp
  //    Base: golden-branch-services | Devices: R1, R2, SW1
  // =========================================================================
  {
    id: 'ts-ccna-cross-branch-edge-l3',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: [
      'ccna-ipv4-subnetting-vlsm',
      'ccna-nat-pat',
      'ccna-ipv4-acls',
      'ccna-dhcp-dns-ntp',
    ],
    isCrossTopic: true,
    difficulty: 'advanced',
    estimatedMinutes: 22,
    baseTopologyId: 'golden-branch-services',
    title:
      'Complete Remote Site Outage: Branch Reachability, Internet Access, and Service Timeouts',
    ticket: {
      scenario:
        'During rollout of the remote branch site (R2 and server subnet 10.1.1.0/26), operations reports a complete service outage. Neither R1 nor SW1 can reach 10.1.1.10, R2 cannot reach the hub router or upstream public test server (198.51.100.10), external sessions from 10.1.1.10 fail to translate on R1, and UDP-based services (DHCP responses, DNS, NTP, and Syslog) heading into 10.1.1.0/26 fail. Reviewers also spotted an NTP poll interval adjustment message in R1 logs.',
      reportedSymptoms: [
        'R2 fails to ping 10.1.12.1, 10.1.0.1, or 198.51.100.10 and has lost its active default route.',
        'R1 and SW1 cannot reach 10.1.1.10 (0% ping success).',
        'Outbound sessions initiated by 10.1.1.10 toward 198.51.100.10 show no dynamic translation entry on R1.',
        'UDP-based services (DHCP responses, DNS, NTP, and Syslog) destined to 10.1.1.0/26 fail, and R1 cannot synchronize NTP with 10.1.1.10.',
        'R1 logs contain a periodic NTP poll interval message for peer 10.1.1.10.',
      ],
      constraints: [
        'Do not add `permit ip any any` to ACL-SERVERS or detach the ACL from R2 GigabitEthernet0/1.',
        'Do not remove NAT overload or the existing inside/outside interface markings on R1 GigabitEthernet0/0 and GigabitEthernet0/1.',
        'Keep explicit deny-and-log protection at the bottom of ACL-SERVERS.',
      ],
      successCriteria: [
        'R2 GigabitEthernet0/0 uses the matching /30 subnet mask (255.255.255.252) to restore transit connectivity with R1.',
        'R1 GigabitEthernet0/2 participates as a NAT inside interface for remote branch overload.',
        'The broad UDP deny entry in R2 ACL-SERVERS is removed while leaving all legitimate permit rules and final deny intact.',
      ],
      primaryDeviceIds: ['R1', 'R2', 'SW1'],
    },
    faults: [
      {
        id: 'f-r2-transit-mask',
        title: 'Transit /31 Subnet Mask on R2 GigabitEthernet0/0',
        deviceIds: ['R2'],
        topicId: 'ccna-ipv4-subnetting-vlsm',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/0',
            match: '^ip address 10\\.1\\.12\\.2 255\\.255\\.255\\.252$',
            value: 'ip address 10.1.12.2 255.255.255.254',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R2',
          section: 'interface GigabitEthernet0/0',
          pattern: '^ip address 10\\.1\\.12\\.2 255\\.255\\.255\\.252$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show ip route$',
            mode: 'replace',
            output: `Gateway of last resort is not set

C     10.1.1.0/26 is directly connected, GigabitEthernet0/1
L     10.1.1.1/32 is directly connected, GigabitEthernet0/1
C     10.1.12.2/31 is directly connected, GigabitEthernet0/0
L     10.1.12.2/32 is directly connected, GigabitEthernet0/0
C     10.1.255.2/32 is directly connected, Loopback0`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^ping 10\\.1\\.12\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.12.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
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
  1  *  *  *`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.1\\.1\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'SW1',
            commandPattern: '^ping 10\\.1\\.1\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ntp status$',
            mode: 'replace',
            output: `Clock is unsynchronized, stratum 16, no reference clock`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ntp associations$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\*~10\\.1\\.1\\.10',
                replace: ' ~10.1.1.10       .INIT.          16    128     64     0  0.000   0.000  16000.',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show logging$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*Logging to 10\\.1\\.1\\.10',
                append: [
                  '    Log Buffer: %NTP-6-POLL: Poll interval adjusted to 1024s for peer 10.1.1.10',
                ],
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%RT-5-ROUTE: Static default route 0.0.0.0/0 via 10.1.12.1 installed in RIB',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'interface GigabitEthernet0/0',
            'ip address 10.1.12.2 255.255.255.252',
            'end',
          ],
        },
        rootCause:
          'R2 GigabitEthernet0/0 was assigned a /31 mask (255.255.255.254), placing it in 10.1.12.2–10.1.12.3 and excluding R1 (10.1.12.1), which invalidated the default route next hop and severed R1–R2 reachability.',
        verificationCommand: 'show ip route',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'A /31 mask on 10.1.12.2 defines the two-address range 10.1.12.2–10.1.12.3, so R2 cannot treat 10.1.12.1 as directly connected and drops its static default route (`0.0.0.0/0 via 10.1.12.1`) from the routing table. This upstream outage masks downstream NAT and ACL issues. Note that the NTP poll interval notice in R1 logs is a benign informational message (red herring).',
      },
      {
        id: 'f-r1-nat-inside',
        title: 'Missing NAT Inside Marking on R1 GigabitEthernet0/2',
        deviceIds: ['R1'],
        topicId: 'ccna-nat-pat',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'R1',
            section: 'interface GigabitEthernet0/2',
            match: '^ip nat inside$',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R1',
          section: 'interface GigabitEthernet0/2',
          pattern: '^ip nat inside$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show ip nat statistics$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Total active translations: 2 ',
                replace:
                  'Total active translations: 1 (0 static, 1 dynamic; 1 extended)',
              },
              {
                match: '^\\s*GigabitEthernet0/1 , GigabitEthernet0/2$',
                replace: '  GigabitEthernet0/1',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip nat translations$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^tcp\\s+203\\.0\\.113\\.1:49152\\s+10\\.1\\.1\\.10:49152',
                remove: true,
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%NAT-6-ENABLE: GigabitEthernet0/2 enabled as NAT inside interface',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'interface GigabitEthernet0/2',
            'ip nat inside',
            'end',
          ],
        },
        rootCause:
          'R1 GigabitEthernet0/2 (facing R2 and 10.1.1.0/26) was not designated as a NAT inside interface, preventing PAT overload for traffic arriving from the remote branch.',
        verificationCommand: 'show ip nat statistics',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'Even after R1–R2 IP reachability is fixed and ACL-NAT permits 10.1.1.0/26, Cisco IOS translates packets only when they enter an interface marked `ip nat inside` and exit one marked `ip nat outside`. Adding `ip nat inside` to R1 GigabitEthernet0/2 restores PAT translation for the remote site.',
      },
      {
        id: 'f-r2-acl-udp-deny',
        title: 'Overly Broad UDP Deny Entry in R2 ACL-SERVERS',
        deviceIds: ['R2'],
        topicId: 'ccna-ipv4-acls',
        configPatches: [
          {
            action: 'replace-block',
            deviceId: 'R2',
            match: '^ip access-list extended ACL-SERVERS$',
            lines: [
              'ip access-list extended ACL-SERVERS',
              ' deny udp any 10.1.1.0 0.0.0.63',
              ' permit udp any eq bootps 10.1.1.0 0.0.0.63 eq bootpc',
              ' permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq domain',
              ' permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq ntp',
              ' permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq syslog',
              ' permit tcp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 eq 22',
              ' permit icmp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63',
              ' permit ip 10.1.12.0 0.0.0.3 10.1.1.0 0.0.0.63',
              ' permit ip 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63',
              ' permit tcp any 10.1.1.0 0.0.0.63 established',
              ' permit icmp any 10.1.1.0 0.0.0.63 echo-reply',
              ' deny ip any any log',
            ],
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?deny udp any 10\\.1\\.1\\.0 0\\.0\\.0\\.63$',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern:
                '^(?:\\d+\\s+)?permit udp any eq bootps 10\\.1\\.1\\.0 0\\.0\\.0\\.63 eq bootpc$',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern:
                '^(?:\\d+\\s+)?permit udp 10\\.1\\.0\\.0 0\\.0\\.0\\.255 host 10\\.1\\.1\\.10 eq domain$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show access-lists$',
            mode: 'replace',
            output: `Extended IP access list ACL-SERVERS
    10 deny udp any 10.1.1.0 0.0.0.63 (367 matches)
    20 permit udp any eq bootps 10.1.1.0 0.0.0.63 eq bootpc (0 matches)
    30 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq domain (0 matches)
    40 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq ntp (0 matches)
    50 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq syslog (0 matches)
    60 permit tcp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 eq 22 (12 matches)
    70 permit icmp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 (20 matches)
    80 permit ip 10.1.12.0 0.0.0.3 10.1.1.0 0.0.0.63 (35 matches)
    90 permit ip 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63
    100 permit tcp any 10.1.1.0 0.0.0.63 established (24 matches)
    110 permit icmp any 10.1.1.0 0.0.0.63 echo-reply (5 matches)
    120 deny ip any any log`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ntp status$',
            mode: 'replace',
            output: `Clock is unsynchronized, stratum 16, no reference clock`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ntp associations$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\*~10\\.1\\.1\\.10',
                replace: ' ~10.1.1.10       .INIT.          16    128     64     0  0.000   0.000  16000.',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%SEC-6-IPACCESSLOGP: Removed broad UDP deny from ACL-SERVERS; DHCP/DNS/NTP/Syslog flows resumed',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'ip access-list extended ACL-SERVERS',
            'no 10',
            'end',
          ],
        },
        rootCause:
          'An overly broad rule (`deny udp any 10.1.1.0 0.0.0.63`) was placed ahead of the permit entries inside ACL-SERVERS, blocking DHCP replies, DNS, NTP, and Syslog traffic.',
        verificationCommand: 'show access-lists',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'Extended ACLs evaluate entries top-down on first match. Placing `deny udp any 10.1.1.0 0.0.0.63` before the service-specific UDP permits shadowed all four entries (bootps/bootpc, domain, ntp, syslog). Removing that rule restores UDP services while preserving least-privilege filtering.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-no-permit-ip-any-any',
        description:
          'Do not add `permit ip any any` to ACL-SERVERS or detach it from R2 GigabitEthernet0/1.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?permit ip any any',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip access-group ACL-SERVERS out$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?deny ip any any',
            },
          ],
        },
      },
      {
        id: 'c-preserve-nat',
        description:
          'Do not remove PAT overload or existing NAT direction markings on R1 Gi0/0 and Gi0/1.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern:
                '^ip nat inside source list ACL-NAT interface GigabitEthernet0/0 overload$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/0',
              pattern: '^ip nat outside$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip nat inside$',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'Start from Layer 3 reachability between R1 and R2 before troubleshooting NAT or ACLs; disregard the informational NTP poll interval message on R1.',
      'Check `show ip route` and `show running-config` on R2 GigabitEthernet0/0, `show ip nat statistics` on R1, and `show access-lists` on R2.',
      'Set R2 GigabitEthernet0/0 to `255.255.255.252`, add `ip nat inside` on R1 GigabitEthernet0/2, and remove `deny udp any 10.1.1.0 0.0.0.63` from R2 ACL-SERVERS.',
    ],
  },

  // =========================================================================
  // 6. ts-ccna-cross-mgmt-auto-l3 (Advanced / L3 — 3 Cascading + Red Herring)
  //    Topics: ccna-ipv6-addressing, ccna-snmp-syslog-qos-mgmt,
  //            ccna-rest-apis-json-automation, ccna-sdn-controller-architectures
  //    Base: golden-assurance-auto | Devices: R1, R2, SW1
  // =========================================================================
  {
    id: 'ts-ccna-cross-mgmt-auto-l3',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: [
      'ccna-ipv6-addressing',
      'ccna-snmp-syslog-qos-mgmt',
      'ccna-rest-apis-json-automation',
      'ccna-sdn-controller-architectures',
    ],
    isCrossTopic: true,
    difficulty: 'advanced',
    estimatedMinutes: 22,
    baseTopologyId: 'golden-assurance-auto',
    title:
      'Assurance Blind Spots Across Switch Management, Automation APIs, and Branch IPv6',
    ticket: {
      scenario:
        'The Catalyst Center assurance controller (NMS1, 10.99.0.10) reports simultaneous visibility and automation failures across the environment. Campus management switch SW1 cannot reach off-subnet destinations such as the branch LAN (10.99.20.1), automated HTTPS configuration pipelines to R1 time out, and IPv6 clients behind R2 no longer report active address leases on NMS1. During initial inspection, an engineer also noted a legacy read-only SNMP community entry on R1.',
      reportedSymptoms: [
        'SW1 fails ping attempts to off-subnet destinations such as 10.99.20.1, while local pings to 10.99.0.10 succeed.',
        'Automated HTTPS configuration pipelines targeting R1 fail to connect.',
        'NMS1 displays no active IPv6 DHCP bindings for the branch client prefix (2001:db8:99:20::/64).',
        'R1 configuration contains a legacy read-only SNMP community entry alongside SNMPv3 settings.',
      ],
      constraints: [
        'Keep plain HTTP access turned off (`no ip http server`) on R1, R2, and SW1.',
        'Maintain SNMPv3 authPriv security (`GRP-ADMIN` / `SNMP-ADMIN` with SHA and AES-128) on all network devices.',
        'Do not disable `ip http secure-server` or `netconf-yang` on R1.',
      ],
      successCriteria: [
        'SW1 points its default gateway to R1 (10.99.0.1), restoring off-subnet management reachability.',
        'RESTCONF is active on R1 over HTTPS (port 443) without enabling plaintext HTTP.',
        'R1 forwards traffic for 2001:db8:99:20::/64 via 2001:db8:99:12::2, restoring branch IPv6 monitoring and DHCPv6 leasing.',
      ],
      primaryDeviceIds: ['R1', 'R2', 'SW1'],
    },
    faults: [
      {
        id: 'f-sw1-gw',
        title: 'Unreachable Default Gateway on SW1',
        deviceIds: ['SW1'],
        topicId: 'ccna-snmp-syslog-qos-mgmt',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'SW1',
            match: '^ip default-gateway 10\\.99\\.0\\.1$',
            value: 'ip default-gateway 10.99.0.254',
          },
          {
            action: 'add-line',
            deviceId: 'R1',
            afterMatch: '^snmp-server host 10\\.99\\.0\\.10 version 3 priv SNMP-ADMIN$',
            value: 'snmp-server community OLD_RO_LEGACY RO',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'SW1',
              pattern: '^ip default-gateway 10\\.99\\.0\\.1\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'SW1',
              pattern: '^ip default-gateway 10\\.99\\.0\\.254$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'SW1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Default gateway is 10\\.99\\.0\\.1$',
                replace: 'Default gateway is 10.99.0.254',
              },
            ],
          },
          {
            deviceId: 'SW1',
            commandPattern: '^ping 10\\.99\\.20\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.99.20.1, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'SW1',
          message:
            '%SYS-5-CONFIG_I: Default gateway updated to 10.99.0.1; off-subnet reachability restored',
        },
        fixCommands: {
          SW1: [
            'configure terminal',
            'no ip default-gateway 10.99.0.254',
            'ip default-gateway 10.99.0.1',
            'end',
          ],
        },
        rootCause:
          'SW1 pointed its `ip default-gateway` to 10.99.0.254 instead of R1 (10.99.0.1), isolating the switch from routed management destinations outside VLAN 99.',
        verificationCommand: 'ping 10.99.20.1',
        verificationDeviceId: 'SW1',
        debriefExplanation:
          'Layer 2 management planes use `ip default-gateway` to reach off-subnet destinations such as routed branch hosts (10.99.20.1). Although NMS1 (10.99.0.10) resides on the same VLAN 99 subnet, any cross-subnet traffic failed while SW1 targeted 10.99.0.254. Note that the inactive legacy SNMP community string `OLD_RO_LEGACY` on R1 is a harmless red herring unrelated to SNMPv3 or telemetry failures.',
      },
      {
        id: 'f-r1-restconf',
        title: 'RESTCONF Disabled on R1',
        deviceIds: ['R1'],
        topicId: 'ccna-rest-apis-json-automation',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            match: '^restconf$',
            value: 'no restconf',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              pattern: '^restconf$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern: '^no restconf$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show restconf$',
            mode: 'replace',
            output: `RESTCONF server is disabled
Status: Stopped`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%DMI-5-SYNC_NEEDED: RESTCONF daemon started on HTTPS port 443',
        },
        fixCommands: {
          R1: ['configure terminal', 'restconf', 'end'],
        },
        rootCause:
          'The `restconf` feature was disabled on R1 (`no restconf`), stopping the HTTPS JSON/XML automation API consumed by Catalyst Center / NMS1.',
        verificationCommand: 'show restconf',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'SDN controllers and automation pipelines use RESTCONF over HTTPS (`ip http secure-server`, port 443) for programmatic JSON-encoded configuration and operational queries. Enabling `restconf` starts the HTTPS API daemon without requiring insecure plaintext HTTP (`no ip http server`).',
      },
      {
        id: 'f-r1-ipv6-route',
        title: 'Missing IPv6 Static Route to Branch Prefix on R1',
        deviceIds: ['R1'],
        topicId: 'ccna-ipv6-addressing',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'R1',
            match: '^ipv6 route 2001:db8:99:20::/64 2001:db8:99:12::2$',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'R1',
          pattern:
            '^ipv6 route 2001:db8:99:20::/64 (?:(?:(?:GigabitEthernet|Gi)0/1 )?2001:db8:99:12::2|(?:GigabitEthernet|Gi)0/1 FE80::2)$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'NMS1',
            commandPattern: '^show ipv6 dhcp binding$',
            mode: 'replace',
            output: '% No active IPv6 DHCP bindings',
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ipv6 route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: ' - 6 entries$',
                replace: 'IPv6 Routing Table - default - 5 entries',
              },
              {
                match: '^S\\s+2001:DB8:99:20::/64',
                remove: true,
              },
              {
                match: '^\\s+via 2001:DB8:99:12::2$',
                remove: true,
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%IPV6_STATIC-5-INSTALL: Installed route 2001:DB8:99:20::/64 via 2001:DB8:99:12::2',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'ipv6 route 2001:db8:99:20::/64 2001:db8:99:12::2',
            'end',
          ],
        },
        rootCause:
          'R1 lacked a static IPv6 route for the branch client prefix 2001:db8:99:20::/64 via R2 (2001:db8:99:12::2), preventing return traffic and relayed DHCPv6 replies from NMS1.',
        verificationCommand: 'show ipv6 dhcp binding',
        verificationDeviceId: 'NMS1',
        debriefExplanation:
          'Although OSPFv2 carries IPv4 routes between R1 and R2, IPv6 reachability to the branch client subnet relies on the static route `ipv6 route 2001:db8:99:20::/64 2001:db8:99:12::2`. Without it, relayed DHCPv6 requests from R2 reach NMS1, but replies and IPv6 assurance probes are dropped at R1. Installing the route restores branch IPv6 monitoring and lease assignments.',
      },
    ],
    constraintChecks: [
      {
        id: 'c-no-plaintext-http',
        description:
          'Keep plaintext HTTP disabled (`no ip http server`) on R1, R2, and SW1.',
        violationCheck: {
          type: 'any',
          checks: [
            { type: 'line-present', deviceId: 'R1', pattern: '^ip http server$' },
            { type: 'line-present', deviceId: 'R2', pattern: '^ip http server$' },
            { type: 'line-present', deviceId: 'SW1', pattern: '^ip http server$' },
          ],
        },
      },
      {
        id: 'c-keep-https-and-netconf',
        description:
          'Keep `ip http secure-server` and `netconf-yang` enabled on R1.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern: '^ip http secure-server$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern: '^netconf-yang$',
            },
          ],
        },
      },
      {
        id: 'c-keep-snmpv3-authpriv',
        description:
          'Maintain SNMPv3 authPriv (`GRP-ADMIN v3 priv` and `SNMP-ADMIN` SHA/AES-128) across R1, R2, and SW1.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern: '^snmp-server group GRP-ADMIN v3 priv',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern:
                '^snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth sha \\S+ priv aes 128',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              pattern: '^snmp-server group GRP-ADMIN v3 priv',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              pattern:
                '^snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth sha \\S+ priv aes 128',
            },
            {
              type: 'line-absent',
              deviceId: 'SW1',
              pattern: '^snmp-server group GRP-ADMIN v3 priv',
            },
            {
              type: 'line-absent',
              deviceId: 'SW1',
              pattern:
                '^snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth sha \\S+ priv aes 128',
            },
          ],
        },
      },
    ],
    progressiveHints: [
      'Check three separate planes: SW1 off-subnet gateway forwarding, R1 programmable HTTPS API daemon status, and R1 IPv6 routing toward R2. Treat the legacy read-only community string as a distraction.',
      'Run `show ip route` / `ping 10.99.20.1` on SW1, `show restconf` and `show running-config` on R1, and `show ipv6 dhcp binding` on NMS1.',
      'Correct SW1 `ip default-gateway` to 10.99.0.1, enable `restconf` on R1 (leaving HTTP disabled), and add `ipv6 route 2001:db8:99:20::/64 2001:db8:99:12::2` on R1.',
    ],
  },
];
