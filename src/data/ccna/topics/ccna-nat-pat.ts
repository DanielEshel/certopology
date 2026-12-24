import type { Topic } from '@/types/curriculum';

export const ccnaNatPatTopic: Topic = {
  id: 'ccna-nat-pat',
  certId: 'ccna-200-301',
  domainId: 'ccna-d4',
  blueprintCode: '4.1',
  title: 'Inside Source NAT & PAT (Static, Dynamic Pool & Overload)',
  subtitle:
    'Inside/Outside Local & Global Addresses, Static 1:1 NAT, Dynamic Pools, PAT Overload, Header/Port/Checksum Rewrites & IOS-XE Verification',
  summary:
    'Master IPv4 Network Address Translation (NAT) and Port Address Translation (PAT / NAT Overload) on Cisco IOS-XE for CCNA 200-301 domain 4.1: RFC 1918 private addressing, the four NAT address roles (Inside Local, Inside Global, Outside Local, Outside Global), NAT order of operations, static 1:1 NAT, dynamic pool NAT, interface-based and pool-based overload, IPv4/TCP/UDP header and checksum rewrites, ACL matching, translation table reading, and failure troubleshooting.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 55,
  protocolTags: ['NAT', 'Services', 'Subnetting', 'ACLs', 'Troubleshooting'],
  rfcReferences: ['RFC 1918', 'RFC 3022', 'RFC 791', 'RFC 768', 'RFC 9293', 'RFC 1624'],
  officialDocs: [
    {
      title: 'IP Addressing: NAT Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipaddr_nat/configuration/xe-17/nat-xe-17-book.html',
      note: 'Covers static NAT, dynamic pool NAT, PAT overload, interface roles, and verification commands.',
    },
    {
      title: 'NAT Order of Operation on Cisco IOS Routers',
      source: 'Cisco TechNote',
      url: 'https://www.cisco.com/c/en/us/support/docs/ip/network-address-translation-nat/6209-5.html',
      note: 'Documents routing vs. translation sequencing for inside-to-outside and outside-to-inside packet flows.',
    },
    {
      title: 'RFC 3022 — Traditional IP Network Address Translator (Traditional NAT)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc3022',
      note: 'Defines Basic NAT and Network Address Port Translation (NAPT/PAT) plus checksum adjustments.',
    },
    {
      title: 'RFC 1918 — Address Allocation for Private Internets',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc1918',
      note: 'Defines the three private IPv4 blocks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) that NAT conserves.',
    },
    {
      title: 'Cisco CCNA (200-301 v1.1) Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Domain 4.1 covers configuring and verifying inside source NAT using static mappings and pools.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Enterprise WAN Edge Router (ISR 4000 / Catalyst 8000)',
      roleInDomain:
        'Acts as the NAT boundary between RFC 1918 internal subnets (`ip nat inside`) and the public ISP link (`ip nat outside`).',
      protocolExchange:
        'Translates IPv4 source addresses (and TCP/UDP source ports or ICMP Query IDs under PAT), updates IP/L4 checksums, and maintains stateful session entries.',
      failureImpact:
        'Reversed or missing `ip nat inside`/`outside` interface commands stop translation entirely, causing RFC 1918 packets to be dropped upstream by the ISP.',
    },
    {
      equipmentType: 'ISP Provider Edge Router',
      roleInDomain:
        'Drops unroutable RFC 1918 sources and routes return traffic destined to the enterprise Inside Global public IPv4 block.',
      protocolExchange:
        'Forwards packets bearing the enterprise public WAN IP or static/pooled Inside Global prefix toward the customer edge.',
      failureImpact:
        'Without a return route covering a dedicated Inside Global NAT pool (distinct from the WAN link subnet), outbound SYNs succeed while reply packets blackhole at the ISP.',
    },
    {
      equipmentType: 'DMZ Application / Web Server',
      roleInDomain:
        'Hosts publicly accessible services using a private RFC 1918 address hidden behind a static 1:1 NAT mapping.',
      protocolExchange:
        'Receives inbound client connections translated from the permanent Inside Global IP to the server’s Inside Local IP.',
      failureImpact:
        'Dynamic pool NAT or PAT cannot serve unsolicited inbound connections reliably without a permanent static mapping or port forward.',
    },
    {
      equipmentType: 'Campus Access Switch & Client Endpoints',
      roleInDomain:
        'Originated traffic carries private RFC 1918 source addresses and ephemeral source ports toward the default gateway.',
      protocolExchange:
        'Sends frames to the gateway router; endpoints remain unaware that their source IP or port is rewritten at the WAN edge.',
      failureImpact:
        'Endpoints using overlapping private subnets or misconfigured default gateways never reach the NAT router, leaving zero entries in the translation table.',
    },
  ],
  prerequisites: [
    'ccna-ipv4-subnetting-vlsm',
    'ccna-routing-table-static',
    'ccna-ipv4-acls',
  ],
  relatedTopicIds: [
    'ccna-ipv4-subnetting-vlsm',
    'ccna-ipv4-acls',
    'ccna-routing-table-static',
    'ccna-dhcp-dns-ntp',
  ],
  sections: [
    {
      id: 'ccna-nat-pat-s1',
      heading: 'NAT Concepts, Address Roles & Packet Flow',
      summary:
        'Establish why NAT exists, define the four Cisco NAT address perspectives, and trace the IOS-XE NAT order of operations.',
      content: [
        'Traditional IPv4 Network Address Translation (RFC 3022) enables organizations using private RFC 1918 addressing to reach the public Internet through a limited set of globally routable IPv4 addresses. This part introduces the inside/outside boundary, standardizes Cisco’s four address terms, and traces how IOS-XE sequences routing against translation for both traffic directions.',
      ],
      equipmentDiagram: {
        id: 'ccna-nat-pat-boundary-diagram',
        title: 'Inside Source NAT / PAT Edge Boundary & Address Perspectives',
        caption:
          'Edge Router R1 separates RFC 1918 space (`ip nat inside`) from the public Internet (`ip nat outside`), rewriting Inside Local `10.10.1.10:51234` to Inside Global `203.0.113.1:51234` while preserving Outside Global `198.51.100.20:443`.',
        nodes: [
          { id: 'host', label: 'Inside Host', role: '10.10.1.10 (Inside Local)', x: 78, y: 130, tone: 'emerald' },
          { id: 'sw', label: 'Access Switch', role: 'VLAN 10 (L2 Transit)', x: 248, y: 130, tone: 'cyan' },
          { id: 'r1', label: 'NAT Edge Router', role: 'inside Gi0/1 | outside Gi0/0', x: 422, y: 130, tone: 'blue' },
          { id: 'web', label: 'Public Web Server', role: '198.51.100.20 (Outside Global)', x: 602, y: 130, tone: 'amber' },
        ],
        links: [
          { fromId: 'host', toId: 'sw', label: 'Src 10.10.1.10:51234', protocol: 'Ethernet / IPv4' },
          { fromId: 'sw', toId: 'r1', label: 'ip nat inside', protocol: 'RFC 1918 Private' },
          { fromId: 'r1', toId: 'web', label: 'Src 203.0.113.1:51234', protocol: 'ip nat outside' },
        ],
      },
      lessons: [
        {
          id: 'ccna-nat-pat-s1-l1',
          heading: 'Why NAT Exists: IPv4 Exhaustion, RFC 1918 & Edge Boundaries',
          summary:
            'Connect RFC 1918 private addressing with the conservation goal of Traditional NAT and interface boundary marking.',
          content: [
            'The global IPv4 address space offers roughly 4.3 billion addresses, far fewer than the world’s hosts and devices. RFC 1918 reserves three private address blocks—`10.0.0.0/8`, `172.16.0.0/12`, and `192.168.0.0/16`—that any enterprise can reuse internally without global registration, provided ISPs drop those prefixes at the public edge.',
            'Network Address Translation (NAT, RFC 3022) bridges private networks to the public Internet by rewriting IPv4 source addresses (and optionally Layer 4 port numbers under PAT, Part 3) on an edge router. On Cisco IOS-XE, the administrator defines the translation boundary explicitly by marking internal-facing interfaces with `ip nat inside` and ISP-facing interfaces with `ip nat outside`.',
          ],
          comparisonTable: {
            headers: ['RFC 1918 Block', 'Subnet Mask / Prefix', 'Address Range', 'Total Addresses'],
            rows: [
              ['`10.0.0.0/8`', '`255.0.0.0` (`/8`)', '`10.0.0.0` – `10.255.255.255`', '16,777,216'],
              ['`172.16.0.0/12`', '`255.240.0.0` (`/12`)', '`172.16.0.0` – `172.31.255.255`', '1,048,576'],
              ['`192.168.0.0/16`', '`255.255.0.0` (`/16`)', '`192.168.0.0` – `192.168.255.255`', '65,536'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'RFC 1918 Mask Boundaries',
            body: 'The second RFC 1918 block is a `/12` (`172.16.0.0` through `172.31.255.255`), not a `/16`. Addresses such as `172.32.0.1` are publicly routable, whereas `172.20.5.10` is private.',
          },
          keyTakeaways: [
            'RFC 1918 blocks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) are not routed on the public Internet.',
            'NAT translates traffic only when a packet crosses between an `ip nat inside` interface and an `ip nat outside` interface.',
            'If a router lacks either interface role marking, IOS-XE forwards the packet untranslated.',
          ],
        },
        {
          id: 'ccna-nat-pat-s1-l2',
          heading: 'The Four NAT Address Types: Inside/Outside and Local/Global',
          summary:
            'Distinguish Inside Local, Inside Global, Outside Local, and Outside Global strictly by ownership and vantage point.',
          content: [
            'Cisco classifies every IPv4 address involved in a NAT conversation using two independent labels. The first word—`Inside` or `Outside`—identifies who owns the host (your enterprise network versus an external network). The second word—`Local` or `Global`—identifies the vantage point from which the address is seen (`Local` means as viewed from the inside network; `Global` means as viewed on the outside network).',
            'In standard inside source NAT (where only the internal client’s source IP is translated), the external server’s address looks identical from both sides. Therefore, the `Outside Local` and `Outside Global` columns in `show ip nat translations` (Part 4) display the exact same public IP address, such as `198.51.100.20`.',
          ],
          comparisonTable: {
            headers: ['NAT Address Term', 'Host Ownership', 'Vantage Point', 'Example Value'],
            rows: [
              ['Inside Local', 'Internal (enterprise)', 'As seen inside the enterprise', '`10.10.1.10`'],
              ['Inside Global', 'Internal (enterprise)', 'As seen on the outside / Internet', '`203.0.113.1`'],
              ['Outside Local', 'External (Internet)', 'As seen inside the enterprise', '`198.51.100.20`'],
              ['Outside Global', 'External (Internet)', 'As seen on the outside / Internet', '`198.51.100.20`'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Reading Inside Global vs. Inside Local on the CLI',
            body: 'In `show ip nat translations`, `Inside global` appears before `Inside local` (left to right). Do not assume the first column holds the private host address.',
          },
          keyTakeaways: [
            '`Inside`/`Outside` names host ownership; `Local`/`Global` names which side of the NAT router observes that address.',
            'Inside Local is typically an RFC 1918 IP, while Inside Global is the public IP assigned to represent that host externally.',
            'In standard inside source NAT, Outside Local equals Outside Global.',
          ],
        },
        {
          id: 'ccna-nat-pat-s1-l3',
          heading: 'NAT Order of Operations: Inside-to-Outside vs. Outside-to-Inside',
          summary:
            'Trace whether IOS-XE checks the routing table before or after NAT translation in each direction.',
          content: [
            'Cisco IOS-XE processes inside-to-outside packets and outside-to-inside packets in opposite order relative to the routing table (RIB). Understanding this sequence explains why return traffic reaches internal hosts even when the ISP knows nothing about RFC 1918 subnets, and why inbound ACLs see different addresses depending on interface placement.',
            'For an inside-to-outside packet, IOS-XE performs the routing lookup first to verify the egress interface is `ip nat outside`, then translates the Inside Local source address to Inside Global. For an outside-to-inside return packet, IOS-XE translates the Inside Global destination back to Inside Local first, then looks up the private subnet in the internal routing table to forward the packet out an `ip nat inside` interface.',
          ],
          sequence: [
            {
              label: 'Inside-to-Outside: Ingress ACL & Routing First',
              detail: 'Packet enters `ip nat inside`, passes any inbound ACL matching the Inside Local source, and hits the RIB to select an egress `ip nat outside` interface.',
            },
            {
              label: 'Inside-to-Outside: Source Translation & Egress ACL',
              detail: 'IOS-XE translates Inside Local to Inside Global (and source port if PAT is active), writes or matches a table entry, then evaluates any outbound ACL on the outside interface.',
            },
            {
              label: 'Outside-to-Inside: Ingress ACL & Translation First',
              detail: 'Return packet enters `ip nat outside`, passes any inbound ACL matching the Inside Global destination, and immediately translates Inside Global back to Inside Local.',
            },
            {
              label: 'Outside-to-Inside: Internal Routing & Egress ACL',
              detail: 'Using the restored Inside Local destination, IOS-XE queries the RIB to select the internal next hop and applies any outbound ACL on the `ip nat inside` interface.',
            },
          ],
          keyTakeaways: [
            'Inside-to-outside routes first, then translates; outside-to-inside translates first, then routes.',
            'If an internal router has no route to an external destination, inside-to-outside NAT never triggers because routing fails first.',
            'ACLs applied inbound on `ip nat inside` match Inside Local sources; ACLs applied outbound on `ip nat outside` match translated Inside Global sources.',
          ],
        },
      ],
      keyTakeaways: [
        'NAT conserves global IPv4 addresses by translating RFC 1918 private hosts at an `ip nat inside`/`outside` boundary.',
        'Memorize the four terms by pairing ownership (`Inside`/`Outside`) with perspective (`Local`/`Global`).',
        'IOS-XE routes before translating on inside-to-outside flows and translates before routing on outside-to-inside flows.',
      ],
    },
    {
      id: 'ccna-nat-pat-s2',
      heading: 'Static 1:1 NAT & Dynamic Pool NAT',
      summary:
        'Examine one-to-one permanent static mappings, dynamic address pool allocation without overload, and side-by-side design tradeoffs.',
      content: [
        'Before adding port multiplexing (Part 3), IOS-XE supports two address-only IPv4 translation modes: static 1:1 NAT for predictable bidirectional reachability and dynamic pool NAT for sharing a block of public addresses one host at a time. This part explains how both modes allocate, expire, and constrain translations.',
      ],
      lessons: [
        {
          id: 'ccna-nat-pat-s2-l1',
          heading: 'Static 1:1 Inside Source NAT',
          summary:
            'Configure permanent one-to-one mappings so external clients can initiate connections to internal DMZ servers.',
          content: [
            'Static NAT binds one specific Inside Local address permanently to one specific Inside Global address via `ip nat inside source static <local-ip> <global-ip>`. Unlike dynamic modes, the translation entry installs into the NAT table immediately upon configuration and never times out, even when zero packets are flowing.',
            'Because the mapping is permanent and bidirectional, either side can start a session: outbound traffic from the server translates to the Inside Global IP, and unsolicited inbound requests arriving at the Inside Global IP translate directly to the private server. Static NAT requires no ACL because the command names the single host address explicitly, and it provides no IPv4 address conservation (1:1 ratio).',
          ],
          sequence: [
            {
              label: 'Permanent Entry Installed',
              detail: 'IOS-XE populates a static `---` entry mapping Inside Local `10.10.20.10` to Inside Global `203.0.113.10` with no Layer 4 ports fixed.',
            },
            {
              label: 'Unsolicited Inbound Arrival',
              detail: 'External client sends a TCP SYN to `203.0.113.10:443`; the router matches the static mapping and rewrites destination to `10.10.20.10:443`.',
            },
            {
              label: 'Dynamic Child Entry Created',
              detail: 'IOS-XE adds a temporary extended flow entry (`tcp 203.0.113.10:443 10.10.20.10:443 ...`) while preserving the permanent parent mapping.',
            },
            {
              label: 'Reply Rewritten Outbound',
              detail: 'Server replies from `10.10.20.10:443`; the router translates source back to `203.0.113.10:443` and forwards toward the ISP.',
            },
          ],
          callout: {
            type: 'best-practice',
            title: 'Prefer Dedicated Global IPs or Careful ACLs for DMZ Servers',
            body: 'Because static NAT exposes the mapped server to unsolicited inbound traffic on all ports (unless paired with port redirection or an inbound ACL), always restrict allowed ports with an access list on the `ip nat outside` interface.',
          },
          keyTakeaways: [
            'Static 1:1 NAT keeps a permanent translation entry active even without traffic.',
            'Both inside-initiated and outside-initiated connections succeed because the mapping exists before the first packet arrives.',
            'Static NAT consumes one Inside Global IPv4 address per internal server.',
          ],
        },
        {
          id: 'ccna-nat-pat-s2-l2',
          heading: 'Dynamic Pool NAT (Many-to-Few Without Overload)',
          summary:
            'Understand dynamic first-come, first-served allocation from a public pool, ACL matching, and pool exhaustion behavior.',
          content: [
            'Dynamic NAT maps private Inside Local hosts matched by an ACL to the next unused public address in an `ip nat pool <name> <start-ip> <end-ip> {netmask <mask> | prefix-length <len>}`. When omitted from the command, the `overload` keyword is not active, so IOS-XE assigns each active internal host an entire Inside Global IPv4 address on a first-come, first-served basis.',
            'Entries remain active while the host sends traffic and expire after the dynamic translation timeout (default `86400` seconds, or `24` hours, for non-overloaded dynamic entries on IOS-XE). Dynamic pool NAT supports inside-initiated flows only; if all pool addresses are already bound and another internal host attempts to reach the Internet, the router drops the packet because no free public IP remains.',
          ],
          sequence: [
            {
              label: 'ACL Permits Inside Local Source',
              detail: 'An internal host whose source IP matches a `permit` ACE in the referenced ACL sends an outbound packet toward `ip nat outside`.',
            },
            {
              label: 'Pool Checkout (1:1 Temporarily)',
              detail: 'IOS-XE allocates the first available Inside Global IP from the pool, verifies the address falls within the configured `netmask`/`prefix-length` subnet check, and installs the mapping.',
            },
            {
              label: 'Pool Exhaustion Drops New Hosts',
              detail: 'Once `N` hosts occupy all `N` addresses in the pool, host `N+1` fails translation (`misses` increments in `show ip nat statistics`) until an idle entry expires or is cleared.',
            },
            {
              label: 'Idle Expiration Returns IP',
              detail: 'When a host stays quiet past the translation timeout, IOS-XE deletes the binding and returns that public IP to the free pool.',
            },
          ],
          callout: {
            type: 'rfc-note',
            title: 'Purpose of the netmask / prefix-length Parameter',
            body: 'The `netmask` or `prefix-length` keyword on `ip nat pool` does not advertise a route or define pool size; IOS-XE uses it as a sanity check to ensure `start-ip` and `end-ip` share the same subnet and avoid network or broadcast addresses (when applicable).',
          },
          keyTakeaways: [
            'Dynamic NAT without `overload` maps one active internal host to one entire public IP from the pool.',
            'If a pool contains four addresses, at most four distinct internal hosts can communicate simultaneously.',
            'Dynamic NAT cannot accept unsolicited inbound sessions because no Inside Global binding exists beforehand.',
          ],
        },
        {
          id: 'ccna-nat-pat-s2-l3',
          heading: 'Comparing Static NAT, Dynamic Pool NAT & PAT',
          summary:
            'Evaluate address ratio, inbound reachability, port manipulation, and deployment role across all three IOS-XE NAT modes.',
          content: [
            'Choosing the right inside source NAT mode depends on whether external clients initiate sessions and how many public IPv4 addresses the ISP assigned. The comparison table below contrasts static 1:1 NAT, dynamic pool NAT, and PAT/NAT overload (examined in detail in Part 3) across the attributes tested on CCNA 200-301.',
            'Modern enterprises overwhelmingly deploy PAT for outbound user and branch traffic while reserving static 1:1 NAT (or static PAT port forwarding) strictly for servers that external clients must reach directly. Plain dynamic pool NAT rarely appears in public Internet access today because public IPv4 blocks are scarce.',
          ],
          comparisonTable: {
            headers: ['Attribute', 'Static 1:1 NAT', 'Dynamic Pool NAT', 'PAT (NAT Overload)'],
            rows: [
              ['Local-to-Global Ratio', '`1 : 1` permanent', '`1 : 1` per active host', 'Many `: 1` (up to ~64,512 ports per IP/proto)'],
              ['Modifies Layer 4 Port?', 'No (IP only)', 'No (IP only)', 'Yes (TCP/UDP source port or ICMP ID)'],
              ['Unsolicited Inbound?', 'Yes', 'No', 'No (unless static PAT configured)'],
              ['Requires ACL?', 'No', 'Yes (matches Inside Local)', 'Yes (matches Inside Local)'],
              ['Exhaustion Risk', 'None (dedicated IP)', 'High when hosts exceed pool size', 'Very low (requires tens of thousands of flows)'],
              ['Primary Use Case', 'DMZ web/mail servers', 'Legacy shared public block', 'Enterprise user Internet access'],
            ],
          },
          keyTakeaways: [
            'Static NAT delivers inbound server reachability with zero address savings.',
            'Dynamic pool NAT shares a small block temporally across active hosts without port translation.',
            'PAT combines many internal hosts onto one or more public IPs using Layer 4 port multiplexing (Part 3).',
          ],
        },
      ],
      keyTakeaways: [
        'Static 1:1 NAT binds private servers permanently to public IPs for bidirectional reachability.',
        'Dynamic pool NAT assigns unused pool IPs on demand and drops new hosts when the pool fills.',
        'ACL `permit` statements identify Inside Local sources eligible for dynamic NAT and PAT.',
      ],
    },
    {
      id: 'ccna-nat-pat-s3',
      heading: 'PAT (NAT Overload) & Wire-Level Packet Rewrites',
      summary:
        'Master Port Address Translation multiplexing and inspect the exact IPv4, TCP, and UDP header fields and checksums rewritten on the wire.',
      content: [
        'Port Address Translation (PAT), called Network Address Port Translation (NAPT) in RFC 3022 and `overload` in Cisco IOS-XE, solves IPv4 scarcity by folding thousands of private hosts behind a single public IPv4 address. This part explains port-collision remapping, then walks byte-by-byte through the IPv4, TCP, and UDP headers that the router rewrites and re-checksums.',
      ],
      lessons: [
        {
          id: 'ccna-nat-pat-s3-l1',
          heading: 'Port Address Translation (PAT / NAT Overload)',
          summary:
            'Track how IOS-XE keeps multiple private hosts distinct behind one Inside Global IP using source ports and ICMP Query IDs.',
          content: [
            'With the `overload` keyword appended to either an `interface` or a `pool` rule, IOS-XE multiplexes many Inside Local hosts onto the same Inside Global IPv4 address by tracking the Layer 4 source port (or the ICMP Query Identifier for echo traffic). Two internal hosts—`10.10.1.10` and `10.10.1.11`—can even send packets to the same web server `198.51.100.20:443` at the same instant using the same original source port `51234`.',
            'When Cisco IOS-XE translates the first host’s flow, it attempts to preserve port `51234` on the Inside Global IP (`203.0.113.1:51234`). When the second host also requests port `51234` to the same destination, IOS-XE allocates the next free port in the same port range—`0–511`, `512–1023`, or `1024–65535`—and translates the second host to `203.0.113.1:51235` so replies demultiplex unambiguously.',
          ],
          sequence: [
            {
              label: 'Host A Flow Arrives (`10.10.1.10:51234`)',
              detail: 'Host A sends TCP SYN to `198.51.100.20:443`. IOS-XE preserves source port `51234` and installs `tcp 203.0.113.1:51234 -> 10.10.1.10:51234`.',
            },
            {
              label: 'Host B Collides (`10.10.1.11:51234`)',
              detail: 'Host B sends TCP SYN to `198.51.100.20:443` with the identical source port `51234`. Because `203.0.113.1:51234` is occupied, IOS-XE selects `51235`.',
            },
            {
              label: 'Return Packets Demultiplex',
              detail: 'Replies to `203.0.113.1:51234` un-translate to `10.10.1.10:51234`; replies to `203.0.113.1:51235` un-translate to `10.10.1.11:51234`.',
            },
            {
              label: 'Port Ranges & Capacity',
              detail: 'IOS-XE keeps remapped ports within their original range (`0–511`, `512–1023`, or `1024–65535`). A single public IP holds roughly 64,512 concurrent flows per L4 protocol.',
            },
          ],
          callout: {
            type: 'rfc-note',
            title: 'How PAT Handles ICMP Echo (Ping)',
            body: 'ICMP has no TCP or UDP ports. For ICMP Echo Request/Reply, IOS-XE multiplexes multiple hosts by rewriting the 16-bit ICMP Identifier (`Query ID`) field and updating the ICMP checksum.',
          },
          keyTakeaways: [
            'PAT preserves the original source port whenever possible and remaps only on collision.',
            'Collision remapping stays inside three IOS-XE buckets: `0–511`, `512–1023`, and `1024–65535`.',
            'ICMP traffic uses the 16-bit ICMP Query Identifier in place of a Layer 4 port.',
          ],
        },
        {
          id: 'ccna-nat-pat-s3-l2',
          heading: 'IPv4 Header Translation & Checksum Adjustment',
          summary:
            'Inspect every byte of the 20-byte IPv4 header and pinpoint the fields rewritten during inside source NAT and PAT.',
          content: [
            'When an inside-to-outside packet undergoes inside source NAT or PAT, the router rewrites the 32-bit `Source IPv4 Address` (Bytes `12–15`) from Inside Local to Inside Global and decrements `TTL` (Byte `8`) by `1` as part of normal Layer 3 routing. Because both `TTL` and `Source IPv4 Address` are covered by the IPv4 `Header Checksum` (Bytes `10–11`), the router must recalculate that 16-bit one’s-complement checksum before transmitting the frame.',
            'Rather than re-summing the entire 20-byte header from scratch, routers typically apply incremental checksum adjustment (RFC 1624) by subtracting the old 16-bit words and adding the new ones. On the return outside-to-inside packet, the router instead rewrites the 32-bit `Destination IPv4 Address` (Bytes `16–19`) from Inside Global back to Inside Local and again updates `TTL` and `Header Checksum`.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-nat-pat-ipv4-header',
              title: 'IPv4 Header Rewrite During Inside Source NAT/PAT (20 Bytes, RFC 791)',
              subtitle:
                'Inside-to-outside NAT rewrites Source IPv4 Address (Bytes 12–15), decrements TTL (Byte 8), and incrementally recalculates Header Checksum (Bytes 10–11)',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, RFC 791 / RFC 3022)',
              ],
              totalOverheadBytes: '20 bytes (standard IPv4 header without options)',
              fields: [
                {
                  name: 'Version',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 0–3',
                  valueExample: '4',
                  description: 'IP version number (`4` for IPv4); unchanged by NAT.',
                  colorTone: 'zinc',
                },
                {
                  name: 'IHL',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 4–7',
                  valueExample: '5 (20 bytes)',
                  description: 'Header length in 32-bit words (`5`–`15`); unchanged unless IPv4 options change.',
                  colorTone: 'zinc',
                },
                {
                  name: 'DSCP / ECN',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '0x00',
                  description: 'Differentiated Services Code Point (6 bits) and Explicit Congestion Notification (2 bits); preserved by NAT.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Total Length',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '60',
                  description: 'Total IPv4 datagram length in octets; unchanged during IP/port NAT rewrites (may change if an ALG alters payload length).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Identification',
                  bits: '16 bits',
                  offset: 'Bytes 4–5',
                  valueExample: '0x2B94',
                  description: 'Datagram fragment identifier; preserved across translation.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Flags',
                  bits: '3 bits',
                  offset: 'Byte 6, bits 0–2',
                  valueExample: '010 (DF=1)',
                  description: 'Bit 0 reserved (`0`), bit 1 Don’t Fragment (`DF`), bit 2 More Fragments (`MF`); unchanged.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Fragment Offset',
                  bits: '13 bits',
                  offset: 'Bytes 6–7 (low 13 bits)',
                  valueExample: '0',
                  description: 'Fragment position in 8-octet units; unchanged.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Time to Live (TTL)',
                  bits: '8 bits',
                  offset: 'Byte 8',
                  valueExample: '64 -> 63',
                  description: 'Decremented by `1` during L3 routing at the NAT router. Triggers IPv4 Header Checksum update.',
                  colorTone: 'amber',
                },
                {
                  name: 'Protocol',
                  bits: '8 bits',
                  offset: 'Byte 9',
                  valueExample: '6 (TCP) / 17 (UDP) / 1 (ICMP)',
                  description: 'Identifies the L4 header whose source port (TCP/UDP) or Query ID (ICMP) and checksum PAT must also update.',
                  colorTone: 'violet',
                },
                {
                  name: 'Header Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 10–11',
                  valueExample: '0xA14C -> 0x4E12',
                  description: 'Rewritten: 16-bit one’s-complement checksum over the 20-byte IPv4 header, recomputed incrementally (RFC 1624) after TTL and Source/Destination IP change.',
                  colorTone: 'rose',
                },
                {
                  name: 'Source IPv4 Address',
                  bits: '32 bits',
                  offset: 'Bytes 12–15',
                  valueExample: '10.10.1.10 -> 203.0.113.1',
                  description: 'Rewritten (inside-to-outside): Replaced with the Inside Global IPv4 address from the static mapping, dynamic pool, or outside interface.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination IPv4 Address',
                  bits: '32 bits',
                  offset: 'Bytes 16–19',
                  valueExample: '198.51.100.20',
                  description: 'Unchanged outbound in inside source NAT; rewritten from Inside Global back to Inside Local on outside-to-inside return packets.',
                  colorTone: 'blue',
                },
              ],
            },
          ],
          keyTakeaways: [
            'Inside-to-outside source NAT rewrites IPv4 `Source IPv4 Address` (Bytes 12–15); return traffic rewrites `Destination IPv4 Address` (Bytes 16–19).',
            'Because the IPv4 `Header Checksum` covers both TTL and IP addresses, it must be updated on every translated packet.',
            'Incremental RFC 1624 adjustment avoids summing unchanged bytes across the header.',
          ],
        },
        {
          id: 'ccna-nat-pat-s3-l3',
          heading: 'TCP & UDP Port Rewrites and Pseudo-Header Checksums',
          summary:
            'Trace why even 1:1 static NAT must update TCP and UDP checksums, and inspect exact port and checksum byte offsets.',
          content: [
            'Both TCP (RFC 9293) and UDP (RFC 768) compute their 16-bit checksum not only over the Layer 4 header and payload, but also over a 12-byte IPv4 pseudo-header containing Source IP, Destination IP, Protocol (`6` or `17`), and Layer 4 length. Consequently, every NAT mode—even static 1:1 NAT that never touches a port number—must update the TCP or UDP checksum whenever the IPv4 address changes.',
            'Under PAT, the router additionally rewrites the 16-bit `Source Port` (Bytes `0–1`) on outbound packets (or `Destination Port`, Bytes `2–3`, on return packets) if a collision occurs, then adjusts the checksum (TCP Bytes `16–17`, UDP Bytes `6–7`) for both the changed IP address and the changed port. For UDP over IPv4, RFC 768 permits a sender checksum of `0x0000` (meaning checksum disabled); if the original UDP checksum is `0x0000`, the NAT router leaves it `0x0000` rather than recalculating it.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-nat-pat-tcp-header',
              title: 'TCP Header Rewrite During PAT (20 Bytes, RFC 9293)',
              subtitle:
                'PAT updates Source Port (Bytes 0–1) on collision and always updates Checksum (Bytes 16–17) because the TCP pseudo-header includes Source/Destination IPv4',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, Protocol 6)',
                'TCP Header (20 B, RFC 9293)',
              ],
              totalOverheadBytes: '20 bytes (minimum TCP header without options)',
              fields: [
                {
                  name: 'Source Port',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '51234 -> 51235',
                  description: 'Rewritten (on PAT collision outbound): Multiplexing key tracking the internal client socket. Preserved if unused on the Inside Global IP.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination Port',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '443',
                  description: 'Remote service port outbound (unchanged); rewritten back to the Inside Local client port on outside-to-inside return segments.',
                  colorTone: 'blue',
                },
                {
                  name: 'Sequence Number',
                  bits: '32 bits',
                  offset: 'Bytes 4–7',
                  valueExample: '0x1A2B3C4D',
                  description: 'First payload byte sequence number; unchanged unless an Application Layer Gateway (ALG) modifies payload byte length.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Acknowledgment Number',
                  bits: '32 bits',
                  offset: 'Bytes 8–11',
                  valueExample: '0x00000000',
                  description: 'Next expected byte sequence number when `ACK` is set; unchanged in standard NAT/PAT.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Data Offset',
                  bits: '4 bits',
                  offset: 'Byte 12, bits 0–3',
                  valueExample: '5 (20 bytes)',
                  description: 'TCP header length in 32-bit words (`5`–`15`); unchanged by PAT.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Reserved',
                  bits: '4 bits',
                  offset: 'Byte 12, bits 4–7',
                  valueExample: '0000',
                  description: 'Reserved bits set to `0` per RFC 9293; unchanged.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Control Flags',
                  bits: '8 bits',
                  offset: 'Byte 13',
                  valueExample: '0x02 (SYN)',
                  description: 'One bit each (MSB to LSB): `CWR`, `ECE`, `URG`, `ACK`, `PSH`, `RST`, `SYN`, `FIN`. IOS-XE watches `FIN`/`RST` to shorten TCP translation timers.',
                  colorTone: 'amber',
                },
                {
                  name: 'Window Size',
                  bits: '16 bits',
                  offset: 'Bytes 14–15',
                  valueExample: '65535',
                  description: 'Receiver advertised buffer space; unchanged by NAT/PAT.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 16–17',
                  valueExample: '0x9F21 -> 0x3C07',
                  description: 'Rewritten (always): Covers the 12-byte IPv4 pseudo-header (Src/Dst IP, Protocol `6`, TCP length) plus TCP header and data. Recomputed via RFC 1624.',
                  colorTone: 'rose',
                },
                {
                  name: 'Urgent Pointer',
                  bits: '16 bits',
                  offset: 'Bytes 18–19',
                  valueExample: '0',
                  description: 'Offset from sequence number when `URG` flag is `1`; unchanged.',
                  colorTone: 'zinc',
                },
              ],
            },
            {
              id: 'ccna-nat-pat-udp-header',
              title: 'UDP Header Rewrite During PAT (8 Bytes, RFC 768)',
              subtitle:
                'PAT updates UDP Source Port (Bytes 0–1) on collision and updates Checksum (Bytes 6–7) only when the incoming checksum is nonzero',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, Protocol 17)',
                'UDP Header (8 B, RFC 768)',
              ],
              totalOverheadBytes: '8 bytes (fixed UDP header)',
              fields: [
                {
                  name: 'Source Port',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '54321 -> 54322',
                  description: 'Rewritten (on PAT collision outbound): Multiplexing key for DNS, NTP, or VoIP flows; preserved when available.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination Port',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '53 (DNS)',
                  description: 'Destination service port outbound (unchanged); restored to the Inside Local source port on outside-to-inside replies.',
                  colorTone: 'blue',
                },
                {
                  name: 'Length',
                  bits: '16 bits',
                  offset: 'Bytes 4–5',
                  valueExample: '42',
                  description: 'Length in octets of UDP header plus payload (minimum `8`); unchanged during standard NAT/PAT.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 6–7',
                  valueExample: '0x6B8E -> 0x1854 (or 0x0000)',
                  description: 'Rewritten if nonzero: Covers IPv4 pseudo-header (Src/Dst IP, Protocol `17`, UDP length), header, and payload. A value of `0x0000` means checksum unused and stays `0x0000`.',
                  colorTone: 'rose',
                },
              ],
            },
          ],
          keyTakeaways: [
            'Even static 1:1 NAT must recalculate TCP and UDP checksums because the IPv4 pseudo-header contains the translated IP address.',
            'TCP Bytes `16–17` and UDP Bytes `6–7` hold the L4 checksum; `Source Port` sits at Bytes `0–1` in both protocols.',
            'In UDP over IPv4, a checksum of `0x0000` indicates no checksum was computed and is left untouched by NAT.',
          ],
        },
      ],
      keyTakeaways: [
        'PAT (`overload`) maps many internal hosts onto one public IP using L4 source ports or ICMP Query IDs.',
        'Outbound source NAT modifies IPv4 Bytes `12–15`, decrements `TTL`, updates IPv4 Bytes `10–11`, and updates L4 port/checksum fields.',
        'TCP and UDP checksums depend on the IPv4 pseudo-header, so changing an IP alone forces L4 checksum recalculation.',
      ],
    },
    {
      id: 'ccna-nat-pat-s4',
      heading: 'IOS-XE Configuration, ACL Matching & Verification',
      summary:
        'Apply interface role markings, build precise ACL selectors, choose between interface and pool overload, and interpret NAT table output.',
      content: [
        'Translating traffic reliably on Cisco IOS-XE requires four coordinated pieces: interface role markings, an ACL matching Inside Local hosts, a translation rule (static, pool, or interface overload), and clear verification habits. This part covers configuration patterns and shows how to read `show ip nat translations` and `show ip nat statistics`.',
      ],
      lessons: [
        {
          id: 'ccna-nat-pat-s4-l1',
          heading: 'Defining Inside/Outside Interfaces & ACL Traffic Selection',
          summary:
            'Pair `ip nat inside`/`outside` boundary markings with least-privilege ACLs matching untranslated Inside Local addresses.',
          content: [
            'Every router interface participating in translation requires either `ip nat inside` (facing private hosts or VLAN subinterfaces) or `ip nat outside` (facing the ISP or external segment). On router-on-a-stick topologies, configure `ip nat inside` on each LAN subinterface (for example, `Gi0/1.10` and `Gi0/1.20`), not on the parent physical interface.',
            'For dynamic NAT and PAT, the referenced standard ACL matches the original, untranslated Inside Local source IPv4 address using wildcard masks (`0` = match bit, `1` = ignore bit). Always remember the implicit `deny any` at the end of every ACL: any subnet omitted from a `permit` ACE is forwarded untranslated rather than dropped by NAT (though an upstream ISP will typically drop the private source).',
          ],
          comparisonTable: {
            headers: ['Subnet to Translate', 'Standard ACL Entry', 'Wildcard Mask Meaning'],
            rows: [
              ['`10.10.10.0/24`', '`permit 10.10.10.0 0.0.0.255`', 'Matches first 24 bits (`10.10.10.x`)'],
              ['`192.168.0.0/16`', '`permit 192.168.0.0 0.0.255.255`', 'Matches first 16 bits (`192.168.x.x`)'],
              ['`172.16.4.10/32`', '`permit host 172.16.4.10`', 'Single-host shorthand for `0.0.0.0`'],
              ['All RFC 1918 `10.10.0.0/22`', '`permit 10.10.0.0 0.0.3.255`', 'Covers `10.10.0.0` – `10.10.3.255`'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Avoid Matching RFC 1918 Site-to-Site VPN Traffic',
            body: 'Using `permit any` in a NAT ACL accidentally translates private traffic destined for remote branches over a VPN tunnel. Permit only the specific internal subnets or use an extended ACL denying VPN destinations before permitting Internet traffic.',
          },
          keyTakeaways: [
            'Mark LAN subinterfaces individually with `ip nat inside` on router-on-a-stick links.',
            'NAT ACLs match untranslated Inside Local source addresses using wildcard masks.',
            'Unmatched packets bypass NAT translation and route out with their original private source IP.',
          ],
        },
        {
          id: 'ccna-nat-pat-s4-l2',
          heading: 'Interface Overload vs. Pool Overload Design Choices',
          summary:
            'Decide when to overload the WAN egress interface IP directly versus overloading a dedicated public IP pool.',
          content: [
            'Interface-based PAT (`ip nat inside source list <acl> interface <wan-if> overload`) borrows whatever IPv4 address is currently assigned to the outside interface. This approach suits branch offices with a single static WAN IP or a DHCP-assigned ISP address (Part 2 of DHCP/DNS/NTP) because translation automatically adapts if the ISP renews a different IP.',
            'Pool-based PAT (`ip nat inside source list <acl> pool <name> overload`) translates hosts onto one or more public addresses distinct from the point-to-point ISP link IP. Large enterprises prefer pool overload when they need more than ~64,512 concurrent sessions per protocol, want to isolate user NAT traffic from router management IPs, or must share a routed `/29` or `/28` block assigned by the ISP.',
          ],
          comparisonTable: {
            headers: ['Design Factor', 'Interface Overload', 'Pool Overload'],
            rows: [
              ['ISP Assignment', 'Single `/30` or DHCP WAN IP', 'Dedicated public IP block (e.g., `/29`)'],
              ['Adapts to DHCP WAN IP?', 'Yes, automatic', 'No (static start/end IPs)'],
              ['Session Scale Ceiling', '1 IP (~64,512 ports/proto)', 'Pool IPs × ~64,512 ports/proto'],
              ['ISP Return Route Needed?', 'No (ISP owns connected WAN subnet)', 'Yes (ISP must route pool block to router)'],
              ['Router Alias / Local IP', 'Shares router WAN interface IP', 'Keeps NAT distinct from router control plane'],
            ],
          },
          keyTakeaways: [
            'Use `interface ... overload` for single-IP or DHCP WAN links.',
            'Use `pool ... overload` when overloading multiple public IPs or separating NAT traffic from the WAN interface IP.',
            'Any NAT pool outside the connected ISP link subnet requires a return route from the ISP back to the NAT router.',
          ],
        },
        {
          id: 'ccna-nat-pat-s4-l3',
          heading: 'Reading the NAT Translation Table & Statistics',
          summary:
            'Decode `show ip nat translations` rows and spot hits, misses, pool utilization, and active timeouts in `show ip nat statistics`.',
          content: [
            'Run `show ip nat translations` to view active static (`---` in protocol/outside columns) and extended (full 5-tuple) translations. Each row prints `Pro` (`tcp`, `udp`, `icmp`, or `---`), `Inside global`, `Inside local`, `Outside local`, and `Outside global` with colon-separated port numbers (or ICMP Query IDs) on extended entries.',
            'Run `show ip nat statistics` to inspect overall NAT health: total active translations broken down by `static`, `dynamic`, and `extended`, exact interface lists marked `Inside` and `Outside`, cumulative `Hits` (packets matched an existing translation) and `Misses` (packets requiring a new binding, including failed allocations), `Expired translations`, and per-pool percentage of addresses allocated.',
          ],
          sequence: [
            {
              label: 'Check Active Counts & Interfaces',
              detail: 'In `show ip nat statistics`, confirm both `Outside interfaces:` and `Inside interfaces:` list the expected physical or subinterface names.',
            },
            {
              label: 'Inspect Hits, Misses & Pool Usage',
              detail: 'Verify `Hits` increments for ongoing sessions, watch `allocated` vs. `total addresses` in dynamic pools, and check `misses` for allocation failures.',
            },
            {
              label: 'Trace a Specific Flow Tuple',
              detail: 'Run `show ip nat translations` (or add `verbose` for timers/flags) to verify the exact `Inside local -> Inside global` rewrite and port assignment.',
            },
            {
              label: 'Clear Stale Dynamic Entries Carefully',
              detail: 'Use `clear ip nat translation *` only when needed after policy edits; it drops dynamic/PAT flows immediately (static entries remain intact).',
            },
          ],
          callout: {
            type: 'best-practice',
            title: 'Expect High Misses on Short-Lived Flows',
            body: 'In `show ip nat statistics`, `Misses` increments once on the first packet of every brand-new flow before the entry is created—so a small rise is normal. Sustained rising `Misses` combined with `0` active translations or `100%` pool allocation indicates a failure.',
          },
          keyTakeaways: [
            '`show ip nat translations` lists columns in the order `Pro`, `Inside global`, `Inside local`, `Outside local`, `Outside global`.',
            '`show ip nat statistics` surfaces `Inside`/`Outside` interfaces, `Hits`, `Misses`, `Expired translations`, and pool allocation percent.',
            '`clear ip nat translation *` clears active dynamic entries without deleting static 1:1 mappings.',
          ],
        },
      ],
      keyTakeaways: [
        'Combine `ip nat inside`/`outside`, wildcard ACLs, and either static, pool, or `overload` rules.',
        'Choose `interface ... overload` for single/DHCP WAN links and `pool ... overload` for multi-IP routed blocks.',
        'Use `show ip nat translations` and `show ip nat statistics` together to prove both configuration and live traffic flow.',
      ],
    },
    {
      id: 'ccna-nat-pat-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Isolate missing translations, ACL misses, dynamic pool exhaustion, missing ISP return routes, and stale NAT bindings using IOS-XE CLI checks.',
      content: [
        'NAT failures rarely trigger console errors; instead, private packets leak untranslated, drop silently at the pool ceiling, or strand return traffic at the ISP. This final part pairs a systematic five-step troubleshooting workflow with the five most common CCNA failure modes tied directly to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-nat-pat-s5-l1',
          heading: 'Structured NAT Troubleshooting Workflow',
          summary:
            'Follow a deterministic sequence from interface role verification through RIB lookup, ACL counters, translation table, and statistics.',
          content: [
            'When private hosts cannot reach public destinations across a NAT router, start with the two prerequisites from Part 1: verify routing exists to the destination (inside-to-outside routes before translating) and verify both `ip nat inside` and `ip nat outside` appear on the correct interfaces in `show ip nat statistics`.',
            'Next, inspect `show access-lists` to verify the NAT ACL `matches` counter increments for the client subnet, then check `show ip nat translations` for the active binding. If the translation exists yet replies never return, verify the ISP holds a return route covering the Inside Global address and check whether any inbound firewall or ACL blocks the reply.',
          ],
          sequence: [
            {
              label: 'Confirm Reachability & Routing First',
              detail: 'Test `show ip route <dest>` and verify default routing exists; inside-to-outside packets never trigger NAT if the RIB lookup fails (Part 1).',
            },
            {
              label: 'Audit Interface Role Markings',
              detail: 'Run `show ip nat statistics` and confirm `Inside interfaces` and `Outside interfaces` match the actual LAN and WAN egress ports.',
            },
            {
              label: 'Inspect NAT ACL Hit Counters',
              detail: 'Run `show access-lists` to confirm the client Inside Local source IP matches a `permit` ACE rather than falling into the implicit `deny any`.',
            },
            {
              label: 'Validate Translation & Pool State',
              detail: 'Check `show ip nat translations` for expected `Inside global`/`Inside local` entries and check pool `allocated` percent in `show ip nat statistics`.',
            },
            {
              label: 'Verify Return Path & Clear Stale State',
              detail: 'Confirm the ISP routes the Inside Global pool back to the router and run `clear ip nat translation *` if old bindings reflect pre-change config.',
            },
          ],
          keyTakeaways: [
            'Verify routing before NAT because IOS-XE routes inside-to-outside packets prior to translating.',
            'ACL hit counters quickly prove whether Inside Local traffic matched the NAT rule.',
            'A valid translation entry with zero replies points to an ISP return-route gap or upstream ACL block.',
          ],
        },
        {
          id: 'ccna-nat-pat-s5-l2',
          heading: 'Diagnosing Overload Limits, Stale Entries & Asymmetric Paths',
          summary:
            'Map common live symptoms directly to the IOS-XE command that proves the underlying fault.',
          content: [
            'Once basic syntax is correct, operational NAT outages typically trace back to one of four subtle causes: omitted `overload` causing pool exhaustion, stale dynamic bindings masking a modified NAT rule, mismatched netmasks/pool boundaries, or asymmetric return paths that bypass the stateful NAT router entirely.',
            'Use the symptom-to-command matrix below to separate control-plane syntax mistakes from live exhaustion or routing asymmetry quickly during lab and exam scenarios.',
          ],
          comparisonTable: {
            headers: ['Observed Symptom', 'Primary Command to Run', 'Diagnostic Clue', 'Fix Direction'],
            rows: [
              ['Zero translations created', '`show ip nat statistics` / `show access-lists`', 'Missing `Inside`/`Outside` interface or `0` ACL matches', 'Fix interface role or ACL wildcard mask'],
              ['First `N` hosts work, host `N+1` drops', '`show ip nat statistics`', 'Pool `allocated` at `100%`, rising `misses`', 'Add `overload` keyword or expand pool'],
              ['Translation exists, no reply packets', '`show ip route` (ISP / upstream)', 'Pool IP outside connected WAN subnet lacks return route', 'Add ISP route or switch to interface overload'],
              ['New NAT rule ignored by existing host', '`show ip nat translations`', 'Old dynamic binding persists from before edit', 'Run `clear ip nat translation *`'],
              ['Connections reset on dual-WAN edge', '`show ip nat translations verbose`', 'Return packet enters a second router without session state', 'Ensure symmetric routing or HSRP active edge'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Verify NAT Changes From an Internal Host, Not the Router',
            body: 'Packets originated locally by the router itself (such as a plain `ping 8.8.8.8`) do not traverse an `ip nat inside` interface and will not trigger inside source NAT. Always test with traffic entering an inside interface (or `ping 8.8.8.8 source <inside-int>` only if local policy NAT is used—prefer a real client host).',
          },
          keyTakeaways: [
            'Always test inside source NAT using transit traffic entering an `ip nat inside` interface.',
            'Pool `100%` allocation points straight to a missing `overload` keyword.',
            'Stateful NAT requires symmetric paths so reply packets traverse the router holding the binding.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Missing or Reversed ip nat inside / ip nat outside Commands',
          triggerCondition: 'Configuring `ip nat inside source ...` while omitting `ip nat inside`/`outside` or swapping them between LAN and WAN ports.',
          behavior: 'IOS-XE never invokes the translation engine across the boundary (see Part 1). `show ip nat translations` stays empty, `Hits` remains `0`, and private RFC 1918 packets exit toward the ISP where upstream filters drop them.',
          remediation: 'Verify `Inside interfaces:` and `Outside interfaces:` in `show ip nat statistics` and place `ip nat inside` on LAN ports/subinterfaces and `ip nat outside` on WAN egress.',
          relatedProtocol: 'NAT Boundary (Part 1)',
        },
        {
          title: 'NAT ACL Misses Inside Local Subnets or Uses Wrong Wildcard',
          triggerCondition: 'ACL references the wrong subnet, uses a subnet mask (`255.255.255.0`) instead of a wildcard (`0.0.0.255`), or matches the Inside Global IP instead of Inside Local.',
          behavior: 'Traffic fails to match any `permit` ACE (see Part 4), hits the implicit `deny any`, and bypasses NAT untouched—leaving private source IPs leaking onto the WAN link.',
          remediation: 'Check `show access-lists` for match counters, rewrite ACEs with accurate wildcard masks targeting untranslated Inside Local prefixes, and clear stale bindings.',
          relatedProtocol: 'ACLs / Inside Local (Parts 1 & 4)',
        },
        {
          title: 'Dynamic Pool Exhaustion Without overload Keyword',
          triggerCondition: 'Configuring `ip nat inside source list 1 pool PUB_POOL` with a small pool (e.g., 2 public IPs) and omitting `overload`.',
          behavior: 'IOS-XE maps one active host per public IP (see Part 2). Once all pool addresses are allocated (`100%`), additional internal hosts drop and `Misses` climbs steadily in `show ip nat statistics` until old bindings time out.',
          remediation: 'Append `overload` to convert the rule to PAT (`ip nat inside source list 1 pool PUB_POOL overload`) and run `clear ip nat translation *` if needed.',
          relatedProtocol: 'Dynamic Pool / PAT (Parts 2 & 3)',
        },
        {
          title: 'Missing ISP Return Route for Dedicated Inside Global Pool',
          triggerCondition: 'A NAT pool or static 1:1 mapping uses a public IP block (e.g., `203.0.113.16/29`) different from the connected WAN link subnet (`198.51.100.0/30`), and the ISP lacks a route to that block.',
          behavior: 'Outbound inside-to-outside packets translate normally and create entries in `show ip nat translations` (see Part 4), yet replies addressed to `203.0.113.x` never return to the NAT router.',
          remediation: 'Ensure the ISP routes the Inside Global subnet to the customer WAN IP (or use `interface <wan-if> overload` when only the link IP is routed).',
          relatedProtocol: 'Routing / Pool Design (Part 4)',
        },
        {
          title: 'Stale NAT Translations Mask Configuration Changes',
          triggerCondition: 'Editing a NAT ACL, pool range, or static mapping while active dynamic entries from the previous configuration still sit in memory.',
          behavior: 'IOS-XE refuses to remove an in-use pool or keeps forwarding existing flows using cached translation entries (see Part 4), causing unpredictable test results after a change.',
          remediation: 'Run `clear ip nat translation *` (or clear specific tuples) before editing or retesting NAT pools, then verify fresh entries in `show ip nat translations`.',
          relatedProtocol: 'NAT Table State (Part 4)',
        },
      ],
      keyTakeaways: [
        'Use `show ip nat statistics`, `show access-lists`, and `show ip nat translations` together to pinpoint NAT faults fast.',
        'Missing `overload`, reversed interface markings, and missing ISP return routes explain the majority of CCNA NAT outages.',
        'Always clear stale dynamic entries after modifying pool or ACL rules.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-nat-static',
      title: 'Static 1:1 Inside Source NAT',
      mode: 'Global Config',
      syntax: 'ip nat inside source static <local-ip> <global-ip>',
      purpose:
        'Create a permanent bidirectional 1:1 mapping so an internal DMZ server stays reachable at a fixed public IPv4 address.',
      exampleConfig: `interface GigabitEthernet0/1
 ip address 10.10.20.1 255.255.255.0
 ip nat inside
!
interface GigabitEthernet0/0
 ip address 203.0.113.2 255.255.255.252
 ip nat outside
!
ip nat inside source static 10.10.20.10 203.0.113.10`,
      sampleOutput: `R1# show ip nat translations
Pro Inside global      Inside local       Outside local      Outside global
--- 203.0.113.10       10.10.20.10        ---                ---`,
      annotations: [
        { token: 'ip nat inside', explanation: 'Marks the LAN/DMZ-facing interface holding Inside Local hosts.' },
        { token: 'ip nat outside', explanation: 'Marks the ISP-facing interface facing Outside Global hosts.' },
        { token: '10.10.20.10', explanation: 'Inside Local private IPv4 address assigned to the internal server.' },
        { token: '203.0.113.10', explanation: 'Inside Global public IPv4 address seen on the Internet.' },
      ],
    },
    {
      id: 'cmd-ccna-nat-pool-overload',
      title: 'Dynamic Pool PAT (NAT Overload)',
      mode: 'Global Config',
      syntax: 'ip nat pool <name> <start-ip> <end-ip> {netmask <mask> | prefix-length <len>}\nip nat inside source list {<num> | <name>} pool <name> overload',
      purpose:
        'Translate ACL-matched internal hosts onto one or more dedicated public IPv4 addresses using Layer 4 port multiplexing.',
      exampleConfig: `ip access-list standard NAT_USERS
 permit 10.10.10.0 0.0.0.255
!
ip nat pool PUB_POOL 203.0.113.17 203.0.113.18 netmask 255.255.255.248
ip nat inside source list NAT_USERS pool PUB_POOL overload`,
      sampleOutput: `R1# show ip nat statistics | section pool
pool PUB_POOL: netmask 255.255.255.248
        start 203.0.113.17 end 203.0.113.18
        type generic, total addresses 2, allocated 1 (50%), misses 0`,
      annotations: [
        { token: 'list NAT_USERS', explanation: 'Standard ACL identifying untranslated Inside Local source addresses.' },
        { token: 'netmask 255.255.255.248', explanation: 'Subnet sanity check verifying pool start/end IPs belong to the same subnet.' },
        { token: 'overload', explanation: 'Enables PAT so thousands of hosts share the pool using TCP/UDP ports or ICMP Query IDs.' },
      ],
    },
    {
      id: 'cmd-ccna-nat-int-overload',
      title: 'Interface-Based PAT (NAT Overload)',
      mode: 'Global Config',
      syntax: 'ip nat inside source list {<num> | <name>} interface <wan-if> overload',
      purpose:
        'Share the outside WAN interface IPv4 address directly across all permitted internal hosts, adapting automatically to DHCP WAN updates.',
      exampleConfig: `access-list 10 permit 192.168.10.0 0.0.0.255
interface GigabitEthernet0/1
 ip nat inside
interface GigabitEthernet0/0
 ip address dhcp
 ip nat outside
!
ip nat inside source list 10 interface GigabitEthernet0/0 overload`,
      sampleOutput: `R1# show ip nat translations
Pro Inside global      Inside local       Outside local      Outside global
tcp 203.0.113.2:51234  192.168.10.10:51234 198.51.100.20:443 198.51.100.20:443
tcp 203.0.113.2:51235  192.168.10.11:51234 198.51.100.20:443 198.51.100.20:443`,
      annotations: [
        { token: 'list 10', explanation: 'Numbered standard ACL permitting `192.168.10.0/24` Inside Local hosts.' },
        { token: 'interface GigabitEthernet0/0', explanation: 'Borrows the current IPv4 address of the outside interface as Inside Global.' },
        { token: 'overload', explanation: 'Remaps colliding source ports (`51234` -> `51235`) across hosts.' },
      ],
    },
    {
      id: 'cmd-ccna-nat-show-translations',
      title: 'Verify Active NAT Translations',
      mode: 'Privileged EXEC',
      syntax: 'show ip nat translations [verbose]',
      purpose:
        'Display active static mappings and extended PAT entries showing protocol, ports, and all four NAT address perspectives.',
      exampleConfig: `R1# show ip nat translations`,
      sampleOutput: `Pro Inside global      Inside local       Outside local      Outside global
--- 203.0.113.10       10.10.20.10        ---                ---
icmp 203.0.113.2:14    10.10.10.25:14     198.51.100.5:14    198.51.100.5:14
udp 203.0.113.2:54321  10.10.10.25:54321  8.8.8.8:53         8.8.8.8:53
tcp 203.0.113.2:51234  10.10.10.25:51234  198.51.100.20:443  198.51.100.20:443`,
      annotations: [
        { token: 'Pro', explanation: 'Protocol (`tcp`, `udp`, `icmp`, or `---` for a static base mapping).' },
        { token: 'Inside global', explanation: 'Public translated IPv4 address (and port/ID) seen on the outside.' },
        { token: 'Inside local', explanation: 'Original RFC 1918 private IPv4 address (and port/ID) inside the LAN.' },
        { token: 'Outside local / global', explanation: 'External server IP; identical in standard inside source NAT.' },
      ],
    },
    {
      id: 'cmd-ccna-nat-show-statistics',
      title: 'Verify NAT Statistics, Interfaces & Pool Usage',
      mode: 'Privileged EXEC',
      syntax: 'show ip nat statistics',
      purpose:
        'Audit total translation counts, configured inside/outside interface lists, hit/miss counters, expired entries, and pool allocation percentages.',
      exampleConfig: `R1# show ip nat statistics`,
      sampleOutput: `Total active translations: 4 (1 static, 3 dynamic; 3 extended)
Peak translations: 18, occurred 00:14:22 ago
Outside interfaces:
  GigabitEthernet0/0
Inside interfaces:
  GigabitEthernet0/1
Hits: 412  Misses: 27
CEF Translated packets: 439, CEF Punted packets: 0
Expired translations: 23
Dynamic mappings:
-- Inside Source
[Id: 1] access-list NAT_USERS pool PUB_POOL refcount 3
 pool PUB_POOL: netmask 255.255.255.248
        start 203.0.113.17 end 203.0.113.18
        type generic, total addresses 2, allocated 1 (50%), misses 0`,
      annotations: [
        { token: 'Outside/Inside interfaces', explanation: 'Proves whether interface role markings are configured correctly.' },
        { token: 'Hits / Misses', explanation: 'Hits match existing bindings; Misses trigger new allocations (or reflect failures).' },
        { token: 'allocated 1 (50%)', explanation: 'Shows dynamic pool utilization; `100%` without `overload` indicates exhaustion.' },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-ipv4-subnetting-vlsm',
      targetTitle: 'IPv4 Addressing, Subnetting & VLSM',
      relationship: 'depends-on',
      explanation:
        'NAT exists specifically to map RFC 1918 private subnets to scarce public CIDR blocks and requires exact netmask calculations for `ip nat pool` and wildcard ACLs.',
      examScenario:
        'Given a `/29` public pool or a `172.16.0.0/12` private network, confirm whether addresses are private RFC 1918 space and compute the matching wildcard mask.',
    },
    {
      targetTopicId: 'ccna-ipv4-acls',
      targetTitle: 'IPv4 Access Control Lists (Standard & Extended)',
      relationship: 'interacts-with',
      explanation:
        'Dynamic NAT and PAT reference standard or extended ACLs to select Inside Local hosts, and interface security ACLs depend on the NAT order of operations.',
      examScenario:
        'An inbound ACL on `ip nat outside` must match the Inside Global destination IP, whereas an inbound ACL on `ip nat inside` matches the Inside Local source IP.',
    },
    {
      targetTopicId: 'ccna-routing-table-static',
      targetTitle: 'Routing Table Lookup, Forwarding Decisions & IPv4/IPv6 Static Routing',
      relationship: 'interacts-with',
      explanation:
        'Inside-to-outside flows consult the RIB before NAT executes, while dedicated public NAT pools require return routes from the ISP back to the edge router.',
      examScenario:
        'Active NAT translations appear in `show ip nat translations`, yet return pings fail because the ISP lacks a static route toward the enterprise Inside Global pool.',
    },
    {
      targetTopicId: 'ccna-dhcp-dns-ntp',
      targetTitle: 'DHCP (Server, Client & Relay), DNS & NTP',
      relationship: 'interacts-with',
      explanation:
        'Branch routers receiving their public WAN IP dynamically via `ip address dhcp` rely on `interface ... overload` PAT, and DHCP-leased LAN clients depend on PAT for Internet access.',
      examScenario:
        'A branch router loses Internet access after its ISP DHCP lease changes because it relied on a hardcoded NAT pool rather than `interface Gi0/0 overload`.',
    },
  ],
  labGuide: {
    title: 'Configuring Static NAT, Dynamic Pool NAT & Interface PAT on IOS-XE',
    estimatedMinutes: 35,
    difficulty: 'Intermediate',
    topologyPresetId: 'enarsi-l3-core',
    objectives: [
      'Mark `ip nat inside` and `ip nat outside` boundaries cleanly on an edge router.',
      'Configure static 1:1 NAT for a DMZ server and verify bidirectional translation.',
      'Deploy dynamic pool PAT and interface overload, then confirm port remapping and pool stats.',
      'Troubleshoot an omitted `overload` keyword and an ACL wildcard mismatch.',
    ],
    devices: [
      {
        name: 'R1',
        role: 'Enterprise NAT Edge Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.10.10.1/24 inside)', 'Gi2 (203.0.113.2/30 outside)'],
      },
      {
        name: 'R2',
        role: 'Simulated ISP Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (203.0.113.1/30)', 'Lo0 (198.51.100.20/32)'],
      },
      {
        name: 'PC1',
        role: 'Inside User Host 1',
        platform: 'VPCS / Host',
        interfaces: ['eth0 (10.10.10.10/24, GW 10.10.10.1)'],
      },
      {
        name: 'SRV1',
        role: 'Inside DMZ Web Server',
        platform: 'Linux / Host',
        interfaces: ['eth0 (10.10.10.50/24, GW 10.10.10.1)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Mark NAT Boundaries & Configure Default Routing',
        instruction:
          'Configure `ip nat inside` on R1 Gi1, `ip nat outside` on R1 Gi2, and a default route pointing to ISP R2 `203.0.113.1`. Add a return route on R2 for pool `203.0.113.16/29`.',
        cliHint: 'ip route 0.0.0.0 0.0.0.0 203.0.113.1',
        verificationCommand: 'show ip nat statistics',
        expectedResult: 'R1 lists Gi1 under Inside interfaces and Gi2 under Outside interfaces.',
      },
      {
        stepNumber: 2,
        title: 'Configure Static 1:1 NAT for SRV1',
        instruction:
          'Map Inside Local `10.10.10.50` permanently to Inside Global `203.0.113.18` and ping `203.0.113.18` from ISP R2.',
        cliHint: 'ip nat inside source static 10.10.10.50 203.0.113.18',
        verificationCommand: 'show ip nat translations',
        expectedResult: 'Permanent `--- 203.0.113.18 10.10.10.50 --- ---` entry appears and pings from R2 succeed.',
      },
      {
        stepNumber: 3,
        title: 'Configure Dynamic Pool PAT Overload for User Traffic',
        instruction:
          'Create standard ACL `NAT_LAN` permitting `10.10.10.0 0.0.0.255`, define `ip nat pool EDGE_POOL 203.0.113.17 203.0.113.17 netmask 255.255.255.248`, and bind with `overload`.',
        cliHint: 'ip nat inside source list NAT_LAN pool EDGE_POOL overload',
        verificationCommand: 'show ip nat translations',
        expectedResult: 'Multiple pings or TCP sessions from PC1 translate to `203.0.113.17` with distinct port/ID values.',
      },
      {
        stepNumber: 4,
        title: 'Inspect Statistics & Switch to Interface Overload',
        instruction:
          'Review `Hits`, `Misses`, and pool utilization, then replace the pool binding with `interface Gi2 overload` and verify fresh translations after clearing dynamic entries.',
        cliHint: 'clear ip nat translation *',
        verificationCommand: 'show ip nat statistics',
        expectedResult: 'New flows from PC1 translate to `203.0.113.2` (Gi2 IP) and `Hits` increments.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom: 'PC1 reaches `198.51.100.20`, yet a second host fails immediately and `Misses` climbs in `show ip nat statistics`.',
        rootCause: 'The `ip nat inside source list NAT_LAN pool EDGE_POOL` rule omitted `overload`, exhausting the 1-IP pool.',
        fix: 'Re-enter the command with `overload` appended and verify multiple extended translations appear.',
      },
      {
        symptom: 'Pings from PC1 leave R1 with source IP `10.10.10.10` and `show ip nat translations` stays empty.',
        rootCause: 'Either `ip nat inside`/`outside` was missing/swapped or ACL `NAT_LAN` failed to match `10.10.10.0/24`.',
        fix: 'Check `show ip nat statistics` interface lists and `show access-lists NAT_LAN` match counters.',
      },
      {
        symptom: 'Extended NAT entries appear on R1 for `203.0.113.17`, yet pings from PC1 time out completely.',
        rootCause: 'ISP router R2 lacks a return route for `203.0.113.16/29` pointing to `203.0.113.2`.',
        fix: 'Add `ip route 203.0.113.16 255.255.255.248 203.0.113.2` on R2.',
      },
    ],
  },
};
