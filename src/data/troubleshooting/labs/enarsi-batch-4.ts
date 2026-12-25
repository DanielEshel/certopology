import type { TroubleshootingLabDefinition } from '../../../types/troubleshooting-lab';

export const ENARSI_BATCH_4_LABS: TroubleshootingLabDefinition[] = [
  {
    id: 'ts-enarsi-dev-mgmt-l1',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['device-management'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 10,
    title: 'NMS1 Fails to Poll Core Edge Router R1',
    baseTopologyId: 'golden-assurance-auto',
    ticket: {
      scenario:
        'Operations reports that Catalyst Center (NMS1 at 10.99.0.10) is no longer collecting inventory and health polling data from core router R1 (10.99.0.1). Basic IP reachability, remote CLI access, and clock synchronization on R1 remain operational, and peer devices SW1 and R2 continue reporting normally to NMS1.',
      reportedSymptoms: [
        'Management polling requests from NMS1 (10.99.0.10) to R1 are rejected.',
        'Peer devices SW1 (10.99.0.2) and R2 (10.99.12.2) continue responding to NMS1 polling without error.',
        'ICMP reachability and SSH remote management sessions to R1 succeed normally.',
      ],
      constraints: [
        'Keep SSH version 2 enabled and VTY lines 0 4 restricted to SSH-only transport on R1.',
        'Keep SNMPv3 privacy encryption (AES-128) enabled for group GRP-ADMIN and user SNMP-ADMIN.',
      ],
      successCriteria: [
        'NMS1 (10.99.0.10) successfully polls R1 using SNMPv3 user SNMP-ADMIN matching the enterprise policy used on R2 and SW1.',
        'SSHv2-only VTY access and SNMPv3 privacy encryption remain intact on R1.',
      ],
      primaryDeviceIds: ['R1', 'SW1'],
    },
    faults: [
      {
        id: 'fault-snmpv3-auth-protocol',
        title: 'SNMPv3 Authentication Protocol Changed to MD5 on R1',
        deviceIds: ['R1'],
        topicId: 'device-management',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            match:
              '^snmp-server\\s+user\\s+SNMP-ADMIN\\s+GRP-ADMIN\\s+v3\\s+auth\\s+sha\\s+AuthPass123\\s+priv\\s+aes\\s+128\\s+PrivPass123$',
            value:
              'snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth md5 AuthPass123 priv aes 128 PrivPass123',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              pattern:
                '^snmp-server\\s+user\\s+SNMP-ADMIN\\s+GRP-ADMIN\\s+v3\\s+auth\\s+sha\\s+AuthPass123\\s+priv\\s+aes\\s+128\\s+PrivPass123$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern: '^snmp-server\\s+user\\s+SNMP-ADMIN\\b.*\\bauth\\s+md5\\b',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show snmp user$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^Authentication Protocol:\\s+SHA$',
                replace: 'Authentication Protocol: MD5',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%SNMP-5-SESSION_UP: SNMPv3 manager 10.99.0.10 authenticated successfully as user SNMP-ADMIN (SHA/AES128)',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'no snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth md5 AuthPass123 priv aes 128 PrivPass123',
            'snmp-server user SNMP-ADMIN GRP-ADMIN v3 auth sha AuthPass123 priv aes 128 PrivPass123',
            'end',
          ],
        },
        rootCause:
          'SNMPv3 user SNMP-ADMIN on R1 was configured with MD5 authentication instead of SHA, causing NMS1 SNMPv3 polling requests expecting SHA/AES-128 to fail authentication.',
        verificationCommand: 'show snmp user',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'All enterprise devices (SW1, R2, and NMS1) require SNMPv3 authPriv using SHA for authentication and AES-128 for privacy encryption. Because R1 used MD5 while NMS1 sent SHA-authenticated requests, polling failed silently on the NMS side despite full IP reachability and healthy SSH, NTP, and syslog configuration. Replacing the SNMPv3 user entry with SHA authentication while preserving AES-128 privacy restores polling without weakening transport security.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-sshv2',
        description: 'Keep SSH version 2 enabled on R1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          pattern: '^ip\\s+ssh\\s+version\\s+2$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-vty-ssh-only',
        description: 'Keep VTY lines 0 4 restricted to SSH-only transport on R1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          section: 'line vty 0 4',
          pattern: '^transport\\s+input\\s+ssh$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-snmpv3-priv',
        description: 'Keep SNMPv3 privacy encryption (AES-128) enabled for GRP-ADMIN and SNMP-ADMIN on R1.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern: '^snmp-server\\s+group\\s+GRP-ADMIN\\s+v3\\s+priv\\b',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              pattern: '^snmp-server\\s+user\\s+SNMP-ADMIN\\s+GRP-ADMIN\\s+v3\\b.*\\bpriv\\s+aes\\s+128\\b',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Since ICMP reachability, SSH, and peer devices SW1 and R2 are working, focus on the management-plane polling user settings on R1.',
      'Run `show snmp user` on R1 and compare the authentication and privacy protocols directly against the same command on R2 and SW1.',
      'Remove the legacy MD5 SNMPv3 user entry on R1 and recreate SNMP-ADMIN under group GRP-ADMIN using SHA authentication while keeping AES-128 privacy encryption and the existing passphrases.',
    ],
  },
  {
    id: 'ts-enarsi-dhcp-v4v6-l2',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['dhcp-ipv4-ipv6'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 14,
    title: 'Branch Clients Cannot Obtain or Renew IPv4 and IPv6 Leases',
    baseTopologyId: 'golden-assurance-auto',
    ticket: {
      scenario:
        'Users connected to the branch client LAN behind R2 report that dual-stack workstations fail to obtain or renew both IPv4 and IPv6 addresses after a recent maintenance window. Routing and IP reachability between R2 and central services appliance NMS1 (10.99.0.10 / 2001:db8:99:0::10) remain healthy.',
      reportedSymptoms: [
        'Branch workstations on 10.99.20.0/24 time out when requesting or renewing IPv4 leases.',
        'Branch workstations on 2001:db8:99:20::/64 receive no DHCPv6 address leases.',
        'Central server NMS1 shows zero active IPv4 and IPv6 client bindings for the branch LAN.',
        'ICMP reachability from R2 to 10.99.0.10 succeeds with 0% packet loss.',
      ],
      constraints: [
        'Keep centralized DHCPv4 pool BRANCH-LAN and DHCPv6 pool BRANCH-V6 hosted on NMS1 (10.99.0.10 / 2001:db8:99:0::10).',
        'Do not create local DHCPv4 or DHCPv6 server pools on branch router R2.',
      ],
      successCriteria: [
        'Branch IPv4 DHCP requests are relayed from R2 GigabitEthernet0/1 to NMS1 (10.99.0.10) with no stale forwarding targets.',
        'Branch IPv6 DHCP solicitations are relayed from R2 GigabitEthernet0/1 to NMS1 (2001:db8:99:0::10) with no stale forwarding targets.',
        'NMS1 displays active bindings for both IPv4 and IPv6 branch clients.',
      ],
      primaryDeviceIds: ['R2', 'NMS1'],
    },
    faults: [
      {
        id: 'fault-dhcpv4-helper',
        title: 'IPv4 DHCP Relay Target Points to SW1 Instead of NMS1',
        deviceIds: ['R2'],
        topicId: 'dhcp-ipv4-ipv6',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/1',
            match: '^ip\\s+helper-address\\s+10\\.99\\.0\\.10$',
            value: 'ip helper-address 10.99.0.2',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip\\s+helper-address\\s+10\\.99\\.0\\.10$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern: '^ip\\s+helper-address\\s+10\\.99\\.0\\.2$',
            },
          ],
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
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*Helper address is 10\\.99\\.0\\.10$',
                replace: '  Helper address is 10.99.0.2',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'NMS1',
          message:
            '%DHCPD-6-LEASE_ASSIGNED: Assigned 10.99.20.11 and 10.99.20.12 from pool BRANCH-LAN via relay 10.99.20.1',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'interface GigabitEthernet0/1',
            'no ip helper-address 10.99.0.2',
            'ip helper-address 10.99.0.10',
            'end',
          ],
        },
        rootCause:
          'R2 GigabitEthernet0/1 forwarded broadcast DHCPv4 Discover messages to 10.99.0.2 (management switch SW1) instead of the centralized DHCP server NMS1 (10.99.0.10).',
        verificationCommand: 'show ip dhcp binding',
        verificationDeviceId: 'NMS1',
        debriefExplanation:
          'Because DHCPv4 broadcasts do not cross Layer 3 router boundaries, R2 relies on `ip helper-address` on GigabitEthernet0/1 to convert client requests into unicast packets addressed to NMS1 (10.99.0.10). Forwarding to SW1 (10.99.0.2) dropped all client discovers before they reached pool BRANCH-LAN on NMS1. Removing the bad helper target and configuring 10.99.0.10 restores IPv4 lease assignment.',
      },
      {
        id: 'fault-dhcpv6-relay',
        title: 'IPv6 DHCP Relay Destination Points to SW1 Instead of NMS1',
        deviceIds: ['R2'],
        topicId: 'dhcp-ipv4-ipv6',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R2',
            section: 'interface GigabitEthernet0/1',
            match: '^ipv6\\s+dhcp\\s+relay\\s+destination\\s+2001:db8:99:0::10$',
            value: 'ipv6 dhcp relay destination 2001:db8:99:0::2',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern:
                '^ipv6\\s+dhcp\\s+relay\\s+destination\\s+(?:2001:db8:99::10|2001:db8:99:0::10|2001:db8:99:0:0:0:0:10)(?:\\s+(?:GigabitEthernet|Gi)0/0)?$',
            },
            {
              type: 'line-absent',
              deviceId: 'R2',
              section: 'interface GigabitEthernet0/1',
              pattern:
                '^ipv6\\s+dhcp\\s+relay\\s+destination\\s+(?:2001:db8:99::2|2001:db8:99:0::2|2001:db8:99:0:0:0:0:2)(?:\\s+\\S+)?$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'NMS1',
            commandPattern: '^show ipv6 dhcp binding$',
            mode: 'replace',
            output: 'No active DHCPv6 bindings found for pool BRANCH-V6.',
          },
        ],
        syslogOnResolve: {
          deviceId: 'NMS1',
          message:
            '%IPV6_DHCP-6-BINDING_ADDED: Assigned 2001:DB8:99:20::11 from pool BRANCH-V6 via relay 2001:DB8:99:20::1',
        },
        fixCommands: {
          R2: [
            'configure terminal',
            'interface GigabitEthernet0/1',
            'no ipv6 dhcp relay destination 2001:db8:99:0::2',
            'ipv6 dhcp relay destination 2001:db8:99:0::10',
            'end',
          ],
        },
        rootCause:
          'R2 GigabitEthernet0/1 relayed multicast DHCPv6 Solicit messages to 2001:db8:99:0::2 (SW1) instead of NMS1 (2001:db8:99:0::10).',
        verificationCommand: 'show ipv6 dhcp binding',
        verificationDeviceId: 'NMS1',
        debriefExplanation:
          'DHCPv6 clients send multicast requests to FF02::1:2, which stay link-local unless relayed by R2. The branch LAN interface forwarded those messages to SW1 (2001:db8:99:0::2) instead of the DHCPv6 server NMS1 (2001:db8:99:0::10). Replacing the relay destination with 2001:db8:99:0::10 allows pool BRANCH-V6 on NMS1 to issue IA_NA bindings again.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-nms1-dhcpv4-pool',
        description: 'Keep DHCPv4 pool BRANCH-LAN hosted on NMS1.',
        violationCheck: {
          type: 'section-absent',
          deviceId: 'NMS1',
          section: 'ip dhcp pool BRANCH-LAN',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-nms1-dhcpv6-pool',
        description: 'Keep DHCPv6 pool BRANCH-V6 hosted on NMS1.',
        violationCheck: {
          type: 'section-absent',
          deviceId: 'NMS1',
          section: 'ipv6 dhcp pool BRANCH-V6',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'no-local-dhcp-pool-r2',
        description: 'Do not create local DHCPv4 or DHCPv6 pools on branch router R2.',
        violationCheck: {
          type: 'any',
          checks: [
            {
              type: 'section-present',
              deviceId: 'R2',
              section: '^ip\\s+dhcp\\s+pool\\b',
            },
            {
              type: 'section-present',
              deviceId: 'R2',
              section: '^ipv6\\s+dhcp\\s+pool\\b',
            },
          ],
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Both pools remain active on NMS1 (10.99.0.10 / 2001:db8:99:0::10), so inspect the branch client-facing Layer 3 gateway interface on R2 (GigabitEthernet0/1).',
      'Check `show ip dhcp binding` and `show ipv6 dhcp binding` on NMS1, then inspect the running configuration under `interface GigabitEthernet0/1` on R2 and verify NMS1 interface addresses with `show ip interface brief` and `show ipv6 interface brief`.',
      'On R2 GigabitEthernet0/1, remove the forwarding targets pointing to SW1 (.2 / ::2) for both IPv4 and IPv6 relay directives and point both to NMS1 (10.99.0.10 and 2001:db8:99:0::10).',
    ],
  },
  {
    id: 'ts-enarsi-assurance-ts-l2',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['network-assurance-troubleshooting'],
    isCrossTopic: false,
    difficulty: 'exam',
    estimatedMinutes: 15,
    title: 'Assurance Collector Shows Zero Flows and Reachability Tracker Is Down',
    baseTopologyId: 'golden-assurance-auto',
    ticket: {
      scenario:
        'Operations reports two assurance alerts on core router R1: Catalyst Center (NMS1 at 10.99.0.10) is receiving zero traffic flow records from R1 GigabitEthernet0/1 even though local cache counters continue to increment, and the reachability object monitoring 10.99.0.10 remains stuck in Down state despite normal ICMP pings from R1 to 10.99.0.10.',
      reportedSymptoms: [
        'Catalyst Center (NMS1 at 10.99.0.10) receives zero exported flow records from R1.',
        'Local traffic cache counters on R1 continue to increment for GigabitEthernet0/1.',
        'Reachability tracker Track 10 on R1 remains in Down state.',
        'Direct ICMP echo pings from R1 to 10.99.0.10 succeed at 100%.',
      ],
      constraints: [
        'Preserve NetFlow Version 9 export protocol and UDP destination port 2055 on flow exporter FE-CATC.',
        'Keep flow monitor FM-NETFLOW applied inbound on R1 GigabitEthernet0/1.',
      ],
      successCriteria: [
        'Flow exporter FE-CATC on R1 sends NetFlow Version 9 records over UDP port 2055 to NMS1 (10.99.0.10).',
        'IP SLA operation 10 is active with return code OK and Track 10 transitions to Reachability is Up.',
      ],
      primaryDeviceIds: ['R1'],
    },
    faults: [
      {
        id: 'fault-netflow-exporter-dest',
        title: 'Flexible NetFlow Exporter Destination IP Targets Non-Existent Host',
        deviceIds: ['R1'],
        topicId: 'network-assurance-troubleshooting',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            section: 'flow exporter FE-CATC',
            match: '^destination\\s+10\\.99\\.0\\.10$',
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
              pattern: '^destination\\s+10\\.99\\.0\\.10$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'flow exporter FE-CATC',
              pattern: '^destination\\s+10\\.99\\.0\\.20$',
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
                match: '^\\s*Destination IP address:\\s+10\\.99\\.0\\.10$',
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
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%FLOW_EXPORTER-5-UP: Exporter FE-CATC resumed NetFlow v9 export to 10.99.0.10 UDP/2055',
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
          'Flow exporter FE-CATC on R1 sent records to 10.99.0.20 instead of Catalyst Center collector NMS1 (10.99.0.10).',
        verificationCommand: 'show flow exporter FE-CATC',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'Flexible NetFlow separates flow collection (record + monitor cache) from flow export (exporter). Because FM-NETFLOW remained attached to GigabitEthernet0/1, local cache counters incremented normally even while FE-CATC tried to export to 10.99.0.20, leaving NMS1 (10.99.0.10) with zero flows. Updating the exporter destination back to 10.99.0.10 while preserving NetFlow v9 and UDP 2055 restores telemetry export.',
      },
      {
        id: 'fault-ipsla-not-scheduled',
        title: 'IP SLA 10 Operation Is Defined but Not Scheduled',
        deviceIds: ['R1'],
        topicId: 'network-assurance-troubleshooting',
        configPatches: [
          {
            action: 'remove-line',
            deviceId: 'R1',
            match: '^ip\\s+sla\\s+schedule\\s+10\\s+life\\s+forever\\s+start-time\\s+now$',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'ip sla 10',
              pattern:
                '^icmp-echo\\s+10\\.99\\.0\\.10(?:\\s+source-interface\\s+(?:GigabitEthernet|Gi)0/0)?$',
            },
            {
              type: 'line-present',
              deviceId: 'R1',
              pattern:
                '^ip\\s+sla\\s+schedule\\s+10\\s+(?:life\\s+forever\\s+start-time\\s+now|start-time\\s+now\\s+life\\s+forever)$',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show ip sla summary$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\*10\\s+icmp-echo\\s+10\\.99\\.0\\.10\\b.*$',
                replace:
                  '^10          icmp-echo   10.99.0.10        -           Unknown     never',
              },
            ],
          },
          {
            deviceId: 'R1',
            commandPattern: '^show ip sla statistics$',
            mode: 'replace',
            output: `IPSLAs Latest Operation Statistics
IPSLA operation id: 10
        Latest RTT: No Connection/Busy/Timeout
Latest operation start time: No entry found
Latest operation return code: Unknown
Number of successes: 0
Number of failures: 0
Operation time to live: 3600 sec`,
          },
          {
            deviceId: 'R1',
            commandPattern: '^show track$',
            mode: 'replace',
            output: `Track 10
  IP SLA 10 reachability
  Reachability is Down
    1 change, last change 01:05:00
  Latest operation return code: Unknown`,
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message: '%TRACK-6-STATE: 10 ip sla 10 reachability Down -> Up',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'ip sla schedule 10 life forever start-time now',
            'end',
          ],
        },
        rootCause:
          'IP SLA operation 10 lacked an active schedule statement on R1, so probes never executed and Track 10 stayed Down with return code Unknown.',
        verificationCommand: 'show track',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'Defining an `ip sla` operation only creates the probe template; Cisco IOS does not execute probes until `ip sla schedule` activates it. Without the schedule, `show ip sla summary` marks operation 10 inactive (`^`), returning Unknown and forcing Track 10 into Down state despite healthy ICMP reachability. Scheduling operation 10 to start immediately with infinite lifetime immediately restores probe execution and Track 10 Up state.',
      },
    ],
    constraintChecks: [
      {
        id: 'preserve-netflow-v9',
        description: 'Preserve NetFlow Version 9 export protocol on flow exporter FE-CATC.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          section: 'flow exporter FE-CATC',
          pattern: '^export-protocol\\s+netflow-v9$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'preserve-netflow-udp-2055',
        description: 'Preserve UDP destination port 2055 on flow exporter FE-CATC.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          section: 'flow exporter FE-CATC',
          pattern: '^transport\\s+udp\\s+2055$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-flow-monitor-gi01',
        description: 'Keep flow monitor FM-NETFLOW applied inbound on R1 GigabitEthernet0/1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          section: 'interface GigabitEthernet0/1',
          pattern: '^ip\\s+flow\\s+monitor\\s+FM-NETFLOW\\s+input$',
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'Both issues are isolated to R1: inspect the Flexible NetFlow exporter settings separately from the local flow cache, and inspect IP SLA operational state feeding Track 10.',
      'Run `show flow exporter FE-CATC`, `show ip sla summary`, `show ip sla statistics`, and `show track` on R1, and compare the exporter destination and SLA status against R2.',
      'Update flow exporter FE-CATC so it targets NMS1 (10.99.0.10) while retaining NetFlow v9 and UDP 2055, and activate IP SLA operation 10 immediately with an infinite lifetime schedule.',
    ],
  },
  {
    id: 'ts-enarsi-catc-assurance-l1',
    labType: 'troubleshoot',
    certId: 'ccnp-enarsi',
    topicIds: ['catalyst-center-assurance'],
    isCrossTopic: false,
    difficulty: 'foundational',
    estimatedMinutes: 10,
    title: 'Catalyst Center Receives No Live CPU Metrics from R1',
    baseTopologyId: 'golden-assurance-auto',
    ticket: {
      scenario:
        'Catalyst Center Assurance (NMS1 at 10.99.0.10) reports that live five-second CPU utilization streaming metrics from core router R1 have stopped arriving. Switch SW1 continues streaming normally to NMS1, and HTTPS/REST and NETCONF management sessions as well as IP reachability on R1 remain operational.',
      reportedSymptoms: [
        'NMS1 Assurance dashboard shows no active live streaming feed for R1 subscription 101.',
        'SW1 continues delivering periodic CPU utilization updates to NMS1 without interruption.',
        'RESTCONF and NETCONF management services on R1 remain running and reachable.',
        'ICMP ping from R1 to 10.99.0.10 succeeds at 100%.',
      ],
      constraints: [
        'Keep YANG-push streaming with encode-kvgpb encoding enabled on R1 subscription 101.',
        'Keep NETCONF-YANG enabled on R1.',
      ],
      successCriteria: [
        'R1 Model-Driven Telemetry subscription 101 reaches Connected state to Catalyst Center receiver 10.99.0.10.',
        'Encoding remains encode-kvgpb, stream remains yang-push, and NETCONF-YANG stays enabled on R1.',
      ],
      primaryDeviceIds: ['R1', 'SW1'],
    },
    faults: [
      {
        id: 'fault-mdt-receiver-port',
        title: 'Model-Driven Telemetry Subscription 101 Uses Wrong gRPC Receiver Port',
        deviceIds: ['R1'],
        topicId: 'catalyst-center-assurance',
        configPatches: [
          {
            action: 'replace-line',
            deviceId: 'R1',
            section: 'telemetry ietf subscription 101',
            match:
              '^receiver\\s+ip\\s+address\\s+10\\.99\\.0\\.10\\s+57500\\s+protocol\\s+grpc-tcp$',
            value: 'receiver ip address 10.99.0.10 57400 protocol grpc-tcp',
          },
        ],
        resolutionChecks: {
          type: 'all',
          checks: [
            {
              type: 'line-present',
              deviceId: 'R1',
              section: 'telemetry ietf subscription 101',
              pattern:
                '^receiver\\s+ip\\s+address\\s+10\\.99\\.0\\.10\\s+57500\\s+protocol\\s+grpc-tcp$',
            },
            {
              type: 'line-absent',
              deviceId: 'R1',
              section: 'telemetry ietf subscription 101',
              pattern: '^receiver\\s+ip\\s+address\\s+10\\.99\\.0\\.10\\s+57400\\b',
            },
          ],
        },
        activeOutputOverrides: [
          {
            deviceId: 'R1',
            commandPattern: '^show telemetry ietf subscription all$',
            mode: 'patch-lines',
            linePatches: [
              {
                match: '^\\s*10\\.99\\.0\\.10\\s+57500\\s+grpc-tcp\\s+Connected$',
                replace:
                  '    10.99.0.10                               57400    grpc-tcp         Disconnected',
              },
            ],
          },
        ],
        syslogOnResolve: {
          deviceId: 'R1',
          message:
            '%MDT-5-RECEIVER_CONNECTED: Telemetry subscription 101 connected to receiver 10.99.0.10:57500 (grpc-tcp)',
        },
        fixCommands: {
          R1: [
            'configure terminal',
            'telemetry ietf subscription 101',
            'no receiver ip address 10.99.0.10 57400 protocol grpc-tcp',
            'receiver ip address 10.99.0.10 57500 protocol grpc-tcp',
            'end',
          ],
        },
        rootCause:
          'Model-Driven Telemetry subscription 101 on R1 targeted TCP port 57400 instead of the gRPC receiver port 57500 listened on by Catalyst Center (NMS1 at 10.99.0.10).',
        verificationCommand: 'show telemetry ietf subscription all',
        verificationDeviceId: 'R1',
        debriefExplanation:
          'Model-Driven Telemetry dial-out subscriptions require the exact IP address, transport protocol (`grpc-tcp`), and listening TCP port on Catalyst Center. While SW1 connected to 10.99.0.10 on port 57500, R1 dialed port 57400 and remained Disconnected. Removing the stale receiver statement and configuring port 57500 brings subscription 101 back to Connected while keeping `encode-kvgpb`, `yang-push`, and `netconf-yang` intact.',
      },
    ],
    constraintChecks: [
      {
        id: 'keep-mdt-encode-kvgpb',
        description: 'Keep encode-kvgpb encoding configured on R1 telemetry subscription 101.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          section: 'telemetry ietf subscription 101',
          pattern: '^encoding\\s+encode-kvgpb$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-mdt-yang-push',
        description: 'Keep stream yang-push configured on R1 telemetry subscription 101.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          section: 'telemetry ietf subscription 101',
          pattern: '^stream\\s+yang-push$',
        },
        penaltyMode: 'fail-lab',
      },
      {
        id: 'keep-netconf-yang',
        description: 'Keep NETCONF-YANG enabled on R1.',
        violationCheck: {
          type: 'line-absent',
          deviceId: 'R1',
          pattern: '^netconf-yang$',
        },
        penaltyMode: 'fail-lab',
      },
    ],
    progressiveHints: [
      'RESTCONF, NETCONF, and basic reachability are healthy; compare the Model-Driven Telemetry subscription receiver details on R1 with working switch SW1.',
      'Run `show telemetry ietf subscription all` on both R1 and SW1 and compare the receiver address, port, protocol, and connection state.',
      'Inside `telemetry ietf subscription 101` on R1, replace the dial-out receiver entry so it uses the same gRPC port as SW1 (57500) while preserving encode-kvgpb and yang-push.',
    ],
  },
];
