import type { QuizQuestion } from '@/types';

export const ENARSI_EXTRA_LOOP_PREVENTION: QuizQuestion[] = [
  {
    id: "enarsi-ext-loop-001",
    certId: "ccnp-enarsi",
    topicId: "loop-prevention",
    sectionId: "loop-prevention-s3",
    conceptTag: "ospf-dn-bit-vrf-lite",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Exam-Level",
    prompt: "A customer VRF-Lite router (CE1) receives OSPF prefixes from an upstream MPLS L3VPN PE router (10.255.0.254), yet remote branch subnet 10.50.0.0/24 is absent from the VRF CORP routing table. Based on the CLI output from CE1, which configuration change resolves the missing route?",
    cliSnippet: "CE1# show ip ospf 10 | include Domain ID|Superbackbone|Capability\n Domain ID type 0x0005, value 0.0.0.10\n Connected to MPLS VPN Superbackbone, VRF CORP\n\nCE1# show ip ospf database summary 10.50.0.0\n\n            OSPF Router with ID (10.255.0.10) (Process ID 10)\n\n                Summary Net Link States (Area 0)\n\n  LS age: 184\n  Options: (No TOS-capability, DC, Downward)\n  LS Type: Summary Links(Network)\n  Link State ID: 10.50.0.0 (summary Network Number)\n  Advertising Router: 10.255.0.254\n  LS Seq Number: 80000003\n  Network Mask: /24\n        MTID: 0         Metric: 11\n\nCE1# show ip route vrf CORP 10.50.0.0\n% Subnet not in table",
    options: [
      {
        id: "a",
        text: "Configure domain-id 0.0.0.254 under router ospf 10 vrf CORP to align the OSPF domain identifier with PE1."
      },
      {
        id: "b",
        text: "Configure capability vrf-lite under router ospf 10 vrf CORP to disable PE DN-bit and tag loop checks."
      },
      {
        id: "c",
        text: "Configure domain-tag 0 under router ospf 10 vrf CORP to ignore VPN route tags on incoming OSPF LSAs."
      },
      {
        id: "d",
        text: "Configure capability opaque under router ospf 10 vrf CORP to allow processing of extended LSA flags."
      }
    ],
    correctOptionIds: ["b"],
    explanation: "Per RFC 4576, MPLS L3VPN PE routers set the Down (DN) bit (0x80, displayed as Downward in Options) on Type 3, 5, and 7 LSAs advertised to CEs so sibling PEs never re-import them into MP-BGP. On Cisco IOS-XE, any VRF-aware OSPF process assumes PE-router behavior by default (Connected to MPLS VPN Superbackbone, VRF CORP) and excludes DN=1 LSAs from SPF route installation, leaving them visible in the LSDB but absent from the VRF RIB. Configuring capability vrf-lite under router ospf 10 vrf CORP tells IOS-XE that CE1 is a non-PE VRF-Lite router, suppressing PE-only DN-bit and domain-tag loop checks so 10.50.0.0/24 installs into VRF CORP.",
    optionBreakdown: {
      a: "Incorrect. The OSPF domain-id determines whether an MPLS PE translates remote MP-BGP OSPF routes into Type 3 (matching ID) or Type 5 (mismatched ID) LSAs; it does not disable DN-bit loop rejection on a VRF-Lite CE.",
      b: "Correct. Configuring capability vrf-lite disables PE-specific RFC 4576 DN-bit and VPN domain-tag loop checks on a non-PE VRF-Lite router, allowing the Type 3 Summary LSA with Options Downward to enter the VRF CORP RIB.",
      c: "Incorrect. The domain-tag command configures the 32-bit External Route Tag used for Type 5 and Type 7 external LSA loop checks on PEs; Type 3 Summary LSAs carry no route tag and are rejected here by the DN bit.",
      d: "Incorrect. The capability opaque command enables Type 9/10/11 Opaque LSAs (for example, MPLS Traffic Engineering); it does not affect RFC 4576 DN-bit processing on Type 3 Summary LSAs."
    },
    commandOrRfcRef: "RFC 4576 / capability vrf-lite"
  },
  {
    id: "enarsi-ext-loop-002",
    certId: "ccnp-enarsi",
    topicId: "loop-prevention",
    sectionId: "loop-prevention-s1",
    conceptTag: "urpf-strict-asymmetric-routing",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Hard",
    prompt: "EDGE1 is dual-homed to ISP-A on GigabitEthernet0/1 and ISP-B on GigabitEthernet0/2. Users report that legitimate inbound traffic from remote partner subnet 198.51.100.0/24 arriving over ISP-B is being dropped on EDGE1. Based on the CLI output, which interface change restores inbound reachability while retaining data-plane source verification?",
    cliSnippet: "EDGE1# show ip interface GigabitEthernet0/2 | include line protocol|verify|drop\nGigabitEthernet0/2 is up, line protocol is up\n  IP verify source reachable-via RX\n   48210 verification drops\n   0 suppressed verification drops\n\nEDGE1# show ip route bgp | include 198.51.100.0\nB        198.51.100.0/24 [20/0] via 203.0.113.1, 02:14:08\n\nEDGE1# show ip cef 198.51.100.0/24\n198.51.100.0/24\n  nexthop 203.0.113.1 GigabitEthernet0/1",
    options: [
      {
        id: "a",
        text: "Apply ip verify unicast source reachable-via rx allow-default on GigabitEthernet0/2 to match the default route."
      },
      {
        id: "b",
        text: "Apply ip verify unicast source reachable-via rx allow-self-ping on GigabitEthernet0/2 to accept asymmetric flows."
      },
      {
        id: "c",
        text: "Apply ip verify unicast source reachable-via any on GigabitEthernet0/2 to verify sources via any CEF interface."
      },
      {
        id: "d",
        text: "Apply ip cef accounting per-prefix on GigabitEthernet0/2 to synchronize the BGP RIB with the CEF adjacency table."
      }
    ],
    correctOptionIds: ["c"],
    explanation: "GigabitEthernet0/2 is configured with Strict Unicast Reverse Path Forwarding (IP verify source reachable-via RX), which requires the packet Source IP Address to match a CEF FIB entry whose egress interface is the exact ingress interface (GigabitEthernet0/2). Because EDGE1 routes return traffic for 198.51.100.0/24 out GigabitEthernet0/1 via ISP-A (203.0.113.1), every legitimate asymmetric packet arriving on GigabitEthernet0/2 fails the Strict uRPF check and increments verification drops. Switching to Loose uRPF (ip verify unicast source reachable-via any) accepts packets whose source IP resolves via any valid non-Null0 interface in CEF, restoring asymmetric multi-homed flows while still discarding unroutable spoofed sources.",
    optionBreakdown: {
      a: "Incorrect. The allow-default keyword only permits uRPF to match a default route when no more-specific prefix exists; 198.51.100.0/24 already matches a specific /24 BGP entry pointing out GigabitEthernet0/1, which still fails Strict (rx) uRPF on GigabitEthernet0/2.",
      b: "Incorrect. The allow-self-ping option only allows a router to ping its own interface address when uRPF is active; it does not permit asymmetric transit traffic from remote networks.",
      c: "Correct. Loose uRPF (reachable-via any) verifies that the source prefix 198.51.100.0/24 exists as a reachable entry in the local CEF FIB regardless of egress interface, allowing asymmetric ISP-B ingress traffic while still blocking spoofed unroutable sources.",
      d: "Incorrect. The ip cef accounting per-prefix command only enables CEF traffic statistics collection; the show ip cef output already confirms that CEF is properly synchronized with the BGP RIB."
    },
    commandOrRfcRef: "RFC 3704 / ip verify unicast source reachable-via"
  },
  {
    id: "enarsi-ext-loop-003",
    certId: "ccnp-enarsi",
    topicId: "loop-prevention",
    sectionId: "loop-prevention-s4",
    conceptTag: "bgp-soo-as-override-loop",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Exam-Level",
    prompt: "An enterprise interconnects Site-A and Site-B over an MPLS L3VPN backbone (provider AS 65000). Both sites run customer BGP AS 65100, so the provider enables as-override on PE1, PE2, and PE3. Site-A is dual-homed to PE1 (CE1) and PE2 (CE2) with an internal backdoor link between CE1 and CE2. Based on the configuration and CE2 output, why is Site-A prefix 10.60.1.0/24 returning from PE2, and which remediation blocks this PE-CE-PE loop without breaking Site-B reachability?",
    cliSnippet: "! PE1 (facing Site-A CE1)\nrouter bgp 65000\n address-family ipv4 vrf CUST\n  neighbor 10.12.1.2 remote-as 65100\n  neighbor 10.12.1.2 as-override\n!\n! PE2 (facing Site-A CE2)\nrouter bgp 65000\n address-family ipv4 vrf CUST\n  neighbor 10.22.2.2 remote-as 65100\n  neighbor 10.22.2.2 as-override\n\nCE2# show bgp ipv4 unicast 10.60.1.0/24 | include Paths|65000|from\nPaths: (2 available, best #1, table default)\n  65000 65000\n    10.22.2.1 from 10.22.2.1 (10.255.0.2)",
    options: [
      {
        id: "a",
        text: "as-override replaces 65100 in AS_PATH; configure matching soo 65000:10 on PE1 and PE2 facing Site-A."
      },
      {
        id: "b",
        text: "as-override rewrites VPNv4 route targets; configure unique bgp cluster-id values on PE1 and PE2 routers."
      },
      {
        id: "c",
        text: "as-override disables iBGP split horizon; configure neighbor allowas-in 1 on CE1 and CE2 toward both PEs."
      },
      {
        id: "d",
        text: "as-override replaces 65100 in AS_PATH; configure matching soo 65000:10 on PE1, PE2, and PE3 neighbors."
      }
    ],
    correctOptionIds: ["a"],
    explanation: "When PE1 learns 10.60.1.0/24 from CE1 (AS 65100) and sends it via MP-BGP to PE2, PE2 applies as-override before advertising to CE2, replacing 65100 in AS_PATH with 65000 (resulting in AS_PATH 65000 65000). Without 65100 present in AS_PATH, CE2's native eBGP loop check accepts its own site's prefix, creating a PE-CE-PE loop risk across the Site-A backdoor link. Configuring a matching Site of Origin (SoO) extended community (EXTENDED_COMMUNITIES Type 16, Sub-Type 0x03, such as soo 65000:10) on PE1 and PE2 neighbors facing Site-A tags Site-A prefixes on ingress and causes PE1/PE2 to suppress advertising prefixes carrying 65000:10 back into Site-A, while PE3 (Site-B) uses a distinct SoO or none and continues receiving Site-A routes normally.",
    optionBreakdown: {
      a: "Correct. Because as-override replaces customer AS 65100 with provider AS 65000, CE2 cannot detect the loop via AS_PATH; applying identical soo 65000:10 on PE1 and PE2 facing Site-A blocks PE-to-CE re-advertisement into Site-A while preserving Site-B reachability through PE3.",
      b: "Incorrect. The as-override feature modifies only the BGP AS_PATH attribute, not VPNv4 route targets, and bgp cluster-id prevents iBGP Route Reflector reflection loops rather than dual-homed PE-CE-PE loops.",
      c: "Incorrect. The as-override feature operates on outbound eBGP PE-to-CE updates rather than iBGP split horizon, and configuring allowas-in 1 on CE1/CE2 would further relax AS_PATH loop checks instead of blocking the returning prefix.",
      d: "Incorrect. Although as-override indeed replaces 65100 in AS_PATH, applying the exact same soo 65000:10 value to PE3 (Site-B) would cause PE3 to suppress Site-A routes toward Site-B and PE1/PE2 to suppress Site-B routes toward Site-A."
    },
    commandOrRfcRef: "RFC 4360 / BGP Site of Origin (SoO) & as-override"
  }
];
