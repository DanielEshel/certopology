import type { QuizQuestion } from '@/types';

export const ENARSI_EXTRA_BFD_OPERATIONS: QuizQuestion[] = [
  {
    id: "enarsi-ext-bfd-001",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s1",
    conceptTag: "bfd-wire-framing-and-auth-header",
    scope: "protocol-mechanics",
    format: "single-choice",
    difficulty: "Standard",
    prompt: "An engineer captures single-hop BFD Control frames on an IOS-XE link configured with 'authentication sha-1 keychain BFD_KEYS'. Which header attributes describe the captured BFD Control payload on the wire?",
    options: [
      {
        id: "a",
        text: "Length field of 48 bytes, A flag set to 1, and a 24-byte authentication trailer carrying a 32-bit sequence counter."
      },
      {
        id: "b",
        text: "Length field of 52 bytes, A flag set to 1, and a 28-byte authentication trailer carrying an anti-replay sequence counter."
      },
      {
        id: "c",
        text: "Length field of 24 bytes, A flag set to 1, and a detached 28-byte authentication trailer outside the BFD Length field."
      },
      {
        id: "d",
        text: "Length field of 52 bytes, A flag set to 0, and a 28-byte password section omitting reserved and sequence number fields."
      }
    ],
    correctOptionIds: ["b"],
    explanation: "Under RFC 5880, the mandatory BFD Control header is 24 bytes. Enabling authentication sets the Authentication Present (A) flag to 1, appends the Authentication Section starting at byte 24, and updates the Length field to 24 + Auth Len. Keyed SHA-1 (Auth Type 4) and Meticulous Keyed SHA-1 (Auth Type 5) use a 28-byte Authentication Section containing Auth Type, Auth Len, Auth Key ID, Reserved, a 32-bit Sequence Number for replay protection, and a 20-byte SHA-1 hash, yielding a total BFD Length of 52 bytes.",
    optionBreakdown: {
      a: "Incorrect. A 24-byte authentication trailer and 48-byte total Length correspond to Keyed or Meticulous Keyed MD5 (16-byte hash), not SHA-1 (20-byte hash).",
      b: "Correct. SHA-1 appends a 28-byte Authentication Section with a 32-bit anti-replay Sequence Number at byte 24, setting A=1 and Length=52.",
      c: "Incorrect. RFC 5880 requires the BFD Length field to include the appended Authentication Section (24 + Auth Len), not remain fixed at 24 bytes.",
      d: "Incorrect. Setting A=0 indicates no authentication trailer is present, and omitting Reserved and Sequence Number fields describes Simple Password (Auth Type 1), not SHA-1."
    },
    commandOrRfcRef: "RFC 5880 Section 4.1 & 6.7; authentication sha-1 keychain"
  },
  {
    id: "enarsi-ext-bfd-002",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s1",
    conceptTag: "bfd-echo-mode-mechanics",
    scope: "protocol-mechanics",
    format: "multi-select",
    difficulty: "Hard",
    prompt: "Which two operational behaviors accurately describe RFC 5881 single-hop BFD Echo mode on Cisco IOS-XE routers? (Choose two.)",
    options: [
      {
        id: "a",
        text: "The sender addresses UDP 3785 Echo packets to its own local IP for CEF loopback by the neighbor."
      },
      {
        id: "b",
        text: "The neighbor punts incoming UDP 3785 Echo packets to its routing CPU before building each reply."
      },
      {
        id: "c",
        text: "Multi-hop BFD sessions use UDP 3785 Echo packets with decremented TTL to detect transit drops."
      },
      {
        id: "d",
        text: "Active Echo probing lets single-hop BFD Control packets back off to the 1000 ms slow-timer rate."
      },
      {
        id: "e",
        text: "Advertising Required Min Echo RX Interval as 0 enables the fastest possible 50 ms Echo transmit rate."
      }
    ],
    correctOptionIds: ["a", "d"],
    explanation: "In RFC 5881 single-hop Echo mode, the local router sends UDP port 3785 probes with its own interface IP as the destination so the directly connected neighbor immediately loops them back in its CEF data plane without punting each probe to the BFD CPU process. Once Echo mode takes over fast forwarding-plane detection, IOS-XE automatically slows Asynchronous Control packets (UDP 3784) to the default 'bfd slow-timers' value of 1000 ms to conserve control-plane resources.",
    optionBreakdown: {
      a: "Correct. Echo packets target UDP 3785 with the sender's own IP as the destination, relying on the neighbor's CEF forwarding table to loop them directly back.",
      b: "Incorrect. Avoiding per-packet CPU punting on the neighbor is a primary efficiency benefit of Echo mode; the neighbor loops Echo frames in CEF hardware or data-plane software.",
      c: "Incorrect. RFC 5883 prohibits Echo mode across multiple hops; multi-hop BFD runs strictly in Asynchronous Control mode over UDP 4784 with Required Min Echo RX Interval set to 0.",
      d: "Correct. With Echo probes performing sub-second liveness checks, IOS-XE backs off UDP 3784 Control packets to 1000 ms (the default bfd slow-timers interval).",
      e: "Incorrect. Setting Required Min Echo RX Interval to 0 explicitly signals that the system refuses to receive BFD Echo packets."
    },
    commandOrRfcRef: "RFC 5881 Section 4; RFC 5883; bfd echo / bfd slow-timers"
  },
  {
    id: "enarsi-ext-bfd-003",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s1",
    conceptTag: "bfd-l2-switch-dark-failure",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Standard",
    prompt: "R1 and R2 peer via OSPFv2 (default 10 s Hello / 40 s Dead timers) across an intermediate Catalyst Layer 2 switch SW1, with single-hop BFD enabled at 50 ms and multiplier 3. A fiber break occurs between SW1 and R2, leaving R1 Gi0/1 up/up. How does R1 react to the failure?",
    options: [
      {
        id: "a",
        text: "R1 waits for the 40-second OSPF Dead interval to expire on Gi0/1 before flushing adjacent LSAs."
      },
      {
        id: "b",
        text: "R1 detects Ethernet carrier loss immediately on Gi0/1 and drops the OSPF neighbor without BFD."
      },
      {
        id: "c",
        text: "R1 declares BFD Down in about 150 ms and tears down the OSPF adjacency while Gi0/1 stays up/up."
      },
      {
        id: "d",
        text: "R1 transitions BFD to AdminDown after three missed probes and preserves OSPF routes for 40 seconds."
      }
    ],
    correctOptionIds: ["c"],
    explanation: "Intermediate Layer 2 switches hide remote link failures from physical Ethernet link-state signaling, leaving R1's Gi0/1 up/up. Without BFD, OSPF would blackhole traffic for up to 40 seconds waiting for the Dead timer to expire. With 50 ms BFD and multiplier 3, R1 detects forwarding-plane loss in roughly 150 ms and immediately notifies its registered OSPFv2 client to tear down the neighbor and trigger SPF reconvergence.",
    optionBreakdown: {
      a: "Incorrect. Waiting 40 seconds occurs when OSPF relies solely on its native Dead interval without BFD registered on the interface.",
      b: "Incorrect. The fiber cut is between SW1 and R2, so R1's physical link to SW1 maintains Ethernet carrier and stays up/up.",
      c: "Correct. BFD detects three missed 50 ms intervals (~150 ms) across the dark switched path and immediately signals OSPF to drop the adjacency despite Gi0/1 remaining up/up.",
      d: "Incorrect. AdminDown (Sta=0) is an intentional administrative shutdown state, not an unplanned timeout, and BFD notifies OSPF to tear down immediately rather than waiting 40 seconds."
    },
    commandOrRfcRef: "RFC 5880; router ospf / bfd all-interfaces"
  },
  {
    id: "enarsi-ext-bfd-004",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s2",
    conceptTag: "bfd-asymmetric-timer-negotiation",
    scope: "protocol-mechanics",
    format: "single-choice",
    difficulty: "Exam-Level",
    prompt: "R1 and R2 run pure Asynchronous Control BFD ('no bfd echo') with multiplier 3 on both routers. R1 configures 'min-tx 100 min-rx 50' and R2 configures 'min-tx 50 min-rx 200'. What are the negotiated transmit intervals and failure detection times in each direction?",
    options: [
      {
        id: "a",
        text: "R1 transmits every 200 ms (600 ms detection at R2); R2 transmits every 50 ms (150 ms detection at R1)."
      },
      {
        id: "b",
        text: "R1 transmits every 100 ms (300 ms detection at R2); R2 transmits every 50 ms (150 ms detection at R1)."
      },
      {
        id: "c",
        text: "R1 transmits every 50 ms (150 ms detection at R2); R2 transmits every 200 ms (600 ms detection at R1)."
      },
      {
        id: "d",
        text: "R1 transmits every 200 ms (600 ms detection at R2); R2 transmits every 200 ms (600 ms detection at R1)."
      }
    ],
    correctOptionIds: ["a"],
    explanation: "RFC 5880 negotiates transmit rates independently per direction using max(local Desired Min TX, remote Required Min RX) so neither peer overwhelms its neighbor's receiver. From R1 to R2, actual TX = max(100 ms, 200 ms) = 200 ms, giving R2 a Detection Time of 3 x 200 ms = 600 ms. From R2 to R1, actual TX = max(50 ms, 50 ms) = 50 ms, giving R1 a Detection Time of 3 x 50 ms = 150 ms.",
    optionBreakdown: {
      a: "Correct. R1 honors R2's 200 ms RX floor (max(100, 200) = 200 ms; 3 x 200 = 600 ms detection at R2), while R2 sends at max(50, 50) = 50 ms (3 x 50 = 150 ms detection at R1).",
      b: "Incorrect. R1 cannot transmit at 100 ms when R2 advertises a Required Min RX of 200 ms; R1 must slow down to the greater of the two values.",
      c: "Incorrect. This reverses the directional calculation by pairing R1's RX with R1's TX and applying R2's RX floor to R2's own outbound stream.",
      d: "Incorrect. BFD does not force symmetric timers across both directions; R2's Required Min RX of 200 ms limits only R1-to-R2 packets, not R2-to-R1 packets."
    },
    commandOrRfcRef: "RFC 5880 Section 6.8.3 & 6.8.4"
  },
  {
    id: "enarsi-ext-bfd-005",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s2",
    conceptTag: "bfd-poll-final-renegotiation",
    scope: "protocol-mechanics",
    format: "single-choice",
    difficulty: "Hard",
    prompt: "An engineer changes the timers inside an active IOS-XE 'bfd-template' from 50 ms to 150 ms on an established BFD session serving OSPF and BGP. How does RFC 5880 BFD apply the new intervals without disrupting the routing adjacencies?",
    options: [
      {
        id: "a",
        text: "The router sets Sta=AdminDown, pauses client notifications, and restarts the three-way handshake."
      },
      {
        id: "b",
        text: "The router zeroes Your Discriminator in Control packets to force a silent Init-to-Up resynchronization."
      },
      {
        id: "c",
        text: "The router sets Diag=7 in outgoing frames and holds routing protocols until the peer matches its config."
      },
      {
        id: "d",
        text: "The router sends Control packets with Poll (P=1) until the peer replies with Final (F=1) in Sta=Up."
      }
    ],
    correctOptionIds: ["d"],
    explanation: "RFC 5880 performs live, hitless parameter changes using a Poll/Final handshake. The router changing its timers transmits Control packets carrying the new values with the Poll (P=1) flag set while keeping Sta=Up. When the neighbor receives P=1, it adopts the updated schedule and replies with Final (F=1), completing the renegotiation without dropping the BFD session or notifying OSPF and BGP clients.",
    optionBreakdown: {
      a: "Incorrect. Transitioning to AdminDown (Sta=0) explicitly takes the session down for maintenance and forces the remote peer to Down.",
      b: "Incorrect. Clearing Your Discriminator to 0 resets session identification and breaks an established Up session rather than performing hitless timer updates.",
      c: "Incorrect. Diag=7 signals Administratively Down, and BFD peers do not need identical configured timers to remain Up.",
      d: "Correct. The Poll (P=1) and Final (F=1) sequence synchronizes timer changes (including IOS-XE slow-timer transitions) hitlessly while maintaining Sta=Up."
    },
    commandOrRfcRef: "RFC 5880 Section 6.5 & 6.8.3 (Poll Sequence)"
  },
  {
    id: "enarsi-ext-bfd-006",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s2",
    conceptTag: "bfd-multihop-map-prefix-order",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Exam-Level",
    prompt: "R1 (Loopback0 10.255.0.1/32) and R3 (Loopback0 10.255.0.3/32) maintain an Established iBGP peering across an OSPF core, but multi-hop BFD fails to come up. Inspect the snippets below and identify the root cause.",
    cliSnippet: "! --- R1 Configuration ---\nbfd-template multi-hop BFD_MH_CORE\n interval min-tx 100 min-rx 100 multiplier 3\nbfd map ipv4 10.255.0.3/32 10.255.0.1/32 BFD_MH_CORE\nrouter bgp 65001\n neighbor 10.255.0.3 remote-as 65001\n neighbor 10.255.0.3 update-source Loopback0\n neighbor 10.255.0.3 fall-over bfd multi-hop\n\n! --- R3 Configuration ---\nbfd-template multi-hop BFD_MH_CORE\n interval min-tx 100 min-rx 100 multiplier 3\nbfd map ipv4 10.255.0.3/32 10.255.0.1/32 BFD_MH_CORE\nrouter bgp 65001\n neighbor 10.255.0.1 remote-as 65001\n neighbor 10.255.0.1 update-source Loopback0\n neighbor 10.255.0.1 fall-over bfd multi-hop\n\nR1# show bfd neighbors ipv4 10.255.0.3 details\nIPv4 Multihop Sessions\nNeighAddr                              LD/RD         RH/RS     State     Int\n10.255.0.3                               4/0         Down      Down      N/A",
    options: [
      {
        id: "a",
        text: "The multi-hop template omits the echo keyword required to initialize UDP 4784 loopback probing."
      },
      {
        id: "b",
        text: "R3 reversed the destination and source prefixes in its bfd map ipv4 binding for BFD_MH_CORE."
      },
      {
        id: "c",
        text: "R1 and R3 failed to apply the bfd template BFD_MH_CORE command directly under Loopback0 interfaces."
      },
      {
        id: "d",
        text: "Multi-hop BFD requires TTL 255 GTSM matching, which fails across the intermediate OSPF core hops."
      }
    ],
    correctOptionIds: ["b"],
    explanation: "The IOS-XE syntax for multi-hop template binding is 'bfd map ipv4 <dst-prefix>/<len> <src-prefix>/<len> <template>'. On R1, destination 10.255.0.3/32 comes before source 10.255.0.1/32, so R1 correctly spawns a multi-hop session (LD=4). However, R3 copied the identical line instead of swapping destination and source to 'bfd map ipv4 10.255.0.1/32 10.255.0.3/32 BFD_MH_CORE', so R3 fails template lookup and never returns a discriminator (RD=0 on R1).",
    optionBreakdown: {
      a: "Incorrect. RFC 5883 prohibits Echo mode on multi-hop BFD, and IOS-XE rejects the 'echo' command inside 'bfd-template multi-hop'.",
      b: "Correct. 'bfd map ipv4' expects the remote destination prefix first and the local source prefix second; R3 must configure 'bfd map ipv4 10.255.0.1/32 10.255.0.3/32 BFD_MH_CORE'.",
      c: "Incorrect. Multi-hop BFD templates are bound globally by prefix pairs via 'bfd map', not attached to Loopback interfaces.",
      d: "Incorrect. Single-hop BFD (UDP 3784) enforces TTL 255 GTSM, whereas multi-hop BFD (UDP 4784) specifically permits decremented TTL across routed hops."
    },
    commandOrRfcRef: "RFC 5883; bfd-template multi-hop / bfd map ipv4"
  },
  {
    id: "enarsi-ext-bfd-007",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s3",
    conceptTag: "bfd-client-registration-iosxe",
    scope: "cli-commands",
    format: "multi-select",
    difficulty: "Hard",
    prompt: "An IOS-XE router has 'ip cef' enabled and 'bfd template BFD_SH_FAST' applied to GigabitEthernet0/2 (10.2.20.1/24), yet 'show bfd neighbors' returns empty output. Which three configurations register routing or gateway clients to instantiate a BFD session toward 10.2.20.2? (Choose three.)",
    options: [
      {
        id: "a",
        text: "Configure 'bfd slow-timers 500' globally to trigger active probing on templated interfaces."
      },
      {
        id: "b",
        text: "Configure 'bfd' under 'af-interface GigabitEthernet0/2' in EIGRP Named Mode address-family."
      },
      {
        id: "c",
        text: "Configure 'ip route static bfd GigabitEthernet0/2 10.2.20.2' matching the static route entry."
      },
      {
        id: "d",
        text: "Replace the interface template with legacy 'bfd interval 50 min_rx 50 multiplier 3' under Gi0/2."
      },
      {
        id: "e",
        text: "Configure 'standby bfd' under interface GigabitEthernet0/2 alongside the active HSRP group."
      }
    ],
    correctOptionIds: ["b", "c", "e"],
    explanation: "On Cisco IOS-XE, attaching BFD timers or a 'bfd-template' to an interface only defines session parameters; BFD creates sessions on demand exclusively when at least one client protocol registers a neighbor IP. Valid registrations include EIGRP Named Mode ('bfd' inside 'af-interface'), static routes ('ip route static bfd <intf> <next-hop>' matching the static route's exit interface and next-hop), HSRP ('standby bfd'), OSPFv2/v3 ('bfd all-interfaces' or per-interface), and BGP ('fall-over bfd').",
    optionBreakdown: {
      a: "Incorrect. 'bfd slow-timers' only adjusts the Control packet interval used while Echo mode is active; it never creates a session without a registered client.",
      b: "Correct. Enabling 'bfd' under 'af-interface GigabitEthernet0/2' registers EIGRP Named Mode neighbors on that interface with the BFD engine.",
      c: "Correct. 'ip route static bfd GigabitEthernet0/2 10.2.20.2' registers the static route next-hop as a BFD client so dead paths are withdrawn immediately.",
      d: "Incorrect. Switching from 'bfd template' to legacy 'bfd interval' still leaves zero clients registered, so 'show bfd neighbors' stays empty.",
      e: "Correct. Configuring 'standby bfd' registers HSRP gateway peers on GigabitEthernet0/2 with BFD for sub-second failover."
    },
    commandOrRfcRef: "af-interface bfd; ip route static bfd; standby bfd"
  },
  {
    id: "enarsi-ext-bfd-008",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s3",
    conceptTag: "bfd-slow-timers-cli-analysis",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Standard",
    prompt: "An engineer applies single-hop template BFD_SH_FAST (min-tx 50, min-rx 50, multiplier 3, echo) to GigabitEthernet0/1 and inspects 'show bfd neighbors details'. Why do MinTxInt and MinRxInt report 1000000 microseconds instead of 50000 microseconds?",
    cliSnippet: "R1# show bfd neighbors details\nIPv4 Sessions\nNeighAddr                              LD/RD         RH/RS     State     Int\n10.1.12.2                                1/2         Up        Up        Gi0/1\nSession state is UP and using echo function with 50 ms interval.\nSession Host: Hardware\nOurAddr: 10.1.12.1\nLocal Diag: 0, Demand mode: 0, Poll bit: 0\nMinTxInt: 1000000, MinRxInt: 1000000, Multiplier: 3\nReceived MinRxInt: 1000000, Received Multiplier: 3\nRegistered protocols: OSPF BGP\nTemplate: BFD_SH_FAST",
    options: [
      {
        id: "a",
        text: "Hardware offload clamps single-hop Control intervals to 1000 ms on GigabitEthernet interfaces."
      },
      {
        id: "b",
        text: "Peer 10.1.12.2 lacks a matching template and forced Control timers to the 1000 ms floor."
      },
      {
        id: "c",
        text: "Active 50 ms Echo probing allows Control packets to slow to the default 1000 ms slow-timers rate."
      },
      {
        id: "d",
        text: "Sharing one session between OSPF and BGP automatically scales Control packets to 1000 ms."
      }
    ],
    correctOptionIds: ["c"],
    explanation: "The output confirms 'Session state is UP and using echo function with 50 ms interval.' On IOS-XE, Echo mode performs the aggressive 50 ms data-plane liveness checks over UDP 3785, which lets BFD negotiate Control packets (UDP 3784) up to the default 'bfd slow-timers' interval of 1000 ms (1000000 microseconds) via Poll/Final, reducing control-plane overhead without sacrificing sub-second detection.",
    optionBreakdown: {
      a: "Incorrect. Hardware-offloaded BFD easily supports sub-second Control intervals when Echo mode is disabled; the 1000 ms value is driven by active Echo slow-timers.",
      b: "Incorrect. A peer without matching timers would not explain Echo running at 50 ms while both local and received Control timers sit cleanly at the IOS-XE 1000 ms slow-timer default.",
      c: "Correct. When Echo mode is active at 50 ms, IOS-XE automatically scales Control packet MinTxInt and MinRxInt to 1000000 microseconds (1000 ms default bfd slow-timers).",
      d: "Incorrect. Multiplexing OSPF and BGP onto a single BFD session saves sessions and does not alter Control timer scaling."
    },
    commandOrRfcRef: "show bfd neighbors details; bfd slow-timers"
  },
  {
    id: "enarsi-ext-bfd-009",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s3",
    conceptTag: "bfd-dampening-client-protection",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Hard",
    prompt: "R1 shares a single-hop BFD session on Gi0/2 across OSPFv2, HSRP, and a static route ('ip route static bfd Gi0/2 10.2.20.2'). An unstable optic behind an intermediate switch flaps every two seconds, causing constant SPF recalculations and HSRP preemption. An engineer adds 'dampening half-time 2 reuse 1500 suppress 2000 max-suppress-time 10' to the BFD template. How does this protect the registered clients?",
    options: [
      {
        id: "a",
        text: "Once flap penalties reach 2000, BFD holds session notifications down until penalty decays below 1500."
      },
      {
        id: "b",
        text: "Once flap penalties reach 2000, BFD keeps the session state Up so OSPF and HSRP ignore brief drops."
      },
      {
        id: "c",
        text: "Once flap penalties reach 2000, BFD slows Echo intervals by half-time while leaving static routes installed."
      },
      {
        id: "d",
        text: "Once flap penalties reach 2000, BFD suspends only static route withdrawal while permitting OSPF to reconverge."
      }
    ],
    correctOptionIds: ["a"],
    explanation: "IOS-XE BFD dampening assigns a penalty each time a session flaps down. When accumulated penalties hit the suppress threshold (2000), BFD suppresses session re-establishment and withholds Up notifications from all registered clients (OSPF, HSRP, and static routes) until the link stabilizes and the exponentially decayed penalty drops below the reuse threshold (1500) or the max-suppress-time cap (10 seconds) expires. This keeps traffic on stable alternate paths instead of repeatedly churning adjacencies and RIB entries.",
    optionBreakdown: {
      a: "Correct. Suppressing session Up notifications after crossing penalty 2000 until decay below 1500 (capped at 10 s) isolates OSPF, HSRP, and static routes from continuous flap churn.",
      b: "Incorrect. BFD dampening suppresses Up transitions (holding the unstable path down); keeping a broken link Up would blackhole traffic.",
      c: "Incorrect. Dampening does not stretch Echo timers by the half-time value or keep static routes pointing into a flapping next-hop.",
      d: "Incorrect. Because OSPFv2, HSRP, and static routes share the same single-hop BFD session, dampening applies uniformly to the session rather than selectively exempting static routes."
    },
    commandOrRfcRef: "bfd-template single-hop; dampening half-time"
  },
  {
    id: "enarsi-ext-bfd-010",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s4",
    conceptTag: "bfd-c-bit-nsf-sso-graceful-restart",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Exam-Level",
    prompt: "A dual-RP IOS-XE core router runs BGP Graceful Restart and NSF/SSO alongside 50 ms x 3 software-hosted BFD (C=0) toward an eBGP peer. During a planned RP switchover lasting 800 ms, the peer immediately purges all BGP routes instead of maintaining forwarding during Graceful Restart. What explains this behavior and its remediation?",
    options: [
      {
        id: "a",
        text: "BGP Graceful Restart ignores the C bit during switchover; disable BFD on dual-RP peering links."
      },
      {
        id: "b",
        text: "The peer transmits AdminDown during switchover; enable Echo mode to retain BGP routes in CEF."
      },
      {
        id: "c",
        text: "NSF/SSO flushes hardware CEF tables during switchover; increase the BGP Hold Time to 300 seconds."
      },
      {
        id: "d",
        text: "Software BFD (C=0) expires on switchover; use hardware offload (C=1) or check-control-plane-failure."
      }
    ],
    correctOptionIds: ["d"],
    explanation: "The Control Plane Independent (C) flag indicates whether BFD operates independently of the routing CPU. With software BFD (C=0), an 800 ms RP switchover pauses BFD packet generation beyond the 150 ms detection window, triggering a Diag=1 timeout on the peer that aborts BGP Graceful Restart and flushes routes. Deploying hardware-offloaded/SSO-aware BFD (C=1) keeps BFD alive across the switchover, while BGP 'check-control-plane-failure' evaluates the C bit so Graceful Restart and BFD failure detection do not conflict.",
    optionBreakdown: {
      a: "Incorrect. BGP Graceful Restart can coordinate with the BFD C bit via 'check-control-plane-failure', and hardware-offloaded BFD (C=1) works cleanly on dual-RP routers.",
      b: "Incorrect. The peer experiences a Control timeout (Diag=1) rather than receiving AdminDown, and Echo mode does not preserve a software-hosted RP Control session.",
      c: "Incorrect. The entire purpose of NSF/SSO is to keep hardware CEF forwarding intact during an RP switchover; raising BGP Hold Time does not prevent a 150 ms BFD teardown.",
      d: "Correct. Software BFD (C=0) shares fate with the RP CPU and times out during an 800 ms switchover; hardware offload (C=1) or BGP 'check-control-plane-failure' (or relaxing software timers above switchover duration) resolves the conflict."
    },
    commandOrRfcRef: "RFC 5880 Section 4.1 (C Flag); BGP check-control-plane-failure"
  },
  {
    id: "enarsi-ext-bfd-011",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s4",
    conceptTag: "bfd-copp-and-acl-protection",
    scope: "cross-topic-interactions",
    format: "multi-select",
    difficulty: "Hard",
    prompt: "During SNMP polling bursts and BGP route churn on an IOS-XE router, single-hop and multi-hop BFD sessions intermittently drop with Diag=1 while physical interfaces show zero errors. Which two CoPP or ACL measures prevent these false-positive drops? (Choose two.)",
    options: [
      {
        id: "a",
        text: "Classify destination UDP ports 3784, 3785, and 4784 into a dedicated CoPP class above class-default."
      },
      {
        id: "b",
        text: "Restrict ingress interface ACLs to allow only source UDP port 3784 toward destination UDP port 3784."
      },
      {
        id: "c",
        text: "Prioritize IP protocol 89 and TCP port 179 in CoPP to automatically guarantee BFD Control packet delivery."
      },
      {
        id: "d",
        text: "Apply strict uRPF on single-hop links to drop malformed BFD Echo frames before control-plane policing."
      },
      {
        id: "e",
        text: "Permit ephemeral source ports 49152-65535 to destination UDP 3784 and 4784 in ingress interface ACLs."
      }
    ],
    correctOptionIds: ["a", "e"],
    explanation: "When BFD traffic falls into a tightly policed CoPP 'class-default', unrelated CPU bursts like SNMP polling or BGP updates starve BFD packets and trigger Diag=1 (Control Detection Time Expired) drops. Administrators must place destination UDP ports 3784 (single-hop Control), 3785 (Echo), and 4784 (multi-hop Control) into a dedicated CoPP class with sufficient CIR/burst above 'class-default', and ensure interface ACLs allow RFC 5881/5883 ephemeral source ports 49152-65535 toward UDP 3784 and 4784.",
    optionBreakdown: {
      a: "Correct. Dedicated CoPP classification for UDP 3784, 3785, and 4784 isolates BFD from class-default policing during control-plane bursts.",
      b: "Incorrect. BFD Control packets originate from ephemeral source ports 49152-65535, not source port 3784; restricting source port to 3784 breaks legitimate sessions.",
      c: "Incorrect. OSPF (IP protocol 89) and BGP (TCP 179) run in separate transport flows; prioritizing them in CoPP does not protect BFD UDP 3784/3785/4784 packets.",
      d: "Incorrect. Strict uRPF can inadvertently drop legitimate self-addressed BFD Echo packets (Diag=2) rather than preventing CoPP Diag=1 control drops.",
      e: "Correct. Ingress interface ACLs must explicitly permit ephemeral UDP source ports 49152-65535 to destination UDP 3784 and 4784 (plus self-IP UDP 3785 for Echo)."
    },
    commandOrRfcRef: "RFC 5881 Section 4; show policy-map control-plane; show bfd drops"
  },
  {
    id: "enarsi-ext-bfd-012",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s5",
    conceptTag: "bfd-diag2-echo-acl-isolation",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Exam-Level",
    prompt: "R1 and R2 establish a single-hop BFD session over Gi0/1, then the session repeatedly drops right after reaching Up. Review the R1 verification output and R2 interface configuration below. What is the root cause and the quickest command on R1 to confirm Echo-plane isolation?",
    cliSnippet: "R1# show bfd neighbors details\nIPv4 Sessions\nNeighAddr                              LD/RD         RH/RS     State     Int\n10.1.12.2                                1/2         Up        Down      Gi0/1\nSession state is DOWN and using echo function with 50 ms interval.\nOurAddr: 10.1.12.1\nLocal Diag: 2, Demand mode: 0, Poll bit: 0\nMinTxInt: 1000000, MinRxInt: 1000000, Multiplier: 3\nRx Count: 28, Tx Count: 29\nRegistered protocols: OSPF\n\nR2# show running-config interface GigabitEthernet0/1\ninterface GigabitEthernet0/1\n ip address 10.1.12.2 255.255.255.252\n ip access-group LINK_IN in\n bfd template BFD_SH_FAST\n!\nip access-list extended LINK_IN\n permit ospf host 10.1.12.1 host 224.0.0.5\n permit ospf host 10.1.12.1 host 10.1.12.2\n permit udp host 10.1.12.1 range 49152 65535 host 10.1.12.2 eq 3784",
    options: [
      {
        id: "a",
        text: "CoPP on R2 is dropping UDP 3784 Control packets (Diag=2); run 'bfd slow-timers 2000' on R1."
      },
      {
        id: "b",
        text: "ACL LINK_IN on R2 drops self-IP UDP 3785 Echo probes (Diag=2); test with 'no bfd echo' on R1."
      },
      {
        id: "c",
        text: "Mismatched SHA-1 auth types on Gi0/1 trigger Diag=2 teardown; remove 'bfd template' from R1 Gi0/1."
      },
      {
        id: "d",
        text: "OSPF failed to register on R2 Gi0/1 (Diag=2); add 'ip ospf bfd disable' on R1 to reset counters."
      }
    ],
    correctOptionIds: ["b"],
    explanation: "On R1, Rx Count is incrementing (28) and RD=2 is learned, proving UDP 3784 Control packets pass ACL LINK_IN. However, Local Diag: 2 means Echo Function Failed. R1 sends UDP 3785 Echo packets addressed to its own IP (10.1.12.1), which fail to match R2's ACL entry for 'host 10.1.12.2 eq 3784' and hit the implicit deny (strict uRPF or missing CEF on a peer can cause the same Diag=2 symptom). Temporarily configuring 'no bfd echo' on R1 isolates Echo loopback failures from Control-plane reachability before updating ACL LINK_IN to permit UDP 3785 toward 10.1.12.1.",
    optionBreakdown: {
      a: "Incorrect. CoPP Control packet loss reports Diag=1 (Control Detection Time Expired), whereas Diag=2 specifically identifies Echo Function Failed.",
      b: "Correct. ACL LINK_IN permits only Control packets destined to 10.1.12.2 UDP 3784 and drops R1's self-addressed 10.1.12.1 UDP 3785 Echo probes (Diag=2); 'no bfd echo' immediately confirms Control-only stability.",
      c: "Incorrect. Authentication mismatches prevent the session from ever learning RD or reaching Up and increment 'Auth Failure' in 'show bfd drops' rather than Diag=2.",
      d: "Incorrect. Both RD=2 and 'Registered protocols: OSPF' confirm client registration succeeded; 'ip ospf bfd disable' would tear down the OSPF registration instead of isolating Echo drops."
    },
    commandOrRfcRef: "RFC 5880 Diag=2; show bfd neighbors details; no bfd echo"
  },
  {
    id: "enarsi-ext-bfd-013",
    certId: "ccnp-enarsi",
    topicId: "bfd-operations",
    sectionId: "bfd-operations-s5",
    conceptTag: "bfd-auth-type-mismatch",
    scope: "protocol-mechanics",
    format: "scenario",
    difficulty: "Exam-Level",
    prompt: "R1 and R2 have CEF enabled, OSPFv2 registered with BFD, identical 50 ms timers, and matching key chain 'BFD_KEYS' (key 1, identical key-string). R1 uses 'authentication sha-1 keychain BFD_KEYS' while R2 uses 'authentication meticulous-sha-1 keychain BFD_KEYS'. Both routers stay Down with RD=0 and show incrementing 'Auth Failure' counters in 'show bfd drops'. What RFC 5880 mismatch causes the drops?",
    options: [
      {
        id: "a",
        text: "Meticulous SHA-1 uses a 24-byte trailer instead of 28 bytes, causing a BFD Length field mismatch."
      },
      {
        id: "b",
        text: "Keyed SHA-1 sets the A flag to 0 on steady-state Up frames while Meticulous SHA-1 keeps A set to 1."
      },
      {
        id: "c",
        text: "R1 transmits Auth Type 4 (Keyed SHA-1) while R2 expects Auth Type 5 (Meticulous Keyed SHA-1)."
      },
      {
        id: "d",
        text: "Meticulous SHA-1 requires UDP 4784 encapsulation while standard Keyed SHA-1 transmits over UDP 3784."
      }
    ],
    correctOptionIds: ["c"],
    explanation: "RFC 5880 defines Keyed SHA-1 as Auth Type 4 and Meticulous Keyed SHA-1 as Auth Type 5 (which increments the sequence number on every Control packet rather than periodically). Even with identical keychain secrets and key IDs, both peers must agree on the exact Auth Type; otherwise incoming packets fail authentication validation, increment 'Auth Failure' in 'show bfd drops', and never advance out of Down (RD=0).",
    optionBreakdown: {
      a: "Incorrect. Both Keyed SHA-1 and Meticulous Keyed SHA-1 use a 28-byte Authentication Section (total BFD Length 52 bytes); 24 bytes is the MD5 section size.",
      b: "Incorrect. Both SHA-1 modes keep A=1 on every authenticated BFD Control packet; neither clears the A flag during steady-state operation.",
      c: "Correct. Auth Type 4 (sha-1) and Auth Type 5 (meticulous-sha-1) are incompatible on the wire, causing immediate authentication drops despite matching keychains.",
      d: "Incorrect. Authentication modes are independent of single-hop (UDP 3784) vs multi-hop (UDP 4784) transport selection."
    },
    commandOrRfcRef: "RFC 5880 Section 4.1 (Auth Types 4 & 5); show bfd drops"
  }
];
