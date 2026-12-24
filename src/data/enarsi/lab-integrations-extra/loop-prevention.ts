import type { LabIntegrationModule } from '@/types/lab';

export const EXT_INT_LOOP_PREVENTION: LabIntegrationModule[] = [
  {
    id: 'int-1-3x1-4-twoway-redist-feedback',
    requiredMasteredTopicId: 'route-redistribution',
    requiredTopicTitle: 'Route Redistribution',
    requiredBlueprintCode: '1.4',
    applicableToTopicIds: ['loop-prevention'],
    title: 'Dual-ASBR Two-Way OSPF/EIGRP Redistribution Feedback & Tag Containment',
    summary:
      'Hardens mutual two-way redistribution across R2-ASBR-Top and R3-ASBR-Bot with explicit OSPF `subnets`, EIGRP 5-tuple seed metrics, and symmetric tag-and-deny route-maps (`tag 100` for EIGRP origins, `tag 110` for OSPF origins) to block cross-ASBR route re-injection.',
    topologyImpact:
      'Applies symmetric tag-stamping and tag-denial redistribution boundaries across both `R2-ASBR-Top` and `R3-ASBR-Bot` linking EIGRP AS 100 (`172.20.10.0/24`) with OSPF Area 0 (`192.168.50.0/24`).',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r2',
        target: 'r4',
        protocolBadge: 'Tag 100 / Deny 110',
        color: 'amber',
        highlight: true,
      },
      {
        source: 'r3',
        target: 'r4',
        protocolBadge: 'Tag 100 / Deny 110',
        color: 'amber',
        highlight: true,
      },
      {
        source: 'r1',
        target: 'r2',
        protocolBadge: 'Tag 110 / Deny 100',
        color: 'cyan',
      },
      {
        source: 'r1',
        target: 'r3',
        protocolBadge: 'Tag 110 / Deny 100',
        color: 'cyan',
      },
    ],
    addedNodeBadges: [
      {
        device: 'r2',
        label: '2-Way Tag ASBR',
        color: 'amber',
      },
      {
        device: 'r3',
        label: '2-Way Tag ASBR',
        color: 'amber',
      },
    ],
    configSnippets: [
      {
        device: 'r2',
        commands: [
          'route-map RM_EIGRP_TO_OSPF deny 10',
          ' match tag 110',
          'route-map RM_EIGRP_TO_OSPF permit 20',
          ' set tag 100',
          ' set metric-type type-1',
          '!',
          'route-map RM_OSPF_TO_EIGRP deny 10',
          ' match tag 100',
          'route-map RM_OSPF_TO_EIGRP permit 20',
          ' set tag 110',
          '!',
          'router ospf 1',
          ' redistribute eigrp 100 subnets route-map RM_EIGRP_TO_OSPF',
          '!',
          'router eigrp 100',
          ' redistribute ospf 1 metric 100000 10 255 1 1500 route-map RM_OSPF_TO_EIGRP',
        ],
      },
      {
        device: 'r3',
        commands: [
          'route-map RM_EIGRP_TO_OSPF deny 10',
          ' match tag 110',
          'route-map RM_EIGRP_TO_OSPF permit 20',
          ' set tag 100',
          ' set metric-type type-1',
          '!',
          'route-map RM_OSPF_TO_EIGRP deny 10',
          ' match tag 100',
          'route-map RM_OSPF_TO_EIGRP permit 20',
          ' set tag 110',
          '!',
          'router ospf 1',
          ' redistribute eigrp 100 subnets route-map RM_EIGRP_TO_OSPF',
          '!',
          'router eigrp 100',
          ' redistribute ospf 1 metric 100000 10 255 1 1500 route-map RM_OSPF_TO_EIGRP',
        ],
      },
    ],
    verificationCommands: [
      'show ip ospf database external 172.20.10.0',
      'show ip eigrp topology 192.168.50.0/24',
      'show route-map',
    ],
    troubleshootingTwist:
      "Omitting the trailing `permit 20` sequence after `deny 10` (`match tag 110`) triggers the route-map implicit `deny any` and drops all native untagged prefixes (`172.20.10.0/24`), while leaving `route-map RM_EIGRP_TO_OSPF` off R3-ASBR-Bot leaks `External Route Tag: 0` Type-5 LSAs that bypass R2-ASBR-Top's `match tag 100` guard and feed routes back into EIGRP.",
  },
];
