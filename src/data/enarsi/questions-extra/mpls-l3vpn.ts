import type { QuizQuestion } from '@/types';

export const ENARSI_EXTRA_MPLS_L3VPN: QuizQuestion[] = [
  {
    id: "enarsi-ext-l3vpn-001",
    certId: "ccnp-enarsi",
    topicId: "mpls-l3vpn",
    sectionId: "mpls-l3vpn-s6",
    conceptTag: "mpls-l3vpn-ldp-transport-blackhole",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Exam-Level",
    prompt: "Customer hosts behind CE1 cannot ping 172.18.40.10 at a remote site behind PE2 (10.255.0.4), even though CE1 receives 172.18.40.0/24 from PE1. Based on the PE1 command outputs, what is the root cause of the forwarding failure?",
    cliSnippet: "PE1# show ip route vrf FIN bgp\nRouting Table: FIN\n      172.18.0.0/24 is subnetted, 2 subnets\nB        172.18.40.0 [200/0] via 10.255.0.4, 01:14:22\n\nPE1# show bgp vpnv4 unicast vrf FIN labels\n   Network          Next Hop      In label/Out label\nRoute Distinguisher: 65000:200 (FIN)\n   172.18.10.0/24   192.168.10.2  301/nolabel\n   172.18.40.0/24   10.255.0.4    nolabel/412\n\nPE1# show mpls forwarding-table 10.255.0.4\nLocal      Outgoing   Prefix           Bytes Label   Outgoing   Next Hop\nLabel      Label      or Tunnel Id     Switched      interface\n24         No Label   10.255.0.4/32    0             Gi0/0      10.0.12.2",
    options: [
      {
        id: "a",
        text: "PE1 failed to allocate an inbound VPN label for 172.18.40.0/24, causing return traffic from PE2 to drop at ingress."
      },
      {
        id: "b",
        text: "PE1 has no outer LDP transport label from 10.0.12.2 for 10.255.0.4/32, breaking the MPLS LSP across the core."
      },
      {
        id: "c",
        text: "Penultimate Hop Popping on PE1 stripped the transport label for 10.255.0.4/32 without explicit-null configured."
      },
      {
        id: "d",
        text: "VRF FIN on PE1 failed to import the Route Target exported by PE2, leaving 172.18.40.0/24 unresolved in the VRF."
      }
    ],
    correctOptionIds: ["b"],
    explanation: "The control plane on PE1 is healthy: `show ip route vrf FIN bgp` confirms `172.18.40.0/24` was imported into VRF `FIN` with BGP next hop `10.255.0.4` (PE2 Loopback0), and `show bgp vpnv4 unicast vrf FIN labels` confirms PE1 received inner VPN label `412` from PE2 (`nolabel/412` is normal for remotely learned VPN prefixes). However, `show mpls forwarding-table 10.255.0.4` shows `Outgoing Label: No Label` toward core neighbor `10.0.12.2` (`Gi0/0`), meaning PE1 received no outer LDP transport label binding for PE2's `/32` loopback (for example, due to a down LDP session, missing `mpls ip` on the PE1-P1 link, or LDP label filtering). Without the outer transport label, the BGP-free core cannot switch traffic to PE2, resulting in a silent data-plane blackhole.",
    optionBreakdown: {
      a: "Incorrect. `nolabel/412` is expected for a remotely learned VPNv4 prefix; PE1 only allocates an inbound VPN label (`301`) for locally attached CE prefixes (`172.18.10.0/24`) and pushes PE2's outbound label (`412`) when sending traffic to `172.18.40.0/24`.",
      b: "Correct. `Outgoing Label: No Label` in `show mpls forwarding-table 10.255.0.4` proves PE1 lacks an outer LDP transport label from next-hop P router `10.0.12.2` for PE2's `/32` loopback, breaking the two-label MPLS transport LSP across the BGP-free core.",
      c: "Incorrect. Penultimate Hop Popping (Implicit Null) displays `Pop Label` rather than `No Label` in the MPLS LFIB, applies at the penultimate hop directly connected to the egress PE, and does not require `explicit-null` for normal VPN forwarding.",
      d: "Incorrect. A Route-Target import failure would prevent `172.18.40.0/24` from appearing in `show ip route vrf FIN bgp` at all; its active installation via `10.255.0.4` confirms RT import succeeded."
    },
    commandOrRfcRef: "show ip route vrf <name> bgp / show bgp vpnv4 unicast vrf <name> labels / show mpls forwarding-table <prefix>"
  },
  {
    id: "enarsi-ext-l3vpn-002",
    certId: "ccnp-enarsi",
    topicId: "mpls-l3vpn",
    sectionId: "mpls-l3vpn-s4",
    conceptTag: "mpls-l3vpn-label-allocation-modes",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Hard",
    prompt: "An engineer inspects the VPNv4 label table and MPLS LFIB on egress router PE2 for VRF CORP. Based on the outputs, which VPN label allocation mode is active on PE2 and how does PE2 forward arriving packets carrying label 500?",
    cliSnippet: "PE2# show bgp vpnv4 unicast vrf CORP labels\n   Network          Next Hop      In label/Out label\nRoute Distinguisher: 65000:101 (CORP)\n   10.10.1.0/24     192.168.1.2   500/nolabel\n   10.10.2.0/24     192.168.1.2   500/nolabel\n   10.10.3.0/24     192.168.2.2   500/nolabel\n   10.20.1.0/24     10.255.0.1    nolabel/214\n\nPE2# show mpls forwarding-table vrf CORP\nLocal      Outgoing   Prefix           Bytes Label   Outgoing   Next Hop\nLabel      Label      or Tunnel Id     Switched      interface\n500        No Label   IPv4 VRF[V]      14820         aggregate/CORP",
    options: [
      {
        id: "a",
        text: "Per-CE mode is active; PE2 pops label 500 and forwards packets directly out one CE interface using a single LFIB lookup."
      },
      {
        id: "b",
        text: "Per-prefix mode is active; PE2 drops packets carrying label 500 due to the missing outgoing label on the aggregate VRF entry."
      },
      {
        id: "c",
        text: "Per-VRF mode is active; PE2 pops label 500 and performs an additional IP lookup in VRF CORP to select the CE next hop."
      },
      {
        id: "d",
        text: "Per-CE mode is active; PE2 swaps label 500 to label 214 and load-balances arriving traffic across both CE next hops."
      }
    ],
    correctOptionIds: ["c"],
    explanation: "In `show bgp vpnv4 unicast vrf CORP labels`, all three locally originated prefixes share the same inbound VPN label (`500`) even though they point to two different CE next hops (`192.168.1.2` and `192.168.2.2`). Additionally, `show mpls forwarding-table vrf CORP` maps Local Label `500` to `IPv4 VRF[V]` with `Outgoing interface: aggregate/CORP` and no fixed next hop. This confirms `per-vrf` label allocation (`mpls label mode ... per-vrf`), which minimizes LFIB scale by assigning one VPN label per VRF at the trade-off of popping label `500` and performing an extra IP lookup inside VRF `CORP` on egress to determine the target CE interface and next hop.",
    optionBreakdown: {
      a: "Incorrect. `per-ce` allocation assigns one distinct inbound label per CE next hop (`192.168.1.2` and `192.168.2.2` would have two separate labels) and binds each label directly to a specific egress interface and next hop rather than `aggregate/CORP`.",
      b: "Incorrect. Cisco IOS-XE default `per-prefix` mode assigns a unique inbound label to each local subnet rather than sharing label `500`, and `No Label` with `aggregate/CORP` is normal for `per-vrf` disposition (`14820` bytes are already switching).",
      c: "Correct. Sharing inbound label `500` across multiple prefixes and multiple CE next hops (`192.168.1.2` and `192.168.2.2`) together with the `aggregate/CORP` LFIB entry confirms `per-vrf` mode, where PE2 pops label `500` and performs a VRF `CORP` IP lookup to pick the CE next hop.",
      d: "Incorrect. Label `214` is the remote outbound VPN label advertised by PE1 (`10.255.0.1`) for `10.20.1.0/24`, not a swap target for traffic arriving on label `500`, and `per-ce` mode would not share one label across two distinct CE next hops."
    },
    commandOrRfcRef: "show bgp vpnv4 unicast vrf <name> labels / show mpls forwarding-table vrf <name> / mpls label mode"
  }
];
