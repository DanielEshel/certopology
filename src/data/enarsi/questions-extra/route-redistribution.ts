import type { QuizQuestion } from '@/types';

export const ENARSI_EXTRA_ROUTE_REDISTRIBUTION: QuizQuestion[] = [
  {
    id: "enarsi-ext-redist-001",
    certId: "ccnp-enarsi",
    topicId: "route-redistribution",
    sectionId: "route-redistribution-s5",
    conceptTag: "redist-symmetric-route-map-implicit-deny",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Hard",
    prompt: "Review the mutual redistribution configuration deployed on boundary router R1. OSPF prefixes reach the EIGRP domain tagged 110, but R1 originates zero Type-5 LSAs for native EIGRP subnets. Which CLI change resolves the issue while preserving symmetric loop prevention?",
    cliSnippet: "route-map RM_EIGRP_TO_OSPF deny 10\n match tag 110\n!\nroute-map RM_OSPF_TO_EIGRP deny 10\n match tag 90\nroute-map RM_OSPF_TO_EIGRP permit 20\n set tag 110\n!\nrouter ospf 1\n redistribute eigrp 100 subnets route-map RM_EIGRP_TO_OSPF\n!\nrouter eigrp 100\n redistribute ospf 1 metric 100000 100 255 1 1500 route-map RM_OSPF_TO_EIGRP",
    options: [
      {
        id: "a",
        text: "Append match internal external 1 external 2 to redistribute eigrp 100 subnets under router ospf 1 to permit EIGRP subnets."
      },
      {
        id: "b",
        text: "Add route-map RM_EIGRP_TO_OSPF permit 20 with set tag 90 to allow untagged EIGRP routes and tag them against re-entry."
      },
      {
        id: "c",
        text: "Configure default-metric 20 under router ospf 1 to override the infinite OSPF seed metric blocking redistributed EIGRP routes."
      },
      {
        id: "d",
        text: "Move RM_EIGRP_TO_OSPF to distribute-list route-map RM_EIGRP_TO_OSPF in under router ospf 1 to filter tagged Type-5 LSAs."
      }
    ],
    correctOptionIds: ["b"],
    explanation: "Every Cisco IOS-XE route-map terminates with an implicit deny any clause. Because RM_EIGRP_TO_OSPF contains only deny 10 (match tag 110) and omits a trailing permit sequence, all untagged native EIGRP routes fail sequence 10 and are silently dropped by the implicit deny. Adding route-map RM_EIGRP_TO_OSPF permit 20 with set tag 90 allows native EIGRP routes into OSPF as Type-5 LSAs and stamps them with tag 90 so RM_OSPF_TO_EIGRP deny 10 blocks them from feeding back into EIGRP across redundant ASBRs.",
    optionBreakdown: {
      a: "Incorrect. The match internal external 1 external 2 syntax applies when redistributing OSPF into another protocol such as BGP or EIGRP, not when redistributing EIGRP into OSPF, and it does not override the implicit deny inside RM_EIGRP_TO_OSPF.",
      b: "Correct. Adding permit 20 overrides the implicit deny any for untagged EIGRP prefixes, and set tag 90 completes the symmetric tagging pair matched by RM_OSPF_TO_EIGRP deny 10 to prevent multi-point routing loops.",
      c: "Incorrect. OSPF does not use an infinite default seed metric; IOS-XE automatically assigns seed metric 20 (Type E2) to redistributed IGP routes. Infinite default seed metrics apply to EIGRP and RIP.",
      d: "Incorrect. OSPF distribute-list in only suppresses local RIB installation and never stops Type-5 LSA flooding across an area. Removing the route-map from redistribute would also stop tagging EIGRP routes with tag 90 and allow tag-110 routes to re-enter OSPF."
    },
    commandOrRfcRef: "IOS-XE route-map permit/deny; router ospf redistribute eigrp subnets route-map"
  },
  {
    id: "enarsi-ext-redist-002",
    certId: "ccnp-enarsi",
    topicId: "route-redistribution",
    sectionId: "route-redistribution-s6",
    conceptTag: "redist-dual-asbr-ad-inversion",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Exam-Level",
    prompt: "ASBR1 and ASBR2 perform mutual redistribution between OSPF Area 0 and EIGRP AS 200 with working symmetric route-tag filters (tag 90 and tag 110). An external prefix 198.51.100.0/24 originating in EIGRP AS 200 is routed suboptimally from ASBR2 across OSPF Area 0 toward ASBR1. Based on the verification output, why does this occur and what restores direct EIGRP forwarding without affecting native OSPF internal routes?",
    cliSnippet: "ASBR2# show ip route | include 198.51.100.0\nO E2     198.51.100.0/24 [110/20] via 10.0.0.1, 00:04:12, GigabitEthernet0/0\n\nASBR2# show ip ospf database external 198.51.100.0 | include Link State|Advertising|Metric:|Tag:\n  Link State ID: 198.51.100.0 (External Network Number)\n  Advertising Router: 10.255.0.1\n  Metric: 20\n  External Route Tag: 90\n\nASBR2# show ip eigrp topology 198.51.100.0/24\nEIGRP-IPv4 Topology Entry for AS(200)/ID(10.255.0.2) for 198.51.100.0/24\n  State is Passive, Query origin flag is 1, 1 Successor(s), FD is 307200\n  Descriptor Blocks:\n  10.200.2.5 (GigabitEthernet0/1), from 10.200.2.5, Send flag is 0x0\n      Composite metric is (307200/281600), route is External",
    options: [
      {
        id: "a",
        text: "OSPF Type-2 external metrics ignore internal backbone cost; change redistribution on both ASBRs to metric-type 1 to favor EIGRP paths."
      },
      {
        id: "b",
        text: "Symmetric route tags block EIGRP updates on ASBR2; add a permit clause matching tag 90 in the EIGRP-to-OSPF route-map on both ASBRs."
      },
      {
        id: "c",
        text: "OSPF O E2 (AD 110) outranks EIGRP D EX (AD 170) in the RIB; configure distance ospf external 175 under router ospf 1 on both ASBRs."
      },
      {
        id: "d",
        text: "OSPF external AD 110 beats EIGRP D EX AD 170 in the RIB; configure distance 175 under router ospf 1 on both ASBRs to raise all OSPF route ADs."
      }
    ],
    correctOptionIds: ["c"],
    explanation: "Although symmetric route tags (tag 90) prevent ASBR2 from re-injecting 198.51.100.0/24 back into EIGRP, they do not alter Administrative Distance. In the EIGRP topology table, 198.51.100.0/24 is an External route (D EX, AD 170), whereas ASBR1 advertised the prefix into OSPF as an O E2 route (AD 110). Because 110 is lower than 170, OSPF wins ASBR2's RIB and sends traffic across Area 0 to ASBR1. Configuring distance ospf external 175 on both ASBRs raises only OSPF external AD above 170 so direct EIGRP D EX routes win locally while native OSPF intra-area (O) and inter-area (O IA) routes remain at AD 110.",
    optionBreakdown: {
      a: "Incorrect. Switching from E2 to E1 changes only how OSPF accumulates internal cost for OSPF-to-OSPF comparisons; O E1 still carries AD 110 and continues to beat EIGRP D EX (AD 170) in the RIB.",
      b: "Incorrect. The EIGRP topology output confirms ASBR2 already holds 198.51.100.0/24 as Passive with a valid Successor, so route tags are not blocking EIGRP receipt; modifying the EIGRP-to-OSPF route-map does not resolve AD inversion.",
      c: "Correct. Raising OSPF external AD to 175 via distance ospf external 175 on both ASBRs eliminates AD inversion against EIGRP D EX (AD 170) while preserving default AD 110 for native OSPF internal routes.",
      d: "Incorrect. Configuring blanket distance 175 under router ospf 1 raises the AD of intra-area (O) and inter-area (O IA) routes alongside external routes, violating the requirement to leave native OSPF internal routes unaffected."
    },
    commandOrRfcRef: "IOS-XE router ospf: distance ospf external <1-255>; RFC 2328 / RFC 7868"
  }
];
