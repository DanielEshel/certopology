import type { TroubleshootingLabDefinition } from '../../../types/troubleshooting-lab';

export const CCNA_BATCH_4_LABS: TroubleshootingLabDefinition[] = [
  {
    id: 'ts-ccna-sec-aaa-vpn-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-security-threats-aaa-vpn'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 14,
    title: 'Branch 1 Site Reachability Loss and HUB1 Remote Login Failure',
    baseTopologyId: 'golden-dmvpn-sec',
    ticket: {
      scenario:
        'Following a recent security hardening change window, operations reports that Branch 1 (10.50.1.0/24) can no longer reach headquarters (10.50.0.0/24) or Branch 2 (10.50.2.0/24) over the encrypted WAN overlay. Branch 2 remains fully operational. During the same window, the primary authentication server (10.50.0.50) experienced an outage and on-call engineers report they are denied remote SSH access to HUB1 even with valid local administrator credentials.',
      reportedSymptoms: [
        'Pings from HUB1 to SPOKE1 LAN (10.50.1.1) fail with 0% success.',
        'Pings from SPOKE1 to HUB1 LAN (10.50.0.1) and SPOKE2 LAN (10.50.2.1) fail with 0% success.',
        'Branch 2 (10.50.2.0/24) maintains normal connectivity to headquarters.',
        'Remote SSH sessions to HUB1 fail while the TACACS+ server (10.50.0.50) is unreachable, even though a local administrator account exists.',
      ],
      constraints: [
        'Maintain IKEv2 AES-256/SHA-256 encryption and IPsec protection on Tunnel0 across HUB1 and SPOKE1.',
        'Do not alter HUB1 or SPOKE2 overlay authentication settings in a way that disrupts Branch 2.',
        'Keep aaa new-model enabled and keep TACACS+ as the primary login authentication method on HUB1.',
      ],
      successCriteria: [
        'IKEv2 and IPsec SAs establish cleanly between HUB1 and SPOKE1.',
        'HUB1 reaches 10.50.1.1 and SPOKE1 reaches 10.50.0.1 and 10.50.2.1 with 100% ping success.',
        'HUB1 login authentication falls back to the local database when TACACS+ is unreachable while keeping TACACS+ first.',
      ],
      primaryDeviceIds: ['HUB1', 'SPOKE1'],
    },
    faults: [
      {
        id: 'ikev2-psk-mismatch-spoke1',
        title: 'IKEv2 pre-shared key mismatch on SPOKE1',
        deviceIds: ['SPOKE1', 'HUB1'],
        topicId: 'ccna-security-threats-aaa-vpn',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'SPOKE1',
            section: 'crypto ikev2 keyring DMVPN-KEYRING',
            match: '^pre-shared-key CiscoDMVPN123$',
            value: '  pre-shared-key CiscoDMVPN999',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'SPOKE1',
              section: 'crypto ikev2 keyring DMVPN-KEYRING',
              pattern: '^pre-shared-key(?: (?:local|remote))? CiscoDMVPN123$',
            },
            {
              type: 'line-absent',
              deviceId: 'SPOKE1',
              section: 'crypto ikev2 keyring DMVPN-KEYRING',
              pattern: '^pre-shared-key(?: (?:local|remote))? CiscoDMVPN999$',
            },
            {
              type: 'line-present',
              deviceId: 'HUB1',
              section: 'crypto ikev2 keyring DMVPN-KEYRING',
              pattern: '^pre-shared-key(?: (?:local|remote))? CiscoDMVPN123$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'HUB1',
            commandPattern: '^show crypto ikev2 sa$',
            mode: 'replace',
            output: ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
2         203.0.113.1/4500      203.0.113.3/4500      none/none            READY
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
              { match: '203\\.0\\.113\\.2', remove: true },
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
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'patch-lines',
            linePatches: [{ match: '10\\.200\\.0\\.2', remove: true }],
          },
          {
            deviceId: 'HUB1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [{ match: '10\\.50\\.1\\.0/24', remove: true }],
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
            deviceId: 'SPOKE1',
            commandPattern: '^show crypto ikev2 sa$',
            mode: 'replace',
            output: ` IPv4 Crypto IKEv2  SA
Tunnel-id Local                 Remote                fvrf/ivrf            Status
1         203.0.113.2/500       203.0.113.1/500       none/none            IN-NEG`,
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
     0     203.0.113.1      10.200.0.1   IKE    never     S`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip nhrp$',
            mode: 'replace',
            output: `10.200.0.1/32 via 10.200.0.1
   Tunnel0 created 00:08:12, expire never
   Type: static, Flags: used
   NBMA address: 203.0.113.1`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip eigrp neighbors$',
            mode: 'replace',
            output: `EIGRP-IPv4 Neighbors for AS(200)`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              { match: '10\\.50\\.0\\.0/24', remove: true },
              { match: '10\\.50\\.2\\.0/24', remove: true },
            ],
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
  1  *  *  *`,
          },
          {
            deviceId: 'SPOKE1',
            commandPattern: '^traceroute 10\\.50\\.2\\.1(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.50.2.1
  1  *  *  *`,
          },
          {
            deviceId: 'SPOKE2',
            commandPattern: '^show dmvpn$',
            mode: 'patch-lines',
            linePatches: [
              { match: '^Type:Spoke, NHRP Peers:2,$', replace: 'Type:Spoke, NHRP Peers:1,' },
              { match: '203\\.0\\.113\\.2', remove: true },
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
            mode: 'patch-lines',
            linePatches: [{ match: '203\\.0\\.113\\.2', remove: true }],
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
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [{ match: '10\\.50\\.1\\.0/24', remove: true }],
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
  1  *  *  *`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'SPOKE1',
          message:
            '%IKEV2-5-SA_UP: IKEv2 SA established with peer 203.0.113.1 on Tunnel0',
        },
        fixCommands: {
          SPOKE1: [
            'configure terminal',
            'crypto ikev2 keyring DMVPN-KEYRING',
            'peer ANY',
            'no pre-shared-key CiscoDMVPN999',
            'pre-shared-key CiscoDMVPN123',
            'end',
          ],
        },
        rootCause:
          'SPOKE1 had a mismatched IKEv2 pre-shared key (CiscoDMVPN999 instead of CiscoDMVPN123) inside crypto ikev2 keyring DMVPN-KEYRING, preventing IKEv2 SA establishment, NHRP registration, and EIGRP adjacency over Tunnel0.',
        verificationCommand: 'show crypto ikev2 sa',
        verificationDeviceId: 'SPOKE1',
        debriefExplanation:
          'Because HUB1 and SPOKE2 share the pre-shared key CiscoDMVPN123, updating only SPOKE1 restores IKEv2 and IPsec SAs, NHRP registration, and EIGRP AS 200 adjacency over Tunnel0, preserving Branch 2 connectivity.',
      },
      {
        id: 'aaa-missing-local-fallback-hub1',
        title: 'Missing local fallback in HUB1 AAA login method list',
        deviceIds: ['HUB1'],
        topicId: 'ccna-security-threats-aaa-vpn',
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
              pattern: '^aaa authentication login default group tacacs\\+ local(-case)?$',
            },
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              pattern: '^aaa authentication login default group tacacs\\+$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'HUB1',
            commandPattern: '^show aaa servers$',
            mode: 'replace',
            output: `TACACS+: id 1, priority 1, vrf global
         Host: 10.50.0.50 auth-port 49 acct-port 49
         State: current DOWN, duration 00:14:20, previous duration 00:33:40
         Authen: request 12, timeouts 12, fail 0, success 0`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'HUB1',
          message:
            '%SYS-5-CONFIG_I: Configured from console by console — AAA default login fallback set to local',
        },
        fixCommands: {
          HUB1: [
            'configure terminal',
            'no aaa authentication login default group tacacs+',
            'aaa authentication login default group tacacs+ local',
            'end',
          ],
        },
        rootCause:
          'The HUB1 default AAA login authentication method list queried only group tacacs+ without a local fallback method, locking out administrators during a TACACS+ server outage.',
        verificationCommand: 'show running-config | include aaa authentication',
        verificationDeviceId: 'HUB1',
        debriefExplanation:
          'Appending local (or local-case) after group tacacs+ in the default authentication method list ensures Cisco IOS queries TACACS+ first and only consults the local username database when all TACACS+ servers time out or are unreachable.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-tunnel-protection',
        description:
          'Do not remove IPsec tunnel protection from Tunnel0 on HUB1 or SPOKE1.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              section: 'interface Tunnel0',
              pattern: '^tunnel protection ipsec profile IPSEC-DMVPN$',
            },
            {
              type: 'line-absent',
              deviceId: 'SPOKE1',
              section: 'interface Tunnel0',
              pattern: '^tunnel protection ipsec profile IPSEC-DMVPN$',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-ikev2-ipsec-crypto-strength',
        description:
          'Maintain AES-256, SHA-256, DH group 14, and IPsec transport mode parameters on IKEv2 proposal and IPsec transform-set.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              section: 'crypto ikev2 proposal IKEV2-PROP',
              pattern: '^encryption aes-cbc-256$',
            },
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              section: 'crypto ikev2 proposal IKEV2-PROP',
              pattern: '^integrity sha256$',
            },
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              section: 'crypto ikev2 proposal IKEV2-PROP',
              pattern: '^group 14$',
            },
            {
              type: 'line-absent',
              deviceId: 'SPOKE1',
              section: 'crypto ikev2 proposal IKEV2-PROP',
              pattern: '^encryption aes-cbc-256$',
            },
            {
              type: 'line-absent',
              deviceId: 'SPOKE1',
              section: 'crypto ikev2 proposal IKEV2-PROP',
              pattern: '^integrity sha256$',
            },
            {
              type: 'line-absent',
              deviceId: 'SPOKE1',
              section: 'crypto ikev2 proposal IKEV2-PROP',
              pattern: '^group 14$',
            },
            {
              type: 'section-absent',
              deviceId: 'SPOKE1',
              section: 'crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac',
            },
            {
              type: 'line-absent',
              deviceId: 'SPOKE1',
              section: 'crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac',
              pattern: '^mode transport$',
            },
            {
              type: 'section-absent',
              deviceId: 'HUB1',
              section: 'crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac',
            },
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              section: 'crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac',
              pattern: '^mode transport$',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-spoke2-keyring',
        description:
          'Do not alter SPOKE2 DMVPN-KEYRING pre-shared key.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'SPOKE2',
          section: 'crypto ikev2 keyring DMVPN-KEYRING',
          pattern: '^pre-shared-key(?: (?:local|remote))? CiscoDMVPN123$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-aaa-tacacs-primary',
        description:
          'Keep aaa new-model enabled and TACACS+ as the primary authentication method on HUB1.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              pattern: '^aaa new-model$',
            },
            {
              type: 'line-absent',
              deviceId: 'HUB1',
              pattern: '^aaa authentication login default group tacacs\\+',
            },
          ],
        },
        penaltyMode: 'deduct-half',
      },
    ],
    progressiveHints: [
      'Isolate the two symptoms separately: inspect encrypted overlay status on SPOKE1 and HUB1, and review the AAA authentication configuration on HUB1.',
      'Run `show crypto ikev2 sa` and `show dmvpn` on SPOKE1, then run `show aaa servers` and check `aaa authentication` lines in `show running-config` on HUB1.',
      'Compare the `DMVPN-KEYRING` pre-shared key on SPOKE1 against HUB1 (leaving HUB1 and SPOKE2 unchanged), and append local fallback to HUB1’s default AAA login authentication list.',
    ],
  },
  {
    id: 'ts-ccna-ipv4-acls-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-ipv4-acls'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 12,
    title: 'Branch Services Reachability Loss to Remote Server LAN',
    baseTopologyId: 'golden-branch-services',
    ticket: {
      scenario:
        'Following a security policy update on the remote branch router R2, workstations on the Branch LAN (10.1.0.0/24) and branch hub router R1 can no longer reach the shared services server at 10.1.1.10 for DNS, NTP, Syslog, SSH, or ICMP. In addition, outbound sessions initiated by 10.1.1.10 toward R1 and external destinations fail. Basic point-to-point connectivity between R1 (10.1.12.1) and R2 (10.1.12.2) remains up.',
      reportedSymptoms: [
        'Pings from R1 and SW1 to 10.1.1.10 fail with 0% success.',
        'R1 and R2 report unsynchronized NTP clocks against reference server 10.1.1.10.',
        'Syslog messages from R1 and R2 are no longer arriving at 10.1.1.10.',
        'Return packets and outbound connections from the 10.1.1.0/26 server subnet are dropped at R2.',
        'Pings from R1 to 198.51.100.10 and from R2 to 10.1.12.1 continue to succeed.',
      ],
      constraints: [
        'Do not delete ACL-SERVERS on R2 or ACL-NAT on R1.',
        'Preserve the explicit final deny ip any any log entry inside ACL-SERVERS.',
        'Do not add an unconditional permit ip any any rule to ACL-SERVERS.',
      ],
      successCriteria: [
        'ACL-SERVERS filters traffic entering the 10.1.1.0/26 server subnet outbound on R2 GigabitEthernet0/1.',
        'Specific DNS, NTP, Syslog, SSH, and ICMP permit rules match legitimate traffic from 10.1.0.0/24 to 10.1.1.10.',
        'R1 and SW1 ping 10.1.1.10 with 100% success and NTP/Syslog resume normal operation.',
      ],
      primaryDeviceIds: ['R2', 'R1'],
    },
    faults: [
      {
        id: 'acl-broad-deny-ordering-r2',
        title: 'Broad deny ACE shadows server permit entries in ACL-SERVERS',
        deviceIds: ['R2'],
        topicId: 'ccna-ipv4-acls',
        configPatches: [
          {
            action: 'add-line',
            deviceId: 'R2',
            section: 'ip access-list extended ACL-SERVERS',
            afterMatch: 'permit udp any eq bootps 10\\.1\\.1\\.0 0\\.0\\.0\\.63 eq bootpc',
            value: 'deny ip any host 10.1.1.10 log',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?deny ip any host 10\\.1\\.1\\.10(?:\\s+log)?$',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?permit udp 10\\.1\\.0\\.0 0\\.0\\.0\\.255 host 10\\.1\\.1\\.10 eq domain$',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?deny ip any any log$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show access-lists$',
            mode: 'replace',
            output: `Extended IP access list ACL-SERVERS
    10 permit udp any eq bootps 10.1.1.0 0.0.0.63 eq bootpc (18 matches)
    20 deny ip any host 10.1.1.10 log (142 matches)
    30 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq domain (0 matches)
    40 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq ntp (0 matches)
    50 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq syslog (0 matches)
    60 permit tcp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 eq 22 (0 matches)
    70 permit icmp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 (0 matches)
    80 permit ip 10.1.12.0 0.0.0.3 10.1.1.0 0.0.0.63 (0 matches)
    90 permit ip 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 (0 matches)
    100 permit tcp any 10.1.1.0 0.0.0.63 established (24 matches)
    110 permit icmp any 10.1.1.0 0.0.0.63 echo-reply (5 matches)
    120 deny ip any any log (96 matches)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^ping 10\\.1\\.1\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
U.U.U
Success rate is 0 percent (0/5)`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.1\\.1\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.1.1.10
  1 10.1.12.2 !A * !A`,
          },
          {
            deviceId: 'SW1',
            commandPattern: '^ping 10\\.1\\.1\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.1.1.10, timeout is 2 seconds:
U.U.U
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
                match: 'Logging to 10\\.1\\.1\\.10',
                replace:
                  '        Logging to 10.1.1.10  (udp port 514, audit disabled, link down), 0 message lines logged',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%SYS-5-CONFIG_I: Configured from console by console — ACL-SERVERS sequence 20 removed',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'ip access-list extended ACL-SERVERS',
            'no 20',
            'end',
          ],
        },
        rootCause:
          'Entry 20 (`deny ip any host 10.1.1.10 log`) was placed ahead of the DNS, NTP, Syslog, SSH, and ICMP permit rules in ACL-SERVERS, shadowing all traffic destined to 10.1.1.10.',
        verificationCommand: 'show access-lists',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'Cisco IOS processes ACL entries top-down and stops at the first match. Removing sequence 20 (`no 20` inside `ip access-list extended ACL-SERVERS`) restores top-down evaluation so legitimate service traffic matches the specific permit ACEs while unauthorized traffic still hits the final `deny ip any any log`.',
      },
      {
        id: 'acl-wrong-direction-r2',
        title: 'ACL-SERVERS bound inbound instead of outbound on R2 Gi0/1',
        deviceIds: ['R2'],
        topicId: 'ccna-ipv4-acls',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/1',
            match: '^ip access-group ACL-SERVERS out$',
            value: ' ip access-group ACL-SERVERS in',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip access-group ACL-SERVERS out$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip access-group ACL-SERVERS in$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R2',
            commandPattern: '^show access-lists$',
            mode: 'replace',
            output: `Extended IP access list ACL-SERVERS
    10 permit udp any eq bootps 10.1.1.0 0.0.0.63 eq bootpc (0 matches)
    20 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq domain (0 matches)
    30 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq ntp (0 matches)
    40 permit udp 10.1.0.0 0.0.0.255 host 10.1.1.10 eq syslog (0 matches)
    50 permit tcp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 eq 22 (0 matches)
    60 permit icmp 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 (0 matches)
    70 permit ip 10.1.12.0 0.0.0.3 10.1.1.0 0.0.0.63 (0 matches)
    80 permit ip 10.1.0.0 0.0.0.255 10.1.1.0 0.0.0.63 (0 matches)
    90 permit tcp any 10.1.1.0 0.0.0.63 established (0 matches)
    100 permit icmp any 10.1.1.0 0.0.0.63 echo-reply (0 matches)
    110 deny ip any any log (96 matches)`,
          },
          {
            deviceId: 'R2',
            commandPattern: '^show ntp status$',
            mode: 'replace',
            output: `Clock is unsynchronized, stratum 16, no reference clock`,
          },
          {
            deviceId: 'R2',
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
            deviceId: 'R1',
            commandPattern: '^traceroute 10\\.1\\.1\\.10(?:\\s|$)',
            mode: 'replace',
            output: `Type escape sequence to abort.
Tracing the route to 10.1.1.10
  1  *  *  *`,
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
        ],
        syslogOnResolve: {
          deviceId: 'R2',
          message:
            '%SYS-5-CONFIG_I: Configured from console by console — ACL-SERVERS applied outbound on GigabitEthernet0/1',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'interface GigabitEthernet0/1',
            'no ip access-group ACL-SERVERS in',
            'ip access-group ACL-SERVERS out',
            'end',
          ],
        },
        rootCause:
          'ACL-SERVERS was applied `in` rather than `out` on R2 GigabitEthernet0/1. Because all permit entries match destination 10.1.1.0/26, packets entering Gi0/1 from the server subnet (return replies and outbound traffic) matched the final `deny ip any any log`.',
        verificationCommand: 'show running-config',
        verificationDeviceId: 'R2',
        debriefExplanation:
          'ACL direction is always evaluated relative to the router interface. Applying ACL-SERVERS `out` on GigabitEthernet0/1 filters traffic leaving R2 toward the 10.1.1.0/26 server subnet as intended, while permitting return traffic from 10.1.1.10 to re-enter Gi0/1.',
      },
    ],
    constraintChecks: [
      {
        id: 'preserve-acl-servers',
        description: 'Do not delete ACL-SERVERS on R2.',
        violationCheck: {
          type: 'section-absent',
          deviceId: 'R2',
          section: 'ip access-list extended ACL-SERVERS',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'preserve-acl-nat',
        description: 'Do not delete ACL-NAT on R1.',
        violationCheck: {
          type: 'section-absent',
          deviceId: 'R1',
          section: 'ip access-list standard ACL-NAT',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'preserve-explicit-deny',
        description: 'Keep the final deny ip any any log statement in ACL-SERVERS.',
        violationCheck: {
          type: 'not',
          check: {
            type: 'all',
            checks: [
              {
                type: 'line-present',
                deviceId: 'R2',
                section: 'ip access-list extended ACL-SERVERS',
                pattern: '^(?:\\d+\\s+)?deny ip any any log$',
              },
              {
                type: 'not',
                check: {
                  type: 'line-before',
                  deviceId: 'R2',
                  section: 'ip access-list extended ACL-SERVERS',
                  firstPattern: '^(\\d+\\s+)?deny ip any any log$',
                  secondPattern: '^(?:\\d+\\s+)?(?:permit|deny)\\b',
                },
              },
            ],
          },
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'forbid-permit-any-any',
        description: 'Do not add an unconditional permit any any rule to ACL-SERVERS.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?permit (?:ip|tcp|udp|icmp) any any',
            },
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'ip access-list extended ACL-SERVERS',
              pattern: '^(?:\\d+\\s+)?permit ip 0\\.0\\.0\\.0 255\\.255\\.255\\.255',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Trace traffic toward 10.1.1.10 from R1 and inspect packet filtering on R2, specifically where policy attaches to GigabitEthernet0/1.',
      'Run `show access-lists` and `show running-config` on R2 to examine both entry ordering inside `ACL-SERVERS` and its direction on `GigabitEthernet0/1`.',
      'Remove the broad deny entry at sequence 20 inside `ACL-SERVERS` and bind `ACL-SERVERS` in the `out` direction on `GigabitEthernet0/1`.',
    ],
  },
  {
    id: 'ts-ccna-l2-wireless-sec-l2',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-layer2-wireless-security'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 14,
    title: 'Access Switch Workstations Failing Address Assignment and Port Access',
    baseTopologyId: 'golden-campus-l2',
    ticket: {
      scenario:
        'Users connected to access switch ASW1 report two issues on the first floor. Devices in VLAN 10 and VLAN 20 cannot obtain IPv4 addresses automatically from the DHCP server reachable through the distribution core, although static management traffic on VLAN 99 works normally. Separately, at desk port FastEthernet0/1, which serves both an IP phone and a workstation, the second connected device drops all traffic as soon as both devices are plugged in.',
      reportedSymptoms: [
        'Newly connected clients in VLAN 10 and VLAN 20 on ASW1 time out during DHCP discovery and never receive leases.',
        'Management connectivity from ASW1 to 10.10.99.1 and 10.10.99.2 remains up with 100% ping success.',
        'On ASW1 FastEthernet0/1, the workstation drops Ethernet frames whenever the desk IP phone is also active on the same port.',
        'Layer 2 security enforcement counters on FastEthernet0/1 continue incrementing while the port remains link-up.',
      ],
      constraints: [
        'Keep DHCP snooping enabled globally and active on VLANs 10, 20, and 30.',
        'Keep Dynamic ARP Inspection enabled on VLANs 10, 20, and 30.',
        'Keep port security (violation restrict and sticky MAC learning) enabled on FastEthernet0/1 and never mark access port FastEthernet0/1 as DHCP-trusted.',
      ],
      successCriteria: [
        'ASW1 uplink Port-channel2 trusts legitimate DHCP server responses from the distribution core.',
        'ASW1 FastEthernet0/1 permits both the workstation and the IP phone MAC addresses while remaining restricted.',
        'All global and VLAN-level Layer 2 security protections remain active.',
      ],
      primaryDeviceIds: ['ASW1'],
    },
    faults: [
      {
        id: 'dhcp-snooping-untrusted-po2',
        title: 'DHCP snooping trust missing on ASW1 uplink Port-channel2',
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
          type: 'line-present',
          deviceId: 'ASW1',
          section: 'interface Port-channel2',
          pattern: '^ip dhcp snooping trust$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show ip dhcp snooping$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Port-channel2\\s+yes',
                replace: 'Port-channel2              no         no              unlimited',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'ASW1',
          message:
            '%SYS-5-CONFIG_I: Configured from console by console — DHCP snooping trust enabled on Port-channel2',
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
          'Port-channel2 (the active STP forwarding uplink trunk for VLANs 10 and 20 toward DSW1) was untrusted for DHCP snooping, causing ASW1 to drop DHCP Offer and ACK messages arriving from the legitimate DHCP server.',
        verificationCommand: 'show ip dhcp snooping',
        verificationDeviceId: 'ASW1',
        debriefExplanation:
          'With DHCP snooping enabled, all ports default to untrusted and drop server-originated messages (DHCPOFFER, DHCPACK, DHCPNAK). Configuring `ip dhcp snooping trust` on uplink `Port-channel2` allows valid server replies while keeping end-user access ports untrusted.',
      },
      {
        id: 'port-security-max-mac-fa01',
        title: 'Port-security maximum MAC limit set to 1 on dual-device port Fa0/1',
        deviceIds: ['ASW1'],
        topicId: 'ccna-layer2-wireless-security',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'ASW1',
            section: 'interface FastEthernet0/1',
            match: '^switchport port-security maximum 2$',
            value: ' switchport port-security maximum 1',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface FastEthernet0/1',
              pattern: '^switchport port-security$',
            },
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface FastEthernet0/1',
              pattern: '^switchport port-security maximum (?:[2-9]|10)(?: vlan (?:access|voice))?$',
            },
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface FastEthernet0/1',
              pattern: '^switchport port-security maximum 1$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'ASW1',
            commandPattern: '^show port-security interface fastethernet0/1$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Maximum MAC Addresses\\s+:\\s+2$',
                replace: 'Maximum MAC Addresses      : 1',
              },
              {
                match: '^Total MAC Addresses\\s+:\\s+2$',
                replace: 'Total MAC Addresses        : 1',
              },
              {
                match: '^Sticky MAC Addresses\\s+:\\s+2$',
                replace: 'Sticky MAC Addresses       : 1',
              },
              {
                match: '^Last Source Address:Vlan\\s+:',
                replace: 'Last Source Address:Vlan   : 00aa.bbcc.1002:10',
              },
              {
                match: '^Security Violation Count\\s+:\\s+0$',
                replace: 'Security Violation Count   : 47',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'ASW1',
          message:
            '%PORT_SECURITY-6-MAX_ADDR_UPDATED: Interface FastEthernet0/1 maximum secure MAC limit updated',
        },
        fixCommands: {
          ASW1: [
            'configure terminal',
            'interface FastEthernet0/1',
            'no switchport port-security maximum 1',
            'switchport port-security maximum 2',
            'end',
          ],
        },
        rootCause:
          'FastEthernet0/1 carries both data VLAN 10 (workstation) and voice VLAN 20 (IP phone), requiring two secure MAC addresses, but `switchport port-security maximum` was set to 1 with `violation restrict`, dropping frames from the second device.',
        verificationCommand: 'show port-security interface fastethernet0/1',
        verificationDeviceId: 'ASW1',
        debriefExplanation:
          'A switch access port with both a workstation and a Cisco IP phone requires at least 2 secure MAC addresses (or 3 if PC and phone CDP/voice signaling transiently overlap). Increasing the maximum limit to 2 preserves sticky MAC security and restrict violation mode while allowing both devices to pass traffic.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-dhcp-snooping-global',
        description: 'Do not disable DHCP snooping globally or on VLANs 10, 20, and 30.',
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
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-dai-enabled',
        description: 'Do not disable Dynamic ARP Inspection on VLANs 10, 20, and 30.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'ASW1',
          pattern: '^ip arp inspection vlan 10,20,30$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-port-security-fa01',
        description: 'Do not disable port security on FastEthernet0/1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'ASW1',
          section: 'interface FastEthernet0/1',
          pattern: '^switchport port-security$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-port-security-violation-restrict',
        description: 'Keep port-security violation mode set to restrict on FastEthernet0/1.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'ASW1',
              section: 'interface FastEthernet0/1',
              pattern: '^switchport port-security violation restrict$',
            },
            {
              type: 'line-present',
              deviceId: 'ASW1',
              section: 'interface FastEthernet0/1',
              pattern: '^switchport port-security violation (?!restrict$)',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-port-security-sticky',
        description: 'Keep sticky MAC address learning enabled on FastEthernet0/1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'ASW1',
          section: 'interface FastEthernet0/1',
          pattern: '^switchport port-security mac-address sticky$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'forbid-untrusted-access-dhcp-trust',
        description: 'Do not mark user access port FastEthernet0/1 as DHCP-snooping trusted.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'ASW1',
          section: 'interface FastEthernet0/1',
          pattern: '^ip dhcp snooping trust$',
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Both reported problems are local to access switch ASW1: check uplink trust settings for DHCP clients and access-port MAC limits on FastEthernet0/1.',
      'Run `show ip dhcp snooping` and `show port-security interface fastethernet0/1` on ASW1 to compare trusted ports and violation counters.',
      'Configure DHCP snooping trust on uplink `Port-channel2` and raise `switchport port-security maximum` on `FastEthernet0/1` to at least 2 without disabling any security feature.',
    ],
  },
  {
    id: 'ts-ccna-sdn-ctrl-l1',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-sdn-controller-architectures'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 8,
    title: 'Management Switch SW1 Fails Off-Subnet SDN Controller Reachability',
    baseTopologyId: 'golden-assurance-auto',
    ticket: {
      scenario:
        'During Catalyst Center (NMS1) onboarding verification, management switch SW1 responds normally on the local VLAN 99 subnet (10.99.0.0/24), including direct pings to NMS1 (10.99.0.10). However, SW1 cannot communicate with routed branch subnets such as 10.99.20.1, causing probes to off-subnet assurance collectors/subnets to fail.',
      reportedSymptoms: [
        'Pings from SW1 to 10.99.20.1 fail with 0% success.',
        'Pings from SW1 to local VLAN 99 host 10.99.0.10 succeed at 100%.',
        'Off-subnet southbound management probes between the routed branch segment and SW1 time out.',
        'SW1 VLAN 99 SVI (10.99.0.2/24) reports up/up.',
      ],
      constraints: [
        'Keep SW1 management address on interface Vlan99 as 10.99.0.2/24.',
        'Do not enable IP routing (ip routing) on SW1.',
        'Keep RESTCONF and NETCONF-YANG enabled on SW1.',
      ],
      successCriteria: [
        'SW1 has a valid Layer 2 switch default gateway pointing to R1 (10.99.0.1).',
        'Pings from SW1 to off-subnet address 10.99.20.1 succeed at 100%.',
      ],
      primaryDeviceIds: ['SW1'],
    },
    faults: [
      {
        id: 'sw1-missing-default-gateway',
        title: 'Missing ip default-gateway on management switch SW1',
        deviceIds: ['SW1'],
        topicId: 'ccna-sdn-controller-architectures',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'SW1',
            match: '^ip default-gateway 10\\.99\\.0\\.1$',
          },
        ],
        resolutionChecks: {
          type: 'line-present',
          deviceId: 'SW1',
          pattern: '^ip default-gateway 10\\.99\\.0\\.1$',
        },
        activeOutputOverrides: [
          {
            deviceId: 'SW1',
            commandPattern: '^show ip route$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Default gateway is 10\\.99\\.0\\.1$',
                replace: 'Default gateway is not set',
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
            '%SYS-5-CONFIG_I: Configured from console by console — default gateway 10.99.0.1 active',
        },
        fixCommands: {
          SW1: ['configure terminal', 'ip default-gateway 10.99.0.1', 'end'],
        },
        rootCause:
          'SW1 was missing `ip default-gateway 10.99.0.1`, so same-subnet VLAN 99 communication to NMS1 (10.99.0.10) worked while any packet toward routed subnets like 10.99.20.1 could not be forwarded off-subnet.',
        verificationCommand: 'show ip route',
        verificationDeviceId: 'SW1',
        debriefExplanation:
          'Without IP routing enabled, a switch uses `ip default-gateway` to reach off-subnet destinations—including remote SDN controller API endpoints and assurance collectors outside VLAN 99. Setting `ip default-gateway 10.99.0.1` restores southbound reachability via R1.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-sw1-mgmt-ip',
        description: 'Keep SW1 management address on Vlan99 as 10.99.0.2/24.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'SW1',
          section: 'interface Vlan99',
          pattern: '^ip address 10\\.99\\.0\\.2 255\\.255\\.255\\.0$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'forbid-sw1-ip-routing',
        description: 'Do not enable ip routing on SW1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'SW1',
          pattern: '^ip routing$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-sw1-programmability',
        description: 'Keep NETCONF-YANG and RESTCONF enabled on SW1.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'SW1',
              pattern: '^netconf-yang$',
            },
            {
              type: 'line-absent',
              deviceId: 'SW1',
              pattern: '^restconf$',
            },
          ],
        },
        penaltyMode: 'deduct-half',
      },
    ],
    progressiveHints: [
      'Compare local subnet reachability (10.99.0.10) versus off-subnet reachability (10.99.20.1) from SW1.',
      'Run `show ip route` on SW1 to verify how the switch forwards packets destined outside 10.99.0.0/24.',
      'Configure the Layer 2 switch default gateway on SW1 pointing to R1’s VLAN 99 address (`10.99.0.1`).',
    ],
  },
  {
    id: 'ts-ccna-rest-auto-l1',
    labType: 'troubleshoot',
    certId: 'ccna-200-301',
    topicIds: ['ccna-rest-apis-json-automation'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 8,
    title: 'Automated REST API Calls from NMS1 to R1 Fail on TCP Port 443',
    baseTopologyId: 'golden-assurance-auto',
    ticket: {
      scenario:
        'A Python automation script running on NMS1 (10.99.0.10) attempts to send HTTPS GET and PATCH requests to R1 (10.99.0.1) to retrieve interface telemetry in JSON format. Every API call fails with a connection refused error on TCP port 443. SSH CLI access and NETCONF-YANG on TCP port 830 continue to operate normally, and ICMP reachability between NMS1 and R1 is unaffected.',
      reportedSymptoms: [
        'HTTPS API requests from NMS1 (10.99.0.10) to R1 (10.99.0.1) on port 443 return connection refused.',
        'Pings between R1 and 10.99.0.10 succeed at 100%.',
        'SSH sessions and NETCONF-YANG on TCP port 830 remain operational on R1.',
        'JSON payload retrieval via the HTTPS API endpoint fails to establish a TLS session.',
      ],
      constraints: [
        'Keep unencrypted HTTP (ip http server) disabled on R1.',
        'Keep NETCONF-YANG and local HTTP authentication enabled on R1.',
      ],
      successCriteria: [
        'R1 listens on HTTPS TCP port 443 with RESTCONF status Running.',
        'Unencrypted HTTP remains disabled on R1.',
      ],
      primaryDeviceIds: ['R1'],
    },
    faults: [
      {
        id: 'r1-https-secure-server-disabled',
        title: 'HTTPS secure server disabled on R1 blocking RESTCONF',
        deviceIds: ['R1'],
        topicId: 'ccna-rest-apis-json-automation',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            match: '^ip http secure-server$',
            value: 'no ip http secure-server',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              pattern: '^ip http secure-server$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern: '^no ip http secure-server$',
            },
            {
              type: 'line-present',
              deviceId: 'R1',
              pattern: '^restconf$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show restconf$',
            mode: 'replace',
            output: `RESTCONF server is enabled (HTTPS port 443)
Status: Inactive (transport listener down)`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%RESTCONF-5-SERVICE_UP: HTTPS server active on port 443; RESTCONF status Running',
        },
        fixCommands: {
          R1: ['configure terminal', 'ip http secure-server', 'end'],
        },
        rootCause:
          'Although `restconf` was configured on R1, `no ip http secure-server` disabled the underlying HTTPS (TLS port 443) web server required to accept RESTCONF API requests.',
        verificationCommand: 'show restconf',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'RESTCONF runs over HTTPS (TCP port 443) and depends on `ip http secure-server` being enabled alongside `restconf` and `ip http authentication local`. NETCONF-YANG uses SSH port 830 independently, which is why NETCONF remained unaffected while RESTCONF refused connections. Keeping `no ip http server` ensures plaintext HTTP stays off.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-plaintext-http-disabled',
        description: 'Keep unencrypted HTTP (ip http server) disabled on R1.',
        violationCheck: {
          type: 'line-present',
          deviceId: 'R1',
          pattern: '^ip http server$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-netconf-enabled',
        description: 'Keep NETCONF-YANG enabled on R1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          pattern: '^netconf-yang$',
        },
        penaltyMode: 'deduct-half',
      },
      {
        id: 'keep-http-auth-local',
        description: 'Keep ip http authentication local enabled on R1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          pattern: '^ip http authentication local$',
        },
        penaltyMode: 'deduct-half',
      },
    ],
    progressiveHints: [
      'RESTCONF uses HTTPS on TCP port 443 rather than SSH; focus on R1’s HTTP/HTTPS and RESTCONF service state.',
      'Run `show restconf` on R1 and inspect the `ip http` and `restconf` lines in `show running-config`.',
      'Re-enable the TLS-based HTTP service on R1 while leaving plaintext HTTP disabled.',
    ],
  },
];
