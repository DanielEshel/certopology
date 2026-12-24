import type { QuizQuestion } from '@/types';

export const ENARSI_EXTRA_AD_ROUTE_SELECTION: QuizQuestion[] = [
  {
    id: "enarsi-ext-ad-001",
    certId: "ccnp-enarsi",
    topicId: "ad-route-selection",
    sectionId: "ad-route-selection-s4",
    conceptTag: "vrf-rib-isolation-bgp-rib-failure",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Hard",
    prompt: "Review the PE1 verification outputs for 10.88.20.0/24. Why does VRF CORP forward traffic via 10.10.1.2 while show ip bgp vpnv4 vrf CORP rib-failure reports a RIB failure?",
    cliSnippet: "PE1# show ip route 10.88.20.0 255.255.255.0\nRouting entry for 10.88.20.0/24\n  Known via \"static\", distance 1, metric 0\n  Routing Descriptor Blocks:\n  * 172.16.0.2, via GigabitEthernet0/0\n\nPE1# show ip route vrf CORP 10.88.20.0 255.255.255.0\nRouting entry for 10.88.20.0/24\n  Known via \"ospf 10\", distance 110, metric 11, type intra area\n  Last update from 10.10.1.2 on GigabitEthernet0/2, 00:18:44 ago\n  Routing Descriptor Blocks:\n  * 10.10.1.2, from 10.10.1.2, 00:18:44 ago, via GigabitEthernet0/2\n\nPE1# show ip bgp vpnv4 vrf CORP rib-failure\n  Network            Next Hop                      RIB-failure   RIB-NH Matches\nRoute Distinguisher: 65000:10 (default for vrf CORP)\n  10.88.20.0/24      10.255.0.2              Higher admin distance              n/a",
    options: [
      {
        id: "a",
        text: "OSPF intra-area metric 11 overrides MP-iBGP VPNv4 paths, and the global static route lacks a valid CEF adjacency entry."
      },
      {
        id: "b",
        text: "VRF RIB isolation excludes the global AD 1 static route, and OSPF AD 110 beats MP-iBGP VPNv4 AD 200 inside VRF CORP."
      },
      {
        id: "c",
        text: "MP-iBGP VPNv4 next-hop lookup fails inside VRF CORP, and the global static route requires redistribution into OSPF 10."
      },
      {
        id: "d",
        text: "BGP suppresses VPNv4 RIB installation when RIB-NH shows n/a, and OSPF intra-area routes override static entries in VRFs."
      }
    ],
    correctOptionIds: ["b"],
    explanation: "On Cisco IOS-XE, each VRF maintains a strictly isolated RIB and CEF FIB, so Administrative Distance arbitration never crosses between the global routing table and VRF CORP. Consequently, the global static route (`AD 1`) shown by `show ip route 10.88.20.0` does not compete inside VRF CORP. Within VRF CORP, PE-CE OSPF process 10 (`AD 110`) competes directly against the imported MP-iBGP VPNv4 route (`AD 200`) for the identical `10.88.20.0/24` prefix. OSPF installs its lower-AD route into the VRF CORP RIB, causing the valid MP-iBGP VPNv4 best path to appear in `show ip bgp vpnv4 vrf CORP rib-failure` with the reason `Higher admin distance`.",
    optionBreakdown: {
      a: "Incorrect. IOS-XE never compares metrics across different routing protocols (OSPF vs. BGP); AD arbitrates cross-protocol competition, and the global static route is simply in a separate routing table rather than missing a CEF adjacency.",
      b: "Correct. VRF RIB isolation keeps the global static route (`AD 1`) separate from VRF CORP, and inside VRF CORP, PE-CE OSPF (`AD 110`) defeats MP-iBGP VPNv4 (`AD 200`), placing the BGP path into `rib-failure` with `Higher admin distance`.",
      c: "Incorrect. MP-iBGP VPNv4 next hops (`10.255.0.2`) resolve in the global routing table rather than inside the VRF, and an unresolved next hop prevents BGP best-path selection instead of producing a `Higher admin distance` RIB-failure.",
      d: "Incorrect. `RIB-NH Matches: n/a` is only an informational field when a non-BGP route wins the RIB rather than a cause of suppression, and OSPF (`AD 110`) does not override a default static route (`AD 1`) inside the same VRF."
    },
    commandOrRfcRef: "show ip route vrf <name> <prefix> | show ip bgp vpnv4 vrf <name> rib-failure"
  },
  {
    id: "enarsi-ext-ad-002",
    certId: "ccnp-enarsi",
    topicId: "ad-route-selection",
    sectionId: "ad-route-selection-s3",
    conceptTag: "ibgp-ad-override-recursive-oscillation",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Exam-Level",
    prompt: "An engineer adds distance bgp 20 100 200 on R1 in an OSPF Area 0 and iBGP core so iBGP routes take precedence over OSPF. Afterward, 10.255.0.4/32 flaps repeatedly in R1's RIB and disrupts downstream iBGP prefixes. What causes this oscillation, and how should it be resolved?",
    cliSnippet: "R1# show running-config | section router bgp|router ospf\nrouter ospf 1\n router-id 10.255.0.1\n network 10.0.12.0 0.0.0.3 area 0\nrouter bgp 65001\n bgp log-neighbor-changes\n neighbor 10.255.0.4 remote-as 65001\n neighbor 10.255.0.4 update-source Loopback0\n distance bgp 20 100 200\n\nR1# show ip bgp 10.255.0.4/32\nBGP routing table entry for 10.255.0.4/32, version 42\nPaths: (1 available, best #1, table default)\n  Local\n    10.255.0.4 (metric 2) from 10.255.0.4 (10.255.0.4)\n      Origin IGP, metric 0, localpref 100, valid, internal, best",
    options: [
      {
        id: "a",
        text: "iBGP AD 100 triggers an OSPF Router ID mismatch on R1; configure distance ospf external 120 to stabilize the BGP session."
      },
      {
        id: "b",
        text: "OSPF suppresses Type 1 LSAs when BGP uses Loopback0 peering; configure next-hop-self on R4 to prevent RIB flap cycles."
      },
      {
        id: "c",
        text: "iBGP AD 100 overrides the OSPF route resolving NEXT_HOP 10.255.0.4; keep iBGP AD above OSPF AD 110 to stop RIB flaps."
      },
      {
        id: "d",
        text: "BGP maximum-paths 1 rejects recursive CEF adjacencies at AD 100; enable maximum-paths ibgp 2 to retain both RIB paths."
      }
    ],
    correctOptionIds: ["c"],
    explanation: "Cisco IOS-XE defaults iBGP to Administrative Distance `200` so underlying IGPs (`90`/`110`/`115`) retain RIB ownership of recursive `NEXT_HOP` reachability. Configuring `distance bgp 20 100 200` lowers iBGP AD (`100`) below OSPF (`110`), allowing the iBGP entry for `10.255.0.4/32` to displace the OSPF route that resolves its own `NEXT_HOP 10.255.0.4`. Once the OSPF route leaves the RIB, recursive lookup fails and BGP withdraws `10.255.0.4/32`; OSPF then reinstalls the prefix, restoring BGP reachability and repeating the RIB oscillation indefinitely. Removing `distance bgp 20 100 200` (keeping iBGP AD strictly higher than OSPF AD `110`) stops the flap.",
    optionBreakdown: {
      a: "Incorrect. Administrative Distance is locally significant to RIB selection and never causes OSPF Router ID mismatches, and `distance ospf external 120` only changes Type 5/7 external OSPF AD rather than intra-area OSPF AD `110`.",
      b: "Incorrect. OSPF does not suppress Type 1 LSAs due to BGP Loopback0 peering, and R4 already advertises `10.255.0.4` as its own next hop, so `next-hop-self` on R4 does not eliminate the recursive override.",
      c: "Correct. Lowering iBGP AD to `100` lets iBGP replace the OSPF (`AD 110`) route resolving `NEXT_HOP 10.255.0.4`, breaking recursion until BGP withdraws and OSPF returns; keeping iBGP AD above OSPF AD `110` eliminates the oscillation.",
      d: "Incorrect. `maximum-paths ibgp 2` applies only to equal-cost multipath selection inside BGP and cannot install both OSPF and iBGP routes simultaneously for the same `/32` prefix in the RIB."
    },
    commandOrRfcRef: "distance bgp <ext> <int> <loc> | show ip bgp | show ip route"
  }
];
