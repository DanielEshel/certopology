import type { LabIntegrationModule } from '@/types/lab';

export const EXT_INT_DEVICE_MANAGEMENT: LabIntegrationModule[] = [
  {
    id: 'int-4-1x4-4-catcenter-netconf-mdt',
    requiredMasteredTopicId: 'catalyst-center-assurance',
    requiredTopicTitle: 'Cisco Catalyst Center Assurance & Telemetry',
    requiredBlueprintCode: '4.4',
    applicableToTopicIds: ['device-management'],
    title: 'Catalyst Center Automated NETCONF (`TCP 830`) & `VRF MGMT` MDT Provisioning',
    summary:
      'Attaches `CATCENTER-1` to the out-of-band management fabric via `SW1-DIST` to automate SNMPv3 `authPriv`, Syslog, authenticated NTPv4, `DNAC-CA` trustpoint enrollment, and gRPC-TLS Model-Driven Telemetry (`TCP 25103`) over NETCONF (`TCP 830`), immediately surfacing `VRF MGMT` source-interface or credential drift as Assurance Issues.',
    topologyImpact:
      'Adds `CATCENTER-1` (`10.141.44.10/24`) above `SW1-DIST` (`10.141.44.1/24`) and overlays `VRF MGMT` gRPC-TLS (`TCP 25103`) and NETCONF (`TCP 830`) flows across `R1-EDGE` <-> `SW1-DIST`.',
    addedDevices: [
      {
        id: 'CATCENTER-1',
        hostname: 'CATCENTER-1',
        role: 'Catalyst Center Controller (NCP/NDP)',
        deviceType: 'server',
        platform: 'Cisco Catalyst Center 2.3.x',
        placementSide: 'top',
        baseConfig: [
          'hostname CATCENTER-1',
          '! eth0 10.141.44.10/24 (gw 10.141.44.1 via SW1-DIST)',
          '! NCP Push: NETCONF TCP 830, SSH TCP 22, SNMPv3 authPriv UDP 161',
          '! NDP Ingest: gRPC-TLS MDT TCP 25103, Syslog UDP 514, SNMP Traps UDP 162',
        ],
        protocols: ['CatCenter', 'NETCONF', 'MDT'],
        badge: {
          label: 'NCP 830 / NDP 25103',
          color: 'cyan',
        },
        stepCommands: [
          '! Design > Network Settings > Telemetry: Configure SNMPv3, Syslog, NTP 10.250.0.10 & DNAC-CA',
          '! Provision > Inventory > Actions > Telemetry > Update Telemetry Settings',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-4-1-catc-sw1',
        source: 'SW1-DIST',
        target: 'CATCENTER-1',
        targetIntf: 'eth0',
        subnet: '10.141.44.0/24',
        sourceIp: '10.141.44.1',
        targetIp: '10.141.44.10',
        linkType: 'ethernet',
        overlay: {
          protocolBadge: 'NETCONF 830 / MDT 25103',
          color: 'cyan',
          highlight: true,
        },
      },
    ],
    addedLinkOverlays: [
      {
        source: 'R1-EDGE',
        target: 'SW1-DIST',
        protocolBadge: 'VRF MGMT gRPC-TLS 25103',
        color: 'cyan',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      {
        device: 'R1-EDGE',
        label: 'DNAC-CA + NETCONF 830',
        color: 'cyan',
      },
      {
        device: 'SW1-DIST',
        label: 'OOB Transit + SNMPv3',
        color: 'blue',
      },
    ],
    configSnippets: [
      {
        device: 'R1-EDGE',
        commands: [
          'netconf-yang',
          'telemetry ietf subscription 101',
          ' encoding encode-kvgpb',
          ' filter xpath /interfaces-ios-xe-oper:interfaces/interface/statistics',
          ' source-vrf MGMT',
          ' source-address 10.250.0.1',
          ' stream yang-push',
          ' update-policy periodic 3000',
          ' receiver ip address 10.141.44.10 25103 protocol grpc-tls',
          '!',
          'snmp-server source-interface informs GigabitEthernet0/0',
          'snmp-server host 10.141.44.10 vrf MGMT version 3 priv NMS_USER',
          'logging host 10.141.44.10 vrf MGMT',
          'logging source-interface GigabitEthernet0/0',
          'ntp server vrf MGMT 10.250.0.10 key 1 prefer',
        ],
      },
      {
        device: 'SW1-DIST',
        commands: [
          'ip routing',
          'netconf-yang',
          'snmp-server group CATC_GRP v3 priv',
          'logging host 10.141.44.10',
        ],
      },
    ],
    verificationCommands: [
      'show telemetry connection all',
      'show telemetry ietf subscription all',
      'show crypto pki certificates DNAC-CA',
      'show netconf-yang sessions',
    ],
    troubleshootingTwist:
      'After Catalyst Center pushes site telemetry settings, `R1-EDGE` reports `Managed` via SNMPv3 in `VRF MGMT`, yet `Device 360` stays stuck at Health Score `0` (`No Data`) with `show telemetry connection all` trapped in `Connecting` because `source-vrf MGMT` was omitted from `telemetry ietf subscription 101` (forcing the `TCP 25103` route lookup into the global RIB) or `DNAC-CA` PKI enrollment failed.',
  },
  {
    id: 'int-4-1x4-3-syslog-ntp-ipsla-netflow',
    requiredMasteredTopicId: 'network-assurance-troubleshooting',
    requiredTopicTitle: 'Network Assurance: IP SLA, NetFlow & Debugs',
    requiredBlueprintCode: '4.3',
    applicableToTopicIds: ['device-management'],
    title: 'NTPv4 & Syslog Timestamp Correlation for IP SLA Tracking, IPFIX & Conditional Debugs',
    summary:
      'Binds `R1-EDGE` IP SLA reachability tracking, Flexible NetFlow IPFIX export (`UDP 4739` in `VRF MGMT`), and conditional debugging to millisecond-timestamped Syslog (`SYSLOG-SRV`) and authenticated Stratum-1 NTPv4 (`NTP-STRATUM1`), ensuring `%TRACK-6-STATE` failover logs align cleanly with exported flow records on `SNMP-NMS`.',
    topologyImpact:
      'Overlays VRF-aware IPFIX (`UDP 4739`), IP SLA probes, and millisecond-stamped `%TRACK-6-STATE` Syslog streams across the existing `R1-EDGE` <-> `SW1-DIST` <-> `SNMP-NMS`/`SYSLOG-SRV` management fabric without adding new devices.',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'R1-EDGE',
        target: 'SW1-DIST',
        protocolBadge: 'IPFIX 4739 + IP SLA Track',
        color: 'emerald',
        highlight: true,
      },
      {
        source: 'SNMP-NMS',
        target: 'SW1-DIST',
        protocolBadge: 'IPFIX Flow Collector',
        color: 'amber',
        highlight: true,
      },
      {
        source: 'SYSLOG-SRV',
        target: 'SW1-DIST',
        protocolBadge: '%TRACK-6-STATE Syslog',
        color: 'violet',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      {
        device: 'R1-EDGE',
        label: 'IP SLA + IPFIX + Cond Debug',
        color: 'emerald',
      },
      {
        device: 'NTP-STRATUM1',
        label: 'Synced UNIX Secs Clock',
        color: 'blue',
      },
    ],
    configSnippets: [
      {
        device: 'R1-EDGE',
        commands: [
          'service timestamps log datetime msec localtime show-timezone',
          'service timestamps debug datetime msec localtime show-timezone',
          'no logging console',
          'logging buffered 65536 informational',
          'logging host 10.250.0.30 vrf MGMT',
          '!',
          'ip sla 10',
          ' icmp-echo 10.250.0.10 source-interface GigabitEthernet0/0',
          ' vrf MGMT',
          ' frequency 5',
          'ip sla schedule 10 life forever start-time now',
          'track 10 ip sla 10 reachability',
          ' delay down 10 up 15',
          '!',
          'flow exporter EXP_MGMT_IPFIX',
          ' destination 10.250.0.20 vrf MGMT',
          ' source GigabitEthernet0/0',
          ' transport udp 4739',
          ' export-protocol ipfix',
          ' template data timeout 60',
          'flow monitor MON_MGMT_FLOW',
          ' exporter EXP_MGMT_IPFIX',
          ' record netflow ipv4 original-input',
          ' cache timeout active 60',
          'interface GigabitEthernet0/0',
          ' ip flow monitor MON_MGMT_FLOW input',
        ],
      },
    ],
    verificationCommands: [
      'show ntp status',
      'show track 10',
      'show flow exporter EXP_MGMT_IPFIX statistics',
      'show debug condition',
    ],
    troubleshootingTwist:
      '`R1-EDGE` increments `Flows added` in `show flow monitor MON_MGMT_FLOW statistics` while `SNMP-NMS` receives zero IPFIX packets because `destination 10.250.0.20` omitted `vrf MGMT`; meanwhile, losing authenticated NTPv4 sync with `NTP-STRATUM1` skews exported `UNIX Secs` away from `%TRACK-6-STATE` Syslog entries on `SYSLOG-SRV`, and a leftover `debug condition vrf MGMT` silently hides global-table debug events.',
  },
];
