import type { LabIntegrationModule } from '@/types/lab';

export const EXT_INT_ROUTE_MAPS_PBR: LabIntegrationModule[] = [
  {
    id: 'int-1-2x4-4-pathtrace-pbr-acl-verify',
    requiredMasteredTopicId: 'catalyst-center-assurance',
    requiredTopicTitle: 'Cisco Catalyst Center Assurance & Telemetry',
    requiredBlueprintCode: '4.4',
    applicableToTopicIds: ['route-maps-pbr'],
    title: 'Catalyst Center 5-Tuple Path Trace & ACL-TRACE Verification of PBR Steering',
    summary:
      'Connects Cisco Catalyst Center (`CATC-ASSUR`) to R2-PBR-Edge over `10.124.20.0/30` to ingest gRPC MDT (`TCP 25103`) and NetFlow v9 (`UDP 6007`), enabling 5-tuple Path Trace with `ACL-TRACE` overlays to verify hop-by-hop PBR steering over R3-Fiber-ISP versus RIB fallback.',
    topologyImpact:
      'Adds `CATC-ASSUR` (`10.124.20.2/30`) above R2-PBR-Edge (`placementSide: top`) with NETCONF/MDT telemetry links and highlights the 5-tuple `ACL-TRACE` forwarding path across `R1-Campus-SW -> R2-PBR-Edge -> R3-Fiber-ISP`.',
    addedDevices: [
      {
        id: 'CATC-ASSUR',
        hostname: 'CATC-ASSUR',
        role: 'Catalyst Center Assurance (NCP/NDP)',
        deviceType: 'server',
        platform: 'Cisco Catalyst Center 2.3.x',
        loopbackIp: '10.254.24.50/32',
        placementSide: 'top',
        baseConfig: [
          'hostname CATC-ASSUR',
          'interface eth0',
          ' ip address 10.124.20.2 255.255.255.252',
          ' no shutdown',
        ],
        protocols: ['MDT', 'NETCONF', 'NetFlow'],
        badge: {
          label: 'Path Trace / NDP',
          color: 'blue',
        },
        stepCommands: [
          '! Catalyst Center Assurance: Tools > Path Trace',
          '! Source: 10.10.10.10 (TCP ephemeral) -> Dest: 198.51.100.10 (TCP 443)',
          '! Enable Overlays: INTERFACE-STATS, ACL-TRACE, QOS-STATS',
          '! Run Reverse Trace: 198.51.100.10 -> 10.10.10.10 to audit return asymmetry',
        ],
      },
    ],
    addedLinks: [
      {
        id: 'l-int-1-2-catc-r2',
        source: 'r2',
        target: 'CATC-ASSUR',
        targetIntf: 'eth0',
        subnet: '10.124.20.0/30',
        sourceIp: '10.124.20.1',
        targetIp: '10.124.20.2',
        linkType: 'ethernet',
        overlay: {
          protocolBadge: 'MDT 25103 / NF 6007',
          color: 'blue',
          highlight: true,
        },
      },
    ],
    addedLinkOverlays: [
      {
        source: 'r1',
        target: 'r2',
        protocolBadge: '5-Tuple Path Trace',
        color: 'cyan',
        highlight: true,
      },
      {
        source: 'r2',
        target: 'r3',
        protocolBadge: 'ACL-TRACE PBR Steer',
        color: 'emerald',
        highlight: true,
      },
    ],
    addedNodeBadges: [
      {
        device: 'r1',
        label: 'NCP Managed SW',
        color: 'cyan',
      },
      {
        device: 'r2',
        label: 'PBR + MDT 25103',
        color: 'blue',
      },
    ],
    configSnippets: [
      {
        device: 'r2',
        commands: [
          'netconf-yang',
          '!',
          'flow exporter dnac_exporter',
          ' destination 10.124.20.2',
          ' transport udp 6007',
          ' export-protocol netflow-v9',
          '!',
          'telemetry ietf subscription 101',
          ' encoding encode-kvgpb',
          ' filter xpath /process-cpu-ios-xe-oper:cpu-usage',
          ' stream yang-push',
          ' update-policy periodic 3000',
          ' receiver ip address 10.124.20.2 25103 protocol grpc-tls',
          '!',
          'logging host 10.124.20.2',
          'ntp server 10.124.20.2',
        ],
      },
      {
        device: 'r1',
        commands: [
          'netconf-yang',
          'ip route 10.124.20.0 255.255.255.252 10.10.12.2',
          'logging host 10.124.20.2',
          'ntp server 10.124.20.2',
        ],
      },
    ],
    verificationCommands: [
      'show telemetry connection all',
      'show flow exporter statistics',
      'show ip policy',
      'show ip cef 198.51.100.10 detail',
    ],
    troubleshootingTwist:
      'After editing a PBR `route-map` sequence or ACL directly via SSH on R2-PBR-Edge, Catalyst Center Path Trace displays the stale pre-change path from cached NCP inventory until an Inventory Resync runs—and omitting Layer 4 ports or skipping a reverse (`Dst -> Src`) trace hides `ACL-TRACE` denies and asymmetric return drops through R4-Backup-ISP.',
  },
];
