import type { Topic } from '@/types/curriculum';

export const ccnaIpv4SubnettingVlsmTopic: Topic = {
  id: 'ccna-ipv4-subnetting-vlsm',
  certId: 'ccna-200-301',
  domainId: 'ccna-d1',
  blueprintCode: '1.3',
  title: 'IPv4 Addressing, Subnetting, VLSM, Private IPs & Client OS Verification',
  subtitle:
    'IPv4 Header Mechanics, Classful vs. CIDR Boundaries, Binary & VLSM Math, Special Address Scopes & Host OS Diagnostics',
  summary:
    'Master IPv4 addressing end to end for CCNA 200-301 (exam objectives 1.6, 1.7, and 1.10): dissect the 20-byte RFC 791 header, convert between decimal and binary, execute CIDR and VLSM subnetting without overlap, build precise summary routes, distinguish private (RFC 1918), public, loopback, APIPA, and CGNAT scopes, and verify IP parameters across IOS-XE, Windows, macOS, and Linux.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 55,
  protocolTags: ['Subnetting', 'Fundamentals', 'Routing', 'Troubleshooting'],
  rfcReferences: [
    'RFC 791',
    'RFC 1918',
    'RFC 3021',
    'RFC 3927',
    'RFC 4632',
    'RFC 6598',
    'RFC 6890',
  ],
  officialDocs: [
    {
      title: 'RFC 791 — Internet Protocol (Section 3.1 Internet Header Format)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc791',
      note: 'Defines the 20-byte IPv4 header layout, TTL, Protocol field, and 32-bit addresses.',
    },
    {
      title: 'RFC 1918 — Address Allocation for Private Internets',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc1918',
      note: 'Specifies the three private IPv4 blocks: 10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16.',
    },
    {
      title: 'RFC 4632 — Classless Inter-Domain Routing (CIDR)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc4632',
      note: 'Replaces fixed classful boundaries with variable-length prefix aggregation and longest-match forwarding.',
    },
    {
      title: 'RFC 6598 — IANA-Reserved IPv4 Prefix for Shared Address Space',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc6598',
      note: 'Defines 100.64.0.0/10 for carrier-grade NAT (CGNAT) service-provider deployments.',
    },
    {
      title: 'IP Addressing and Subnetting for New Users',
      source: 'Cisco TechNote',
      url: 'https://www.cisco.com/c/en/us/support/docs/ip/routing-information-protocol-rip/13788-3.html',
      note: 'Cisco reference covering binary masks, subnet ranges, and host calculations.',
    },
    {
      title: 'CCNA (200-301) Exam Topics Blueprint v1.1',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Domain 1 objectives 1.6 (IPv4 addressing/subnetting), 1.7 (private IPv4), and 1.10 (client OS verification).',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Distribution L3 Switch / Default Gateway (Catalyst 9300)',
      roleInDomain: 'Terminates VLAN SVIs, owns the first or last usable IPv4 address in each subnet, and routes packets across VLSM boundaries.',
      protocolExchange: 'Uses IPv4 Destination Address for Longest Prefix Match and answers ARP requests for its gateway IP inside each broadcast domain.',
      failureImpact: 'A wrong subnet mask on an SVI or an overlapping prefix breaks local ARP visibility and triggers IOS-XE overlap rejection.',
    },
    {
      equipmentType: 'Access Layer Switch (Catalyst 9200)',
      roleInDomain: 'Forwards Ethernet frames inside each IPv4 subnet without inspecting Layer 3 addresses for normal transit traffic.',
      protocolExchange: 'Floods broadcast ARP and DHCP Discover frames within the assigned VLAN so endpoints learn peers and leases.',
      failureImpact: 'Placing a host in the wrong VLAN isolates it from its configured subnet gateway even when its IPv4 address looks correct.',
    },
    {
      equipmentType: 'WAN Edge / NAT Router (ISR 4000 / Catalyst 8000)',
      roleInDomain: 'Translates RFC 1918 private addresses toward public ISP space or receives RFC 6598 CGNAT space from an upstream carrier.',
      protocolExchange: 'Summarizes campus VLSM blocks into a single supernet toward the core and decrements IPv4 TTL on every forwarded packet.',
      failureImpact: 'An overly broad summary route leaks unowned subnets and blackholes traffic destined for remote sites.',
    },
    {
      equipmentType: 'Client Endpoints (Windows, macOS, Linux)',
      roleInDomain: 'Hold host IPv4 address, subnet mask, default gateway, and DNS settings acquired via DHCP or static configuration.',
      protocolExchange: 'Perform bitwise AND against their local mask to decide whether to ARP directly for the target or send frames to the default gateway.',
      failureImpact: 'If DHCP is unreachable, clients fall back to `169.254.0.0/16` (`APIPA`), losing off-subnet routing completely.',
    },
  ],
  prerequisites: ['ccna-network-architectures', 'ccna-cabling-interfaces-switching'],
  relatedTopicIds: [
    'ccna-ipv6-addressing',
    'ccna-routing-table-static',
    'ccna-nat-pat',
    'ccna-dhcp-dns-ntp',
  ],
  sections: [
    {
      id: 'ccna-ipv4-subnetting-vlsm-s1',
      heading: 'IPv4 Fundamentals, Packet Header & Address Classes',
      summary:
        'Examine the 20-byte IPv4 header, convert dotted-quad addresses to binary, and contrast legacy classful ranges with flexible CIDR prefix boundaries.',
      content: [
        'Every IPv4 packet carries a 32-bit source and destination identifier inside a structured 20-byte header. This part introduces the RFC 791 wire fields, establishes binary conversion and bitwise AND logic, and explains how CIDR replaced fixed classful boundaries.',
      ],
      lessons: [
        {
          id: 'ccna-ipv4-subnetting-vlsm-s1-l1',
          heading: 'The IPv4 Packet Header & Layer 3 Forwarding (RFC 791)',
          summary: 'Dissect every field in the standard 20-byte IPv4 header and trace how routers inspect TTL, Protocol, and addresses.',
          content: [
            'The IPv4 packet header encapsulates Layer 4 segments (TCP, UDP) or control payloads (ICMP) inside a standard 20-byte fixed header defined by RFC 791. Optional fields can extend the header up to 60 bytes, though normal enterprise transit traffic uses the 20-byte format exclusively.',
            'As a packet traverses each Layer 3 hop, the router inspects the 32-bit Destination IPv4 Address to pick the next hop, decrements `Time to Live (TTL)` by `1` to prevent endless forwarding loops, and recomputes the 16-bit `Header Checksum` because `TTL` changed. Layer 2 switches leave all IPv4 header fields untouched.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-ipv4-packet-header',
              title: 'IPv4 Packet Header (20 Bytes, RFC 791)',
              subtitle: 'Standard header without IP options showing bit offsets, loop prevention (TTL), upper-layer demultiplexing, and 32-bit addresses',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, RFC 791)',
              ],
              totalOverheadBytes: '20 bytes (standard IPv4 header without options; max 60 bytes with options)',
              fields: [
                {
                  name: 'Version',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 0–3',
                  valueExample: '4',
                  description: 'Identifies the IP protocol version (`4` for IPv4). Receivers drop datagrams carrying unsupported versions.',
                  colorTone: 'zinc',
                },
                {
                  name: 'IHL',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 4–7',
                  valueExample: '5 (20 bytes)',
                  description: 'Internet Header Length counted in 32-bit (4-byte) words. Minimum legal value is `5` (`20` bytes); maximum is `15` (`60` bytes).',
                  colorTone: 'zinc',
                },
                {
                  name: 'DSCP',
                  bits: '6 bits',
                  offset: 'Byte 1, bits 0–5',
                  valueExample: '0x00 (DF)',
                  description: 'Differentiated Services Code Point for QoS packet classification and queuing (replaced the legacy Type of Service precedence bits per RFC 2474).',
                  colorTone: 'cyan',
                },
                {
                  name: 'ECN',
                  bits: '2 bits',
                  offset: 'Byte 1, bits 6–7',
                  valueExample: '00',
                  description: 'Explicit Congestion Notification bits allowing routers to signal queue congestion without dropping packets (RFC 3168).',
                  colorTone: 'cyan',
                },
                {
                  name: 'Total Length',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '1500',
                  description: 'Complete IPv4 datagram size in bytes, including both the 20-byte header and payload (theoretical maximum `65535` bytes).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Identification',
                  bits: '16 bits',
                  offset: 'Bytes 4–5',
                  valueExample: '0x1C46',
                  description: 'Value copied into every fragment derived from the same original datagram so the destination host can reassemble them in sequence.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Flags',
                  bits: '3 bits',
                  offset: 'Byte 6, bits 0–2',
                  valueExample: '010 (DF=1)',
                  description: 'Control bits for fragmentation: bit 0 is reserved (`0`), bit 1 is Don’t Fragment (`DF`), and bit 2 is More Fragments (`MF`).',
                  colorTone: 'amber',
                },
                {
                  name: 'Fragment Offset',
                  bits: '13 bits',
                  offset: 'Bytes 6–7 (low 13 bits)',
                  valueExample: '0',
                  description: 'Indicates where a fragment payload belongs in the original datagram, measured in 8-byte blocks (`0` for the first or unfragmented packet).',
                  colorTone: 'amber',
                },
                {
                  name: 'Time to Live (TTL)',
                  bits: '8 bits',
                  offset: 'Byte 8',
                  valueExample: '64',
                  description: 'Hop counter (`1`–`255`) decremented by `1` at every router. Reaching `0` forces packet discard and an ICMP Time Exceeded reply.',
                  colorTone: 'rose',
                },
                {
                  name: 'Protocol',
                  bits: '8 bits',
                  offset: 'Byte 9',
                  valueExample: '6 (TCP) / 17 (UDP) / 1 (ICMP)',
                  description: 'Demultiplexes the encapsulated payload to the right protocol handler (`1` ICMP, `6` TCP, `17` UDP, `89` OSPF).',
                  colorTone: 'violet',
                },
                {
                  name: 'Header Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 10–11',
                  valueExample: '0xA42F',
                  description: 'One’s-complement checksum covering only the IPv4 header (not payload). Routers verify it, drop corrupt packets, and recalculate it after changing `TTL`.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Source IPv4 Address',
                  bits: '32 bits',
                  offset: 'Bytes 12–15',
                  valueExample: '192.168.50.15',
                  description: '32-bit address of the originating host (rewritten by source NAT at the edge if translating private to public space).',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination IPv4 Address',
                  bits: '32 bits',
                  offset: 'Bytes 16–19',
                  valueExample: '198.51.100.25',
                  description: '32-bit target address matched by each router’s forwarding table using Longest Prefix Match.',
                  colorTone: 'blue',
                },
              ],
            },
          ],
          callout: {
            type: 'rfc-note',
            title: 'IPv4 Header Checksum Protects Only the Header',
            body: 'Because the IPv4 `Header Checksum` covers only the 20-byte header (and excludes payload bytes), routers must recalculate it at every hop solely because `TTL` decreases. IPv6 drops the IP-layer checksum entirely (see the IPv6 topic).',
          },
          keyTakeaways: [
            'The standard IPv4 header is 20 bytes (`IHL = 5`); `IHL` measures 32-bit words, so `IHL * 4` equals header bytes.',
            'Routers decrement `TTL` and recompute `Header Checksum` at every Layer 3 hop.',
            'The `Protocol` field tells the receiver whether the payload is `1` (ICMP), `6` (TCP), `17` (UDP), or another upper-layer protocol.',
          ],
        },
        {
          id: 'ccna-ipv4-subnetting-vlsm-s1-l2',
          heading: 'Binary, Decimal & Dotted-Quad Notation',
          summary: 'Convert effortlessly between 8-bit octets and decimal values, and apply bitwise AND to reveal the network ID.',
          content: [
            'Although humans read IPv4 addresses as four dot-separated decimal octets (dotted-quad notation), routers and client operating systems process a single 32-bit binary string. Each octet holds exactly 8 bits whose positional weights double from right to left: `128, 64, 32, 16, 8, 4, 2, 1`, summing to `255` when all 8 bits are `1`.',
            'When a host checks whether a destination shares its local subnet, it performs a bitwise AND between its own IP address and subnet mask, and compares that result with the destination IP ANDed with the same mask. Matching results mean direct Layer 2 ARP delivery; differing results force forwarding to the default gateway.',
          ],
          sequence: [
            {
              label: 'Write Positional Bit Weights',
              detail: 'List the eight values across the octet: `128 | 64 | 32 | 16 | 8 | 4 | 2 | 1`.',
            },
            {
              label: 'Subtract Largest Fitting Weights',
              detail: 'For decimal `192`, subtract `128` (remainder `64`, bit=`1`), subtract `64` (remainder `0`, bit=`1`), set remaining six bits to `0`: `11000000`.',
            },
            {
              label: 'Convert Binary Back to Decimal',
              detail: 'Add only the weights where a `1` sits. For example, `11001010` = `128 + 64 + 8 + 2` = `202`.',
            },
            {
              label: 'Run Bitwise AND With the Mask',
              detail: 'Keep a bit as `1` only where both the address bit and mask bit are `1`. Mask `1` bits preserve the network ID; mask `0` bits zero out the host portion.',
            },
          ],
          comparisonTable: {
            headers: ['Mask Octet (Decimal)', 'Binary Pattern', 'Leading 1-Bits', 'Prefix Equiv. (4th Octet)'],
            rows: [
              ['`0`', '`00000000`', '0', '`/24`'],
              ['`128`', '`10000000`', '1', '`/25`'],
              ['`192`', '`11000000`', '2', '`/26`'],
              ['`224`', '`11100000`', '3', '`/27`'],
              ['`240`', '`11110000`', '4', '`/28`'],
              ['`248`', '`11111000`', '5', '`/29`'],
              ['`252`', '`11111100`', '6', '`/30`'],
              ['`254`', '`11111110`', '7', '`/31`'],
              ['`255`', '`11111111`', '8', '`/32`'],
            ],
          },
          keyTakeaways: [
            'Memorizing the nine valid contiguous mask octet values (`0, 128, 192, 224, 240, 248, 252, 254, 255`) speeds up every subnetting question.',
            'Hosts determine local vs. remote reachability by bitwise ANDing both source and destination IPs with the local subnet mask.',
          ],
        },
        {
          id: 'ccna-ipv4-subnetting-vlsm-s1-l3',
          heading: 'Classful Boundaries, Subnet Masks & CIDR (RFC 4632)',
          summary: 'Contrast legacy Class A–E first-octet rules with modern classless CIDR prefix notation.',
          content: [
            'Early IPv4 divided the 32-bit space into five fixed classes determined solely by the leading bits of the first octet. Class A used `/8`, Class B used `/16`, and Class C used `/24` for unicast hosts, leaving huge gaps between sizes (a company needing 500 hosts wasted an entire 65,534-host Class B block).',
            'RFC 4632 introduced Classless Inter-Domain Routing (`CIDR`), which discards fixed class boundaries and pairs any prefix with a contiguous mask length written in slash notation (such as `/26` meaning 26 leading `1` bits). Note that Cisco masks must always have contiguous `1` bits followed by contiguous `0` bits; you can never mix `1`s and `0`s arbitrarily.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-ipv4-classful-cidr-boundaries',
              title: 'Classful vs. CIDR Bit-Boundary Structure (32 Bits)',
              subtitle: 'Legacy classful high-order bit prefixes (Classes A–E) compared with variable-length CIDR network, subnet, and host bit splits',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (Bytes 12–19)',
                '32-Bit IPv4 Address Bit Layout (RFC 791 / RFC 4632)',
              ],
              totalOverheadBytes: '4 bytes (32 bits per IPv4 address)',
              fields: [
                {
                  name: 'Class A Prefix',
                  bits: '1 bit (fixed 0)',
                  offset: 'Bit 0 (legacy /8)',
                  valueExample: '0.0.0.0 – 127.255.255.255',
                  description: 'Leading bit `0`. Legacy default mask `/8` (`255.0.0.0`). `0.0.0.0/8` is reserved for this network and `127.0.0.0/8` for loopback.',
                  colorTone: 'blue',
                },
                {
                  name: 'Class B Prefix',
                  bits: '2 bits (fixed 10)',
                  offset: 'Bits 0–1 (legacy /16)',
                  valueExample: '128.0.0.0 – 191.255.255.255',
                  description: 'Leading bits `10`. Legacy default mask `/16` (`255.255.0.0`), leaving 16 host bits (`65,534` usable hosts per unsubnetted network).',
                  colorTone: 'emerald',
                },
                {
                  name: 'Class C Prefix',
                  bits: '3 bits (fixed 110)',
                  offset: 'Bits 0–2 (legacy /24)',
                  valueExample: '192.0.0.0 – 223.255.255.255',
                  description: 'Leading bits `110`. Legacy default mask `/24` (`255.255.255.0`), leaving 8 host bits (`254` usable hosts per unsubnetted network).',
                  colorTone: 'amber',
                },
                {
                  name: 'Class D Multicast',
                  bits: '4 bits (fixed 1110)',
                  offset: 'Bits 0–3 (no mask)',
                  valueExample: '224.0.0.0 – 239.255.255.255',
                  description: 'One-to-many multicast group addresses (for example, `224.0.0.5` for OSPF routers); never assigned to host interfaces as unicast IPs.',
                  colorTone: 'violet',
                },
                {
                  name: 'Class E Reserved',
                  bits: '4 bits (fixed 1111)',
                  offset: 'Bits 0–3 (reserved)',
                  valueExample: '240.0.0.0 – 255.255.255.255',
                  description: 'Reserved for experimental/future use; `255.255.255.255` serves as the local Layer 3 limited broadcast destination.',
                  colorTone: 'rose',
                },
                {
                  name: 'CIDR Network Prefix',
                  bits: 'n bits (contiguous 1s)',
                  offset: 'Bits 0–(n−1)',
                  valueExample: '/26 (255.255.255.192)',
                  description: 'Under RFC 4632, any prefix length `/n` can mark the network boundary regardless of the first octet value.',
                  colorTone: 'cyan',
                },
                {
                  name: 'CIDR Subnet Bits',
                  bits: 's bits (borrowed)',
                  offset: 'Inside prefix bits',
                  valueExample: '2 borrowed bits (4 subnets)',
                  description: 'Host bits borrowed from a parent allocation to create `2^s` child subnets (for example, borrowing 2 bits from `/24` creates four `/26` blocks).',
                  colorTone: 'amber',
                },
                {
                  name: 'CIDR Host Identifier',
                  bits: '32 − n bits (0s in mask)',
                  offset: 'Bits n–31',
                  valueExample: '6 bits (62 usable hosts)',
                  description: 'All `0`s marks the network ID; all `1`s marks the directed broadcast; the remaining `2^(32−n) − 2` values assign to endpoints.',
                  colorTone: 'emerald',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Class', 'First Octet Range', 'Leading Bits', 'Default Mask', 'Purpose'],
            rows: [
              ['Class A', '`1–126` (`0`, `127` special)', '`0`', '`/8` (`255.0.0.0`)', 'Unicast (legacy large networks)'],
              ['Class B', '`128–191`', '`10`', '`/16` (`255.255.0.0`)', 'Unicast (legacy medium networks)'],
              ['Class C', '`192–223`', '`110`', '`/24` (`255.255.255.0`)', 'Unicast (legacy small networks)'],
              ['Class D', '`224–239`', '`1110`', 'N/A', 'IPv4 multicast groups'],
              ['Class E', '`240–255`', '`1111`', 'N/A', 'Reserved / limited broadcast'],
            ],
          },
          keyTakeaways: [
            'Classful boundaries rely on the first octet’s high-order bits (`0`, `10`, `110`, `1110`, `1111`); `127.0.0.0/8` is reserved for loopback.',
            'CIDR decouples prefix length from class rules, using contiguous `1` bits in the mask to define arbitrary subnet boundaries.',
          ],
        },
      ],
      equipmentDiagram: {
        id: 'ccna-ipv4-campus-diagram',
        title: 'Enterprise Branch IPv4 Subnetting & Client Verification Flow',
        caption: 'Hierarchical VLSM subnets terminate on the Distribution L3 switch SVIs while the WAN edge summarizes blocks and performs NAT toward public ISP space.',
        nodes: [
          { id: 'win', label: 'Windows / macOS', role: 'ipconfig /all | ifconfig', x: 78, y: 48, tone: 'cyan' },
          { id: 'lin', label: 'Linux Server', role: 'ip addr | ip route', x: 78, y: 212, tone: 'emerald' },
          { id: 'acc', label: 'Access Switch', role: 'VLAN 10/20/30 L2', x: 250, y: 130, tone: 'zinc' },
          { id: 'core', label: 'Dist. L3 Switch', role: 'SVI Gateways (VLSM)', x: 425, y: 130, tone: 'blue' },
          { id: 'edge', label: 'WAN Edge / NAT', role: 'Summary + RFC 1918 NAT', x: 602, y: 130, tone: 'amber' },
        ],
        links: [
          { fromId: 'win', toId: 'acc', label: '192.168.50.0/25', protocol: 'Ethernet / ARP', bidirectional: true },
          { fromId: 'lin', toId: 'acc', label: '192.168.50.224/28', protocol: 'Ethernet / ARP', bidirectional: true },
          { fromId: 'acc', toId: 'core', label: '802.1Q Trunk', protocol: 'VLANs 10–30', bidirectional: true },
          { fromId: 'core', toId: 'edge', label: '192.168.50.0/24', protocol: 'Summary Route', bidirectional: true },
        ],
      },
      keyTakeaways: [
        'The 20-byte RFC 791 header carries `TTL`, `Protocol`, `Header Checksum`, and 32-bit source/destination addresses.',
        'Bitwise ANDing an IP address with its subnet mask always yields the exact network ID.',
        'Memorizing the nine valid mask octet values (`0` to `255`) unlocks rapid CIDR and VLSM calculations.',
      ],
    },
    {
      id: 'ccna-ipv4-subnetting-vlsm-s2',
      heading: 'Fixed-Length Subnetting, Block Size & Host Math',
      summary:
        'Calculate network IDs, broadcast addresses, usable host ranges, and subnet counts across fourth-, third-, and second-octet boundaries.',
      content: [
        'Fixed-length subnetting divides a parent network into equal-sized child subnets by borrowing host bits. This part builds speed and precision using the block-size (magic number) method and compares `/30`, `/31`, and `/32` specialized masks.',
      ],
      lessons: [
        {
          id: 'ccna-ipv4-subnetting-vlsm-s2-l1',
          heading: 'Prefix Lengths, Block Size & Subnet Boundaries',
          summary: 'Find subnet increment, network ID, first/last usable host, and broadcast address in seconds.',
          content: [
            'The octet where the subnet mask is neither `255` nor `0` is called the interesting octet. Subtracting that mask octet from `256` yields the block size (also called the magic number)—the exact step between consecutive subnet network IDs inside that octet.',
            'With `s` borrowed subnet bits, you create `2^s` equal subnets. With `h = 32 − prefix` remaining host bits, each subnet holds `2^h` total addresses and `2^h − 2` usable host addresses because all-zero host bits denote the network ID and all-one host bits denote the directed broadcast address.',
          ],
          comparisonTable: {
            headers: ['Prefix', 'Dotted-Quad Mask', 'Block Size (4th Octet)', 'Total IPs', 'Usable Hosts'],
            rows: [
              ['`/24`', '`255.255.255.0`', '256 (1 in 3rd octet)', '256', '254'],
              ['`/25`', '`255.255.255.128`', '128', '128', '126'],
              ['`/26`', '`255.255.255.192`', '64', '64', '62'],
              ['`/27`', '`255.255.255.224`', '32', '32', '30'],
              ['`/28`', '`255.255.255.240`', '16', '16', '14'],
              ['`/29`', '`255.255.255.248`', '8', '8', '6'],
              ['`/30`', '`255.255.255.252`', '4', '4', '2'],
              ['`/31`', '`255.255.255.254`', '2', '2', '2 (RFC 3021 P2P)'],
              ['`/32`', '`255.255.255.255`', '1', '1', '1 (host route)'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Zero-Based Multiples Always Define Network IDs',
            body: 'Subnet IDs always start at `0` and step by the block size inside the interesting octet (for example, `0, 64, 128, 192` for `/26`). Broadcast is always one less than the next subnet ID.',
          },
          keyTakeaways: [
            'Block size equals `256 − interesting_mask_octet`.',
            'First usable host equals Network ID `+ 1`; last usable host equals Broadcast `− 1`.',
            'Standard subnets reserve two addresses (network ID and broadcast), leaving `2^h − 2` usable hosts.',
          ],
        },
        {
          id: 'ccna-ipv4-subnetting-vlsm-s2-l2',
          heading: 'Subnetting Inside the Fourth, Third & Second Octets',
          summary: 'Trace worked examples across /26, /20, and /18 masks without losing track of trailing octets.',
          content: [
            'The block-size method works identically in any octet: locate the interesting octet, compute multiples of `256 − mask_octet`, find the multiple at or just below the given address value, and zero out all octets to the right for the network ID. For the broadcast address, fill the interesting octet up to `(next_multiple − 1)` and set all octets to the right to `255`.',
            'Notice how quickly this avoids full 32-bit binary expansion. Consider `192.168.10.130/26` (4th octet interesting), `172.16.45.200/20` (3rd octet interesting), and `10.75.130.5/18` (3rd octet interesting).',
          ],
          comparisonTable: {
            headers: ['Given Host / Prefix', 'Mask & Block Size', 'Network ID', 'Usable Host Range', 'Broadcast'],
            rows: [
              ['`192.168.10.130/26`', '`255.255.255.192` (64 in 4th)', '`192.168.10.128`', '`.129` – `.190` (62 hosts)', '`192.168.10.191`'],
              ['`172.16.45.200/20`', '`255.255.240.0` (16 in 3rd)', '`172.16.32.0`', '`172.16.32.1` – `172.16.47.254` (4,094)', '`172.16.47.255`'],
              ['`10.75.130.5/18`', '`255.255.192.0` (64 in 3rd)', '`10.75.128.0`', '`10.75.128.1` – `10.75.191.254` (16,382)', '`10.75.191.255`'],
            ],
          },
          sequence: [
            {
              label: 'Solve 172.16.45.200/20 Mask',
              detail: 'The first 16 bits fill octets 1 and 2 (`255.255`). Four bits enter octet 3 (`128+64+32+16 = 240`), giving `255.255.240.0`.',
            },
            {
              label: 'Find Block Size & Range',
              detail: '`256 − 240 = 16`. Multiples of 16 in octet 3 are `0, 16, 32, 48`. Since `45` sits between `32` and `47`, the block spans `172.16.32.0` through `172.16.47.255`.',
            },
            {
              label: 'Derive First & Last Usable Host',
              detail: 'Add `1` to the network ID (`172.16.32.1`) and subtract `1` from broadcast (`172.16.47.254`). Addresses like `172.16.32.255` and `172.16.33.0` are valid usable hosts inside this `/20`.',
            },
          ],
          callout: {
            type: 'exam-trap',
            title: 'Dot-Zero and Dot-255 Are Valid Hosts Inside Larger Subnets',
            body: 'In `172.16.32.0/20`, addresses ending in `.0` or `.255` such as `172.16.33.0` or `172.16.32.255` are ordinary usable host IPs—not network or broadcast addresses—because their full 12-bit host portion is neither all zeros nor all ones.',
          },
          keyTakeaways: [
            'Always zero out octets right of the interesting octet for the network ID and set them to `255` for broadcast.',
            'Addresses ending in `.0` or `.255` can still be valid hosts whenever the prefix length is shorter than `/24`.',
          ],
        },
        {
          id: 'ccna-ipv4-subnetting-vlsm-s2-l3',
          heading: 'Point-to-Point Links (/30 vs. /31) & Host Routes (/32)',
          summary: 'Choose between traditional /30 links, RFC 3021 /31 point-to-point links, and /32 loopback or host routes.',
          content: [
            'A point-to-point router link requires only two IP addresses. Historically, engineers assigned a `/30` (`255.255.255.252`), which consumes four addresses (network ID, two usable hosts, broadcast) and wastes 50% of the allocation.',
            'RFC 3021 allows `/31` (`255.255.255.254`) on point-to-point links with no broadcast address required, doubling link density by letting both addresses serve as endpoints. Meanwhile, `/32` (`255.255.255.255`) represents a single exact host—commonly assigned to loopback interfaces (such as OSPF Router IDs) and single-host static routes.',
          ],
          comparisonTable: {
            headers: ['Prefix', 'Mask', 'Addresses Consumed', 'Primary Enterprise Use Case', 'Broadcast Used'],
            rows: [
              ['`/30`', '`255.255.255.252`', '4 (2 usable)', 'Universal point-to-point WAN/routed links', 'Yes (4th address)'],
              ['`/31`', '`255.255.255.254`', '2 (both usable)', 'RFC 3021 P2P links conserving IPv4 space', 'No'],
              ['`/32`', '`255.255.255.255`', '1 (exact host)', 'Router `Loopback0`, RID, exact-host route', 'No'],
            ],
          },
          keyTakeaways: [
            'Use `/30` when broad compatibility is required, or `/31` (RFC 3021) on modern IOS-XE P2P links to halve IPv4 consumption.',
            'A `/32` mask identifies exactly one IPv4 address with zero wasted overhead.',
          ],
        },
      ],
      keyTakeaways: [
        'Block size (`256 − mask_octet`) locates network and broadcast boundaries rapidly across any octet.',
        'Total hosts equal `2^h`, and standard usable hosts equal `2^h − 2`.',
        'RFC 3021 `/31` links eliminate the 50% waste of `/30` point-to-point subnets.',
      ],
    },
    {
      id: 'ccna-ipv4-subnetting-vlsm-s3',
      heading: 'VLSM Design & Route Summarization',
      summary:
        'Allocate variable-sized subnets from largest to smallest with zero overlap, reserve expansion room, and aggregate contiguous prefixes into summary routes.',
      content: [
        'Real campuses mix 100-host user floors with 2-host router links. Variable Length Subnet Masking (`VLSM`) lets every segment use the smallest mask that fits its host count, and route summarization reverses that process by collapsing contiguous subnets into a single routing entry.',
      ],
      lessons: [
        {
          id: 'ccna-ipv4-subnetting-vlsm-s3-l1',
          heading: 'VLSM Allocation Workflow (Largest to Smallest)',
          summary: 'Carve a single /24 block into six non-overlapping subnets matched to actual host demand.',
          content: [
            'With Fixed-Length Subnet Masking (`FLSM`), every subnet uses the largest required size, forcing a 2-host WAN link to consume the same `/25` as a 100-host office floor. VLSM solves this waste by assigning different prefix lengths drawn from the same parent address block.',
            'The golden rule of VLSM is strict descending order: sort all segment requirements from largest host count to smallest, round each up to the next power of two (including `+2` for network ID and broadcast), and assign sequentially from the start of the parent block so every subnet lands cleanly on its natural block boundary.',
          ],
          comparisonTable: {
            headers: ['Segment (Largest First)', 'Required Hosts', 'Subnet / Prefix', 'Subnet Mask', 'Usable Range', 'Broadcast'],
            rows: [
              ['Engineering LAN', '100', '`192.168.50.0/25`', '`255.255.255.128`', '`.1` – `.126` (126)', '`.127`'],
              ['Sales LAN', '50', '`192.168.50.128/26`', '`255.255.255.192`', '`.129` – `.190` (62)', '`.191`'],
              ['Voice VLAN', '25', '`192.168.50.192/27`', '`255.255.255.224`', '`.193` – `.222` (30)', '`.223`'],
              ['Server Mgmt', '12', '`192.168.50.224/28`', '`255.255.255.240`', '`.225` – `.238` (14)', '`.239`'],
              ['WAN P2P Link A', '2', '`192.168.50.240/30`', '`255.255.255.252`', '`.241` – `.242` (2)', '`.243`'],
              ['WAN P2P Link B', '2', '`192.168.50.244/30`', '`255.255.255.252`', '`.245` – `.246` (2)', '`.247`'],
              ['Spare Growth Block', 'Unassigned', '`192.168.50.248/29`', '`255.255.255.248`', '`.249` – `.254` (6)', '`.255`'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Check the Total Address Sum Before Configuring',
            body: 'In the `192.168.50.0/24` plan above, `128 + 64 + 32 + 16 + 4 + 4 + 8 = 256` addresses with zero overlap. Always verify that each subnet’s starting address is an exact multiple of its block size.',
          },
          keyTakeaways: [
            'Always sort VLSM requirements from largest host count to smallest before assigning addresses.',
            'Include network ID and broadcast (`+2`) when picking the prefix size: 14 needed hosts cannot fit in `/28` if future growth is expected—check whether `2^h − 2 >= required`.',
            'Keep contiguous unused power-of-two blocks at the tail for future expansion.',
          ],
        },
        {
          id: 'ccna-ipv4-subnetting-vlsm-s3-l2',
          heading: 'Preventing Overlap & Planning Growth Buffers',
          summary: 'Understand why power-of-two alignment matters and how allocating tiny subnets first fragments a block.',
          content: [
            'Allocating a small `/30` at the beginning of a `/24` (`192.168.50.0/30`) immediately breaks alignment for any `/25` (`0` and `128`), pushing the 100-host LAN up to `.128/25` and stranding `.4` through `.127` as fragmented chunks. Starting largest-first avoids stranding aligned power-of-two boundaries.',
            'In production designs, leave headroom rather than packing subnets to 99% capacity. If a branch floor currently hosts 28 devices, a `/27` (30 usable) leaves only two spare IPs; selecting a `/26` (62 usable) prevents emergency re-addressing when printers, access points, or laptops arrive.',
          ],
          sequence: [
            {
              label: 'Account for Gateway & Infrastructure IPs',
              detail: 'Count SVI gateways (plus `FHRP` VIPs and secondary standby IPs if HSRP/VRRP runs), APs, printers, and wireless controllers—not just user PCs.',
            },
            {
              label: 'Verify Block Alignment',
              detail: 'Confirm a `/26` begins on `0, 64, 128, 192`; a `/27` on multiples of `32`; and a `/28` on multiples of `16`.',
            },
            {
              label: 'Validate Zero Overlap Across Pairs',
              detail: 'Confirm each segment’s broadcast IP is strictly less than the next segment’s network ID.',
            },
          ],
          keyTakeaways: [
            'Allocating small subnets at the front of a block fragments natural power-of-two boundaries.',
            'Include router gateways and `FHRP` virtual IPs when calculating required usable hosts.',
          ],
        },
        {
          id: 'ccna-ipv4-subnetting-vlsm-s3-l3',
          heading: 'Route Summarization (Supernetting)',
          summary: 'Collapse contiguous subnets into one concise summary prefix by matching leading binary bits.',
          content: [
            'Route summarization (CIDR aggregation or supernetting) combines multiple contiguous prefixes into a single shorter-mask entry to shrink routing tables and isolate topology churn. Routers build an exact summary by writing the component addresses in binary and counting how many leading bits stay identical across every prefix.',
            'Consider four branch subnets: `10.10.16.0/24`, `10.10.17.0/24`, `10.10.18.0/24`, and `10.10.19.0/24`. The first two octets (`10.10`) match completely (16 bits). In the third octet, `16`–`19` share the top 6 bits (`000100`), giving a total summary length of `16 + 6 = 22` bits: `10.10.16.0/22` (`255.255.252.0`).',
          ],
          comparisonTable: {
            headers: ['Component Prefix', '3rd Octet Binary', 'First 6 Bits Match?', 'Covered by 10.10.16.0/22'],
            rows: [
              ['`10.10.16.0/24`', '`000100` `00`', 'Yes', 'Yes'],
              ['`10.10.17.0/24`', '`000100` `01`', 'Yes', 'Yes'],
              ['`10.10.18.0/24`', '`000100` `10`', 'Yes', 'Yes'],
              ['`10.10.19.0/24`', '`000100` `11`', 'Yes', 'Yes'],
              ['`10.10.20.0/24`', '`000101` `00`', 'No (6th bit flips)', 'No — requires `/21` covering `.16`–`.23`'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Never Advertise Prefixes Outside Your Ownership',
            body: 'Summarizing `10.10.16.0/24` through `10.10.20.0/24` as `10.10.16.0/21` automatically sweeps in `.21.0/24`, `.22.0/24`, and `.23.0/24`. If another router owns `.21.0/24`, routers still forward traffic there by Longest Prefix Match—unless `.21.0/24` goes down, creating a loop or blackhole.',
          },
          keyTakeaways: [
            'Count identical leading bits across all prefixes to find the summary mask length.',
            'An exact summary covers exactly `2^k` contiguous equal-sized subnets starting on an aligned multiple of `2^k`.',
          ],
        },
      ],
      keyTakeaways: [
        'VLSM eliminates wasted space by fitting each segment to the smallest aligned power-of-two block, assigned largest-first.',
        'Checking that every subnet’s start IP is divisible by its block size prevents accidental overlaps.',
        'Route summarization counts identical leading binary bits to produce the shortest exact covering prefix.',
      ],
    },
    {
      id: 'ccna-ipv4-subnetting-vlsm-s4',
      heading: 'Special IPv4 Scopes & Client OS Verification',
      summary:
        'Distinguish private RFC 1918, public, loopback, APIPA, and CGNAT address blocks, and verify live IPv4 parameters across Windows, macOS, and Linux.',
      content: [
        'Not every IPv4 prefix may be routed on the global Internet. This part maps every special-purpose scope required by CCNA objective 1.7 and teaches the exact native commands for inspecting IPv4 settings on Windows, macOS, and Linux clients (objective 1.10).',
      ],
      lessons: [
        {
          id: 'ccna-ipv4-subnetting-vlsm-s4-l1',
          heading: 'Private (RFC 1918), Public, Loopback, APIPA & CGNAT Ranges',
          summary: 'Identify every reserved IPv4 range, its governing RFC, and whether it is routable on the public Internet.',
          content: [
            'RFC 1918 reserves three private IPv4 ranges for internal networks so organizations can reuse addressing locally without consuming scarce global IPv4 space. Public ISP routers drop RFC 1918 destinations, meaning internal hosts require Network Address Translation (`NAT` / `PAT`) to reach the Internet.',
            'Beyond RFC 1918, several special scopes appear frequently on CCNA exams: `127.0.0.0/8` tests the local TCP/IP stack (loopback), `169.254.0.0/16` provides link-local autoconfiguration (`APIPA`, RFC 3927) when DHCP fails, and `100.64.0.0/10` (RFC 6598) supports carrier-grade NAT (`CGNAT`) between ISP subscribers and provider NAT gateways without colliding with customer RFC 1918 space.',
          ],
          comparisonTable: {
            headers: ['Scope / Name', 'Prefix / CIDR', 'Address Range', 'RFC', 'Internet Routable'],
            rows: [
              ['Private (RFC 1918, A)', '`10.0.0.0/8`', '`10.0.0.0` – `10.255.255.255`', 'RFC 1918', 'No (NAT required)'],
              ['Private (RFC 1918, B)', '`172.16.0.0/12`', '`172.16.0.0` – `172.31.255.255`', 'RFC 1918', 'No (NAT required)'],
              ['Private (RFC 1918, C)', '`192.168.0.0/16`', '`192.168.0.0` – `192.168.255.255`', 'RFC 1918', 'No (NAT required)'],
              ['Shared / CGNAT', '`100.64.0.0/10`', '`100.64.0.0` – `100.127.255.255`', 'RFC 6598', 'ISP internal only'],
              ['Link-Local / `APIPA`', '`169.254.0.0/16`', '`169.254.0.0` – `169.254.255.255`', 'RFC 3927', 'No (single link only)'],
              ['Loopback', '`127.0.0.0/8`', '`127.0.0.0` – `127.255.255.255`', 'RFC 6890', 'No (host-internal)'],
              ['Multicast', '`224.0.0.0/4`', '`224.0.0.0` – `239.255.255.255`', 'RFC 5771', 'Group-scoped'],
              ['Reserved / Broadcast', '`240.0.0.0/4`', '`240.0.0.0` – `255.255.255.255`', 'RFC 6890', 'No'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: '172.32.0.1 Is Public, Not Private',
            body: 'The RFC 1918 `/12` block ends strictly at `172.31.255.255`. Addresses like `172.15.255.1` and `172.32.0.1` are globally routable public IPv4 addresses—and `100.64.0.0/10` ends at `100.127.255.255` (`100.128.0.1` is public).',
          },
          keyTakeaways: [
            'Memorize exact RFC 1918 boundaries: `10.0.0.0/8`, `172.16.0.0/12` (`.16`–`.31`), and `192.168.0.0/16`.',
            '`169.254.0.0/16` (`APIPA`) signals failed DHCP discovery and cannot traverse a router.',
            '`100.64.0.0/10` lets ISPs run `CGNAT` without colliding with customer RFC 1918 subnets.',
          ],
        },
        {
          id: 'ccna-ipv4-subnetting-vlsm-s4-l2',
          heading: 'Verifying IPv4 Parameters on Windows',
          summary: 'Inspect adapter IP, mask, default gateway, DNS, DHCP lease timing, and route table on Windows hosts.',
          content: [
            'On Windows endpoints (Command Prompt or PowerShell), `ipconfig` prints a concise summary showing the IPv4 address, subnet mask, and default gateway per active adapter. Running `ipconfig /all` expands that view to expose the adapter MAC (`Physical Address`), `DHCP Enabled` status, DHCP server IP, lease timestamps, and DNS server list.',
            'To verify how Windows makes forwarding decisions, use `route print` (or PowerShell `Get-NetRoute`) to inspect the `0.0.0.0/0` default route and metric, and `arp -a` to confirm whether Layer 2 MAC resolution completed for the default gateway.',
          ],
          comparisonTable: {
            headers: ['Windows Command', 'Parameters Exposed', 'Typical Troubleshooting Check'],
            rows: [
              ['`ipconfig`', 'IPv4, subnet mask, default gateway', 'Quick check for missing gateway or `169.254.x.x`'],
              ['`ipconfig /all`', 'MAC, DHCP server, lease times, DNS, host name', 'Verify correct DHCP server vs. rogue server'],
              ['`ipconfig /release` & `/renew`', 'Drops and re-requests DHCPv4 lease', 'Force fresh lease after VLAN or scope fix'],
              ['`route print`', 'Local IPv4 routing table and gateway metrics', 'Spot conflicting dual-NIC default routes'],
              ['`arp -a`', 'IPv4-to-MAC neighbor cache', 'Confirm default gateway MAC resolves'],
            ],
          },
          keyTakeaways: [
            'Use `ipconfig /all`—not plain `ipconfig`—whenever you need DNS servers, MAC address, or DHCP server identity.',
            'Pair `ipconfig /all` with `arp -a` and `route print` to verify both gateway reachability and route selection.',
          ],
        },
        {
          id: 'ccna-ipv4-subnetting-vlsm-s4-l3',
          heading: 'Verifying IPv4 Parameters on macOS & Linux',
          summary: 'Use modern iproute2 commands on Linux and native BSD/networksetup tools on macOS.',
          content: [
            'Modern Linux distributions use the `iproute2` suite instead of deprecated `net-tools` utilities (`ifconfig`, `route`). Run `ip addr` (short: `ip a`) to view interface state, MAC address, CIDR prefix length (for example, `192.168.50.15/25`), and scope; run `ip route` (short: `ip r`) to inspect the default gateway; and run `nmcli device show` on NetworkManager systems to read DNS and gateway fields together.',
            'On macOS, `ifconfig en0` displays the interface status, hexadecimal netmask (such as `0xffffff80` for `/25`), broadcast, and MAC address. For clean scripting or quick checks, macOS also offers `ipconfig getifaddr en0`, `networksetup -getinfo Wi-Fi` (shows subnet mask, router, and IPv4 mode), and `netstat -rn` for the routing table.',
          ],
          comparisonTable: {
            headers: ['Parameter', 'Windows', 'Linux (Modern)', 'macOS'],
            rows: [
              ['IP & mask/prefix', '`ipconfig /all`', '`ip addr show`', '`ifconfig en0` / `networksetup -getinfo`'],
              ['Default gateway', '`ipconfig` / `route print`', '`ip route show`', '`netstat -rn` / `route get default`'],
              ['DNS servers', '`ipconfig /all`', '`nmcli dev show` / `resolvectl status`', '`scutil --dns` / `networksetup -getdnsservers`'],
              ['ARP cache', '`arp -a`', '`ip neigh show`', '`arp -a`'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'macOS Hexadecimal Subnet Masks',
            body: 'macOS `ifconfig` renders IPv4 masks in hexadecimal: `0xffffff00` equals `/24` (`255.255.255.0`), `0xffffff80` equals `/25` (`255.255.255.128`), and `0xffffffc0` equals `/26` (`255.255.255.192`). Convert each byte pair (`ff` = `255`, `c0` = `192`).',
          },
          keyTakeaways: [
            'On Linux, prefer `ip addr`, `ip route`, and `ip neigh` over legacy `ifconfig` and `arp`.',
            'On macOS, remember that `ifconfig` outputs netmasks in hexadecimal (`0xffffff00` = `/24`).',
          ],
        },
      ],
      keyTakeaways: [
        'Keep RFC 1918 (`10/8`, `172.16/12`, `192.168/16`), `APIPA` (`169.254/16`), loopback (`127/8`), and `CGNAT` (`100.64/10`) scopes sharply separated.',
        'Match each client OS with its native inspection tools: Windows `ipconfig /all`, Linux `ip addr` / `ip route`, and macOS `ifconfig` / `networksetup`.',
      ],
    },
    {
      id: 'ccna-ipv4-subnetting-vlsm-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Follow a structured client-to-router diagnostic checklist and resolve overlapping VLSM subnets, APIPA fallbacks, mask mismatches, and summary leaks.',
      content: [
        'Most day-one IPv4 outages come down to one mismatched bit in a mask, an invalid host address, a missing DHCP relay, or an overlapping prefix. This final part walks through systematic verification and five high-yield failure modes tied directly to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-ipv4-subnetting-vlsm-s5-l1',
          heading: 'Diagnostic Workflow: Client Host to IOS-XE Router',
          summary: 'Isolate whether an IPv4 outage lives on the client stack, local VLAN ARP, gateway mask, or upstream routing.',
          content: [
            'Begin at the failing endpoint before editing any router config. Confirm the interface holds a valid unicast IP (not `169.254.x.x`), correct prefix/mask, and default gateway belonging to the same subnet. Next, test `127.0.0.1` to confirm the local TCP/IP stack functions, then ping the default gateway IP to verify Layer 2 VLAN membership and ARP.',
            'Once the client checks out, pivot to the IOS-XE gateway and run `show ip interface brief` (checking both `Status` and `Protocol` are `up/up`), `show ip interface <int>` (verifying exact mask and helper addresses), and `show ip route` (ensuring return subnets exist).',
          ],
          sequence: [
            {
              label: 'Verify Endpoint IP & Mask',
              detail: 'Run `ipconfig /all` (Windows), `ip addr` (Linux), or `ifconfig` (macOS) to rule out `APIPA` or a typo in IP, mask, or gateway (Part 4).',
            },
            {
              label: 'Test Stack & Local Gateway',
              detail: 'Ping `127.0.0.1` (local stack), then ping the default gateway IP, and inspect `arp -a` / `ip neigh` to verify MAC resolution.',
            },
            {
              label: 'Audit IOS-XE Gateway State',
              detail: 'Run `show ip interface brief` and `show ip route` on the router or L3 switch to verify `up/up` state, exact CIDR mask, and return path.',
            },
            {
              label: 'Test Remote & DNS Resolution',
              detail: 'Ping a remote IP first to separate routing from DNS, then test hostname lookup (`nslookup` or `dig`) if IP pings succeed.',
            },
          ],
          keyTakeaways: [
            'Always isolate client IP/mask/ARP (`169.254.x.x`, gateway ping) before changing router routing configuration.',
            'Separating raw IP `ping` from hostname DNS lookups immediately narrows Layer 3 vs. application-service failures.',
          ],
        },
        {
          id: 'ccna-ipv4-subnetting-vlsm-s5-l2',
          heading: 'Asymmetric Subnet Masks & Same-Subnet ARP Failures',
          summary: 'Understand why two hosts with different masks on one VLAN can break bidirectionally or work only one way.',
          content: [
            'Suppose Host A has `192.168.50.10/25` (`192.168.50.0`–`.127`) and Host B has `192.168.50.130/24` (`192.168.50.0`–`.255`) plugged into the same VLAN. Host B bitwise-ANDs `192.168.50.10` with `/24`, believes Host A is local, and sends an ARP Request straight across Layer 2.',
            'Host A, however, bitwise-ANDs `192.168.50.130` with `/25`, sees a different network (`192.168.50.128` vs. `192.168.50.0`), and sends its return reply to the default gateway instead of ARPing directly. Traffic fails silently unless the router hairpins it or masks are aligned.',
          ],
          keyTakeaways: [
            'Every host and gateway interface in the same VLAN must share the exact same subnet mask.',
            'Mismatched masks produce deceptive symptoms where one host ARPs directly while the other forwards to its default gateway.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Overlapping VLSM Subnets Trigger IOS-XE Overlap Rejection',
          triggerCondition: 'Configuring `192.168.50.130 255.255.255.128` on `Gi0/1` when `Gi0/0` already holds `192.168.50.1 255.255.255.0` (or `192.168.50.129/26` overlapping `192.168.50.190/25`).',
          behavior: 'IOS-XE prints `% 192.168.50.128 overlaps with GigabitEthernet0/0` and refuses to apply the IP address because two routed interfaces cannot own overlapping Layer 3 subnets (see Part 3).',
          remediation: 'Re-check VLSM block boundaries so every assigned subnet is strictly contiguous and non-overlapping, then fix the oversized mask on the existing interface first.',
          relatedProtocol: 'VLSM / IOS-XE (Part 3)',
        },
        {
          title: 'Client Self-Assigns APIPA (169.254.x.x/16) After DHCP Failure',
          triggerCondition: 'Endpoint fails to receive a DHCPv4 Offer (wrong VLAN, missing `ip helper-address`, or down DHCP server) and completes RFC 3927 link-local probing.',
          behavior: 'Windows/macOS (and NetworkManager fallback) assigns an address inside `169.254.1.0`–`169.254.254.255` with mask `255.255.0.0` and no default gateway (see Part 4), blocking all off-subnet connectivity.',
          remediation: 'Verify switchport VLAN assignment, check `ip helper-address` on the L3 gateway, confirm DHCP pool exhaustion/availability, and renew with `ipconfig /renew` or client equivalent.',
          relatedProtocol: 'APIPA / DHCP (Part 4)',
        },
        {
          title: 'Subnet Mask Mismatch Breaks Intra-VLAN Communication',
          triggerCondition: 'One endpoint or gateway interface on VLAN 10 is misconfigured as `/24` while sibling devices use `/25` (for example, `192.168.50.10/25` talking to `192.168.50.130/24`).',
          behavior: 'The `/24` host considers the target local and sends ARP directly, while the `/25` host bitwise-ANDs the peer as remote and routes replies via its gateway (see Parts 1 and 2), producing timeouts or asymmetric hairpinning.',
          remediation: 'Compare `ipconfig /all`, `ip addr`, and `show ip interface` across the subnet and align every device on the single intended prefix length.',
          relatedProtocol: 'CIDR / ARP (Parts 1 & 2)',
        },
        {
          title: 'Network or Broadcast Address Assigned as Usable Host IP',
          triggerCondition: 'Configuring `192.168.50.127/25` or `192.168.50.128/26` on a router interface or static client host.',
          behavior: 'IOS-XE rejects the command with `Bad mask /25 for address 192.168.50.127` because all host bits are `1` (broadcast) or `0` (network ID) (see Part 2). Static host OSes that bypass validation drop traffic or cause broadcast anomalies.',
          remediation: 'Recalculate the block size (`256 − mask_octet`) and assign only addresses strictly between Network ID `+ 1` and Broadcast `− 1` (except RFC 3021 `/31` links and `/32` loopbacks).',
          relatedProtocol: 'Subnet Math (Part 2)',
        },
        {
          title: 'Imprecise Summary Route Leaks Unowned Subnets',
          triggerCondition: 'Summarizing `10.10.16.0/24` through `10.10.20.0/24` as `10.10.16.0/21` when another site owns `10.10.21.0/24`–`10.10.23.0/24`.',
          behavior: 'The `/21` covers all eight `/24` subnets (`.16`–`.23`, see Part 3). Whenever the remote site’s more specific `/24` fails, traffic destined for `.21.0/24` routes into the wrong branch and blackholes.',
          remediation: 'Advertise exact power-of-two summaries (`10.10.16.0/22` plus `10.10.20.0/24`) and install a `Null0` discard route only for owned unallocated sub-blocks.',
          relatedProtocol: 'Summarization (Part 3)',
        },
      ],
      keyTakeaways: [
        'Use client verification tools first to eliminate `APIPA`, invalid masks, and wrong gateways before escalating to routing checks.',
        'Every `% overlaps with` and `Bad mask` error traces directly to violated VLSM alignment or network/broadcast boundaries.',
        'Keep summary routes strictly aligned to owned power-of-two address blocks.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-ipv4-ios-ip-address',
      title: 'Configure IPv4 Interface Address',
      mode: 'Interface Config',
      syntax: 'ip address <ipv4-address> <subnet-mask>',
      purpose:
        'Assign a Layer 3 IPv4 address and contiguous dotted-quad subnet mask to a routed interface or VLAN SVI and bring it administratively up.',
      exampleConfig: `R1(config)# interface GigabitEthernet0/0
R1(config-if)# description Engineering LAN Gateway
R1(config-if)# ip address 192.168.50.1 255.255.255.128
R1(config-if)# no shutdown`,
      sampleOutput: `%LINK-3-UPDOWN: Interface GigabitEthernet0/0, changed state to up
%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/0, changed state to up`,
      annotations: [
        { token: '192.168.50.1', explanation: 'First usable host IP inside 192.168.50.0/25 acting as the subnet default gateway.' },
        { token: '255.255.255.128', explanation: 'Dotted-quad equivalent of /25 (block size 128, 126 usable hosts).' },
        { token: 'no shutdown', explanation: 'Enables the router interface administratively (router ports default to shutdown).' },
      ],
    },
    {
      id: 'cmd-ccna-ipv4-show-ip-int-br',
      title: 'Verify Interface IPv4 Status Summary',
      mode: 'Privileged EXEC',
      syntax: 'show ip interface brief',
      purpose:
        'Display a compact one-line-per-interface table showing assigned IPv4 addresses, configuration method, Layer 1 Status, and Layer 2 Protocol state.',
      exampleConfig: `R1# show ip interface brief`,
      sampleOutput: `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     192.168.50.1    YES NVRAM  up                    up
GigabitEthernet0/1     192.168.50.129  YES manual up                    up
GigabitEthernet0/2     192.168.50.241  YES manual up                    up
Loopback0              10.255.0.1      YES manual up                    up`,
      annotations: [
        { token: 'Status', explanation: 'Physical / Layer 1 state (`administratively down` means `shutdown` is configured).' },
        { token: 'Protocol', explanation: 'Data-link / Layer 2 line protocol state; must be `up/up` to install the connected route.' },
        { token: 'Method', explanation: 'Shows `manual` (CLI), `NVRAM` (startup-config), or `DHCP`.' },
      ],
    },
    {
      id: 'cmd-ccna-ipv4-win-ipconfig',
      title: 'Windows Client IPv4 Verification (Host Shell)',
      mode: 'Privileged EXEC',
      syntax: 'ipconfig /all',
      purpose:
        'Run in Windows Command Prompt or PowerShell to inspect full IPv4 addressing, subnet mask, default gateway, MAC address, DHCP server, and DNS servers.',
      exampleConfig: `C:\\> ipconfig /all`,
      sampleOutput: `Ethernet adapter Ethernet0:
   Description . . . . . . . . . . . : Intel(R) Ethernet Connection
   Physical Address. . . . . . . . . : 00-1A-2B-3C-4D-5E
   DHCP Enabled. . . . . . . . . . . : Yes
   IPv4 Address. . . . . . . . . . . : 192.168.50.15(Preferred)
   Subnet Mask . . . . . . . . . . . : 255.255.255.128
   Default Gateway . . . . . . . . . : 192.168.50.1
   DHCP Server . . . . . . . . . . . : 192.168.50.226
   DNS Servers . . . . . . . . . . . : 192.168.50.227`,
      annotations: [
        { token: '/all', explanation: 'Expands standard ipconfig output to show MAC, DHCP server, lease times, and DNS.' },
        { token: '255.255.255.128', explanation: 'Confirms client received the /25 subnet mask matching the gateway SVI.' },
        { token: '192.168.50.1', explanation: 'Default gateway used whenever destination IP lies outside 192.168.50.0/25.' },
      ],
    },
    {
      id: 'cmd-ccna-ipv4-linux-ip',
      title: 'Linux IPv4 Address & Route Verification (Host Shell)',
      mode: 'Privileged EXEC',
      syntax: 'ip addr show [<dev>] && ip route show',
      purpose:
        'Run on a Linux host shell (iproute2 suite) to inspect assigned CIDR prefixes, link state, MAC address, and default gateway routing.',
      exampleConfig: `$ ip addr show eth0
$ ip route show`,
      sampleOutput: `2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP
    link/ether 00:1a:2b:3c:4d:5f brd ff:ff:ff:ff:ff:ff
    inet 192.168.50.228/28 brd 192.168.50.239 scope global eth0
default via 192.168.50.225 dev eth0 proto static metric 100
192.168.50.224/28 dev eth0 proto kernel scope link src 192.168.50.228 metric 100`,
      annotations: [
        { token: 'inet 192.168.50.228/28', explanation: 'Shows IPv4 address with CIDR prefix length and calculated broadcast `.239`.' },
        { token: 'default via 192.168.50.225', explanation: 'Confirms active default gateway route pointing out `eth0`.' },
      ],
    },
    {
      id: 'cmd-ccna-ipv4-macos-ifconfig',
      title: 'macOS IPv4 Verification (Host Shell)',
      mode: 'Privileged EXEC',
      syntax: 'ifconfig <interface> | ipconfig getifaddr <interface> | networksetup -getinfo <service>',
      purpose:
        'Run in macOS Terminal to inspect interface IP, hexadecimal netmask, broadcast, MAC address, and configured router/DNS service settings.',
      exampleConfig: `$ ifconfig en0
$ networksetup -getinfo Wi-Fi`,
      sampleOutput: `en0: flags=8863<UP,BROADCAST,SMART,RUNNING,SIMPLEX,MULTICAST> mtu 1500
	ether a4:83:e7:12:34:56
	inet 192.168.50.140 netmask 0xffffffc0 broadcast 192.168.50.191
DHCP Configuration
IP address: 192.168.50.140
Subnet mask: 255.255.255.192
Router: 192.168.50.129`,
      annotations: [
        { token: '0xffffffc0', explanation: 'Hexadecimal representation of `255.255.255.192` (`/26`, block size `64`).' },
        { token: 'broadcast 192.168.50.191', explanation: 'Confirms upper boundary of `192.168.50.128/26`.' },
        { token: 'networksetup -getinfo', explanation: 'Prints decimal netmask and default router IP cleanly for the named service.' },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-ipv6-addressing',
      targetTitle: 'IPv6 Addressing, Address Types, Modified EUI-64 & Neighbor Discovery',
      relationship: 'interacts-with',
      explanation:
        'Most enterprise campuses run IPv4 and IPv6 side by side (dual-stack), comparing 32-bit VLSM subnetting against 64-bit IPv6 interface prefixes.',
      examScenario:
        'An exam question contrasts the 20-byte IPv4 header checksum and RFC 1918 private blocks with the 40-byte IPv6 header and ULA `FC00::/7`.',
    },
    {
      targetTopicId: 'ccna-routing-table-static',
      targetTitle: 'IPv4/IPv6 Routing Table & Static Routing',
      relationship: 'depends-on',
      explanation:
        'Static routing, connected routes, and Longest Prefix Match rely directly on valid CIDR prefix lengths and exact summarization boundaries.',
      examScenario:
        'Configuring a single summary static route (`10.10.16.0 255.255.252.0`) collapses four contiguous `/24` branch routes without leaking neighbors.',
    },
    {
      targetTopicId: 'ccna-nat-pat',
      targetTitle: 'NAT & PAT Translation',
      relationship: 'interacts-with',
      explanation:
        'RFC 1918 private subnets cannot route across the public Internet, requiring NAT/PAT at the WAN edge to translate inside local to global public addresses.',
      examScenario:
        'A branch running `192.168.50.0/24` loses Internet access when NAT omits the new VLSM subnet from its matching ACL.',
    },
    {
      targetTopicId: 'ccna-dhcp-dns-ntp',
      targetTitle: 'DHCP, DNS & NTP Services',
      relationship: 'interacts-with',
      explanation:
        'DHCPv4 dynamically leases IPv4 addresses, masks, gateways, and DNS servers; if unreachable, endpoints fall back to `169.254.0.0/16` (`APIPA`).',
      examScenario:
        'A Windows client running `ipconfig /all` reports `169.254.44.19` with mask `255.255.0.0` and no gateway, pinpointing failed DHCP reachability.',
    },
  ],
  labGuide: {
    title: 'Enterprise Branch VLSM Implementation & Client Verification',
    estimatedMinutes: 30,
    difficulty: 'Intermediate',
    topologyPresetId: 'enarsi-l3-core',
    objectives: [
      'Implement a non-overlapping VLSM plan carved from `192.168.50.0/24` across router interfaces and loopbacks.',
      'Configure an exact summary route (`10.10.16.0/22`) representing four contiguous `/24` subnets.',
      'Verify IP parameters, subnet masks, and default gateways on simulated router and host interfaces.',
    ],
    devices: [
      {
        name: 'R1',
        role: 'Branch Gateway Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (192.168.50.1/25)', 'Gi2 (192.168.50.129/26)', 'Gi3 (192.168.50.241/30)'],
      },
      {
        name: 'R2',
        role: 'WAN Core Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (192.168.50.242/30)', 'Lo16–Lo19 (10.10.16–19.1/24)'],
      },
      {
        name: 'PC1',
        role: 'Client Endpoint (Engineering)',
        platform: 'Windows / Linux Host',
        interfaces: ['eth0 (192.168.50.15/25, GW 192.168.50.1)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Assign Non-Overlapping VLSM Interfaces on R1',
        instruction: 'Configure `Gi1` for Engineering (`/25`), `Gi2` for Sales (`/26`), and `Gi3` for the WAN P2P link (`/30`).',
        cliHint: 'ip address 192.168.50.1 255.255.255.128 | 192.168.50.129 255.255.255.192 | 192.168.50.241 255.255.255.252',
        verificationCommand: 'show ip interface brief',
        expectedResult: 'All three interfaces report `up/up` with non-overlapping connected routes in `show ip route`.',
      },
      {
        stepNumber: 2,
        title: 'Configure Loopbacks & Exact Summary Route',
        instruction: 'Create `10.10.16.1/24` through `10.10.19.1/24` on R2 and point a single summary static route `10.10.16.0/22` from R1 toward `192.168.50.242`.',
        cliHint: 'ip route 10.10.16.0 255.255.252.0 192.168.50.242',
        verificationCommand: 'show ip route 10.10.18.1',
        expectedResult: 'R1 matches `10.10.16.0/22` via `192.168.50.242` and pings all four loopbacks.',
      },
      {
        stepNumber: 3,
        title: 'Audit Client OS Parameters & Gateway Reachability',
        instruction: 'Check `PC1` IP, mask, and gateway using `ipconfig /all` (Windows), `ip addr` / `ip route` (Linux), or `ifconfig` (macOS), then ping `192.168.50.1`.',
        cliHint: 'ip addr && ip route && ping 192.168.50.1',
        verificationCommand: 'ip neigh show',
        expectedResult: 'Client displays `/25` (`255.255.255.128`), default gateway `192.168.50.1`, and a resolved ARP/neighbor entry for the gateway.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom: 'IOS-XE rejects `ip address 192.168.50.129 255.255.255.192` on `Gi2` with an overlap warning.',
        rootCause: '`Gi1` was configured with `255.255.255.0` (`/24`) instead of `255.255.255.128` (`/25`), claiming the entire `192.168.50.0`–`.255` range.',
        fix: 'Update `Gi1` to `ip address 192.168.50.1 255.255.255.128`, then reapply the `/26` address to `Gi2`.',
      },
      {
        symptom: 'A client PC cannot reach remote networks and reports IP `169.254.82.14` with no default gateway.',
        rootCause: 'DHCP discovery failed, triggering RFC 3927 `APIPA` self-assignment.',
        fix: 'Confirm the switchport is on the right VLAN, verify DHCP server reachability / `ip helper-address`, and run `ipconfig /renew`.',
      },
      {
        symptom: 'Hosts in `192.168.50.10/25` cannot reach `192.168.50.140/24` on the same VLAN cleanly.',
        rootCause: 'Asymmetric subnet masks (`/25` vs. `/24`) make one host ARP directly while the other routes to the gateway.',
        fix: 'Align every host and gateway interface on the segment to the single planned prefix length.',
      },
    ],
  },
};
