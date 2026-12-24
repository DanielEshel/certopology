import type { Topic } from '@/types/curriculum';

export const ccnaIpv4AclsTopic: Topic = {
  id: 'ccna-ipv4-acls',
  certId: 'ccna-200-301',
  domainId: 'ccna-d5',
  blueprintCode: '5.2',
  title: 'Standard & Extended IPv4 Access Control Lists',
  subtitle:
    'Wildcard Mask Math, Top-Down First-Match Logic, Standard vs Extended Header Matching, Placement Rules, VTY access-class & Sequence Editing',
  summary:
    'Master Cisco IOS-XE Standard and Extended IPv4 Access Control Lists (CCNA 5.6): top-down first-match evaluation, implicit deny any, wildcard mask calculations, IPv4/TCP/UDP header matching including ports and the established flag, numbered and named ACL sequence editing, optimal interface placement, and VTY access-class protection.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 55,
  protocolTags: ['ACLs', 'Security', 'Troubleshooting'],
  rfcReferences: ['RFC 791', 'RFC 9293', 'RFC 768', 'RFC 792'],
  officialDocs: [
    {
      title: 'Security Configuration Guide: Access Control Lists, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/sec_data_acl/configuration/xe-17/sec-data-acl-xe-17-book.html',
      note: 'Covers standard, extended, numbered, named, and sequence-numbered IPv4 ACL syntax and operations.',
    },
    {
      title: 'Configure Commonly Used IP ACLs',
      source: 'Cisco TechNote',
      url: 'https://www.cisco.com/c/en/us/support/docs/ip/access-lists/26448-ACLsamples.html',
      note: 'Reference examples for wildcard masks, TCP/UDP port operators, established keyword, and placement.',
    },
    {
      title: 'RFC 791 — Internet Protocol',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc791',
      note: 'Defines the IPv4 header Protocol, Source IPv4 Address, and Destination IPv4 Address fields.',
    },
    {
      title: 'RFC 9293 — Transmission Control Protocol (TCP)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc9293',
      note: 'Defines TCP source/destination ports and the ACK/RST control bits inspected by extended ACLs.',
    },
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Domain 5.6 covers configuring and verifying access control lists.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Distribution L3 Switch (Catalyst 9300/9500)',
      roleInDomain: 'Enforces inter-VLAN Extended IPv4 ACLs on SVIs in hardware TCAM without punting normal transit traffic to the CPU.',
      protocolExchange: 'Matches L3/L4 fields (Protocol, Source/Destination IP, TCP/UDP ports) against ingress or egress SVI access groups.',
      failureImpact: 'A missing return permit or misplaced Standard ACL on an SVI silently drops inter-VLAN flows for entire user subnets.',
    },
    {
      equipmentType: 'Enterprise Branch Router (Catalyst 8000 / ISR 4000)',
      roleInDomain: 'Applies inbound Extended ACLs on LAN interfaces, perimeter filters on WAN links, and VTY `access-class` policies for SSH management.',
      protocolExchange: 'Evaluates packets against `ip access-group` before or after the routing table lookup depending on `in` or `out` direction.',
      failureImpact: 'Omitting a `permit` for routing protocols or management subnets isolates the router from SSH and drops neighbor adjacencies.',
    },
    {
      equipmentType: 'Network Management Station (NMS / Admin Jump Host)',
      roleInDomain: 'Originates authorized SSH, SNMP, and Syslog queries to managed routers and switches while blocked from unauthorized subnets.',
      protocolExchange: 'Sends TCP port `22` connections that match VTY `access-class` Standard ACL permits and receives responses.',
      failureImpact: 'Changing the jump host IP without updating the VTY `access-class` ACL immediately locks out remote CLI administration.',
    },
  ],
  prerequisites: ['ccna-ipv4-subnetting-vlsm', 'ccna-routing-table-static'],
  relatedTopicIds: [
    'ccna-ipv4-subnetting-vlsm',
    'ccna-routing-table-static',
    'ccna-nat-pat',
    'ccna-security-threats-aaa-vpn',
  ],
  sections: [
    {
      id: 'ccna-ipv4-acls-s1',
      heading: 'ACL Fundamentals, Packet Flow & Standard vs Extended Scope',
      summary:
        'Understand how stateless IPv4 ACLs evaluate packets top-down, compare Standard and Extended ranges, and map IPv4 header fields matched on the wire.',
      content: [
        'An IPv4 Access Control List (ACL) is an ordered list of `permit` and `deny` statements—called Access Control Entries (ACEs)—that filters Layer 3 and Layer 4 traffic passing through a router or Layer 3 switch. This part explains top-down first-match evaluation, contrasts Standard and Extended ACL capabilities and number ranges, and identifies the exact IPv4 header fields each ACL type inspects.',
      ],
      equipmentDiagram: {
        id: 'ccna-acl-placement-diagram',
        title: 'IPv4 ACL Placement Strategy: Extended Near Source, Standard Near Destination',
        caption: 'Place Extended ACLs closest to the traffic source to drop unwanted flows early and save WAN bandwidth. Place Standard ACLs closest to the destination so source-only filtering does not block valid traffic to other subnets.',
        nodes: [
          { id: 'users', label: 'User Subnet', role: '10.10.20.0/24 (Source)', x: 78, y: 130, tone: 'emerald' },
          { id: 'r1', label: 'Branch Router R1', role: 'Extended ACL (in) on G0/0', x: 250, y: 130, tone: 'blue' },
          { id: 'wan', label: 'WAN / Core', role: 'Protected Bandwidth', x: 420, y: 60, tone: 'amber' },
          { id: 'r2', label: 'HQ Router R2', role: 'Standard ACL (out) on G0/1', x: 420, y: 200, tone: 'violet' },
          { id: 'srv', label: 'Server VLAN', role: '172.16.100.0/24 (Dest)', x: 598, y: 130, tone: 'cyan' },
        ],
        links: [
          { fromId: 'users', toId: 'r1', label: 'Filter Early (L3/L4)', protocol: 'Extended ACL in' },
          { fromId: 'r1', toId: 'wan', label: 'Clean Transit Traffic', protocol: 'IPv4 / CEF' },
          { fromId: 'wan', toId: 'srv', label: 'Unfiltered Other Subnets', protocol: 'TCP/UDP' },
          { fromId: 'r1', toId: 'r2', label: 'Alternate / HQ Path', protocol: 'IPv4' },
          { fromId: 'r2', toId: 'srv', label: 'Restrict Source Only', protocol: 'Standard ACL out' },
        ],
      },
      lessons: [
        {
          id: 'ccna-ipv4-acls-s1-l1',
          heading: 'What an IPv4 ACL Is & How IOS-XE Evaluates Packets',
          summary: 'Learn stateless top-down first-match evaluation, sequence order, and the implicit deny any rule.',
          content: [
            'Cisco IOS-XE IPv4 ACLs are stateless packet filters: they inspect each arriving packet individually against configured rules without tracking active session state tables the way a Next-Generation Firewall (NGFW) does. Beyond blocking or permitting transit traffic on interfaces, ACLs also classify traffic for Network Address Translation (NAT), Quality of Service (QoS), and remote VTY access.',
            'When a packet encounters an applied ACL, the router evaluates ACEs strictly in ascending sequence-number order (`10`, `20`, `30`, and so on). Evaluation stops at the very first matching ACE (first-match logic), executes that line’s `permit` or `deny` action, increments its hit counter, and ignores every remaining line beneath it.',
            'Every Cisco IPv4 ACL ends with an invisible, unconfigurable implicit `deny any` statement (`deny ip any any` for Extended ACLs). If a packet matches no explicit ACE, the router silently discards it without needing a `deny` line in `show running-config`, and if an ACL contains only `deny` rules with no `permit`, it blocks all traffic.',
          ],
          sequence: [
            {
              label: 'Packet Arrives on ACL-Bound Interface',
              detail: 'The interface has an IPv4 ACL applied via `ip access-group` in the packet’s `in` or `out` direction (Part 4).',
            },
            {
              label: 'Sequential Top-Down Comparison',
              detail: 'IOS-XE checks the packet against ACEs from lowest sequence number upward, comparing only the header fields that ACL type supports.',
            },
            {
              label: 'First Match Stops Processing',
              detail: 'As soon as one ACE matches all specified criteria, IOS-XE performs `permit` or `deny`, updates its match counter, and exits the ACL.',
            },
            {
              label: 'Implicit Deny Fallback',
              detail: 'If no explicit ACE matches, the hidden trailing `deny any` discards the packet (an explicit `deny any log` is optional if you need counter visibility or syslog entries).',
            },
          ],
          callout: {
            type: 'exam-trap',
            title: 'Implicit Deny Requires at Least One Permit',
            body: 'Because an invisible `deny any` terminates every IPv4 ACL, creating a one-line `deny host 10.10.20.50` rule blocks the entire subnet unless you append `permit any` (or `permit ip any any` for an extended ACL) beneath it.',
          },
          keyTakeaways: [
            'IPv4 ACLs are stateless, evaluating each packet independently against ACEs in top-down sequence order.',
            'Processing stops at the first match; lower lines are never checked for that packet.',
            'Every ACL ends with an implicit `deny any` that does not appear in `show running-config`.',
          ],
        },
        {
          id: 'ccna-ipv4-acls-s1-l2',
          heading: 'Standard vs Extended ACL Ranges, Naming & Capabilities',
          summary: 'Distinguish Standard and Extended IPv4 ACL number ranges, named syntax, and matchable fields.',
          content: [
            'Cisco IOS-XE divides IPv4 ACLs into two categories based on which header fields they can inspect: Standard ACLs and Extended ACLs. Standard ACLs match solely on the 32-bit Source IPv4 Address, making them simple to write for VTY management filtering and NAT interesting-traffic definitions, but too coarse for granular application control.',
            'Extended ACLs match Layer 3 and Layer 4 fields simultaneously: IP protocol number (such as `ip`, `tcp`, `udp`, `icmp`, `ospf`, `eigrp`), Source IPv4 Address, Destination IPv4 Address, TCP/UDP source and destination port numbers, and optional fields such as TCP flags (`established`) or DSCP/ToS markings. Both categories support numbered and named formats; named ACLs are preferred because their names document intent and they expose direct sequence-number editing (Part 3).',
          ],
          comparisonTable: {
            headers: ['Attribute', 'Standard IPv4 ACL', 'Extended IPv4 ACL'],
            rows: [
              ['Classic Number Range', '`1`–`99`', '`100`–`199`'],
              ['Expanded Number Range', '`1300`–`1999`', '`2000`–`2699`'],
              ['Named ACL Command', '`ip access-list standard <name>`', '`ip access-list extended <name>`'],
              ['Match Criteria', 'Source IPv4 address only', 'Protocol, Src IP, Dst IP, Src/Dst ports, TCP flags, ICMP type, DSCP'],
              ['Recommended Placement', 'Closest to destination (or on VTY lines)', 'Closest to traffic source'],
              ['Implicit Ending', '`deny any` (all other sources)', '`deny ip any any` (all other traffic)'],
            ],
          },
          keyTakeaways: [
            'Standard ACLs use `1`–`99` and `1300`–`1999` and filter only by Source IPv4 Address.',
            'Extended ACLs use `100`–`199` and `2000`–`2699` and filter by protocol, source/destination IP, ports, and flags.',
            'Named ACLs share the same matching logic and evaluation rules as numbered ACLs while improving readability and editing.',
          ],
        },
        {
          id: 'ccna-ipv4-acls-s1-l3',
          heading: 'IPv4 Packet Header Fields Matched by ACLs',
          summary: 'Map Standard and Extended ACL match criteria directly to the 20-byte RFC 791 IPv4 header.',
          content: [
            'Every IPv4 packet entering a router carries a minimum 20-byte header defined by RFC 791. Understanding where each field sits clarifies why a Standard ACL cannot tell HTTPS apart from ICMP or identify where a packet is heading: it reads only Bytes 12–15 (`Source IPv4 Address`).',
            'An Extended ACL reads Byte 9 (`Protocol`) to determine which Layer 4 header follows, Bytes 12–15 (`Source IPv4 Address`), Bytes 16–19 (`Destination IPv4 Address`), and optionally Byte 1 (`DSCP / ECN`) when matching QoS markings. Notice that Layer 2 MAC addresses and VLAN IDs do not reside inside the IPv4 header and are not matched by IPv4 ACLs.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-acl-ipv4-match-header',
              title: 'IPv4 Header Fields Matched by Standard vs Extended ACLs (RFC 791)',
              subtitle: 'Standard ACLs inspect only Bytes 12–15 (Source IP); Extended ACLs inspect Protocol (Byte 9), Source IP (12–15), Destination IP (16–19), and optionally DSCP (Byte 1)',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, RFC 791)',
              ],
              totalOverheadBytes: '20 bytes (minimum, without IPv4 options)',
              fields: [
                {
                  name: 'Version',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 0–3',
                  valueExample: '4',
                  description: 'IP version number (`4` identifies IPv4). Not matched inside an IPv4 ACL statement.',
                  colorTone: 'zinc',
                },
                {
                  name: 'IHL',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 4–7',
                  valueExample: '5 (20 bytes)',
                  description: 'Internet Header Length in 32-bit words (`5`–`15`, or `20`–`60` bytes). Tells hardware where the Layer 4 header begins.',
                  colorTone: 'zinc',
                },
                {
                  name: 'DSCP / ECN (ToS)',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '0x00 (or 0xB8 EF)',
                  description: '6-bit DSCP plus 2-bit ECN (formerly Type of Service). Extended ACLs can optionally filter on `dscp` or `precedence`.',
                  colorTone: 'amber',
                },
                {
                  name: 'Total Length',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '60',
                  description: 'Total IPv4 datagram length in octets including header and payload.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Identification',
                  bits: '16 bits',
                  offset: 'Bytes 4–5',
                  valueExample: '0x1C46',
                  description: 'Fragment group identifier used during destination reassembly.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Flags',
                  bits: '3 bits',
                  offset: 'Byte 6, bits 0–2',
                  valueExample: '010 (DF=1)',
                  description: 'Bit 0 reserved (`0`), bit 1 Don’t Fragment (`DF`), bit 2 More Fragments (`MF`). Non-initial fragments lack Layer 4 port headers.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Fragment Offset',
                  bits: '13 bits',
                  offset: 'Bytes 6–7 (low 13 bits)',
                  valueExample: '0',
                  description: 'Position of this fragment in 8-octet units. Extended ACLs offer a `fragments` keyword for non-zero offsets.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Time to Live (TTL)',
                  bits: '8 bits',
                  offset: 'Byte 8',
                  valueExample: '64',
                  description: 'Hop counter decremented by `1` at each router. Packets reaching `0` are discarded before egress.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Protocol',
                  bits: '8 bits',
                  offset: 'Byte 9',
                  valueExample: '6 (TCP) / 17 (UDP) / 1 (ICMP)',
                  description: 'Upper-layer protocol number matched by Extended ACLs only (`1` = ICMP, `6` = TCP, `17` = UDP, `88` = EIGRP, `89` = OSPF). Keyword `ip` matches all values.',
                  colorTone: 'violet',
                },
                {
                  name: 'Header Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 10–11',
                  valueExample: '0xA24E',
                  description: 'One’s-complement checksum over the IPv4 header, recalculated when TTL decrements.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Source IPv4 Address',
                  bits: '32 bits',
                  offset: 'Bytes 12–15',
                  valueExample: '10.10.20.15',
                  description: 'Sender IPv4 address. Matched by both Standard ACLs and Extended ACLs using a 32-bit wildcard mask.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination IPv4 Address',
                  bits: '32 bits',
                  offset: 'Bytes 16–19',
                  valueExample: '172.16.100.25',
                  description: 'Recipient IPv4 address. Matched by Extended ACLs only; Standard ACLs ignore this field entirely.',
                  colorTone: 'blue',
                },
              ],
            },
          ],
          keyTakeaways: [
            'Standard ACLs evaluate only Bytes 12–15 (`Source IPv4 Address`).',
            'Extended ACLs evaluate Byte 9 (`Protocol`), Bytes 12–15 (`Source IPv4 Address`), Bytes 16–19 (`Destination IPv4 Address`), and optionally Byte 1 (`DSCP`).',
            'When an Extended ACL specifies `tcp` or `udp`, hardware continues reading into the Layer 4 header (Part 2).',
          ],
        },
      ],
      keyTakeaways: [
        'ACLs are stateless top-down first-match packet filters ending with an invisible implicit `deny any`.',
        'Standard ACLs (`1`–`99`, `1300`–`1999`) match only Source IPv4; Extended ACLs (`100`–`199`, `2000`–`2699`) match Protocol, Src/Dst IP, ports, and TCP flags.',
        'Place Extended ACLs near the source and Standard ACLs near the destination.',
      ],
    },
    {
      id: 'ccna-ipv4-acls-s2',
      heading: 'Wildcard Masks & Layer 4 Port Matching',
      summary:
        'Calculate contiguous and non-contiguous wildcard masks accurately and inspect TCP/UDP headers for port operators and the established keyword.',
      content: [
        'IPv4 ACLs do not use subnet masks to match address ranges; they use 32-bit wildcard masks where `0` requires an exact bit match and `1` ignores the bit. This part covers wildcard mask math and shorthand keywords, then walks through the RFC 9293 TCP and RFC 768 UDP headers matched by Extended ACL port operators and TCP flags.',
      ],
      lessons: [
        {
          id: 'ccna-ipv4-acls-s2-l1',
          heading: 'Wildcard Mask Logic, Binary Math & Shorthand Keywords',
          summary: 'Compute wildcard masks by subtracting from 255.255.255.255 and apply host and any keywords.',
          content: [
            'A wildcard mask pairs with an IPv4 address bit by bit: a `0` bit means the packet’s corresponding bit must match the ACE address bit, while a `1` bit means ignore (do not care). For contiguous CIDR subnets, subtract the subnet mask from `255.255.255.255`—for example, `/26` (`255.255.255.192`) yields `0.0.0.63`, so `10.10.20.64 0.0.0.63` matches `10.10.20.64` through `10.10.20.127`.',
            'Unlike subnet masks, wildcard `1` bits do not have to be contiguous. That flexibility lets one ACE match non-adjacent subnets: in binary, `254` is `11111110`, so `10.10.0.0 0.0.254.255` checks that the third octet ends in `0` (matching every even `/24` subnet from `10.10.0.x` through `10.10.254.x`), while `10.10.1.0 0.0.254.255` matches every odd `/24` subnet. Similarly, `10.10.0.10 0.0.3.0` matches host `.10` across `10.10.0.0/24` through `10.10.3.0/24`.',
            'Cisco IOS-XE provides two shorthand keywords that replace extreme wildcard values and automatically normalize when displayed in `show running-config`: `host 10.10.20.5` is identical to `10.10.20.5 0.0.0.0` (all 32 bits must match), and `any` is identical to `0.0.0.0 255.255.255.255` (ignore all 32 bits).',
          ],
          comparisonTable: {
            headers: ['Target Address Set', 'Subnet Mask', 'Wildcard Mask', 'ACE Syntax Example', 'Matched IPv4 Range'],
            rows: [
              ['Single host (`/32`)', '`255.255.255.255`', '`0.0.0.0`', '`host 10.10.20.5`', '`10.10.20.5` only'],
              ['`/30` transit link', '`255.255.255.252`', '`0.0.0.3`', '`10.0.12.0 0.0.0.3`', '`10.0.12.0`–`10.0.12.3`'],
              ['`/26` branch LAN', '`255.255.255.192`', '`0.0.0.63`', '`10.10.20.64 0.0.0.63`', '`10.10.20.64`–`10.10.20.127`'],
              ['`/25` half subnet', '`255.255.255.128`', '`0.0.0.127`', '`192.168.10.128 0.0.0.127`', '`192.168.10.128`–`192.168.10.255`'],
              ['`/24` campus VLAN', '`255.255.255.0`', '`0.0.0.255`', '`10.10.20.0 0.0.0.255`', '`10.10.20.0`–`10.10.20.255`'],
              ['`/22` summary block', '`255.255.252.0`', '`0.0.3.255`', '`172.16.4.0 0.0.3.255`', '`172.16.4.0`–`172.16.7.255`'],
              ['Even `/24` subnets', 'Non-contiguous', '`0.0.254.255`', '`10.10.0.0 0.0.254.255`', '`10.10.0.x`, `.2.x` ... `.254.x`'],
              ['All IPv4 (`/0`)', '`0.0.0.0`', '`255.255.255.255`', '`any`', '`0.0.0.0`–`255.255.255.255`'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Verify Non-Zero Host Bits on IOS-XE',
            body: 'If you accidentally type `10.10.20.5 0.0.0.255`, IOS-XE masks off the ignored bits internally and stores `10.10.20.0 0.0.0.255`. Always check `show access-lists` to confirm the stored address and wildcard match your intended block.',
          },
          keyTakeaways: [
            'Wildcard `0` means must match; wildcard `1` means ignore.',
            'Subtract a contiguous subnet mask from `255.255.255.255` to calculate its wildcard mask.',
            '`host <ip>` equals `<ip> 0.0.0.0`, and `any` equals `0.0.0.0 255.255.255.255`.',
          ],
        },
        {
          id: 'ccna-ipv4-acls-s2-l2',
          heading: 'TCP Header Fields, Flags & the established Keyword',
          summary: 'Inspect the 20-byte RFC 9293 TCP header to see how Extended ACLs match ports and statelessly filter return traffic.',
          content: [
            'When an Extended ACL specifies protocol `tcp` (IPv4 Protocol `6`), IOS-XE reads the TCP header defined in RFC 9293. Most rules filter on `Source Port` (Bytes 0–1) or `Destination Port` (Bytes 2–3), because client browsers use ephemeral source ports above `1023` to reach well-known server ports such as `80` (HTTP), `443` (HTTPS), or `22` (SSH).',
            'Extended ACLs can also match individual TCP control bits in Byte 13 (`SYN`, `ACK`, `RST`, `FIN`, `PSH`, `URG`) or use the `established` keyword at the end of a TCP ACE. The `established` keyword matches any TCP segment that has either the `ACK` bit (bit 3) or the `RST` bit (bit 5) set to `1`, allowing replies to outbound connections while blocking new inbound `SYN`-only connection attempts.',
            'Because `established` inspects only a single packet’s flag bits rather than maintaining a state table, it is stateless: an attacker can still craft a standalone packet with the `ACK` bit set to pass through the rule. Use `established` on routers strictly as a basic CCNA-level filter, not as a replacement for a stateful firewall.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-acl-tcp-match-header',
              title: 'TCP Header Fields Matched by Extended ACLs (RFC 9293)',
              subtitle: 'Extended TCP ACEs inspect Source Port (Bytes 0–1), Destination Port (Bytes 2–3), and Control Bits in Byte 13 (established matches ACK=1 or RST=1)',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, Protocol 6)',
                'TCP Header (20 B minimum, RFC 9293)',
              ],
              totalOverheadBytes: '20 bytes (minimum, without TCP options)',
              fields: [
                {
                  name: 'Source Port',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '49152',
                  description: 'Sender TCP port (`0`–`65535`). Placed immediately after the source IP/wildcard in an Extended ACL (for example, `permit tcp any gt 1023 host 172.16.100.25 eq 443`).',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination Port',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '443 (HTTPS)',
                  description: 'Receiver TCP port (`0`–`65535`). Placed immediately after the destination IP/wildcard in an Extended ACL.',
                  colorTone: 'blue',
                },
                {
                  name: 'Sequence Number',
                  bits: '32 bits',
                  offset: 'Bytes 4–7',
                  valueExample: '0x3A21F001',
                  description: 'Byte stream sequence number. Not inspected by stateless ACLs.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Acknowledgment Number',
                  bits: '32 bits',
                  offset: 'Bytes 8–11',
                  valueExample: '0x00000000',
                  description: 'Next expected byte sequence number when `ACK=1`. Not inspected by ACLs.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Data Offset',
                  bits: '4 bits',
                  offset: 'Byte 12, bits 0–3',
                  valueExample: '5 (20 bytes)',
                  description: 'TCP header length in 32-bit words (`5`–`15`, or `20`–`60` bytes).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Reserved',
                  bits: '4 bits',
                  offset: 'Byte 12, bits 4–7',
                  valueExample: '0000',
                  description: 'Reserved control bits per RFC 9293; must be set to zero.',
                  colorTone: 'zinc',
                },
                {
                  name: 'CWR',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 0',
                  valueExample: '0',
                  description: 'Congestion Window Reduced flag for ECN feedback.',
                  colorTone: 'zinc',
                },
                {
                  name: 'ECE',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 1',
                  valueExample: '0',
                  description: 'ECN-Echo flag signaling explicit network congestion.',
                  colorTone: 'zinc',
                },
                {
                  name: 'URG',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 2',
                  valueExample: '0',
                  description: 'Urgent Pointer significant flag. Can be matched directly with `match-all +urg`.',
                  colorTone: 'zinc',
                },
                {
                  name: 'ACK',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 3',
                  valueExample: '1',
                  description: 'Acknowledgment flag. Matched by the IOS-XE `established` keyword (matches if `ACK=1` or `RST=1`).',
                  colorTone: 'amber',
                },
                {
                  name: 'PSH',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 4',
                  valueExample: '0',
                  description: 'Push flag requesting immediate delivery to the application buffer.',
                  colorTone: 'zinc',
                },
                {
                  name: 'RST',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 5',
                  valueExample: '0',
                  description: 'Reset flag terminating a TCP session. Matched alongside `ACK` by the IOS-XE `established` keyword.',
                  colorTone: 'amber',
                },
                {
                  name: 'SYN',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 6',
                  valueExample: '0',
                  description: 'Synchronize flag initiating a TCP 3-way handshake (`SYN=1, ACK=0`). Blocked by a permit-`established` rule followed by `deny`.',
                  colorTone: 'violet',
                },
                {
                  name: 'FIN',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 7',
                  valueExample: '0',
                  description: 'Finish flag signaling graceful end of sender data.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Window Size',
                  bits: '16 bits',
                  offset: 'Bytes 14–15',
                  valueExample: '65535',
                  description: 'Receive window advertisement for flow control. Not matched by ACLs.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 16–17',
                  valueExample: '0xD41B',
                  description: 'Integrity checksum covering the IPv4 pseudo-header, TCP header, and payload.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Urgent Pointer',
                  bits: '16 bits',
                  offset: 'Bytes 18–19',
                  valueExample: '0',
                  description: 'Offset marking urgent data when `URG=1`.',
                  colorTone: 'zinc',
                },
              ],
            },
          ],
          keyTakeaways: [
            'Extended TCP ACEs place source port operators right after the source IP and destination port operators right after the destination IP.',
            'The `established` keyword matches TCP segments with either `ACK=1` or `RST=1`, rejecting pure inbound `SYN` packets.',
            'Because `established` keeps no connection state table, it does not provide true stateful firewall inspection.',
          ],
        },
        {
          id: 'ccna-ipv4-acls-s2-l3',
          heading: 'UDP Header Fields & Port Operator Syntax',
          summary: 'Inspect the 8-byte RFC 768 UDP header and apply eq, neq, lt, gt, and range operators accurately.',
          content: [
            'UDP is connectionless and carries no handshake or flag bits, so its RFC 768 header is fixed at just 8 bytes. When an Extended ACL specifies `udp` (IPv4 Protocol `17`), IOS-XE matches Bytes 0–1 (`Source Port`) and Bytes 2–3 (`Destination Port`) using the same five comparison operators available for TCP.',
            'Common UDP services tested in CCNA ACLs include DNS (`53`), DHCP (`67` server / `68` client), TFTP (`69`), NTP (`123`), and SNMP (`161` polling / `162` traps). Note that because UDP has no `ACK` or `RST` bits, the `established` keyword is illegal on UDP ACEs; you must explicitly permit return UDP flows matching the server’s source port (for example, `permit udp host 10.10.1.53 eq 53 10.10.20.0 0.0.0.255`).',
          ],
          headerDiagrams: [
            {
              id: 'ccna-acl-udp-match-header',
              title: 'UDP Header Fields Matched by Extended ACLs (RFC 768)',
              subtitle: 'Minimal 8-byte connectionless transport header; Extended ACLs match only Source Port (Bytes 0–1) and Destination Port (Bytes 2–3) with no flag bits',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (20 B, Protocol 17)',
                'UDP Header (8 B, RFC 768)',
              ],
              totalOverheadBytes: '8 bytes (fixed)',
              fields: [
                {
                  name: 'Source Port',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '53210',
                  description: 'Sender UDP port (`0`–`65535`). Essential when permitting return replies from a UDP server (such as `eq 53` from DNS or `eq 123` from NTP).',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination Port',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '53 (DNS)',
                  description: 'Receiver UDP port (`0`–`65535`). Matched after the destination IP/wildcard (for example, `eq 69` for TFTP or `eq 161` for SNMP).',
                  colorTone: 'blue',
                },
                {
                  name: 'Length',
                  bits: '16 bits',
                  offset: 'Bytes 4–5',
                  valueExample: '40',
                  description: 'Length in octets of the 8-byte UDP header plus encapsulated payload. Not matched by ACLs.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 6–7',
                  valueExample: '0x4E8A',
                  description: 'Optional in IPv4 (all zeros if unused); verifies integrity of pseudo-header, UDP header, and data.',
                  colorTone: 'zinc',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Operator', 'Meaning', 'Example ACE Fragment', 'Exact Ports Matched'],
            rows: [
              ['`eq`', 'Equal to one or more listed ports', '`eq 22` or `eq www 443`', '`22` only; or `80` and `443`'],
              ['`neq`', 'Not equal to listed port', '`neq 23`', '`0`–`22` and `24`–`65535` (excludes Telnet)'],
              ['`lt`', 'Strictly less than', '`lt 1024`', '`0` through `1023` (well-known ports)'],
              ['`gt`', 'Strictly greater than', '`gt 1023`', '`1024` through `65535` (registered/ephemeral)'],
              ['`range`', 'Inclusive start through end port', '`range 20 21`', '`20` and `21` (FTP data and control)'],
            ],
          },
          keyTakeaways: [
            'UDP has only 8 bytes and no control flags, so `established` cannot be used with `udp` ACEs.',
            '`lt 1024` matches `0`–`1023`, `gt 1023` matches `1024`–`65535`, and `range` is inclusive on both endpoints.',
            'Memorize exact keyword substitutions in `show running-config`: `www` = `80`, `domain` = `53`, `bootps` = `67`, `bootpc` = `68`, `tftp` = `69`, `ftp` = `21`, `ftp-data` = `20`.',
          ],
        },
      ],
      keyTakeaways: [
        'Wildcard bits treat `0` as exact match and `1` as ignore; non-contiguous masks match odd/even or multi-subnet patterns.',
        'Extended TCP rules can filter on ports and `established` (`ACK=1` or `RST=1`), whereas UDP requires explicit return-port permits.',
        'Verify `lt`, `gt`, `eq`, `neq`, and `range` boundaries carefully because off-by-one errors (such as `gt 1024` instead of `gt 1023`) drop port `1024`.',
      ],
    },
    {
      id: 'ccna-ipv4-acls-s3',
      heading: 'Standard, Extended & Named ACL Configuration and Editing',
      summary:
        'Configure classic numbered and modern named IPv4 ACLs, handle Standard ACL internal ordering, and edit ACEs safely using sequence numbers.',
      content: [
        'While classic global `access-list` commands still exist on IOS-XE, production networks rely on named `ip access-list` syntax because it lets engineers insert, delete, and document individual rules without rebuilding the entire list. This part compares both syntaxes and demonstrates sequence-number editing and resequencing.',
      ],
      lessons: [
        {
          id: 'ccna-ipv4-acls-s3-l1',
          heading: 'Classic Numbered vs Named ACL Syntax & Standard Auto-Ordering',
          summary: 'Contrast global numbered commands with named sub-mode configuration and IOS-XE host-first sorting.',
          content: [
            'Classic numbered syntax enters every ACE as a separate global configuration command, such as `access-list 10 permit host 10.10.1.5` or `access-list 101 deny tcp any host 10.10.20.10 eq 23`. Each new line appends to the end of the ACL, and running `no access-list 101` in global configuration deletes the entire ACL at once rather than removing a single line.',
            'Named syntax enters ACL sub-configuration mode (`ip access-list standard MGMT-VTY` or `ip access-list extended BRANCH-IN`), where you type `permit`, `deny`, and `remark` statements directly. You can even open an existing numbered ACL using `ip access-list extended 101` to edit individual lines by sequence number without removing it.',
            'One classic IOS-XE quirk affects Standard ACLs only: when legacy unnumbered `access-list` entries are entered without explicit sequence numbers, IOS-XE may internally reorder `host` statements ahead of broader subnet entries so exact host matches are evaluated first. Named ACLs with explicit sequence numbers and all Extended ACLs evaluate strictly in ascending sequence-number order.',
          ],
          callout: {
            type: 'best-practice',
            title: 'Document Intent with remark Statements',
            body: 'Insert `remark <text>` lines inside named ACLs to explain why rules exist (up to 100 characters). Remarks appear in `show running-config` (whereas `show access-lists` omits them) and consume no TCAM match entries.',
          },
          keyTakeaways: [
            'Deleting a numbered ACL in global config (`no access-list 101`) erases all entries immediately.',
            'You can use `ip access-list extended <number>` to apply sequence-number editing to an existing numbered ACL.',
            'Always confirm Standard ACL ordering with `show access-lists` because IOS-XE can optimize unnumbered `host` entries before subnet lines.',
          ],
        },
        {
          id: 'ccna-ipv4-acls-s3-l2',
          heading: 'Sequence-Number Editing, Insertion & Resequencing',
          summary: 'Insert new rules between existing lines, remove single ACEs with no <seq>, and renumber cleanly.',
          content: [
            'By default, Cisco IOS-XE assigns sequence numbers in increments of `10` (`10`, `20`, `30`, `40`), leaving nine unused slots between consecutive ACEs. When a new `deny host` exception must sit above an existing `permit 10.10.20.0 0.0.0.255` at line `20`, entering `15 deny ip host 10.10.20.99 any` inserts the rule precisely ahead of line `20` without disrupting live traffic.',
            'To remove one mistaken entry inside named ACL configuration mode, enter `no 20` rather than negating the full statement text or deleting the ACL. If repeated insertions exhaust the gaps between sequence numbers (for example, lines `10`, `11`, `12`), run `ip access-list resequence <name> <start> <increment>` in global configuration mode (for example, `10 10`) to restore clean spacing.',
          ],
          sequence: [
            {
              label: 'Inspect Existing Sequence Numbers',
              detail: 'Run `show access-lists <name-or-num>` to view every ACE’s exact sequence number and current packet hit count.',
            },
            {
              label: 'Enter Named ACL Sub-Mode',
              detail: 'Run `ip access-list extended <name>` (or `standard <name>`, or pass the ACL number) from global configuration mode.',
            },
            {
              label: 'Insert or Remove by Sequence Number',
              detail: 'Enter `15 permit tcp ...` to place a rule between `10` and `20`, or enter `no 20` to delete only sequence `20`.',
            },
            {
              label: 'Resequence When Gaps Run Out',
              detail: 'Run `ip access-list resequence <name> 10 10` in global configuration mode to renumber entries cleanly back to increments of `10`.',
            },
          ],
          keyTakeaways: [
            'Default sequence numbering starts at `10` and increments by `10`, allowing mid-list insertions such as `15`.',
            'Delete a single rule with `no <seq>` inside `ip access-list` sub-mode rather than wiping the whole ACL.',
            'Use `ip access-list resequence <name> 10 10` to regenerate uniform gaps after heavy editing.',
          ],
        },
      ],
      keyTakeaways: [
        'Prefer named `ip access-list` syntax (and `remark` notes) for clarity and granular editing.',
        'Default sequence steps of `10` enable zero-downtime rule insertions between active ACEs.',
        'Verify final compilation and match order using `show access-lists` immediately after edits.',
      ],
    },
    {
      id: 'ccna-ipv4-acls-s4',
      heading: 'Placement Rules, Interface Application & VTY Access Control',
      summary:
        'Apply IPv4 ACLs on the right interface and direction, follow Cisco placement guidelines, and lock down VTY lines using access-class.',
      content: [
        'Writing a syntactically flawless ACL accomplishes nothing until it is attached to an interface or VTY line—and attaching it on the wrong interface or direction breaks unrelated subnets. This part covers inbound versus outbound forwarding order, Standard and Extended placement rules, and VTY management hardening with `access-class`.',
      ],
      lessons: [
        {
          id: 'ccna-ipv4-acls-s4-l1',
          heading: 'Inbound vs Outbound Direction & Placement Strategy',
          summary: 'Understand interface direction relative to the router, routing-lookup order, and the one-ACL limit.',
          content: [
            'Interface ACL direction is always defined from the router’s perspective, never the user’s: `ip access-group <id> in` inspects packets entering that interface before the router performs its routing table lookup; `ip access-group <id> out` inspects packets only after the routing table lookup selects that egress interface. Each interface supports at most one IPv4 ACL per direction (`in` and `out`), so you cannot stack two separate inbound IPv4 ACLs on `GigabitEthernet0/0`.',
            'Because Extended ACLs can match both source and destination IP plus Layer 4 port, Cisco recommends placing them as close to the traffic source as possible—ideally `in` on the source subnet’s gateway interface. Dropping forbidden traffic immediately avoids wasting CPU, switch backplane, and WAN link bandwidth on packets doomed to be discarded downstream.',
            'Because Standard ACLs inspect only the Source IPv4 Address, placing one near the source blocks that user from reaching every destination, including DNS, DHCP, and permitted servers. Always place a Standard ACL as close to the destination as possible—typically `out` on the destination subnet’s interface—so only traffic heading to that protected subnet is filtered.',
          ],
          comparisonTable: {
            headers: ['Rule / Property', 'Inbound (`in`)', 'Outbound (`out`)'],
            rows: [
              ['Packet Perspective', 'Entering the router interface', 'Exiting the router interface'],
              ['Timing vs Routing Lookup', 'Evaluated before routing lookup', 'Evaluated after routing lookup chooses egress interface'],
              ['Max IPv4 ACLs per Interface', 'One inbound IPv4 ACL', 'One outbound IPv4 ACL'],
              ['Router Self-Generated Traffic', 'Does not inspect packets sourced by the router itself', 'Does not filter packets originated locally by the router itself'],
              ['Ideal Use Case', 'Extended ACL on user-facing LAN gateway', 'Standard ACL on destination server-facing LAN interface'],
            ],
          },
          callout: {
            type: 'architecture',
            title: 'Local Control-Plane Traffic Bypasses Outbound Interface ACLs',
            body: 'Packets generated directly by the router’s own CPU (such as router-originated SSH, ICMP pings, NTP requests, or OSPF Hellos) are not filtered by an outbound `ip access-group` on the router’s own egress interface. To filter inbound management traffic aimed at the router itself, apply `access-class` on VTY lines or an inbound ACL on the receiving interface.',
          },
          keyTakeaways: [
            'Cisco allows only one IPv4 ACL per interface, per direction (`in` or `out`).',
            'Place Extended ACLs closest to the source; place Standard ACLs closest to the destination.',
            'Inbound ACLs run before the routing lookup; outbound ACLs run after the routing lookup and never block router-originated packets.',
          ],
        },
        {
          id: 'ccna-ipv4-acls-s4-l2',
          heading: 'Securing Router VTY Lines with access-class',
          summary: 'Restrict SSH and Telnet access to authorized jump hosts across all VTY lines using Standard ACLs.',
          content: [
            'Virtual Teletype (`line vty 0 15`) lines accept incoming SSH and Telnet sessions directed at any IP address owned by the router—including Loopbacks and WAN interfaces. Rather than duplicating inbound `ip access-group` rules on every physical interface, IOS-XE provides `access-class <name-or-num> in` directly under `line vty 0 15` to restrict management connections regardless of ingress interface.',
            'Best practice pairs `access-class` with a Standard ACL (for example, permitting only the NMS subnet `10.10.99.0 0.0.0.255` or specific admin jump host) rather than an Extended ACL, because the VTY process already binds to the management TCP destination port and an Extended ACL referencing a specific destination IP can break connections arriving on alternate Loopbacks. Always apply `access-class` to the entire active VTY range (`0 15` on IOS-XE routers/switches that support 16 sessions) so higher lines are never left wide open.',
            'If a management interface resides inside a non-default Virtual Routing and Forwarding (VRF) instance—such as `Mgmt-intf` on Catalyst 9300 switches—append the `vrf-also` keyword (`access-class MGMT-VTY in vrf-also`). Without `vrf-also`, IOS-XE rejects even permitted jump hosts arriving over the management VRF.',
          ],
          keyTakeaways: [
            'Use `access-class <acl> in` on all VTY lines (`line vty 0 15`), not `ip access-group`, to control SSH/Telnet management access.',
            'Prefer a Standard ACL with `access-class` so connections to any valid router IP (including Loopbacks) are evaluated cleanly by source.',
            'Append `vrf-also` when SSH arrives inside a dedicated management VRF such as `Mgmt-intf`.',
          ],
        },
      ],
      keyTakeaways: [
        'One IPv4 ACL is allowed per interface, per protocol, per direction (`in` or `out`).',
        'Extended ACLs belong near the source; Standard ACLs belong near the destination.',
        'Lock down `line vty 0 15` using a Standard ACL with `access-class <acl> in [vrf-also]`.',
      ],
    },
    {
      id: 'ccna-ipv4-acls-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Verify ACL bindings, sequence order, and hit counters with IOS-XE commands, and isolate the five most common IPv4 ACL failure modes.',
      content: [
        'ACL misconfigurations rarely emit warning banners; packets simply vanish at the first wrong line or at the invisible `deny any`. This final part pairs IOS-XE verification commands with five concrete failure modes linked back to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-ipv4-acls-s5-l1',
          heading: 'Verifying ACL Hits, Bindings & Logging Behavior',
          summary: 'Combine show access-lists, show ip interface, and counter resets to confirm rule matching.',
          content: [
            'Troubleshooting starts with confirming that the ACL is actually attached to the right interface and direction via `show ip interface <intf>` (look for `Inbound access list is` and `Outgoing access list is`) or `show running-config | section line vty` for VTY `access-class`. A typo in `ip access-group` creates a reference to an undefined ACL name—and on IOS-XE, referencing an empty or nonexistent ACL permits all traffic rather than dropping it.',
            'Next, inspect `show access-lists` to see every ACE with its sequence number and `(X matches)` hit counter. To test a rule cleanly during a change window, reset counters with `clear access-list counters <name-or-num>` and send a single test flow (`ping`, `curl`, or SSH); watch which line’s match count increments. Avoid adding the `log` keyword to high-volume `permit` or `deny` rules in production because logging forces matched packets from hardware CEF/TCAM processing up to the router CPU.',
          ],
          keyTakeaways: [
            '`show ip interface` confirms active `in`/`out` ACL bindings; referencing a nonexistent ACL permits all traffic.',
            '`show access-lists` exposes exact sequence numbers, normalized wildcard masks, and hit counters.',
            'Use the `log` keyword sparingly during troubleshooting because it punts matching packets to the CPU.',
          ],
        },
        {
          id: 'ccna-ipv4-acls-s5-l2',
          heading: 'Systematic ACL Fault Isolation Workflow',
          summary: 'Follow a repeatable five-step checklist to locate silent packet drops in minutes.',
          content: [
            'When valid traffic stops flowing after an ACL change, resist the urge to append `permit ip any any` blindly. Stepping through binding verification, line order, wildcard math, return-path checking, and test-counter confirmation pinpoints the exact offending ACE while keeping security policy intact.',
          ],
          sequence: [
            {
              label: 'Verify Binding Name, Interface & Direction',
              detail: 'Run `show ip interface` (or `show running-config | section line vty`) to confirm exact case-sensitive ACL name spelling, interface, and `in`/`out` direction (Part 4).',
            },
            {
              label: 'Check ACE Order & Shadowed Rules',
              detail: 'Run `show access-lists` and read top-down for an earlier broad `deny` or `permit` that shadows the intended rule (Parts 1 and 3).',
            },
            {
              label: 'Audit Wildcard Masks & Port Operators',
              detail: 'Recalculate every wildcard mask (`255.255.255.255 - subnet mask`) and confirm source vs destination port placement and `lt`/`gt`/`range` boundaries (Part 2).',
            },
            {
              label: 'Verify Return Path & Implicit Deny',
              detail: 'Check whether return TCP (`established` or explicit reverse ACE), UDP (source port match), or ICMP `echo-reply` traffic is permitted and not hitting the invisible `deny any` (Parts 1 and 2).',
            },
            {
              label: 'Confirm with Clean Hit Counters',
              detail: 'Clear counters (`clear access-list counters`), reproduce the single failing flow, and confirm the expected sequence number increments in `show access-lists`.',
            },
          ],
          keyTakeaways: [
            'ACL names are case-sensitive: `CORP-IN` and `corp-in` are completely different lists.',
            'Always verify both forward and return traffic paths when filtering Layer 4 flows statelessly.',
            'Confirm every fix by watching the intended ACE match counter increment during a targeted test.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Implicit deny any Silently Drops All Unmatched Traffic',
          triggerCondition: 'Adding a single `deny` ACE (such as blocking one infected host `deny ip host 10.10.20.55 any`) without adding a trailing `permit` statement.',
          behavior: 'Every packet that does not match line `10` falls through to the hidden implicit `deny ip any any` at the end of the ACL (see Part 1), cutting off the entire subnet.',
          remediation: 'Add an explicit `permit ip any any` (or least-privilege `permit` entries for required services) beneath the `deny` line, and confirm hit counts via `show access-lists`.',
          relatedProtocol: 'IPv4 ACL Evaluation (Part 1)',
        },
        {
          title: 'Inverted Wildcard Mask (Subnet Mask Typed Instead of Wildcard)',
          triggerCondition: 'Typing `permit 10.10.20.0 255.255.255.0` instead of `permit 10.10.20.0 0.0.0.255` on a router interface ACL.',
          behavior: 'Wildcard `255` ignores the first three octets and `0` forces the fourth octet to equal `.0` (see Part 2). Instead of matching `10.10.20.0`–`10.10.20.255`, the ACE matches any IP address ending in `.0` across the entire IPv4 space and drops normal hosts `.1`–`.254`.',
          remediation: 'Subtract the subnet mask from `255.255.255.255` (`0.0.0.255` for `/24`), replace the ACE with `no <seq>` and the corrected wildcard, and verify in `show access-lists`.',
          relatedProtocol: 'Wildcard Mask Math (Part 2)',
        },
        {
          title: 'Standard ACL Placed Near the Source Blocks Unintended Destinations',
          triggerCondition: 'Applying a Standard ACL denying `10.10.20.0 0.0.0.255` inbound on user router `R1` to block access to one finance server `172.16.100.25`.',
          behavior: 'Because Standard ACLs inspect only Bytes 12–15 (`Source IPv4 Address`) and ignore destination IP (see Parts 1 and 4), `R1` drops every packet from `10.10.20.0/24`, blocking Internet, DNS, email, and other internal VLANs.',
          remediation: 'Either move the Standard ACL close to the destination (`out` on the finance server interface) or convert it to an Extended ACL near the source specifying `dst 172.16.100.25`.',
          relatedProtocol: 'ACL Placement Rules (Part 4)',
        },
        {
          title: 'Shadowed permit ACE Below a Broader deny Rule Never Matches',
          triggerCondition: 'Appending `permit tcp host 10.10.20.5 host 172.16.100.25 eq 443` at sequence `30` beneath an earlier `deny ip 10.10.20.0 0.0.0.255 172.16.100.0 0.0.0.255` at sequence `10`.',
          behavior: 'Because evaluation stops at the very first matching line (see Parts 1 and 3), HTTPS packets from `10.10.20.5` match line `10` and are dropped; line `30` remains at `0 matches` permanently.',
          remediation: 'Delete sequence `30` (`no 30`) and re-insert the specific host `permit` at sequence `5` (above sequence `10`) inside `ip access-list extended` sub-mode.',
          relatedProtocol: 'Top-Down Sequence Editing (Parts 1 & 3)',
        },
        {
          title: 'VTY Self-Lockout or Missing vrf-also on access-class',
          triggerCondition: 'Applying `access-class MGMT-VTY in` on `line vty 0 15` when the ACL omits the admin’s current jump host IP, uses a strict destination IP inside an Extended ACL, or omits `vrf-also` for a management VRF.',
          behavior: 'Active or subsequent SSH sessions fail immediately with `Connection refused by remote host` (see Part 4), because the VTY filter evaluates incoming sessions across every management interface before login prompts appear.',
          remediation: 'Always use a Standard ACL covering the full admin subnet, append `vrf-also` when authenticating via a management VRF, verify the rule before logging off your current session, and schedule a safety `reload in 10` if modifying remote sites.',
          relatedProtocol: 'VTY access-class (Part 4)',
        },
      ],
      keyTakeaways: [
        'Use `show access-lists`, `show ip interface`, and `clear access-list counters` to separate missing bindings from bad ACE logic.',
        'Always put specific host rules above broader subnet rules and verify wildcard masks against `255.255.255.255`.',
        'Verify `vrf-also`, case-sensitive ACL names, and return-path rules before closing any remote SSH session.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-acl-standard',
      title: 'Named Standard IPv4 ACL with Sequence Editing',
      mode: 'Global Config',
      syntax: 'ip access-list standard {<name> | <1-99> | <1300-1999>}',
      purpose:
        'Create a readable Standard IPv4 ACL matching source addresses only and insert or delete individual entries by sequence number.',
      exampleConfig: `R1(config)# ip access-list standard MGMT-VTY
R1(config-std-nacl)# remark Allow admin jump subnet and NMS host
R1(config-std-nacl)# 10 permit 10.10.99.0 0.0.0.255
R1(config-std-nacl)# 20 permit host 192.168.50.10
R1(config-std-nacl)# 30 deny any log
R1(config-std-nacl)# exit
R1(config)# ip access-list standard MGMT-VTY
R1(config-std-nacl)# 5 deny host 10.10.99.200 log`,
      sampleOutput: `R1# show access-lists MGMT-VTY
Standard IP access list MGMT-VTY
    5 deny   10.10.99.200 log
    10 permit 10.10.99.0, wildcard bits 0.0.0.255 (18 matches)
    20 permit 192.168.50.10
    30 deny   any log (4 matches)`,
      annotations: [
        {
          token: 'standard MGMT-VTY',
          explanation: 'Enters named Standard ACL sub-mode; names are case-sensitive and match Source IPv4 Address only.',
        },
        {
          token: '5 deny host 10.10.99.200',
          explanation: 'Inserts a single-host deny rule ahead of sequence 10 so first-match evaluation blocks 10.10.99.200 before permitting the rest of 10.10.99.0/24.',
        },
        {
          token: '30 deny any log',
          explanation: 'Explicitly records blocked attempts instead of dropping silently at the hidden implicit deny.',
        },
      ],
    },
    {
      id: 'cmd-ccna-acl-extended',
      title: 'Named Extended IPv4 ACL with Port Operators & established',
      mode: 'Global Config',
      syntax: 'ip access-list extended {<name> | <100-199> | <2000-2699>}',
      purpose:
        'Filter traffic by IP protocol, source/destination addresses, TCP/UDP port operators (`eq`, `lt`, `gt`, `range`), and TCP `established` flags.',
      exampleConfig: `R1(config)# ip access-list extended BRANCH-USERS-IN
R1(config-ext-nacl)# remark Permit DNS, HTTPS, FTP, and block Telnet from branch LAN
R1(config-ext-nacl)# 10 deny tcp 10.10.20.0 0.0.0.255 any eq 23
R1(config-ext-nacl)# 20 permit udp 10.10.20.0 0.0.0.255 host 10.10.1.53 eq 53
R1(config-ext-nacl)# 30 permit tcp 10.10.20.0 0.0.0.255 gt 1023 host 172.16.100.25 eq 443
R1(config-ext-nacl)# 40 permit tcp 10.10.20.0 0.0.0.255 host 172.16.100.30 range 20 21
R1(config-ext-nacl)# 50 deny tcp 10.10.20.0 0.0.0.255 any lt 1024
R1(config-ext-nacl)# 60 permit ip 10.10.20.0 0.0.0.255 any
R1(config-ext-nacl)# exit
R1(config)# ip access-list extended BRANCH-WAN-IN
R1(config-ext-nacl)# 10 permit tcp host 172.16.100.25 eq 443 10.10.20.0 0.0.0.255 established`,
      sampleOutput: `R1# show access-lists BRANCH-USERS-IN
Extended IP access list BRANCH-USERS-IN
    10 deny tcp 10.10.20.0 0.0.0.255 any eq telnet
    20 permit udp 10.10.20.0 0.0.0.255 host 10.10.1.53 eq domain
    30 permit tcp 10.10.20.0 0.0.0.255 gt 1023 host 172.16.100.25 eq 443
    40 permit tcp 10.10.20.0 0.0.0.255 host 172.16.100.30 range ftp-data ftp
    50 deny tcp 10.10.20.0 0.0.0.255 any lt 1024
    60 permit ip 10.10.20.0 0.0.0.255 any`,
      annotations: [
        {
          token: 'gt 1023 ... eq 443',
          explanation: 'Matches client ephemeral source ports 1024–65535 reaching destination TCP port 443 (HTTPS).',
        },
        {
          token: 'range 20 21',
          explanation: 'Matches FTP data (20) and control (21) inclusively; IOS-XE renders them as `range ftp-data ftp`.',
        },
        {
          token: 'lt 1024',
          explanation: 'Matches well-known destination TCP ports 0–1023 not explicitly permitted above.',
        },
        {
          token: 'established',
          explanation: 'Matches return TCP segments with ACK=1 or RST=1 on the opposite WAN-facing inbound ACL; valid only for protocol `tcp`.',
        },
      ],
    },
    {
      id: 'cmd-ccna-acl-access-group',
      title: 'Apply IPv4 ACL to an Interface (in / out)',
      mode: 'Interface Config',
      syntax: 'ip access-group {<name> | <number>} {in | out}',
      purpose:
        'Bind one IPv4 ACL to an interface in the inbound (pre-routing) or outbound (post-routing) direction.',
      exampleConfig: `R1(config)# interface GigabitEthernet0/0
R1(config-if)# description Branch Users LAN Gateway
R1(config-if)# ip address 10.10.20.1 255.255.255.0
R1(config-if)# ip access-group BRANCH-USERS-IN in
R1(config-if)# exit
R2(config)# interface GigabitEthernet0/1
R2(config-if)# description Finance Server VLAN Gateway
R2(config-if)# ip access-group 10 out`,
      sampleOutput: `R1# show ip interface GigabitEthernet0/0 | include line protocol|access list
GigabitEthernet0/0 is up, line protocol is up
  Outgoing access list is not set
  Inbound  access list is BRANCH-USERS-IN`,
      annotations: [
        {
          token: 'ip access-group',
          explanation: 'Attaches a Standard or Extended IPv4 ACL to a Layer 3 routed interface or SVI.',
        },
        {
          token: 'in',
          explanation: 'Filters packets entering the interface before the routing lookup (preferred placement for Extended ACLs near the source).',
        },
        {
          token: 'out',
          explanation: 'Filters packets exiting the interface after the routing lookup (preferred placement for Standard ACLs near the destination).',
        },
      ],
    },
    {
      id: 'cmd-ccna-acl-access-class',
      title: 'Restrict VTY Management Access with access-class',
      mode: 'Global Config',
      syntax: 'line vty 0 15 -> access-class {<name> | <number>} {in | out} [vrf-also]',
      purpose:
        'Limit incoming SSH or Telnet sessions on router/switch VTY lines using an IPv4 ACL independent of ingress interface.',
      exampleConfig: `R1(config)# line vty 0 15
R1(config-line)# access-class MGMT-VTY in vrf-also
R1(config-line)# transport input ssh
R1(config-line)# login local`,
      sampleOutput: `R1# show running-config | section line vty
line vty 0 15
 access-class MGMT-VTY in vrf-also
 login local
 transport input ssh`,
      annotations: [
        {
          token: 'line vty 0 15',
          explanation: 'Applies policy uniformly across all 16 virtual terminal lines so no higher line stays unrestricted.',
        },
        {
          token: 'access-class MGMT-VTY in',
          explanation: 'Evaluates inbound SSH/Telnet source IPs against the Standard ACL MGMT-VTY regardless of destination router IP.',
        },
        {
          token: 'vrf-also',
          explanation: 'Allows VTY connections arriving inside a dedicated management VRF (such as `Mgmt-intf`) to match the ACL.',
        },
      ],
    },
    {
      id: 'cmd-ccna-acl-show',
      title: 'Verify ACL Sequence Numbers, Rules & Hit Counters',
      mode: 'Privileged EXEC',
      syntax: 'show access-lists [<name> | <number>]',
      purpose:
        'Display active ACEs, sequence numbers, IOS-XE port keyword translations, normalized wildcard masks, and packet match counters.',
      exampleConfig: `R1# show access-lists BRANCH-USERS-IN
R1# clear access-list counters BRANCH-USERS-IN`,
      sampleOutput: `R1# show access-lists BRANCH-USERS-IN
Extended IP access list BRANCH-USERS-IN
    10 deny tcp 10.10.20.0 0.0.0.255 any eq telnet (23 matches)
    20 permit udp 10.10.20.0 0.0.0.255 host 10.10.1.53 eq domain (1402 matches)
    30 permit tcp 10.10.20.0 0.0.0.255 gt 1023 host 172.16.100.25 eq 443 (8941 matches)
    40 permit tcp 10.10.20.0 0.0.0.255 host 172.16.100.30 range ftp-data ftp (0 matches)
    50 deny tcp 10.10.20.0 0.0.0.255 any lt 1024 (17 matches)
    60 permit ip 10.10.20.0 0.0.0.255 any (512 matches)`,
      annotations: [
        {
          token: '10 ... 60',
          explanation: 'Sequence numbers showing exact top-down evaluation order and available gaps for mid-list edits.',
        },
        {
          token: '(23 matches)',
          explanation: 'Packet count matched by that ACE since boot or the last `clear access-list counters`.',
        },
        {
          token: 'eq domain / eq telnet',
          explanation: 'IOS-XE translates well-known port numbers (`53`, `23`) into protocol names automatically.',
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
        'Every ACL wildcard mask derives directly from CIDR prefix math (`255.255.255.255 - subnet mask`) and subnet block boundaries.',
      examScenario:
        'To permit only the `192.168.10.128/25` subnet in a Standard ACL, you must compute `0.0.0.127` accurately from the `/25` mask.',
    },
    {
      targetTopicId: 'ccna-routing-table-static',
      targetTitle: 'Routing Table Logic & Static Routing',
      relationship: 'interacts-with',
      explanation:
        'Inbound interface ACLs execute before the IPv4 routing lookup, whereas outbound interface ACLs execute after the lookup chooses the egress interface.',
      examScenario:
        'A packet dropped by an inbound ACL never triggers routing lookup or ICMP redirect logic; a packet with no route is dropped before reaching an outbound ACL.',
    },
    {
      targetTopicId: 'ccna-nat-pat',
      targetTitle: 'Network Address Translation (NAT & PAT)',
      relationship: 'interacts-with',
      explanation:
        'Dynamic NAT and PAT overload rely on Standard or Extended IPv4 ACLs to select interesting internal source subnets eligible for translation.',
      examScenario:
        'Using `ip nat inside source list 1 interface GigabitEthernet0/1 overload` translates only sources permitted by ACL `1`; packets hitting implicit deny are routed untranslated.',
    },
    {
      targetTopicId: 'ccna-security-threats-aaa-vpn',
      targetTitle: 'Security Threats, AAA & VPN Fundamentals',
      relationship: 'secures',
      explanation:
        'VTY `access-class` ACLs complement SSHv2, local/AAA authentication, and perimeter firewalls as part of layered device-management hardening.',
      examScenario:
        'Hardening a branch router combines AAA login authentication, `transport input ssh`, and a Standard ACL applied with `access-class ... in` on `line vty 0 15`.',
    },
  ],
  labGuide: {
    title: 'Configuring & Verifying Standard, Extended & VTY IPv4 ACLs',
    estimatedMinutes: 30,
    difficulty: 'Intermediate',
    topologyPresetId: 'enarsi-sec-services',
    objectives: [
      'Calculate wildcard masks accurately for `/26` and `/24` subnets and build named Extended ACLs using `eq`, `lt`/`gt`, and `range`.',
      'Apply an Extended ACL inbound near the source and a Standard ACL outbound near the destination.',
      'Insert and remove rules dynamically using sequence numbers and lock down `line vty 0 15` with `access-class`.',
    ],
    devices: [
      {
        name: 'R1',
        role: 'Branch Gateway (Extended ACL Host)',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi0/0 (10.10.20.1/24)', 'Gi0/1 (10.0.12.1/30)'],
      },
      {
        name: 'R2',
        role: 'HQ Server Gateway (Standard ACL Host)',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi0/0 (10.0.12.2/30)', 'Gi0/1 (172.16.100.1/24)'],
      },
      {
        name: 'PC-User',
        role: 'Branch Client',
        platform: 'Linux Host / VPCS',
        interfaces: ['eth0 (10.10.20.15/24, gw 10.10.20.1)'],
      },
      {
        name: 'SRV-App',
        role: 'HQ Application & DNS Server',
        platform: 'Linux Host',
        interfaces: ['eth0 (172.16.100.25/24, gw 172.16.100.1)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Build & Apply Named Extended ACL Near the Source',
        instruction:
          'On R1, create named Extended ACL `BRANCH-IN` that denies Telnet (`eq 23`) from `10.10.20.0/24` to `172.16.100.25`, permits HTTPS (`eq 443`) from `gt 1023`, permits DNS (`udp eq 53`), and permits all other IP traffic; bind it `in` on `Gi0/0`.',
        cliHint: 'ip access-list extended BRANCH-IN -> interface Gi0/0 -> ip access-group BRANCH-IN in',
        verificationCommand: 'show ip interface Gi0/0 | include access list',
        expectedResult:
          'Inbound access list displays `BRANCH-IN` on `Gi0/0`, while outgoing remains not set.',
      },
      {
        stepNumber: 2,
        title: 'Insert a Single-Host Exception Using Sequence Numbers',
        instruction:
          'Enter `ip access-list extended BRANCH-IN` and insert sequence `5 deny ip host 10.10.20.99 host 172.16.100.25` above line `10`, then verify line ordering.',
        cliHint: 'ip access-list extended BRANCH-IN -> 5 deny ip host 10.10.20.99 host 172.16.100.25',
        verificationCommand: 'show access-lists BRANCH-IN',
        expectedResult:
          'Sequence `5` appears first ahead of sequence `10`; sequence `10`–`40` keep their original numbers and hit counters.',
      },
      {
        stepNumber: 3,
        title: 'Protect Server Subnet with Standard ACL Near Destination',
        instruction:
          'On R2, create numbered Standard ACL `10` permitting only `10.10.20.0 0.0.0.63` (the `/26` block `10.10.20.0`–`10.10.20.63`) and apply it `out` on `Gi0/1`.',
        cliHint: 'access-list 10 permit 10.10.20.0 0.0.0.63 -> interface Gi0/1 -> ip access-group 10 out',
        verificationCommand: 'show access-lists 10',
        expectedResult:
          'PC-User (`10.10.20.15`) reaches `172.16.100.25` and increments match count; `10.10.20.99` is blocked by R1 line `5` and R2 implicit deny.',
      },
      {
        stepNumber: 4,
        title: 'Harden VTY Lines on R1 and R2 with access-class',
        instruction:
          'Create named Standard ACL `MGMT-VTY` permitting `10.10.99.0 0.0.0.255` and bind `access-class MGMT-VTY in` across `line vty 0 15`.',
        cliHint: 'line vty 0 15 -> access-class MGMT-VTY in',
        verificationCommand: 'show running-config | section line vty',
        expectedResult:
          'All 16 VTY lines enforce `access-class MGMT-VTY in`, blocking SSH from unauthorized subnets.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          'After blocking Telnet to `172.16.100.25` with a single `deny tcp` line, PC-User loses all ICMP, DNS, and HTTPS connectivity.',
        rootCause:
          'The ACL lacked a trailing `permit ip any any` (or explicit service permits), so all unmatched flows hit the invisible implicit `deny ip any any`.',
        fix: 'Add explicit `permit` rules for required protocols (or `permit ip 10.10.20.0 0.0.0.255 any`) beneath the `deny` entry.',
      },
      {
        symptom:
          'An engineer added `permit 10.10.20.0 255.255.255.0` to Standard ACL `10`, and PC-User `10.10.20.15` still cannot reach `SRV-App`.',
        rootCause:
          'A subnet mask was entered where IOS-XE expected a wildcard mask, matching only addresses ending in `.0`.',
        fix: 'Replace the rule with `permit 10.10.20.0 0.0.0.255` and confirm with `show access-lists 10`.',
      },
      {
        symptom:
          'A newly added `permit tcp host 10.10.20.99 host 172.16.100.25 eq 443` rule stays at `0 matches` and HTTPS still fails.',
        rootCause:
          'Sequence `5 deny ip host 10.10.20.99 host 172.16.100.25` sits above the new `permit` rule, shadowing it under first-match evaluation.',
        fix: 'Remove the lower line and insert the `permit tcp ... eq 443` rule at sequence `3` (above sequence `5`).',
      },
    ],
  },
};
