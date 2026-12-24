import type { LabIntegrationModule } from '@/types/lab';

export const EXT_INT_NETWORK_ASSURANCE_TROUBLESHOOTING: LabIntegrationModule[] = [
  {
    id: 'int-4-3x4-4-catcenter-ndp-pathtrace-avc',
    requiredMasteredTopicId: 'catalyst-center-assurance',
    requiredTopicTitle: 'Cisco Catalyst Center Assurance & Telemetry',
    requiredBlueprintCode: '4.4',
    applicableToTopicIds: ['network-assurance-troubleshooting'],
    title: 'Catalyst Center NDP `NBAR2` AVC NetFlow v9 (`UDP 6007`) & Dual-ISP Path Trace',
    summary:
      'Exports IOS-XE Flexible NetFlow v9 with `NBAR2` AVC application telemetry (`UDP 6007`) from `BRANCH-R1` to HQ Catalyst Center (`CATCENTER-1`), turning local flow monitors into centralized 0–10 Application Health scores, automated Issue correlation, and hop-by-hop Path Trace diagnostics across `ISP1-GW` and `ISP2-GW`.',
    topologyImpact:
      'Adds `CATCENTER-1` (`10.143.44.10/24`) to the right of HQ `SLA-RESP` (`10.143.44.1/24`), preserving telemetry reachability across both `ISP1-GW` and `ISP2-GW` while overlaying `NBAR2` AVC (`UDP 6007`) and Path Trace hops.',
    addedDevices: [
      {
        id: 'CATCENTER-1',
        hostname: 'CATCENTER-1',
        role: 'HQ Catalyst Center Assurance (NDP & Path Trace)',
        deviceType: 'server',
        platform: 'Cisco Catalyst Center 2.3.x',
        placementSide: 'right',
        baseConfig: [
          'hostname CATCENTER-1',
          '! eth0 10.143.44.10/24 (gw 10.143.44.1 via SLA-RESP)',
          '! NDP Collectors: NetFlow v9/AVC UDP 6007, gRPC MDT TCP 25103, Syslog UDP 514',
          '! NCP Path Trace: CEF/FIB, ARP, ACL-TRACE & Performance/AVC Overlays',
        ],
        protocols: ['CatCenter', 'NetFlow', 'NBAR2'],
        badge: {
          label: 'NDP 6007 + Path Trace',
          color: 'cyan',
        },
        stepCommands: [
          '! Assurance > Health > Application: Inspect NBAR2 AVC Health Scores fed via UDP 6007',
          '! Tools > Path Trace: Run forward & reverse 5-tuple trace BRANCH-R1 <-> SLA-RESP with AVC overlay',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-4-3-catc-hq',
        source: 'SLA-RESP',
        target: 'CATCENTER-1',
        targetIntf: 'eth0',
        subnet: '10.143.44.0/24',
        sourceIp: '10.143.44.1',
        targetIp: '10.143.44.10',
        linkType: 'ethernet',
        overlay: {
          protocolBadge: 'NetFlow v9 6007 / MDT 25103',
          color: 'cyan',
          highlight: true,
        },
      },
    ],
    addedLinkOverlays: [
      {
        source: 'BRANCH-R1',
        target: 'ISP1-GW',
        protocolBadge: 'NBAR2 AVC -> UDP 6007',
        color: 'cyan',
        highlight: true,
      },
      {
        source: 'ISP1-GW',
        target: 'SLA-RESP',
        protocolBadge: 'Path Trace + AVC Hop',
        color: 'emerald',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      {
        device: 'BRANCH-R1',
        label: 'NBAR2 + NFv9 6007',
        color: 'cyan',
      },
      {
        device: 'SLA-RESP',
        label: 'HQ Telemetry Gateway',
        color: 'emerald',
      },
    ],
    configSnippets: [
      {
        device: 'BRANCH-R1',
        commands: [
          'flow record DNAC_AVC_REC',
          ' match ipv4 protocol',
          ' match ipv4 source address',
          ' match ipv4 destination address',
          ' match transport source-port',
          ' match transport destination-port',
          ' match application name',
          ' collect counter bytes long',
          ' collect counter packets long',
          ' collect timestamp absolute first',
          ' collect timestamp absolute last',
          '!',
          'flow exporter DNAC_NDP_EXP',
          ' destination 10.143.44.10',
          ' source Loopback0',
          ' transport udp 6007',
          ' export-protocol netflow-v9',
          ' template data timeout 60',
          ' option application-table timeout 60',
          '!',
          'flow monitor DNAC_AVC_MON',
          ' exporter DNAC_NDP_EXP',
          ' record DNAC_AVC_REC',
          ' cache timeout active 60',
          ' cache timeout inactive 15',
          '!',
          'interface GigabitEthernet0/0',
          ' ip nbar protocol-discovery',
          ' ip flow monitor DNAC_AVC_MON input',
          ' ip flow monitor DNAC_AVC_MON output',
        ],
      },
      {
        device: 'SLA-RESP',
        commands: [
          'netconf-yang',
          'ip route 10.0.0.1 255.255.255.255 172.16.10.1',
          'ip route 10.0.0.1 255.255.255.255 172.16.20.1 250',
        ],
      },
    ],
    verificationCommands: [
      'show flow exporter DNAC_NDP_EXP statistics',
      'show flow monitor DNAC_AVC_MON cache',
      'show ip nbar protocol-discovery',
      'show ip cef 10.143.44.10 detail',
    ],
    troubleshootingTwist:
      'After IP SLA fails `BRANCH-R1` over from `ISP1-GW` to `ISP2-GW` via out-of-band CLI or tracked route change, Catalyst Center Path Trace continues rendering the stale `ISP1-GW` path until an Inventory Resync runs; meanwhile, exporting to `UDP 2055` instead of `UDP 6007`, omitting `option application-table`, or drifting NTP clocks leaves Application Health at Health Score `0` (`No Data`) or places flows into the wrong Network Time Travel window.',
  },
];
