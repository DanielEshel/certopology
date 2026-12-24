import type { Topic } from '@/types/curriculum';

export const ccnaOspfv2SingleAreaTopic: Topic = {
  id: 'ccna-ospfv2-single-area',
  certId: 'ccna-200-301',
  domainId: 'ccna-d3',
  blueprintCode: '3.2',
  title: 'Single-Area OSPFv2 Implementation & Troubleshooting',
  subtitle: 'Link-State Architecture, Hello Discovery, Neighbor States, DR/BDR Election, OSPF Cost, Configuration & Diagnostics',
  summary:
    'Master CCNA 200-301 (v1.1) exam objective 3.4: single-area OSPFv2 link-state operation, IP Protocol 89 and multicast addresses, the 24-byte Common Header and Hello body, Router ID election, Down-to-Full neighbor states, broadcast versus point-to-point DR/BDR behavior, reference bandwidth and cost calculation, passive interfaces, default route origination, and adjacency troubleshooting.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 55,
  protocolTags: ['OSPF', 'Routing', 'Troubleshooting'],
  rfcReferences: ['RFC 2328', 'RFC 3021', 'RFC 791', 'RFC 1112'],
  officialDocs: [
    {
      title: 'RFC 2328 — OSPF Version 2',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc2328',
      note: 'Defines the 24-byte Common Header, Hello packet body, neighbor state machine, DR/BDR election, and SPF calculation.',
    },
    {
      title: 'IP Routing: OSPF Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/iproute_ospf/configuration/xe-17/iro-xe-17-book.html',
      note: 'Covers single-area OSPFv2 configuration, interface activation, passive interfaces, cost tuning, and default origination.',
    },
    {
      title: 'OSPF Design Guide',
      source: 'Cisco Design Guide',
      url: 'https://www.cisco.com/c/en/us/support/docs/ip/open-shortest-path-first-ospf/7039-1.html',
      note: 'Explains link-state flooding, DR/BDR placement on multi-access segments, and reference bandwidth consistency.',
    },
    {
      title: 'RFC 3021 — Using 31-Bit Prefixes on IPv4 Point-to-Point Links',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc3021',
      note: 'Applies to routed point-to-point OSPF transit links configured with /31 addressing.',
    },
    {
      title: 'CCNA (200-301) Exam Topics Blueprint v1.1',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Objective 3.4 covers configuring and verifying single-area OSPFv2 (neighbor adjacencies, point-to-point, broadcast, DR/BDR, Router ID).',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Distribution L3 Switch (Catalyst 9300/9500)',
      roleInDomain: 'Acts as an Area 0 backbone router aggregating user VLAN SVIs and interconnecting core uplinks.',
      protocolExchange: 'Runs OSPF on routed uplinks using `ip ospf network point-to-point` and marks user SVIs passive so subnets advertise without sending Hellos.',
      failureImpact: 'If a distribution switch loses its Area 0 uplink or misses a passive-interface rule on a user VLAN, either reachability drops or rogue hosts can peer with OSPF.',
    },
    {
      equipmentType: 'Core Router (Catalyst 8300 / ISR 4400)',
      roleInDomain: 'Interconnects multiple distribution switches across high-speed Gigabit and 10G links inside Area 0.',
      protocolExchange: 'Floods LSAs to maintain an identical LSDB, serves as DR/BDR on multi-access LAN segments, and computes shortest paths via Dijkstra SPF.',
      failureImpact: 'An unaligned `auto-cost reference-bandwidth` on a core router skews shortest-path selection and sends 10G traffic across congested 1G backup paths.',
    },
    {
      equipmentType: 'WAN Edge Router (Catalyst 8000 / ISR 4000)',
      roleInDomain: 'Holds the ISP default route (`0.0.0.0/0`) and distributes it into the internal Area 0 domain.',
      protocolExchange: 'Injects an external Type 5 default route (`O*E2`) into Area 0 using `default-information originate`.',
      failureImpact: 'Using the `always` keyword without an active WAN route causes the edge router to advertise a black-hole default route inside the campus.',
    },
    {
      equipmentType: 'Layer 2 Access Switch (Catalyst 9200/2960-X)',
      roleInDomain: 'Carries broadcast multi-access frames between OSPF routers sharing a VLAN or switch segment.',
      protocolExchange: 'Forwards IP multicast frames targeting `224.0.0.5` (`0100.5e00.0005`) and `224.0.0.6` (`0100.5e00.0006`) across the broadcast domain.',
      failureImpact: 'An MTU cap below 1500 bytes or multicast filtering on an intervening L2 switch stalls adjacencies in `EXSTART` or breaks neighbor discovery.',
    },
  ],
  prerequisites: ['ccna-ipv4-subnetting-vlsm', 'ccna-routing-table-static'],
  relatedTopicIds: [
    'ccna-routing-table-static',
    'ccna-ipv4-subnetting-vlsm',
    'ccna-vlans-trunking',
    'ccna-fhrp-redundancy',
    'ccna-ipv4-acls',
  ],
  sections: [
    {
      id: 'ccna-ospfv2-single-area-s1',
      heading: 'Link-State Concepts & Single-Area OSPFv2 Basics',
      summary:
        'Understand how link-state routing builds an identical LSDB and SPF tree, how OSPFv2 frames travel over IP Protocol 89, and how routers elect their Router ID.',
      content: [
        'Single-area OSPFv2 places every router into the backbone area (`Area 0`, written `0.0.0.0`) so each device shares one complete map of the network. This part introduces the link-state database and SPF workflow, maps the RFC 2328 Common Header on the wire, and establishes how Cisco IOS-XE selects a unique 32-bit Router ID.',
      ],
      lessons: [
        {
          id: 'ccna-ospfv2-single-area-s1-l1',
          heading: 'Link-State Routing, LSDB & Dijkstra SPF Algorithm',
          summary: 'Trace how OSPF exchanges LSAs to construct an identical LSDB, run Dijkstra SPF, and populate the RIB.',
          content: [
            'Open Shortest Path First version 2 (`OSPFv2`, RFC 2328) is an open-standard, classless link-state interior gateway protocol (IGP) for IPv4 with a default Administrative Distance (AD) of `110`. Unlike distance-vector protocols that pass secondhand routing tables from neighbor to neighbor, link-state routers flood raw interface descriptions called Link-State Advertisements (LSAs) describing their own links, prefixes, and costs.',
            'Every router inside a single area—Area 0 in CCNA single-area deployments—collects all LSAs into an identical Link-State Database (LSDB). Each router then independently executes Dijkstra’s Shortest Path First (SPF) algorithm with itself as the root to compute a loop-free shortest-path tree, installing the winning next hops and cumulative costs into the IPv4 RIB (`show ip route ospf`).',
          ],
          sequence: [
            {
              label: 'Neighbor Discovery',
              detail: 'Routers exchange Hello packets on OSPF-enabled interfaces to discover peers and form bidirectional adjacencies (Part 2).',
            },
            {
              label: 'LSA Flooding & LSDB Sync',
              detail: 'Adjacent routers exchange LSAs until every router in Area 0 holds an identical Link-State Database (`show ip ospf database`).',
            },
            {
              label: 'Dijkstra SPF Calculation',
              detail: 'Each router runs SPF locally with itself as the tree root, summing outgoing link costs along every path to calculate loop-free routes (Part 3).',
            },
            {
              label: 'RIB & CEF Installation',
              detail: 'Best OSPF routes are submitted to the RIB at AD `110` and downloaded to CEF for forwarding; topology changes trigger incremental LSA updates and a fresh SPF run.',
            },
          ],
          callout: {
            type: 'architecture',
            title: 'Why Single-Area Designs Always Use Area 0',
            body: 'In OSPF, Area 0 (`0.0.0.0`) is the backbone area. Single-area networks standardize on Area 0 so future growth into multi-area OSPF can attach new non-backbone areas directly to the existing backbone without renumbering.',
          },
          keyTakeaways: [
            'Every router in Area 0 maintains an identical LSDB built from flooded LSAs.',
            'Dijkstra SPF computes a loop-free tree locally from each router’s own perspective.',
            'OSPFv2 supports CIDR/VLSM, carries a default AD of `110`, and updates incrementally on link changes.',
          ],
        },
        {
          id: 'ccna-ospfv2-single-area-s1-l2',
          heading: 'OSPFv2 Packet Encapsulation & Common Header',
          summary: 'Identify IP Protocol 89, multicast addresses 224.0.0.5 and 224.0.0.6, the five OSPF message types, and every field in the 24-byte Common Header.',
          content: [
            'OSPFv2 bypasses TCP and UDP completely and encapsulates directly inside IPv4 with Protocol number `89` and `TTL 1` (so standard neighbor packets never cross a router hop). Routers send general OSPF messages to the AllSPFRouters multicast address `224.0.0.5` (Ethernet MAC `0100.5e00.0005`), while non-DR routers on broadcast segments send updates to the AllDRouters multicast address `224.0.0.6` (`0100.5e00.0006`) (Part 3).',
            'Every OSPFv2 message begins with the same 24-byte Common Header defined in RFC 2328 Section A.3.1, followed by one of five type-specific payloads: Hello (Type `1`), Database Description or DBD (Type `2`), Link State Request or LSR (Type `3`), Link State Update or LSU (Type `4`), and Link State Acknowledgment or LSAck (Type `5`).',
          ],
          headerDiagrams: [
            {
              id: 'ccna-ospfv2-common-header',
              title: 'OSPFv2 Common Header (24 Bytes, RFC 2328)',
              subtitle: 'Prepended to every OSPFv2 packet directly inside IPv4 Protocol 89 (TTL 1, dst 224.0.0.5 / 224.0.0.6 or unicast)',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 (Protocol 89, TTL 1, dst 224.0.0.5 or 224.0.0.6)',
                'OSPFv2 Common Header (24 B)',
              ],
              totalOverheadBytes: '24 bytes (precedes Hello, DBD, LSR, LSU, or LSAck payload)',
              fields: [
                {
                  name: 'Version',
                  bits: '8 bits',
                  offset: 'Byte 0',
                  valueExample: '2',
                  description: 'OSPF protocol version number; always `2` for OSPFv2 (IPv4). OSPFv3 (IPv6) sets this byte to `3`.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Type',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '1 (Hello)',
                  description: 'Identifies the payload following the 24-byte header: `1` Hello, `2` DBD, `3` LSR, `4` LSU, or `5` LSAck.',
                  colorTone: 'blue',
                },
                {
                  name: 'Packet Length',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '44',
                  description: 'Total length of the OSPF message in bytes, including this 24-byte Common Header and its payload.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Router ID',
                  bits: '32 bits',
                  offset: 'Bytes 4–7',
                  valueExample: '1.1.1.1',
                  description: 'Unique 32-bit OSPF Router ID of the packet sender, formatted as dotted decimal. Must not collide with any neighbor or router in the area.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Area ID',
                  bits: '32 bits',
                  offset: 'Bytes 8–11',
                  valueExample: '0.0.0.0',
                  description: '32-bit identifier of the OSPF area the sending interface belongs to (`0.0.0.0` for Area 0). Receivers drop packets whose Area ID mismatches the ingress interface.',
                  colorTone: 'amber',
                },
                {
                  name: 'Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 12–13',
                  valueExample: '0x3E9A',
                  description: 'Standard IP one’s-complement checksum covering the entire OSPF packet except the 64-bit Authentication field. Set to `0x0000` when cryptographic authentication (`AuType 2`) is active.',
                  colorTone: 'zinc',
                },
                {
                  name: 'AuType',
                  bits: '16 bits',
                  offset: 'Bytes 14–15',
                  valueExample: '0 (Null)',
                  description: 'Authentication scheme: `0` Null (none), `1` Simple plaintext password, or `2` Cryptographic (MD5). Both sides must match to form an adjacency.',
                  colorTone: 'violet',
                },
                {
                  name: 'Authentication',
                  bits: '64 bits',
                  offset: 'Bytes 16–23',
                  valueExample: '0x0000000000000000',
                  description: 'Zeroed for Null auth, holds up to 8 ASCII password bytes for Simple auth, or carries Key ID, Auth Data Length, and Crypto Sequence Number for MD5.',
                  colorTone: 'violet',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Type', 'Packet Name', 'Primary Role'],
            rows: [
              ['`1`', 'Hello', 'Discovers neighbors, verifies matching link parameters, maintains keepalives, and elects DR/BDR (Part 2 & Part 3).'],
              ['`2`', 'DBD (Database Description)', 'Exchanges LSA summary headers and negotiates interface MTU and master/slave sequence roles.'],
              ['`3`', 'LSR (Link State Request)', 'Requests full copies of missing or outdated LSAs identified during DBD exchange.'],
              ['`4`', 'LSU (Link State Update)', 'Carries one or more complete LSAs in response to an LSR or to flood a topology change.'],
              ['`5`', 'LSAck (Link State Acknowledgment)', 'Confirms reliable receipt of flooded LSAs so neighbors stop retransmitting them.'],
            ],
          },
          keyTakeaways: [
            'OSPFv2 uses IP Protocol `89` directly with `TTL 1`—no TCP or UDP header is used.',
            '`224.0.0.5` reaches all OSPF routers; `224.0.0.6` reaches only the DR and BDR on multi-access segments.',
            'Every OSPF message carries the sender’s `Router ID`, `Area ID`, and `AuType` inside its 24-byte Common Header.',
          ],
        },
        {
          id: 'ccna-ospfv2-single-area-s1-l3',
          heading: 'Router ID Election & Process Identity',
          summary: 'Apply the three-step Cisco IOS-XE OSPF Router ID selection order and understand why RID changes require a process reset.',
          content: [
            'Every OSPF router requires a unique 32-bit Router ID (RID) written in dotted-decimal notation (for example, `1.1.1.1` or `10.255.0.1`). The RID identifies the router inside the `Common Header`, names the originator of LSAs in the LSDB, serves as the tie-breaker in DR/BDR elections (Part 3), and appears in the `Neighbor ID` column of `show ip ospf neighbor`. The RID does not have to be an IP address that is reachable or even advertised into OSPF.',
            'When the OSPF process starts on Cisco IOS-XE, it chooses the RID once using a strict three-tier order. Changing a loopback IP or entering a new `router-id` later does not alter the running RID until the OSPF process restarts with `clear ip ospf process` (or the router reloads), which briefly drops existing adjacencies.',
          ],
          sequence: [
            {
              label: '1. Manual `router-id` Command',
              detail: 'If `router-id <a.b.c.d>` is configured under `router ospf <pid>`, IOS-XE uses that exact 32-bit value unconditionally (even if no interface has that IP).',
            },
            {
              label: '2. Highest Up/Up Loopback IPv4 Address',
              detail: 'Without a manual RID, IOS-XE selects the numerically highest IPv4 address from any active (`up/up`) loopback interface, regardless of whether the loopback is advertised in OSPF.',
            },
            {
              label: '3. Highest Up/Up Physical Interface IPv4 Address',
              detail: 'If no loopback interface is `up/up`, IOS-XE selects the numerically highest IPv4 address from any active (`up/up`) non-loopback interface at process startup.',
            },
            {
              label: '4. No Up/Up IPv4 Interface',
              detail: 'If zero interfaces have an active IPv4 address, the OSPF process fails to initialize and logs an error until an interface comes up or a manual RID is configured.',
            },
          ],
          callout: {
            type: 'best-practice',
            title: 'Always Configure a Manual `router-id`',
            body: 'Setting an explicit `router-id` (typically matching `Loopback0`) guarantees deterministic LSA identities, predictable DR/BDR tie-breaking, and stability even if interface addresses change after a reload.',
          },
          keyTakeaways: [
            'RID priority: manual `router-id` > highest `up/up` loopback IP > highest `up/up` physical IP.',
            'An OSPF Router ID is chosen at process startup and requires `clear ip ospf process` or a reload to update.',
            'The Router ID does not need to be routable, pingable, or matched by an OSPF `network` statement.',
          ],
        },
      ],
      equipmentDiagram: {
        id: 'ccna-ospfv2-area0-topology',
        title: 'Single-Area OSPFv2 (Area 0) Broadcast Segment',
        caption: 'R1 (DR), R2 (BDR), and R3 (DROther) connect through switch S1 in Area 0. DROthers send updates to 224.0.0.6 (DR/BDR), and the DR floods to 224.0.0.5 (AllSPFRouters).',
        nodes: [
          { id: 'r1', label: 'R1 (DR)', role: 'RID 1.1.1.1 / Pri 200', x: 100, y: 120, tone: 'blue' },
          { id: 's1', label: 'Switch S1', role: 'VLAN 10 / Area 0 LAN', x: 300, y: 120, tone: 'zinc' },
          { id: 'r2', label: 'R2 (BDR)', role: 'RID 2.2.2.2 / Pri 100', x: 500, y: 60, tone: 'emerald' },
          { id: 'r3', label: 'R3 (DROther)', role: 'RID 3.3.3.3 / Pri 1', x: 500, y: 180, tone: 'amber' },
        ],
        links: [
          { fromId: 'r1', toId: 's1', label: 'Flood 224.0.0.5', protocol: 'IP Proto 89', bidirectional: true },
          { fromId: 's1', toId: 'r2', label: 'Listen 224.0.0.6', protocol: 'FULL w/ R1 & R3', bidirectional: true },
          { fromId: 's1', toId: 'r3', label: 'Send to 224.0.0.6', protocol: '2-WAY w/ DROther', bidirectional: true },
        ],
      },
      keyTakeaways: [
        'OSPFv2 is a classless link-state IGP (`AD 110`) running Dijkstra SPF over an identical Area 0 LSDB.',
        'All five packet types share the 24-byte Common Header inside IP Protocol `89` with `TTL 1`.',
        'Router ID election checks manual `router-id`, then highest `up/up` loopback, then highest `up/up` physical interface.',
      ],
    },
    {
      id: 'ccna-ospfv2-single-area-s2',
      heading: 'Hello Protocol, Neighbor States & Adjacency Requirements',
      summary:
        'Examine the OSPF Hello packet body, step through the neighbor state machine from Down to Full, and verify every parameter required to reach adjacency.',
      content: [
        'Before routers can flood LSAs or run SPF, they must discover each other and confirm compatible link parameters. This part unpacks every field in the RFC 2328 Hello payload, traces the eight neighbor states from `Down` to `Full`, and consolidates the exact matching checklist tested on the CCNA exam.',
      ],
      lessons: [
        {
          id: 'ccna-ospfv2-single-area-s2-l1',
          heading: 'The OSPF Hello Packet & Timer Parameters',
          summary: 'Inspect the wire fields of the OSPFv2 Hello body and learn Cisco IOS-XE default Hello and Dead intervals.',
          content: [
            'OSPF Type `1` Hello packets perform two jobs: dynamically discovering neighbors on a link and acting as periodic keepalives that detect silent failures. Every router transmits Hellos at the configured `HelloInterval`, and resets a per-neighbor countdown timer to `RouterDeadInterval` each time a valid Hello arrives. If `RouterDeadInterval` expires with zero Hellos received, the neighbor is declared `Down` and removed from the topology.',
            'On Cisco IOS-XE, default timers depend on the OSPF network type (Part 3). Ethernet `broadcast` and `point-to-point` links default to `10` s Hello and `40` s Dead (4× Hello). Multi-access non-broadcast (`NBMA`) and `point-to-multipoint` links default to `30` s Hello and `120` s Dead. Note that the `DR` and `BDR` fields inside the Hello body carry interface IPv4 addresses, whereas the `Neighbor` list carries Router IDs.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-ospfv2-hello-body',
              title: 'OSPFv2 Hello Packet Body (20 Bytes Fixed + Neighbors, RFC 2328)',
              subtitle: 'Immediately follows the 24-byte Common Header (Type = 1); carries link timers, DR/BDR interface IPs, and active neighbor Router IDs',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 (Protocol 89, TTL 1, dst 224.0.0.5)',
                'OSPFv2 Common Header (24 B, Type 1)',
                'Hello Packet Body (20 B + 4 B per Neighbor)',
              ],
              totalOverheadBytes: '20 bytes fixed + 4 bytes per listed neighbor (44 bytes total with 0 neighbors)',
              fields: [
                {
                  name: 'Network Mask',
                  bits: '32 bits',
                  offset: 'Bytes 0–3',
                  valueExample: '255.255.255.0',
                  description: 'Subnet mask of the sending interface. Must match on `broadcast` and `NBMA` multi-access links; ignored on unnumbered and `point-to-point` links.',
                  colorTone: 'blue',
                },
                {
                  name: 'HelloInterval',
                  bits: '16 bits',
                  offset: 'Bytes 4–5',
                  valueExample: '10',
                  description: 'Seconds between Hello transmissions (`10` s default on broadcast/p2p, `30` s on NBMA/p2mp). Must match exactly between neighbors.',
                  colorTone: 'amber',
                },
                {
                  name: 'Options',
                  bits: '8 bits',
                  offset: 'Byte 6',
                  valueExample: '0x02 (E-bit = 1)',
                  description: 'Capability bitmask: `E` bit (`0x02`, external routing capability—`1` in standard Area 0, `0` in stub areas), `N/P` (`0x08`, NSSA), `DC` (`0x20`, demand circuits), `O` (`0x40`, opaque LSAs), `DN` (`0x80`). Area-type flags (`E`, `N/P`) must match.',
                  colorTone: 'violet',
                },
                {
                  name: 'Router Priority (Rtr Pri)',
                  bits: '8 bits',
                  offset: 'Byte 7',
                  valueExample: '1',
                  description: 'DR/BDR election priority (`0`–`255`, Cisco IOS-XE default `1`). Setting `0` makes the router permanently ineligible to become DR or BDR (Part 3).',
                  colorTone: 'emerald',
                },
                {
                  name: 'RouterDeadInterval',
                  bits: '32 bits',
                  offset: 'Bytes 8–11',
                  valueExample: '40',
                  description: 'Seconds without a Hello before declaring a neighbor `Down` (Cisco IOS-XE defaults to `4×` HelloInterval: `40` s or `120` s). Must match exactly between neighbors.',
                  colorTone: 'amber',
                },
                {
                  name: 'Designated Router (DR)',
                  bits: '32 bits',
                  offset: 'Bytes 12–15',
                  valueExample: '10.1.10.1',
                  description: 'Interface IPv4 address (not Router ID) of the segment’s current DR, or `0.0.0.0` if no DR is elected yet or the link is `point-to-point`.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Backup Designated Router (BDR)',
                  bits: '32 bits',
                  offset: 'Bytes 16–19',
                  valueExample: '10.1.10.2',
                  description: 'Interface IPv4 address (not Router ID) of the segment’s current BDR, or `0.0.0.0` if none is elected yet or the link is `point-to-point`.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Neighbor(s)',
                  bits: '32 bits each (variable)',
                  offset: 'Bytes 20+',
                  valueExample: '2.2.2.2, 3.3.3.3',
                  description: 'Repeatable list of Router IDs from which the sender received a valid Hello within the last `RouterDeadInterval`. Seeing your own RID here confirms `2-Way` communication.',
                  colorTone: 'emerald',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['OSPF Network Type', 'Default Hello', 'Default Dead', 'DR/BDR Elected?'],
            rows: [
              ['`broadcast` (Ethernet default)', '`10` seconds', '`40` seconds', 'Yes'],
              ['`point-to-point` (Serial HDLC/PPP, or manual)', '`10` seconds', '`40` seconds', 'No'],
              ['`non-broadcast` (NBMA)', '`30` seconds', '`120` seconds', 'Yes'],
              ['`point-to-multipoint`', '`30` seconds', '`120` seconds', 'No'],
            ],
          },
          keyTakeaways: [
            'Hello packets discover peers and serve as keepalives; missing Hellos for `RouterDeadInterval` drops the adjacency.',
            'On IOS-XE Ethernet (`broadcast`) and `point-to-point` links, defaults are `10` s Hello and `40` s Dead (`ip ospf hello-interval` / `dead-interval`).',
            'The Hello body’s `DR`/`BDR` fields carry interface IPv4 addresses, while the `Neighbor` list carries Router IDs.',
          ],
        },
        {
          id: 'ccna-ospfv2-single-area-s2-l2',
          heading: 'Neighbor State Machine: Down to Full',
          summary: 'Step through all eight OSPFv2 neighbor states and distinguish between a 2-Way neighbor and a Full adjacency.',
          content: [
            'OSPF distinguishes between a neighbor (discovered in `2-Way`) and a full adjacency (`Full`, with synchronized LSDBs). Two routers progress strictly through an ordered state machine before sharing full LSAs. On broadcast networks, non-DR/BDR pairs intentionally stop at `2WAY/DROTHER` and remain healthy forever because they only form `Full` adjacencies with the DR and BDR (Part 3).',
            'Database synchronization begins in `ExStart`, where the higher Router ID becomes Master to control sequence numbers and both routers verify interface MTU inside DBD packets—not Hello packets. Once DBD summary headers are swapped in `Exchange`, missing LSAs are fetched in `Loading` via LSR/LSU/LSAck messages, reaching `Full` when both LSDBs match.',
          ],
          sequence: [
            {
              label: '1. Down',
              detail: 'Initial state. No recent Hello has been received from the neighbor within `RouterDeadInterval`, although the router sends its own Hellos out the interface.',
            },
            {
              label: '2. Attempt (NBMA only)',
              detail: 'Used only on manually configured `non-broadcast` networks when unicast Hellos have been sent to a configured neighbor with no reply yet.',
            },
            {
              label: '3. Init',
              detail: 'A valid Hello was received from the neighbor, but the sender’s `Neighbor` list does not yet contain this router’s own Router ID (one-way communication).',
            },
            {
              label: '4. 2-Way',
              detail: 'This router sees its own Router ID in the neighbor’s Hello `Neighbor` list, confirming bidirectional reachability. On broadcast segments, DR/BDR election runs here; `DROther`-to-`DROther` pairs stay in `2-Way`.',
            },
            {
              label: '5. ExStart',
              detail: 'Routers preparing to form a `Full` adjacency negotiate Master/Slave roles using empty DBD packets (highest Router ID becomes Master) and set the initial DBD sequence number.',
            },
            {
              label: '6. Exchange',
              detail: 'Routers trade DBD packets containing LSA summary headers (not full LSAs) and compare interface MTU values. Each router notes which LSAs are missing or newer than its own LSDB.',
            },
            {
              label: '7. Loading',
              detail: 'Routers send LSR packets asking for complete copies of missing/newer LSAs. Neighbors reply with LSU packets and confirm receipt with LSAck packets.',
            },
            {
              label: '8. Full',
              detail: 'Both routers hold identical LSDBs for Area 0 and are fully adjacent. Dijkstra SPF now incorporates the neighbor’s link-state entries into the routing table.',
            },
          ],
          callout: {
            type: 'exam-trap',
            title: '`2WAY/DROTHER` Is Normal on Multi-Access Links',
            body: 'On a broadcast Ethernet segment with four routers, every `DROther` shows `FULL/DR`, `FULL/BDR`, and `2WAY/DROTHER` toward the other `DROther`. A `2WAY` state between two `DROther` routers is expected behavior, not an outage.',
          },
          keyTakeaways: [
            'Bidirectional communication is confirmed at `2-Way`, which is also where DR/BDR election occurs.',
            'Master/Slave election and DBD sequence initialization occur in `ExStart`, driven by the highest Router ID.',
            'Routers move from `Exchange` → `Loading` → `Full` using DBD, LSR, LSU, and LSAck packets.',
          ],
        },
        {
          id: 'ccna-ospfv2-single-area-s2-l3',
          heading: 'Adjacency Matching Checklist',
          summary: 'Memorize which parameters must match for two OSPFv2 routers to form a Full adjacency and which do not.',
          content: [
            'An OSPFv2 router validates incoming Hellos before accepting a neighbor into `Init` or `2-Way`, then validates interface MTU inside DBD packets during `ExStart`/`Exchange`. If any mandatory parameter mismatches, packets are silently discarded or the state stalls before `Full`.',
            'Conversely, several commonly confused settings do not need to match: the local OSPF process ID (`router ospf <pid>`), router priority, interface cost, and reference bandwidth can differ across neighbors. Note also that `Network Mask` must match on `broadcast` multi-access segments, whereas `point-to-point` links skip the mask comparison.',
          ],
          comparisonTable: {
            headers: ['Parameter', 'Must Match?', 'Where Checked / Failure Effect'],
            rows: [
              ['Area ID (`0.0.0.0`)', 'Yes', 'Common Header — Hello dropped; no neighbor appears.'],
              ['Hello & Dead Timers', 'Yes', 'Hello Body — Hello dropped; no neighbor appears.'],
              ['Authentication Type & Key', 'Yes', 'Common Header (`AuType` + digest/key) — Hello dropped.'],
              ['Subnet & Network Mask', 'Yes (broadcast/NBMA)', 'Hello Body — ignored on `point-to-point`, dropped on `broadcast`.'],
              ['Options Stub / `E`-bit', 'Yes', 'Hello Body (`0x02`) — must match area type; Hello dropped.'],
              ['Unique Router ID', 'Must differ', 'Common Header — duplicate RID breaks SPF and adjacency stability.'],
              ['Interface IP MTU', 'Yes (by default)', 'DBD Packet (`ExStart`/`Exchange`) — neighbor stalls in `EXSTART/EXCHANGE`.'],
              ['OSPF Process ID (`<pid>`)', 'No', 'Locally significant only (`router ospf 1` can peer with `router ospf 10`).'],
              ['Router Priority / Cost', 'No', 'Priority guides DR election; cost is computed locally per interface.'],
            ],
          },
          keyTakeaways: [
            'Process ID, interface cost, and priority do not need to match between OSPF neighbors.',
            'Hello mismatches prevent a neighbor entry from appearing at all; MTU mismatch lets `2-Way` finish and stalls at `EXSTART/EXCHANGE`.',
            'Router IDs must be unique across every router sharing the area.',
          ],
        },
      ],
      keyTakeaways: [
        'Hello packets verify timers, mask (on broadcast), Area ID, `E`-bit options, and authentication before forming `2-Way`.',
        'Adjacency formation steps through `Down` → (`Attempt`) → `Init` → `2-Way` → `ExStart` → `Exchange` → `Loading` → `Full`.',
        'OSPF process IDs are locally significant and never appear inside packet headers.',
      ],
    },
    {
      id: 'ccna-ospfv2-single-area-s3',
      heading: 'Network Types, DR/BDR Election & Cost Calculation',
      summary:
        'Compare broadcast and point-to-point link behaviors, master DR/BDR election and non-preemption, and calculate OSPF costs with reference bandwidth.',
      content: [
        'How OSPF behaves on a link depends heavily on its configured network type. This part contrasts `broadcast` multi-access segments against `point-to-point` links, explains the non-preemptive DR/BDR election mechanism, and covers OSPF cost math and the default `100` Mbps reference bandwidth limitation.',
      ],
      lessons: [
        {
          id: 'ccna-ospfv2-single-area-s3-l1',
          heading: 'Broadcast vs. Point-to-Point Network Types',
          summary: 'Understand why Ethernet defaults to broadcast with DR/BDR and when to configure ip ospf network point-to-point.',
          content: [
            'On a multi-access Ethernet segment with `n` routers, forming a full mesh of `Full` adjacencies would require `n(n-1)/2` adjacencies and duplicate flooding across the LAN. To scale, the `broadcast` network type (Cisco IOS-XE default on Ethernet) elects one Designated Router (DR) and one Backup Designated Router (BDR). All other routers (`DROther`) form `Full` adjacencies only with the DR and BDR, sending updates to `224.0.0.6` while the DR relays them to `224.0.0.5`.',
            'When an Ethernet link connects exactly two routers—such as a `/30` or `/31` routed transit link (RFC 3021)—electing a DR/BDR wastes memory and adds a 40-second wait timer at startup. Configuring `ip ospf network point-to-point` on both interfaces disables DR/BDR election, advertises the link as `FULL/-`, and skips the Type 2 Network LSA.',
          ],
          comparisonTable: {
            headers: ['Property', '`broadcast` (Ethernet Default)', '`point-to-point` (Configured or Serial)', '`loopback` (Default on Lo)'],
            rows: [
              ['DR / BDR Election', 'Yes (waits `Dead` interval, `40` s)', 'No (`FULL/-` in `show ip ospf neighbor`)', 'No (stub host route)'],
              ['Multicast Destination', '`224.0.0.5` (DR→all), `224.0.0.6` (DROther→DR/BDR)', '`224.0.0.5` only', 'No Hellos transmitted'],
              ['Default Hello / Dead', '`10` s / `40` s', '`10` s / `40` s', 'N/A'],
              ['Advertised Prefix', 'Configured subnet (e.g. `/24`)', 'Configured subnet (e.g. `/30`, `/31`)', 'Always `/32` unless set to `point-to-point`'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Network Type Mismatch Can Still Form a Neighbor',
            body: 'If one end of an Ethernet link is set to `point-to-point` and the other remains `broadcast`, both use `10`/`40` s timers and can reach `FULL`, but SPF disagrees on Type 2 Network LSAs and installs zero OSPF routes from that link. Always match network types on both ends.',
          },
          keyTakeaways: [
            'Ethernet defaults to `broadcast`; use `ip ospf network point-to-point` on two-router routed Ethernet links to avoid DR/BDR overhead.',
            'DR/BDR reduces adjacency count on multi-access LANs and separates `224.0.0.6` (to DR/BDR) from `224.0.0.5` (to all).',
            'Loopback interfaces default to OSPF network type `loopback` and advertise as `/32` host routes regardless of mask.',
          ],
        },
        {
          id: 'ccna-ospfv2-single-area-s3-l2',
          heading: 'DR/BDR Election Rules & Non-Preemption',
          summary: 'Apply priority, Router ID tie-breaking, priority 0 exclusion, and non-preemptive failover rules on multi-access segments.',
          content: [
            'When a router starts on a `broadcast` segment, it listens during the `Wait` timer (equal to `RouterDeadInterval`, `40` s by default) for an existing DR and BDR. If none exist, all eligible routers (interface priority `1`–`255`) hold an election: highest OSPF interface priority (`ip ospf priority <0-255>`, default `1`) wins DR, second-highest wins BDR, and ties break by highest Router ID. Setting priority to `0` permanently excludes a router from becoming DR or BDR.',
            'OSPF DR/BDR election is strictly non-preemptive. If a new router joins the LAN with priority `255` after a DR and BDR are already elected, it stays `DROther` until the current DR fails (at which point the BDR is promoted to DR and a new BDR election occurs among remaining routers) or the OSPF processes on the existing DR/BDR restart.',
          ],
          sequence: [
            {
              label: '1. Filter Eligible Routers',
              detail: 'Any interface configured with `ip ospf priority 0` is excluded from becoming DR or BDR and remains `DROther`.',
            },
            {
              label: '2. Compare Interface Priority',
              detail: 'Highest priority (`1`–`255`, default `1`) wins BDR first, then promotes to DR if no DR exists. Note that priority is per-interface, not per-router.',
            },
            {
              label: '3. Break Ties with Router ID',
              detail: 'If priorities tie (such as all routers left at default `1`), the router with the highest 32-bit Router ID wins DR, and the second-highest wins BDR.',
            },
            {
              label: '4. Non-Preemptive Stability & Failover',
              detail: 'Joining later with a higher priority never replaces an active DR or BDR. If the DR fails, the BDR immediately promotes to DR and the remaining eligible routers elect a new BDR.',
            },
          ],
          keyTakeaways: [
            'Priority `0` makes a router permanently ineligible to become DR or BDR.',
            'Election uses highest interface priority (default `1`), then highest Router ID.',
            'DR/BDR election is non-preemptive—a newly booted priority `255` router waits until DR/BDR fail or restart.',
          ],
        },
        {
          id: 'ccna-ospfv2-single-area-s3-l3',
          heading: 'OSPF Cost Metric & Reference Bandwidth',
          summary: 'Calculate cumulative outgoing OSPF cost and fix the 100 Mbps default reference bandwidth on modern Gigabit and 10G links.',
          content: [
            'OSPF uses a dimensionless metric called cost to choose the shortest path in Dijkstra SPF. Each outgoing interface along the path toward the destination adds its cost: `Cost = Reference Bandwidth / Interface Bandwidth` (both in identical units), rounded down to an integer with a minimum value of `1`. Inbound interface costs are not added; loopbacks report a default cost of `1` on IOS-XE.',
            'Cisco IOS-XE defaults the reference bandwidth to `100` Mbps (`10^8` bps). Under that legacy default, FastEthernet (`100` Mbps), GigabitEthernet (`1000` Mbps), and 10 GigabitEthernet (`10000` Mbps) all divide to `1` or less and clamp to cost `1`—making OSPF treat a `100` Mbps link as equal to a `10` Gbps link. Raising it with `auto-cost reference-bandwidth <Mbps>` (for example `10000` for 10G or `100000` for 100G) restores accurate differentiation across all routers.',
          ],
          comparisonTable: {
            headers: ['Interface Bandwidth', 'Cost (Ref = `100` Mbps default)', 'Cost (Ref = `10000` Mbps / 10G)', 'Cost (Ref = `100000` Mbps / 100G)'],
            rows: [
              ['`10` Mbps (Ethernet)', '`10`', '`1000`', '`10000`'],
              ['`100` Mbps (FastEthernet)', '`1`', '`100`', '`1000`'],
              ['`1000` Mbps (GigabitEthernet)', '`1` (clamped)', '`10`', '`100`'],
              ['`10000` Mbps (10 Gigabit)', '`1` (clamped)', '`1`', '`10`'],
              ['`100000` Mbps (100 Gigabit)', '`1` (clamped)', '`1` (clamped)', '`1`'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Match Reference Bandwidth Domain-Wide',
            body: 'The unit in `auto-cost reference-bandwidth` is Mbps (not bps). Configure the exact same value on every router in Area 0, or override a specific link manually using interface command `ip ospf cost <1-65535>` (which always overrides the calculated formula).',
          },
          keyTakeaways: [
            'Total OSPF route cost sums the cost of each outgoing interface along the path to the destination.',
            'Default `100` Mbps reference bandwidth clamps `100M`, `1G`, and `10G` links to cost `1`.',
            '`auto-cost reference-bandwidth` takes Mbps; `ip ospf cost` overrides the calculated value per interface.',
          ],
        },
      ],
      keyTakeaways: [
        'Use `ip ospf network point-to-point` on two-router routed Ethernet links to eliminate DR/BDR wait times and Type 2 LSAs.',
        'DR/BDR election is non-preemptive and compares interface priority (`1` default, `0` ineligible), then highest Router ID.',
        'Update `auto-cost reference-bandwidth` identically on all routers so Gigabit and 10G links receive distinct OSPF costs.',
      ],
    },
    {
      id: 'ccna-ospfv2-single-area-s4',
      heading: 'Single-Area Configuration & Routing Optimizations',
      summary:
        'Enable OSPFv2 via network statements or interface commands, secure stub LANs with passive interfaces, and propagate a default route from the WAN edge.',
      content: [
        'With OSPF concepts established, this part turns to the configuration choices CCNA candidates deploy and read on exam exhibits: comparing classic `network` statements against per-interface activation, suppressing Hellos on access subnets with `passive-interface`, and advertising `0.0.0.0/0` across Area 0.',
      ],
      lessons: [
        {
          id: 'ccna-ospfv2-single-area-s4-l1',
          heading: 'Enabling OSPF: network Statement vs. Interface Command',
          summary: 'Contrast wildcard-mask matching under router ospf with direct per-interface ip ospf <pid> area 0 configuration.',
          content: [
            'Creating an OSPFv2 process begins with `router ospf <pid>`, where `<pid>` (`1`–`65535`) is strictly local to that router and does not have to match neighbors. Two commands can activate an interface in Area 0: the classic `network <ip> <wildcard> area 0` inside router configuration mode, or the direct interface command `ip ospf <pid> area 0`.',
            'A common misconception is that `network` advertises a prefix directly. Instead, IOS-XE evaluates each interface’s IPv4 address against `<ip>` and `<wildcard>` (`0` bits must match, `1` bits are ignored); matching interfaces join Area 0, begin sending Hellos, and advertise their connected subnet mask. Per-interface `ip ospf <pid> area 0` achieves the same result without wildcard math and takes precedence if both commands overlap on the same interface.',
          ],
          comparisonTable: {
            headers: ['Method', 'Syntax', 'How IOS-XE Uses It', 'Strength / Gotcha'],
            rows: [
              ['Classic `network` statement', '`network 10.1.12.0 0.0.0.3 area 0`', 'Matches interface IPs via wildcard mask; matched interfaces join Area 0.', 'Easy wildcard errors or accidental broad match like `0.0.0.0 255.255.255.255`.'],
              ['Exact-IP `network` statement', '`network 10.1.12.1 0.0.0.0 area 0`', 'Matches one specific interface IP while still advertising its real mask.', 'Precise, but still separate from the interface stanza.'],
              ['Interface-level activation', '`ip ospf 1 area 0`', 'Directly binds the interface to PID `1`, Area `0`.', 'Zero wildcard math; overrides a conflicting `network` area if both exist.'],
            ],
          },
          keyTakeaways: [
            'OSPF process ID (`<pid>`) is locally significant; Area ID (`0`) must match across neighbors.',
            '`network <ip> <wildcard> area 0` selects which interfaces participate—it does not dictate the advertised prefix length.',
            'Per-interface `ip ospf <pid> area 0` is cleaner and overrides conflicting `network` statements.',
          ],
        },
        {
          id: 'ccna-ospfv2-single-area-s4-l2',
          heading: 'Passive Interfaces for Stub & Access Subnets',
          summary: 'Advertise user LAN subnets into OSPF without sending Hellos or accepting rogue adjacencies on access VLANs.',
          content: [
            'Every end-user VLAN SVI or stub subnet that remote sites need to reach must be enabled in OSPF so its prefix appears in Area 0 LSAs. However, sending Hello packets toward PCs, printers, and untrusted ports wastes bandwidth and exposes the router to rogue OSPF peering attacks if a device replies with matching Hellos.',
            'Configuring `passive-interface <intf>` stops the router from sending or processing OSPF Hellos on that interface while still advertising the connected subnet inside LSAs. In production designs, engineers apply `passive-interface default` globally under `router ospf <pid>` and selectively re-enable peering with `no passive-interface <uplink>` only on true router-to-router links.',
          ],
          callout: {
            type: 'best-practice',
            title: 'Use `passive-interface default` on Campus Routers',
            body: 'Allow-listing only router-facing uplinks with `no passive-interface` guarantees newly created user VLAN SVIs are advertised automatically without exposing OSPF control-plane peering on access segments.',
          },
          keyTakeaways: [
            'A passive interface still advertises its connected subnet into Area 0 LSAs.',
            'Passive interfaces neither send nor process incoming Hello packets, preventing neighbor formation.',
            '`passive-interface default` paired with `no passive-interface <intf>` is the recommended IOS-XE security pattern.',
          ],
        },
        {
          id: 'ccna-ospfv2-single-area-s4-l3',
          heading: 'Default Route Propagation with default-information originate',
          summary: 'Inject a single 0.0.0.0/0 default route from the WAN edge router and understand the always keyword risk.',
          content: [
            'Rather than redistributing the entire Internet routing table into OSPF, an enterprise edge router typically holds a single default route (`0.0.0.0/0`) toward its ISP and shares that default with internal Area 0 routers using `default-information originate` under `router ospf <pid>`. Internal routers install the learned default route as `O*E2` (OSPF External Type 2, default cost `1`, AD `110`).',
            'Without extra keywords, IOS-XE injects `0.0.0.0/0` only when a working default route already exists in the local RIB (static, DHCP, or eBGP). Appending `always` forces the router to advertise `0.0.0.0/0` unconditionally—even if its own default route disappears—which is useful in isolated lab topologies or dual-router designs only when carefully validated against black-holing.',
          ],
          comparisonTable: {
            headers: ['Command Form', 'Requires Local `0.0.0.0/0` in RIB?', 'Behavior When ISP Uplink Fails'],
            rows: [
              ['`default-information originate`', 'Yes (non-OSPF default route)', 'Withdraws `O*E2` default route so internal routers fail over to a backup edge router.'],
              ['`default-information originate always`', 'No', 'Continues advertising `O*E2` default route unconditionally, risking a traffic black hole.'],
            ],
          },
          keyTakeaways: [
            '`default-information originate` injects `0.0.0.0/0` as an `O*E2` route (default seed metric `1`) into OSPF.',
            'Without `always`, the router withdraws the OSPF default if its own RIB default disappears.',
            'Avoid `always` on single-homed production edge routers where failover depends on withdrawing the failed path.',
          ],
        },
      ],
      keyTakeaways: [
        'Use either `network <ip> <wildcard> area 0` or `ip ospf <pid> area 0` to enroll interfaces in Area 0.',
        '`passive-interface default` plus `no passive-interface` protects user VLANs while advertising their subnets.',
        '`default-information originate` propagates `O*E2` `0.0.0.0/0` dynamically based on the edge router’s RIB.',
      ],
    },
    {
      id: 'ccna-ospfv2-single-area-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Follow a repeatable IOS-XE verification workflow to decode neighbor states, diagnose stuck adjacencies, and remediate the five most common single-area OSPFv2 faults.',
      content: [
        'When OSPF routes disappear or adjacencies fail to reach `FULL`, random config edits waste valuable time. This part pairs the core `show` commands with a state-based diagnostic workflow and links five classic failure modes back to the mechanisms covered in Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-ospfv2-single-area-s5-l1',
          heading: 'Systematic Neighbor & Route Verification Workflow',
          summary: 'Use show ip ospf interface brief, show ip ospf neighbor, and show ip route ospf in order to isolate faults.',
          content: [
            'Troubleshoot single-area OSPFv2 from the interface up to the routing table. Start with `show ip ospf interface brief` to verify every intended link is actually enrolled in Area `0`, check its active state (`DR`, `BDR`, `DROTHER`, or `P2P`), and confirm calculated interface cost. Next, inspect `show ip ospf neighbor` to confirm peer Router IDs, neighbor states (`FULL` or expected `2WAY/DROTHER`), Dead timers counting down cleanly between `30`–`40` s, and peer interface IP addresses.',
            'If a neighbor looks healthy, confirm the prefix entered the LSDB and RIB using `show ip route ospf` (or `show ip ospf interface <intf>` for exact Hello/Dead timers, network type, and passive status). Remember that `O` denotes an intra-area route learned inside Area 0, while `O*E2` marks the candidate default route originated from an edge router (Part 4).',
          ],
          sequence: [
            {
              label: '1. Verify Interface Enrollment',
              detail: 'Run `show ip ospf interface brief` to confirm PID, Area `0`, interface cost, and expected neighbor count (`Nbrs F/C`).',
            },
            {
              label: '2. Inspect Neighbor Table',
              detail: 'Run `show ip ospf neighbor` to verify state (`FULL/-` on P2P, `FULL/DR` or `FULL/BDR` on broadcast, `2WAY/DROTHER` between non-DRs).',
            },
            {
              label: '3. Compare Detailed Interface Settings',
              detail: 'Run `show ip ospf interface <intf>` to confirm `Network Type`, `Hello`/`Dead` timers, `Priority`, `Passive` status, and subnet mask.',
            },
            {
              label: '4. Confirm Routing Table Installation',
              detail: 'Run `show ip route ospf` to validate `O` and `O*E2` entries, `[110/metric]`, next-hop IP, and egress interface.',
            },
          ],
          keyTakeaways: [
            '`show ip ospf interface brief` confirms right away whether an interface is missing from OSPF or in the wrong Area ID.',
            '`FULL/-` indicates a `point-to-point` adjacency with no DR/BDR elected.',
            'A Dead timer counting smoothly between `30` and `40` s (on default `10`/`40` s links) proves Hellos are arriving regularly.',
          ],
        },
        {
          id: 'ccna-ospfv2-single-area-s5-l2',
          heading: 'Diagnosing Stuck Adjacency States & Missing Routes',
          summary: 'Map each stuck OSPF neighbor state directly to its root cause and targeted IOS-XE fix.',
          content: [
            'The state reported by `show ip ospf neighbor` narrows down the fault immediately because each stage checks specific packet fields (Part 2). If no entry appears at all, the interface is missing from OSPF, passive, failing L2/multicast reachability, or dropping Hellos due to Area ID, timer, mask, or authentication mismatches. Note that ACLs blocking IP Protocol `89` or `224.0.0.5`/`224.0.0.6` also prevent discovery completely.',
            'Once a neighbor appears, the exact stuck state pinpoints the broken handshake step: `INIT` means one-way Hello traffic, `2WAY` between routers that should be `FULL` points to all-priority-`0` routers, and `EXSTART/EXCHANGE` almost always indicates an IP MTU mismatch or duplicate Router ID.',
          ],
          comparisonTable: {
            headers: ['Observed State', 'Most Likely Root Cause', 'Primary Diagnostic / Fix'],
            rows: [
              ['Blank (no neighbor)', 'Passive interface, missing `network`/`ip ospf`, Area/Hello/Dead/Mask/Auth mismatch, ACL blocking Proto `89`.', '`show ip ospf interface <intf>` — align parameters and remove passive on uplinks.'],
              ['`INIT`', 'One-way Hello reachability (inbound ACL, L2 unidirectional link, or multicast filter blocking return Hellos).', 'Verify ACLs permit `224.0.0.5` IP Proto `89` bidirectionally; check `show ip interface`.'],
              ['`2WAY/DROTHER` (unexpected)', 'Both (or all) routers on a broadcast link have `ip ospf priority 0`, so no DR/BDR can be elected.', 'Raise `ip ospf priority` above `0` on at least two routers.'],
              ['`EXSTART` / `EXCHANGE`', 'Interface IP MTU mismatch (checked in DBD) or duplicate Router ID.', 'Align `ip mtu` on both ends (`show interface`) or fix duplicate `router-id`.'],
              ['`LOADING`', 'Corrupted or oversized LSU/LSA frames failing retransmission or LSR loop.', 'Check interface errors/CRC counters and verify link MTU and unicast reachability.'],
              ['`FULL`, missing routes', 'Network-type mismatch (`broadcast` vs `point-to-point`) or prefix excluded from OSPF / shadowed by lower AD.', 'Match `ip ospf network` type on both ends and inspect `show ip route <prefix>`.'],
            ],
          },
          keyTakeaways: [
            'Hello mismatches keep the neighbor table blank; DBD MTU mismatches halt progress at `EXSTART/EXCHANGE`.',
            '`INIT` indicates one-way Hello reception rather than timer mismatch.',
            'A `FULL` neighbor with missing routes commonly signals a `broadcast` versus `point-to-point` mismatch or an AD override.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Hello/Dead Timer or Subnet Mask Mismatch Prevents Adjacency',
          triggerCondition: 'Neighboring routers on an Ethernet `broadcast` link have mismatched `ip ospf hello-interval`, `ip ospf dead-interval`, or IPv4 subnet masks (for example `/24` vs `/25`).',
          behavior: 'Incoming Hello packets fail parameter validation (see Part 2) and are silently dropped before entering `Init`. `show ip ospf neighbor` remains completely blank on both routers even though ping across the link may succeed.',
          remediation: 'Compare `show ip ospf interface <intf>` on both routers and align the subnet mask, Hello interval, and Dead interval identically.',
          relatedProtocol: 'OSPF Hello (Part 2)',
        },
        {
          title: 'Interface MTU Mismatch Traps Neighbors in EXSTART / EXCHANGE',
          triggerCondition: 'One side of an OSPF link uses IP MTU `1500` while the peer uses `1400` or `9000` (jumbo frames).',
          behavior: 'Hello packets do not carry MTU, so routers reach `2-Way` cleanly (see Part 2). Once DBD exchange begins in `ExStart`/`Exchange`, the larger-MTU DBD packet is rejected, causing the adjacency to stall and eventually reset to `DOWN`.',
          remediation: 'Align `ip mtu` (and underlying Layer 2 MTU) identically on both endpoints. Use `ip ospf mtu-ignore` only as a temporary diagnostic workaround.',
          relatedProtocol: 'OSPF DBD / ExStart (Part 2)',
        },
        {
          title: 'Duplicate Router ID Breaks SPF & Causes Missing Prefixes',
          triggerCondition: 'Two routers manually share the same `router-id` (or cloned lab configs) inside Area 0.',
          behavior: 'Direct neighbors with identical RIDs fail to form an adjacency; non-adjacent routers sharing a RID continually overwrite each other’s LSAs in the LSDB (see Part 1), flapping routes across Area 0.',
          remediation: 'Assign a globally unique `router-id` on every router under `router ospf <pid>` and execute `clear ip ospf process` on the modified device.',
          relatedProtocol: 'OSPF Router ID (Part 1)',
        },
        {
          title: 'Inconsistent Reference Bandwidth Causes Suboptimal Forwarding',
          triggerCondition: 'One router sets `auto-cost reference-bandwidth 10000` while a peer remains at the default `100` Mbps (see Part 3).',
          behavior: 'The default router assigns cost `1` to `100M`, `1G`, and `10G` interfaces equally, while the tuned router assigns `100`, `10`, and `1`. Asymmetric or suboptimal routing occurs when SPF favors slower links with artificially lower totals.',
          remediation: 'Standardize `auto-cost reference-bandwidth` (in Mbps) identically across every router in the OSPF domain, then confirm costs with `show ip ospf interface brief`.',
          relatedProtocol: 'OSPF Cost (Part 3)',
        },
        {
          title: 'Accidental Passive Interface or Missing Area ID Stops Neighbor Formation',
          triggerCondition: 'A router-to-router uplink is left inside `passive-interface default` without `no passive-interface`, or assigned to `area 1` instead of `area 0` (see Parts 2 & 4).',
          behavior: 'Passive uplinks suppress all Hellos so the subnet stays advertised locally while zero adjacency forms; Area ID mismatches silently drop incoming Hellos with no neighbor entry.',
          remediation: 'Check `show ip ospf interface <intf>` for `No Hellos (Passive interface)` or mismatched `Area`, add `no passive-interface <intf>`, and verify `area 0` on both sides.',
          relatedProtocol: 'OSPF Activation (Part 4)',
        },
      ],
      keyTakeaways: [
        'Use `show ip ospf interface brief`, `show ip ospf neighbor`, and `show ip route ospf` to separate interface faults from state-machine stalls.',
        'Blank neighbor = Hello/Area/passive/ACL fault; `EXSTART/EXCHANGE` = MTU mismatch; `INIT` = one-way Hellos.',
        'Standardize `router-id`, `ip ospf network` type, MTU, and `auto-cost reference-bandwidth` across Area 0.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-ospf-basic-config',
      title: 'Enable Single-Area OSPFv2 (Router ID, network & Interface Activation)',
      mode: 'Router Config',
      syntax: 'router ospf <pid> / router-id <rid> / network <ip> <wildcard> area 0 | ip ospf <pid> area 0',
      purpose:
        'Initialize an OSPFv2 process with a deterministic Router ID, scale reference bandwidth for Gigabit/10G links, and enroll interfaces into Area 0.',
      exampleConfig: `router ospf 1
 router-id 1.1.1.1
 auto-cost reference-bandwidth 10000
 network 10.1.10.0 0.0.0.255 area 0
!
interface GigabitEthernet0/0
 description Link to R2
 ip address 10.0.12.1 255.255.255.252
 ip ospf 1 area 0
!
interface Loopback0
 ip address 1.1.1.1 255.255.255.255
 ip ospf 1 area 0`,
      sampleOutput: `R1# show ip protocols | section ospf 1
Routing Protocol is "ospf 1"
  Router ID 1.1.1.1
  Reference bandwidth unit is 10000 mbps
  Routing for Networks:
    10.1.10.0 0.0.0.255 area 0
  Routing on Interfaces Configured Explicitly (Area 0):
    Loopback0
    GigabitEthernet0/0`,
      annotations: [
        { token: 'router ospf 1', explanation: 'Locally significant process ID (`1`–`65535`); does not have to match neighbor PIDs.' },
        { token: 'router-id 1.1.1.1', explanation: 'Explicitly sets the 32-bit OSPF Router ID so it remains stable across interface changes.' },
        { token: 'auto-cost reference-bandwidth 10000', explanation: 'Raises reference bandwidth to `10000` Mbps (10 Gbps) so 1G costs `10` and 100M costs `100`.' },
        { token: 'ip ospf 1 area 0', explanation: 'Activates OSPF directly on the interface without wildcard masks; overrides any conflicting `network` statement.' },
      ],
    },
    {
      id: 'cmd-ccna-ospf-passive-default',
      title: 'Passive Interfaces & Default Route Origination',
      mode: 'Router Config',
      syntax: 'passive-interface default / no passive-interface <intf> / default-information originate [always]',
      purpose:
        'Prevent Hello packets and rogue peering on user LAN SVIs while advertising a single `0.0.0.0/0` default route from the WAN edge router.',
      exampleConfig: `router ospf 1
 passive-interface default
 no passive-interface GigabitEthernet0/0
 no passive-interface GigabitEthernet0/1
 default-information originate`,
      sampleOutput: `R1# show ip ospf interface GigabitEthernet0/2 | include Passive|Area
  Internet Address 10.1.10.1/24, Area 0, Attached via Network Statement
  No Hellos (Passive interface)
R2# show ip route ospf | include 0.0.0.0
O*E2  0.0.0.0/0 [110/1] via 10.0.12.1, 00:08:14, GigabitEthernet0/0`,
      annotations: [
        { token: 'passive-interface default', explanation: 'Suppresses Hello sending and receiving on every OSPF-enabled interface by default while still advertising their subnets.' },
        { token: 'no passive-interface GigabitEthernet0/0', explanation: 'Selectively re-enables Hello discovery on true router-to-router uplinks.' },
        { token: 'default-information originate', explanation: 'Injects `0.0.0.0/0` as `O*E2` (`[110/1]`) only while a valid non-OSPF default route exists in R1’s RIB.' },
      ],
    },
    {
      id: 'cmd-ccna-ospf-network-priority',
      title: 'Point-to-Point Network Type & DR/BDR Priority',
      mode: 'Interface Config',
      syntax: 'ip ospf network {point-to-point | broadcast} / ip ospf priority <0-255>',
      purpose:
        'Remove DR/BDR election on two-router routed Ethernet links or deterministically control DR/BDR eligibility on shared LAN segments.',
      exampleConfig: `interface GigabitEthernet0/0
 description Routed /30 link to R2
 ip ospf network point-to-point
!
interface GigabitEthernet0/1
 description Shared Area 0 LAN
 ip ospf priority 200`,
      sampleOutput: `R1# show ip ospf interface GigabitEthernet0/0 | include Network Type|Cost
  Process ID 1, Router ID 1.1.1.1, Network Type POINT_TO_POINT, Cost: 10
R1# show ip ospf interface GigabitEthernet0/1 | include State|Priority
  Process ID 1, Router ID 1.1.1.1, Network Type BROADCAST, Cost: 10
  Transmit Delay is 1 sec, State DR, Priority 200`,
      annotations: [
        { token: 'ip ospf network point-to-point', explanation: 'Skips DR/BDR election and the 40-second Wait timer on dedicated two-router Ethernet links.' },
        { token: 'ip ospf priority 200', explanation: 'Sets election priority (`0`–`255`, default `1`); higher wins DR when election runs (non-preemptive).' },
        { token: 'Cost: 10', explanation: 'Reflects `10000 / 1000 = 10` for a 1 Gbps link with reference bandwidth set to `10000` Mbps.' },
      ],
    },
    {
      id: 'cmd-ccna-ospf-show-neighbor',
      title: 'Verify OSPF Neighbor Adjacencies',
      mode: 'Privileged EXEC',
      syntax: 'show ip ospf neighbor [detail]',
      purpose:
        'Display discovered OSPF neighbors, their Router IDs, election priority, adjacency state (`FULL`/`2WAY`), Dead timer countdown, peer IP, and local interface.',
      exampleConfig: `R1# show ip ospf neighbor`,
      sampleOutput: `Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           0   FULL/  -        00:00:34    10.0.12.2       GigabitEthernet0/0
3.3.3.3         100   FULL/BDR        00:00:37    10.1.10.3       GigabitEthernet0/1
4.4.4.4           1   FULL/DROTHER    00:00:32    10.1.10.4       GigabitEthernet0/1`,
      annotations: [
        { token: 'Neighbor ID', explanation: 'Remote peer’s 32-bit OSPF Router ID (not necessarily its link IP).' },
        { token: 'FULL/  -', explanation: 'Healthy `point-to-point` adjacency where no DR/BDR election runs.' },
        { token: 'FULL/BDR', explanation: 'Healthy adjacency with the Backup Designated Router on a `broadcast` segment.' },
        { token: 'Dead Time', explanation: 'Counts down from `40` s and resets on every Hello (typically stays between `30` and `40` s on default timers).' },
      ],
    },
    {
      id: 'cmd-ccna-ospf-show-intf-route',
      title: 'Verify OSPF Interfaces & Learned Routes',
      mode: 'Privileged EXEC',
      syntax: 'show ip ospf interface brief | show ip route ospf',
      purpose:
        'Audit which interfaces run OSPF in Area 0, check costs and neighbor counts, and confirm intra-area (`O`) and default (`O*E2`) routes in the RIB.',
      exampleConfig: `R2# show ip ospf interface brief
R2# show ip route ospf`,
      sampleOutput: `Interface    PID   Area            IP Address/Mask    Cost  State Nbrs F/C
Lo0          1     0               2.2.2.2/32         1     LOOP  0/0
Gi0/0        1     0               10.0.12.2/30       10    P2P   1/1
Gi0/1        1     0               10.1.10.2/24       10    BDR   2/2

O        10.1.10.0/24 [110/20] via 10.0.12.1, 00:14:02, GigabitEthernet0/0
O        1.1.1.1/32 [110/11] via 10.0.12.1, 00:14:02, GigabitEthernet0/0
O*E2     0.0.0.0/0 [110/1] via 10.0.12.1, 00:14:02, GigabitEthernet0/0`,
      annotations: [
        { token: 'Nbrs F/C', explanation: 'Ratio of `Full` neighbors to total discovered neighbors (e.g., `2/2` on BDR).' },
        { token: '[110/11]', explanation: 'OSPF default AD `110` and cumulative outgoing SPF cost `11` (`10` link + `1` loopback).' },
        { token: 'O*E2', explanation: 'OSPF External Type 2 candidate default route injected via `default-information originate`.' },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-routing-table-static',
      targetTitle: 'IP Routing Table & Static Routing',
      relationship: 'depends-on',
      explanation: 'OSPF competes with connected (`AD 0`), static (`AD 1`), and other routing sources inside the RIB using AD `110` and relies on Longest Prefix Match for forwarding.',
      examScenario: 'A router holds both a static default route (`0.0.0.0/0`, AD `1`) and an OSPF route (`10.20.0.0/24`, AD `110`); the OSPF route wins for `10.20.0.5` via LPM, while `default-information originate` shares the static default across Area 0.',
    },
    {
      targetTopicId: 'ccna-ipv4-subnetting-vlsm',
      targetTitle: 'IPv4 Addressing, Subnetting & VLSM',
      relationship: 'depends-on',
      explanation: 'OSPFv2 is classless and advertises exact VLSM subnet masks inside LSAs; wildcard masks in `network` statements match interface IPv4 addresses to enroll links.',
      examScenario: 'Configuring `network 10.0.12.0 0.0.0.3 area 0` matches a `/30` transit link; mistyping the subnet mask on one router breaks broadcast neighbor formation.',
    },
    {
      targetTopicId: 'ccna-vlans-trunking',
      targetTitle: 'VLANs & 802.1Q Trunking',
      relationship: 'interacts-with',
      explanation: 'Multilayer switches run OSPF on VLAN SVIs and routed ports; access VLAN SVIs must be set passive so user subnets advertise without forming Hellos toward endpoints.',
      examScenario: 'A newly added VLAN 30 SVI is enrolled via a broad `network 10.0.0.0 0.255.255.255 area 0` statement; forgetting `passive-interface Vlan30` sends Hellos out every trunk carrying VLAN 30.',
    },
    {
      targetTopicId: 'ccna-fhrp-redundancy',
      targetTitle: 'First Hop Redundancy Protocols (HSRP, VRRP & GLBP)',
      relationship: 'interacts-with',
      explanation: 'Distribution switches run HSRP/VRRP southbound toward end hosts while peering via OSPF northbound toward the core; OSPF convergence and HSRP uplink tracking complement each other.',
      examScenario: 'If R1’s Area 0 OSPF uplink drops, tracking reduces R1’s HSRP priority so R2 becomes the active default gateway and routes host traffic over its healthy OSPF adjacency.',
    },
  ],
  labGuide: {
    title: 'Single-Area OSPFv2 Build: Area 0, P2P, DR/BDR & Default Route',
    estimatedMinutes: 35,
    difficulty: 'Intermediate',
    topologyPresetId: 'ccna-ospfv2-area0-lab',
    objectives: [
      'Configure single-area OSPFv2 (`Area 0`) with explicit Router IDs and consistent `auto-cost reference-bandwidth 10000`.',
      'Eliminate DR/BDR overhead on a routed Ethernet `/30` using `ip ospf network point-to-point` and tune DR priority on a shared LAN.',
      'Protect a stub LAN SVI with `passive-interface` and originate a default route from R1.',
    ],
    devices: [
      {
        name: 'R1',
        role: 'WAN Edge & Shared LAN DR',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.0.12.1/30 to R2)', 'Gi2 (10.1.10.1/24 LAN)', 'Lo0 (1.1.1.1/32)'],
      },
      {
        name: 'R2',
        role: 'Area 0 Transit Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.0.12.2/30 to R1)', 'Gi2 (10.1.10.2/24 LAN)', 'Lo0 (2.2.2.2/32)'],
      },
      {
        name: 'R3',
        role: 'Shared LAN DROther & Stub Host Segment',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.1.10.3/24 LAN)', 'Gi2 (192.168.30.1/24 Stub)', 'Lo0 (3.3.3.3/32)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Initialize OSPF Process & Reference Bandwidth',
        instruction: 'Enable `router ospf 1` on R1, R2, and R3 with explicit `router-id` values (`1.1.1.1`, `2.2.2.2`, `3.3.3.3`) and `auto-cost reference-bandwidth 10000`. Enroll all loopbacks and inter-router links into Area 0.',
        cliHint: 'router ospf 1 -> router-id 1.1.1.1 / auto-cost reference-bandwidth 10000',
        verificationCommand: 'show ip ospf interface brief',
        expectedResult: 'All configured interfaces appear under PID `1`, Area `0`, with Gigabit costs calculated as `10` and loopbacks as `1`.',
      },
      {
        stepNumber: 2,
        title: 'Configure Point-to-Point Link & Deterministic DR/BDR',
        instruction: 'Set `ip ospf network point-to-point` on both sides of the R1–R2 `/30` link (`Gi1`). On the shared `10.1.10.0/24` LAN, set `ip ospf priority 200` on R1, `100` on R2, and `0` on R3, then restart OSPF processes to trigger a clean election.',
        cliHint: 'ip ospf network point-to-point / ip ospf priority 200 / clear ip ospf process',
        verificationCommand: 'show ip ospf neighbor',
        expectedResult: 'R1–R2 `/30` displays `FULL/-`; on the shared LAN R1 is `DR`, R2 is `BDR`, and R3 is `DROTHER` (`FULL` with R1 and R2).',
      },
      {
        stepNumber: 3,
        title: 'Apply Passive Interface on Stub Subnet',
        instruction: 'Set R3 `Gi2` (`192.168.30.0/24`) as passive under `router ospf 1` so the subnet advertises without transmitting Hello packets.',
        cliHint: 'router ospf 1 -> passive-interface GigabitEthernet2',
        verificationCommand: 'show ip ospf interface GigabitEthernet2',
        expectedResult: 'Output reports `No Hellos (Passive interface)`, while R1 and R2 still learn `O 192.168.30.0/24`.',
      },
      {
        stepNumber: 4,
        title: 'Originate an OSPF Default Route from R1',
        instruction: 'Add a static default route to a loopback/null next hop (`ip route 0.0.0.0 0.0.0.0 Null0`) on R1 and enter `default-information originate` under `router ospf 1`.',
        cliHint: 'router ospf 1 -> default-information originate',
        verificationCommand: 'show ip route ospf',
        expectedResult: 'R2 and R3 install `O*E2 0.0.0.0/0 [110/1]` pointing toward R1.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom: 'R1 and R2 show `EXSTART/EXCHANGE` endlessly on `Gi1` and never install each other’s loopback routes.',
        rootCause: 'R1 `Gi1` has `ip mtu 1400` while R2 `Gi1` uses default `1500`; DBD packets fail MTU validation.',
        fix: 'Restore matching `ip mtu 1500` on R1 `Gi1` and verify `show ip ospf neighbor` advances to `FULL/-`.',
      },
      {
        symptom: 'After raising R1 priority to `255` on the shared LAN, R2 remains DR and R1 shows `DROTHER`.',
        rootCause: 'OSPF DR/BDR election is non-preemptive; R2 was already elected before R1’s priority changed.',
        fix: 'Run `clear ip ospf process` on R2 (and BDR if needed) during a maintenance window so R1 wins the new election.',
      },
      {
        symptom: 'R3 advertises `192.168.30.0/24` locally, yet R2 cannot reach `192.168.30.0/24` and `show ip ospf neighbor` on R1–R3 is blank.',
        rootCause: 'R3 configured `passive-interface default` and forgot `no passive-interface GigabitEthernet1` on the shared LAN.',
        fix: 'Enter `no passive-interface GigabitEthernet1` under `router ospf 1` on R3 and confirm `FULL` adjacencies form.',
      },
    ],
  },
};
