import type { Topic } from '@/types/curriculum';

export const ccnaDhcpDnsNtpTopic: Topic = {
  id: 'ccna-dhcp-dns-ntp',
  certId: 'ccna-200-301',
  domainId: 'ccna-d4',
  blueprintCode: '4.2',
  title: 'DHCP (Server, Client & Relay), DNS & NTP',
  subtitle:
    'DHCPv4 DORA, Message Format, IOS Server/Client/Relay, DNS Hierarchy & 12-Byte Header, and NTPv4 Stratum, 48-Byte Header & Verification',
  summary:
    'Master three core enterprise IP services on Cisco IOS-XE for CCNA 200-301 domains 4.2, 4.3, and 4.6: DHCPv4 DORA exchanges, BOOTP/magic cookie/options header fields, IOS-XE DHCP server pools, exclusions, client mode, and `ip helper-address` relay (`giaddr`); DNS recursive vs. authoritative lookup, `UDP`/`TCP 53`, 12-byte header, and resource records (`A`, `AAAA`, `CNAME`, `PTR`); and NTPv4 stratum 0–15 hierarchy, 48-byte packet header, operating modes, authentication, and verification.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 60,
  protocolTags: ['DHCP', 'Services', 'Subnetting', 'Troubleshooting'],
  rfcReferences: ['RFC 2131', 'RFC 2132', 'RFC 1035', 'RFC 3596', 'RFC 5905', 'RFC 7822'],
  officialDocs: [
    {
      title: 'IP Addressing: DHCP Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipaddr_dhcp/configuration/xe-17/dhcp-xe-17-book.html',
      note: 'Covers IOS-XE DHCPv4 server pools, excluded ranges, DHCP client mode, and `ip helper-address` relay.',
    },
    {
      title: 'Network Management Configuration Guide, Cisco IOS XE 17 (NTP)',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/bsm/configuration/xe-17/bsm-xe-17-book.html',
      note: 'Covers NTP client, server, `ntp master`, authentication keys, and `show ntp associations`/`status`.',
    },
    {
      title: 'RFC 2131 — Dynamic Host Configuration Protocol',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc2131',
      note: 'Defines the DORA handshake, lease timers (`T1`/`T2`), `giaddr` relay behavior, and 240-byte fixed message header.',
    },
    {
      title: 'RFC 1035 — Domain Names: Implementation and Specification',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc1035',
      note: 'Defines the 12-byte DNS header, `UDP`/`TCP 53` transport rules, and core resource records.',
    },
    {
      title: 'RFC 5905 — Network Time Protocol Version 4 (NTPv4)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc5905',
      note: 'Defines stratum 0–16 hierarchy, operating modes, four-timestamp clock math, and the 48-byte NTPv4 header.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Branch / Distribution Layer 3 Switch or Router (Catalyst 9300 / ISR 4000)',
      roleInDomain:
        'Acts as the DHCPv4 relay agent (`ip helper-address`) on user VLAN SVIs/interfaces, or serves small branches directly as an IOS-XE DHCP server.',
      protocolExchange:
        'Converts broadcast DHCP Discover/Request (`255.255.255.255`, `UDP 67`) into unicast messages carrying `giaddr`, and queries DNS (`UDP/TCP 53`) and NTP (`UDP 123`) as a management client.',
      failureImpact:
        'Omitting `ip helper-address` isolates remote VLANs from centralized DHCP servers, leaving clients with APIPA (`169.254.x.x`) addresses.',
    },
    {
      equipmentType: 'Centralized DHCP Server (Windows / Infoblox / Linux)',
      roleInDomain:
        'Maintains IPv4 scopes, reservations, lease databases, and option payloads across all campus subnets.',
      protocolExchange:
        'Reads `giaddr` from relayed requests (`UDP 67`) to choose the correct scope and replies unicast to the relay router’s `giaddr`.',
      failureImpact:
        'A missing return route from the DHCP server back to the `giaddr` subnet silently drops Offers before they ever reach clients.',
    },
    {
      equipmentType: 'Enterprise Recursive DNS Resolver',
      roleInDomain:
        'Resolves hostnames on behalf of endpoints and network devices, caching responses until record TTL expires.',
      protocolExchange:
        'Accepts `UDP 53` queries (falling back to `TCP 53` on truncation or zone transfer), traverses root/TLD/authoritative servers, and returns `A`/`AAAA`/`CNAME`/`PTR` records.',
      failureImpact:
        'An unreachable resolver stalls IOS-XE CLI commands when `ip domain lookup` is enabled and breaks FQDN-based applications.',
    },
    {
      equipmentType: 'Primary / Secondary NTP Time Server',
      roleInDomain:
        'Distributes synchronized UTC time down the stratum hierarchy to routers, switches, firewalls, and syslog collectors.',
      protocolExchange:
        'Exchanges 48-byte NTPv4 packets on `UDP 123` containing four timestamps (`T1`–`T4`) and optional MD5/SHA authentication digests.',
      failureImpact:
        'Clock drift invalidates X.509 certificates, breaks Kerberos authentication, and scrambles syslog event correlation across devices.',
    },
  ],
  prerequisites: [
    'ccna-network-architectures',
    'ccna-ipv4-subnetting-vlsm',
    'ccna-routing-table-static',
  ],
  relatedTopicIds: [
    'ccna-nat-pat',
    'ccna-snmp-syslog-qos-mgmt',
    'ccna-layer2-wireless-security',
    'ccna-routing-table-static',
  ],
  sections: [
    {
      id: 'ccna-dhcp-dns-ntp-s1',
      heading: 'Infrastructure Services Overview & Roles',
      summary:
        'See how DHCP, DNS, and NTP cooperate across an enterprise campus and compare their transport protocols, ports, and broadcast boundaries.',
      content: [
        'IP forwarding alone does not make an enterprise network usable. Clients need automatic IPv4 configuration (DHCP), humans and applications rely on hostname resolution (DNS), and security logs, certificates, and authentication protocols depend on accurate shared time (NTP). This part maps all three services onto campus devices and summarizes their transport characteristics.',
      ],
      equipmentDiagram: {
        id: 'ccna-dhcp-dns-ntp-services-diagram',
        title: 'Enterprise IP Services: DHCP Relay, DNS & NTP Architecture',
        caption:
          'User VLAN clients broadcast DHCP on Layer 2; the gateway router relays unicast requests with `giaddr` (`UDP 67`) while endpoints and routers reach DNS (`UDP/TCP 53`) and NTP (`UDP 123`).',
        nodes: [
          { id: 'client', label: 'Access Client', role: 'DHCP / DNS Endpoint', x: 78, y: 130, tone: 'emerald' },
          { id: 'relay', label: 'Relay Router', role: 'ip helper-address (giaddr)', x: 255, y: 130, tone: 'blue' },
          { id: 'dhcp', label: 'DHCP Server', role: 'UDP 67 / 68 Scopes', x: 435, y: 46, tone: 'cyan' },
          { id: 'dns', label: 'DNS Server', role: 'UDP / TCP 53', x: 435, y: 130, tone: 'amber' },
          { id: 'ntp', label: 'NTP Server', role: 'Stratum 2 (UDP 123)', x: 435, y: 214, tone: 'violet' },
          { id: 'gps', label: 'Stratum 1 Ref', role: 'GPS / Atomic Clock', x: 608, y: 214, tone: 'rose' },
        ],
        links: [
          { fromId: 'client', toId: 'relay', label: 'DORA Broadcast', protocol: 'UDP 67/68' },
          { fromId: 'relay', toId: 'dhcp', label: 'Unicast + giaddr', protocol: 'UDP 67' },
          { fromId: 'relay', toId: 'dns', label: 'Queries / Replies', protocol: 'UDP/TCP 53', bidirectional: true },
          { fromId: 'relay', toId: 'ntp', label: 'Time Sync', protocol: 'UDP 123', bidirectional: true },
          { fromId: 'ntp', toId: 'gps', label: 'Stratum 1 Sync', protocol: 'UDP 123' },
        ],
      },
      lessons: [
        {
          id: 'ccna-dhcp-dns-ntp-s1-l1',
          heading: 'How DHCP, DNS & NTP Support Enterprise Operations',
          summary:
            'Connect automatic IPv4 provisioning, name resolution, and clock synchronization to real operational dependencies.',
          content: [
            'DHCP removes manual static IP administration by dynamically leasing IPv4 addresses alongside subnet masks, default gateways, domain names, and DNS server addresses. Without DHCP, moving a laptop between VLANs or onboarding hundreds of wireless clients becomes error-prone and prone to duplicate IP conflicts.',
            'DNS translates human-readable names such as `www.example.com` into IPv4 (`A`) or IPv6 (`AAAA`) addresses, allowing servers to migrate IPs without reconfiguring clients. NTP keeps every router, switch, firewall, and server aligned to Coordinated Universal Time (UTC) so syslog timestamps (see SNMP/Syslog topic), digital certificate validity checks, and Kerberos tickets remain trustworthy.',
          ],
          keyTakeaways: [
            'DHCP supplies Layer 3 host identity and network parameters (mask, gateway, DNS servers, lease duration).',
            'DNS decouples applications and IOS-XE CLI destinations from volatile IP addresses.',
            'NTP synchronizes device clocks to UTC for accurate log correlation, certificates, and authentication.',
          ],
        },
        {
          id: 'ccna-dhcp-dns-ntp-s1-l2',
          heading: 'Transport Ports, Broadcast Scope & Control-Plane Placement',
          summary:
            'Contrast DHCP, DNS, and NTP transport protocols, well-known UDP/TCP ports, and routing scope across Layer 3 boundaries.',
          content: [
            'All three CCNA IP services ride over UDP for lightweight request-response transactions, yet only DNS regularly switches to TCP (port `53`) when messages exceed UDP limits or during zone transfers. DHCPv4 is unique because an unconfigured client has no IP address yet, forcing initial client messages to use Layer 2/3 limited broadcast (`255.255.255.255`) unless a relay agent intervenes (Part 2).',
            'Routers, switches, and firewalls must explicitly permit these ports on control-plane and transit ACLs. Blocking `UDP 123` silently freezes NTP synchronization at stratum `16`, while blocking `TCP 53` breaks large DNSSEC-signed responses and truncated answers even when small `UDP 53` lookups still succeed.',
          ],
          comparisonTable: {
            headers: ['Service', 'Protocol & Ports', 'Initial Addressing', 'Crosses L3 Router?'],
            rows: [
              ['DHCPv4', '`UDP 67` (server), `UDP 68` (client)', 'Broadcast (`255.255.255.255`) initially', 'No — requires relay (`ip helper-address`)'],
              ['DNS', '`UDP 53` (queries), `TCP 53` (truncated/zone transfer)', 'Unicast to configured resolver IP', 'Yes — routed normally'],
              ['NTPv4', '`UDP 123` (client and server)', 'Unicast (or optional broadcast/multicast)', 'Yes — routed normally'],
            ],
          },
          keyTakeaways: [
            'Remember the port asymmetry in DHCPv4: server listens on `UDP 67`, client listens on `UDP 68`.',
            'DNS uses `UDP 53` for standard queries and `TCP 53` for truncated responses and zone transfers.',
            'NTP uses `UDP 123` as both source and destination port in standard client/server exchanges.',
          ],
        },
      ],
      keyTakeaways: [
        'DHCP, DNS, and NTP provide addressing, naming, and synchronized time across enterprise networks.',
        'Know each service’s transport port: DHCP `UDP 67/68`, DNS `UDP/TCP 53`, NTP `UDP 123`.',
        'Only DHCPv4 requires an L3 relay agent because initial client packets use local broadcast.',
      ],
    },
    {
      id: 'ccna-dhcp-dns-ntp-s2',
      heading: 'DHCPv4: DORA, Message Format, Server, Client & Relay',
      summary:
        'Trace the four-message DORA exchange and lease timers, inspect the 240-byte BOOTP/DHCP header, configure IOS-XE server/client modes, and trace `ip helper-address` relay.',
      content: [
        'DHCPv4 (RFC 2131) extends legacy BOOTP with dynamic time-limited leases and extensible TLV options (RFC 2132). This part walks from the DORA handshake and lease renewals into the wire header, then shows Cisco IOS-XE acting as a DHCP server, DHCP client, and DHCP relay agent.',
      ],
      lessons: [
        {
          id: 'ccna-dhcp-dns-ntp-s2-l1',
          heading: 'The DORA Four-Way Exchange & Lease Renewal Timers',
          summary:
            'Follow Discover, Offer, Request, and Acknowledge packet directions plus `T1` renewal and `T2` rebinding timers.',
          content: [
            'A brand-new DHCPv4 client holds no IP address (`0.0.0.0`) and obtains a lease through the four-step DORA exchange (`Discover`, `Offer`, `Request`, `Acknowledge`), keyed by a random 32-bit Transaction ID (`xid`). Even after receiving an `Offer`, the client broadcasts its `Request` (including Option `54` Server Identifier) so any competing DHCP servers that also sent Offers know to withdraw their unused reservations.',
            'Once `Acknowledge` arrives, the client assigns the IP and starts two renewal timers relative to lease duration (Option `51`). At `T1` (`50%` of the lease, Option `58`), the client sends a unicast `Request` directly to the granting server; if unanswered, at `T2` (`87.5%` of the lease, Option `59`), it broadcasts a `Request` to locate any server willing to renew.',
          ],
          sequence: [
            {
              label: '1. Discover (Client -> Server)',
              detail: 'Client broadcasts from `0.0.0.0:68` to `255.255.255.255:67` (`Option 53 = 1`) requesting an IPv4 lease and optional parameters.',
            },
            {
              label: '2. Offer (Server -> Client)',
              detail: 'Server replies with an available IP in `yiaddr` (`Option 53 = 2`), subnet mask, lease time, and Server Identifier (`Option 54`). Sent unicast or broadcast depending on the Broadcast flag.',
            },
            {
              label: '3. Request (Client -> All Servers)',
              detail: 'Client broadcasts from `0.0.0.0:68` to `255.255.255.255:67` (`Option 53 = 3`) naming its chosen server in Option `54` and requested IP in Option `50`.',
            },
            {
              label: '4. Acknowledge (Server -> Client)',
              detail: 'Chosen server commits the binding and replies (`Option 53 = 5`) with final options (`1`, `3`, `6`, `15`, `51`). Client runs a duplicate-address check (gratuitous ARP) before binding.',
            },
          ],
          callout: {
            type: 'exam-trap',
            title: 'Why the Request Packet Is Still Broadcast',
            body: 'Clients broadcast the initial DORA `Request` (not unicast) because multiple DHCP servers may have responded with Offers. Broadcasting informs unselected servers to reclaim their offered IP addresses immediately.',
          },
          keyTakeaways: [
            'Initial DORA `Discover` and `Request` come from `0.0.0.0:68` to `255.255.255.255:67`.',
            'Option `54` (Server Identifier) inside the broadcast `Request` tells losing servers to cancel their Offers.',
            'Lease renewal occurs via unicast at `T1` (`50%`) and broadcast rebinding at `T2` (`87.5%`).',
          ],
        },
        {
          id: 'ccna-dhcp-dns-ntp-s2-l2',
          heading: 'DHCPv4 Message Format, Magic Cookie & Options',
          summary:
            'Inspect every field of the 236-byte BOOTP portion, the 4-byte RFC 2131 magic cookie, and essential DHCPv4 options.',
          content: [
            'DHCPv4 preserves byte-for-byte compatibility with BOOTP by keeping a 236-byte fixed header followed by the mandatory 4-byte Magic Cookie (`0x63825363`, dotted decimal `99.130.83.99`). Only after byte `239` do variable-length Type-Length-Value (TLV) DHCP options begin, terminated by Option `255` (`0xFF`).',
            'Four address fields inside the header carry distinct roles during allocation and relay: `ciaddr` (client’s current IP during `BOUND`/renew), `yiaddr` (the IP the server is offering/assigning to the client), `siaddr` (next bootstrap/TFTP server IP), and `giaddr` (populated by a relay agent so the server knows which subnet pool to draw from).',
          ],
          headerDiagrams: [
            {
              id: 'ccna-dhcpv4-message-format',
              title: 'DHCPv4 Message Format (240 B Fixed + Variable Options, RFC 2131)',
              subtitle:
                'BOOTP base header (Bytes 0–235), mandatory 4-byte Magic Cookie (Bytes 236–239), and TLV Options carrying message type, lease time, gateway, and DNS',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, src 0.0.0.0 / dst 255.255.255.255 or unicast)',
                'UDP Header (8 B, src 68 / dst 67 or reversed)',
                'DHCPv4 Message (240 B fixed + Options)',
              ],
              totalOverheadBytes: '240 bytes fixed before variable Options (minimum Option 53 + End `0xFF`)',
              fields: [
                { name: 'op', bits: '8 bits', offset: 'Byte 0', valueExample: '1 (BOOTREQUEST)', description: 'Message direction: `1` = client request (`BOOTREQUEST`), `2` = server reply (`BOOTREPLY`).', colorTone: 'blue' },
                { name: 'htype', bits: '8 bits', offset: 'Byte 1', valueExample: '1 (Ethernet)', description: 'Hardware address type (`1` = 10Mb/IEEE 802 Ethernet MAC).', colorTone: 'zinc' },
                { name: 'hlen', bits: '8 bits', offset: 'Byte 2', valueExample: '6', description: 'Hardware address length in bytes (`6` for Ethernet MAC).', colorTone: 'zinc' },
                { name: 'hops', bits: '8 bits', offset: 'Byte 3', valueExample: '0 (1 after relay)', description: 'Set to `0` by clients; incremented by `1` by each DHCP relay agent.', colorTone: 'amber' },
                { name: 'xid', bits: '32 bits', offset: 'Bytes 4–7', valueExample: '0x3903F326', description: 'Random Transaction ID generated by the client to match replies to its DORA exchange.', colorTone: 'cyan' },
                { name: 'secs', bits: '16 bits', offset: 'Bytes 8–9', valueExample: '0', description: 'Seconds elapsed since the client began acquiring or renewing its address.', colorTone: 'zinc' },
                { name: 'flags', bits: '16 bits', offset: 'Bytes 10–11', valueExample: '0x8000 (B=1) / 0x0000', description: 'Bit 0 (MSB) is the Broadcast (`B`) flag requesting broadcast replies; bits 1–15 are reserved (`0`).', colorTone: 'amber' },
                { name: 'ciaddr', bits: '32 bits', offset: 'Bytes 12–15', valueExample: '0.0.0.0', description: 'Client IP address; filled in only when the client already holds a valid IP (renewal/rebind/release).', colorTone: 'emerald' },
                { name: 'yiaddr', bits: '32 bits', offset: 'Bytes 16–19', valueExample: '10.10.20.51', description: 'Your (client) IP address; populated by the server in Offer and Acknowledge messages.', colorTone: 'emerald' },
                { name: 'siaddr', bits: '32 bits', offset: 'Bytes 20–23', valueExample: '0.0.0.0', description: 'Next server IP address used in network bootstrap (e.g., PXE/TFTP).', colorTone: 'zinc' },
                { name: 'giaddr', bits: '32 bits', offset: 'Bytes 24–27', valueExample: '10.10.20.1', description: 'Gateway/Relay Agent IP address; stamped by `ip helper-address` so the server chooses the matching subnet pool.', colorTone: 'rose' },
                { name: 'chaddr', bits: '128 bits', offset: 'Bytes 28–43', valueExample: 'AA:BB:CC:11:22:33 (padded)', description: 'Client hardware address (16 bytes total; 6-byte Ethernet MAC plus 10 bytes zero padding).', colorTone: 'cyan' },
                { name: 'sname', bits: '512 bits', offset: 'Bytes 44–107', valueExample: '0x00 (64 bytes)', description: 'Optional null-terminated server host name string (often unused).', colorTone: 'zinc' },
                { name: 'file', bits: '1024 bits', offset: 'Bytes 108–235', valueExample: '0x00 (128 bytes)', description: 'Optional boot file name for diskless workstations / PXE.', colorTone: 'zinc' },
                { name: 'Magic Cookie', bits: '32 bits', offset: 'Bytes 236–239', valueExample: '0x63825363', description: 'Mandatory constant (`99.130.83.99`) identifying the following bytes as RFC 2132 DHCP options rather than vendor BOOTP data.', colorTone: 'violet' },
                { name: 'Options (TLV)', bits: 'Variable', offset: 'Bytes 240+', valueExample: 'Opt 53, 51, 3, 6 ... 255', description: 'Type-Length-Value extensions: `53` Message Type, `51` Lease Time, `3` Router, `6` DNS Server, `1` Subnet Mask, `54` Server ID, ending with `255` (`0xFF`).', colorTone: 'blue' },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Option Code', 'Name', 'Typical Value / Role'],
            rows: [
              ['`1`', 'Subnet Mask', 'Client prefix mask (e.g., `255.255.255.0`)'],
              ['`3`', 'Router', 'Default gateway IPv4 address(es)'],
              ['`6`', 'Domain Name Server', 'DNS resolver IPv4 address(es)'],
              ['`51`', 'IP Address Lease Time', 'Lease duration in seconds (IOS-XE default `86400` = 1 day)'],
              ['`53`', 'DHCP Message Type', '`1` Discover, `2` Offer, `3` Request, `4` Decline, `5` ACK, `6` NAK, `7` Release'],
              ['`54`', 'Server Identifier', 'IPv4 address of the replying/selected DHCP server'],
            ],
          },
          keyTakeaways: [
            'The fixed DHCPv4 header is 240 bytes: 236 bytes of BOOTP fields plus the 4-byte Magic Cookie `0x63825363`.',
            '`yiaddr` carries the offered IP, while `giaddr` lets centralized servers identify remote client subnets.',
            'Options `53`, `51`, `3`, and `6` supply message type, lease time, default gateway, and DNS servers respectively.',
          ],
        },
        {
          id: 'ccna-dhcp-dns-ntp-s2-l3',
          heading: 'IOS-XE DHCPv4 Server Pools & Client Configuration',
          summary:
            'Configure an IOS-XE router as a local DHCPv4 server with excluded ranges or as a DHCPv4 client on a WAN link.',
          content: [
            'On small branches, a Cisco IOS-XE router can operate as a DHCPv4 server using two global commands: `ip dhcp excluded-address <low> [<high>]` reserves gateway, switch, and printer IPs outside dynamic assignment, and `ip dhcp pool <name>` defines the `network`, `default-router`, `dns-server`, `domain-name`, and `lease` (default `1` day on IOS-XE). Always configure exclusions before defining the pool so the router never leases its own gateway IP.',
            'Conversely, a router interface connected to an ISP cable/DSL modem can act as a DHCPv4 client using `ip address dhcp` under interface configuration mode. The router executes DORA outbound, assigns the leased IP and mask to that interface, and automatically installs a default route (`0.0.0.0/0`) via the offered Option `3` gateway (AD `254` by default on IOS-XE).',
          ],
          sequence: [
            {
              label: 'Exclude Static Addresses First',
              detail: 'Enter `ip dhcp excluded-address 10.10.20.1 10.10.20.20` in global config before clients request leases.',
            },
            {
              label: 'Create Pool Matching Connected Subnet',
              detail: 'Inside `ip dhcp pool VLAN20`, configure `network 10.10.20.0 255.255.255.0`, `default-router 10.10.20.1`, `dns-server 10.10.5.10`, and `lease 0 12 0`.',
            },
            {
              label: 'Conflict Detection Before Offer',
              detail: 'Before offering an IP, IOS-XE sends `2` ICMP Echo pings (default `ip dhcp ping packets 2`) to detect active duplicate hosts; answering IPs move to `show ip dhcp conflict`.',
            },
            {
              label: 'Client Mode (`ip address dhcp`)',
              detail: 'On a WAN interface, `ip address dhcp` plus `no shutdown` initiates DORA and pulls a dynamic IP, mask, and optional default route.',
            },
          ],
          keyTakeaways: [
            'Always configure `ip dhcp excluded-address` in global config (outside the pool submode) to reserve static IPs.',
            'IOS-XE defaults to a `24`-hour lease (`1` day) and sends `2` ping probes for conflict detection before offering an IP.',
            '`ip address dhcp` turns a router interface into a DHCP client (commonly paired with PAT interface overload).',
          ],
        },
        {
          id: 'ccna-dhcp-dns-ntp-s2-l4',
          heading: 'DHCPv4 Relay Agent (ip helper-address & giaddr)',
          summary:
            'Forward client DHCP broadcasts across Layer 3 router boundaries using `ip helper-address` and trace `giaddr` matching.',
          content: [
            'Because routers drop limited broadcasts (`255.255.255.255`) at Layer 3 boundaries, a centralized DHCP server in VLAN `100` cannot hear `Discover` packets from clients in VLAN `20`. Applying `ip helper-address <dhcp-server-ip>` on the client-facing router interface (or SVI for VLAN `20`) turns that router into a DHCP relay agent.',
            'When a broadcast `UDP 67` packet arrives on the helper-enabled interface, the router rewrites destination IP to the configured DHCP server unicast IP, replaces source IP and populates `giaddr` (Bytes `24–27`) with the ingress interface’s own IPv4 address (`10.10.20.1`), increments `hops`, and forwards the packet. The DHCP server reads `giaddr` to pick the `10.10.20.0/24` scope and sends its reply unicast back to `10.10.20.1:67`, which the relay delivers onto VLAN `20`.',
          ],
          sequence: [
            {
              label: 'Client Broadcast Hits Client-Facing SVI',
              detail: 'Client in VLAN `20` sends `0.0.0.0:68 -> 255.255.255.255:67` (`giaddr = 0.0.0.0`, `hops = 0`).',
            },
            {
              label: 'Relay Converts to Unicast & Stamps `giaddr`',
              detail: 'Interface `Vlan20` (`10.10.20.1`) running `ip helper-address 10.10.100.5` sets `src = 10.10.20.1`, `dst = 10.10.100.5`, `giaddr = 10.10.20.1`, and `hops = 1`.',
            },
            {
              label: 'Server Selects Pool via `giaddr`',
              detail: 'Server `10.10.100.5` matches `giaddr = 10.10.20.1` against scope `10.10.20.0/24`, places `10.10.20.51` into `yiaddr`, and unicasts reply to `10.10.20.1:67`.',
            },
            {
              label: 'Relay Delivers Reply to VLAN 20',
              detail: 'The relay router delivers the Offer/ACK out `Vlan20` toward the client using `chaddr` (or broadcast if the `B` flag is `1`).',
            },
          ],
          callout: {
            type: 'rfc-note',
            title: 'Other UDP Ports Forwarded by ip helper-address',
            body: 'Enabling `ip helper-address` on IOS-XE forwards `8` UDP broadcast services by default: TFTP (`69`), DNS (`53`), Time (`37`), NetBIOS Name (`137`), NetBIOS Datagram (`138`), BootP/DHCP Server (`67`), BootP/DHCP Client (`68`), and TACACS (`49`). Use `no ip forward-protocol udp <port>` if unwanted.',
          },
          keyTakeaways: [
            'Place `ip helper-address` on the client-facing interface or SVI, never on the interface facing the DHCP server.',
            '`giaddr` identifies the client’s subnet so a single server can serve dozens of routed VLANs.',
            'The DHCP server needs a valid unicast return route back to the `giaddr` subnet.',
          ],
        },
      ],
      keyTakeaways: [
        'DORA uses `UDP 67/68` with broadcast `Discover`/`Request` and `T1` (`50%`) / `T2` (`87.5%`) lease renewal timers.',
        'The 240-byte fixed DHCPv4 header ends with Magic Cookie `0x63825363` before TLV options begin.',
        'Configure `ip dhcp excluded-address` in global config and `ip helper-address` on client-facing L3 interfaces.',
      ],
    },
    {
      id: 'ccna-dhcp-dns-ntp-s3',
      heading: 'DNS: Resolution Hierarchy, Record Types & Header',
      summary:
        'Trace recursive versus authoritative DNS queries, decode the 12-byte RFC 1035 header and `UDP`/`TCP 53` switch, and master core resource records and IOS-XE lookup commands.',
      content: [
        'Domain Name System (DNS, RFC 1035) replaces flat host files with a distributed, cached database organized as an inverted tree. This part traces how recursive resolvers query root, TLD, and authoritative servers, dissects every bit of the 12-byte DNS header, and reviews the four core resource record types tested on CCNA.',
      ],
      lessons: [
        {
          id: 'ccna-dhcp-dns-ntp-s3-l1',
          heading: 'Recursive Resolvers vs. Authoritative Name Servers',
          summary:
            'Separate the work performed by a client’s recursive resolver from the authoritative servers that own each zone.',
          content: [
            'A stub resolver inside a laptop or Cisco router sends a recursive query (`RD = 1`) to its configured DNS server—a recursive resolver—and expects a single final answer or error. If the resolver already holds an unexpired record in cache (bounded by the record’s TTL), it returns the answer immediately without contacting external servers.',
            'On a cache miss, the recursive resolver performs iterative queries down the hierarchy: first asking a root server (`.`) for the top-level domain (`.com`) referral, next asking the `.com` TLD server for the `example.com` referral, and finally querying the authoritative name server that owns the `example.com` zone file directly. The authoritative server holds the official record (`AA = 1`) and does not perform recursion for outside clients.',
          ],
          sequence: [
            {
              label: 'Stub Query to Recursive Resolver',
              detail: 'Client sends `www.example.com` (`A`, `RD = 1`) to its configured resolver (`10.10.5.10`).',
            },
            {
              label: 'Cache Lookup',
              detail: 'If cached and TTL > `0`, resolver returns immediately. Otherwise it queries a root server (`.`).',
            },
            {
              label: 'Iterative Referrals (Root -> TLD)',
              detail: 'Root returns NS/glue for `.com`; TLD server returns NS referral for `example.com`’s authoritative server.',
            },
            {
              label: 'Authoritative Answer & Caching',
              detail: 'Authoritative server responds with `AA = 1` and the `A` record plus TTL; resolver caches it and replies to the client with `RA = 1`.',
            },
          ],
          keyTakeaways: [
            'Recursive resolvers perform the full tree walk on behalf of clients and cache answers until TTL expires.',
            'Authoritative servers store the source-of-truth zone data and reply with `AA = 1`.',
            'Iterative queries return referrals toward the next lower zone rather than the final IP.',
          ],
        },
        {
          id: 'ccna-dhcp-dns-ntp-s3-l2',
          heading: 'DNS Header Format (12 Bytes) & UDP vs. TCP Port 53',
          summary:
            'Inspect every bit of the 12-byte RFC 1035 DNS header and see how the `TC` flag triggers `TCP 53` fallback.',
          content: [
            'Every DNS query and response begins with the exact same 12-byte header (RFC 1035), followed by Question, Answer, Authority, and Additional variable sections whose element counts appear in `QDCOUNT`, `ANCOUNT`, `NSCOUNT`, and `ARCOUNT`. The 16-bit `ID` lets clients match arriving replies to concurrent outbound queries.',
            'Standard queries ride on `UDP 53` for low latency and minimal overhead, limited historically to `512` bytes without EDNS0. Whenever a response exceeds the UDP payload limit, the server sets the `TC` (Truncation) flag to `1`; the client then opens a `TCP 53` connection to re-query and fetch the complete answer. Zone transfers (`AXFR`/`IXFR`) between primary and secondary authoritative servers also always use `TCP 53`.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-dns-header-12b',
              title: 'DNS Message Header (12 Bytes, RFC 1035)',
              subtitle:
                'Bit-level layout for queries and responses on UDP/TCP 53, highlighting `QR`, `AA`, `TC` (TCP fallback), `RD`/`RA`, and `RCODE`',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, Protocol 17 UDP or 6 TCP)',
                'UDP (8 B) or TCP (20 B), dst port 53',
                'DNS Header (12 B, RFC 1035)',
              ],
              totalOverheadBytes: '12 bytes (fixed DNS header before Question/RR sections)',
              fields: [
                { name: 'ID', bits: '16 bits', offset: 'Bytes 0–1', valueExample: '0x4F2A', description: 'Client-chosen Transaction Identifier copied verbatim into the server’s response.', colorTone: 'cyan' },
                { name: 'QR', bits: '1 bit', offset: 'Byte 2, bit 0', valueExample: '0 (Query) / 1 (Resp)', description: 'Query/Response flag: `0` marks a query, `1` marks a response.', colorTone: 'blue' },
                { name: 'Opcode', bits: '4 bits', offset: 'Byte 2, bits 1–4', valueExample: '0 (QUERY)', description: 'Operation code (`0` = standard query `QUERY`, `1` = inverse legacy, `2` = status).', colorTone: 'zinc' },
                { name: 'AA', bits: '1 bit', offset: 'Byte 2, bit 5', valueExample: '1 (Authoritative)', description: 'Authoritative Answer: set to `1` only when the responding server owns the queried zone.', colorTone: 'emerald' },
                { name: 'TC', bits: '1 bit', offset: 'Byte 2, bit 6', valueExample: '0 (or 1 -> TCP)', description: 'Truncation flag: `1` warns that a UDP reply exceeded the limit; client retries over `TCP 53`.', colorTone: 'rose' },
                { name: 'RD', bits: '1 bit', offset: 'Byte 2, bit 7', valueExample: '1 (Desired)', description: 'Recursion Desired: client asks the resolver to pursue iterative queries on its behalf.', colorTone: 'amber' },
                { name: 'RA', bits: '1 bit', offset: 'Byte 3, bit 0', valueExample: '1 (Available)', description: 'Recursion Available: server declares whether it supports recursive resolution.', colorTone: 'amber' },
                { name: 'Z (AD/CD)', bits: '3 bits', offset: 'Byte 3, bits 1–3', valueExample: '000', description: 'Reserved as `0` in RFC 1035; two bits repurposed in DNSSEC (RFC 4035) as `AD` and `CD`.', colorTone: 'zinc' },
                { name: 'RCODE', bits: '4 bits', offset: 'Byte 3, bits 4–7', valueExample: '0 (NOERROR) / 3 (NXDOMAIN)', description: 'Response code: `0` = `NOERROR`, `1` = `FORMERR`, `2` = `SERVFAIL`, `3` = `NXDOMAIN` (name does not exist), `5` = `REFUSED`.', colorTone: 'violet' },
                { name: 'QDCOUNT', bits: '16 bits', offset: 'Bytes 4–5', valueExample: '1', description: 'Number of entries in the Question section (typically `1`).', colorTone: 'zinc' },
                { name: 'ANCOUNT', bits: '16 bits', offset: 'Bytes 6–7', valueExample: '2', description: 'Number of resource records in the Answer section.', colorTone: 'emerald' },
                { name: 'NSCOUNT', bits: '16 bits', offset: 'Bytes 8–9', valueExample: '0', description: 'Number of name server records in the Authority section (referrals).', colorTone: 'zinc' },
                { name: 'ARCOUNT', bits: '16 bits', offset: 'Bytes 10–11', valueExample: '0', description: 'Number of records in the Additional section (e.g., glue `A`/`AAAA` records or EDNS0 `OPT`).', colorTone: 'zinc' },
              ],
            },
          ],
          keyTakeaways: [
            'The DNS header is always 12 bytes, matching queries and responses by the 16-bit `ID` field.',
            '`TC = 1` signals truncation over `UDP 53`, prompting the client to retry over `TCP 53`.',
            '`RCODE = 3` (`NXDOMAIN`) confirms the server responded authoritatively that the domain does not exist.',
          ],
        },
        {
          id: 'ccna-dhcp-dns-ntp-s3-l3',
          heading: 'Common DNS Resource Records & IOS-XE Name Lookup',
          summary:
            'Identify `A`, `AAAA`, `CNAME`, and `PTR` records and configure Cisco IOS-XE as a DNS client.',
          content: [
            'DNS stores domain information as Resource Records (RRs) typed by record code. Every CCNA candidate must distinguish `A` (IPv4 host mapping), `AAAA` (IPv6 host mapping, RFC 3596), `CNAME` (canonical alias pointing one hostname to another hostname), and `PTR` (reverse lookup mapping an IP back to a name via `in-addr.arpa` or `ip6.arpa`).',
            'On Cisco IOS-XE, a router acts as a DNS client once configured with `ip name-server <ip1> [<ip2>]` and `ip domain lookup` (enabled by default). Adding `ip domain name <domain>` appends the default suffix to unqualified names such as `ping core1`. When a lab router has no DNS server reachable, administrators run `no ip domain lookup` so a mistyped EXEC command does not stall the console waiting on UDP timeouts.',
          ],
          comparisonTable: {
            headers: ['Record Type', 'Maps', 'Example Entry', 'Primary Use'],
            rows: [
              ['`A`', 'Hostname -> IPv4 (32-bit)', '`web.example.com -> 198.51.100.20`', 'Standard IPv4 name resolution'],
              ['`AAAA`', 'Hostname -> IPv6 (128-bit)', '`web.example.com -> 2001:db8::20`', 'IPv6 name resolution (RFC 3596)'],
              ['`CNAME`', 'Alias -> Canonical Name', '`www.example.com -> web.example.com`', 'Multiple friendly names sharing one target'],
              ['`PTR`', 'IP -> Hostname (reverse)', '`20.100.51.198.in-addr.arpa -> web.example.com`', 'Reverse DNS for logs, mail, `traceroute`'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Prevent Mistyped-Command DNS Delays',
            body: 'With `ip domain lookup` enabled by default, typing `shwo` at the EXEC prompt forces IOS-XE to query DNS servers (or broadcast `255.255.255.255:53` if no `ip name-server` is set). Configure valid `ip name-server` entries in production or `no ip domain lookup` in isolated labs.',
          },
          keyTakeaways: [
            'Know the four core RRs: `A` (IPv4), `AAAA` (IPv6), `CNAME` (alias), and `PTR` (reverse lookup).',
            'Enable DNS client resolution on IOS-XE using `ip name-server <ip>` and `ip domain lookup` (plus optional `ip domain name`).',
            'Local static mappings can be entered with `ip host <name> <ip>` and inspected via `show hosts`.',
          ],
        },
      ],
      keyTakeaways: [
        'Recursive resolvers walk the DNS hierarchy and cache TTL-bounded answers; authoritative servers own zone data.',
        'The 12-byte RFC 1035 header tracks flags (`QR`, `AA`, `TC`, `RD`, `RA`, `RCODE`) and section counts.',
        'Pair `A`/`AAAA`/`CNAME`/`PTR` record knowledge with IOS-XE `ip name-server` and `ip domain lookup`.',
      ],
    },
    {
      id: 'ccna-dhcp-dns-ntp-s4',
      heading: 'NTPv4: Stratum Hierarchy, Packet Header & Authentication',
      summary:
        'Design resilient stratum hierarchies, read the 48-byte NTPv4 packet header and timestamps, and verify NTP associations and authentication on IOS-XE.',
      content: [
        'Network Time Protocol version 4 (NTPv4, RFC 5905) keeps enterprise clocks aligned within milliseconds across routed WANs and LANs using `UDP 123`. This part covers the stratum 0–16 hierarchy, IOS-XE operating modes, every field of the 48-byte NTP header, MD5/SHA authentication, and association markers.',
      ],
      lessons: [
        {
          id: 'ccna-dhcp-dns-ntp-s4-l1',
          heading: 'NTP Stratum Hierarchy & Operating Modes',
          summary:
            'Understand stratum 0–15 distance from reference clocks, stratum 16 unsynchronized state, and client/server/master modes.',
          content: [
            'NTP organizes time sources into a loop-free tree numbered by `stratum` (`0`–`15`). Stratum `0` represents a high-precision physical reference clock (atomic clock, GPS receiver, or radio clock) attached directly to a Stratum `1` primary NTP server. Every downstream hop adds `1` to its upstream server’s stratum (Stratum `2` syncs from Stratum `1`, Stratum `3` from Stratum `2`, up to `15`). Stratum `16` means the clock is unsynchronized and must not be trusted.',
            'Cisco IOS-XE routers run primarily in client mode (`ntp server <ip>`), polling an upstream server on `UDP 123`, or in server mode responding to downstream clients automatically once synchronized. When an isolated lab or campus loses all external NTP servers, `ntp master [<stratum>]` lets a router serve time from its own local software clock (`LOCL` reference ID, default stratum `8` on IOS-XE).',
          ],
          comparisonTable: {
            headers: ['NTP Stratum / Mode', 'Meaning / IOS-XE Command', 'Trust / Behavior'],
            rows: [
              ['Stratum `0`', 'Hardware reference (GPS, cesium, rubidium)', 'Never appears on the wire as a reachable server'],
              ['Stratum `1`', 'Primary NTP server directly wired to Stratum `0`', 'Highest network trust; `Ref ID` shows ASCII e.g. `GPS`'],
              ['Stratum `2` – `15`', 'Secondary servers/clients (`ntp server <ip>`)', 'Increments by `1` per hop away from Stratum `1`'],
              ['Stratum `16`', 'Unsynchronized clock', 'Default boot state; rejected by downstream clients'],
              ['Master Mode', '`ntp master <1-15>` (default `8`)', 'Synthesizes local clock (`127.127.1.1`) for isolated sites'],
              ['Symmetric Peer', '`ntp peer <ip>` (modes `1`/`2`)', 'Two core routers mutually sync and back each other up'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Prefer Stratum 2–3 Internal Servers Over Hitting Stratum 1 Directly',
            body: 'Synchronize two or three redundant core devices (Stratum `2` or `3`) to diverse external NTP servers, then point campus switches and branch routers to those internal servers to reduce WAN traffic and improve consistency.',
          },
          keyTakeaways: [
            'Lower stratum means closer to the Stratum `0` physical clock; `1` is best over the network and `16` means unsynchronized.',
            '`ntp server <ip>` configures client mode; `ntp master <stratum>` (default `8`) exposes the local clock as fallback.',
            'NTP always operates in UTC internally; `clock timezone` alters only local CLI display output.',
          ],
        },
        {
          id: 'ccna-dhcp-dns-ntp-s4-l2',
          heading: 'NTPv4 Packet Header (48 Bytes) & Four-Timestamp Math',
          summary:
            'Inspect all fields of the 48-byte NTPv4 header and trace how four 64-bit timestamps compute offset and round-trip delay.',
          content: [
            'Every standard NTPv4 packet carries a 48-byte header over `UDP 123` (RFC 5905), with optional authentication fields (Key ID plus message digest) appended after Byte `47`. Notice the first byte packs three critical control fields: Leap Indicator (`LI`), Version Number (`VN`, value `4`), and `Mode` (`3` = client, `4` = server).',
            'To cancel out network transit time, each client exchange records four 64-bit timestamps (seconds since 1 January 1900 plus fractional seconds): `T1` (client transmit time, echoed back in Origin Timestamp), `T2` (server receive time), `T3` (server transmit time), and `T4` (client local receive time). Round-trip delay equals `(T4 - T1) - (T3 - T2)` and clock offset equals `((T2 - T1) + (T3 - T4)) / 2`.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-ntpv4-header-48b',
              title: 'NTPv4 Packet Header (48 Bytes, RFC 5905)',
              subtitle:
                'Control flags (Byte 0), Stratum (Byte 1), jitter/dispersion metrics, Reference ID, and four 64-bit timestamps driving clock synchronization on UDP 123',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, Protocol 17 UDP)',
                'UDP Header (8 B, src 123 / dst 123)',
                'NTPv4 Header (48 B, RFC 5905)',
              ],
              totalOverheadBytes: '48 bytes (fixed NTPv4 header; +20 B MD5 or +24 B SHA-1 digest if authenticated)',
              fields: [
                { name: 'LI (Leap Indicator)', bits: '2 bits', offset: 'Byte 0, bits 0–1', valueExample: '00 (no warning)', description: 'Warns of an upcoming leap second: `00` none, `01` 61-second minute, `10` 59-second minute, `11` clock unsynchronized.', colorTone: 'amber' },
                { name: 'VN (Version Number)', bits: '3 bits', offset: 'Byte 0, bits 2–4', valueExample: '4 (NTPv4)', description: 'Protocol version (`4` for NTPv4; backward-compatible with `3` for NTPv3).', colorTone: 'blue' },
                { name: 'Mode', bits: '3 bits', offset: 'Byte 0, bits 5–7', valueExample: '3 (client) / 4 (server)', description: '`1` sym active, `2` sym passive, `3` client, `4` server, `5` broadcast.', colorTone: 'cyan' },
                { name: 'Stratum', bits: '8 bits', offset: 'Byte 1', valueExample: '2', description: 'Distance from reference clock: `0` unspecified/KoD, `1` primary, `2`–`15` secondary, `16` unsynchronized.', colorTone: 'emerald' },
                { name: 'Poll', bits: '8 bits', offset: 'Byte 2', valueExample: '6 (64 s)', description: 'Signed log2 maximum interval between successive messages (`6` = 64 s, `10` = 1024 s).', colorTone: 'zinc' },
                { name: 'Precision', bits: '8 bits', offset: 'Byte 3', valueExample: '-20 (~1 us)', description: 'Signed log2 precision of the local system clock in seconds.', colorTone: 'zinc' },
                { name: 'Root Delay', bits: '32 bits', offset: 'Bytes 4–7', valueExample: '0.0156 s', description: 'Total round-trip delay from this server to the primary Stratum `1` reference (NTP short format).', colorTone: 'zinc' },
                { name: 'Root Dispersion', bits: '32 bits', offset: 'Bytes 8–11', valueExample: '0.0082 s', description: 'Maximum estimated clock error relative to the primary reference clock.', colorTone: 'zinc' },
                { name: 'Reference ID', bits: '32 bits', offset: 'Bytes 12–15', valueExample: '10.10.1.1 (or GPS)', description: 'Identifies the source: ASCII code (e.g., `GPS`, `LOCL`) at Stratum `1`, or upstream IPv4 address (IPv6 hash) at Stratum `2`+.', colorTone: 'violet' },
                { name: 'Reference Timestamp', bits: '64 bits', offset: 'Bytes 16–23', valueExample: 'NTP 64-bit ts', description: 'Time when the server’s clock was last updated or corrected.', colorTone: 'zinc' },
                { name: 'Origin Timestamp (T1)', bits: '64 bits', offset: 'Bytes 24–31', valueExample: 'NTP 64-bit ts', description: 'Client time when the request departed; echoed back by the server so the client verifies freshness.', colorTone: 'blue' },
                { name: 'Receive Timestamp (T2)', bits: '64 bits', offset: 'Bytes 32–39', valueExample: 'NTP 64-bit ts', description: 'Server time when the client request arrived.', colorTone: 'emerald' },
                { name: 'Transmit Timestamp (T3)', bits: '64 bits', offset: 'Bytes 40–47', valueExample: 'NTP 64-bit ts', description: 'Time when the packet departed the sender (client records arrival `T4` locally upon receipt).', colorTone: 'rose' },
              ],
            },
          ],
          keyTakeaways: [
            'Byte `0` packs `LI` (2 bits), `VN` (3 bits), and `Mode` (3 bits); Byte `1` carries `Stratum`.',
            'Four 64-bit timestamps (`T1`–`T4`) isolate both clock offset and round-trip network delay.',
            'Optional authentication adds a Key ID and digest after Byte `47` (MD5 `20` B or SHA-1 `24` B).',
          ],
        },
        {
          id: 'ccna-dhcp-dns-ntp-s4-l3',
          heading: 'NTP Authentication, Access Control & Verification',
          summary:
            'Authenticate NTP associations, read `show ntp associations` prefix symbols, and interpret `show ntp status`.',
          content: [
            'Unauthenticated NTP allows an attacker to spoof `UDP 123` replies and skew router clocks, potentially breaking certificate validation or falsifying security logs. On IOS-XE, symmetric authentication uses four commands: `ntp authenticate`, `ntp authentication-key <id> md5 <key>`, `ntp trusted-key <id>`, and appending `key <id>` to `ntp server <ip> key <id>`. (Note that NTP authenticates the server to the client, not the client to the server.)',
            'Verify live synchronization with `show ntp status` (checking `Clock is synchronized`, current `stratum`, and `reference`) and `show ntp associations`. Pay close attention to the leading symbol in `show ntp associations`: `*` marks the actively synchronized system peer, `+` marks an eligible candidate, `~` marks configured, `#` marks selected backup, and `x` marks a falseticker rejected by the intersection algorithm.',
          ],
          comparisonTable: {
            headers: ['Symbol', 'Meaning in show ntp associations', 'Operational Status'],
            rows: [
              ['`*`', 'System peer (`sys.peer`)', 'Actively selected authoritative time source'],
              ['`+`', 'Candidate (`candidate`)', 'Passed checks; available for combining/failover'],
              ['`~`', 'Configured (`static`)', 'Added manually via `ntp server` or `ntp peer`'],
              ['`x`', 'Falseticker (`falseticker`)', 'Discarded due to excessive offset disagreement'],
              ['(blank)', 'Unsynchronized / unreachable', 'No valid reply yet (`reach` is `0`)'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'Interpreting the Octal reach Register',
            body: 'The `reach` column in `show ntp associations` is an 8-bit shift register printed in octal. Each successful poll shifts in a `1` bit, so `377` (`11111111` binary) indicates the last `8` consecutive polls succeeded, while `0` indicates zero responses.',
          },
          keyTakeaways: [
            'Enable authentication with `ntp authenticate`, `ntp authentication-key`, `ntp trusted-key`, and `ntp server ... key`.',
            '`*` marks the chosen system peer in `show ntp associations`; `reach 377` confirms 8 straight successful polls.',
            'Remember NTP synchronization can take several minutes before `show ntp status` transitions to synchronized.',
          ],
        },
      ],
      keyTakeaways: [
        'Stratum ranges from `0` (hardware clock) and `1` (primary) to `15`; `16` means unsynchronized.',
        'NTPv4 rides on `UDP 123` with a 48-byte header holding `LI`, `VN`, `Mode`, `Stratum`, and `T1`–`T4` timestamps.',
        'Verify peer selection with `show ntp associations` (`*`, `~`, `reach 377`) and `show ntp status`.',
      ],
    },
    {
      id: 'ccna-dhcp-dns-ntp-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Diagnose DHCP relay drops, pool exhaustion, hung DNS lookups, unsynchronized NTP clocks, and key mismatches across IOS-XE.',
      content: [
        'Failures in DHCP, DNS, and NTP produce visible downstream symptoms—APIPA addresses (`169.254.x.x`), frozen SSH/CLI prompts, or misaligned syslog timestamps. This final part consolidates the IOS-XE verification matrix and details five high-yield failure modes linked directly to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-dhcp-dns-ntp-s5-l1',
          heading: 'Verifying DHCP, DNS & NTP State on Cisco IOS-XE',
          summary:
            'Map each service directly to its primary IOS-XE `show` commands, healthy output clues, and common fault indicators.',
          content: [
            'Fast troubleshooting isolates which service failed before digging into packet captures. Confirm IP assignment first (DHCP), name resolution second (DNS), and clock alignment third (NTP) because a host without a valid lease or gateway cannot reach either DNS or NTP servers.',
            'The table below summarizes the go-to verification commands across all three services along with the exact output values separating healthy operation from active faults.',
          ],
          comparisonTable: {
            headers: ['Service', 'IOS-XE Show Command', 'Healthy Indicator', 'Failure Indicator'],
            rows: [
              ['DHCP Server', '`show ip dhcp binding`', 'Active client IP, MAC, expiration', 'Empty table or missing subnet leases'],
              ['DHCP Server', '`show ip dhcp pool`', 'Free addresses available, active lease count', '`Leased addresses` equals `Total` or conflicts spike'],
              ['DHCP Server', '`show ip dhcp conflict`', 'Empty table', 'Static hosts answering ping/ARP probes'],
              ['DNS Client', '`show hosts`', 'Valid `Name servers` and cached `A`/`AAAA` entries', 'Blank name servers or stale/failed cache'],
              ['NTP Client', '`show ntp associations`', 'Leading `*~`, low offset, `reach 377`', 'No `*` symbol, `reach 0`, or `st 16`'],
              ['NTP Client', '`show ntp status`', '`Clock is synchronized, stratum <2-15>`', '`Clock is unsynchronized, stratum 16`'],
            ],
          },
          keyTakeaways: [
            'Start troubleshooting in dependency order: DHCP lease and gateway -> DNS resolution -> NTP clock sync.',
            'Combine `show ip dhcp binding`, `show ip dhcp pool`, and `show ip dhcp conflict` on IOS-XE DHCP servers.',
            'Check both `reach` and leading `*` marker in `show ntp associations` before assuming NTP works.',
          ],
        },
        {
          id: 'ccna-dhcp-dns-ntp-s5-l2',
          heading: 'Isolating Relay, Lookup & Clock Synchronization Faults',
          summary:
            'Walk step by step through isolating why a client gets APIPA, a router hangs on names, or an NTP peer stalls.',
          content: [
            'When an endpoint falls back to `169.254.x.x`, test whether a locally attached router SVI is missing `ip dhcp pool` or `ip helper-address`, then verify the DHCP server holds a matching scope and return route to `giaddr` (Part 2). If `show ip dhcp conflict` fills up, static devices were assigned inside the dynamic pool without `ip dhcp excluded-address`.',
            'When hostname lookups stall, check `ip name-server` reachability with `ping` and verify `UDP`/`TCP 53` is allowed on ACLs (Part 3). When NTP stalls at stratum `16`, verify `UDP 123` reachability, confirm upstream stratum is below `16`, and audit `show ntp associations detail` (or `show running-config | include ntp`) for authentication key mismatches (Part 4).',
          ],
          sequence: [
            {
              label: 'DHCP Isolation (Check Relay & Pool)',
              detail: 'Verify `ip helper-address` on the client-facing interface, check `show ip dhcp pool` exhaustion and `show ip dhcp conflict`, and confirm server return routing to `giaddr`.',
            },
            {
              label: 'DNS Isolation (Check Reachability & Port 53)',
              detail: 'Ping the `ip name-server` IP, verify `ip domain lookup` state, confirm `UDP/TCP 53` is permitted, and verify `A`/`AAAA`/`CNAME`/`PTR` records match expectations.',
            },
            {
              label: 'NTP Isolation (Check Reach, Stratum & Keys)',
              detail: 'Inspect `show ntp associations` for `reach 0` (blocked `UDP 123` or no route) vs. `reach 377` without `*` (high dispersion, stratum `16`, or authentication key mismatch).',
            },
          ],
          keyTakeaways: [
            'APIPA `169.254.x.x` points to missing relay, unreachable DHCP server, or exhausted scope.',
            '`reach 377` without `*` means packets arrive over `UDP 123`, so investigate stratum, dispersion, or authentication keys.',
            'Remember to clear resolved DHCP conflicts only after adding matching `ip dhcp excluded-address` ranges.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'DHCP Relay on Wrong Interface or Missing Return Route to giaddr',
          triggerCondition: 'Placing `ip helper-address` on the server-facing interface instead of the client-facing VLAN SVI, or omitting a return route on the DHCP server toward the `giaddr` subnet.',
          behavior: 'Broadcast `Discover` packets either never reach the relay (see Part 2) or the server replies to `giaddr` and packets blackhole on the return path. Clients stall and self-assign APIPA (`169.254.x.x`).',
          remediation: 'Move `ip helper-address <server-ip>` to the client-facing interface/SVI and verify bidirectional unicast routing between the `giaddr` subnet and the DHCP server.',
          relatedProtocol: 'DHCPv4 Relay (Part 2)',
        },
        {
          title: 'DHCP Pool Exhausted or Missing ip dhcp excluded-address',
          triggerCondition: 'Static gateways, switches, or printers occupy addresses inside a pool without matching `ip dhcp excluded-address` statements, or active leases consume `100%` of available pool IPs.',
          behavior: 'IOS-XE ping probes detect duplicates and log them in `show ip dhcp conflict`, permanently shrinking free pool space (see Part 2) until new clients stop receiving Offers.',
          remediation: 'Add `ip dhcp excluded-address` ranges for all static devices, verify lease durations are reasonable (shorten from `1` day for guest Wi-Fi), and run `clear ip dhcp conflict *` only after exclusions exist.',
          relatedProtocol: 'DHCPv4 Server (Part 2)',
        },
        {
          title: 'IOS-XE CLI Hangs on Mistyped Commands (ip domain lookup)',
          triggerCondition: '`ip domain lookup` remains active (default) on a router configured with an unreachable `ip name-server` (or no name server at all).',
          behavior: 'Any typo in privileged EXEC (such as `shwo`) is treated as a hostname, stalling the console session for seconds while the router queries `UDP 53` or broadcasts `255.255.255.255:53` (see Part 3).',
          remediation: 'Point `ip name-server` to a reachable DNS resolver or run `no ip domain lookup` when DNS resolution is not needed on the device.',
          relatedProtocol: 'DNS Client (Part 3)',
        },
        {
          title: 'NTP Stratum 16 Unsynchronized or Blocked UDP 123 (reach 0)',
          triggerCondition: 'An upstream firewall drops `UDP 123`, routing fails to the NTP server, or the server itself reports stratum `16` (unsynchronized).',
          behavior: '`show ntp status` stays `Clock is unsynchronized, stratum 16` and `show ntp associations` shows `reach 0` (see Part 4) or ignores the upstream server completely.',
          remediation: 'Confirm IP reachability and permit `UDP 123` bidirectionally, verify the upstream server is synchronized below stratum `16`, or deploy `ntp master 8` only on an intentional isolated fallback hub.',
          relatedProtocol: 'NTPv4 (Part 4)',
        },
        {
          title: 'NTP Authentication Key ID or Secret Mismatch',
          triggerCondition: 'Enabling `ntp authenticate` with mismatched key number, hash secret, or omitting `ntp trusted-key <id>` and `ntp server <ip> key <id>`.',
          behavior: 'Packets arrive over `UDP 123` yet fail digest verification (see Part 4), leaving the association unsynchronized with no `*` system peer selected in `show ntp associations`.',
          remediation: 'Match key ID and MD5/SHA secret identically on server and client, confirm `ntp trusted-key <id>` includes that ID, and verify `ntp server <ip> key <id>` references it.',
          relatedProtocol: 'NTPv4 Auth (Part 4)',
        },
      ],
      keyTakeaways: [
        'Use `ip helper-address` on client SVIs and protect static IPs with `ip dhcp excluded-address`.',
        'Verify `UDP/TCP 53` reachability and `ip domain lookup` behavior before troubleshooting application names.',
        'Distinguish `reach 0` (network/ACL block) from `reach 377` without `*` (stratum/auth issue) in NTP.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-dhcp-server-pool',
      title: 'IOS-XE DHCPv4 Server Pool & Exclusions',
      mode: 'Global Config',
      syntax: 'ip dhcp excluded-address <low-ip> [<high-ip>]\nip dhcp pool <name>',
      purpose:
        'Reserve static host addresses and define an IPv4 lease pool supplying subnet mask, default gateway, DNS servers, and lease duration.',
      exampleConfig: `ip dhcp excluded-address 10.10.20.1 10.10.20.20
!
ip dhcp pool VLAN20_USERS
 network 10.10.20.0 255.255.255.0
 default-router 10.10.20.1
 dns-server 10.10.5.10 10.10.5.11
 domain-name corp.example.com
 lease 0 12 0`,
      sampleOutput: `R1# show ip dhcp pool VLAN20_USERS
Pool VLAN20_USERS :
 Utilization mark (high/low)    : 100 / 0
 Subnet size (first/next)       : 0 / 0
 Total addresses                : 254
 Leased addresses               : 12
 Excluded addresses             : 20
 Pending event                  : none`,
      annotations: [
        { token: 'ip dhcp excluded-address', explanation: 'Prevents the server from leasing gateway, switch, or server IPs inside the pool subnet.' },
        { token: 'default-router', explanation: 'Populates DHCP Option `3` (default gateway).' },
        { token: 'dns-server', explanation: 'Populates DHCP Option `6` (DNS resolvers).' },
        { token: 'lease 0 12 0', explanation: 'Sets Option `51` lease duration to 12 hours (`days hours minutes`; default `1` day).' },
      ],
    },
    {
      id: 'cmd-ccna-dhcp-relay',
      title: 'DHCPv4 Relay Agent (ip helper-address)',
      mode: 'Interface Config',
      syntax: 'ip helper-address <dhcp-server-ip>',
      purpose:
        'Convert local DHCPv4 broadcasts on a client-facing interface into unicast packets stamped with `giaddr` toward a remote DHCP server.',
      exampleConfig: `interface Vlan20
 ip address 10.10.20.1 255.255.255.0
 ip helper-address 10.10.100.5`,
      sampleOutput: `R1# show ip interface Vlan20 | include Helper
  Helper address is 10.10.100.5`,
      annotations: [
        { token: 'interface Vlan20', explanation: 'Must be applied on the client-facing L3 interface or SVI.' },
        { token: '10.10.100.5', explanation: 'Unicast IP of the centralized DHCP server; router stamps `giaddr = 10.10.20.1`.' },
      ],
    },
    {
      id: 'cmd-ccna-dhcp-binding',
      title: 'Verify Active DHCPv4 Leases',
      mode: 'Privileged EXEC',
      syntax: 'show ip dhcp binding [<ip>]',
      purpose:
        'Display active DHCPv4 IP-to-MAC leases, lease expiration timestamps, and allocation type on an IOS-XE DHCP server.',
      exampleConfig: `R1# show ip dhcp binding`,
      sampleOutput: `Bindings from all pools not associated with VRF:
IP address      Client-ID/              Lease expiration        Type       State      Interface
                Hardware address/
                User name
10.10.20.21     01aa.bbcc.1122.33       Dec 25 2026 02:15 PM    Automatic  Active     GigabitEthernet0/1.20
10.10.20.22     01aa.bbcc.4455.66       Dec 25 2026 02:19 PM    Automatic  Active     GigabitEthernet0/1.20`,
      annotations: [
        { token: 'Client-ID', explanation: 'Hardware type `01` (Ethernet) concatenated with the client MAC address.' },
        { token: 'Automatic', explanation: 'Dynamically leased from a configured pool (versus `Manual` host binding).' },
        { token: 'Active', explanation: 'Confirms DORA completed and lease is currently valid.' },
      ],
    },
    {
      id: 'cmd-ccna-dns-client',
      title: 'Configure IOS-XE DNS Name Lookup',
      mode: 'Global Config',
      syntax: 'ip domain lookup\nip domain name <domain>\nip name-server <ip1> [<ip2>]',
      purpose:
        'Enable hostname resolution on IOS-XE using one or more recursive DNS resolvers (`UDP`/`TCP 53`) and a default domain suffix.',
      exampleConfig: `ip domain lookup
ip domain name corp.example.com
ip name-server 10.10.5.10 10.10.5.11`,
      sampleOutput: `R1# show hosts summary
Default domain is corp.example.com
Name servers are 10.10.5.10, 10.10.5.11`,
      annotations: [
        { token: 'ip domain lookup', explanation: 'Enables DNS resolution (on by default; disable with `no ip domain lookup` in isolated labs).' },
        { token: 'ip domain name', explanation: 'Appended to unqualified hostnames before sending a DNS query.' },
        { token: 'ip name-server', explanation: 'Sets up to six recursive DNS server IPv4/IPv6 addresses.' },
      ],
    },
    {
      id: 'cmd-ccna-ntp-server',
      title: 'Configure NTPv4 Client & Verify Associations',
      mode: 'Global Config',
      syntax: 'ntp authenticate\nntp authentication-key <id> md5 <secret>\nntp trusted-key <id>\nntp server <ip> [key <id>] [prefer]',
      purpose:
        'Synchronize an IOS-XE device clock to an upstream NTP server with optional MD5 authentication and inspect association state.',
      exampleConfig: `ntp authenticate
ntp authentication-key 1 md5 NtpSecret123
ntp trusted-key 1
ntp server 10.10.5.20 key 1 prefer
ntp server 10.10.5.21 key 1`,
      sampleOutput: `R1# show ntp associations

  address         ref clock       st   when   poll reach  delay  offset   disp
*~10.10.5.20      198.51.100.123   2     24     64   377  1.421  -0.118  0.892
+~10.10.5.21      198.51.100.124   2     31     64   377  1.804   0.205  1.105
 * sys.peer, # selected, + candidate, - outlyer, x falseticker, ~ configured`,
      annotations: [
        { token: '*~10.10.5.20', explanation: 'Leading `*` confirms active `sys.peer`; `~` confirms statically configured.' },
        { token: 'st 2', explanation: 'Upstream server is Stratum `2` (one hop from a Stratum `1` reference).' },
        { token: 'reach 377', explanation: 'Octal `377` (`11111111`) proves all last `8` consecutive polls succeeded.' },
        { token: 'ntp trusted-key 1', explanation: 'Required alongside `ntp authenticate` so the client trusts key ID `1`.' },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-nat-pat',
      targetTitle: 'Inside Source NAT & PAT (Static, Dynamic Pool & Overload)',
      relationship: 'interacts-with',
      explanation:
        'Branch routers often pull their outside WAN IP with `ip address dhcp` and share it across DHCP-leased LAN clients using `interface ... overload` PAT.',
      examScenario:
        'A DHCP-leased client reaches local VLANs yet cannot browse external domains because NAT lacks the client subnet or DNS Option `6` is missing.',
    },
    {
      targetTopicId: 'ccna-snmp-syslog-qos-mgmt',
      targetTitle: 'SNMP, Syslog, QoS PHB & Device Management',
      relationship: 'depends-on',
      explanation:
        'Syslog timestamps (`service timestamps log datetime msec`), SNMP trap correlation, and certificate validity across management tools all depend on accurate NTP synchronization.',
      examScenario:
        'Incident responders cannot sequence events across switches and firewalls because one switch drifted to stratum `16` with an unsynchronized clock.',
    },
    {
      targetTopicId: 'ccna-layer2-wireless-security',
      targetTitle: 'Layer 2 Security (DHCP Snooping, DAI, Port Security) & Wireless Security',
      relationship: 'secures',
      explanation:
        'DHCP Snooping inspects `UDP 67/68` messages on Layer 2 access ports, permitting server replies (`Offer`/`ACK`) only on trusted uplinks and mitigating rogue DHCP servers.',
      examScenario:
        'Enabling DHCP Snooping globally without trusting the uplink toward the relay router drops valid DHCP Offers and stops clients from getting leases.',
    },
    {
      targetTopicId: 'ccna-routing-table-static',
      targetTitle: 'Routing Table Lookup, Forwarding Decisions & IPv4/IPv6 Static Routing',
      relationship: 'depends-on',
      explanation:
        'DHCP relay packets (`giaddr`), DNS queries (`UDP/TCP 53`), and NTP polls (`UDP 123`) all depend on bidirectional Layer 3 routing between client subnets and servers.',
      examScenario:
        'Relay router R1 stamps `giaddr = 10.10.20.1`, yet clients stay on APIPA because the DHCP server lacks a route back to `10.10.20.0/24`.',
    },
  ],
  labGuide: {
    title: 'Configuring IOS-XE DHCP Server/Relay, DNS Lookup & NTPv4 Synchronization',
    estimatedMinutes: 35,
    difficulty: 'Intermediate',
    topologyPresetId: 'enarsi-sec-services',
    objectives: [
      'Configure an IOS-XE DHCPv4 pool with excluded addresses and verify active client bindings.',
      'Enable `ip helper-address` on a remote VLAN interface and trace `giaddr` forwarding.',
      'Configure IOS-XE DNS client resolution and inspect `show hosts summary`.',
      'Deploy authenticated NTPv4 peering with `ntp master` fallback and verify `reach 377`.',
    ],
    devices: [
      {
        name: 'R1',
        role: 'DHCP / NTP Core Services Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.10.100.1/24)', 'Lo0 (10.255.0.1/32)'],
      },
      {
        name: 'R2',
        role: 'Remote Branch Relay Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.10.100.2/24)', 'Gi2 (10.10.20.1/24)'],
      },
      {
        name: 'PC1',
        role: 'Branch DHCP Client',
        platform: 'VPCS / Host',
        interfaces: ['eth0 (DHCP)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Configure DHCP Pool & Exclusions on R1',
        instruction:
          'Exclude `10.10.20.1`–`10.10.20.20` on R1, create pool `BRANCH20` for `10.10.20.0/24` with default-router `10.10.20.1` and DNS `10.10.100.10`, and add a static route for `10.10.20.0/24` via `10.10.100.2`.',
        cliHint: 'ip dhcp pool BRANCH20 -> network 10.10.20.0 255.255.255.0',
        verificationCommand: 'show ip dhcp pool BRANCH20',
        expectedResult: 'Pool reports `254` total addresses and `20` excluded addresses.',
      },
      {
        stepNumber: 2,
        title: 'Enable DHCP Relay on Branch Router R2',
        instruction:
          'Configure `ip helper-address 10.10.100.1` on R2 Gi2 (`10.10.20.1/24`), then request a DHCP lease on PC1.',
        cliHint: 'interface Gi2 -> ip helper-address 10.10.100.1',
        verificationCommand: 'show ip dhcp binding',
        expectedResult: 'R1 displays an `Active` binding for PC1 starting at `10.10.20.21`.',
      },
      {
        stepNumber: 3,
        title: 'Configure DNS Client Settings on R2',
        instruction:
          'Enable `ip domain lookup`, set `ip domain name corp.example.com`, and configure `ip name-server 10.10.100.10`.',
        cliHint: 'ip name-server 10.10.100.10',
        verificationCommand: 'show hosts summary',
        expectedResult: 'Output confirms default domain `corp.example.com` and name server `10.10.100.10`.',
      },
      {
        stepNumber: 4,
        title: 'Configure Authenticated NTPv4 Between R1 and R2',
        instruction:
          'Set `ntp master 4`, `ntp authenticate`, `ntp authentication-key 1 md5 LabKey1`, and `ntp trusted-key 1` on R1. Configure matching auth commands and `ntp server 10.10.100.1 key 1` on R2.',
        cliHint: 'ntp server 10.10.100.1 key 1',
        verificationCommand: 'show ntp associations',
        expectedResult: 'R2 reports `*~10.10.100.1` at stratum `4` (R2 becomes stratum `5`) with `reach` climbing toward `377`.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom: 'PC1 requests DHCP on VLAN `20` yet times out with an APIPA `169.254.x.x` address even though pool `BRANCH20` exists on R1.',
        rootCause: 'Either `ip helper-address 10.10.100.1` is missing on R2 Gi2 or R1 lacks a return route to `10.10.20.0/24` (`giaddr`).',
        fix: 'Verify `show ip interface Gi2` shows Helper address `10.10.100.1` and `show ip route 10.10.20.0` on R1 resolves via `10.10.100.2`.',
      },
      {
        symptom: 'R2 shows `reach 377` for `10.10.100.1` in `show ntp associations`, yet never selects `*` and stays stratum `16`.',
        rootCause: 'Authentication key ID/secret mismatch or missing `ntp trusted-key 1` prevents R2 from trusting replies.',
        fix: 'Match key ID and secret on both routers and confirm `ntp trusted-key 1` is configured.',
      },
      {
        symptom: 'Typing a misspelled command on R2 hangs the console for several seconds before returning the prompt.',
        rootCause: '`ip domain lookup` is enabled while the configured `ip name-server` is unreachable.',
        fix: 'Verify reachability to `10.10.100.10` or run `no ip domain lookup` if DNS resolution is unwanted on R2.',
      },
    ],
  },
};
