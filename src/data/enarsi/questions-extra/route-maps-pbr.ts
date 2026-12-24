import type { QuizQuestion } from '@/types';

export const ENARSI_EXTRA_ROUTE_MAPS_PBR: QuizQuestion[] = [
  {
    id: "enarsi-ext-pbr-001",
    certId: "ccnp-enarsi",
    topicId: "route-maps-pbr",
    sectionId: "route-maps-pbr-s5",
    conceptTag: "pbr-vrf-select-return-leaking",
    scope: "cross-topic-interactions",
    format: "cli-analysis",
    difficulty: "Exam-Level",
    prompt: "R1 is the sole gateway between the global LAN and VRF CORP_VRF, and routers inside CORP_VRF point a default route toward R1. Clients in 10.20.10.0/24 cannot establish TCP sessions to application server 172.16.50.10 inside CORP_VRF. Based on the CLI output from R1, which configuration change resolves the connectivity failure?",
    cliSnippet: "R1# show ip policy\nInterface      Route map\nGi0/1          RM_VRF_SELECT\n\nR1# show route-map RM_VRF_SELECT\nroute-map RM_VRF_SELECT, permit, sequence 10\n  Match clauses:\n    ip address (access-lists): ACL_APP_CLIENTS\n  Set clauses:\n    vrf CORP_VRF\n  Policy routing matches: 428 packets, 27392 bytes\n\nR1# show ip cef 10.20.10.50\n10.20.10.0/24\n  nexthop 10.0.10.2 GigabitEthernet0/1\n\nR1# show ip cef vrf CORP_VRF 172.16.50.10\n172.16.50.0/24\n  nexthop 172.16.99.2 GigabitEthernet0/2\n\nR1# show ip cef vrf CORP_VRF 10.20.10.50\n0.0.0.0/0\n  no route",
    options: [
      {
        id: "a",
        text: "Apply ip local policy route-map RM_VRF_SELECT globally and bind RM_VRF_SELECT inbound on Gi0/2 to steer reply traffic."
      },
      {
        id: "b",
        text: "Add set ip next-hop recursive 172.16.99.2 to sequence 10 and append a trailing permit 20 clause to forward remaining flows."
      },
      {
        id: "c",
        text: "Configure ip route vrf CORP_VRF 10.20.10.0 255.255.255.0 10.0.10.2 global to leak the client return route into CORP_VRF."
      },
      {
        id: "d",
        text: "Replace set vrf CORP_VRF with set ip default next-hop 172.16.99.2 in sequence 10 to bypass global routing lookups for the server."
      }
    ],
    correctOptionIds: ["c"],
    explanation: "The show ip policy and show route-map outputs confirm that RM_VRF_SELECT is attached inbound on Gi0/1 and actively steering forward packets into CORP_VRF (428 policy routing matches). Inside CORP_VRF, CEF has a valid forward route to 172.16.50.10 via 172.16.99.2 on Gi0/2, so forward traffic reaches the server. However, show ip cef vrf CORP_VRF 10.20.10.50 returns 'no route', causing R1 to drop return SYN-ACK packets arriving from CORP_VRF on Gi0/2. PBR VRF-select (set vrf) only handles the forward ingress lookup; return traffic requires explicit VRF-to-global route leaking via 'ip route vrf CORP_VRF 10.20.10.0 255.255.255.0 10.0.10.2 global' so CORP_VRF can resolve the global next-hop 10.0.10.2 out Gi0/1.",
    optionBreakdown: {
      a: "Incorrect. The ip local policy command affects only router-originated packets, not transit client traffic already matching on Gi0/1. Applying RM_VRF_SELECT (which executes set vrf CORP_VRF) inbound on Gi0/2 keeps return packets inside CORP_VRF instead of forwarding them to the global table.",
      b: "Incorrect. Forward traffic already matches sequence 10 and resolves 172.16.50.10 via 172.16.99.2 inside CORP_VRF. In addition, set ip next-hop recursive looks up the next-hop in the global routing table, and PBR does not drop unmatched packets when a trailing permit clause is omitted.",
      c: "Correct. Adding the static VRF-to-global leaked route installs 10.20.10.0/24 into CORP_VRF pointing to the global table next-hop 10.0.10.2 (reachable via Gi0/1), enabling return packets from 172.16.50.10 to reach the clients.",
      d: "Incorrect. The set ip default next-hop clause checks explicit global RIB routes before applying PBR rather than bypassing them, cannot forward directly to a VRF next-hop from the global table, and still leaves CORP_VRF with no return route to 10.20.10.0/24."
    },
    commandOrRfcRef: "show ip policy, show route-map, show ip cef vrf, ip route vrf <name> <prefix> <mask> <next-hop> global"
  }
];
