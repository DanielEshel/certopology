import type { QuizQuestion } from '@/types';

export const ENARSI_EXTRA_VRF_LITE: QuizQuestion[] = [
  {
    id: "enarsi-ext-vrflite-001",
    certId: "ccnp-enarsi",
    topicId: "vrf-lite",
    sectionId: "vrf-lite-s5",
    conceptTag: "vrf-ospf-dn-bit-troubleshooting",
    scope: "cross-topic-interactions",
    format: "cli-analysis",
    difficulty: "Exam-Level",
    prompt: "Enterprise CE router R2 connects VRF FINANCE to an upstream MPLS L3VPN PE router (10.10.12.1) over Gi0/1.10. Local FINANCE users on Gi0/2.10 can reach PE1's loopback 10.10.12.254/32, but they cannot reach remote branch subnet 172.16.40.0/24. Based on the CLI output from R2, which configuration change resolves the issue?",
    cliSnippet: "R2# show ip vrf\n  Name                             Default RD            Interfaces\n  FINANCE                          <not set>             Gi0/1.10\n                                                         Gi0/2.10\n\nR2# show ip protocols vrf FINANCE\n*** IP Routing is NSF aware ***\n\nRouting Protocol is \"ospf 10\"\n  Outgoing update filter list for all interfaces is not set\n  Incoming update filter list for all interfaces is not set\n  Router ID 10.10.12.2\n  Number of areas in this router is 1. 1 normal 0 stub 0 nssa\n  Maximum path: 4\n  Routing for Networks:\n    10.10.12.0 0.0.0.3 area 0\n    10.20.10.0 0.0.0.255 area 0\n  Routing Information Sources:\n    Gateway         Distance      Last Update\n    10.10.12.1           110      00:04:32\n  Distance: (default is 110)\n\nR2# show ip ospf 10 database summary 172.16.40.0\n\n            OSPF Router with ID (10.10.12.2) (Process ID 10)\n\n                Summary Net Link States (Area 0)\n\n  LS age: 214\n  Options: (No TOS-capability, DC, Downward)\n  LS Type: Summary Links(Network)\n  Link State ID: 172.16.40.0 (summary Network Number)\n  Advertising Router: 10.10.12.1\n  LS Seq Number: 80000003\n  Checksum: 0x6A4F\n  Length: 28\n  Network Mask: /24\n        MTID: 0         Metric: 10\n\nR2# show ip route vrf FINANCE\nRouting Table: FINANCE\nGateway of last resort is not set\n\n      10.0.0.0/8 is variably subnetted, 5 subnets, 3 masks\nC        10.10.12.0/30 is directly connected, GigabitEthernet0/1.10\nL        10.10.12.2/32 is directly connected, GigabitEthernet0/1.10\nO        10.10.12.254/32 [110/2] via 10.10.12.1, 00:04:32, GigabitEthernet0/1.10\nC        10.20.10.0/24 is directly connected, GigabitEthernet0/2.10\nL        10.20.10.1/32 is directly connected, GigabitEthernet0/2.10",
    options: [
      {
        id: "a",
        text: "Configure rd 65001:10 and route-target import 65001:10 in VRF FINANCE on R2"
      },
      {
        id: "b",
        text: "Add network 172.16.40.0 0.0.0.255 area 0 under router ospf 10 vrf FINANCE on R2"
      },
      {
        id: "c",
        text: "Add the capability vrf-lite command under router ospf 10 vrf FINANCE on R2"
      },
      {
        id: "d",
        text: "Add ip route vrf FINANCE 172.16.40.0 255.255.255.0 10.10.12.1 global on R2"
      }
    ],
    correctOptionIds: ["c"],
    explanation: "By default on Cisco IOS-XE, any OSPF process bound to a VRF (router ospf 10 vrf FINANCE) operates in MPLS VPN PE mode per RFC 4576 and checks incoming Type 3, 5, and 7 LSAs for the Down (DN) bit and VPN Domain-Tag to prevent PE-to-CE-to-PE routing loops. Here, PE1 advertises remote branch prefix 172.16.40.0/24 as a Type 3 Summary LSA with the Downward (DN) option set. R2 installs PE1's intra-area Type 1 loopback (10.10.12.254/32) normally because Type 1 LSAs do not carry the DN bit, proving the OSPF adjacency and VRF interface bindings are healthy, while suppressing 172.16.40.0/24 during SPF calculation. Configuring capability vrf-lite under router ospf 10 vrf FINANCE on non-PE router R2 disables PE DN-bit and domain-tag loop checks so R2 installs 172.16.40.0/24 as an O IA route in VRF FINANCE.",
    optionBreakdown: {
      a: "Incorrect. Route Distinguishers and Route Targets are required for MP-BGP VPNv4 peering or local MP-BGP route leaking, not for OSPF inside a standalone VRF-Lite instance; Default RD <not set> in show ip vrf is normal here and does not block OSPF route installation.",
      b: "Incorrect. The OSPF network command only enables OSPF on matching local interfaces. Remote prefix 172.16.40.0/24 is already present in R2's Area 0 LSDB from neighbor 10.10.12.1, so adding a network statement for it does not bypass DN-bit suppression.",
      c: "Correct. Adding capability vrf-lite under router ospf 10 vrf FINANCE disables default MPLS PE DN-bit and Domain-Tag loop-prevention checks on CE router R2, allowing the Type 3 Summary LSA for 172.16.40.0/24 with the Downward bit set to be installed in VRF FINANCE.",
      d: "Incorrect. Appending the global keyword forces IOS-XE to resolve next-hop 10.10.12.1 in the Global Routing Table rather than VRF FINANCE. Because 10.10.12.0/30 resides inside VRF FINANCE, the static route cannot resolve recursively and will not install."
    },
    commandOrRfcRef: "router ospf <pid> vrf <name> -> capability vrf-lite | RFC 4576"
  }
];
