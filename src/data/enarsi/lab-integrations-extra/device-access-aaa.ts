import type { LabIntegrationModule } from '@/types/lab';

export const EXT_INT_DEVICE_ACCESS_AAA: LabIntegrationModule[] = [
  {
    id: 'int-3-1x4-4-ise-pxgrid-assurance-aaa',
    requiredMasteredTopicId: 'catalyst-center-assurance',
    requiredTopicTitle: 'Cisco Catalyst Center Assurance & Telemetry',
    requiredBlueprintCode: '4.4',
    applicableToTopicIds: ['device-access-aaa'],
    title: 'Catalyst Center pxGrid (`TCP 8910`) & MDT (`TCP 25103`) AAA Correlation',
    summary:
      'Connects `ISE-TACACS` to Catalyst Center (`CATCENTER-1`) over `pxGrid` (`TCP 8910`) while streaming IOS-XE gRPC-TLS MDT (`TCP 25103`) and Syslog (`UDP 514`) from `EDGE-R1` and `CORE-SW1`, correlating TACACS+ server-group timeouts, shared-secret mismatches, and VTY authentication failures inside Device 360 Assurance timelines.',
    topologyImpact:
      'Adds `CATCENTER-1` (`10.131.44.10/24`) below `CORE-SW1` (`10.131.44.1/24`), enabling `pxGrid` (`TCP 8910`) context enrichment from `ISE-TACACS` and gRPC-TLS MDT (`TCP 25103`) ingestion from `EDGE-R1` and `CORE-SW1`.',
    addedDevices: [
      {
        id: 'CATCENTER-1',
        hostname: 'CATCENTER-1',
        role: 'Catalyst Center Assurance (NCP/NDP)',
        deviceType: 'server',
        platform: 'Cisco Catalyst Center 2.3.x',
        placementSide: 'bottom',
        baseConfig: [
          'hostname CATCENTER-1',
          '! eth0 10.131.44.10/24 (gw 10.131.44.1 via CORE-SW1)',
          '! pxGrid client -> ISE-TACACS 10.10.50.10 TCP 8910',
          '! NDP collectors: gRPC MDT TCP 25103, Syslog UDP 514, SNMP UDP 162',
        ],
        protocols: ['CatCenter', 'pxGrid', 'MDT'],
        badge: {
          label: 'NDP + pxGrid 8910',
          color: 'cyan',
        },
        stepCommands: [
          '! System > Settings > Authentication & Policy Servers: Bind ISE-TACACS (10.10.50.10) over pxGrid TCP 8910',
          '! Provision > Inventory > Telemetry: Push DNAC-CA, gRPC MDT (TCP 25103) and Syslog (UDP 514) to EDGE-R1 & CORE-SW1',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-3-1-catc-sw1',
        source: 'CORE-SW1',
        target: 'CATCENTER-1',
        targetIntf: 'eth0',
        subnet: '10.131.44.0/24',
        sourceIp: '10.131.44.1',
        targetIp: '10.131.44.10',
        linkType: 'ethernet',
        overlay: {
          protocolBadge: 'MDT 25103 / pxGrid 8910',
          color: 'cyan',
          highlight: true,
        },
      },
    ],
    addedLinkOverlays: [
      {
        source: 'CORE-SW1',
        target: 'ISE-TACACS',
        protocolBadge: 'pxGrid TCP 8910',
        color: 'violet',
        highlight: true,
      },
      {
        source: 'CORE-SW1',
        target: 'EDGE-R1',
        protocolBadge: 'MDT 25103 + Syslog 514',
        color: 'cyan',
        highlight: false,
      },
    ],
    addedNodeBadges: [
      {
        device: 'ISE-TACACS',
        label: 'pxGrid Node (TCP 8910)',
        color: 'violet',
      },
      {
        device: 'EDGE-R1',
        label: 'Device 360 + AAA Audit',
        color: 'cyan',
      },
    ],
    configSnippets: [
      {
        device: 'EDGE-R1',
        commands: [
          'netconf-yang',
          'telemetry ietf subscription 101',
          ' encoding encode-kvgpb',
          ' filter xpath /aaa-ios-xe-oper:aaa-data/aaa-users',
          ' source-address 10.0.0.1',
          ' stream yang-push',
          ' update-policy on-change',
          ' receiver ip address 10.131.44.10 25103 protocol grpc-tls',
          '!',
          'logging host 10.131.44.10',
          'logging trap informational',
          'aaa authentication login VTY_AUTH group TACACS_GRP local',
          'aaa accounting commands 15 default start-stop group TACACS_GRP',
        ],
      },
      {
        device: 'CORE-SW1',
        commands: [
          'ip access-list extended ACL_MGMT_ASSURANCE',
          ' permit tcp host 10.131.44.10 host 10.10.50.10 eq 8910',
          ' permit tcp 10.0.0.0 0.0.0.255 host 10.131.44.10 eq 25103',
          ' permit udp 10.0.0.0 0.0.0.255 host 10.131.44.10 eq 514',
          ' permit tcp host 10.131.44.10 10.0.0.0 0.0.0.255 eq 830',
        ],
      },
    ],
    verificationCommands: [
      'show telemetry connection all',
      'show telemetry ietf subscription all',
      'show crypto pki certificates DNAC-CA',
      'show tacacs',
    ],
    troubleshootingTwist:
      '`EDGE-R1` remains `Managed` in Catalyst Center Inventory and TACACS+ logins still authenticate against `ISE-TACACS`, yet `Device 360` displays Health Score `0` (grey) or omits username and AAA failure context because `CORE-SW1` drops outbound `TCP 25103` gRPC-TLS MDT, the `DNAC-CA` trustpoint was never pushed, or `ISE-TACACS` `pxGrid` (`TCP 8910`) certificate trust broke—leaving NCP inventory online while NDP Assurance and Event Viewer remain blind.',
  },
];
