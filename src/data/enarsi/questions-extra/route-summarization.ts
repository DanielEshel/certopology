import type { QuizQuestion } from '@/types';

export const ENARSI_EXTRA_ROUTE_SUMMARIZATION: QuizQuestion[] = [
  {
    id: "enarsi-ext-sum-001",
    certId: "ccnp-enarsi",
    topicId: "route-summarization",
    sectionId: "route-summarization-s2",
    conceptTag: "eigrp-summary-metric",
    scope: "protocol-mechanics",
    format: "cli-analysis",
    difficulty: "Hard",
    prompt: "R2 advertises an EIGRP manual summary out GigabitEthernet0/0 toward upstream core router R1. Based on the configuration and topology output shown below, what happens to the 10.50.0.0/22 summary on R2 after GigabitEthernet0/1 fails and DUAL reconverges?",
    cliSnippet: "R2# show running-config | section router eigrp|interface GigabitEthernet0/0\ninterface GigabitEthernet0/0\n ip address 10.0.12.2 255.255.255.252\n ip summary-address eigrp 100 10.50.0.0 255.255.252.0\nrouter eigrp 100\n network 10.0.12.0 0.0.0.3\n network 10.0.23.0 0.0.0.3\n network 10.0.24.0 0.0.0.3\n network 10.0.25.0 0.0.0.3\n no auto-summary\n\nR2# show ip eigrp topology\nP 10.50.0.0/22, 1 successors, FD is 130816\n        via Summary (130816/0), Null0\nP 10.50.0.0/24, 1 successors, FD is 130816\n        via 10.0.23.3 (130816/128256), GigabitEthernet0/1\nP 10.50.1.0/24, 1 successors, FD is 156160\n        via 10.0.24.4 (156160/128256), GigabitEthernet0/2\nP 10.50.2.0/24, 1 successors, FD is 281600\n        via 10.0.25.5 (281600/128256), GigabitEthernet0/3",
    options: [
      {
        id: "a",
        text: "R2 keeps advertising 10.50.0.0/22 with the original FD of 130816 and retains the Null0 discard route until all remaining components fail."
      },
      {
        id: "b",
        text: "R2 keeps advertising 10.50.0.0/22 with an updated FD of 156160 and retains the Null0 discard route for dropped 10.50.0.0/24 traffic."
      },
      {
        id: "c",
        text: "R2 keeps advertising 10.50.0.0/22 with an updated FD of 281600 and removes the local Null0 discard route while 10.50.0.0/24 is absent."
      },
      {
        id: "d",
        text: "R2 immediately withdraws 10.50.0.0/22 toward R1, deletes the local Null0 entry, and advertises 10.50.1.0/24 and 10.50.2.0/24 instead."
      }
    ],
    correctOptionIds: ["b"],
    explanation: "EIGRP keeps a manual summary active as long as at least one more-specific component prefix remains in the local EIGRP topology table, and dynamically sets the summary feasible distance (FD) to the lowest metric among active component routes. When GigabitEthernet0/1 fails and 10.50.0.0/24 is removed, 10.50.1.0/24 (FD 156160) and 10.50.2.0/24 (FD 281600) remain active, so R2 continues advertising 10.50.0.0/22 with an updated FD of 156160. The automatic local AD 5 Null0 discard route also remains installed so traffic arriving from R1 for the failed 10.50.0.0/24 subnet is safely dropped instead of looping.",
    optionBreakdown: {
      a: "Incorrect. EIGRP does not freeze the initial summary metric; when the lowest-metric component (10.50.0.0/24 at FD 130816) disappears, R2 recalculates the summary FD to the lowest metric among the remaining active components (156160).",
      b: "Correct. With 10.50.1.0/24 (FD 156160) and 10.50.2.0/24 (FD 281600) still in the topology table, the summary stays advertised with the new minimum FD of 156160 while the local Null0 discard route remains active to drop packets for the downed 10.50.0.0/24 subnet.",
      c: "Incorrect. EIGRP uses the lowest active component metric (156160), not the highest (281600), and it retains the Null0 discard route specifically to drop packets targeting missing or unallocated subnets inside the aggregate.",
      d: "Incorrect. A summary route is withdrawn—and its local Null0 entry removed—only when the last matching component route leaves the EIGRP topology table, not when a single component fails."
    },
    commandOrRfcRef: "ip summary-address eigrp / RFC 7868"
  },
  {
    id: "enarsi-ext-sum-002",
    certId: "ccnp-enarsi",
    topicId: "route-summarization",
    sectionId: "route-summarization-s5",
    conceptTag: "bgp-as-set-community-inheritance",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Exam-Level",
    prompt: "After an engineer appends the as-set keyword to an existing BGP aggregate on edge router R1 (AS 65001) to preserve inter-AS loop prevention, upstream eBGP peer 203.0.113.1 (AS 65500) stops receiving 198.51.100.0/22 even though internal iBGP peers still see it. Based on the output below, why did the eBGP advertisement stop and how should R1 restore it without removing either downstream ASN from the AS_SET?",
    cliSnippet: "R1# show running-config | section router bgp\nrouter bgp 65001\n bgp router-id 10.255.0.1\n neighbor 10.255.0.2 remote-as 65001\n neighbor 203.0.113.1 remote-as 65500\n address-family ipv4 unicast\n  aggregate-address 198.51.100.0 255.255.252.0 as-set summary-only\n  neighbor 10.255.0.2 activate\n  neighbor 203.0.113.1 activate\n\nR1# show bgp ipv4 unicast 198.51.100.0/22\nBGP routing table entry for 198.51.100.0/22, version 42\nPaths: (1 available, best #1, table default, not advertised to EBGP peer)\n  Advertised to update-groups:\n     1\n  Refresh Epoch 1\n  {65101,65102}, (aggregated by 65001 10.255.0.1)\n    0.0.0.0 from 0.0.0.0 (10.255.0.1)\n      Origin IGP, localpref 100, weight 32768, valid, aggregated, local, best\n      Community: no-export",
    options: [
      {
        id: "a",
        text: "The summary-only keyword suppresses eBGP updates whenever an AS_SET exists; attach a neighbor unsuppress-map permitting 198.51.100.0/22 toward 203.0.113.1."
      },
      {
        id: "b",
        text: "The as-set option inherited no-export from a component route; apply an advertise-map excluding that component to clear no-export on 198.51.100.0/22."
      },
      {
        id: "c",
        text: "The as-set option inherited no-export from a component route; attach an attribute-map with set community none to clear it on 198.51.100.0/22."
      },
      {
        id: "d",
        text: "The as-set option removed ATOMIC_AGGREGATE and triggered an eBGP export block; enable neighbor 203.0.113.1 send-community to permit the aggregate."
      }
    ],
    correctOptionIds: ["c"],
    explanation: "When as-set is configured on a BGP aggregate-address, the aggregate inherits not only component ASNs into an unordered AS_SET ({65101,65102}) but also the union of component ORIGIN and COMMUNITY attributes. Because one component prefix carries the well-known no-export community, the aggregate inherits Community: no-export, which allows iBGP advertisement (update-group 1) but blocks advertisement to every eBGP peer (not advertised to EBGP peer). Attaching an attribute-map with set community none strips the inherited community from the aggregate while preserving both 65101 and 65102 in the AS_SET.",
    optionBreakdown: {
      a: "Incorrect. The summary-only keyword suppresses only more-specific component routes (s>), not the aggregate prefix itself, and unsuppress-map releases suppressed components rather than overriding a no-export community on the aggregate.",
      b: "Incorrect. While excluding the tagged component via advertise-map would prevent inheriting no-export, advertise-map also removes that component's ASN from the AS_SET and stops that component from triggering the aggregate, violating the loop-prevention requirement.",
      c: "Correct. Enabling as-set causes the aggregate to inherit no-export from a component prefix, blocking eBGP advertisement; an attribute-map configured with set community none clears the inherited community while keeping both ASNs in the AS_SET.",
      d: "Incorrect. Omitting ATOMIC_AGGREGATE when as-set is present is normal RFC 4271 behavior and does not block eBGP export, and neighbor send-community does not override the well-known no-export restriction."
    },
    commandOrRfcRef: "aggregate-address ... as-set attribute-map / RFC 4271 & RFC 1997"
  }
];
