import type { Topic } from '@/types/curriculum';

export const ccnaIpv6AddressingTopic: Topic = {
  id: 'ccna-ipv6-addressing',
  certId: 'ccna-200-301',
  domainId: 'ccna-d1',
  blueprintCode: '1.4',
  title: 'IPv6 Addressing, Address Types, Modified EUI-64 & Neighbor Discovery',
  subtitle:
    '40-Byte Fixed Header, RFC 5952 Compression, Unicast/Anycast/Multicast Scopes, Modified EUI-64, SLAAC & ICMPv6 NDP',
  summary:
    'Master IPv6 fundamentals for CCNA 200-301 (exam objectives 1.8 and 1.9): decode the streamlined 40-byte RFC 8200 header, compress and expand 128-bit addresses per RFC 5952, classify Global Unicast, Unique Local, Link-Local, Anycast, and Multicast scopes, compute Modified EUI-64 interface IDs, and trace SLAAC, DAD, and ICMPv6 Neighbor Discovery (RS/RA/NS/NA).',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 55,
  protocolTags: ['IPv6', 'Fundamentals', 'Routing', 'Troubleshooting'],
  rfcReferences: [
    'RFC 4193',
    'RFC 4291',
    'RFC 4861',
    'RFC 4862',
    'RFC 5952',
    'RFC 8200',
  ],
  officialDocs: [
    {
      title: 'RFC 8200 — Internet Protocol, Version 6 (IPv6) Specification',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc8200',
      note: 'Defines the 40-byte fixed IPv6 header, Next Header chaining, and extension header processing.',
    },
    {
      title: 'RFC 4291 — IP Version 6 Addressing Architecture',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc4291',
      note: 'Specifies unicast, anycast, multicast prefixes, solicited-node multicast, and Modified EUI-64 generation.',
    },
    {
      title: 'RFC 4861 — Neighbor Discovery for IP version 6 (IPv6)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc4861',
      note: 'Defines ICMPv6 RS, RA, NS, NA messages, Hop Limit 255 rule, and link-layer address options.',
    },
    {
      title: 'RFC 5952 — A Recommendation for IPv6 Address Text Representation',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc5952',
      note: 'Standardizes lowercase hex, leading-zero suppression, and canonical `::` compression.',
    },
    {
      title: 'IPv6 Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipv6/configuration/xe-17/ip6-xe-17-book.html',
      note: 'Reference for enabling `ipv6 unicast-routing`, static/EUI-64 addresses, and NDP verification.',
    },
    {
      title: 'CCNA (200-301) Exam Topics Blueprint v1.1',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Domain 1 objectives 1.8 (IPv6 prefix configuration/verification) and 1.9 (IPv6 address types).',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Dual-Stack Campus Router / L3 Switch (Catalyst 9300)',
      roleInDomain: 'Runs `ipv6 unicast-routing`, advertises `/64` prefixes and default gateway info via ICMPv6 Router Advertisements (RA), and routes Global Unicast traffic.',
      protocolExchange: 'Listens on `FF02::2` (all-routers), transmits periodic RAs to `FF02::1`, and resolves neighbors via NS/NA over solicited-node multicast.',
      failureImpact: 'Omitting `ipv6 unicast-routing` suppresses RA generation completely, leaving SLAAC hosts without prefixes or a default gateway.',
    },
    {
      equipmentType: 'L2 Access Switch (Catalyst 9200)',
      roleInDomain: 'Forwards IPv6 Ethernet frames (`EtherType 0x86DD`) and optionally snoops MLDv1/v2 joins to curb multicast flooding.',
      protocolExchange: 'Propagates link-local multicast NDP frames (`FF02::1`, `FF02::2`, `FF02::1:FFXX:XXXX`) inside the VLAN broadcast domain.',
      failureImpact: 'Misconfigured MLD snooping or RA Guard on the wrong port drops legitimate RAs and breaks neighbor resolution.',
    },
    {
      equipmentType: 'IPv6 Client Endpoints (Windows, macOS, Linux)',
      roleInDomain: 'Auto-generate a Link-Local address (`FE80::/64`), run DAD, listen for RAs, and build Global Unicast addresses via SLAAC or DHCPv6.',
      protocolExchange: 'Emit RS to `FF02::2`, probe uniqueness with NS from `::`, and cache neighbor MACs from NA packets.',
      failureImpact: 'Non-`/64` prefixes advertised in an RA prevent SLAAC endpoints from deriving a valid host address.',
    },
    {
      equipmentType: 'DHCPv6 Server (Optional Stateful / Stateless)',
      roleInDomain: 'Supplies DNS servers and domains (`O` flag stateless) or stateful IPv6 leases (`M` flag) alongside NDP.',
      protocolExchange: 'Listens on `FF02::1:2` for client Solicit/Request packets relayed or received on-link.',
      failureImpact: 'If RA sets `M=1` or `O=1` without a reachable DHCPv6 server, clients miss leases or DNS configuration.',
    },
  ],
  prerequisites: ['ccna-ipv4-subnetting-vlsm', 'ccna-cabling-interfaces-switching'],
  relatedTopicIds: [
    'ccna-routing-table-static',
    'ccna-dhcp-dns-ntp',
    'ccna-layer2-wireless-security',
    'ccna-ipv4-acls',
  ],
  sections: [
    {
      id: 'ccna-ipv6-addressing-s1',
      heading: 'IPv6 Architecture, Header Format & Notation Rules',
      summary:
        'Dissect the 40-byte fixed IPv6 header and apply canonical RFC 5952 hexadecimal compression and expansion rules.',
      content: [
        'IPv6 expands address space from 32 bits to 128 bits (`2^128` addresses) while simplifying packet forwarding through a fixed 40-byte header. This part compares the RFC 8200 header against IPv4 and builds exact fluency with leading-zero omission and double-colon compression.',
      ],
      lessons: [
        {
          id: 'ccna-ipv6-addressing-s1-l1',
          heading: 'The 40-Byte IPv6 Fixed Header (RFC 8200)',
          summary: 'Trace all eight fields of the fixed 40-byte IPv6 header and see why routers process it faster than IPv4.',
          content: [
            'RFC 8200 replaces the variable 20–60 byte IPv4 header with a rigid 40-byte base header containing just eight fields. Even though 128-bit source and destination addresses occupy 32 of those 40 bytes, removing the Header Checksum, Header Length (`IHL`), and in-header fragmentation fields slashes per-hop router work.',
            'Optional features—such as Hop-by-Hop options, Routing, Fragmentation, and IPsec AH/ESP—move into chained Extension Headers identified by the `Next Header` byte. Crucially, IPv6 routers never fragment transit packets; sources discover Path MTU (`PMTUD`) and fragment at the originating host when necessary.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-ipv6-fixed-header',
              title: 'IPv6 Fixed Header (40 Bytes, RFC 8200)',
              subtitle: 'Eight fixed wire fields totaling 320 bits (40 bytes); optional extensions chain via Next Header',
              encapsulationStack: [
                'Ethernet II (EtherType 0x86DD)',
                'IPv6 Fixed Header (40 B, RFC 8200)',
              ],
              totalOverheadBytes: '40 bytes (fixed base header; extension headers chained via Next Header)',
              fields: [
                {
                  name: 'Version',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 0–3',
                  valueExample: '6',
                  description: 'IP version number (`6` for IPv6). Routers drop packets with mismatched version numbers.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Traffic Class',
                  bits: '8 bits',
                  offset: 'Byte 0 bit 4 – Byte 1 bit 3',
                  valueExample: '0x00 (DSCP 0, ECN 0)',
                  description: 'Carries the 6-bit DSCP QoS marking plus 2-bit ECN congestion flag, matching IPv4’s DSCP/ECN byte.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Flow Label',
                  bits: '20 bits',
                  offset: 'Byte 1 bit 4 – Byte 3 bit 7',
                  valueExample: '0x3A19F',
                  description: 'Identifies packets belonging to the same flow so routers can maintain consistent ECMP hashing without peeking into Layer 4 headers.',
                  colorTone: 'violet',
                },
                {
                  name: 'Payload Length',
                  bits: '16 bits',
                  offset: 'Bytes 4–5',
                  valueExample: '32',
                  description: 'Length in octets strictly following the 40-byte fixed header (includes extension headers and upper-layer payload; excludes the base 40 B).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Next Header',
                  bits: '8 bits',
                  offset: 'Byte 6',
                  valueExample: '58 (ICMPv6) / 6 (TCP) / 17 (UDP)',
                  description: 'Points either to the next Extension Header (e.g., `44` Fragment, `43` Routing) or the Layer 4 protocol (`58` ICMPv6, `6` TCP, `17` UDP, `89` OSPF).',
                  colorTone: 'amber',
                },
                {
                  name: 'Hop Limit',
                  bits: '8 bits',
                  offset: 'Byte 7',
                  valueExample: '255 (NDP) / 64 (Host)',
                  description: 'Replaces IPv4 `TTL`. Decremented by `1` per L3 hop; reaching `0` triggers discard and ICMPv6 Time Exceeded. NDP mandates `255` on receipt.',
                  colorTone: 'rose',
                },
                {
                  name: 'Source Address',
                  bits: '128 bits',
                  offset: 'Bytes 8–23',
                  valueExample: '2001:db8:10::10',
                  description: '128-bit originating IPv6 address (`::` is used temporarily during DAD before an address is confirmed unique).',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination Address',
                  bits: '128 bits',
                  offset: 'Bytes 24–39',
                  valueExample: 'ff02::1:ff00:20',
                  description: '128-bit recipient IPv6 address used by routers for Longest Prefix Match or link-local multicast delivery.',
                  colorTone: 'blue',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Feature', 'IPv4 Header (RFC 791)', 'IPv6 Header (RFC 8200)'],
            rows: [
              ['Base Header Size', '20–60 bytes (variable via `IHL`)', '40 bytes (fixed; extensions chained)'],
              ['Ethernet EtherType', '`0x0800`', '`0x86DD`'],
              ['Layer 3 Checksum', '16-bit header checksum (recomputed per hop)', 'Removed (relies on L2 FCS & L4 checksum)'],
              ['Loop Prevention Field', '`TTL` (8 bits)', '`Hop Limit` (8 bits)'],
              ['Payload Identifier', '`Protocol` (8 bits)', '`Next Header` (8 bits)'],
              ['Fragmentation', 'Source or transit routers', 'Originating host only (Extension Header `44`)'],
              ['Length Field', '`Total Length` (includes header)', '`Payload Length` (excludes 40 B base header)'],
            ],
          },
          keyTakeaways: [
            'IPv6 uses `EtherType 0x86DD` and a fixed 40-byte header with 8 fields.',
            '`Payload Length` excludes the 40-byte fixed header, whereas IPv4 `Total Length` includes its 20-byte header.',
            'IPv6 eliminates the Layer 3 checksum and forbids transit-router fragmentation.',
          ],
        },
        {
          id: 'ccna-ipv6-addressing-s1-l2',
          heading: 'Hexadecimal Format, Leading-Zero Omission & `::` Compression (RFC 5952)',
          summary: 'Shorten and expand 128-bit IPv6 addresses deterministically following RFC 5952 canonical rules.',
          content: [
            'An IPv6 address consists of 128 bits split into eight 16-bit groups called hextets (quartets), separated by colons and written as four hexadecimal digits each (for example, `2001:0db8:0000:0000:0000:ff00:0042:8329`). Each hex digit represents 4 bits, so 32 hex characters equal 128 bits.',
            'Two abbreviation rules keep addresses readable: first, drop leading zeros inside any hextet (leaving at least one `0` if the hextet is `0000`); never drop trailing zeros (`0042` becomes `42`, whereas `ff00` stays `ff00`). Second, replace the single longest contiguous run of two or more all-zero hextets with a double colon (`::`). Using `::` more than once is illegal because receivers could not tell how many zero hextets each `::` represents.',
          ],
          comparisonTable: {
            headers: ['Full Expanded Address (8 Hextets)', 'Canonical RFC 5952 Form', 'Rule Applied'],
            rows: [
              ['`2001:0db8:0000:0000:0000:ff00:0042:8329`', '`2001:db8::ff00:42:8329`', 'Drop leading zeros; compress 3 zero hextets'],
              ['`2001:0db8:0000:0000:0001:0000:0000:0001`', '`2001:db8::1:0:0:1`', 'Tie of two runs of 2 zeros: compress leftmost'],
              ['`2001:0db8:0000:0001:0001:0001:0001:0001`', '`2001:db8:0:1:1:1:1:1`', 'Do not compress a single `:0:` hextet'],
              ['`0000:0000:0000:0000:0000:0000:0000:0001`', '`::1`', 'Loopback address (7 zero hextets compressed)'],
              ['`0000:0000:0000:0000:0000:0000:0000:0000`', '`::`', 'Unspecified address (all 8 zero hextets)'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'RFC 5952 Lowercase & Single-Zero Discipline',
            body: 'RFC 5952 recommends lowercase hexadecimal letters (`a`–`f`), prohibits using `::` to replace a single all-zero hextet, and breaks equal-length zero-run ties in favor of the leftmost run. IOS-XE accepts uppercase on input and displays compressed uppercase or lowercase consistently depending on command.',
          },
          keyTakeaways: [
            'Never drop trailing zeros inside a hextet (`0d00` compresses to `d00`, never `d`).',
            'Use `::` at most once per IPv6 address; count visible hextets and subtract from `8` to expand back.',
          ],
        },
      ],
      equipmentDiagram: {
        id: 'ccna-ipv6-campus-diagram',
        title: 'Dual-Stack Campus IPv6 & Neighbor Discovery Architecture',
        caption: 'Hosts form `FE80::/64` link-locals, send RS to `FF02::2`, receive RAs from `FF02::1`, and optionally contact DHCPv6 on `FF02::1:2`.',
        nodes: [
          { id: 'host', label: 'IPv6 Host', role: 'SLAAC / DAD / FE80::', x: 78, y: 130, tone: 'cyan' },
          { id: 'sw', label: 'Access Switch', role: 'EtherType 0x86DD / MLD', x: 245, y: 130, tone: 'zinc' },
          { id: 'rtr', label: 'Gateway Router', role: 'ipv6 unicast-routing', x: 425, y: 48, tone: 'blue' },
          { id: 'dhcp', label: 'DHCPv6 Server', role: 'FF02::1:2 (O / M Flags)', x: 425, y: 212, tone: 'emerald' },
          { id: 'isp', label: 'IPv6 ISP Core', role: 'GUA 2001:db8::/48', x: 602, y: 48, tone: 'violet' },
        ],
        links: [
          { fromId: 'host', toId: 'sw', label: 'NS/NA + RS/RA', protocol: 'ICMPv6 (NH 58)', bidirectional: true },
          { fromId: 'sw', toId: 'rtr', label: 'RS -> FF02::2 | RA -> FF02::1', protocol: 'NDP', bidirectional: true },
          { fromId: 'sw', toId: 'dhcp', label: 'Solicit / Reply (M/O)', protocol: 'UDP 546/547', bidirectional: true },
          { fromId: 'rtr', toId: 'isp', label: 'Global Unicast', protocol: '2000::/3', bidirectional: true },
        ],
      },
      keyTakeaways: [
        'IPv6 pairs a simplified 40-byte header with 128-bit addressing written as eight 16-bit hextets.',
        'Drop leading zeros only and use `::` once for the longest contiguous zero run (RFC 5952).',
      ],
    },
    {
      id: 'ccna-ipv6-addressing-s2',
      heading: 'IPv6 Address Types & Scopes',
      summary:
        'Classify Global Unicast, Unique Local, Link-Local, Anycast, and Multicast groups including solicited-node multicast derivation.',
      content: [
        'IPv6 drops broadcast completely and replaces it with targeted multicast groups while assigning every interface multiple concurrent unicast scopes. This part maps every required prefix range for CCNA objective 1.9.',
      ],
      lessons: [
        {
          id: 'ccna-ipv6-addressing-s2-l1',
          heading: 'Unicast Scopes: Global Unicast, Unique Local & Link-Local',
          summary: 'Separate routable GUA space (`2000::/3`), internal ULA (`FC00::/7`), and mandatory Link-Local (`FE80::/10`).',
          content: [
            'Global Unicast Addresses (`GUA`, `2000::/3`, spanning `2000::` to `3fff:ffff:...`) are globally unique, Internet-routable IPv6 addresses analogous to public IPv4. A standard enterprise `/64` GUA splits cleanly into a 48-bit Global Routing Prefix (assigned by ISP/RIR), a 16-bit Subnet ID (65,536 subnets inside one site), and a 64-bit Interface ID.',
            'Unique Local Addresses (`ULA`, `fc00::/7`, RFC 4193) serve private internal routing without global Internet reachability; in practice organizations generate prefixes inside `fd00::/8` by appending a 40-bit pseudo-random Global ID to avoid merger collisions. Link-Local Addresses (`LLA`, `fe80::/10`, always assigned as `fe80::/64`) are mandatory on every IPv6 interface, stay strictly on a single Layer 2 link (routers never forward them), and carry routing protocol next hops and NDP messages.',
          ],
          comparisonTable: {
            headers: ['Unicast Type', 'Reserved Prefix', 'Typical Operational Prefix', 'Routability / Scope'],
            rows: [
              ['Global Unicast (GUA)', '`2000::/3` (`2000`–`3fff`)', '`/48` site, `/64` LAN subnet', 'Globally routable on Internet'],
              ['Unique Local (ULA)', '`fc00::/7` (`fc00`–`fdff`)', '`fd00::/8` + 40-bit random ID', 'Private enterprise only (not Internet)'],
              ['Link-Local (LLA)', '`fe80::/10` (`fe80`–`febf`)', '`fe80::/64` on every interface', 'Single L2 link only (non-routable)'],
              ['Loopback', '`::1/128`', '`::1`', 'Local host stack only'],
              ['Unspecified', '`::/128`', '`::` (also `::/0` default route)', 'Source address before DAD / DHCPv6'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'RFC 3849 Documentation Prefix `2001:db8::/32`',
            body: 'Examples across Cisco guides, RFCs, and CCNA exams frequently use `2001:db8::/32` inside `2000::/3` because it is permanently reserved for documentation and examples.',
          },
          keyTakeaways: [
            'Memorize the three core unicast prefixes: GUA `2000::/3`, ULA `fc00::/7` (locally `fd00::/8`), and Link-Local `fe80::/10`.',
            'Every IPv6-enabled interface automatically acquires a `fe80::/64` Link-Local address even before any GUA is configured.',
          ],
        },
        {
          id: 'ccna-ipv6-addressing-s2-l2',
          heading: 'Anycast Addresses & IPv6 Multicast Groups (`FF00::/8`)',
          summary: 'Understand Anycast routing, key well-known multicast addresses, and solicited-node multicast derivation.',
          content: [
            'An Anycast address is syntactically indistinguishable from a unicast address (drawn from the same `2000::/3` or `fe80::/10` pools) and configured on multiple devices—for instance, distributed DNS servers or the Subnet-Router Anycast (all zeros in the 64-bit host ID). The routing protocol delivers each packet solely to the topologically closest interface.',
            'Because IPv6 has no broadcast, one-to-many and neighbor discovery traffic uses Multicast (`ff00::/8`). The fourth hex digit denotes scope (`2` = link-local, `5` = site-local, `e` = global). Every unicast interface automatically joins its own solicited-node multicast group (`ff02::1:ffXX:XXXX/104`), copying the last 24 bits (last six hex characters) of its unicast address so NDP only wakes hosts that actually share those trailing bits.',
          ],
          comparisonTable: {
            headers: ['Multicast Address', 'Group Name / Purpose', 'Key Protocol Using It'],
            rows: [
              ['`ff02::1`', 'All-nodes link-local', 'Router Advertisements (RA), replaces broadcast'],
              ['`ff02::2`', 'All-routers link-local', 'Router Solicitations (RS)'],
              ['`ff02::5` / `ff02::6`', 'OSPFv3 all routers / DRs', 'OSPFv3 hellos and LSUs'],
              ['`ff02::9`', 'RIPng routers', 'RIPng updates'],
              ['`ff02::a`', 'EIGRPv6 routers', 'EIGRP for IPv6 hellos/updates'],
              ['`ff02::1:2`', 'All DHCPv6 servers & relays', 'DHCPv6 Solicit / Request'],
              ['`ff02::1:ffXX:XXXX`', 'Solicited-node multicast (`/104`)', 'ICMPv6 NS / DAD (last 24 bits of unicast)'],
            ],
          },
          sequence: [
            {
              label: 'Take Target Unicast Address',
              detail: 'Start with a host address such as `2001:db8:cafe:1:21a:2bff:fe3c:4d5e` (or `2001:db8:10::20`).',
            },
            {
              label: 'Extract Trailing 24 Bits (6 Hex Digits)',
              detail: 'Copy the final 6 hex digits: `3c:4d5e` (for `::20`, pad with zeros to get `00:0020`).',
            },
            {
              label: 'Append to `ff02::1:ff` Prefix',
              detail: 'Combine to produce `ff02::1:ff3c:4d5e` (and `ff02::1:ff00:20` for `::20`). On Ethernet, the destination MAC becomes `33-33-` plus the last 32 bits (`33-33-ff-3c-4d-5e`).',
            },
          ],
          keyTakeaways: [
            'Anycast uses normal unicast ranges and delivers packets to the nearest matching node.',
            'Memorize `ff02::1` (all-nodes), `ff02::2` (all-routers), `ff02::1:2` (DHCPv6), and `ff02::1:ffXX:XXXX` (solicited-node).',
            'IPv6 multicast maps to Ethernet MAC `33-33-XX-XX-XX-XX` using the final 32 bits of the IPv6 group.',
          ],
        },
      ],
      keyTakeaways: [
        'IPv6 replaces broadcast with targeted link-local multicast (`ff02::1`, `ff02::2`, `ff02::1:ffXX:XXXX`).',
        'Solicited-node multicast copies the trailing 24 bits of every unicast address.',
      ],
    },
    {
      id: 'ccna-ipv6-addressing-s3',
      heading: 'Interface IDs, Modified EUI-64 & IOS-XE Addressing',
      summary:
        'Derive 64-bit Modified EUI-64 interface IDs from 48-bit MAC addresses and configure IPv6 routing and addressing on Cisco IOS-XE.',
      content: [
        'Inside a standard `/64` subnet, the lower 64 bits form the Interface Identifier (`IID`). Hosts and routers can assign the IID statically, generate a random privacy identifier, or derive it deterministically from the Ethernet MAC via Modified EUI-64.',
      ],
      lessons: [
        {
          id: 'ccna-ipv6-addressing-s3-l1',
          heading: 'Modified EUI-64 Algorithm & U/L Bit Inversion (RFC 4291)',
          summary: 'Convert any 48-bit IEEE MAC address into a 64-bit IPv6 Interface ID by inserting `fffe` and flipping the 7th bit.',
          content: [
            'Modified EUI-64 stretches a 48-bit Ethernet MAC address into a 64-bit IPv6 Interface ID using two exact transformations defined in RFC 4291. First, split the MAC in half between the 24-bit `OUI` and the 24-bit vendor extension and insert `fffe` (16 bits) in the middle.',
            'Second, invert the 7th bit from the left—the Universal/Local (`U/L`) bit inside the very first byte (binary weight `2`, hex mask `0x02`). Because IEEE sets `U/L = 0` for globally burned-in MACs, IPv6 flips it to `1` to signify universal scope inside Modified EUI-64.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-ipv6-eui64-layout',
              title: 'Modified EUI-64 Interface ID Layout (64 Bits, RFC 4291)',
              subtitle: 'Transformation of a 48-bit Ethernet MAC (`00:1A:2B:3C:4D:5E`) into a 64-bit IPv6 Interface ID (`021a:2bff:fe3c:4d5e`)',
              encapsulationStack: [
                'Ethernet II Burned-In MAC (48 bits)',
                'IPv6 Address Bits 64–127 (64-bit Interface ID)',
              ],
              totalOverheadBytes: '8 bytes (64-bit lower half of a /64 IPv6 address)',
              fields: [
                {
                  name: 'First MAC Byte (U/L Flipped)',
                  bits: '8 bits',
                  offset: 'Bits 0–7 (Byte 0)',
                  valueExample: '02 (from 00 after flipping bit 6)',
                  description: 'Copy MAC byte 0 and invert bit 6 (the 7th bit from MSB, XOR `0x02`). Example: `0x00` (`0000 0000`) becomes `0x02` (`0000 0010`); `0xAA` (`1010 1010`) becomes `0xA8` (`1010 1000`).',
                  colorTone: 'rose',
                },
                {
                  name: 'Remaining OUI Bytes',
                  bits: '16 bits',
                  offset: 'Bits 8–23 (Bytes 1–2)',
                  valueExample: '1a:2b',
                  description: 'Bytes 1 and 2 of the original 24-bit IEEE Organizationally Unique Identifier (`OUI`), copied unchanged.',
                  colorTone: 'blue',
                },
                {
                  name: 'Inserted Padding High Byte',
                  bits: '8 bits',
                  offset: 'Bits 24–31 (Byte 3)',
                  valueExample: '0xFF',
                  description: 'Fixed high byte of the 16-bit `fffe` filler inserted between OUI and NIC-specific vendor bytes.',
                  colorTone: 'amber',
                },
                {
                  name: 'Inserted Padding Low Byte',
                  bits: '8 bits',
                  offset: 'Bits 32–39 (Byte 4)',
                  valueExample: '0xFE',
                  description: 'Fixed low byte of the 16-bit `fffe` filler indicating IEEE 48-bit MAC expansion to 64 bits.',
                  colorTone: 'amber',
                },
                {
                  name: 'NIC Vendor Bytes',
                  bits: '24 bits',
                  offset: 'Bits 40–63 (Bytes 5–7)',
                  valueExample: '3c:4d:5e',
                  description: 'Final three bytes of the Ethernet MAC address copied unchanged to form the end of the 64-bit IID.',
                  colorTone: 'emerald',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Source 48-Bit MAC', 'Byte 0 XOR `0x02`', 'Expanded EUI-64 IID', 'RFC 5952 Form With `2001:db8:10::/64`'],
            rows: [
              ['`00:1a:2b:3c:4d:5e`', '`00 -> 02` (`0000 0010`)', '`021a:2bff:fe3c:4d5e`', '`2001:db8:10:0:21a:2bff:fe3c:4d5e`'],
              ['`aa:bb:cc:11:22:33`', '`aa -> a8` (`1010 1000`)', '`a8bb:ccff:fe11:2233`', '`2001:db8:10:0:a8bb:ccff:fe11:2233`'],
              ['`34:56:78:9a:bc:de`', '`34 -> 36` (`0011 0110`)', '`3656:78ff:fe9a:bcde`', '`2001:db8:10:0:3656:78ff:fe9a:bcde`'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Fast Hex Digit Flip Shortcut for the 7th Bit',
            body: 'Only the second hex digit of byte 0 changes when flipping the 7th bit (XOR `2`). Pairs swap straight across: `0↔2`, `1↔3`, `4↔6`, `5↔7`, `8↔a`, `9↔b`, `c↔e`, `d↔f`.',
          },
          keyTakeaways: [
            'Insert `fffe` directly after the 6th hex character (3rd byte) of the MAC address.',
            'Invert the 7th bit from the left (second hex digit XOR `0x2`): remember `0` becomes `2`, `4` becomes `6`, and `a` becomes `8`.',
          ],
        },
        {
          id: 'ccna-ipv6-addressing-s3-l2',
          heading: 'IOS-XE IPv6 Configuration & Privacy Addresses',
          summary: 'Enable IPv6 forwarding, assign static, EUI-64, or link-local addresses, and note client privacy extensions.',
          content: [
            'Cisco IOS-XE routers disable IPv6 packet forwarding and Router Advertisement generation by default. Configuring `ipv6 unicast-routing` in global configuration mode activates both routing and RA broadcasts on every interface that carries an IPv6 address.',
            'On an interface, you have four common options: assign a full static GUA (`ipv6 address 2001:db8:10::1/64`), derive the IID via EUI-64 (`ipv6 address 2001:db8:10::/64 eui-64`), set an easy-to-remember static Link-Local (`ipv6 address fe80::1 link-local`), or run `ipv6 enable` to auto-generate only an EUI-64 Link-Local address without a GUA. Modern client OSes prefer RFC 8981 random temporary privacy addresses for outbound Internet traffic instead of embedding their real MAC inside EUI-64.',
          ],
          comparisonTable: {
            headers: ['IOS-XE Configuration Command', 'Effect on Interface', 'Typical Device Role'],
            rows: [
              ['`ipv6 unicast-routing`', 'Enables IPv6 forwarding & RA sending', 'Every IPv6 router / L3 switch'],
              ['`ipv6 address 2001:db8:10::1/64`', 'Static GUA + auto EUI-64 LLA', 'Gateways, servers, loopbacks'],
              ['`ipv6 address 2001:db8:10::/64 eui-64`', 'GUA using MAC-derived IID + auto LLA', 'Campus routers / exam tasks'],
              ['`ipv6 address fe80::1 link-local`', 'Overrides auto LLA with clean gateway ID', 'Redundant/readable next-hop gateways'],
              ['`ipv6 enable`', 'Enables IPv6 with LLA only (no GUA)', 'Unnumbered point-to-point / routing links'],
            ],
          },
          keyTakeaways: [
            'Without `ipv6 unicast-routing`, an IOS-XE router acts like an IPv6 host and never forwards packets or sends RAs.',
            'Configuring any static or EUI-64 GUA automatically generates a Link-Local address (`fe80::/64`).',
          ],
        },
      ],
      keyTakeaways: [
        'Modified EUI-64 inserts `fffe` between OUI and vendor bytes and flips the 7th bit (XOR `0x02` on byte 0).',
        'IOS-XE requires `ipv6 unicast-routing` globally before routing IPv6 or emitting Router Advertisements.',
      ],
    },
    {
      id: 'ccna-ipv6-addressing-s4',
      heading: 'Neighbor Discovery Protocol (NDP), SLAAC & DAD',
      summary:
        'Replace ARP with ICMPv6 NS/NA messages, configure host provisioning via RA flags (`M`, `O`, `A`), and trace Duplicate Address Detection.',
      content: [
        'Neighbor Discovery Protocol (`NDP`, RFC 4861) replaces IPv4 ARP, ICMP Redirects, and router discovery using five ICMPv6 message types (`Next Header = 58`). Every NDP packet enforces `Hop Limit = 255` on receipt so off-link attackers cannot spoof local neighbors.',
      ],
      lessons: [
        {
          id: 'ccna-ipv6-addressing-s4-l1',
          heading: 'ICMPv6 Neighbor Solicitation (NS) & Advertisement (NA)',
          summary: 'Inspect the RFC 4861 NS/NA header replacing IPv4 ARP and trace neighbor cache states.',
          content: [
            'When Host A wants the Layer 2 MAC address of `2001:db8:10::1`, it transmits an ICMPv6 Neighbor Solicitation (`Type 135`) to the target’s solicited-node multicast address (`ff02::1:ff00:1`)—never flooding every host on the subnet like IPv4 ARP. Only hosts matching the last 24 bits process the frame and verify `Hop Limit == 255`.',
            'The target replies with a unicast Neighbor Advertisement (`Type 136`) containing its MAC address inside Option Type `2` (Target Link-Layer Address Option). In the fixed header, NA sets the `S` (Solicited) flag when answering an NS, routers set `R`, and `O` (Override) tells receivers to overwrite cached MAC entries.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-icmpv6-ns-na-header',
              title: 'ICMPv6 Neighbor Solicitation / Advertisement Header (24 B + Options, RFC 4861)',
              subtitle: 'Shared fixed layout for Type 135 (NS) and Type 136 (NA); R/S/O flags apply to NA and remain zeroed in NS',
              encapsulationStack: [
                'Ethernet II (EtherType 0x86DD)',
                'IPv6 Header (40 B, Next Header 58, Hop Limit 255)',
                'ICMPv6 NS / NA Header (24 B fixed + Options, RFC 4861)',
              ],
              totalOverheadBytes: '24 bytes fixed (+ 8 bytes typical link-layer address option = 32 bytes)',
              fields: [
                {
                  name: 'Type',
                  bits: '8 bits',
                  offset: 'Byte 0',
                  valueExample: '135 (NS) / 136 (NA)',
                  description: 'Identifies ICMPv6 Neighbor Solicitation (`135`) or Neighbor Advertisement (`136`).',
                  colorTone: 'blue',
                },
                {
                  name: 'Code',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '0',
                  description: 'Always set to `0` by senders and checked by receivers.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '0x9C41',
                  description: 'Mandatory ICMPv6 checksum computed over the IPv6 pseudo-header plus the entire ICMPv6 message.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Router Flag (R)',
                  bits: '1 bit',
                  offset: 'Byte 4, bit 0',
                  valueExample: '1 (router NA) / 0 (NS)',
                  description: 'In NA (`136`), indicates the sender is a router (used to detect router-to-host role changes). Always `0` in NS (`135`).',
                  colorTone: 'amber',
                },
                {
                  name: 'Solicited Flag (S)',
                  bits: '1 bit',
                  offset: 'Byte 4, bit 1',
                  valueExample: '1 (reply to NS)',
                  description: 'In NA (`136`), marks a response triggered by an NS (always `0` for multicast unsolicited NA or DAD). Always `0` in NS (`135`).',
                  colorTone: 'amber',
                },
                {
                  name: 'Override Flag (O)',
                  bits: '1 bit',
                  offset: 'Byte 4, bit 2',
                  valueExample: '1 (overwrite cache)',
                  description: 'In NA (`136`), instructs receivers to replace an existing neighbor cache MAC entry with the new address. Always `0` in NS (`135`).',
                  colorTone: 'amber',
                },
                {
                  name: 'Reserved',
                  bits: '29 bits',
                  offset: 'Byte 4 bit 3 – Byte 7 bit 7',
                  valueExample: '0',
                  description: 'Unused bits set to `0` on transmit and ignored on receipt (all 32 bits of Bytes 4–7 are reserved in NS).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Target Address',
                  bits: '128 bits',
                  offset: 'Bytes 8–23',
                  valueExample: '2001:db8:10::1',
                  description: 'IPv6 address being resolved (NS) or advertised (NA). Must never be a multicast address.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Options (SLLAO / TLLAO)',
                  bits: 'Variable (64 bits typical)',
                  offset: 'Bytes 24+',
                  valueExample: 'Type 1 or 2, Len 1 (8 B), MAC',
                  description: 'Type `1` carries Source Link-Layer Address (NS); Type `2` carries Target Link-Layer Address (NA), formatted in 8-byte units.',
                  colorTone: 'violet',
                },
              ],
            },
          ],
          sequence: [
            {
              label: 'Host Sends Neighbor Solicitation (Type 135)',
              detail: 'Target `2001:db8:10::1` maps to solicited-node multicast `ff02::1:ff00:1`; NS includes the sender’s MAC in `SLLAO` (Type `1`) and `Hop Limit = 255`.',
            },
            {
              label: 'Target Verifies Hop Limit & Replies (Type 136)',
              detail: 'Matching host checks `Hop Limit == 255`, caches sender MAC, and unicasts NA (`S=1, O=1`, `R=1` if router) with its own MAC in `TLLAO` (Type `2`).',
            },
            {
              label: 'Neighbor Cache Transitions',
              detail: 'Entry moves from `INCMP` (Incomplete) to `REACH` (Reachable), then ages to `STALE`, `DELAY`, and `PROBE` before eviction (`show ipv6 neighbors`).',
            },
          ],
          keyTakeaways: [
            'NS (`Type 135`) and NA (`Type 136`) replace IPv4 ARP using solicited-node multicast instead of broadcast.',
            'Receivers silently drop any NS or NA whose IPv6 `Hop Limit` is not exactly `255`.',
          ],
        },
        {
          id: 'ccna-ipv6-addressing-s4-l2',
          heading: 'Router Solicitation (RS), Router Advertisement (RA) & Provisioning Flags',
          summary: 'Control SLAAC vs. stateless/stateful DHCPv6 by decoding ICMPv6 Type 133/134 messages and `M`/`O`/`A` flags.',
          content: [
            'When an IPv6 endpoint boots, it sends an ICMPv6 Router Solicitation (`RS`, `Type 133`) to `ff02::2` (all-routers) asking immediately for network parameters rather than waiting for the next periodic timer. Every router with `ipv6 unicast-routing` responds with a Router Advertisement (`RA`, `Type 134`, default every 200 seconds on IOS-XE) sent to `ff02::1`, carrying the router’s `fe80::` link-local IP (which becomes the client’s default gateway), the `/64` prefix, and three key flags.',
            'The `A` (Autonomous) flag enables SLAAC self-addressing; the `O` (Other) flag tells clients to ask DHCPv6 (`ff02::1:2`) for DNS servers and domain options; and the `M` (Managed) flag instructs clients to fetch a stateful IPv6 address lease directly from DHCPv6.',
          ],
          comparisonTable: {
            headers: ['Provisioning Mode', '`A` Flag', '`O` Flag', '`M` Flag', 'Source of Address / DNS'],
            rows: [
              ['SLAAC Only', '`1`', '`0`', '`0`', 'Prefix from RA + self-generated IID; DNS via RDNSS'],
              ['SLAAC + Stateless DHCPv6', '`1`', '`1`', '`0`', 'Address from RA/SLAAC; DNS/options from DHCPv6'],
              ['Stateful DHCPv6', '`0`', '`1` (or `0`)', '`1`', 'Address lease AND DNS from DHCPv6 server; GW from RA'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Stateful DHCPv6 Still Requires Router Advertisements',
            body: 'DHCPv6 never assigns a default gateway IP. Even when `M=1` and `A=0` (stateful DHCPv6), clients still rely on the Router Advertisement’s source Link-Local address (`fe80::...`) to install their IPv6 default route.',
          },
          keyTakeaways: [
            'RS (`Type 133`) targets `ff02::2`; RA (`Type 134`) advertises to `ff02::1` (or unicasts back to the requester).',
            'The `M`, `O`, and `A` flags in the RA decide whether hosts run SLAAC alone, stateless DHCPv6, or stateful DHCPv6.',
          ],
        },
        {
          id: 'ccna-ipv6-addressing-s4-l3',
          heading: 'SLAAC & Duplicate Address Detection (DAD)',
          summary: 'Follow how hosts validate uniqueness of every new Link-Local or GUA address before entering service.',
          content: [
            'Before using any newly assigned unicast address (whether static, EUI-64, SLAAC, or DHCPv6), IPv6 treats the address as tentative and runs Duplicate Address Detection (`DAD`, RFC 4862). The node sends an ICMPv6 Neighbor Solicitation (`Type 135`) whose `Source Address` is `::` (unspecified) and whose `Target Address` is the tentative IP, sent to that IP’s solicited-node multicast group.',
            'If another host on the link already owns that IP, it answers with a Neighbor Advertisement (`Type 136`) to `ff02::1`, marking the newcomer’s address as `DUPLICATE` (`[DUP]` in Cisco output) and halting use. If no reply arrives within the DAD timer (typically 1 second), the address transitions to `preferred` and enters normal operation.',
          ],
          sequence: [
            {
              label: 'Assign Tentative Address',
              detail: 'Host builds `fe80::...` (or SLAAC `/64` prefix + IID) and marks it `TEN` (tentative), blocking normal traffic.',
            },
            {
              label: 'Emit DAD Neighbor Solicitation',
              detail: 'Host transmits NS (`Type 135`) from `::` targeting its own IP via `ff02::1:ffXX:XXXX` (`Hop Limit = 255`).',
            },
            {
              label: 'Await Silence or Conflict NA',
              detail: 'Zero response marks the IP unique/preferred; receiving an NA (`Type 136`) flags `DUPLICATE` (`[DUP]`).',
            },
          ],
          keyTakeaways: [
            'DAD uses an NS (`Type 135`) sourced from `::` sent to the candidate IP’s solicited-node multicast group.',
            'Silence means success; an incoming NA flags `[DUP]` and disables the conflicting address.',
          ],
        },
      ],
      keyTakeaways: [
        'NDP comprises RS (`133`), RA (`134`), NS (`135`), NA (`136`), and Redirect (`137`), all enforcing `Hop Limit = 255`.',
        'RA flags (`A`, `O`, `M`) govern SLAAC vs. stateless vs. stateful DHCPv6, while RA always supplies the default gateway.',
      ],
    },
    {
      id: 'ccna-ipv6-addressing-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Verify IPv6 interfaces, neighbors, and routes on IOS-XE, and resolve silent RAs, compression syntax errors, non-`/64` SLAAC breaks, and DAD conflicts.',
      content: [
        'IPv6 failures often stem from silent omissions—such as forgetting `ipv6 unicast-routing`, advertising a `/80` prefix to SLAAC clients, or pinging a `fe80::` address without specifying an egress interface. This final part pairs IOS-XE verification commands with five core failure modes tied to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-ipv6-addressing-s5-l1',
          heading: 'Verifying IPv6 Interfaces, Neighbors & Routes on IOS-XE',
          summary: 'Inspect interface scopes, `[DUP]` flags, neighbor cache states, and IPv6 routing table entries.',
          content: [
            'Run `show ipv6 interface brief` first to confirm interfaces are `up/up` and hold both a Link-Local (`FE80::...`) and intended GUA. When a segment looks healthy yet clients still fail to get addresses or reach gateways, run `show ipv6 interface <int>` to check joined multicast groups (`FF02::2` appears only after `ipv6 unicast-routing` is active) and spot `[DUP]` or `[TEN]` tags.',
            'Use `show ipv6 neighbors` (the IPv6 equivalent of `show arp`) to inspect resolved MAC addresses and states (`REACH`, `STALE`, `INCMP`). Check `show ipv6 route` for connected (`C`), local `/128` (`L`), and static/dynamic routes.',
          ],
          comparisonTable: {
            headers: ['IOS-XE Command', 'IPv4 Equivalent', 'Key Failure Revealed'],
            rows: [
              ['`show ipv6 interface brief`', '`show ip interface brief`', 'Missing GUA/LLA, `down/down`, or `[unassigned]`'],
              ['`show ipv6 interface <int>`', '`show ip interface <int>`', 'Missing `FF02::2` join, `[DUP]`, RA suppression'],
              ['`show ipv6 neighbors`', '`show arp`', '`INCMP` neighbor resolution or wrong MAC'],
              ['`show ipv6 route`', '`show ip route`', 'Missing `::/0` default or remote `/64` prefix'],
            ],
          },
          keyTakeaways: [
            'Verify `FF02::2` membership in `show ipv6 interface <int>` to prove the router joined the all-routers group.',
            'Use `show ipv6 neighbors` in place of `show arp` whenever checking Layer 2 MAC mappings.',
          ],
        },
        {
          id: 'ccna-ipv6-addressing-s5-l2',
          heading: 'Diagnosing Missing RAs, Prefix Length Errors & Link-Local Pings',
          summary: 'Quickly isolate why clients fail SLAAC or why pings to `fe80::` addresses immediately prompt for an output interface.',
          content: [
            'If clients on a fresh VLAN retain `fe80::` addresses yet never build a `2001:db8::/64` GUA or install a default route, verify `ipv6 unicast-routing` is enabled, confirm `no ipv6 nd ra suppress` is absent, and verify the router interface holds a `/64` prefix rather than a `/48`, `/80`, or `/128`.',
            'When testing connectivity to a Link-Local address with `ping ipv6 fe80::...` (or `ping fe80::1%eth0` on Linux/macOS), always specify the outgoing interface. Because every interface on a device shares the same `fe80::/10` range, the OS cannot infer which wire to transmit the ICMPv6 Echo Request onto without an explicit zone/interface ID.',
          ],
          keyTakeaways: [
            'SLAAC requires a `/64` prefix advertised inside RAs with `A=1` and `ipv6 unicast-routing` enabled.',
            'Link-local pings always require an outgoing interface name (IOS-XE prompt or `%interface` zone suffix).',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Missing `ipv6 unicast-routing` Suppresses All Router Advertisements',
          triggerCondition: 'Configuring IPv6 addresses on router interfaces without entering `ipv6 unicast-routing` in global configuration mode.',
          behavior: 'The router never joins `FF02::2` (all-routers), stops forwarding transit IPv6 packets, and sends zero Router Advertisements (see Parts 3 and 4). SLAAC endpoints remain stuck with Link-Local addresses and no default gateway.',
          remediation: 'Enable `ipv6 unicast-routing` globally and confirm `FF02::2` appears under `Joined group address(es)` in `show ipv6 interface <int>`.',
          relatedProtocol: 'NDP / Forwarding (Parts 3 & 4)',
        },
        {
          title: 'Double `::` Compression Rejected as Ambiguous Syntax',
          triggerCondition: 'Entering an address containing two double colons such as `2001:db8::1::10` in IOS-XE CLI or client config.',
          behavior: 'Parsers reject the address as invalid because two `::` tokens make the number of omitted zero hextets mathematically ambiguous (see Part 1).',
          remediation: 'Compress only the single longest contiguous run of two or more all-zero hextets (`2001:db8::1:0:0:10`), following RFC 5952.',
          relatedProtocol: 'Addressing / RFC 5952 (Part 1)',
        },
        {
          title: 'Non-`/64` Prefix Breaks SLAAC Host Autoconfiguration',
          triggerCondition: 'Configuring an interface LAN subnet as `/48`, `/56`, `/80`, or `/96` where endpoints rely on SLAAC (`A=1`).',
          behavior: 'RFC 4862 requires the prefix length plus the 64-bit Interface ID to equal `128` bits. Clients ignore RA prefixes whose length is not `/64` (see Part 4), leaving endpoints without Global Unicast addresses.',
          remediation: 'Always size IPv6 LAN subnets at `/64` when supporting SLAAC (reserve `/127` or `/126` strictly for router-to-router P2P links).',
          relatedProtocol: 'SLAAC / NDP (Part 4)',
        },
        {
          title: 'Duplicate Address Triggers `[DUP]` DAD Failure',
          triggerCondition: 'Two devices on the same VLAN configure the same manual Link-Local (`fe80::1`) or static GUA.',
          behavior: 'During DAD, the existing owner replies to the newcomer’s NS (`Type 135` from `::`) with an NA (`Type 136`) (see Part 4). IOS-XE prints `%IPV6_NDP-4-DUP_ADDR` and marks the interface address `[DUP]`, disabling it.',
          remediation: 'Assign unique manual Link-Local addresses per router interface (e.g., `fe80::1` on R1, `fe80::2` on R2) and verify with `show ipv6 interface <int>`.',
          relatedProtocol: 'DAD / NDP (Part 4)',
        },
        {
          title: 'Pinging a Link-Local Address Fails Without Outgoing Interface',
          triggerCondition: 'Running `ping fe80::2` from a multi-interface router or host OS without specifying the egress interface or zone ID.',
          behavior: 'Because `fe80::/10` is non-routable and reused on every connected link (see Part 2), the routing table has no unique lookup key to select an egress port.',
          remediation: 'Answer IOS-XE’s `Output Interface:` prompt (e.g., `GigabitEthernet0/0`) or append the zone ID on hosts (`ping6 fe80::2%eth0` / `ping fe80::2%en0`).',
          relatedProtocol: 'Link-Local Scope (Part 2)',
        },
      ],
      keyTakeaways: [
        'Check `ipv6 unicast-routing` and `FF02::2` membership first whenever SLAAC hosts get no prefix or gateway.',
        'Always pair `::` compression with RFC 5952 rules and `/64` subnet prefixes on user LANs.',
        'Resolve `[DUP]` errors with unique Link-Local IDs and specify an egress interface when pinging `fe80::`.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-ipv6-unicast-routing',
      title: 'Enable Global IPv6 Routing & RAs',
      mode: 'Global Config',
      syntax: 'ipv6 unicast-routing',
      purpose:
        'Enable IPv6 packet forwarding, join `FF02::2` on IPv6 interfaces, and begin sending ICMPv6 Router Advertisements.',
      exampleConfig: `R1(config)# ipv6 unicast-routing`,
      sampleOutput: `R1# show ipv6 interface GigabitEthernet0/0 | include Joined|FF02::2
  Joined group address(es):
    FF02::2`,
      annotations: [
        { token: 'ipv6 unicast-routing', explanation: 'Disabled by default on Cisco IOS-XE routers; required before any IPv6 routing or SLAAC RA.' },
        { token: 'FF02::2', explanation: 'All-routers link-local multicast group joined automatically once routing is active.' },
      ],
    },
    {
      id: 'cmd-ccna-ipv6-addr-eui64',
      title: 'Configure IPv6 GUA Using Modified EUI-64',
      mode: 'Interface Config',
      syntax: 'ipv6 address <prefix>/<length> eui-64',
      purpose:
        'Assign a 64-bit Global Unicast prefix and let IOS-XE generate the lower 64-bit Interface ID from the interface MAC (`fffe` + 7th-bit flip).',
      exampleConfig: `R1(config)# interface GigabitEthernet0/0
R1(config-if)# ipv6 address 2001:db8:10::/64 eui-64
R1(config-if)# no shutdown`,
      sampleOutput: `R1# show ipv6 interface GigabitEthernet0/0 | include address|Global
  IPv6 is enabled, link-local address is FE80::21A:2BFF:FE3C:4D5E
  Global unicast address(es):
    2001:DB8:10:0:21A:2BFF:FE3C:4D5E, subnet is 2001:DB8:10::/64 [EUI]`,
      annotations: [
        { token: '2001:db8:10::/64', explanation: 'Supplies the upper 64-bit network prefix for the subnet.' },
        { token: 'eui-64', explanation: 'Automatically inserts `fffe` and flips the 7th bit of the MAC (`00:1a:2b:3c:4d:5e` -> `21a:2bff:fe3c:4d5e`).' },
        { token: '[EUI]', explanation: 'Confirms the lower 64 bits were derived via Modified EUI-64.' },
      ],
    },
    {
      id: 'cmd-ccna-ipv6-enable',
      title: 'Enable IPv6 Link-Local Only',
      mode: 'Interface Config',
      syntax: 'ipv6 enable',
      purpose:
        'Activate IPv6 processing and auto-generate an EUI-64 Link-Local (`FE80::/64`) address without assigning a Global Unicast address.',
      exampleConfig: `R1(config)# interface GigabitEthernet0/1
R1(config-if)# ipv6 enable
R1(config-if)# no shutdown`,
      sampleOutput: `R1# show ipv6 interface brief GigabitEthernet0/1
GigabitEthernet0/1     [up/up]
    FE80::21A:2BFF:FE3C:4D5F`,
      annotations: [
        { token: 'ipv6 enable', explanation: 'Creates a `FE80::/64` address automatically—useful for link-local routing protocol peering (OSPFv3).' },
      ],
    },
    {
      id: 'cmd-ccna-ipv6-show-int-br',
      title: 'Verify IPv6 Interface Summary',
      mode: 'Privileged EXEC',
      syntax: 'show ipv6 interface brief',
      purpose:
        'Display every interface’s Layer 1/2 state along with its Link-Local and Global Unicast IPv6 addresses.',
      exampleConfig: `R1# show ipv6 interface brief`,
      sampleOutput: `GigabitEthernet0/0     [up/up]
    FE80::1
    2001:DB8:10::1
GigabitEthernet0/1     [up/up]
    FE80::21A:2BFF:FE3C:4D5F
GigabitEthernet0/2     [administratively down/down]
    unassigned`,
      annotations: [
        { token: '[up/up]', explanation: 'Confirms Layer 1 and Layer 2 are active and DAD succeeded (no `[DUP]` warning).' },
        { token: 'FE80::1', explanation: 'Manually assigned Link-Local gateway address used as clients’ default route.' },
      ],
    },
    {
      id: 'cmd-ccna-ipv6-show-neighbors',
      title: 'Inspect IPv6 Neighbor Cache (NDP)',
      mode: 'Privileged EXEC',
      syntax: 'show ipv6 neighbors [<interface>]',
      purpose:
        'Verify ICMPv6 Neighbor Discovery mappings from IPv6 addresses to Layer 2 MAC addresses and check cache states (`REACH`, `STALE`, `INCMP`).',
      exampleConfig: `R1# show ipv6 neighbors`,
      sampleOutput: `IPv6 Address                              Age Link-layer Addr State Interface
2001:DB8:10::20                             0 0050.56ab.0012  REACH Gi0/0
FE80::250:56FF:FEAB:12                      0 0050.56ab.0012  STALE Gi0/0`,
      annotations: [
        { token: 'Link-layer Addr', explanation: 'Target MAC learned from ICMPv6 NS/NA Option Type 1 or 2.' },
        { token: 'REACH', explanation: 'Neighbor recently confirmed reachable; `STALE` awaits traffic verification, `INCMP` failed resolution.' },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-ipv4-subnetting-vlsm',
      targetTitle: 'IPv4 Addressing, Subnetting, VLSM, Private IPs & Client OS Verification',
      relationship: 'interacts-with',
      explanation:
        'IPv6 coexists with IPv4 in dual-stack designs, simplifying the 20-byte IPv4 header into 40 bytes and replacing ARP/broadcast with ICMPv6 NDP.',
      examScenario:
        'Comparing RFC 1918 private IPv4 (`10.0.0.0/8`) with IPv6 Unique Local (`FC00::/7`) and Link-Local (`FE80::/10`).',
    },
    {
      targetTopicId: 'ccna-routing-table-static',
      targetTitle: 'IPv4/IPv6 Routing Table & Static Routing',
      relationship: 'depends-on',
      explanation:
        'IPv6 static routes frequently reference a Link-Local next hop (`fe80::2`) paired with an outgoing interface, requiring exact `FE80::/10` scoping knowledge.',
      examScenario:
        'Configuring `ipv6 route ::/0 GigabitEthernet0/1 fe80::2` fails if the exit interface is omitted.',
    },
    {
      targetTopicId: 'ccna-dhcp-dns-ntp',
      targetTitle: 'DHCP, DNS & NTP Services',
      relationship: 'interacts-with',
      explanation:
        'RA flags (`O=1` stateless, `M=1` stateful) coordinate directly with DHCPv6 servers listening on `FF02::1:2` while RA provides the default gateway.',
      examScenario:
        'Troubleshooting why stateful DHCPv6 clients receive addresses yet have no DNS or gateway until RA flags and reachability align.',
    },
    {
      targetTopicId: 'ccna-layer2-wireless-security',
      targetTitle: 'Layer 2 & Wireless Security (Port Security, Snooping, DAI, WPA2/WPA3)',
      relationship: 'secures',
      explanation:
        'Because rogue routers can broadcast fake RAs to `FF02::1` to hijack default gateways, switches deploy IPv6 RA Guard to enforce trusted ports.',
      examScenario:
        'An access switch drops unauthorized ICMPv6 Type 134 messages arriving on untrusted user ports while allowing legitimate gateway RAs.',
    },
  ],
  labGuide: {
    title: 'Dual-Stack IPv6 Addressing, EUI-64 & Neighbor Discovery Verification',
    estimatedMinutes: 30,
    difficulty: 'Intermediate',
    topologyPresetId: 'enarsi-l3-core',
    objectives: [
      'Activate global IPv6 forwarding (`ipv6 unicast-routing`) and verify `FF02::2` membership.',
      'Configure static GUA, Modified EUI-64, and manual Link-Local addresses across two routers.',
      'Verify ICMPv6 Neighbor Discovery resolution and diagnose DAD/RA misconfigurations.',
    ],
    devices: [
      {
        name: 'R1',
        role: 'IPv6 LAN Gateway',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (2001:db8:10::1/64, fe80::1)', 'Gi2 (2001:db8:12::/64 eui-64)'],
      },
      {
        name: 'R2',
        role: 'IPv6 Peer Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi2 (2001:db8:12::/64 eui-64, fe80::2)'],
      },
      {
        name: 'PC1',
        role: 'SLAAC Client Endpoint',
        platform: 'Windows / Linux Host',
        interfaces: ['eth0 (SLAAC 2001:db8:10::/64)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable IPv6 Routing & Link-Local Gateway',
        instruction: 'Enable `ipv6 unicast-routing` on R1 and R2, assign `2001:db8:10::1/64` and `fe80::1 link-local` on R1 `Gi1`.',
        cliHint: 'ipv6 unicast-routing -> ipv6 address fe80::1 link-local',
        verificationCommand: 'show ipv6 interface Gi1',
        expectedResult: 'R1 lists `FE80::1`, `2001:DB8:10::1`, and joins `FF02::2` (all-routers).',
      },
      {
        stepNumber: 2,
        title: 'Verify Modified EUI-64 Derivation on P2P Link',
        instruction: 'Configure `ipv6 address 2001:db8:12::/64 eui-64` on R1 and R2 `Gi2`, then predict the address from `show interface Gi2`.',
        cliHint: 'show interface Gi2 | include bia',
        verificationCommand: 'show ipv6 interface brief Gi2',
        expectedResult: 'Interface IID matches the MAC with `fffe` inserted and the 7th bit flipped (shown with `[EUI]` in `show ipv6 interface`).',
      },
      {
        stepNumber: 3,
        title: 'Confirm SLAAC & NDP Neighbor Cache',
        instruction: 'Ping `2001:db8:10::1` from `PC1` and inspect the router neighbor cache.',
        cliHint: 'ping ipv6 2001:db8:10::1',
        verificationCommand: 'show ipv6 neighbors',
        expectedResult: 'R1 lists `PC1`’s `2001:db8:10::...` and `FE80::...` addresses in `REACH` or `STALE` state mapped to its MAC.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom: 'PC1 stays on `fe80::` and never acquires a `2001:db8:10::/64` SLAAC address or default gateway.',
        rootCause: '`ipv6 unicast-routing` was omitted on R1, preventing RA transmission and `FF02::2` join.',
        fix: 'Enter `ipv6 unicast-routing` in global configuration mode and confirm `FF02::2` appears in `show ipv6 interface Gi1`.',
      },
      {
        symptom: 'R1 logs `%IPV6_NDP-4-DUP_ADDR` and marks `FE80::1` as `[DUP]` on `Gi1`.',
        rootCause: 'Another router on the same VLAN was manually assigned `fe80::1 link-local`.',
        fix: 'Reassign the second router to a unique Link-Local such as `fe80::2 link-local` and confirm `[DUP]` clears.',
      },
      {
        symptom: 'Admin runs `ping fe80::2` from R1 and receives `% Unrecognized host or address` or fails without output.',
        rootCause: 'Link-local addresses require an explicit outgoing interface because `fe80::/10` repeats on every link.',
        fix: 'Use extended `ping ipv6`, specify `fe80::2`, and supply `GigabitEthernet0/2` when prompted for `Output Interface`.',
      },
    ],
  },
};
