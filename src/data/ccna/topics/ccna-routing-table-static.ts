import type { Topic } from '@/types/curriculum';

export const ccnaRoutingTableStaticTopic: Topic = {
  id: 'ccna-routing-table-static',
  certId: 'ccna-200-301',
  domainId: 'ccna-d3',
  blueprintCode: '3.1',
  title: 'Routing Table Lookup, Forwarding Decisions & IPv4/IPv6 Static Routing',
  subtitle: 'RIB Codes, Longest Prefix Match, Administrative Distance, ECMP, Recursive Lookup, Hop-by-Hop L2 Rewrite & IPv4/IPv6 Static Routes',
  summary:
    'Master how Cisco IOS-XE routers interpret IPv4 and IPv6 routing tables (`C`, `L`, `S`, `O`, `D`, `B`, `*`), select forwarding paths using Longest Prefix Match, Administrative Distance, metric tie-breaking, ECMP, and recursive resolution, rewrite Layer 2 headers hop-by-hop while preserving Layer 3 addresses, and configure network, host (`/32`/`/128`), default (`0.0.0.0/0`/`::/0`), floating, and fully specified static routes.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 50,
  protocolTags: ['Routing', 'IPv6', 'Subnetting', 'Troubleshooting'],
  rfcReferences: ['RFC 1812', 'RFC 791', 'RFC 8200', 'RFC 4632'],
  officialDocs: [
    {
      title: 'IP Routing: Protocol-Independent Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/iproute_pi/configuration/xe-17/iri-xe-17-book.html',
      note: 'Covers static routes, floating static AD overrides, CEF forwarding, and RIB verification.',
    },
    {
      title: 'Administrative Distance in Cisco IOS Routing',
      source: 'Cisco TechNote',
      url: 'https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/15986-admin-distance.html',
      note: 'Documents default AD values (0–255) across connected, static, and dynamic routing sources.',
    },
    {
      title: 'RFC 791 — Internet Protocol (IPv4 Header Format)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc791',
      note: 'Defines the 20-byte IPv4 header including TTL decrement and header checksum recomputation.',
    },
    {
      title: 'RFC 8200 — Internet Protocol, Version 6 (IPv6) Specification',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc8200',
      note: 'Defines the 40-byte fixed IPv6 header with Hop Limit and no header checksum.',
    },
    {
      title: 'Cisco CCNA (200-301 v1.1) Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Domain 3.1–3.3 cover routing table interpretation, forwarding decisions, and IPv4/IPv6 static routing.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Enterprise Branch / Edge Router (ISR 4000 / Catalyst 8000)',
      roleInDomain: 'Forwards traffic between LAN subnets and WAN uplinks using static defaults, host routes, or dynamic IGPs.',
      protocolExchange: 'Maintains separate IPv4 and IPv6 RIBs, compiles CEF FIB entries, and resolves next-hop MACs via ARP or IPv6 Neighbor Discovery.',
      failureImpact: 'Missing return routes, omitted `ipv6 unicast-routing`, or Ethernet exit-interface statics without Proxy ARP blackhole traffic silently.',
    },
    {
      equipmentType: 'Layer 3 Core / Distribution Switch (Catalyst 9300 / 9500)',
      roleInDomain: 'Installs connected SVIs (`C`, `L`) at AD `0` and forwards inter-VLAN traffic in hardware TCAM via CEF.',
      protocolExchange: 'Rewrites Ethernet II source/destination MACs and decrements IPv4 TTL or IPv6 Hop Limit at wire speed for every routed frame.',
      failureImpact: 'A downed SVI withdraws its AD `0` route immediately, falling back to a less-specific summary or floating static if present.',
    },
    {
      equipmentType: 'ISP / Upstream Gateway Router',
      roleInDomain: 'Terminates default static routes (`0.0.0.0/0` and `::/0`) and enforces Proxy ARP policies on multi-access handoffs.',
      protocolExchange: 'Answers ARP for its directly attached WAN interface IP, returning frames addressed to the customer router’s egress MAC.',
      failureImpact: 'With `no ip proxy-arp` on the ISP handoff, customer exit-interface-only static routes fail to resolve destination MACs.',
    },
  ],
  prerequisites: ['ccna-ipv4-subnetting-vlsm', 'ccna-ipv6-addressing'],
  relatedTopicIds: [
    'ccna-ospfv2-single-area',
    'ccna-fhrp-redundancy',
    'ccna-nat-pat',
    'ccna-ipv4-acls',
  ],
  sections: [
    {
      id: 'ccna-routing-table-static-s1',
      heading: 'Routing Table Anatomy & Route Codes',
      summary:
        'Read every component of an IOS-XE IPv4 and IPv6 routing table entry and identify RIB origin codes including C, L, S, O, D, B, and *.',
      content: [
        'Before configuring static or dynamic routing, you must read a router’s Routing Information Base (RIB) accurately and quickly. This part breaks down the anatomy of `show ip route` and `show ipv6 route` entries—prefix, mask, AD, metric, next hop, uptime, egress interface, and gateway of last resort—and maps each route-origin code to its protocol.',
      ],
      lessons: [
        {
          id: 'ccna-routing-table-static-s1-l1',
          heading: 'Anatomy of an IPv4 & IPv6 Routing Table Entry',
          summary: 'Parse Gateway of last resort, prefix/mask, [AD/metric], next-hop IP, uptime, and outgoing interface fields.',
          content: [
            'Running `show ip route` displays the active IPv4 RIB—the winning paths selected by the control plane to forward packets. At the top sits the Gateway of last resort, which lists the default route (`0.0.0.0/0`) next hop if one exists, or states `Gateway of last resort is not set`. Underneath, IOS-XE prints parent lines showing classful network summaries (`10.0.0.0/8 is variably subnetted, 5 subnets, 3 masks`) followed by indented child entries with exact CIDR prefix lengths.',
            'Each child entry packs five key facts into one line, for example `O 10.2.20.0/24 [110/2] via 10.0.12.2, 01:14:22, GigabitEthernet0/0`. Here `O` is the route code, `10.2.20.0/24` is the destination prefix and subnet mask, `[110/2]` shows Administrative Distance (`110`) followed by metric (`2`), `10.0.12.2` is the next-hop IPv4 address, `01:14:22` is uptime since installation, and `GigabitEthernet0/0` is the outgoing interface.',
          ],
          comparisonTable: {
            headers: ['Field Example', 'Meaning in RIB', 'Operational Note'],
            rows: [
              ['`Gateway of last resort`', 'Active `0.0.0.0/0` default route summary', 'Prints `not set` if no default route is installed'],
              ['`O` / `S*`', 'Route origin code and candidate-default flag', 'Identifies source protocol; `*` marks default candidate'],
              ['`10.2.20.0/24`', 'Destination network prefix and mask length', 'Evaluated by Longest Prefix Match during forwarding'],
              ['`[110/2]`', 'Administrative Distance / Protocol Metric', 'Connected (`C`/`L`) and directly connected statics omit brackets'],
              ['`via 10.0.12.2`', 'Next-hop IP address', 'For `C`/`L` routes, prints `is directly connected` instead'],
              ['`01:14:22`', 'Age / uptime in RIB', 'Only shown for dynamic routes (resets on route flap)'],
              ['`GigabitEthernet0/0`', 'Outgoing (egress) interface', 'Logical or physical interface transmitting the rewritten frame'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'IPv4 and IPv6 Maintain Completely Separate RIBs',
            body: 'Troubleshooting dual-stack hosts requires inspecting both `show ip route` and `show ipv6 route`. A valid IPv4 static default route (`0.0.0.0/0`) never forwards IPv6 packets, and `show ipv6 route` omits the `Gateway of last resort` header line.',
          },
          keyTakeaways: [
            'Inside `[AD/metric]`, the first number is Administrative Distance (source trust) and the second is the protocol’s internal metric.',
            '`show ip route` groups subnets under variably subnetted parent entries; always read the exact child `/mask`.',
            'Directly connected routes (`C`, `L`) and exit-interface statics omit `[AD/metric]` and next-hop IP fields in brief output.',
          ],
        },
        {
          id: 'ccna-routing-table-static-s1-l2',
          heading: 'RIB Route Origin Codes (C, L, S, O, D, B, *)',
          summary: 'Identify every common IPv4 and IPv6 route code, including local /32 and /128 host entries.',
          content: [
            'IOS-XE prints a Codes legend at the top of `show ip route` and `show ipv6 route` so engineers can identify how every prefix entered the RIB. Whenever you assign an IP address and run `no shutdown` on a routed interface, IOS-XE automatically installs two AD `0` routes: a Connected (`C`) route for the subnet itself (e.g., `10.1.10.0/24`) and a Local (`L`) host route for the router’s exact interface IP (`10.1.10.1/32` for IPv4, `/128` for IPv6).',
            'Why install a `/32` or `/128` `L` route? Local host routes make traffic destined to the router itself (such as SSH, ping, or OSPF hellos) hit the router’s control plane immediately via Longest Prefix Match (`32` bits beat `24` bits) without forwarding it back onto the LAN. Dynamic protocols populate `O` (OSPF), `D` (EIGRP), `R` (RIP), `i` (IS-IS), and `B` (BGP), while `*` flags a candidate default route.',
          ],
          comparisonTable: {
            headers: ['Code', 'Route Origin / Meaning', 'Typical Default AD', 'IPv4 & IPv6 Notes'],
            rows: [
              ['`C`', 'Connected subnet', '`0`', 'Added automatically when an interface is `up/up`'],
              ['`L`', 'Local interface host route', '`0`', '`/32` in IPv4 (IOS 15+/IOS-XE), `/128` in IPv6'],
              ['`S`', 'Static route', '`1` (unless floating)', 'Configured manually with `ip route` / `ipv6 route`'],
              ['`S*`', 'Static candidate default', '`1` (unless floating)', 'Matches `0.0.0.0/0` (IPv4); IPv6 shows `S   ::/0` without `*`'],
              ['`O`', 'OSPF (intra-area)', '`110`', 'Also `O IA`, `O E1`/`E2`, `O N1`/`N2` in IPv4; `OI`/`OE1`/`OE2` in IPv6'],
              ['`D`', 'EIGRP (internal)', '`90`', 'External redistributed EIGRP displays as `D EX` (AD `170`)'],
              ['`B`', 'BGP (eBGP or iBGP)', '`20` (eBGP) / `200` (iBGP)', 'Used heavily across WAN/ISP and internet edge links'],
              ['`R` / `i`', 'RIP / IS-IS', '`120` / `115`', 'Appears in legacy (`R`) or service-provider/campus (`i`) networks'],
            ],
          },
          keyTakeaways: [
            'Every `up/up` IP interface installs both a `C` subnet route and an `L` host route (`/32` IPv4, `/128` IPv6) at AD `0`.',
            'Master the core CCNA codes: `C`, `L`, `S`, `S*`, `O`, `D` (`D EX`), `B`, `R`, and `i`.',
            'IPv6 omits the `*` candidate-default marker and labels OSPF inter-area/external routes slightly differently (`OI`, `OE2`).',
          ],
        },
      ],
      equipmentDiagram: {
        id: 'ccna-routing-hop-diagram',
        title: 'Hop-by-Hop Packet Forwarding: L2 Rewrite vs. L3 Preserved',
        caption: 'Routers R1 and R2 strip and rebuild the Ethernet II header on each link using ARP/CEF adjacencies while keeping Source/Destination IPv4 addresses unchanged and decrementing TTL by 1 per hop.',
        nodes: [
          { id: 'hosta', label: 'Host A', role: '10.1.10.25 (MAC A)', x: 75, y: 130, tone: 'emerald' },
          { id: 'r1', label: 'Router R1', role: 'TTL 64 -> 63 / L2 Rewrite', x: 250, y: 130, tone: 'blue' },
          { id: 'r2', label: 'Router R2', role: 'TTL 63 -> 62 / L2 Rewrite', x: 425, y: 130, tone: 'violet' },
          { id: 'hostb', label: 'Host B', role: '10.2.20.50 (MAC B)', x: 600, y: 130, tone: 'amber' },
        ],
        links: [
          { fromId: 'hosta', toId: 'r1', label: 'Dst MAC R1 / TTL 64', protocol: 'Src 10.1.10.25' },
          { fromId: 'r1', toId: 'r2', label: 'Dst MAC R2 / TTL 63', protocol: 'Dst 10.2.20.50' },
          { fromId: 'r2', toId: 'hostb', label: 'Dst MAC B / TTL 62', protocol: 'Dst 10.2.20.50' },
        ],
      },
      keyTakeaways: [
        '`show ip route` entries display origin code, prefix/mask, `[AD/metric]`, next hop, uptime, and outgoing interface.',
        '`C` (subnet) and `L` (`/32` or `/128` interface IP) install automatically at AD `0` on every `up/up` routed interface.',
        'IPv4 and IPv6 maintain separate routing tables; always verify both in dual-stack networks.',
      ],
    },
    {
      id: 'ccna-routing-table-static-s2',
      heading: 'Default Forwarding Decisions & Hop-by-Hop Rewrite',
      summary:
        'Apply Longest Prefix Match, Administrative Distance, metric tie-breaking, ECMP, recursive resolution, and hop-by-hop L2 encapsulation rewrite.',
      content: [
        'Exam objective 3.2 focuses on the exact order of decisions a Cisco router makes when installing routes and forwarding transit packets. This part separates data-plane Longest Prefix Match from control-plane Administrative Distance and metric/ECMP selection, then traces recursive lookups and the Ethernet II/IPv4/IPv6 headers modified at each hop.',
      ],
      lessons: [
        {
          id: 'ccna-routing-table-static-s2-l1',
          heading: 'Longest Prefix Match (LPM) & Prefix Selection',
          summary: 'Verify why the most specific matching subnet mask always wins packet forwarding regardless of AD or protocol.',
          content: [
            'When a packet arrives for forwarding, a router never checks Administrative Distance or metric first. It compares the packet’s destination IP address against every installed route in the Forwarding Information Base (FIB, populated by CEF from the RIB) and selects the route with the most matching leading bits—the longest subnet mask. This rule is called Longest Prefix Match (LPM) (`RFC 1812` and `RFC 4632`).',
            'Consider a router holding four routes covering `10.10.12.70`: `0.0.0.0/0` (Static, AD `1`), `10.10.0.0/16` (EIGRP, AD `90`), `10.10.12.0/24` (OSPF, AD `110`), and `10.10.12.64/26` (iBGP, AD `200`). All four coexist in the RIB because their mask lengths differ. When forwarding to `10.10.12.70`, the router picks `10.10.12.64/26` because `26` matching bits beat `24`, `16`, and `0`—even though iBGP carries AD `200`.',
          ],
          comparisonTable: {
            headers: ['Installed RIB Route', 'Source & AD', 'Matches `10.10.12.70`?', 'Matching Bits / Outcome'],
            rows: [
              ['`0.0.0.0/0`', 'Static (`AD 1`)', 'Yes', '`0` bits — loses to longer masks'],
              ['`10.10.0.0/16`', 'EIGRP (`AD 90`)', 'Yes', '`16` bits — loses to `/24` and `/26`'],
              ['`10.10.12.0/24`', 'OSPF (`AD 110`)', 'Yes', '`24` bits — loses to `/26`'],
              ['`10.10.12.64/26`', 'iBGP (`AD 200`)', 'Yes', '`26` bits — Winner (LPM)'],
              ['`10.10.12.128/26`', 'Connected (`AD 0`)', 'No', 'Does not cover `.70` (`128`–`191`)'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Never Compare AD Across Different Prefix Lengths',
            body: 'Administrative Distance is only evaluated when two routing sources advertise the exact same prefix and mask length. A `/26` route with AD `200` always beats a `/24` route with AD `1` for addresses inside that `/26`.',
          },
          keyTakeaways: [
            'LPM inspects destination IP bits and chooses the installed route with the longest matching prefix mask.',
            'Routes with different mask lengths never compete against each other in the RIB; all of them stay installed simultaneously.',
            'Even a default static route (`AD 1`) acts as a last resort because `/0` matches zero fixed bits.',
          ],
        },
        {
          id: 'ccna-routing-table-static-s2-l2',
          heading: 'Administrative Distance, Protocol Metric & ECMP',
          summary: 'Apply the Cisco default AD table, understand single-protocol metrics, and recognize Equal-Cost Multipath load sharing.',
          content: [
            'When two routing sources advertise the exact same prefix and mask length (for example, `172.16.50.0/24` learned from both OSPF and EIGRP), the router consults Administrative Distance (AD)—a locally significant trust score from `0` (most trusted) to `255` (completely untrusted, never installed). Because EIGRP internal (`90`) is lower than OSPF (`110`), the RIB installs only the EIGRP route.',
            'Protocol metrics (OSPF cost, EIGRP composite metric, RIP hop count) are never compared across different protocols because their formulas are incompatible. Metrics break ties solely among equal-AD routes learned from the same routing protocol. If two equal-AD paths within the same protocol also tie on lowest metric, IOS-XE installs both as Equal-Cost Multipath (ECMP) entries up to `maximum-paths` (default `4` for OSPF/EIGRP, `1` for BGP).',
          ],
          comparisonTable: {
            headers: ['Route Source', 'Default AD', 'Metric Type'],
            rows: [
              ['Connected interface (`C`, `L`)', '`0`', 'N/A (highest trust)'],
              ['Static route (`S`)', '`1`', 'N/A (modifiable `1`–`254` for floating)'],
              ['EIGRP summary route (to `Null0`)', '`5`', 'Internal loop-prevention discard'],
              ['External BGP (`eBGP`)', '`20`', 'BGP path attributes'],
              ['Internal EIGRP (`D`)', '`90`', 'Composite (bandwidth + delay default)'],
              ['OSPF (`O`, `O IA`, `O E1`/`E2`)', '`110`', 'Cumulative interface cost'],
              ['IS-IS (`i`)', '`115`', 'Metric cost'],
              ['RIP (`R`)', '`120`', 'Hop count (max `15`)'],
              ['External EIGRP (`D EX`)', '`170`', 'External seed metric'],
              ['Internal BGP (`iBGP`)', '`200`', 'BGP path attributes'],
              ['Unknown / Untrusted', '`255`', 'Rejected from RIB installation'],
            ],
          },
          keyTakeaways: [
            'Lower AD (`0`–`255`) wins RIB installation only for identical prefix/mask ties; AD `255` prevents installation.',
            'Metrics are meaningful only inside a single routing protocol after AD has already chosen that protocol.',
            'ECMP installs multiple next hops when both AD and metric tie (default `maximum-paths`: `4` OSPF/EIGRP, `1` BGP).',
          ],
        },
        {
          id: 'ccna-routing-table-static-s2-l3',
          heading: 'Recursive Lookup & Hop-by-Hop L2 Rewrite',
          summary: 'Follow recursive next-hop resolution and inspect exact Ethernet II, IPv4, and IPv6 header fields modified at every router hop.',
          content: [
            'If a route lists a next-hop IP address that is not directly attached to a local subnet, the router performs a recursive lookup—repeating LPM against the RIB until it resolves that indirect IP down to a connected egress interface (Cisco Express Forwarding pre-resolves this into the FIB and Adjacency table for single-lookup hardware switching).',
            'Once the outgoing interface and next-hop IP are known, the router resolves the next hop’s MAC address (via ARP in IPv4 or Neighbor Discovery in IPv6), strips the incoming Layer 2 header, decrements IPv4 `TTL` by `1` (recomputing the IPv4 `Header Checksum`), or decrements IPv6 `Hop Limit` by `1` (with no checksum to recalculate), builds a new Ethernet II header using its own egress MAC as Source and the next hop’s MAC as Destination, and recalculates the Ethernet FCS trailer. Source and Destination IP addresses remain intact end to end (unless NAT runs).',
          ],
          sequence: [
            {
              label: '1. Receive Frame & Validate FCS',
              detail: 'The ingress interface verifies the Ethernet II FCS and checks that the Destination MAC matches the router interface MAC (or multicast), then decapsulates the L3 IP packet.',
            },
            {
              label: '2. FIB Longest Prefix Match & Recursion',
              detail: 'CEF matches the Destination IP address via LPM and resolves any indirect next-hop IP recursively down to an egress interface and next-hop IP.',
            },
            {
              label: '3. Decrement TTL / Hop Limit',
              detail: 'For IPv4, decrement `TTL` by `1` and recompute the 16-bit `Header Checksum`. For IPv6, decrement `Hop Limit` by `1` (no L3 checksum). Drop and send ICMP Time Exceeded if zero.',
            },
            {
              label: '4. Rewrite L2 Header & Recompute FCS',
              detail: 'Encapsulate the packet in a new Ethernet II frame (`Src MAC` = egress router port, `Dst MAC` = next-hop router or final host MAC from ARP/ND), append a new 4-byte FCS, and transmit.',
            },
          ],
          headerDiagrams: [
            {
              id: 'ccna-l2-rewrite-l3-header',
              title: 'L2 Rewrite / L3 Preserved Hop-by-Hop Frame (Ethernet II + IPv4)',
              subtitle: 'Ethernet II MACs and FCS rewrite at every router hop; IPv4 stays intact except TTL (-1) and Header Checksum (recomputed)',
              encapsulationStack: [
                'Ethernet II Header (14 B — rewritten at every L3 hop)',
                'IPv4 Header (20 B, RFC 791 — TTL & Checksum updated)',
                'Transport Payload + Ethernet FCS Trailer (4 B — recomputed)',
              ],
              totalOverheadBytes: '34 bytes header (14 B Ethernet II + 20 B IPv4) + 4 B FCS trailer',
              fields: [
                {
                  name: 'Destination MAC',
                  bits: '48 bits',
                  offset: 'Eth Bytes 0–5',
                  valueExample: '00:50:56:AA:22:02 (rewritten)',
                  description: 'Rewritten at every L3 hop to the next-hop router’s ingress MAC (or final destination host’s MAC on the last hop), resolved via ARP/ND.',
                  colorTone: 'rose',
                },
                {
                  name: 'Source MAC',
                  bits: '48 bits',
                  offset: 'Eth Bytes 6–11',
                  valueExample: '00:50:56:AA:11:02 (rewritten)',
                  description: 'Rewritten at every L3 hop to the transmitting router’s egress interface MAC address.',
                  colorTone: 'rose',
                },
                {
                  name: 'EtherType',
                  bits: '16 bits',
                  offset: 'Eth Bytes 12–13',
                  valueExample: '0x0800 (IPv4)',
                  description: 'Identifies the encapsulated Layer 3 protocol (`0x0800` = IPv4, `0x86DD` = IPv6). Preserved when forwarding over Ethernet.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Version',
                  bits: '4 bits',
                  offset: 'IP Byte 0, bits 0–3',
                  valueExample: '4 (preserved)',
                  description: 'IP version number (`4` for IPv4); preserved unchanged end to end.',
                  colorTone: 'zinc',
                },
                {
                  name: 'IHL',
                  bits: '4 bits',
                  offset: 'IP Byte 0, bits 4–7',
                  valueExample: '5 (20 B, preserved)',
                  description: 'Internet Header Length in 32-bit words (`5`–`15`); preserved unchanged end to end.',
                  colorTone: 'zinc',
                },
                {
                  name: 'DSCP / ECN',
                  bits: '8 bits',
                  offset: 'IP Byte 1',
                  valueExample: '0x00 (preserved unless QoS)',
                  description: 'DiffServ QoS marking and Explicit Congestion Notification; preserved unless re-marked by QoS policy.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Total Length',
                  bits: '16 bits',
                  offset: 'IP Bytes 2–3',
                  valueExample: '84 (preserved)',
                  description: 'Total IPv4 datagram length in bytes (header plus payload); unchanged across hops without fragmentation.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Identification',
                  bits: '16 bits',
                  offset: 'IP Bytes 4–5',
                  valueExample: '0x1C42 (preserved)',
                  description: 'Datagram ID used if the packet must be fragmented; preserved end to end.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Flags',
                  bits: '3 bits',
                  offset: 'IP Byte 6, bits 0–2',
                  valueExample: '010 (DF=1, preserved)',
                  description: 'Bit 0 reserved (`0`), bit 1 Don’t Fragment (`DF`), bit 2 More Fragments (`MF`).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Fragment Offset',
                  bits: '13 bits',
                  offset: 'IP Bytes 6–7 (low 13 bits)',
                  valueExample: '0 (preserved)',
                  description: 'Fragment offset in 8-octet units relative to original payload.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Time to Live (TTL)',
                  bits: '8 bits',
                  offset: 'IP Byte 8',
                  valueExample: '64 -> 63 (decremented)',
                  description: 'Decremented by `1` at every L3 router hop to prevent infinite loops. If it reaches `0`, the router discards the packet and sends ICMP Time Exceeded.',
                  colorTone: 'amber',
                },
                {
                  name: 'Protocol',
                  bits: '8 bits',
                  offset: 'IP Byte 9',
                  valueExample: '6 (TCP) / 17 (UDP) / 1 (ICMP)',
                  description: 'Upper-layer transport identifier; preserved end to end.',
                  colorTone: 'violet',
                },
                {
                  name: 'Header Checksum',
                  bits: '16 bits',
                  offset: 'IP Bytes 10–11',
                  valueExample: '0xA24F -> 0xA34F (recomputed)',
                  description: 'One’s-complement checksum covering only the IPv4 header. Must be recomputed at every hop because `TTL` changed.',
                  colorTone: 'amber',
                },
                {
                  name: 'Source IPv4 Address',
                  bits: '32 bits',
                  offset: 'IP Bytes 12–15',
                  valueExample: '10.1.10.25 (preserved)',
                  description: 'Original sender IPv4 address; preserved hop-by-hop end to end (unless modified by NAT).',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination IPv4 Address',
                  bits: '32 bits',
                  offset: 'IP Bytes 16–19',
                  valueExample: '10.2.20.50 (preserved)',
                  description: 'Final destination IPv4 address matched by LPM at every router hop; preserved end to end (unless modified by NAT).',
                  colorTone: 'blue',
                },
                {
                  name: 'Ethernet FCS (Trailer)',
                  bits: '32 bits',
                  offset: 'Frame Trailer (last 4 B)',
                  valueExample: 'CRC-32 (recomputed)',
                  description: 'Cyclic redundancy check appended at the end of the Ethernet frame; recomputed after MAC rewrite and IPv4 TTL/checksum edits.',
                  colorTone: 'rose',
                },
              ],
            },
            {
              id: 'ccna-ipv6-hoplimit-header',
              title: 'IPv6 Fixed Header (40 Bytes, RFC 8200)',
              subtitle: 'No header checksum exists in IPv6; routers decrement Hop Limit by 1 and rewrite Ethernet II MACs without recalculating an L3 checksum',
              encapsulationStack: [
                'Ethernet II Header (EtherType 0x86DD — rewritten per hop)',
                'IPv6 Header (40 B, RFC 8200 — Hop Limit decremented)',
              ],
              totalOverheadBytes: '40 bytes fixed IPv6 header',
              fields: [
                {
                  name: 'Version',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 0–3',
                  valueExample: '6',
                  description: 'IP version number (`6` for IPv6).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Traffic Class',
                  bits: '8 bits',
                  offset: 'Bytes 0–1 (bits 4–11)',
                  valueExample: '0x00',
                  description: '6-bit DSCP plus 2-bit ECN for QoS classification.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Flow Label',
                  bits: '20 bits',
                  offset: 'Bytes 1–3 (low 20 bits)',
                  valueExample: '0x00000',
                  description: 'Identifies packets belonging to the same flow for ECMP hashing or special handling.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Payload Length',
                  bits: '16 bits',
                  offset: 'Bytes 4–5',
                  valueExample: '64',
                  description: 'Length in octets of extension headers and upper-layer payload following the fixed 40-byte header.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Next Header',
                  bits: '8 bits',
                  offset: 'Byte 6',
                  valueExample: '6 (TCP) / 58 (ICMPv6)',
                  description: 'Type of the immediately following extension header or transport protocol.',
                  colorTone: 'violet',
                },
                {
                  name: 'Hop Limit',
                  bits: '8 bits',
                  offset: 'Byte 7',
                  valueExample: '64 -> 63 (decremented)',
                  description: 'Replaces IPv4 TTL; decremented by `1` per L3 hop with no IPv6 header checksum recomputation required.',
                  colorTone: 'amber',
                },
                {
                  name: 'Source IPv6 Address',
                  bits: '128 bits',
                  offset: 'Bytes 8–23',
                  valueExample: '2001:db8:10::25',
                  description: '128-bit sender IPv6 address; preserved end to end.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination IPv6 Address',
                  bits: '128 bits',
                  offset: 'Bytes 24–39',
                  valueExample: '2001:db8:20::50',
                  description: '128-bit target IPv6 address evaluated via LPM at every hop; preserved end to end.',
                  colorTone: 'blue',
                },
              ],
            },
          ],
          keyTakeaways: [
            'Recursive lookup resolves indirect next-hop IPs down to a directly connected egress interface before packet transmission.',
            'At every L3 hop, Ethernet II MACs and FCS rewrite while Source/Destination IPs stay preserved.',
            'IPv4 decrements `TTL` and recomputes its 16-bit `Header Checksum`; IPv6 decrements `Hop Limit` with zero L3 checksum.',
          ],
        },
      ],
      keyTakeaways: [
        'Longest Prefix Match governs forwarding independent of AD; AD (`0`–`255`) breaks ties only for identical prefix/mask lengths.',
        'Metrics apply only inside a single winning protocol; ties on AD and metric trigger ECMP (`maximum-paths`).',
        'Routers preserve L3 IP addresses while rewriting L2 MACs, FCS, and decrementing IPv4 `TTL` (+ checksum) or IPv6 `Hop Limit`.',
      ],
    },
    {
      id: 'ccna-routing-table-static-s3',
      heading: 'IPv4 Static Route Types & Next-Hop Options',
      summary:
        'Configure IPv4 network, host (/32), default (0.0.0.0/0), and floating static routes and choose between next-hop, exit-interface, and fully specified syntax.',
      content: [
        'Static routes give administrators deterministic, zero-overhead control over forwarding on stub links, WAN edges, and backup paths. This part covers IPv4 static route types (network, `/32` host, `0.0.0.0/0` default, and floating statics) and explains the critical difference between exit-interface, next-hop IP, and fully specified static syntax on Ethernet.',
      ],
      lessons: [
        {
          id: 'ccna-routing-table-static-s3-l1',
          heading: 'Network, Host (/32) & Default (0.0.0.0/0) Static Routes',
          summary: 'Write exact IOS-XE ip route syntax for branch subnets, single-host overrides, and gateways of last resort.',
          content: [
            'Every IPv4 static route uses `ip route <prefix> <mask> {<next-hop-ip> | <exit-interface>} [ad]`. A network route directs traffic to a remote subnet (e.g., `ip route 10.2.20.0 255.255.255.0 10.0.12.2`). A host route specifies a `/32` mask (`255.255.255.255`), matching one exact IP address—useful for steering traffic toward a single monitoring server or firewall interface because `/32` always beats broader `/24` or `/16` routes under LPM.',
            'A default static route (`ip route 0.0.0.0 0.0.0.0 203.0.113.2`) matches any destination without a more specific entry in the RIB, appearing as `S*` and populating the `Gateway of last resort`. Branch routers with one WAN uplink commonly rely solely on `0.0.0.0/0` instead of learning thousands of core prefixes.',
          ],
          comparisonTable: {
            headers: ['Static Route Type', 'IOS-XE Example Command', 'RIB Display', 'Primary Use Case'],
            rows: [
              ['Network route', '`ip route 10.2.20.0 255.255.255.0 10.0.12.2`', '`S 10.2.20.0/24 [1/0]`', 'Reach a specific remote LAN subnet'],
              ['Host route (`/32`)', '`ip route 10.2.20.50 255.255.255.255 10.0.12.2`', '`S 10.2.20.50/32 [1/0]`', 'Override a broader route for one target host via LPM'],
              ['Default route (`/0`)', '`ip route 0.0.0.0 0.0.0.0 203.0.113.2`', '`S* 0.0.0.0/0 [1/0]`', 'Stub branch uplink or ISP Gateway of last resort'],
            ],
          },
          keyTakeaways: [
            'IPv4 static routes support network (`/1`–`/31`), host (`/32`, `255.255.255.255`), and default (`/0`, `0.0.0.0 0.0.0.0`) prefixes.',
            'Host `/32` static routes override any overlapping subnet or dynamic route via Longest Prefix Match.',
            'A default static route installs as `S*` and sets the `Gateway of last resort` in `show ip route`.',
          ],
        },
        {
          id: 'ccna-routing-table-static-s3-l2',
          heading: 'Next-Hop, Exit-Interface & Fully Specified Static Routes',
          summary: 'Understand why Ethernet static routes should always include a next-hop IP to avoid Proxy ARP floods and silent drops.',
          content: [
            'Cisco IOS-XE offers three ways to point an IPv4 static route forward, and all three default to AD `1` (note: older textbook myths claiming exit-interface statics have AD `0` are false on IOS-XE—they merely print `directly connected` with no brackets). On point-to-point serial links without MAC addresses, specifying the exit interface alone works cleanly.',
            'On multi-access Ethernet links, omitting the next-hop IP (`ip route 10.2.20.0 255.255.255.0 Gi0/0`) tricks the router into treating `10.2.20.0/24` as directly attached, triggering an ARP Request for every remote destination host. That works only if the upstream neighbor has Proxy ARP enabled (disabled on many hardened interfaces). Adding the next-hop IP—or using a fully specified route (`ip route 10.2.20.0 255.255.255.0 Gi0/0 10.0.12.2`)—resolves ARP solely for `10.0.12.2` and avoids recursive lookups.',
          ],
          comparisonTable: {
            headers: ['Variant', 'Example Syntax', 'Recursive Lookup?', 'ARP Behavior on Ethernet'],
            rows: [
              ['Next-hop IP', '`ip route 10.2.20.0 255.255.255.0 10.0.12.2`', 'Yes (resolves `10.0.12.2`)', 'Single ARP entry for `10.0.12.2` (recommended)'],
              ['Exit-interface only', '`ip route 10.2.20.0 255.255.255.0 Gi0/0`', 'No (direct)', 'ARPs for every remote host IP; breaks if `no ip proxy-arp`'],
              ['Fully specified', '`ip route 10.2.20.0 255.255.255.0 Gi0/0 10.0.12.2`', 'No (direct + next hop)', 'Single ARP entry for `10.0.12.2` (best on Ethernet)'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Exit-Interface Static Routes Have AD 1, Not AD 0',
            body: 'Running `show ip route 10.2.20.0` confirms that an exit-interface static route still carries `distance 1`. It omits `[1/0]` in the brief table strictly because IOS-XE prints `is directly connected` for interface-only entries.',
          },
          keyTakeaways: [
            'Next-hop IP, exit-interface, and fully specified static routes all default to Administrative Distance `1` on IOS-XE.',
            'Never use exit-interface-only IPv4 static routes on multi-access Ethernet segments; they depend on Proxy ARP and bloat ARP tables.',
            'Fully specified static routes (`Gi0/0 10.0.12.2`) combine direct interface binding with a single gateway ARP entry.',
          ],
        },
        {
          id: 'ccna-routing-table-static-s3-l3',
          heading: 'Floating Static Routes & Failover Behavior',
          summary: 'Raise the Administrative Distance of a standby static route above your primary route to build automatic backup failover.',
          content: [
            'A floating static route is simply a static route configured with an Administrative Distance higher than the primary route for the exact same prefix and mask. For example, if a branch learns `0.0.0.0/0` via OSPF (AD `110`) over a primary MPLS circuit, adding `ip route 0.0.0.0 0.0.0.0 Gi0/1 203.0.113.2 120` creates a backup default route over broadband.',
            'While OSPF advertises `0.0.0.0/0` at AD `110`, the AD `120` static route stays dormant outside the RIB (hence “floating” behind the active route). The moment the OSPF default withdraws, the AD `120` static route enters the RIB automatically, and when OSPF recovers, AD `110` preempts AD `120` again. Note that matching the exact prefix and mask is mandatory: a floating `/24` will never stay hidden behind a `/16` primary, and a floating `/0` fails to take over only specific subnets covered by longer active routes.',
          ],
          keyTakeaways: [
            'Set floating static AD strictly higher than the primary route source (e.g., `95` behind EIGRP `90`, `120` behind OSPF `110`, `5` behind a primary AD `1` static).',
            'A floating static route only hides when the primary route shares the exact same prefix and mask length.',
            'On Ethernet links that stay `up/up` during upstream modem/router outages, a static route requires object tracking (IP SLA, covered in CCNP ENARSI) to withdraw reliably.',
          ],
        },
      ],
      keyTakeaways: [
        'IPv4 static routing supports network, `/32` host, `0.0.0.0/0` default (`S*`), and higher-AD floating backup routes.',
        'Prefer next-hop or fully specified static syntax on Ethernet so routers ARP only for the gateway rather than relying on Proxy ARP.',
        'Floating statics enter the RIB only when the identical-prefix lower-AD primary route disappears.',
      ],
    },
    {
      id: 'ccna-routing-table-static-s4',
      heading: 'IPv6 Static Routing & Dual-Stack Verification',
      summary:
        'Enable IPv6 routing with ipv6 unicast-routing and configure IPv6 network, /128 host, ::/0 default, floating, and link-local next-hop static routes.',
      content: [
        'IPv6 static routing mirrors IPv4 concepts—network, host, default, and floating routes—with two crucial syntax differences: `ipv6 unicast-routing` must be enabled globally before a router will forward IPv6 packets, and any route pointing to a link-local (`fe80::/10`) next hop must also name an outgoing interface.',
      ],
      lessons: [
        {
          id: 'ccna-routing-table-static-s4-l1',
          heading: 'IPv6 Unicast Routing, Network, Host (/128) & Default (::/0) Routes',
          summary: 'Configure global unicast ipv6 route entries including floating backups and confirm forwarding state.',
          content: [
            'Cisco IOS-XE routers disable IPv6 packet forwarding by default. Even if you assign IPv6 addresses to interfaces and configure `ipv6 route` statements, the router will refuse to forward transit IPv6 packets or send Router Advertisements until you enter `ipv6 unicast-routing` in global configuration mode.',
            'With forwarding enabled, `ipv6 route <prefix>/<len> {<next-hop> | <exit-int> [<next-hop>]} [ad]` installs static routes into the IPv6 RIB. Network routes match remote subnets (`2001:db8:20::/64`), host routes use `/128` (`2001:db8:20::50/128`), default routes use `::/0`, and floating static backups append an AD value (`130` behind OSPFv3 `110`). Notice that `show ipv6 route` displays `S   ::/0 [1/0]` without an asterisk or `Gateway of last resort` header.',
          ],
          comparisonTable: {
            headers: ['IPv6 Static Type', 'IOS-XE Command', 'Notes'],
            rows: [
              ['Enable IPv6 forwarding', '`ipv6 unicast-routing`', 'Required globally before routing transit IPv6 packets'],
              ['Network route', '`ipv6 route 2001:db8:20::/64 2001:db8:12::2`', 'Global unicast next-hop requires recursive lookup if indirect'],
              ['Host route (`/128`)', '`ipv6 route 2001:db8:20::50/128 2001:db8:12::2`', 'Most specific possible IPv6 prefix length'],
              ['Default route (`/0`)', '`ipv6 route ::/0 2001:db8:1::2`', 'Matches all non-specific IPv6 destinations'],
              ['Floating default', '`ipv6 route ::/0 2001:db8:2::2 130`', 'Dormant while OSPFv3 `::/0` (`AD 110`) stays active'],
            ],
          },
          keyTakeaways: [
            'Always configure `ipv6 unicast-routing` globally on routers forwarding IPv6 traffic.',
            'IPv6 uses prefix-length slash notation (`::/0`, `/64`, `/128`) instead of dotted-decimal subnet masks.',
            'Floating IPv6 static routes work identically to IPv4 by setting an AD higher than the primary route source.',
          ],
        },
        {
          id: 'ccna-routing-table-static-s4-l2',
          heading: 'IPv6 Link-Local Next Hops & Fully Specified Syntax',
          summary: 'Specify the outgoing interface whenever using an fe80:: next hop and understand IPv6 dual-stack independence.',
          content: [
            'Many enterprise IPv6 designs use link-local addresses (`fe80::/10`, such as `fe80::2`) as static next hops because link-local addresses stay independent of ISP renumbering and dynamic global unicast prefixes. However, because `fe80::2` can legally exist on every Ethernet segment attached to the same router, IOS-XE cannot determine which interface owns `fe80::2` from the address alone.',
            'Therefore, any `ipv6 route` using a link-local next hop must be fully specified with the outgoing interface first—for example, `ipv6 route 2001:db8:20::/64 GigabitEthernet0/0 fe80::2`. IOS-XE immediately rejects `ipv6 route 2001:db8:20::/64 fe80::2` without the interface name. Finally, remember that IPv6 static routes rely on Neighbor Discovery (`ICMPv6` NS/NA) rather than ARP or Proxy ARP.',
          ],
          callout: {
            type: 'rfc-note',
            title: 'Link-Local Scope Requires Explicit Interface Context',
            body: 'Per RFC 4291 and RFC 8200, `fe80::/10` addresses have strictly link-local scope and are never routed across Layer 3 boundaries. Always pair a link-local next hop with its egress interface (`Gi0/0 fe80::2`).',
          },
          keyTakeaways: [
            'IPv6 static routes referencing `fe80::` next hops require fully specified syntax: `<exit-interface> <link-local-ip>`.',
            'IPv6 resolves next-hop MAC addresses with `ICMPv6` Neighbor Discovery rather than IPv4 ARP.',
            'IPv4 and IPv6 routing tables operate independently; verify reachability separately with `ping` and `ping ipv6`.',
          ],
        },
      ],
      keyTakeaways: [
        'Enable `ipv6 unicast-routing` before IPv6 static routes can forward transit packets.',
        'IPv6 supports `/64` network, `/128` host, `::/0` default, and floating static routes using prefix-length notation.',
        'Link-local (`fe80::`) next hops always require the outgoing interface name (`ipv6 route ... Gi0/0 fe80::2`).',
      ],
    },
    {
      id: 'ccna-routing-table-static-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Verify IPv4/IPv6 RIB, CEF, and neighbor adjacencies and diagnose missing return routes, Proxy ARP failures, and IPv6 configuration traps.',
      content: [
        'Static routing faults are almost always silent: IOS-XE rarely prints an error when a next-hop IP is wrong, a return route is missing, or `ipv6 unicast-routing` is omitted. This final part establishes a repeatable verification workflow and documents five common failure modes linked back to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-routing-table-static-s5-l1',
          heading: 'Verifying IPv4/IPv6 RIB, CEF & Next-Hop Reachability',
          summary: 'Combine show ip route, show ipv6 route, show ip cef, and neighbor tables to verify end-to-end forwarding.',
          content: [
            'Begin troubleshooting any unreachable destination by checking the forward path on the source-side router and then repeating the exact same check on the destination-side router for the return path. Run `show ip route <dest>` (or `show ipv6 route <dest>`) to verify the longest-matching prefix installed, its AD, and its next hop.',
            'Next, inspect data-plane compilation with `show ip cef <dest>`: a working route resolves to a next-hop IP and egress interface, whereas `drop`, `unresolved`, or `glean` entries point to missing routes or failed ARP. Finish with `show arp` / `show ipv6 neighbors` to confirm the next hop’s Layer 2 MAC resolved, and run `traceroute` to pinpoint which hop stopped decrementing and forwarding.',
          ],
          comparisonTable: {
            headers: ['Command', 'Plane / Scope', 'What It Confirms', 'Fault Exposed'],
            rows: [
              ['`show ip route <ip>`', 'IPv4 Control Plane (RIB)', 'Winning LPM prefix, AD, metric, next hop', 'Missing route, unexpected LPM override, wrong AD'],
              ['`show ipv6 route <ip>`', 'IPv6 Control Plane (RIB)', 'Winning IPv6 prefix, AD, link-local interface', 'Missing `::/0`, omitted `fe80::` route'],
              ['`show ip cef <ip>`', 'IPv4 Data Plane (FIB)', 'Compiled hardware forwarding entry & egress port', 'Recursive lookup failure, `drop`, or incomplete adjacency'],
              ['`show arp` / `show ipv6 neighbors`', 'Layer 2 Resolution', 'Resolved MAC address of next-hop IP', 'Exit-interface Proxy ARP failure or dead next hop'],
              ['`traceroute <ip>`', 'End-to-End Hop Path', 'Exact hop where packets stop returning or looping', 'Missing return route or routing loop (TTL exceeded)'],
            ],
          },
          keyTakeaways: [
            'Always check both forward AND return routing tables—ping fails identically when only the return route is missing.',
            '`show ip cef <ip>` shows the exact longest-match prefix and resolved next-hop interface used by the data plane.',
            '`show arp` and `show ipv6 neighbors` isolate Layer 2 next-hop resolution failures from Layer 3 routing problems.',
          ],
        },
        {
          id: 'ccna-routing-table-static-s5-l2',
          heading: 'Diagnosing Missing Routes, Asymmetry & Blackholes',
          summary: 'Separate unidirectional routing faults, blackhole up/up links, and floating-static activation mismatches.',
          content: [
            'Two static-route misconfigurations produce misleading symptoms during CCNA labs and real outages. First, a router can hold a perfectly valid forward static route yet `ping` returns `.....` timeouts because a downstream router lacks a return route back to the sender’s source subnet (or because a host lacks its default gateway). Use `traceroute` and check `show ip route` at the far end.',
            'Second, a floating static route can fail to activate—or stay active permanently—if prefix lengths mismatch or if a primary static route points to a multi-access Ethernet link that stays `up/up` even after the upstream ISP modem loses fiber. When verifying static routes, check `show running-config | include ip route` alongside `show ip route static` so dormant floating routes (which disappear from `show ip route` while hidden) remain visible.',
          ],
          keyTakeaways: [
            'Dormant floating static routes do not appear in `show ip route`; inspect `show running-config | include ip route` to verify them.',
            'An exit-interface static route on an `up/up` Ethernet port remains installed even if the remote peer dies.',
            'Check `show running-config | include ipv6 unicast-routing` first whenever IPv6 static routes exist but transit pings fail.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Exit-Interface Static Route on Ethernet Drops Packets Without Proxy ARP',
          triggerCondition: 'Configuring `ip route 10.2.20.0 255.255.255.0 GigabitEthernet0/0` without a next-hop IP toward a neighbor running `no ip proxy-arp`.',
          behavior: 'The router assumes `10.2.20.0/24` is directly attached (see Part 3) and broadcasts ARP Requests for every target host IP such as `10.2.20.50`; because the peer does not reply on behalf of remote subnets, ARP stays `Incomplete` and packets drop.',
          remediation: 'Add the next-hop IP using next-hop or fully specified syntax (`ip route 10.2.20.0 255.255.255.0 GigabitEthernet0/0 10.0.12.2`).',
          relatedProtocol: 'Static / Proxy ARP (Part 3)',
        },
        {
          title: 'Missing ipv6 unicast-routing Stops Forwarding While Static Exists',
          triggerCondition: 'Configuring IPv6 interface addresses and `ipv6 route ::/0 ...` on a router without enabling `ipv6 unicast-routing`.',
          behavior: 'IOS-XE accepts the `ipv6 route` command and lists it in `show running-config`, yet refuses to forward transit IPv6 packets across interfaces or act as an IPv6 default gateway (see Part 4).',
          remediation: 'Enter `ipv6 unicast-routing` in global configuration mode and re-verify `show ipv6 route` and transit `ping ipv6`.',
          relatedProtocol: 'IPv6 Forwarding (Part 4)',
        },
        {
          title: 'IPv6 Link-Local Static Next Hop Rejected Without Outgoing Interface',
          triggerCondition: 'Entering `ipv6 route 2001:db8:20::/64 fe80::2` without naming the outgoing interface.',
          behavior: 'Because `fe80::2` is valid on every attached link simultaneously (see Part 4), IOS-XE cannot pick an egress interface and prints `% Interface has to be specified for a link-local nexthop`.',
          remediation: 'Use fully specified syntax placing the egress interface immediately before the link-local IP: `ipv6 route 2001:db8:20::/64 Gi0/0 fe80::2`.',
          relatedProtocol: 'IPv6 Link-Local (Part 4)',
        },
        {
          title: 'Static Route Points to Up/Up Ethernet Next Hop That Goes Down (Blackhole)',
          triggerCondition: 'An un-tracked primary static route (`AD 1`) points via an Ethernet port to a modem or ISP router whose remote WAN link fails while the local Ethernet cable stays `up/up`.',
          behavior: 'Because the local egress interface remains `up/up`, the AD `1` static route stays installed in the RIB and blackholes packets (see Part 3), preventing an AD `5` or AD `120` floating static from ever taking over.',
          remediation: 'Verify upstream reachability with dynamic routing (OSPF) or pair the static route with IP SLA object tracking (`track` keyword, CCNP ENARSI).',
          relatedProtocol: 'Floating Static (Part 3)',
        },
        {
          title: 'Missing Return Route Causes One-Way Reachability Failure',
          triggerCondition: 'R1 installs a valid static route to `10.2.20.0/24` behind R2, but R2 lacks a route (or default route) back to R1’s `10.1.10.0/24` source subnet.',
          behavior: 'Packets arrive at `10.2.20.50`, but replies fail LPM lookup at R2 and are dropped (see Parts 1–2); `ping` displays timeouts on R1 despite a valid forward entry in R1’s RIB.',
          remediation: 'Configure a matching return static route (or dynamic protocol) on R2 pointing `10.1.10.0/24` back to R1, and verify both directions with `show ip route`.',
          relatedProtocol: 'Bidirectional Routing (Parts 1–2)',
        },
      ],
      keyTakeaways: [
        'Use `show ip route`, `show ipv6 route`, `show ip cef`, `show arp`, `show ipv6 neighbors`, and `traceroute` to validate forward and return paths.',
        'Avoid exit-interface-only IPv4 statics on Ethernet, remember `ipv6 unicast-routing`, and always pair `fe80::` next hops with an egress interface.',
        'Inspect `show running-config | include ip route` when troubleshooting dormant floating static routes.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-route-show-ip-route',
      title: 'Inspect IPv4 Routing Table & Codes',
      mode: 'Privileged EXEC',
      syntax: 'show ip route [<prefix> [<mask>]]',
      purpose:
        'Display active IPv4 RIB entries, route codes (`C`, `L`, `S`, `S*`, `O`, `D`, `B`), `[AD/metric]`, next hops, and Gateway of last resort.',
      exampleConfig: 'R1# show ip route',
      sampleOutput: `Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP
       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area
       * - candidate default

Gateway of last resort is 203.0.113.2 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.2
      10.0.0.0/8 is variably subnetted, 4 subnets, 3 masks
C        10.1.10.0/24 is directly connected, GigabitEthernet0/1
L        10.1.10.1/32 is directly connected, GigabitEthernet0/1
O        10.2.20.0/24 [110/2] via 10.0.12.2, 00:42:18, GigabitEthernet0/0
S        10.2.20.50/32 [1/0] via 10.0.12.2`,
      annotations: [
        {
          token: 'S*    0.0.0.0/0 [1/0]',
          explanation: 'Candidate static default route at AD `1`, metric `0`; populates Gateway of last resort.',
        },
        {
          token: 'L        10.1.10.1/32',
          explanation: 'Local host route installed automatically for R1’s own interface IP at AD `0`.',
        },
        {
          token: 'O        10.2.20.0/24 [110/2]',
          explanation: 'OSPF route at AD `110`, cost `2`. Note `10.2.20.50/32` beats it via LPM.',
        },
      ],
    },
    {
      id: 'cmd-route-show-ipv6-route',
      title: 'Inspect IPv6 Routing Table',
      mode: 'Privileged EXEC',
      syntax: 'show ipv6 route [<prefix>/<len>]',
      purpose:
        'Verify installed IPv6 routes, `/128` local host entries, static `::/0` defaults, and link-local `fe80::` next hops.',
      exampleConfig: 'R1# show ipv6 route',
      sampleOutput: `IPv6 Routing Table - default - 5 entries
Codes: C - Connected, L - Local, S - Static, U - Per-user Static route
       B - BGP, R - RIP, O - OSPF Intra, OI - OSPF Inter, OE2 - OSPF ext 2
S   ::/0 [1/0]
     via 2001:DB8:1::2
C   2001:DB8:10::/64 [0/0]
     via GigabitEthernet0/1, directly connected
L   2001:DB8:10::1/128 [0/0]
     via GigabitEthernet0/1, receive
S   2001:DB8:20::/64 [1/0]
     via FE80::2, GigabitEthernet0/0`,
      annotations: [
        {
          token: 'S   ::/0 [1/0]',
          explanation: 'IPv6 static default route; omits the `*` symbol shown in IPv4.',
        },
        {
          token: 'L   2001:DB8:10::1/128',
          explanation: 'Local `/128` host route tagged `receive` for traffic addressed to R1.',
        },
        {
          token: 'via FE80::2, GigabitEthernet0/0',
          explanation: 'Fully specified link-local next hop bound explicitly to `Gi0/0`.',
        },
      ],
    },
    {
      id: 'cmd-route-ipv4-floating-static',
      title: 'Configure IPv4 Primary, Host & Floating Static Routes',
      mode: 'Global Config',
      syntax: 'ip route <prefix> <mask> [<exit-int>] <next-hop-ip> [ad]',
      purpose:
        'Install deterministic IPv4 static routes and standby floating backup routes with higher Administrative Distance.',
      exampleConfig: `R1(config)# ip route 10.2.20.50 255.255.255.255 GigabitEthernet0/0 10.0.12.2
R1(config)# ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/2 203.0.113.2 120`,
      sampleOutput: `R1# show running-config | include ^ip route
ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/2 203.0.113.2 120
ip route 10.2.20.50 255.255.255.255 GigabitEthernet0/0 10.0.12.2`,
      annotations: [
        {
          token: 'GigabitEthernet0/0 10.0.12.2',
          explanation: 'Fully specified Ethernet syntax avoiding Proxy ARP lookups and recursion.',
        },
        {
          token: '120',
          explanation: 'Sets floating AD above OSPF (`110`) so this default enters the RIB only when OSPF withdraws.',
        },
      ],
    },
    {
      id: 'cmd-route-ipv6-static',
      title: 'Configure IPv6 Unicast Routing & Static Routes',
      mode: 'Global Config',
      syntax: 'ipv6 route <prefix>/<len> [<exit-int>] <next-hop> [ad]',
      purpose:
        'Enable IPv6 packet forwarding globally and configure network, link-local next-hop, and floating IPv6 default routes.',
      exampleConfig: `R1(config)# ipv6 unicast-routing
R1(config)# ipv6 route 2001:db8:20::/64 GigabitEthernet0/0 fe80::2
R1(config)# ipv6 route ::/0 2001:db8:1::2 130`,
      sampleOutput: `R1# show ipv6 route static
S   ::/0 [130/0]
     via 2001:DB8:1::2
S   2001:DB8:20::/64 [1/0]
     via FE80::2, GigabitEthernet0/0`,
      annotations: [
        {
          token: 'ipv6 unicast-routing',
          explanation: 'Required before IOS-XE forwards transit IPv6 packets.',
        },
        {
          token: 'GigabitEthernet0/0 fe80::2',
          explanation: 'Mandatory outgoing interface paired with a link-local (`fe80::`) next hop.',
        },
        {
          token: '130',
          explanation: 'Floating AD higher than OSPFv3 (`110`).',
        },
      ],
    },
    {
      id: 'cmd-route-show-ip-cef',
      title: 'Verify CEF Data-Plane Longest Prefix Match',
      mode: 'Privileged EXEC',
      syntax: 'show ip cef [<prefix-or-ip>]',
      purpose:
        'Inspect the exact compiled FIB entry, resolved next hop, and egress interface used by hardware forwarding.',
      exampleConfig: 'R1# show ip cef 10.2.20.50 detail',
      sampleOutput: `10.2.20.50/32, epoch 0, flags [rib defined all labels]
  attached to GigabitEthernet0/0
  nexthop 10.0.12.2 GigabitEthernet0/0`,
      annotations: [
        {
          token: '10.2.20.50/32',
          explanation: 'Confirms CEF selected the `/32` host route via LPM rather than `10.2.20.0/24`.',
        },
        {
          token: 'nexthop 10.0.12.2 GigabitEthernet0/0',
          explanation: 'Shows the pre-resolved Layer 3 next hop and Layer 2 egress interface.',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-ipv4-subnetting-vlsm',
      targetTitle: 'IPv4 Addressing, Subnetting & VLSM',
      relationship: 'depends-on',
      explanation:
        'Longest Prefix Match compares binary leading bits across VLSM subnet masks (`/24`, `/26`, `/30`, `/32`) to select the winning forwarding entry.',
      examScenario:
        'Given `10.10.12.0/24` and `10.10.12.64/26`, accurately identifying that `10.10.12.70` falls inside `.64–.127` determines the winning route.',
    },
    {
      targetTopicId: 'ccna-ipv6-addressing',
      targetTitle: 'IPv6 Addressing & Neighbor Discovery',
      relationship: 'depends-on',
      explanation:
        'IPv6 static routing uses global unicast prefixes, link-local (`fe80::/10`) next hops requiring explicit interfaces, and ICMPv6 Neighbor Discovery for MAC rewrites.',
      examScenario:
        'A static route `ipv6 route 2001:db8:20::/64 Gi0/0 fe80::2` resolves the destination MAC via ICMPv6 NS/NA rather than ARP.',
    },
    {
      targetTopicId: 'ccna-ospfv2-single-area',
      targetTitle: 'Single-Area OSPFv2',
      relationship: 'interacts-with',
      explanation:
        'OSPF (`AD 110`) competes directly with static routes (`AD 1`) and floating static backups (`AD 120`) for identical prefixes in the RIB.',
      examScenario:
        'A branch runs OSPFv2 across its primary WAN link (`AD 110`) and keeps a floating static default (`AD 120`) over broadband for automatic failover.',
    },
    {
      targetTopicId: 'ccna-fhrp-redundancy',
      targetTitle: 'First Hop Redundancy Protocols (HSRP)',
      relationship: 'interacts-with',
      explanation:
        'Floating static defaults or host routes frequently point to an HSRP virtual IP so traffic survives a single next-hop gateway failure.',
      examScenario:
        'A Layer 2 switch or stub router points its static default route to the HSRP virtual IP `10.1.10.254` rather than one physical router IP.',
    },
  ],
  labGuide: {
    title: 'RIB Lookup Verification, L2 Rewrite & IPv4/IPv6 Floating Static Failover',
    estimatedMinutes: 30,
    difficulty: 'Intermediate',
    topologyPresetId: 'ccna-static-routing-lab',
    objectives: [
      'Interpret `C`, `L`, `S`, `S*`, and `/32` or `/128` routes across `show ip route` and `show ipv6 route`.',
      'Observe Longest Prefix Match overriding Administrative Distance using a `/32` host route with AD `200`.',
      'Configure fully specified IPv4 and link-local IPv6 static routes plus a floating static failover route.',
    ],
    devices: [
      {
        name: 'R1',
        role: 'Branch Edge Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.0.12.1/30, 2001:db8:12::1/64)', 'Gi2 (10.0.13.1/30, 2001:db8:13::1/64)', 'Lo1 (10.1.10.1/24, 2001:db8:10::1/64)'],
      },
      {
        name: 'R2',
        role: 'Primary Core / ISP Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.0.12.2/30, 2001:db8:12::2/64)', 'Lo2 (10.2.20.1/24, 2001:db8:20::1/64)'],
      },
      {
        name: 'R3',
        role: 'Backup WAN Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi2 (10.0.13.2/30, 2001:db8:13::2/64)', 'Lo2 (10.2.20.1/24, 2001:db8:20::1/64)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect Connected & Local RIB Entries',
        instruction:
          'Verify interface addressing on R1 and enable `ipv6 unicast-routing` globally.',
        cliHint: 'ipv6 unicast-routing',
        verificationCommand: 'show ip route connected && show ipv6 route connected',
        expectedResult: 'Both IPv4 (`C`/`L` `/32`) and IPv6 (`C`/`L` `/128`) routes appear for `Gi1`, `Gi2`, and `Lo1`.',
      },
      {
        stepNumber: 2,
        title: 'Add Fully Specified IPv4 Primary & Floating Static',
        instruction:
          'On R1, point primary `10.2.20.0/24` via `Gi1 10.0.12.2` (AD `1`) and floating backup via `Gi2 10.0.13.2` (AD `5`). Configure return routes on R2 and R3 to `10.1.10.0/24`.',
        cliHint: 'ip route 10.2.20.0 255.255.255.0 Gi1 10.0.12.2',
        verificationCommand: 'show ip route 10.2.20.0',
        expectedResult: 'Only the AD `1` route via `10.0.12.2` appears in the RIB; shutting `Gi1` promotes AD `5` via `10.0.13.2`.',
      },
      {
        stepNumber: 3,
        title: 'Test LPM Overriding AD With a /32 Host Route',
        instruction:
          'Configure `ip route 10.2.20.1 255.255.255.255 Gi2 10.0.13.2 200` on R1 and verify CEF selection for `10.2.20.1`.',
        cliHint: 'show ip cef 10.2.20.1',
        verificationCommand: 'show ip cef 10.2.20.1 detail',
        expectedResult: 'CEF picks the `/32` AD `200` route via R3 (`10.0.13.2`) over the `/24` AD `1` route via R2.',
      },
      {
        stepNumber: 4,
        title: 'Add IPv6 Link-Local Next-Hop Static Route',
        instruction:
          'Find R2’s `Gi1` link-local IP (`show ipv6 interface brief` on R2) and add a static route on R1 referencing both `Gi1` and that `fe80::` address.',
        cliHint: 'ipv6 route 2001:db8:20::/64 Gi1 fe80::2',
        verificationCommand: 'show ipv6 route 2001:db8:20::1',
        expectedResult: 'Route installs via `FE80::2, GigabitEthernet1` and end-to-end `ping ipv6` succeeds.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom: 'R1 can see `S 10.2.20.0/24` in `show ip route`, yet `ping 10.2.20.1 source 10.1.10.1` times out.',
        rootCause: 'R2 lacks a return static route back to R1’s `10.1.10.0/24` loopback subnet.',
        fix: 'Add `ip route 10.1.10.0 255.255.255.0 Gi1 10.0.12.1` on R2.',
      },
      {
        symptom: 'IPv6 static route `2001:db8:20::/64` works from R1 itself, yet hosts behind R1 cannot reach R2 over IPv6.',
        rootCause: '`ipv6 unicast-routing` was omitted on R1.',
        fix: 'Configure `ipv6 unicast-routing` in global configuration mode on R1.',
      },
      {
        symptom: 'Entering `ipv6 route 2001:db8:20::/64 fe80::2` throws an interface error.',
        rootCause: 'Link-local next hops are ambiguous across multiple links without an explicit egress interface.',
        fix: 'Include the egress interface: `ipv6 route 2001:db8:20::/64 Gi1 fe80::2`.',
      },
    ],
  },
};
