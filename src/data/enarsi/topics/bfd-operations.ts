import type { Topic } from '@/types/curriculum';

export const bfdOperationsTopic: Topic = {
  id: 'bfd-operations',
  certId: 'ccnp-enarsi',
  domainId: 'enarsi-d1',
  blueprintCode: '1.10',
  title: 'Bidirectional Forwarding Detection (BFD)',
  subtitle: 'Single-Hop & Multi-Hop Wire Framing, Session FSM, Timer Negotiation, IOS-XE Templates & Client Registration',
  summary: 'Detect Layer 3 forwarding-plane failures in milliseconds using RFC 5880-5883 BFD Asynchronous and Echo modes, inspect the 24-byte control header and optional authentication section, negotiate timers via Poll/Final handshakes, deploy single-hop and multi-hop IOS-XE templates with client registration across OSPF, EIGRP, BGP, static routes, and HSRP, preserve NSF/SSO with the C bit, protect UDP 3784/3785/4784 in CoPP, and troubleshoot drops.',
  difficulty: 'Intermediate',
  estimatedMinutes: 50,
  protocolTags: ['Routing', 'OSPF', 'EIGRP', 'BGP', 'IPv6', 'Security', 'Troubleshooting'],
  rfcReferences: ['RFC 5880', 'RFC 5881', 'RFC 5882', 'RFC 5883'],
  officialDocs: [
    {
      title: 'IP Routing: BFD Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/iproute_bfd/configuration/xe-17/irb-xe-17-book.html',
      note: 'Covers single-hop and multi-hop BFD templates, bfd map bindings, Echo mode, dampening, and client registration for OSPF, EIGRP, BGP, static routes, and HSRP.',
    },
    {
      title: 'RFC 5880 — Bidirectional Forwarding Detection (BFD)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc5880',
      note: 'Defines the 24-byte BFD Control packet header, diagnostic codes, authentication sections, four-state FSM, and Poll/Final timer negotiation.',
    },
    {
      title: 'RFC 5881 — Bidirectional Forwarding Detection (BFD) for IPv4 and IPv6 (Single Hop)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc5881',
      note: 'Specifies UDP port 3784 for single-hop Control, UDP port 3785 for Echo, ephemeral source ports 49152-65535, and GTSM TTL/Hop Limit 255 verification.',
    },
    {
      title: 'RFC 5883 — Bidirectional Forwarding Detection (BFD) for Multihop Paths',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc5883',
      note: 'Specifies UDP port 4784 for multi-hop BFD Control sessions, disables GTSM TTL 255 enforcement, and prohibits Echo mode.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Enterprise Edge Router (IOS-XE)',
      roleInDomain: 'Terminates single-hop BFD sessions toward aggregation switches/routers and multi-hop BFD sessions toward route reflectors.',
      protocolExchange: 'Exchanges UDP 3784 Control and UDP 3785 Echo packets on local links and UDP 4784 Control packets across routed loopbacks.',
      failureImpact: 'Missing ip cef or unconfigured routing client registration prevents any BFD session from initializing even with interface templates applied.',
    },
    {
      equipmentType: 'Intermediate L2 Transport Switch (Catalyst)',
      roleInDomain: 'Bridges Layer 2 frames transparently between BFD-speaking routers on shared Ethernet or metro segments.',
      protocolExchange: 'Forwards UDP 3784/3785 frames transparently while hiding remote fiber cuts from local Ethernet link-state signaling.',
      failureImpact: 'When the far side fails behind an L2 switch, local ports stay up/up; without BFD, routing protocols wait 10-180 seconds to converge.',
    },
    {
      equipmentType: 'Core Aggregation Router (IOS-XE)',
      roleInDomain: 'Acts as single-hop BFD peer for IGPs and HSRP while looping Echo packets in its CEF data plane.',
      protocolExchange: 'Loops received UDP 3785 Echo packets back to the sender using CEF without punting every Echo probe to the BFD CPU process.',
      failureImpact: 'Strict uRPF or interface ACLs blocking self-addressed UDP 3785 traffic drop Echo probes and trigger Diag=2 session teardown.',
    },
    {
      equipmentType: 'BGP Route Reflector (Core-RR)',
      roleInDomain: 'Maintains multi-hop BFD Control sessions over UDP 4784 to detect unreachable iBGP next hops across multiple IGP hops.',
      protocolExchange: 'Binds prefix pairs with bfd map ipv4/ipv6 and negotiates UDP 4784 Control intervals with Required Min Echo RX Interval set to 0.',
      failureImpact: 'Enabling Echo on multi-hop templates or reversing bfd map dst/src prefixes keeps multi-hop sessions permanently Down.',
    },
  ],
  prerequisites: ['ospf-advanced', 'bgp-advanced'],
  relatedTopicIds: [
    'ospf-advanced',
    'eigrp-advanced',
    'bgp-advanced',
    'router-security-copp-urpf',
  ],
  sections: [
    {
      id: 'bfd-operations-s1',
      heading: 'BFD Architecture, Modes & Wire Framing',
      summary: 'Understand why BFD separates sub-second liveness detection from routing protocols, compare Asynchronous, Echo, and Demand modes, and decode the 24-byte control header and optional authentication section.',
      content: [
        'Routing protocols carry complex neighbor databases and topology state, making sub-second Hello timers expensive on control-plane CPUs and fragile across intermediate Layer 2 switches. Bidirectional Forwarding Detection (BFD) provides a lightweight, protocol-independent liveness service that detects forwarding-plane failures in milliseconds and notifies every registered routing client simultaneously.',
      ],
      lessons: [
        {
          id: 'bfd-operations-s1-l1',
          heading: 'Why BFD Exists & Asynchronous vs Echo vs Demand Modes',
          summary: 'Why routing Hellos are slow across switched paths and how Asynchronous, Echo, and Demand modes detect forwarding loss.',
          content: [
            'Native protocol timers such as OSPF Dead Interval (`40` seconds default) or BGP Hold Time (`180` seconds default) react far too slowly for real-time voice and enterprise WAN traffic. Even when an Ethernet fiber link breaks behind an intermediate switch or media converter, the local router port remains `up/up` because carrier loss does not propagate across Layer 2 bridges. BFD solves this by sending compact probes across the actual forwarding path and signaling any registered protocol the instant forwarding fails.',
            'BFD defines three operating modes in `RFC 5880`. In Asynchronous mode, both peers periodically transmit BFD Control packets on UDP `3784` (single-hop) or UDP `4784` (multi-hop); if a router fails to receive a Control packet within `Detect Mult` multiplied by the negotiated interval, the session transitions to `Down`. Demand mode sets the `D` bit to suppress periodic Control packets once `Up` and relies on explicit Poll exchanges or external triggers, though Cisco IOS-XE leaves Demand mode disabled by default.',
            'Echo mode (`RFC 5881`) pairs with Asynchronous Control packets on single-hop links and is enabled by default on Cisco IOS-XE (`bfd echo`). The sender transmits UDP `3785` Echo packets whose destination IP equals the sender’s own interface IP address, forcing the neighbor to forward the packet straight back through its CEF data plane without invoking the neighbor’s BFD CPU process. Because Echo tests the bidirectional data plane at high rate, IOS-XE automatically slows Asynchronous Control packets to `bfd slow-timers` (`1000` ms default) while Echo probes verify sub-second liveness.',
          ],
          comparisonTable: {
            headers: [
              'Mode',
              'UDP Port',
              'Forwarding Path Tested',
              'Multi-Hop Support',
              'Cisco IOS-XE Default',
            ],
            rows: [
              [
                'Asynchronous Control',
                '`3784` (1-hop) / `4784` (m-hop)',
                'Peer-to-peer BFD state exchange',
                'Yes (`RFC 5883`)',
                'Always active for handshake and slow-timers',
              ],
              [
                'Echo Mode',
                '`3785` (1-hop only)',
                'Looped via neighbor CEF data plane',
                'No (prohibited)',
                'Enabled by default (`bfd echo`) on single-hop',
              ],
              [
                'Demand Mode',
                '`3784` / `4784` (`D=1`)',
                'On-demand Poll/Final checks only',
                'RFC defined',
                'Disabled (`D=0`) on IOS-XE',
              ],
            ],
          },
          keyTakeaways: [
            'BFD decouples sub-second forwarding failure detection from heavy routing control planes and detects silent failures behind L2 switches.',
            'Echo mode (`UDP 3785`) loops packets through the neighbor’s CEF data plane using the sender’s own IP as destination, letting Control packets slow to `1000` ms.',
            'Multi-hop BFD runs only in Asynchronous Control mode (`UDP 4784`); Echo mode cannot be used across multiple hops.',
          ],
        },
        {
          id: 'bfd-operations-s1-l2',
          heading: '24-Byte BFD Control Packet Header (RFC 5880)',
          summary: 'Decode every field in the mandatory 24-byte BFD Control header, UDP transport ports, GTSM TTL 255 checks, and diagnostic codes.',
          content: [
            'Every BFD Control packet carries a fixed 24-byte header encapsulated directly inside UDP. Single-hop sessions (`RFC 5881`) use ephemeral source port `49152–65535`, destination UDP port `3784`, and set IPv4 `TTL` or IPv6 Hop Limit to `255` so the receiver can enforce Generalized `TTL` Security Mechanism (GTSM) checks and reject off-link spoofed packets. Multi-hop sessions (`RFC 5883`) use destination UDP port `4784` with standard decremented `TTL` values.',
            'Byte 0 packs the 3-bit `Vers` (`1`) and 5-bit `Diag` diagnostic reason code (`0`–`8`), while Byte 1 packs the 2-bit session state `Sta` (`0`=`AdminDown`, `1`=`Down`, `2`=`Init`, `3`=`Up`) followed by six 1-bit control flags (`P`, `F`, `C`, `A`, `D`, `M`). Bytes 2–3 carry `Detect Mult` and `Length` (`24` bytes without authentication, or `24 + Auth Len` when `A=1`), followed by two 32-bit discriminators and three 32-bit timer values expressed in microseconds (`Desired Min TX Interval`, `Required Min RX Interval`, and `Required Min Echo RX Interval`, where `0` disables Echo).',
          ],
          headerDiagrams: [
            {
              id: 'bfd-operations-s1-l2-hd1-bfd-control-packet-mandatory-header-rfc-5880-sec',
              title: 'BFD Control Packet Mandatory Header (RFC 5880 Section 4.1)',
              subtitle: '24-byte fixed header carried over UDP 3784 (single-hop, TTL 255) or UDP 4784 (multi-hop)',
              encapsulationStack: [
                'Ethernet II (0x0800 IPv4 / 0x86DD IPv6)',
                'IPv4 (Proto 17, TTL 255 single-hop) / IPv6 (NextHdr 17, HopLimit 255)',
                'UDP (Src 49152–65535, Dst 3784 or 4784)',
                'BFD Control Header (24 B)',
              ],
              totalOverheadBytes: '24 bytes',
              fields: [
                {
                  name: 'Vers',
                  bits: '3 bits',
                  offset: 'Byte 0, bits 0–2',
                  valueExample: '1',
                  description: 'BFD protocol version; RFC 5880 defines version 1. Packets with any other version are discarded.',
                  colorTone: 'blue',
                },
                {
                  name: 'Diag',
                  bits: '5 bits',
                  offset: 'Byte 0, bits 3–7',
                  valueExample: '0 (No Diagnostic)',
                  description: 'Diagnostic code (0–8) explaining why the local session last changed state (e.g., 1=Control Detection Expired, 2=Echo Failed, 3=Neighbor Signaled Down).',
                  colorTone: 'emerald',
                },
                {
                  name: 'Sta',
                  bits: '2 bits',
                  offset: 'Byte 1, bits 0–1',
                  valueExample: '3 (Up)',
                  description: 'Current local BFD session state: 0=AdminDown, 1=Down, 2=Init, 3=Up.',
                  colorTone: 'amber',
                },
                {
                  name: 'P (Poll)',
                  bits: '1 bit',
                  offset: 'Byte 1, bit 2',
                  valueExample: '0',
                  description: 'Set to 1 when requesting parameter verification or live timer renegotiation; peer responds with F=1.',
                  colorTone: 'violet',
                },
                {
                  name: 'F (Final)',
                  bits: '1 bit',
                  offset: 'Byte 1, bit 3',
                  valueExample: '0',
                  description: 'Set to 1 in immediate response to a received packet with P=1, acknowledging updated timers or state.',
                  colorTone: 'cyan',
                },
                {
                  name: 'C (Control Plane Indep.)',
                  bits: '1 bit',
                  offset: 'Byte 1, bit 4',
                  valueExample: '1',
                  description: '1 indicates BFD runs independently of the routing control plane (e.g., hardware offload) and survives NSF/SSO switchovers.',
                  colorTone: 'zinc',
                },
                {
                  name: 'A (Auth Present)',
                  bits: '1 bit',
                  offset: 'Byte 1, bit 5',
                  valueExample: '0',
                  description: '1 indicates an optional Authentication Section begins immediately at Byte 24 and increases Length beyond 24.',
                  colorTone: 'violet',
                },
                {
                  name: 'D (Demand)',
                  bits: '1 bit',
                  offset: 'Byte 1, bit 6',
                  valueExample: '0',
                  description: '1 requests Demand mode to suppress periodic Control packets once Up; 0 keeps Asynchronous mode active.',
                  colorTone: 'emerald',
                },
                {
                  name: 'M (Multipoint)',
                  bits: '1 bit',
                  offset: 'Byte 1, bit 7',
                  valueExample: '0',
                  description: 'Reserved for multipoint BFD extensions (RFC 8562); must be 0 in standard point-to-point sessions.',
                  colorTone: 'amber',
                },
                {
                  name: 'Detect Mult',
                  bits: '8 bits',
                  offset: 'Byte 2',
                  valueExample: '3',
                  description: 'Detection time multiplier (nonzero integer); peer multiplies negotiated interval by this value to compute failure timeout.',
                  colorTone: 'violet',
                },
                {
                  name: 'Length',
                  bits: '8 bits',
                  offset: 'Byte 3',
                  valueExample: '24',
                  description: 'Total BFD Control packet length in bytes: 24 when A=0, or 24 + Auth Len when A=1.',
                  colorTone: 'zinc',
                },
                {
                  name: 'My Discriminator',
                  bits: '32 bits',
                  offset: 'Bytes 4–7',
                  valueExample: '0x10000001',
                  description: 'Unique nonzero 32-bit session identifier chosen by the transmitting router to demultiplex inbound packets.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Your Discriminator',
                  bits: '32 bits',
                  offset: 'Bytes 8–11',
                  valueExample: '0x20000002',
                  description: 'Discriminator received from the remote peer; set to 0 until the peer’s My Discriminator is learned.',
                  colorTone: 'blue',
                },
                {
                  name: 'Desired Min TX Interval',
                  bits: '32 bits',
                  offset: 'Bytes 12–15',
                  valueExample: '50000 (50 ms)',
                  description: 'Minimum interval in microseconds at which the local system wishes to transmit BFD Control packets.',
                  colorTone: 'amber',
                },
                {
                  name: 'Required Min RX Interval',
                  bits: '32 bits',
                  offset: 'Bytes 16–19',
                  valueExample: '50000 (50 ms)',
                  description: 'Minimum interval in microseconds between inbound BFD Control packets the local system can support.',
                  colorTone: 'amber',
                },
                {
                  name: 'Required Min Echo RX Interval',
                  bits: '32 bits',
                  offset: 'Bytes 20–23',
                  valueExample: '50000 (50 ms)',
                  description: 'Minimum interval in microseconds between looped Echo packets the neighbor can support; 0 disables Echo mode.',
                  colorTone: 'amber',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Diag Code', 'RFC 5880 Name', 'Operational Meaning'],
            rows: [
              [
                '`0`',
                'No Diagnostic',
                'Normal startup or steady-state operation with no error recorded.',
              ],
              [
                '`1`',
                'Control Detection Time Expired',
                'No BFD Control packet received before `Detect Mult` timeout elapsed.',
              ],
              [
                '`2`',
                'Echo Function Failed',
                'Looped UDP `3785` Echo packets timed out while Control link may remain reachable.',
              ],
              [
                '`3`',
                'Neighbor Signaled Session Down',
                'Remote peer sent `Sta=Down` or `Sta=AdminDown`, forcing local session Down.',
              ],
              [
                '`4`',
                'Forwarding Plane Reset',
                'Local forwarding engine restarted or cleared BFD state independently of control plane.',
              ],
              [
                '`5`',
                'Path Down',
                'Underlying interface, tunnel, or path tracking signaled link failure.',
              ],
              [
                '`6`',
                'Concatenated Path Down',
                'Upstream concatenated path segment reported a forwarding failure.',
              ],
              [
                '`7`',
                'Administratively Down',
                'Local administrator shut down BFD or the underlying interface (`Sta=AdminDown`).',
              ],
              [
                '`8`',
                'Reverse Concatenated Path Down',
                'Reverse direction of a concatenated path reported failure.',
              ],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'GTSM TTL 255 Protection on Single-Hop BFD',
            body: 'Per `RFC 5881`, single-hop BFD Control (`UDP 3784`) and Echo (`UDP 3785`) packets must originate with IPv4 `TTL 255` or IPv6 Hop Limit `255` and be verified as `255` on receipt, blocking spoofed off-link attacks.',
          },
          keyTakeaways: [
            'The mandatory BFD Control header is `24` bytes (`Length=24` when `A=0`) and encodes all timer intervals in microseconds.',
            'Setting `Required Min Echo RX Interval` to `0` signals that the system refuses Echo packets, which is mandatory in multi-hop BFD.',
            '`Diag` codes `1` (Control expired), `2` (Echo failed), `3` (Neighbor Down), and `7` (AdminDown) pinpoint why a session dropped.',
          ],
        },
        {
          id: 'bfd-operations-s1-l3',
          heading: 'Optional BFD Authentication Section (RFC 5880)',
          summary: 'Compare Simple Password, MD5, and SHA-1 authentication headers appended at Byte 24 when the A flag is set.',
          content: [
            'Because BFD triggers sub-second routing teardowns, an unauthenticated spoofed packet could sever adjacencies across an entire network. When the `A` bit in Byte 1 is set to `1`, an optional Authentication Section begins immediately at Byte 24 and increases the BFD `Length` field to `24 + Auth Len`. On Cisco IOS-XE, authentication is bound to a `key chain` inside `bfd-template` using `authentication sha-1 keychain <name>` or `md5` options.',
            '`RFC 5880` defines five authentication types across three families. Simple Password (`Auth Type 1`) carries a plaintext password with `Auth Len` equal to `3 + password_length` bytes (`Auth Type`, `Auth Len`, `Auth Key ID`, and password) and omits any `Reserved` or `Sequence Number` fields. Keyed MD5 (`Auth Type 2`) and Meticulous Keyed MD5 (`Auth Type 3`) use `Auth Len 24` with a 32-bit `Sequence Number` and 128-bit digest. Keyed SHA-1 (`Auth Type 4`) and Meticulous Keyed SHA-1 (`Auth Type 5`) use `Auth Len 28` with a 32-bit `Sequence Number` and 160-bit hash; Meticulous variants increment the sequence number on every transmitted packet rather than occasionally.',
          ],
          headerDiagrams: [
            {
              id: 'bfd-operations-s1-l3-hd1-bfd-keyed-meticulous-keyed-sha-1-authentication-',
              title: 'BFD Keyed / Meticulous Keyed SHA-1 Authentication Section (RFC 5880 Section 4.4)',
              subtitle: '28-byte extension starting at Byte 24 when A=1 (total BFD Length = 52 bytes)',
              encapsulationStack: [
                'Ethernet II / IPv4 or IPv6',
                'UDP (Dst 3784 or 4784)',
                'BFD Control Header (24 B, A=1, Length=52)',
                'BFD SHA-1 Authentication Section (28 B)',
              ],
              totalOverheadBytes: '28 bytes',
              fields: [
                {
                  name: 'Auth Type',
                  bits: '8 bits',
                  offset: 'Byte 0',
                  valueExample: '4 (Keyed SHA-1) / 5 (Meticulous)',
                  description: 'Authentication algorithm identifier: 1=Simple Password, 2=Keyed MD5, 3=Meticulous Keyed MD5, 4=Keyed SHA-1, 5=Meticulous Keyed SHA-1.',
                  colorTone: 'blue',
                },
                {
                  name: 'Auth Len',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '28',
                  description: 'Length in bytes of the Authentication Section itself (28 bytes for SHA-1, 24 bytes for MD5, 3 + key length for Simple Password).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Auth Key ID',
                  bits: '8 bits',
                  offset: 'Byte 2',
                  valueExample: '1',
                  description: 'Keychain key ID used to compute the digest, enabling hitless key rotation between BFD peers.',
                  colorTone: 'violet',
                },
                {
                  name: 'Reserved',
                  bits: '8 bits',
                  offset: 'Byte 3',
                  valueExample: '0x00',
                  description: 'Set to zero on transmission and ignored on receipt; aligns the 32-bit Sequence Number on a 4-byte boundary.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Sequence Number',
                  bits: '32 bits',
                  offset: 'Bytes 4–7',
                  valueExample: '0x000004A2',
                  description: 'Anti-replay counter; increments occasionally in Keyed mode (Type 4) or on every Control packet in Meticulous Keyed mode (Type 5).',
                  colorTone: 'rose',
                },
                {
                  name: 'Auth Key / Hash',
                  bits: '160 bits',
                  offset: 'Bytes 8–27',
                  valueExample: '20-byte SHA-1 digest',
                  description: '160-bit SHA-1 authentication digest computed over the entire BFD Control packet with this field zeroed and key appended.',
                  colorTone: 'violet',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Auth Type', 'Algorithm', 'Auth Len', 'Sequence Number Behavior'],
            rows: [
              [
                '`1`',
                'Simple Password',
                '`3 + password_length`',
                'None (no Reserved or Sequence Number bytes)',
              ],
              [
                '`2` / `3`',
                'Keyed MD5 / Meticulous Keyed MD5',
                '`24` bytes',
                '`32`-bit counter; Type `2` occasional, Type `3` every packet',
              ],
              [
                '`4` / `5`',
                'Keyed SHA-1 / Meticulous Keyed SHA-1',
                '`28` bytes',
                '`32`-bit counter; Type `4` occasional, Type `5` every packet',
              ],
            ],
          },
          keyTakeaways: [
            'Setting `A=1` appends the Authentication Section at Byte 24 and updates `Length` to `24 + Auth Len` (`52` bytes for SHA-1).',
            'Simple Password (`Auth Type 1`) lacks `Reserved` and `Sequence Number` fields, whereas MD5 (`24` B) and SHA-1 (`28` B) include anti-replay sequence counters.',
            'Both peers must agree on `Auth Type` (Keyed vs Meticulous Keyed) as well as keychain secret and key ID.',
          ],
        },
      ],
      equipmentDiagram: {
        id: 'eq-bfd-operations',
        title: 'Single-Hop & Multi-Hop BFD Topology Across L2 Transport',
        caption: 'Edge-R1 runs single-hop BFD Control (UDP 3784) and CEF-looped Echo (UDP 3785) to Core-R2 across Transport-SW, plus multi-hop BFD Control (UDP 4784) to Core-RR.',
        nodes: [
          {
            id: 'r1',
            label: 'Edge-R1',
            role: 'Single-Hop & Multi-Hop BFD Speaker',
            x: 13,
            y: 50,
            tone: 'blue',
          },
          {
            id: 'l2sw',
            label: 'Transport-SW',
            role: 'Intermediate L2 Ethernet Switch',
            x: 38,
            y: 50,
            tone: 'emerald',
          },
          {
            id: 'r2',
            label: 'Core-R2',
            role: 'Single-Hop Peer & Echo Loopback',
            x: 62,
            y: 50,
            tone: 'amber',
          },
          {
            id: 'rr',
            label: 'Core-RR',
            role: 'Multi-Hop iBGP Route Reflector',
            x: 87,
            y: 50,
            tone: 'violet',
          },
        ],
        links: [
          {
            fromId: 'r1',
            toId: 'l2sw',
            label: 'UDP 3784 / 3785 (TTL 255)',
            protocol: 'BFD',
            bidirectional: true,
          },
          {
            fromId: 'l2sw',
            toId: 'r2',
            label: 'L2 Switched BFD Frames',
            protocol: 'BFD',
            bidirectional: true,
          },
          {
            fromId: 'r1',
            toId: 'rr',
            label: 'Multi-Hop UDP 4784 (No Echo)',
            protocol: 'BFD',
            bidirectional: true,
          },
        ],
      },
      keyTakeaways: [
        'BFD isolates sub-second failure detection from routing protocol hellos and catches dark forwarding failures across intermediate L2 switches.',
        'Single-hop uses UDP `3784` (Control) and `3785` (Echo) with TTL/Hop Limit `255`, while multi-hop uses UDP `4784` with decremented TTL and no Echo.',
        'The 24-byte Control header carries discriminators, microsecond timers, flags (`P`, `F`, `C`, `A`, `D`, `M`), diagnostic codes, and optional SHA-1/MD5 authentication.',
      ],
    },
    {
      id: 'bfd-operations-s2',
      heading: 'Session State Machine, Timer Negotiation & Multi-Hop BFD',
      summary: 'Trace the four-state BFD three-way handshake, compute negotiated transmit and detection intervals during Poll/Final updates, and deploy multi-hop BFD over UDP 4784.',
      content: [
        'Before notifying any routing protocol, two BFD peers must verify bidirectional reachability through a deterministic four-state finite state machine and agree on transmit and receive intervals independently for each direction. This part walks through the three-way handshake, Poll/Final live timer renegotiation, and multi-hop BFD operation.',
      ],
      lessons: [
        {
          id: 'bfd-operations-s2-l1',
          heading: 'Three-Way Handshake (AdminDown, Down, Init, Up)',
          summary: 'Step through the four BFD states and discriminator exchange that ensure both directions are verified before reaching Up.',
          content: [
            'BFD uses a four-state machine consisting of `AdminDown` (`Sta=0`), `Down` (`Sta=1`), `Init` (`Sta=2`), and `Up` (`Sta=3`). A session begins in `Down` with `Your Discriminator` set to `0` and transmits Control packets containing its locally chosen nonzero `My Discriminator` at a conservative rate (at least `1` second until `Up`). Only after hearing a peer’s packet does a router populate `Your Discriminator` and advance toward `Up`.',
            'The three-way handshake prevents unidirectional forwarding paths from triggering premature adjacency formation: a router moves from `Down` to `Init` when it receives `Sta=Down`, and advances from `Init` (or `Down`) to `Up` only when it receives `Sta=Init` or `Sta=Up`. Conversely, `AdminDown` (`Sta=0`) signals intentional administrative shutdown; while either side advertises `AdminDown`, the peer drops to `Down` (`Diag=3`) and cannot enter `Init` or `Up`.',
          ],
          sequence: [
            {
              label: '1. Down (Sta=1)',
              detail: 'Both peers start in `Down` with `Your Discriminator=0` and send slow Control packets advertising their nonzero `My Discriminator`.',
            },
            {
              label: '2. Init (Sta=2)',
              detail: 'Upon receiving the peer’s `Sta=Down` packet, Router A records `Your Discriminator` and transitions its local state to `Init`.',
            },
            {
              label: '3. Up (Sta=3)',
              detail: 'Upon receiving Router A’s `Sta=Init` packet, Router B transitions directly to `Up`, and Router A moves from `Init` to `Up` on Router B’s `Sta=Up` reply.',
            },
            {
              label: '4. Detection Expiry or Peer Down',
              detail: 'If no Control or Echo packet arrives within `Detect Mult` × interval, the local state drops to `Down` (`Diag=1` or `2`) and alerts registered clients.',
            },
            {
              label: '5. AdminDown (Sta=0)',
              detail: 'Shutting down BFD or the interface sends `Sta=AdminDown` (`Diag=7`), causing the peer to enter `Down` (`Diag=3`) without leaving `Down` until `AdminDown` clears.',
            },
          ],
          callout: {
            type: 'best-practice',
            title: 'Symmetric Bidirectional Agreement Required',
            body: 'Both ends of a link must configure BFD and register a client protocol. If only one router runs BFD, packets arrive at an unbound UDP port (`3784`), generate ICMP Port Unreachable, and the local session stays in `Down`.',
          },
          keyTakeaways: [
            'BFD requires a three-way handshake (`Down` -> `Init` -> `Up`) with exchanged 32-bit discriminators before notifying routing protocols.',
            '`AdminDown` (`Sta=0`) prevents false ambiguity during planned maintenance and holds the neighbor in `Down` until cleared.',
          ],
        },
        {
          id: 'bfd-operations-s2-l2',
          heading: 'Poll/Final Timer Renegotiation & Detection Multiplier Math',
          summary: 'Calculate asymmetric TX/RX intervals and detection times, and understand hitless timer changes with Poll (P) and Final (F) bits.',
          content: [
            'BFD allows each peer to configure different transmit and receive capabilities and negotiates each direction independently. A router’s actual Control packet transmit interval equals the greater of its own `Desired Min TX Interval` and the remote peer’s `Required Min RX Interval`. From the receiving router’s viewpoint, the failure detection timeout equals the remote peer’s `Detect Mult` multiplied by that negotiated transmit interval (equivalently, `remote Detect Mult` × `max(local Required Min RX, remote Desired Min TX)`).',
            'To modify intervals or enable Echo mode without tearing down an active `Up` session, a router initiates a Poll sequence by setting `P=1` in its Control packets while retaining the old safer timing until the peer replies. When the peer receives `P=1`, it immediately returns a Control packet with `F=1` echoing its acceptance; only upon receiving `F=1` does the initiator commit faster transmit rates. Cisco IOS-XE automatically uses a Poll/Final exchange to slow Control timers to `bfd slow-timers` (`1000` ms default) once single-hop Echo mode takes over data-plane probing.',
          ],
          sequence: [
            {
              label: '1. Advertise New Timers with P=1',
              detail: 'Initiator updates `Desired Min TX` or `Required Min RX` in its Control header and sets the Poll (`P=1`) bit without dropping `Sta=Up`.',
            },
            {
              label: '2. Peer Replies Immediately with F=1',
              detail: 'Remote peer processes the new intervals and transmits an immediate Control packet with Final (`F=1`) and `P=0`.',
            },
            {
              label: '3. Commit Negotiated Intervals',
              detail: 'Initiator clears `P=0` and switches to the newly negotiated `max(local TX, remote RX)` rate; old slower timers remain safe during transition.',
            },
            {
              label: '4. Scale Back to Slow-Timers (Echo Active)',
              detail: 'On IOS-XE single-hop links with Echo active, Control packets settle at `1000` ms (`bfd slow-timers`) via Poll/Final while Echo probes run at sub-second speed.',
            },
          ],
          comparisonTable: {
            headers: [
              'Scenario',
              'R1 TX / RX / Mult',
              'R2 TX / RX / Mult',
              'Actual R1->R2 Interval',
              'R2 Detection Time',
            ],
            rows: [
              [
                'Symmetric `50` ms',
                '`50` ms / `50` ms / `3`',
                '`50` ms / `50` ms / `3`',
                '`max(50, 50) = 50` ms',
                '`3 × 50 = 150` ms',
              ],
              [
                'Asymmetric TX/RX',
                '`50` ms / `100` ms / `3`',
                '`200` ms / `150` ms / `5`',
                '`max(50, 150) = 150` ms',
                '`3 × 150 = 450` ms',
              ],
              [
                'Echo + Slow Control',
                '`1000` ms Ctrl, `50` ms Echo',
                '`1000` ms Ctrl, `50` ms Echo',
                'Ctrl `1000` ms; Echo `50` ms',
                'Echo `3 × 50 = 150` ms',
              ],
            ],
          },
          keyTakeaways: [
            'Actual TX rate in each direction equals `max(local Desired Min TX, remote Required Min RX)`, preventing receiver overload.',
            'Poll (`P=1`) and Final (`F=1`) synchronize live timer changes and IOS-XE `bfd slow-timers` scaling without dropping `Sta=Up`.',
          ],
        },
        {
          id: 'bfd-operations-s2-l3',
          heading: 'Multi-Hop BFD (UDP 4784) & bfd map',
          summary: 'Protect multi-hop iBGP sessions and route-reflector peers across routed backbones using RFC 5883 UDP 4784 and prefix-pair bindings.',
          content: [
            'When two BGP speakers peer between Loopback interfaces across multiple routed IGP hops—such as an Edge router peering with a Core Route Reflector—single-hop BFD cannot operate because its `TTL 255` GTSM check rejects forwarded packets. `RFC 5883` defines Multi-Hop BFD over UDP `4784` with standard decremented IP `TTL` or IPv6 Hop Limit values, allowing Control packets to traverse intermediate L3 routers just like regular unicast traffic.',
            'Echo mode (`UDP 3785`) must never be used in multi-hop BFD. Because Echo packets carry the sender’s own IP as their destination address, intermediate routers along a multi-hop path would route the packet right back to the sender before it ever reached the remote peer, failing to test the end-to-end path. Consequently, Cisco IOS-XE disallows `echo` inside `bfd-template multi-hop` and forces `Required Min Echo RX Interval` to `0`.',
            'Because multi-hop sessions are not bound to a single physical interface, IOS-XE defines parameters globally using `bfd-template multi-hop <name>` and attaches them to source/destination prefix pairs with `bfd map ipv4 <dst-prefix>/<len> <src-prefix>/<len> <template>` (or `bfd map ipv6 ...`). BGP then registers the loopback peer with `neighbor <ip> fall-over bfd multi-hop`.',
          ],
          comparisonTable: {
            headers: ['Attribute', 'Single-Hop BFD (RFC 5881)', 'Multi-Hop BFD (RFC 5883)'],
            rows: [
              [
                'Destination UDP Port',
                '`3784` (Control) and `3785` (Echo)',
                '`4784` (Control only)',
              ],
              [
                'IPv4 TTL / IPv6 Hop Limit',
                '`255` enforced (GTSM check)',
                'Standard decremented TTL (no `255` check)',
              ],
              [
                'Echo Mode Support',
                'Supported (enabled by default on IOS-XE)',
                'Prohibited (`Required Min Echo RX = 0`)',
              ],
              [
                'IOS-XE Binding CLI',
                '`bfd template <name>` on interface',
                '`bfd map ipv4 <dst>/<len> <src>/<len> <template>`',
              ],
            ],
          },
          keyTakeaways: [
            'Multi-hop BFD (`RFC 5883`) uses UDP `4784` without the single-hop `TTL 255` GTSM check so packets can cross multiple L3 hops.',
            'Echo mode is prohibited in multi-hop topologies; IOS-XE rejects `echo` inside `bfd-template multi-hop`.',
            '`bfd map` matches `<dst-prefix>` first and `<src-prefix>` second to bind a multi-hop template to BGP loopback peers.',
          ],
        },
      ],
      keyTakeaways: [
        'BFD establishes sessions through a three-way `Down` -> `Init` -> `Up` discriminator handshake and isolates maintenance via `AdminDown`.',
        'Each direction transmits at `max(local TX, remote RX)` and renegotiates timers hitlessly via `P=1` / `F=1` exchanges.',
        'Multi-hop BFD uses UDP `4784`, decremented `TTL`, `bfd-template multi-hop`, and `bfd map`, with Echo mode disabled.',
      ],
    },
    {
      id: 'bfd-operations-s3',
      heading: 'Cisco IOS-XE Templates, Dampening & Client Registration',
      summary: 'Configure CEF, legacy vs template BFD profiles, and session dampening, then register OSPFv2, OSPFv3, EIGRP, BGP, static routes, and HSRP as BFD clients.',
      content: [
        'Deploying BFD on Cisco IOS-XE requires two distinct configuration layers: enabling CEF and defining BFD timing/authentication parameters via interface commands or `bfd-template` profiles, and explicitly registering each client protocol that should act upon BFD state changes. This part covers both layers across every ENARSI routing client.',
      ],
      lessons: [
        {
          id: 'bfd-operations-s3-l1',
          heading: 'CEF Prerequisite, bfd interval, bfd-template & Dampening',
          summary: 'Compare legacy interface BFD commands against modern single-hop and multi-hop templates, IOS-XE defaults, and dampening.',
          content: [
            'Cisco Express Forwarding (`ip cef` and `ipv6 cef`) is a mandatory prerequisite for BFD on IOS-XE because Echo loopback forwarding and adjacency lookups rely on the CEF FIB rather than process switching. Without CEF enabled globally and on the participating interface, BFD fails to initialize sessions or drops Echo traffic.',
            'Legacy single-hop configuration places `bfd interval <ms> min_rx <ms> multiplier <n>` directly on an interface alongside optional `no bfd echo` (Echo is enabled by default) and `bfd slow-timers <ms>` (default `1000` ms). Modern IOS-XE deployments replace per-interface timers with reusable `bfd-template single-hop <name>` profiles supporting `interval min-tx <ms> min-rx <ms> multiplier <n>`, `echo`, `authentication sha-1 keychain <kc>`, and `dampening`, attached to interfaces via `bfd template <name>`.',
            'When an unstable link flaps repeatedly, BFD dampening prevents rapid Up/Down transitions from triggering continuous IGP SPF recalculations and BGP route churn. Configured inside `bfd-template` with `dampening half-time <min> reuse <thresh> suppress <thresh> max-suppress-time <min>`, dampening assigns a penalty per flap and holds the BFD session suppressed until the penalty decays below the reuse threshold.',
          ],
          comparisonTable: {
            headers: [
              'Feature',
              'Legacy Interface CLI',
              'bfd-template single-hop',
              'bfd-template multi-hop',
            ],
            rows: [
              [
                'Timer Syntax',
                '`bfd interval <tx> min_rx <rx> multiplier <n>`',
                '`interval min-tx <tx> min-rx <rx> multiplier <n>`',
                '`interval min-tx <tx> min-rx <rx> multiplier <n>`',
              ],
              [
                'Echo Support',
                'On by default (`no bfd echo` disables)',
                'Explicit `echo` keyword inside template',
                'Unsupported (omitted / prohibited)',
              ],
              [
                'Authentication & Dampening',
                'Not supported in legacy CLI',
                'Supports `authentication` & `dampening`',
                'Supports `authentication` & `dampening`',
              ],
              [
                'Attachment',
                'Applied directly under `interface`',
                '`bfd template <name>` under `interface`',
                '`bfd map ipv4/ipv6 <dst> <src> <name>` globally',
              ],
            ],
          },
          keyTakeaways: [
            '`ip cef` / `ipv6 cef` must be enabled for IOS-XE BFD and Echo forwarding to function.',
            'IOS-XE enables `bfd echo` by default and defaults `bfd slow-timers` to `1000` ms.',
            'Use `bfd-template` profiles for authentication, dampening, and reusable single-hop or multi-hop timer standardization.',
          ],
        },
        {
          id: 'bfd-operations-s3-l2',
          heading: 'IGP Client Registration: OSPFv2, OSPFv3 & EIGRP',
          summary: 'Register OSPFv2, OSPFv3, EIGRP Classic, and EIGRP Named Mode with BFD so neighbor tables react immediately to link loss.',
          content: [
            'Configuring `bfd interval` or `bfd template` on an interface does not start a BFD session by itself. BFD operates strictly as an on-demand service: a session is created only when a registered routing or HSRP client learns a neighbor IP and requests BFD monitoring for that peer.',
            'For OSPFv2, configure `bfd all-interfaces` under `router ospf <pid>` to register every OSPF-enabled interface, or apply `ip ospf bfd` selectively per interface (using `ip ospf bfd disable` to exclude specific links). For OSPFv3, legacy `ipv6 router ospf <pid>` uses `ipv6 ospf bfd` per interface, whereas modern address-family `router ospfv3 <pid>` supports `bfd all-interfaces` globally under the process or `ospfv3 <pid> ipv6 bfd` on an interface.',
            'For EIGRP Classic (`router eigrp <asn>`), register all interfaces with `bfd all-interfaces` or target specific links using `bfd interface <intf>`. For EIGRP Named Mode (`router eigrp <name>`), enter `address-family ipv4 unicast autonomous-system <asn>` (or `ipv6`) and configure `bfd` under `af-interface <intf>` or `bfd all-interfaces` under `af-interface default`.',
          ],
          comparisonTable: {
            headers: [
              'IGP Protocol',
              'Process-Wide Registration',
              'Per-Interface Registration / Override',
            ],
            rows: [
              [
                'OSPFv2',
                '`router ospf <pid>` -> `bfd all-interfaces`',
                '`ip ospf bfd` / `ip ospf bfd disable`',
              ],
              [
                'OSPFv3 (Address-Family)',
                '`router ospfv3 <pid>` -> `bfd all-interfaces`',
                '`ospfv3 <pid> ipv6 bfd` / `ospfv3 <pid> ipv6 bfd disable`',
              ],
              [
                'OSPFv3 (Legacy IPv6)',
                '`ipv6 router ospf <pid>` -> `bfd all-interfaces`',
                '`ipv6 ospf bfd` / `ipv6 ospf bfd disable`',
              ],
              [
                'EIGRP Classic',
                '`router eigrp <asn>` -> `bfd all-interfaces`',
                '`bfd interface <intf>`',
              ],
              [
                'EIGRP Named Mode',
                '`af-interface default` -> `bfd`',
                '`af-interface <intf>` -> `bfd` / `no bfd`',
              ],
            ],
          },
          keyTakeaways: [
            'BFD sessions never spawn from interface timers alone; a client protocol must register the neighbor.',
            'OSPFv2/v3 and EIGRP support both process-wide (`bfd all-interfaces`) and per-interface registration overrides.',
          ],
        },
        {
          id: 'bfd-operations-s3-l3',
          heading: 'BGP, Static Route & HSRP Client Registration',
          summary: 'Configure BFD client registration for single-hop and multi-hop BGP peers, static routes across L2 transit switches, and HSRP gateways.',
          content: [
            'BGP neighbors normally wait up to 180 seconds for Hold Time expiry when an upstream path fails behind an L2 switch. Configuring `neighbor <ip> fall-over bfd` under `router bgp <asn>` registers the peer with BFD so BGP tears down the session immediately upon BFD `Down`. Explicit keywords (`single-hop`, `multi-hop`, and `check-control-plane-failure [strict-mode]`) control whether UDP `3784` or `4784` is used and how control-plane resets interact with Graceful Restart (Part 4).',
            'Static routes lack dynamic hello timers and stay in the RIB as long as the local interface remains `up/up`. Configuring `ip route static bfd <intf> <next-hop-ip>` (or `ipv6 route static bfd ...`) registers the next-hop with BFD; any matching `ip route <prefix> <mask> <intf> <next-hop-ip>` is automatically withdrawn from the RIB when BFD detects forwarding loss.',
            'First-Hop Redundancy Protocols also benefit from sub-second failover: enabling `standby bfd` on an HSRP interface (or `standby bfd all-interfaces` globally) registers the standby peer IP with BFD so HSRP promotes the standby router in milliseconds instead of waiting for the 10-second default Hold Time.',
          ],
          comparisonTable: {
            headers: [
              'Client Protocol',
              'Registration Command',
              'Operational Effect on BFD Down',
            ],
            rows: [
              [
                'BGP Single-Hop',
                '`neighbor <ip> fall-over bfd [single-hop]`',
                'Immediately resets eBGP/iBGP session without waiting for 180s Hold Time',
              ],
              [
                'BGP Multi-Hop',
                '`neighbor <ip> fall-over bfd multi-hop`',
                'Binds via `bfd map`; resets loopback BGP session over UDP `4784`',
              ],
              [
                'Static Routing',
                '`ip route static bfd <intf> <next-hop>`',
                'Withdraws matching static routes even while local port stays `up/up`',
              ],
              [
                'HSRP',
                '`standby bfd` / `standby bfd all-interfaces`',
                'Triggers sub-second HSRP Active/Standby role transition',
              ],
            ],
          },
          keyTakeaways: [
            'Use `neighbor <ip> fall-over bfd [single-hop | multi-hop]` in BGP to bypass the slow 180-second Hold Time.',
            '`ip route static bfd <intf> <next-hop>` must match the interface and next-hop of the static route to withdraw dead paths.',
            '`standby bfd` accelerates HSRP failover across switched access/distribution segments.',
          ],
        },
      ],
      keyTakeaways: [
        'IOS-XE BFD requires `ip cef`/`ipv6 cef`, defines profiles via `bfd-template` (or legacy `bfd interval`), and prevents flap churn with `dampening`.',
        'Sessions instantiate only when registered by OSPFv2, OSPFv3, EIGRP, BGP, static routes, or HSRP.',
      ],
    },
    {
      id: 'bfd-operations-s4',
      heading: 'Hardware Offload, Control Plane Independence & CoPP Protection',
      summary: 'Understand how the C bit governs NSF/SSO survivability during RP switchovers and how to protect UDP 3784, 3785, and 4784 in CoPP and interface ACLs.',
      content: [
        'Deploying sub-second BFD timers introduces two architectural edge conditions in production networks: interactions with Route Processor (RP) high availability during Nonstop Forwarding (NSF) switchovers, and CPU starvation under Control Plane Policing (CoPP) bursts. This part explains how the `C` bit and CoPP policies keep BFD stable under stress.',
      ],
      lessons: [
        {
          id: 'bfd-operations-s4-l1',
          heading: 'C Bit (Control Plane Independent) & NSF/SSO Interaction',
          summary: 'How the C flag determines whether BFD survives an RP switchover and how BGP check-control-plane-failure preserves Graceful Restart.',
          content: [
            'Bit 2 of Byte 1 in the BFD Control header is the `C` (Control Plane Independent) flag. When a router sets `C=1`, it signals that its BFD implementation executes in an independent forwarding engine or linecard hardware offload rather than sharing fate with the main routing control-plane CPU. When `C=0`, BFD runs inside the same control plane as OSPF, EIGRP, and BGP.',
            'This distinction becomes decisive during Stateful Switchover (SSO) and Nonstop Forwarding (NSF) or Graceful Restart (GR) events. During a planned or unplanned RP switchover, the routing control plane pauses briefly while the data plane continues forwarding packets. If BFD runs with `C=0` on the switching RP, BFD stops transmitting for longer than `Detect Mult` × interval, causing the neighbor’s BFD session to time out (`Diag=1`) and immediately tear down OSPF/BGP adjacencies—defeating NSF/GR completely.',
            'Hardware-offloaded or SSO-checkpointed BFD platforms maintain `Sta=Up` across RP switchovers (`C=1`), preserving NSF forwarding. Additionally, Cisco BGP supports `neighbor <ip> fall-over bfd check-control-plane-failure [strict-mode]`: if a peer’s control plane resets (`C=0` or `Diag=4` Forwarding Plane Reset), BGP inspects the `C` bit and diagnostic state to decide whether to honor Graceful Restart or trigger immediate BGP teardown.',
          ],
          callout: {
            type: 'exam-trap',
            title: 'C=0 Defeats NSF / Graceful Restart on RP Switchover',
            body: 'If BFD is software-bound to the active RP (`C=0`) without SSO state checkpointing or hardware offload, an RP switchover exceeding `Detect Mult` × interval trips BFD `Down` and forces BGP/IGPs to purge NSF stale routes immediately.',
          },
          keyTakeaways: [
            '`C=1` advertises that BFD operates independently of the routing control plane (hardware offload / distributed linecard).',
            '`C=0` means BFD shares fate with the routing CPU, risking premature NSF/GR abort during an RP switchover.',
            'BGP `check-control-plane-failure` evaluates the `C` bit so Graceful Restart and BFD failure detection do not conflict.',
          ],
        },
        {
          id: 'bfd-operations-s4-l2',
          heading: 'Protecting UDP 3784, 3785 & 4784 in CoPP & ACLs',
          summary: 'Classify BFD Control and Echo UDP ports into dedicated CoPP classes and permit ephemeral source ports in interface ACLs.',
          content: [
            'Because BFD timers run in tens of milliseconds (for example, `50` ms equals 20 packets per second per session), even brief CPU queuing delay or packet policing can expire `Detect Mult` and cause false-positive outages. On platforms where BFD Control packets—or software-handled Echo packets—are punted to the Route Processor, placing BFD inside `class-default` or an untuned routing class exposes sessions to drops whenever control-plane bursts occur.',
            'Production CoPP policies must match UDP ports `3784` (single-hop Control), `3785` (Echo), and `4784` (multi-hop Control) in a dedicated high-priority `class-map` with sufficient `police` CIR and burst (`bc`) allowance so legitimate traffic bursts never starve BFD. Similarly, inbound interface ACLs applied on routed ports or loopbacks must explicitly permit `udp any range 49152 65535 host <local-ip> eq 3784` (and `4784` for multi-hop), plus self-addressed Echo traffic on `eq 3785`.',
            'Administrators verify whether CoPP or input queues are starving BFD by comparing `show policy-map control-plane` drop counters against `show bfd drops` and `show bfd neighbors details`. Rising CoPP `violated` or `exceeded` counters alongside `Diag=1` (Control Detection Time Expired) indicate policing starvation rather than physical link failure.',
          ],
          comparisonTable: {
            headers: [
              'BFD Flow',
              'Source Port',
              'Destination Port',
              'Destination IP',
              'ACL & CoPP Requirement',
            ],
            rows: [
              [
                'Single-Hop Control',
                '`49152–65535`',
                'UDP `3784`',
                'Peer interface IP',
                'Permit inbound/outbound; prioritize in CoPP',
              ],
              [
                'Single-Hop Echo',
                'Ephemeral / `3785`',
                'UDP `3785`',
                'Sender’s own interface IP',
                'Permit self-IP return; watch strict uRPF',
              ],
              [
                'Multi-Hop Control',
                '`49152–65535`',
                'UDP `4784`',
                'Peer loopback IP',
                'Permit across transit and loopback ACLs; prioritize in CoPP',
              ],
            ],
          },
          keyTakeaways: [
            'Always classify UDP `3784`, `3785`, and `4784` into a dedicated CoPP class above `class-default`.',
            'Interface ACLs must allow ephemeral source ports `49152–65535` to destination UDP `3784`/`4784` and self-IP Echo `3785`.',
            'Compare `show policy-map control-plane` and `show bfd drops` when `Diag=1` flaps coincide with CPU traffic bursts.',
          ],
        },
      ],
      keyTakeaways: [
        'Check `C=1` hardware offload and BGP `check-control-plane-failure` when pairing sub-second BFD with NSF/SSO.',
        'Dedicate CoPP bandwidth and explicit interface ACL permits for UDP `3784`, `3785`, and `4784` to avoid false-positive teardowns.',
      ],
    },
    {
      id: 'bfd-operations-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary: 'Verify BFD sessions with IOS-XE show commands, decode neighbor detail fields and diagnostic counters, and isolate registration, Echo, CoPP, authentication, and multi-hop failures.',
      content: [
        'When BFD fails to establish or drops unexpectedly, IOS-XE exposes exact discriminator bindings, timer negotiations, registered client lists, and RFC diagnostic codes. This part presents a structured troubleshooting workflow and catalogs the six primary BFD failure modes.',
      ],
      lessons: [
        {
          id: 'bfd-operations-s5-l1',
          heading: 'show bfd neighbors details & Diagnostic Codes',
          summary: 'Interpret every field in show bfd neighbors details, show bfd summary, and show bfd drops to pinpoint session faults.',
          content: [
            'Start verification with `show bfd summary` to confirm total active sessions and global drops, then inspect `show bfd neighbors details` (or `show bfd neighbors ipv6 details` for IPv6) and `show bfd drops`. If `show bfd neighbors` prints nothing at all, BFD has no registered clients or `ip cef` is disabled rather than experiencing a packet loss issue.',
            'In `show bfd neighbors details`, confirm `State` is `Up` (`RH/RS` indicates remote/local state), verify `LD/RD` (Local/Remote Discriminator; `RD=0` means no valid packet has been received from the neighbor yet), inspect `MinTx`, `MinRx`, `Multiplier`, and `Hello`/`Holddown` timers, and confirm the expected protocol appears under `Registered protocols` (such as `OSPF`, `EIGRP`, `BGP`, `Static`, or `HSRP`). Check `Local Diag` and `Remote Diag` (`1` Control Expired, `2` Echo Failed, `3` Neighbor Down, `7` AdminDown) plus `Echo` active timers to see which path failed.',
          ],
          sequence: [
            {
              label: '1. Check Session Presence (show bfd summary)',
              detail: 'Verify sessions exist and check total `Up`/`Down` counts; zero sessions points to missing client registration or disabled CEF.',
            },
            {
              label: '2. Inspect Neighbor Details (show bfd neighbors details)',
              detail: 'Confirm `LD/RD` are both nonzero, verify `State` (`Up`/`Down`/`Init`), check `Registered protocols`, and read `Diag` codes.',
            },
            {
              label: '3. Isolate Control vs Echo (Diag=1 vs Diag=2)',
              detail: '`Diag=1` points to Control packet (`UDP 3784`/`4784`) loss or CoPP policing; `Diag=2` isolates failure to Echo (`UDP 3785`) loopback.',
            },
            {
              label: '4. Check Drops & CoPP (show bfd drops)',
              detail: 'Review `show bfd drops` alongside `show policy-map control-plane` to catch TTL `255` GTSM drops, auth mismatches, or CoPP policing.',
            },
          ],
          keyTakeaways: [
            'Empty `show bfd neighbors` output indicates missing client registration or missing `ip cef`, not packet drops.',
            '`RD=0` with `State=Down` means inbound BFD Control packets are not reaching the local BFD engine.',
            'Reading `Diag`, `Registered protocols`, and `Echo` status together separates Control, Echo, and client-layer issues.',
          ],
        },
        {
          id: 'bfd-operations-s5-l2',
          heading: 'Isolating Missing Registration, Echo Mode Drops & Multi-Hop Failures',
          summary: 'Diagnose silent Echo drops caused by strict uRPF or ACLs, reversed bfd map prefixes, and keychain authentication mismatches.',
          content: [
            'A frequent misconfiguration is applying `bfd interval` or `bfd template` on an interface while forgetting `bfd all-interfaces` under the IGP or `fall-over bfd` under BGP. Because BFD only allocates sessions for registered peers, `show bfd neighbors` stays empty until the routing protocol explicitly registers the neighbor.',
            'When `Diag=2` (Echo Function Failed) appears while Control packets (`UDP 3784`) succeed, focus on the Echo loopback path (`UDP 3785`). Because Echo packets carry the sender’s own interface IP as both source and destination, strict uRPF (`ip verify unicast source reachable-via rx`) or an ingress ACL blocking packets with a foreign source IP on the neighbor can drop Echo packets in the data plane; testing `no bfd echo` immediately confirms whether Echo filtering is the root cause.',
            'For multi-hop BFD (`UDP 4784`), verify that `bfd map ipv4 <dst>/<len> <src>/<len> <template>` lists the remote peer prefix first and local source prefix second, that `echo` is not configured in the template, and that BGP includes `multi-hop` in `neighbor <ip> fall-over bfd multi-hop`. When authentication (`A=1`) is enabled, verify identical `key chain` secrets, key IDs, and matching `Auth Type` (`Keyed` vs `Meticulous Keyed`) on both routers.',
          ],
          keyTakeaways: [
            'Strict uRPF or ACLs on the peer can drop self-addressed UDP `3785` Echo packets (`Diag=2`) while leaving `UDP 3784` Control intact.',
            'Temporarily configuring `no bfd echo` isolates Echo loopback failures from Control-plane reachability.',
            'Verify `<dst>`-before-`<src>` order in `bfd map` and matching `Keyed` vs `Meticulous Keyed` types on authenticated links.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'No BFD Session Created Despite Interface bfd interval / Template',
          triggerCondition: 'An administrator configures `bfd interval 50 min_rx 50 multiplier 3` or `bfd template` on an interface without enabling BFD inside OSPF, EIGRP, BGP, static routes, or HSRP.',
          behavior: '`show bfd neighbors` returns completely empty output because BFD creates sessions on demand only when a registered client protocol requests monitoring for a neighbor IP (see Part 3).',
          remediation: 'Enable client registration (`bfd all-interfaces` under OSPF/EIGRP, `neighbor <ip> fall-over bfd` under BGP, `ip route static bfd`, or `standby bfd`) and confirm `ip cef` is active.',
          relatedProtocol: 'BFD Client Registration (Part 3)',
        },
        {
          title: 'Echo Mode Fails (Diag=2) While Control Packets Pass (UDP 3784)',
          triggerCondition: 'Single-hop BFD enables Echo (`UDP 3785`) by default, and the peer enforces strict uRPF, an ingress ACL rejecting foreign source IPs, or disables CEF.',
          behavior: 'Control packets reach `Sta=Up`, then the session drops with `Diag=2` (Echo Function Failed) because the peer drops or fails to CEF-loop self-addressed Echo probes (see Part 1 & Part 5).',
          remediation: 'Allow Echo traffic in peer ACLs/uRPF policies, verify `ip cef` on both peers, or configure `no bfd echo` on the interface/template to run pure Asynchronous Control mode.',
          relatedProtocol: 'BFD Echo Mode RFC 5881 (Part 1)',
        },
        {
          title: 'CoPP class-default Drops BFD During Control-Plane Burst (Diag=1)',
          triggerCondition: 'CoPP lacks explicit class-maps for UDP `3784`, `3785`, and `4784`, placing BFD packets into a tightly policed `class-default` queue.',
          behavior: 'During SNMP polling, BGP updates, or traffic bursts, CoPP drops BFD packets and `show bfd neighbors details` reports `Diag=1` (Control Detection Time Expired) even on clean links (see Part 4).',
          remediation: 'Add a dedicated CoPP `class-map` matching UDP `3784`, `3785`, and `4784` with generous CIR/burst policing and confirm zero drops in `show policy-map control-plane` and `show bfd drops`.',
          relatedProtocol: 'CoPP & Control-Plane Protection (Part 4)',
        },
        {
          title: 'Multi-Hop BFD Stuck Down Across IGP Cloud',
          triggerCondition: '`bfd map ipv4` reverses `<src>` and `<dst>` prefixes, BGP omits `multi-hop` in `fall-over bfd multi-hop`, or a transit firewall/ACL blocks UDP `4784`.',
          behavior: 'BGP either fails to register a multi-hop BFD session or sends single-hop UDP `3784` with `TTL 255` that fails GTSM / stays `Down` with `RD=0` (see Part 2).',
          remediation: 'Use `bfd-template multi-hop` (no `echo`), bind `bfd map ipv4 <dst>/<len> <src>/<len> <template>`, configure `neighbor <ip> fall-over bfd multi-hop`, and permit UDP `4784` along the path.',
          relatedProtocol: 'Multi-Hop BFD RFC 5883 (Part 2)',
        },
        {
          title: 'RP Switchover Breaks NSF / Graceful Restart When C=0',
          triggerCondition: 'Software-based BFD (`C=0`) runs with aggressive sub-second timers alongside NSF/SSO or BGP Graceful Restart during an RP switchover.',
          behavior: 'The RP switchover pauses software BFD beyond `Detect Mult` × interval, forcing the peer’s BFD session `Down` (`Diag=1`) and tearing down IGP/BGP adjacencies before NSF completes (see Part 4).',
          remediation: 'Deploy hardware-offloaded/SSO-aware BFD (`C=1`), relax timers above switchover time if software-bound, or evaluate BGP `check-control-plane-failure` policy.',
          relatedProtocol: 'C Bit & NSF/SSO (Part 4)',
        },
        {
          title: 'Authentication Type Mismatch (Keyed vs Meticulous Keyed) Drops Session',
          triggerCondition: 'One peer sends `Auth Type 4` (Keyed SHA-1) while the other expects `Auth Type 5` (Meticulous Keyed SHA-1), or keychain IDs/secrets do not match.',
          behavior: 'Incoming BFD packets fail authentication validation, incrementing drop counters in `show bfd drops` and preventing the session from leaving `Down` (see Part 1).',
          remediation: 'Verify matching `authentication` mode (`sha-1` vs `meticulous-sha-1`), identical key chain key IDs, and matching key strings on both peers.',
          relatedProtocol: 'BFD Authentication RFC 5880 (Part 1)',
        },
      ],
      keyTakeaways: [
        'Always check `show bfd summary`, `show bfd neighbors details`, and `show bfd drops` before adjusting protocol timers.',
        'Empty neighbor output indicates missing registration or CEF; `Diag=1` points to Control/CoPP drops; `Diag=2` points to Echo loopback filtering.',
        'Verify `bfd map` prefix order and UDP `4784` transit permits on multi-hop sessions, plus matching `Auth Type` on authenticated links.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-bfd-single-hop-template',
      title: 'Single-Hop bfd-template, Authentication & OSPF/BGP Client Registration',
      mode: 'Global Config',
      syntax: 'bfd-template single-hop <name> -> bfd template <name> -> bfd all-interfaces / fall-over bfd',
      purpose: 'Define a standardized single-hop BFD profile with SHA-1 authentication, Echo, and dampening, attach it to an interface, and register OSPFv2 and single-hop BGP clients.',
      exampleConfig: 'ip cef\n!\nkey chain BFD_KEYS\n key 1\n  key-string C1sc0BFDKey!\n!\nbfd-template single-hop BFD_SH_FAST\n interval min-tx 50 min-rx 50 multiplier 3\n echo\n authentication sha-1 keychain BFD_KEYS\n dampening half-time 2 reuse 1500 suppress 2000 max-suppress-time 10\n!\ninterface GigabitEthernet0/1\n ip address 10.1.12.1 255.255.255.252\n bfd template BFD_SH_FAST\n!\nrouter ospf 1\n bfd all-interfaces\n network 10.1.12.0 0.0.0.3 area 0\n!\nrouter bgp 65001\n neighbor 10.1.12.2 remote-as 65002\n neighbor 10.1.12.2 fall-over bfd single-hop',
      sampleOutput: 'R1# show bfd neighbors details\nIPv4 Sessions\nNeighAddr                              LD/RD         RH/RS     State     Int\n10.1.12.2                                1/2         Up        Up        Gi0/1\nSession state is UP and using echo function with 50 ms interval.\nSession Host: Hardware\nOurAddr: 10.1.12.1\nHandle: 1\nLocal Diag: 0, Demand mode: 0, Poll bit: 0\nMinTxInt: 1000000, MinRxInt: 1000000, Multiplier: 3\nReceived MinRxInt: 1000000, Received Multiplier: 3\nHolddown (hits): 0(0), Hello (hits): 1000(42)\nRx Count: 41, Rx Interval (ms) min/max/avg: 880/1004/998 last: 412 ms ago\nTx Count: 42, Tx Interval (ms) min/max/avg: 876/1002/999 last: 210 ms ago\nRegistered protocols: OSPF BGP\nTemplate: BFD_SH_FAST',
      annotations: [
        {
          token: 'bfd template BFD_SH_FAST',
          explanation: 'Applies the single-hop template (50 ms Echo, SHA-1 auth, dampening) to Gi0/1.',
        },
        {
          token: 'MinTxInt: 1000000',
          explanation: 'Control packets automatically slow to 1000 ms (bfd slow-timers) while Echo probes run at 50 ms.',
        },
        {
          token: 'Registered protocols: OSPF BGP',
          explanation: 'Shows both OSPFv2 and BGP sharing the same single-hop BFD session.',
        },
      ],
    },
    {
      id: 'cmd-bfd-multi-hop-map',
      title: 'Multi-Hop bfd-template, bfd map & iBGP Registration',
      mode: 'Global Config',
      syntax: 'bfd-template multi-hop <name> -> bfd map ipv4 <dst>/<len> <src>/<len> <name>',
      purpose: 'Configure RFC 5883 multi-hop BFD over UDP 4784 between loopback peers and bind it to an iBGP neighbor.',
      exampleConfig: 'bfd-template multi-hop BFD_MH_CORE\n interval min-tx 100 min-rx 100 multiplier 3\n!\nbfd map ipv4 10.255.0.2/32 10.255.0.1/32 BFD_MH_CORE\n!\nrouter bgp 65001\n neighbor 10.255.0.2 remote-as 65001\n neighbor 10.255.0.2 update-source Loopback0\n neighbor 10.255.0.2 fall-over bfd multi-hop',
      sampleOutput: 'R1# show bfd neighbors ipv4 10.255.0.2 details\nIPv4 Multihop Sessions\nNeighAddr                              LD/RD         RH/RS     State     Int\n10.255.0.2                               4/9         Up        Up        N/A\nOurAddr: 10.255.0.1\nSession state is UP and not using echo function.\nLocal Diag: 0, Demand mode: 0, Poll bit: 0\nMinTxInt: 100000, MinRxInt: 100000, Multiplier: 3\nReceived MinRxInt: 100000, Received Multiplier: 3\nRegistered protocols: BGP\nTemplate: BFD_MH_CORE',
      annotations: [
        {
          token: 'bfd map ipv4 10.255.0.2/32 10.255.0.1/32 BFD_MH_CORE',
          explanation: 'Destination prefix comes first, followed by local source prefix and multi-hop template name.',
        },
        {
          token: 'not using echo function',
          explanation: 'RFC 5883 prohibits Echo mode on multi-hop sessions; Control runs at 100 ms over UDP 4784.',
        },
      ],
    },
    {
      id: 'cmd-bfd-static-hsrp',
      title: 'EIGRP Named Mode, Static Route & HSRP BFD Registration',
      mode: 'Router Config',
      syntax: 'ip route static bfd <intf> <next-hop> / standby bfd',
      purpose: 'Register EIGRP Named Mode, static routes, and HSRP standby gateways with single-hop BFD.',
      exampleConfig: 'interface GigabitEthernet0/2\n ip address 10.2.20.1 255.255.255.0\n bfd interval 50 min_rx 50 multiplier 3\n standby 20 ip 10.2.20.254\n standby 20 priority 110\n standby bfd\n!\nrouter eigrp CORP\n address-family ipv4 unicast autonomous-system 100\n  af-interface GigabitEthernet0/2\n   bfd\n  exit-af-interface\n  network 10.2.20.0 0.0.0.255\n exit-address-family\n!\nip route static bfd GigabitEthernet0/2 10.2.20.2\nip route 192.168.50.0 255.255.255.0 GigabitEthernet0/2 10.2.20.2',
      sampleOutput: 'R1# show bfd neighbors\nIPv4 Sessions\nNeighAddr                              LD/RD         RH/RS     State     Int\n10.2.20.2                                2/5         Up        Up        Gi0/2',
      annotations: [
        {
          token: 'standby bfd',
          explanation: 'Registers HSRP group peers on Gi0/2 with BFD for sub-second gateway failover.',
        },
        {
          token: 'ip route static bfd GigabitEthernet0/2 10.2.20.2',
          explanation: 'Withdraws static route 192.168.50.0/24 from the RIB immediately if BFD to 10.2.20.2 drops.',
        },
      ],
    },
    {
      id: 'cmd-bfd-verify',
      title: 'BFD Summary & Drop Counter Verification',
      mode: 'Privileged EXEC',
      syntax: 'show bfd summary / show bfd drops',
      purpose: 'Audit total active BFD sessions, hardware/software hosting, and packet drop causes such as TTL, authentication, or CoPP.',
      exampleConfig: 'show bfd summary\nshow bfd drops\nshow policy-map control-plane',
      sampleOutput: 'R1# show bfd summary\nSoftware                       Hardware\nSession  Up  Down              Session  Up  Down\nTotal    1   0                 Total    2   0\n\nR1# show bfd drops\nBFD Drop Statistics:\n  Invalid TTL: 0, Bad Discriminator: 0, Auth Failure: 0\n  Echo Drop: 0, No Session: 0',
      annotations: [
        {
          token: 'Hardware',
          explanation: 'Indicates offloaded BFD sessions capable of control-plane-independent (C=1) operation.',
        },
        {
          token: 'Auth Failure',
          explanation: 'Increments when SHA-1/MD5 keychains or Keyed vs Meticulous Auth Types do not match.',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ospf-advanced',
      targetTitle: 'OSPF v2 & v3 Advanced Operations',
      relationship: 'interacts-with',
      explanation: 'OSPFv2 and OSPFv3 register neighbors via bfd all-interfaces or per-interface bfd commands to bypass 40-second Dead Intervals.',
      examScenario: 'An Ethernet segment crosses an L2 switch; configuring OSPF bfd all-interfaces triggers SPF in milliseconds when the remote port fails.',
    },
    {
      targetTopicId: 'eigrp-advanced',
      targetTitle: 'EIGRP Classic & Named Mode Operations',
      relationship: 'interacts-with',
      explanation: 'EIGRP Classic and Named Mode register neighbors with BFD to declare peers dead before the 15-second Hold Time expires and trigger DUAL queries.',
      examScenario: 'Enable bfd inside af-interface under EIGRP Named Mode without affecting passive access interfaces.',
    },
    {
      targetTopicId: 'bgp-advanced',
      targetTitle: 'BGP Path Selection & Multi-Protocol Scaling',
      relationship: 'interacts-with',
      explanation: 'BGP uses fall-over bfd single-hop or multi-hop (UDP 4784) to tear down stalled sessions far faster than the 180-second Hold Timer, with check-control-plane-failure coordinating NSF/GR.',
      examScenario: 'Bind bfd map ipv4 and neighbor fall-over bfd multi-hop between Edge-R1 and a Core Route Reflector Loopback.',
    },
    {
      targetTopicId: 'router-security-copp-urpf',
      targetTitle: 'Router Security: CoPP, uRPF & Infrastructure ACLs',
      relationship: 'depends-on',
      explanation: 'CoPP must classify UDP 3784, 3785, and 4784 into a protected class, and strict uRPF on neighbor interfaces must not drop self-addressed UDP 3785 Echo probes.',
      examScenario: 'Diagnose BFD Diag=1 flaps under CPU traffic bursts (CoPP class-default drops) and Diag=2 Echo failures caused by strict uRPF.',
    },
  ],
  labGuide: {
    title:
      'BFD Operations (1.10): Single-Hop Echo, Asymmetric Async, Multi-Hop UDP 4784 & Fault Isolation',
    estimatedMinutes: 45,
    difficulty: 'Advanced',
    topologyPresetId: 'bfd-operations',
    objectives: [
      'Deploy a single-hop bfd-template with 50 ms Echo (UDP 3785), Keyed SHA-1 authentication (Auth Type 4), and dampening across intermediate L2 switch SW1, verifying client registration for OSPFv2 and static routes.',
      'Configure Pure Asynchronous single-hop BFD (no bfd echo) between R2 and R3 with asymmetric timers and dampening, validating max(local_TX, remote_RX) and directional detection-time math.',
      'Establish RFC 5883 Multi-Hop BFD over UDP 4784 between R1 Lo0 and R4 Lo0 using bfd map ipv4, BGP check-control-plane-failure (C-bit/NSF), and dedicated CoPP classes for UDP 3784, 3785, and 4784.',
      'Inject and troubleshoot strict uRPF Echo drops (Diag=2), silent L2 blackholes behind SW1, reversed bfd map prefixes (RD=0), SHA-1 Auth Type mismatches, and CoPP class-default policing drops (Diag=1).',
    ],
    devices: [
      {
        name: 'R1',
        role: 'Edge Router (Single-Hop Echo & Multi-Hop BFD Speaker)',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.1.12.1/30)', 'Lo0 (10.255.0.1/32)'],
      },
      {
        name: 'SW1',
        role: 'Access/Transport L2 Switch (VLAN 12 Bridge)',
        platform: 'Cisco Catalyst 9300 (IOS-XE)',
        interfaces: ['Gi1/0/1 (L2 Access VLAN 12)', 'Gi1/0/2 (L2 Access VLAN 12)'],
      },
      {
        name: 'R2',
        role: 'Core Aggregation Router (Echo Loopback & Async Peer)',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: [
          'Gi1 (10.1.12.2/30)',
          'Gi2 (10.1.23.1/30)',
          'Lo0 (10.255.0.2/32)',
        ],
      },
      {
        name: 'R3',
        role: 'Core Transit Router (Async Timer & CoPP Enforcement)',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: [
          'Gi1 (10.1.23.2/30)',
          'Gi2 (10.1.34.1/30)',
          'Lo0 (10.255.0.3/32)',
        ],
      },
      {
        name: 'R4',
        role: 'Core Route Reflector (Multi-Hop UDP 4784 & NSF Peer)',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.1.34.2/30)', 'Lo0 (10.255.0.4/32)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Single-Hop Echo Template, SHA-1 Auth & Client Registration',
        instruction:
          'Confirm ip cef on R1 and R2, create key chain BFD_KEYS and single-hop template BFD_SH_FAST (50 ms min-tx/min-rx, multiplier 3, echo, sha-1 auth, dampening), and attach it to Gi1. Observe that show bfd neighbors stays empty before client registration, then enable bfd all-interfaces under router ospf 1 on R1/R2 and ip route static bfd GigabitEthernet1 10.1.12.2 on R1.',
        cliHint:
          'bfd-template single-hop BFD_SH_FAST -> interval min-tx 50 min-rx 50 multiplier 3 -> echo -> authentication sha-1 keychain BFD_KEYS -> dampening half-time 2 reuse 1500 suppress 2000 max-suppress-time 10',
        verificationCommand: 'show bfd neighbors details',
        expectedResult:
          'R1 reports 10.1.12.2 State=Up using Echo at 50 ms, Control slow-timers scaled to 1000000 us (1000 ms), Registered protocols: OSPF Static, and zero Auth Failure drops.',
      },
      {
        stepNumber: 2,
        title: 'Pure Async Single-Hop: Asymmetric Timers & Dampening',
        instruction:
          'On R2 Gi2 and R3 Gi1, disable Echo with no bfd echo and apply asymmetric single-hop templates with dampening: BFD_ASYNC_R2 (min-tx 50, min-rx 100, multiplier 3) on R2 and BFD_ASYNC_R3 (min-tx 200, min-rx 150, multiplier 4) on R3, then register OSPFv2 on R3.',
        cliHint:
          'interface Gi2 -> no bfd echo -> bfd template BFD_ASYNC_R2 (R2) | interface Gi1 -> no bfd echo -> bfd template BFD_ASYNC_R3 (R3)',
        verificationCommand: 'show bfd neighbors ipv4 10.1.23.2 details',
        expectedResult:
          'Session reaches Up in pure Asynchronous mode (not using echo): R2 transmits at max(50,150)=150 ms (R3 detects R2 in 3x150=450 ms) and R3 transmits at max(200,100)=200 ms (R2 detects R3 in 4x200=800 ms).',
      },
      {
        stepNumber: 3,
        title: 'Multi-Hop BFD (UDP 4784), bfd map, C-Bit NSF & CoPP',
        instruction:
          'Create bfd-template multi-hop BFD_MH_CORE (100 ms x 3, no Echo) on R1 and R4, bind 10.255.0.4/32 and 10.255.0.1/32 via bfd map ipv4 (<dst> first, <src> second), enable neighbor fall-over bfd multi-hop check-control-plane-failure under BGP AS 65001, and deploy CoPP class CM_BFD for UDP 3784/3785/4784 on R1, R3, and R4.',
        cliHint:
          'bfd map ipv4 10.255.0.4/32 10.255.0.1/32 BFD_MH_CORE (R1) | neighbor 10.255.0.4 fall-over bfd multi-hop check-control-plane-failure',
        verificationCommand: 'show bfd neighbors ipv4 10.255.0.4 details',
        expectedResult:
          'R1 shows IPv4 Multihop Session to 10.255.0.4 State=Up (Int: N/A, Echo disabled, 100000 us Control, Registered protocols: BGP), and show policy-map control-plane confirms CM_BFD matches UDP 4784 with zero drops.',
      },
      {
        stepNumber: 4,
        title: 'Fault Injection: Strict uRPF Echo Drop (Diag=2) & L2 Blackhole',
        instruction:
          "Apply ip verify unicast source reachable-via rx on R2 Gi1 to drop R1's self-addressed UDP 3785 Echo packets while UDP 3784 Control passes, inspect Local Diag: 2 and uRPF drop counters, then shut down SW1 Gi1/0/2 so R1 Gi1 stays up/up and observe sub-second OSPF teardown and static route withdrawal.",
        cliHint:
          'R2(config-if)# ip verify unicast source reachable-via rx | SW1(config-if)# shutdown (Gi1/0/2)',
        verificationCommand: 'show bfd neighbors details',
        expectedResult:
          'R1 reports Local Diag: 2 (Echo Function Failed) within ~150 ms despite Gi1 remaining up/up, tears down OSPF to R2 immediately, and withdraws static route 192.168.50.0/24 from the RIB.',
      },
      {
        stepNumber: 5,
        title: 'Fault Remediation: Echo, Auth Type, bfd map & CoPP Verification',
        instruction:
          'Remove strict uRPF from R2 Gi1, unshut SW1 Gi1/0/2, verify matching Keyed SHA-1 (authentication sha-1) on R1/R2, confirm destination-before-source bfd map ipv4 syntax on R4, and audit show bfd summary, show bfd drops, and show policy-map control-plane across the path.',
        cliHint:
          'R2(config-if)# no ip verify unicast source reachable-via rx | SW1(config-if)# no shutdown | show bfd summary / show bfd drops',
        verificationCommand: 'show bfd summary',
        expectedResult:
          'R1 and R2 each show 2 Up sessions (0 Down), R4 shows Multi-Hop 10.255.0.1 Up with non-zero LD/RD and Local Diag: 0, show bfd drops reports all zeros, and CoPP CM_BFD records zero exceeded drops.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          'R1 Gi1 has bfd template BFD_SH_FAST applied and OSPF adjacency to R2 is FULL, yet show bfd neighbors returns empty output.',
        rootCause:
          'No routing client protocol has registered the neighbor with BFD; interface templates alone never instantiate a BFD session without OSPF/EIGRP/BGP/static/HSRP client registration (or ip cef is disabled).',
        fix: 'Confirm ip cef is enabled globally and register clients with bfd all-interfaces under router ospf 1 on R1 and R2 (plus ip route static bfd GigabitEthernet1 10.1.12.2 for static routes).',
      },
      {
        symptom:
          'Single-hop BFD between R1 and R2 reaches Up momentarily and then repeatedly drops with Local Diag: 2 (Echo Function Failed) even though UDP 3784 Control packets pass.',
        rootCause:
          "R2 Gi1 enforces strict uRPF (ip verify unicast source reachable-via rx) or an ingress ACL that drops R1's self-addressed UDP 3785 Echo packets (src/dst 10.1.12.1) instead of CEF-looping them back to R1.",
        fix: 'Remove or exempt BFD Echo from strict uRPF/ingress ACLs on R2 Gi1 (verified by temporarily testing no bfd echo to isolate Echo vs Control), ensuring ip cef is active.',
      },
      {
        symptom:
          'Multi-hop BFD between R1 Lo0 (10.255.0.1) and R4 Lo0 (10.255.0.4) stays permanently Down with RD=0 despite an Established iBGP session.',
        rootCause:
          'R4 reversed the prefix order in bfd map ipv4 (placing local source 10.255.0.4/32 before remote destination 10.255.0.1/32), or a transit ACL on R3 is blocking UDP 4784.',
        fix: 'Configure bfd map ipv4 10.255.0.1/32 10.255.0.4/32 BFD_MH_CORE on R4 (destination prefix first, source prefix second) and verify UDP 4784 is permitted end to end.',
      },
      {
        symptom:
          'BFD sessions flap with Local Diag: 1 (Control Detection Time Expired) during BGP/SNMP bursts, or fail to come up with Auth Failure incrementing in show bfd drops.',
        rootCause:
          'UDP 3784/4784 packets are falling into a tightly policed CoPP class-default queue (Diag=1 under CPU load), or R1 and R2 mismatch Keyed SHA-1 (Auth Type 4: sha-1) vs Meticulous Keyed SHA-1 (Auth Type 5: meticulous-sha-1).',
        fix: 'Classify ephemeral source ports 49152-65535 to UDP 3784/4784 and UDP 3785 into dedicated CoPP class CM_BFD above class-default, and align matching authentication sha-1 keychain BFD_KEYS on both R1 and R2.',
      },
    ],
  },
};
