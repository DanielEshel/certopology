import type { QuizQuestion } from '@/types';

export const ENARSI_EXTRA_MPLS_OPERATIONS: QuizQuestion[] = [
  {
    id: "enarsi-ext-mpls-001",
    certId: "ccnp-enarsi",
    topicId: "mpls-operations",
    sectionId: "mpls-operations-s4",
    conceptTag: "ldp-session-protection",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Hard",
    prompt: "Two minutes ago, the direct GigabitEthernet0/1 link between core routers P1 (10.255.0.1) and P2 (10.255.0.2) went down, though an alternate IGP path remains available through P3. An engineer inspects `show mpls ldp neighbor` on P1 and sees the output below. What accounts for the current LDP session state and its operational effect?",
    cliSnippet: "P1# show mpls ldp neighbor\n    Peer LDP Ident: 10.255.0.2:0; Local LDP Ident 10.255.0.1:0\n        TCP connection: 10.255.0.2.53104 - 10.255.0.1.646\n        State: Oper; Msgs sent/rcvd: 184/189; Downstream\n        Up time: 02:14:08\n        LDP discovery sources:\n          Targeted Hello 10.255.0.1 -> 10.255.0.2, active, passive\n        Addresses bound to peer LDP Ident:\n          10.0.23.1       10.255.0.2      10.0.24.1",
    options: [
      {
        id: "a",
        text: "OSPF LDP-IGP Synchronization is advertising link metric 65535 on GigabitEthernet0/1 to maintain the TCP 646 session and steer transit traffic across P3."
      },
      {
        id: "b",
        text: "LDP Session Protection is maintaining the TCP 646 session via unicast UDP 646 Targeted Hellos over P3 to retain P2's learned label bindings in the LIB."
      },
      {
        id: "c",
        text: "The default 180-second LDP session hold timer is holding the TCP 646 session in Oper state until three missed 60-second KeepAlives expire on the peer."
      },
      {
        id: "d",
        text: "Liberal Label Retention has converted multicast 224.0.0.2 link Hellos into unicast keepalives to preserve P2's active LFIB forwarding entries via P3."
      }
    ],
    correctOptionIds: ["b"],
    explanation: "The `show mpls ldp neighbor` output shows `State: Oper` with an uninterrupted `Up time: 02:14:08` and `Targeted Hello 10.255.0.1 -> 10.255.0.2, active, passive` as the sole remaining discovery source after `GigabitEthernet0/1` went down. This is the signature of LDP Session Protection (`mpls ldp session protection`), which automatically establishes unicast UDP 646 Targeted Hellos over the alternate IGP path through P3. Keeping the TCP 646 session up preserves P2's label bindings in P1's LIB during the link outage, allowing immediate LFIB restoration when the direct link recovers rather than rebuilding TCP 646 and re-exchanging all bindings.",
    optionBreakdown: {
      a: "Incorrect. OSPF LDP-IGP Synchronization (`mpls ldp sync`, RFC 5443) advertises cost 65535 on an active link after recovery while awaiting LDP convergence; it does not initiate Targeted Hellos or keep a TCP 646 session up over an alternate path when a link is down.",
      b: "Correct. `mpls ldp session protection` automatically triggers unicast UDP 646 Targeted Hellos across the alternate IGP path, keeping the TCP 646 session Operational and retaining P2's bindings in P1's LIB across the link flap.",
      c: "Incorrect. Without an active discovery source, losing the direct link immediately tears down link discovery and resets a standard LDP session; here, the `Targeted Hello` discovery source is actively maintaining the session over the alternate path.",
      d: "Incorrect. Liberal Label Retention only governs how an LSR stores non-best-path labels received from already Operational peers in its LIB; it does not convert multicast link Hellos into unicast packets or maintain sessions across downed links."
    },
    commandOrRfcRef: "show mpls ldp neighbor / mpls ldp session protection (RFC 5036)"
  },
  {
    id: "enarsi-ext-mpls-002",
    certId: "ccnp-enarsi",
    topicId: "mpls-operations",
    sectionId: "mpls-operations-s5",
    conceptTag: "ldp-ospf-loopback-fec-mismatch",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Exam-Level",
    prompt: "In an OSPF Area 0 MPLS core (PE1–P1–PE2), all LDP neighbors report State: Oper and global IP pings between PE1 (10.255.1.1) and PE2 (10.255.3.1) succeed, yet L3VPN traffic toward CE2 behind PE2 is blackholed. Based on the P1 outputs below, what is the root cause and required remediation?",
    cliSnippet: "P1# show mpls forwarding-table\nLocal      Outgoing   Prefix           Bytes Label   Outgoing   Next Hop\nLabel      Label      or Tunnel Id     Switched      interface\n16         Pop Label  10.255.1.1/32    4820          Gi0/1      10.0.12.1\n17         No Label   10.255.3.1/32    0             Gi0/2      10.0.23.2\n\nP1# show mpls ldp bindings 10.255.3.0 24 longer-prefixes\n  lib entry: 10.255.3.0/24, rev 14\n        remote binding: lsr: 10.255.3.1:0, label: imp-null\n  lib entry: 10.255.3.1/32, rev 18\n        local binding:  label: 17\n        remote binding: lsr: 10.255.1.1:0, label: 19",
    options: [
      {
        id: "a",
        text: "MPLS forwarding is disabled on P1's GigabitEthernet0/2 interface; configure mpls ip on Gi0/2 to allow P1 to install PE2's label binding in the LFIB."
      },
      {
        id: "b",
        text: "PE2 is signaling Implicit Null instead of Explicit Null for 10.255.3.0/24; configure mpls ldp explicit-null on PE2 to install label 0 in P1's LFIB."
      },
      {
        id: "c",
        text: "PE2's Loopback0 uses a /24 mask while OSPF advertises a /32 host route; reconfigure PE2 Loopback0 as /32 to align the LDP FEC with P1's OSPF RIB."
      },
      {
        id: "d",
        text: "PE2 has an outbound label filter blocking 10.255.3.1/32 advertisements; remove mpls ldp advertise-labels on PE2 to restore downstream /32 bindings."
      }
    ],
    correctOptionIds: ["c"],
    explanation: "LDP binds labels strictly to exact prefix/mask Forwarding Equivalence Classes (FECs). The `show mpls ldp bindings` output proves PE2 (`10.255.3.1:0`) is advertising `imp-null` for `10.255.3.0/24` (from its connected `/24` Loopback0 interface), whereas OSPF defaults Loopback interfaces to the `LOOPBACK` network type and advertises `10.255.3.1/32` into Area 0. Because P1's OSPF RIB contains `10.255.3.1/32` and the only remote binding for `/32` comes from upstream PE1 (`10.255.1.1:0`) rather than OSPF next-hop PE2, P1 installs `No Label` in the LFIB. Global pings still pass via IP fallback, but L3VPN packets have their label stack stripped and are dropped. Reconfiguring PE2's `Loopback0` with a `/32` mask aligns the LDP FEC with the OSPF `/32` route so P1 installs `Pop Label`.",
    optionBreakdown: {
      a: "Incorrect. P1's LIB already holds a remote binding (`imp-null`) received directly from `10.255.3.1:0`, and all LDP sessions are `State: Oper`, confirming `mpls ip` is enabled on `Gi0/2`.",
      b: "Incorrect. `imp-null` (Label 3) produces `Pop Label` when the prefix/mask matches; enabling `mpls ldp explicit-null` would only advertise Label 0 for `10.255.3.0/24` and would still leave `10.255.3.1/32` with `No Label`.",
      c: "Correct. PE2's `/24` Loopback0 mask causes LDP to signal `10.255.3.0/24` while OSPF advertises `10.255.3.1/32`; changing `Loopback0` to `/32` restores an exact FEC match so P1 programs `Pop Label`.",
      d: "Incorrect. PE2 is already advertising `imp-null` for `10.255.3.0/24`, and an outbound `mpls ldp advertise-labels` filter cannot alter a `/32` prefix length into a `/24` advertisement."
    },
    commandOrRfcRef: "show mpls forwarding-table / show mpls ldp bindings (OSPF LOOPBACK network type + RFC 5036)"
  }
];
