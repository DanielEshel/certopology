import type { LabIntegrationModule } from '@/types/lab';

export const EXT_INT_AD_ROUTE_SELECTION: LabIntegrationModule[] = [
  {
    id: 'int-1-1x1-10-static-bfd-floating-ad',
    requiredMasteredTopicId: 'bfd-operations',
    requiredTopicTitle: 'Bidirectional Forwarding Detection (BFD)',
    requiredBlueprintCode: '1.10',
    applicableToTopicIds: ['ad-route-selection'],
    title: 'Single-Hop Static BFD Failover to Floating Backup Static (AD 250)',
    summary:
      "Binds R1-Core's primary static route (AD 1) toward R2-WAN-EIGRP to a 50 ms × 3 single-hop BFD Echo session (`ip route static bfd`), withdrawing the route in ~150 ms upon silent L2 forwarding loss so the AD 250 floating static route via R3-WAN-OSPF installs immediately.",
    topologyImpact:
      'Overlays single-hop BFD Echo (`UDP 3785`) and Control (`UDP 3784`) monitoring on `R1-Core <-> R2-WAN-EIGRP` (`10.12.0.0/30`) protecting failover to the AD 250 backup path across `R1-Core <-> R3-WAN-OSPF` (`10.13.0.0/30`).',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r1',
        target: 'r2',
        protocolBadge: 'BFD 50msx3 (AD 1)',
        color: 'cyan',
        highlight: true,
      },
      {
        source: 'r1',
        target: 'r3',
        protocolBadge: 'Float Static AD 250',
        color: 'amber',
      },
    ],
    addedNodeBadges: [
      {
        device: 'r1',
        label: 'Static BFD + Float',
        color: 'cyan',
      },
      {
        device: 'r2',
        label: 'BFD Echo Peer',
        color: 'cyan',
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'ip cef',
          '!',
          'bfd-template single-hop BFD_STATIC_SH',
          ' interval min-tx 50 min-rx 50 multiplier 3',
          ' echo',
          '!',
          'interface GigabitEthernet1',
          ' bfd template BFD_STATIC_SH',
          '!',
          'ip route static bfd GigabitEthernet1 10.12.0.2',
          'ip route 10.50.10.0 255.255.255.0 GigabitEthernet1 10.12.0.2',
          'ip route 10.50.10.0 255.255.255.0 GigabitEthernet2 10.13.0.2 250',
        ],
      },
      {
        device: 'r2',
        commands: [
          'ip cef',
          '!',
          'bfd-template single-hop BFD_STATIC_SH',
          ' interval min-tx 50 min-rx 50 multiplier 3',
          ' echo',
          '!',
          'interface GigabitEthernet1',
          ' bfd template BFD_STATIC_SH',
          '!',
          'router eigrp 100',
          ' bfd interface GigabitEthernet1',
        ],
      },
    ],
    verificationCommands: [
      'show bfd neighbors details',
      'show ip route static',
      'show ip cef 10.50.10.0/24',
    ],
    troubleshootingTwist:
      'If `ip route 10.50.10.0 255.255.255.0 10.12.0.2` omits `GigabitEthernet1` or `ip route static bfd GigabitEthernet1 10.12.0.2` is missing, Static never registers as a BFD client—so a silent L2 drop leaves Gi1 `up/up`, keeping the dead AD 1 route in the RIB and blocking the AD 250 floating static route from installing.',
  },
  {
    id: 'int-1-1x1-4-ad-110-vs-170-redist',
    requiredMasteredTopicId: 'route-redistribution',
    requiredTopicTitle: 'Route Redistribution',
    requiredBlueprintCode: '1.4',
    applicableToTopicIds: ['ad-route-selection'],
    title: 'OSPF External AD 110 vs. EIGRP D EX AD 170 Redistribution Alignment',
    summary:
      'Eliminates AD-inversion suboptimal forwarding during mutual EIGRP/OSPF redistribution by tuning `distance ospf external 175` on R1-Core and R4-Edge-BGP so native EIGRP `D EX` routes (AD 170) retain RIB ownership over redistributed OSPF `O E2` paths (default AD 110).',
    topologyImpact:
      'Raises OSPF external AD from `110` to `175` on R1-Core and R4-Edge-BGP while preserving intra/inter-area OSPF at AD `110`, restoring primary RIB selection for `10.50.10.0/24` across the EIGRP WAN path (`R1-Core -> R2-WAN-EIGRP -> R4-Edge-BGP`).',
    addedDevices: [],
    addedLinks: [],
    addedLinkOverlays: [
      {
        source: 'r1',
        target: 'r2',
        protocolBadge: 'D EX (AD 170 Wins)',
        color: 'emerald',
        highlight: true,
      },
      {
        source: 'r1',
        target: 'r3',
        protocolBadge: 'O E2 Tuned AD 175',
        color: 'rose',
      },
    ],
    addedNodeBadges: [
      {
        device: 'r1',
        label: 'OSPF Ext AD 175',
        color: 'emerald',
      },
      {
        device: 'r4',
        label: 'BGP->EIGRP/OSPF',
        color: 'rose',
      },
    ],
    configSnippets: [
      {
        device: 'r1',
        commands: [
          'route-map RM_EIGRP_TO_OSPF deny 10',
          ' match tag 110',
          'route-map RM_EIGRP_TO_OSPF permit 20',
          ' set tag 100',
          '!',
          'route-map RM_OSPF_TO_EIGRP deny 10',
          ' match tag 100',
          'route-map RM_OSPF_TO_EIGRP permit 20',
          ' set tag 110',
          '!',
          'router ospf 1',
          ' redistribute eigrp 100 subnets route-map RM_EIGRP_TO_OSPF',
          ' distance ospf external 175',
          '!',
          'router eigrp 100',
          ' redistribute ospf 1 metric 100000 10 255 1 1500 route-map RM_OSPF_TO_EIGRP',
        ],
      },
      {
        device: 'r4',
        commands: [
          'router ospf 1',
          ' redistribute bgp 65001 subnets',
          ' distance ospf external 175',
          '!',
          'router eigrp 100',
          ' redistribute bgp 65001 metric 100000 10 255 1 1500',
        ],
      },
    ],
    verificationCommands: [
      'show ip route 10.50.10.0',
      'show ip protocols | section ospf|eigrp',
      'show ip ospf database external 10.50.10.0',
    ],
    troubleshootingTwist:
      "Configuring broad `distance 175` instead of `distance ospf external 175` degrades native intra-area (`O`) and inter-area (`O IA`) OSPF routes alongside externals, whereas omitting AD tuning entirely lets `O E2` (AD 110) beat `D EX` (AD 170) in R1-Core's RIB even when symmetric route tags are applied.",
  },
];
