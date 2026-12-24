import type { Topic } from '@/types/curriculum';

export const ccnaFhrpRedundancyTopic: Topic = {
  id: 'ccna-fhrp-redundancy',
  certId: 'ccna-200-301',
  domainId: 'ccna-d3',
  blueprintCode: '3.3',
  title: 'First Hop Redundancy Protocols (HSRP, VRRP & GLBP)',
  subtitle: 'Virtual IP & MAC Redundancy, HSRPv1/v2 Election, Preemption, Uplink Tracking, MHSRP, VRRP & GLBP Load Balancing',
  summary:
    'Master CCNA 200-301 (v1.1) exam objective 3.5: eliminating single-point-of-failure default gateways with HSRP, VRRP, and GLBP, virtual IP and MAC addressing (`0000.0c07.acXX`, `0000.0c9f.fXXX`, `0000.5e00.01XX`), HSRPv1/v2 and VRRPv2/v3 packet headers, Active/Standby election, default timers and preemption, uplink tracking, and troubleshooting split-brain or failback faults.',
  difficulty: 'Intermediate',
  estimatedMinutes: 45,
  protocolTags: ['FHRP', 'Routing', 'Troubleshooting'],
  rfcReferences: ['RFC 2281', 'RFC 3768', 'RFC 5798', 'RFC 826'],
  officialDocs: [
    {
      title: 'RFC 2281 — Cisco Hot Standby Router Protocol (HSRP)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc2281',
      note: 'Documents the 20-byte HSRPv1 header (UDP 1985, 224.0.0.2), state machine, and virtual MAC assignment.',
    },
    {
      title: 'RFC 5798 — Virtual Router Redundancy Protocol (VRRP) Version 3 for IPv4 and IPv6',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc5798',
      note: 'Defines the VRRPv3 header (IP Protocol 112, 224.0.0.18 / FF02::12) with centisecond advertisement intervals.',
    },
    {
      title: 'First Hop Redundancy Protocols Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipapp_fhrp/configuration/xe-17/fhp-xe-17-book.html',
      note: 'Authoritative reference for HSRPv1/v2, VRRP, GLBP, and object tracking syntax on Cisco IOS-XE.',
    },
    {
      title: 'RFC 3768 — Virtual Router Redundancy Protocol (VRRP) Version 2',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc3768',
      note: 'Specifies the IPv4-only VRRPv2 advertisement format with 1-second default intervals.',
    },
    {
      title: 'CCNA (200-301) Exam Topics Blueprint v1.1',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Objective 3.5 covers describing the purpose, functions, and concepts of First Hop Redundancy Protocols.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Distribution L3 Switch Pair (Catalyst 9300/9500)',
      roleInDomain: 'Provides dual Layer 3 VLAN SVIs acting as the Active and Standby default gateways for campus access VLANs.',
      protocolExchange: 'Exchanges HSRP Hellos (UDP `1985` to `224.0.0.102`), responds to host ARP requests with the virtual MAC, and pairs with northbound OSPF peering.',
      failureImpact: 'If the Active switch loses power, the Standby switch assumes the virtual IP/MAC after the hold timer expires (`10` s default) and emits a Gratuitous ARP.',
    },
    {
      equipmentType: 'Layer 2 Access Switch (Catalyst 9200/2960-X)',
      roleInDomain: 'Forwards user traffic and multicast FHRP control packets across the shared VLAN trunk to both distribution switches.',
      protocolExchange: 'Learns the virtual MAC dynamically on the trunk leading to the Active router and updates its MAC table when the new Active router sends Gratuitous ARP.',
      failureImpact: 'Blocking the virtual MAC via static Port Security or dropping UDP `1985` traffic prevents failover updates and triggers dual-active split-brain.',
    },
    {
      equipmentType: 'WAN Edge Router Pair (Catalyst 8000 / ISR 4000)',
      roleInDomain: 'Shares a single virtual gateway facing internal firewalls or DMZ hosts while tracking independent ISP uplinks.',
      protocolExchange: 'Monitors uplink health via Enhanced Object Tracking (`track`) and decrements HSRP priority when the primary ISP interface drops.',
      failureImpact: 'Omitting uplink tracking keeps a router Active even with a dead WAN link, silently black-holing outbound traffic from the LAN.',
    },
    {
      equipmentType: 'End Hosts / DHCP Clients',
      roleInDomain: 'Use the FHRP Virtual IP as their single configured default gateway without running any routing protocol.',
      protocolExchange: 'Send ARP requests for the Virtual IP (RFC 826) and forward all off-subnet frames to the returned Virtual MAC.',
      failureImpact: 'Misconfiguring DHCP option 3 to hand out a router’s physical IP bypasses FHRP completely and breaks failover when that router dies.',
    },
  ],
  prerequisites: ['ccna-vlans-trunking', 'ccna-routing-table-static'],
  relatedTopicIds: [
    'ccna-vlans-trunking',
    'ccna-rstp-spanning-tree',
    'ccna-routing-table-static',
    'ccna-ospfv2-single-area',
    'ccna-dhcp-dns-ntp',
  ],
  sections: [
    {
      id: 'ccna-fhrp-redundancy-s1',
      heading: 'Default-Gateway Redundancy & Virtual Addresses',
      summary:
        'Explain why end hosts create a single point of failure without FHRP, decode virtual IP and virtual MAC formats, and trace Gratuitous ARP failover.',
      content: [
        'Deploying two distribution switches or WAN routers does not automatically give end hosts resilient off-subnet access. This part introduces the single-point-of-failure gateway problem, shows how HSRP, VRRP, and GLBP share virtual IP and virtual MAC addresses, and traces how switches redirect frames during failover.',
      ],
      lessons: [
        {
          id: 'ccna-fhrp-redundancy-s1-l1',
          heading: 'The Single-Point-of-Failure Problem & FHRP Concept',
          summary: 'Understand why static host default gateways need a shared virtual router provided by HSRP, VRRP, or GLBP.',
          content: [
            'Most workstations, servers, printers, and IoT endpoints do not run dynamic routing protocols like OSPF; instead, they receive one default gateway IPv4 address via DHCP or static configuration. If two routers connect to the same VLAN—for example, `10.10.10.2` and `10.10.10.3`—each host still points to only one of them. If that single gateway fails, hosts cannot reach off-subnet destinations even though the second healthy router sits on the same LAN.',
            'First Hop Redundancy Protocols (FHRPs) solve this single point of failure (SPOF) by grouping two or more physical routers (or L3 switch SVIs) into one logical virtual router sharing a single Virtual IP (VIP) and Virtual MAC address. Hosts always send off-subnet traffic to the VIP; if the primary router fails, a backup router automatically assumes ownership of the exact same VIP and Virtual MAC.',
          ],
          comparisonTable: {
            headers: ['Protocol', 'Standard / Scope', 'Forwarding Model', 'Default Roles'],
            rows: [
              ['HSRP (`v1` / `v2`)', 'Cisco proprietary (RFC 2281 informational)', 'Active/Standby per group (MHSRP shares per subnet/group)', '`Active` (forwards), `Standby` (backup), `Listen`'],
              ['VRRP (`v2` / `v3`)', 'Open standard (RFC 3768 / RFC 5798)', 'Active/Backup per VRID (multi-group shares across VLANs)', '`Master` (forwards), `Backup` (backup)'],
              ['GLBP', 'Cisco proprietary', 'True Active-Active load balancing behind one VIP (up to 4 forwarders)', '`AVG` (assigns vMACs), up to 4 `AVF` routers (forward)'],
            ],
          },
          keyTakeaways: [
            'FHRPs eliminate the default-gateway single point of failure without changing host IP settings or requiring dynamic routing on clients.',
            'All three CCNA FHRPs (HSRP, VRRP, GLBP) share a Virtual IP and map it to one or more Virtual MAC addresses.',
            'DHCP option 3 must hand out the Virtual IP—never an individual router’s physical interface IP.',
          ],
        },
        {
          id: 'ccna-fhrp-redundancy-s1-l2',
          heading: 'Virtual IP & Virtual MAC Addressing',
          summary: 'Identify the exact hexadecimal virtual MAC formats used by HSRPv1, HSRPv2, VRRP, and GLBP.',
          content: [
            'Each FHRP group shares a Virtual IP (VIP) belonging to the local subnet—typically `.1` or `.254` while physical routers take `.2` and `.3` (VRRP also allows a router to own the real IP matching the VIP; Part 4). Because Ethernet switches forward using MAC addresses, the group also shares a well-known Virtual MAC address encoding the group number in hexadecimal.',
            'Memorizing the virtual MAC prefixes is essential for CCNA exam exhibits and switch MAC-table troubleshooting. For example, HSRP group `10` converts to decimal-to-hex `0a` (`00a`), giving `0000.0c07.ac0a` in HSRPv1 and `0000.0c9f.f00a` in HSRPv2.',
          ],
          comparisonTable: {
            headers: ['Protocol', 'Virtual MAC Format', 'Group Range', 'Example (Group `10` = `0x0a`)'],
            rows: [
              ['HSRPv1', '`0000.0c07.acXX`', '`0`–`255` (`2` hex digits)', '`0000.0c07.ac0a`'],
              ['HSRPv2 (IPv4)', '`0000.0c9f.fXXX`', '`0`–`4095` (`3` hex digits)', '`0000.0c9f.f00a`'],
              ['HSRPv2 (IPv6)', '`0005.73a0.0XXX`', '`0`–`4095` (`3` hex digits)', '`0005.73a0.000a`'],
              ['VRRPv2 / v3 (IPv4)', '`0000.5e00.01XX`', '`1`–`255` (`2` hex digits)', '`0000.5e00.010a`'],
              ['VRRPv3 (IPv6)', '`0000.5e00.02XX`', '`1`–`255` (`2` hex digits)', '`0000.5e00.020a`'],
              ['GLBP', '`0007.b400.XXYY` (`XX` = group, `YY` = AVF `01`–`04`)', 'Group `0`–`1023` (8-bit prefix wrap / `00`–`ff`)', '`0007.b400.0a01` (AVF 1)'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Group Numbers Convert to Hexadecimal',
            body: 'HSRP group `16` is not `ac16`. Convert decimal `16` to hexadecimal (`0x10`), yielding `0000.0c07.ac10` in HSRPv1 or `0000.0c9f.f010` in HSRPv2.',
          },
          keyTakeaways: [
            'HSRPv1 uses `0000.0c07.acXX`; HSRPv2 uses `0000.0c9f.fXXX` to support all `4096` VLAN-aligned groups (`0`–`4095`).',
            'VRRP IPv4 uses `0000.5e00.01XX` and GLBP uses `0007.b400.XXYY` (distinct MAC per AVF).',
            'Physical router interfaces retain their burned-in MACs for direct management traffic while the Active router answers for the Virtual MAC.',
          ],
        },
        {
          id: 'ccna-fhrp-redundancy-s1-l3',
          heading: 'Layer 2 Forwarding & Gratuitous ARP on Failover',
          summary: 'Trace how ARP, Gratuitous ARP, and switch MAC tables deliver seamless gateway failover without touching client caches.',
          content: [
            'During normal operation, only the Active (or Master) router replies to host ARP requests for the Virtual IP, returning the group’s Virtual MAC. Access switches learn that Virtual MAC on the uplink port pointing toward the Active router, and hosts cache the VIP-to-Virtual-MAC mapping locally. All transit packets travel smoothly over that Active router.',
            'When the Active router fails and the Standby router takes over, it immediately sends a Gratuitous ARP (GARP) broadcast frame (RFC 826) announcing the Virtual IP mapped to the exact same Virtual MAC. Because the Virtual MAC itself never changed, host ARP caches remain valid, and access switches immediately overwrite their MAC table entry to point toward the newly Active router’s uplink port. Note that `traceroute` still displays the router’s physical interface IP because ICMP Time Exceeded packets source from the physical interface rather than the VIP.',
          ],
          sequence: [
            {
              label: '1. Steady-State ARP',
              detail: 'Host sends ARP Who-Has `10.10.10.1`. Only Active router R1 replies with Virtual MAC `0000.0c9f.f00a`; switch S1 learns `f00a` on port toward R1.',
            },
            {
              label: '2. Active Failure Detected',
              detail: 'R1 stops sending Hellos. Standby router R2 counts down the `Holdtime` (`10` s default in HSRP) with zero Hellos received from R1.',
            },
            {
              label: '3. Role Promotion & GARP',
              detail: 'R2 promotes itself to `Active`, assumes ownership of `10.10.10.1` and `0000.0c9f.f00a`, and broadcasts a Gratuitous ARP frame using source MAC `0000.0c9f.f00a`.',
            },
            {
              label: '4. Switch CAM Update',
              detail: 'Switch S1 receives the GARP on R2’s port, updates its MAC address table for `0000.0c9f.f00a` toward R2, and traffic resumes with zero host reconfiguration.',
            },
          ],
          keyTakeaways: [
            'Gratuitous ARP updates Layer 2 switch MAC tables instantly when the Standby router assumes the Active role.',
            'End hosts keep sending frames to the identical Virtual MAC without waiting for their ARP cache to expire.',
            'ICMP replies and `traceroute` hops expose the Active router’s real physical IP, not the Virtual IP.',
          ],
        },
      ],
      equipmentDiagram: {
        id: 'ccna-fhrp-gateway-topology',
        title: 'HSRP Virtual Gateway Redundancy Architecture',
        caption: 'Host PC1 points to Virtual IP 10.10.10.1 (MAC 0000.0c9f.f00a). R1 forwards traffic while R2 listens for HSRPv2 Hellos on 224.0.0.102 (UDP 1985).',
        nodes: [
          { id: 'pc1', label: 'Client PC1', role: '10.10.10.25 / GW .1', x: 75, y: 120, tone: 'amber' },
          { id: 'sw1', label: 'Access SW1', role: 'VLAN 10 / MAC Table', x: 255, y: 120, tone: 'zinc' },
          { id: 'r1', label: 'R1 (Active)', role: '10.10.10.2 / Pri 110', x: 470, y: 55, tone: 'emerald' },
          { id: 'r2', label: 'R2 (Standby)', role: '10.10.10.3 / Pri 100', x: 470, y: 185, tone: 'blue' },
        ],
        links: [
          { fromId: 'pc1', toId: 'sw1', label: 'Dst VIP .1 / vMAC', protocol: 'Ethernet II' },
          { fromId: 'sw1', toId: 'r1', label: 'Active Forwarding', protocol: 'VIP .1 / f00a' },
          { fromId: 'r1', toId: 'r2', label: 'HSRPv2 Hellos (3s)', protocol: 'UDP 1985 / 224.0.0.102', bidirectional: true },
        ],
      },
      keyTakeaways: [
        'FHRPs protect end hosts by sharing a Virtual IP and Virtual MAC across two or more physical routers.',
        'HSRPv1 (`0000.0c07.acXX`), HSRPv2 (`0000.0c9f.fXXX`), VRRP (`0000.5e00.01XX`), and GLBP (`0007.b400.XXYY`) encode group IDs in hexadecimal.',
        'Failover triggers a Gratuitous ARP from the new Active router to repoint access switch MAC tables immediately.',
      ],
    },
    {
      id: 'ccna-fhrp-redundancy-s2',
      heading: 'HSRP Packet Formats, States & Election',
      summary:
        'Examine HSRPv1 and HSRPv2 wire headers on UDP 1985, walk through the six HSRP states, and apply Active/Standby election and preemption defaults.',
      content: [
        'Cisco IOS-XE defaults to HSRPv1 whenever `standby <group> ip` is entered without specifying a version. This part inspects both wire formats (`224.0.0.2` vs `224.0.0.102`), steps through the HSRP state machine from `Initial` to `Active`, and explains why preemption is disabled by default.',
      ],
      lessons: [
        {
          id: 'ccna-fhrp-redundancy-s2-l1',
          heading: 'HSRPv1 & HSRPv2 Packet Headers',
          summary: 'Inspect the 20-byte RFC 2281 HSRPv1 header and Cisco’s 42-byte HSRPv2 Group State TLV carried inside UDP 1985.',
          content: [
            'Both HSRPv1 and HSRPv2 run over `UDP` port `1985` (IPv4, TTL `1`), while HSRPv2 also supports IPv6 over `UDP` port `2029` (`FF02::66`). However, the two versions are completely incompatible on the wire: HSRPv1 sends a flat 20-byte RFC 2281 packet to `224.0.0.2`, whereas HSRPv2 sends Type-Length-Value (TLV) records to `224.0.0.102`. Mixing version 1 and version 2 on the same VLAN causes peers to ignore each other and both elect themselves `Active` (Part 5).',
            'HSRPv2 resolves three key operational limits of HSRPv1: it expands group numbers from `0`–`255` to `0`–`4095` (matching 802.1Q VLAN IDs), moves Hellos off `224.0.0.2` (which conflicted with legacy CGMP leave messages), carries millisecond timers, and adds a 6-byte physical MAC `Identifier` field so troubleshooting tools can identify the real router sending each Hello.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-hsrpv1-packet-header',
              title: 'HSRPv1 Packet Header (20 Bytes, RFC 2281)',
              subtitle: 'Flat fixed-layout packet carried inside UDP port 1985 to multicast 224.0.0.2 (TTL 1); incompatible with HSRPv2',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 (Protocol 17, TTL 1, dst 224.0.0.2)',
                'UDP (src/dst port 1985)',
                'HSRPv1 Message (20 B)',
              ],
              totalOverheadBytes: '20 bytes (follows 8-byte UDP header)',
              fields: [
                {
                  name: 'Version',
                  bits: '8 bits',
                  offset: 'Byte 0',
                  valueExample: '0',
                  description: 'RFC 2281 HSRPv1 version byte (`0` on the wire for version 1).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Op Code',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '0 (Hello)',
                  description: 'Message action: `0` Hello (keepalive/election), `1` Coup (preempt Active role), or `2` Resign (gracefully release Active role).',
                  colorTone: 'blue',
                },
                {
                  name: 'State',
                  bits: '8 bits',
                  offset: 'Byte 2',
                  valueExample: '16 (Active)',
                  description: 'Sender state bitmask: `0` Initial, `1` Learn, `2` Listen, `4` Speak, `8` Standby, `16` Active.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Hellotime',
                  bits: '8 bits',
                  offset: 'Byte 3',
                  valueExample: '3',
                  description: 'Seconds between Hello messages (`1`–`255`; Cisco IOS-XE default `3` s). Whole seconds only in v1.',
                  colorTone: 'amber',
                },
                {
                  name: 'Holdtime',
                  bits: '8 bits',
                  offset: 'Byte 4',
                  valueExample: '10',
                  description: 'Seconds peers wait without Hellos before declaring this router down (Cisco IOS-XE default `10` s).',
                  colorTone: 'amber',
                },
                {
                  name: 'Priority',
                  bits: '8 bits',
                  offset: 'Byte 5',
                  valueExample: '100',
                  description: 'Election priority (`0`–`255`, default `100`). Higher value wins Active role.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Group',
                  bits: '8 bits',
                  offset: 'Byte 6',
                  valueExample: '10',
                  description: 'HSRP group number (`0`–`255`), mapped to the final byte of virtual MAC `0000.0c07.acXX`.',
                  colorTone: 'violet',
                },
                {
                  name: 'Reserved',
                  bits: '8 bits',
                  offset: 'Byte 7',
                  valueExample: '0',
                  description: 'Unused padding byte set to `0` by senders and ignored by receivers.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Authentication Data',
                  bits: '64 bits',
                  offset: 'Bytes 8–15',
                  valueExample: 'cisco (null-padded)',
                  description: 'Mandatory 8-byte plaintext ASCII string (default `cisco` padded with null bytes). Not cryptographic security—only guards against accidental mismatch.',
                  colorTone: 'rose',
                },
                {
                  name: 'Virtual IP Address',
                  bits: '32 bits',
                  offset: 'Bytes 16–19',
                  valueExample: '10.10.10.1',
                  description: 'Shared IPv4 default-gateway address owned by the Active router in this HSRP group.',
                  colorTone: 'blue',
                },
              ],
            },
            {
              id: 'ccna-hsrpv2-tlv-header',
              title: 'HSRPv2 Group State TLV (42 Bytes, Cisco TLV Format)',
              subtitle: 'Carried inside UDP 1985 to 224.0.0.102 (IPv4) or UDP 2029 to FF02::66 (IPv6); supports groups 0–4095 and millisecond timers',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 (Protocol 17, TTL 1, dst 224.0.0.102)',
                'UDP (src/dst port 1985)',
                'HSRPv2 Group State TLV (2 B header + 40 B body)',
              ],
              totalOverheadBytes: '42 bytes for Group State TLV (optional Text/MD5 Auth TLVs follow separately)',
              fields: [
                {
                  name: 'TLV Type',
                  bits: '8 bits',
                  offset: 'Byte 0',
                  valueExample: '1 (Group State)',
                  description: 'Identifies the TLV record (`1` = Group State TLV, `2` = Interface State, `3` = Text Auth, `4` = MD5 Auth). Never `0`, separating v2 from v1.',
                  colorTone: 'zinc',
                },
                {
                  name: 'TLV Length',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '40',
                  description: 'Length in bytes of the Group State payload following Type and Length (`40` bytes).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Version',
                  bits: '8 bits',
                  offset: 'Byte 2',
                  valueExample: '2',
                  description: 'HSRP version identifier (`2`).',
                  colorTone: 'blue',
                },
                {
                  name: 'Op Code',
                  bits: '8 bits',
                  offset: 'Byte 3',
                  valueExample: '0 (Hello)',
                  description: 'Message code: `0` Hello, `1` Coup, `2` Resign, or `3` Advertise.',
                  colorTone: 'blue',
                },
                {
                  name: 'State',
                  bits: '8 bits',
                  offset: 'Byte 4',
                  valueExample: '6 (Active)',
                  description: 'Sequential state value: `0` Disabled, `1` Init, `2` Learn, `3` Listen, `4` Speak, `5` Standby, `6` Active.',
                  colorTone: 'emerald',
                },
                {
                  name: 'IP Version',
                  bits: '8 bits',
                  offset: 'Byte 5',
                  valueExample: '4 (IPv4)',
                  description: 'Address family inside the Virtual IP field (`4` for IPv4, `6` for IPv6).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Group',
                  bits: '16 bits',
                  offset: 'Bytes 6–7',
                  valueExample: '10 (0x000a)',
                  description: 'Expanded HSRP group ID (`0`–`4095`, matching 802.1Q VLAN numbers), mapped to `0000.0c9f.fXXX`.',
                  colorTone: 'violet',
                },
                {
                  name: 'Identifier',
                  bits: '48 bits',
                  offset: 'Bytes 8–13',
                  valueExample: '00:1a:2b:3c:4d:01',
                  description: 'Sender’s physical interface MAC address, letting engineers trace which physical device originated a Hello even though the L2 source MAC is virtual.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Priority',
                  bits: '32 bits',
                  offset: 'Bytes 14–17',
                  valueExample: '110',
                  description: 'Election priority field (IOS-XE CLI configures `0`–`255`, default `100`). Highest wins Active.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Hellotime',
                  bits: '32 bits',
                  offset: 'Bytes 18–21',
                  valueExample: '3000 (ms)',
                  description: 'Hello interval encoded in milliseconds (`3000` ms = `3` s default), enabling sub-second tuning.',
                  colorTone: 'amber',
                },
                {
                  name: 'Holdtime',
                  bits: '32 bits',
                  offset: 'Bytes 22–25',
                  valueExample: '10000 (ms)',
                  description: 'Hold interval encoded in milliseconds (`10000` ms = `10` s default).',
                  colorTone: 'amber',
                },
                {
                  name: 'Virtual IP Address',
                  bits: '128 bits',
                  offset: 'Bytes 26–41',
                  valueExample: '10.10.10.1 (padded)',
                  description: '16-byte address field accommodating either an IPv4 address (4 bytes used) or a full 128-bit IPv6 link-local/global VIP.',
                  colorTone: 'blue',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Feature', 'HSRPv1 (Default)', 'HSRPv2'],
            rows: [
              ['Multicast Address (IPv4)', '`224.0.0.2` (AllRouters)', '`224.0.0.102` (IANA assigned for HSRP/GLBP)'],
              ['IPv6 Support', 'No', 'Yes (`FF02::66`, UDP `2029`)'],
              ['Group Numbers', '`0`–`255`', '`0`–`4095` (matches VLAN IDs)'],
              ['Virtual MAC (IPv4)', '`0000.0c07.acXX`', '`0000.0c9f.fXXX`'],
              ['Timer Precision', 'Whole seconds (`1`–`255` s)', 'Milliseconds (`msec` timers supported)'],
              ['Physical Sender ID', 'None (virtual MAC hides origin)', '6-byte `Identifier` field'],
            ],
          },
          keyTakeaways: [
            'HSRPv1 (`224.0.0.2`) and HSRPv2 (`224.0.0.102`) both use UDP `1985` but are not wire-compatible.',
            'HSRPv2 adds group IDs `0`–`4095`, IPv6 support, millisecond timers, and a physical MAC `Identifier`.',
            'Always configure `standby version 2` identically on every router in the VLAN before adding group numbers above `255`.',
          ],
        },
        {
          id: 'ccna-fhrp-redundancy-s2-l2',
          heading: 'HSRP State Machine: Initial to Active',
          summary: 'Trace the six HSRP states and identify which routers transmit Hello packets in steady state.',
          content: [
            'When an HSRP-configured interface transitions to `up/up`, it steps through a brief state sequence so it can discover an existing Active or Standby router before claiming the Virtual IP. Only routers in `Speak`, `Standby`, or `Active` transmit periodic Hello messages; a third router sitting in `Listen` stays quiet until the Active or Standby router goes silent.',
            'Seeing an interface stuck in `Initial` typically means the interface is down, lacks a valid IPv4 address in the VIP subnet, or has not finished booting (Part 5). In a healthy two-router pair, one settles in `Active` and the other in `Standby`.',
          ],
          sequence: [
            {
              label: '1. Initial (Init)',
              detail: 'Starting state when an interface first comes up or HSRP configuration changes; the router does not yet participate in elections.',
            },
            {
              label: '2. Learn',
              detail: 'The router has not yet received a Hello from the Active router and does not have a statically configured VIP; it waits to learn the VIP from peers.',
            },
            {
              label: '3. Listen',
              detail: 'The router knows the VIP and listens for Hellos from the current Active and Standby routers. Additional (3rd+) routers stay in `Listen` indefinitely.',
            },
            {
              label: '4. Speak',
              detail: 'The router begins sending periodic Hellos and participates in electing the Active and Standby routers.',
            },
            {
              label: '5. Standby',
              detail: 'Runner-up router that sends Hellos every `3` s and stands ready to promote to `Active` if the Active router misses its `10` s Holdtime (or sends Resign).',
            },
            {
              label: '6. Active',
              detail: 'Winning router that owns the Virtual IP, replies to ARPs with the Virtual MAC, sends Hellos every `3` s, and forwards all host traffic.',
            },
          ],
          keyTakeaways: [
            'Only `Speak`, `Standby`, and `Active` routers send periodic HSRP Hellos.',
            'A third router with a lower priority settles in `Listen` so the wire stays quiet.',
            'An interface stuck in `Init` signals a missing IP, down link, or invalid Virtual IP subnet.',
          ],
        },
        {
          id: 'ccna-fhrp-redundancy-s2-l3',
          heading: 'Active/Standby Election, Priority & Preemption',
          summary: 'Apply priority, highest-IP tie-breaking, and HSRP’s default non-preemptive behavior.',
          content: [
            'HSRP elects its Active router using two ordered rules: first, highest `priority` (`0`–`255`, Cisco IOS-XE default `100`); second, if priorities tie, the router with the highest configured IPv4 address on that interface wins. Note that unlike OSPF, HSRP never inspects Router IDs or loopback addresses during election—only the priority and primary interface IP on that VLAN.',
            'A critical exam rule separates HSRP from VRRP: preemption is disabled by default in HSRP. If R1 (`priority 110`) fails and R2 (`priority 100`) becomes `Active`, R1 stays `Standby` when it reboots even though `110` beats `100`—unless `standby <group> preempt` is configured on R1. When preemption is enabled, a higher-priority router sends a `Coup` message to reclaim `Active` immediately (or after an optional `delay minimum` / `delay reload`).',
          ],
          comparisonTable: {
            headers: ['Parameter', 'HSRP Default (IOS-XE)', 'Behavior / Override Command'],
            rows: [
              ['Version', 'HSRPv1', 'Override with `standby version 2`'],
              ['Priority', '`100` (range `0`–`255`)', 'Higher wins; tie-breaker is highest interface IPv4 (`standby <g> priority <n>`)'],
              ['Preemption', 'Disabled (OFF)', 'Must explicitly enter `standby <g> preempt` to reclaim Active role'],
              ['Hello / Hold Timers', '`3` s / `10` s', 'Override with `standby <g> timers [msec] <hello> [msec] <hold>`'],
              ['Authentication', 'Plaintext `cisco` (v1)', 'Optional matching string or MD5 key chain'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Preemption Is OFF by Default in HSRP, ON by Default in VRRP',
            body: 'Always inspect the `P` column of `show standby brief`. If `P` is blank on the higher-priority router, it will not preempt back after a reload or after uplink tracking recovers on its peer.',
          },
          keyTakeaways: [
            'HSRP breaks priority ties using the highest primary IPv4 address on the HSRP interface.',
            'Default priority is `100`, Hello is `3` s, Hold is `10` s, and preemption is disabled.',
            'Add `standby <group> preempt` whenever a router must reclaim Active after reboot or tracking recovery.',
          ],
        },
      ],
      keyTakeaways: [
        'HSRPv1 (`224.0.0.2`) and HSRPv2 (`224.0.0.102`) use incompatible wire formats on UDP `1985`.',
        'HSRP transitions `Init` → `Learn` → `Listen` → `Speak` → `Standby` / `Active`; only the last three send Hellos.',
        'Election chooses highest priority (default `100`), then highest interface IP, with preemption disabled by default.',
      ],
    },
    {
      id: 'ccna-fhrp-redundancy-s3',
      heading: 'Uplink Tracking, Timers & Load Sharing (MHSRP)',
      summary:
        'Prevent silent WAN black-holing with object tracking, evaluate sub-second timer tuning, and balance traffic across dual routers with Multiple HSRP.',
      content: [
        'Basic HSRP only protects against a failure of the Active router’s LAN interface or the router itself. This part covers uplink tracking with priority decrements, convergence timer trade-offs, and running complementary HSRP groups to keep both distribution switches busy.',
      ],
      lessons: [
        {
          id: 'ccna-fhrp-redundancy-s3-l1',
          heading: 'Interface & Object Tracking with Priority Decrement',
          summary: 'Configure Enhanced Object Tracking so a failed WAN uplink dynamically drops HSRP priority below the Standby router.',
          content: [
            'Suppose R1 is HSRP `Active` (`priority 110`) on VLAN 10 while R2 is `Standby` (`priority 100`). If R1’s northbound WAN uplink fails while its southbound LAN interface stays `up/up`, R1 continues sending HSRP Hellos normally—so R2 never takes over, and outbound traffic through R1 is silently black-holed.',
            'Enhanced Object Tracking solves this by linking an upstream interface (or IP SLA reachability probe) to the HSRP group. Configure `track 1 interface GigabitEthernet0/1 line-protocol` globally, then attach `standby 10 track 1 decrement 20` on the LAN interface. When the uplink drops, R1’s effective priority falls from `110` to `90` (default decrement is `10` if omitted). Provided R2 has `standby 10 preempt` enabled, R2 (`100` > `90`) immediately preempts and becomes `Active`.',
          ],
          sequence: [
            {
              label: '1. Define Global Track Object',
              detail: '`track 1 interface GigabitEthernet0/1 line-protocol` monitors uplink status (or `track 1 ip sla 1 reachability` to detect upstream ISP drops beyond the physical link).',
            },
            {
              label: '2. Attach Decrement to HSRP Group',
              detail: '`standby 10 track 1 decrement 20` reduces R1’s active priority (`110` − `20` = `90`) whenever object `1` transitions to `Down`.',
            },
            {
              label: '3. Ensure Decrement Crosses Below Standby',
              detail: 'The default decrement of `10` would only drop `110` to `100` (a tie). Choose a decrement large enough to drop strictly below Standby’s priority (`110 - 20 = 90 < 100`).',
            },
            {
              label: '4. Enable Preemption on Standby',
              detail: 'R2 must have `standby 10 preempt` configured to take over automatically when R1 broadcasts its lowered priority `90`.',
            },
          ],
          keyTakeaways: [
            'Default HSRP tracking decrement is `10`—verify that `Active priority - decrement < Standby priority`.',
            'Tracking only triggers automatic failover if the Standby router has `preempt` enabled.',
            'When the tracked uplink recovers, R1’s priority returns to `110` and R1 reclaims Active if R1 also has `preempt`.',
          ],
        },
        {
          id: 'ccna-fhrp-redundancy-s3-l2',
          heading: 'Hello/Hold Timers & Convergence Tuning',
          summary: 'Balance failover speed against CPU overhead and link-flap stability when tuning HSRP timers.',
          content: [
            'Under Cisco IOS-XE defaults (`3` s Hello / `10` s Hold), hosts lose gateway forwarding for up to `10` seconds when an Active router fails silently. That delay is acceptable for standard web traffic, but voice/video calls and real-time trading applications benefit from faster detection.',
            'HSRPv1 accepts whole-second timers down to `1` s / `3` s, while HSRPv2 supports millisecond timers (such as `msec 250` Hello / `msec 750` Hold). Set Holdtime to at least `3×` Hello so one dropped frame never triggers a false failover. Note that very aggressive sub-second Hellos increase CPU interrupts across dozens of VLAN SVIs—so enterprise designs often pair default timers with BFD where available.',
          ],
          keyTakeaways: [
            'Default HSRP failover takes up to `10` seconds (`Holdtime`) after an ungraceful Active failure.',
            'Keep `Holdtime` at least `3×` `Hellotime` to avoid false failovers from single transient packet drops.',
            'Sub-second `msec` timers require HSRPv2 and add control-plane CPU load when scaled across many SVIs.',
          ],
        },
        {
          id: 'ccna-fhrp-redundancy-s3-l3',
          heading: 'Multiple HSRP (MHSRP) Gateway Load Sharing',
          summary: 'Use dual HSRP groups with reversed priorities so both distribution switches forward traffic actively.',
          content: [
            'A single HSRP group leaves the Standby router’s uplink idle during normal operation. Multiple HSRP (MHSRP) fixes that by running two groups on the same interface—or more commonly, making R1 Active for odd VLANs (`VLAN 10`, Group `10`) and R2 Active for even VLANs (`VLAN 20`, Group `20`), paired with matching STP Root Bridge placement (so Layer 2 traffic flows directly to the Active Layer 3 gateway).',
            'If one group’s Active router fails, the surviving router handles both VLANs seamlessly. Once the failed router recovers, `preempt` must be enabled on each group’s preferred router so traffic returns to its balanced steady-state distribution rather than staying stranded on one switch.',
          ],
          comparisonTable: {
            headers: ['VLAN / Group', 'Virtual IP', 'R1 Priority / Role', 'R2 Priority / Role', 'STP Root Bridge'],
            rows: [
              ['VLAN 10 / Group `10`', '`10.10.10.1`', '`110` (`Active`, `preempt`)', '`100` (`Standby`, `preempt`)', 'R1 (Primary)'],
              ['VLAN 20 / Group `20`', '`10.10.20.1`', '`100` (`Standby`, `preempt`)', '`110` (`Active`, `preempt`)', 'R2 (Primary)'],
            ],
          },
          keyTakeaways: [
            'MHSRP balances traffic across two routers by alternating Active ownership across VLANs or groups.',
            'Align the Spanning Tree Root Bridge for each VLAN with that VLAN’s Active HSRP gateway to avoid L2 hairpinning.',
            'Enable `preempt` on MHSRP groups so load sharing restores automatically after a router recovers.',
          ],
        },
      ],
      keyTakeaways: [
        'Use Enhanced Object Tracking (`standby <g> track <n> decrement <val>`) with `preempt` on the Standby router to handle WAN uplink failures.',
        'Always verify `Active priority - decrement < Standby priority`; default decrement is `10`.',
        'MHSRP aligns active gateway ownership across VLANs with STP root placement for optimal dual-switch utilization.',
      ],
    },
    {
      id: 'ccna-fhrp-redundancy-s4',
      heading: 'VRRP & GLBP Alternatives',
      summary:
        'Master VRRPv2/v3 standards and packet headers on IP Protocol 112, explore GLBP’s single-VIP AVG/AVF load balancing, and compare all three FHRPs side by side.',
      content: [
        'HSRP is Cisco-proprietary and active/standby per group. This part introduces the open-standard Virtual Router Redundancy Protocol (VRRP) with its RFC 3768 / RFC 5798 wire header and Cisco’s Gateway Load Balancing Protocol (GLBP), then consolidates every CCNA-tested comparison metric into one reference table.',
      ],
      lessons: [
        {
          id: 'ccna-fhrp-redundancy-s4-l1',
          heading: 'VRRP (RFC 3768 / RFC 5798) Architecture & Packet Header',
          summary: 'Contrast VRRP open-standard operation, Master/Backup roles, default preemption, IP Protocol 112, and v2/v3 header fields.',
          content: [
            'VRRP (`IP Protocol 112`, multicast `224.0.0.18` IPv4 / `FF02::12` IPv6, `TTL 255`) is the IETF open-standard FHRP used in multi-vendor networks. VRRP names the forwarding router `Master` and standby routers `Backup`, uses virtual MAC `0000.5e00.01XX` (IPv4) or `0000.5e00.02XX` (IPv6), and defaults to priority `100` (`1`–`254` configurable). Unlike HSRP, VRRP allows the Virtual IP to equal a router’s real interface IP—automatically assigning that IP address owner priority `255`—and preemption is enabled by default.',
            'VRRPv2 (RFC 3768, IPv4 only) advertises every `1` second by default; VRRPv3 (RFC 5798) adds native IPv6 and encodes `Max Adver Int` in centiseconds (default `100` = `1` s). A Backup declares the Master dead after the Master Down Interval (`3 × Advertisement_Interval + Skew_Time`, where `Skew_Time = (256 - priority) / 256` s, roughly `3.6` s for default priority `100`). Note that `TTL` must equal `255` on receipt so routed packets are rejected.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-vrrp-packet-header',
              title: 'VRRPv2 / VRRPv3 Advertisement Header (RFC 3768 / RFC 5798)',
              subtitle: 'Carried directly inside IP Protocol 112 (TTL 255, dst 224.0.0.18 IPv4 or FF02::12 IPv6); Bytes 4–5 differ between v2 and v3',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800 or 0x86DD)',
                'IPv4/IPv6 (Protocol / Next Header 112, TTL/Hop Limit 255)',
                'VRRP Advertisement Header (8 B fixed + IPvX list)',
              ],
              totalOverheadBytes: '8 bytes fixed + 4 B per IPv4 VIP (+ 8 B Auth Data in v2 only), or + 16 B per IPv6 VIP in v3',
              fields: [
                {
                  name: 'Version',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 0–3',
                  valueExample: '2 or 3',
                  description: 'VRRP protocol version: `2` (RFC 3768, IPv4 only) or `3` (RFC 5798, IPv4 and IPv6).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Type',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 4–7',
                  valueExample: '1 (ADVERTISEMENT)',
                  description: 'Only type `1` (`ADVERTISEMENT`) is defined; receivers discard packets with any other value.',
                  colorTone: 'blue',
                },
                {
                  name: 'Virtual Rtr ID (VRID)',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '10',
                  description: 'Virtual router group identifier (`1`–`255`), mapped to the last byte of virtual MAC `0000.5e00.01XX` (IPv4) or `0000.5e00.02XX` (IPv6).',
                  colorTone: 'violet',
                },
                {
                  name: 'Priority',
                  bits: '8 bits',
                  offset: 'Byte 2',
                  valueExample: '100',
                  description: 'Election priority (`1`–`254` configurable, default `100`). `255` is reserved for the IP address owner; `0` signals graceful Master shutdown.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Count IPvX Addr',
                  bits: '8 bits',
                  offset: 'Byte 3',
                  valueExample: '1',
                  description: 'Number of virtual IPv4 (`4` B each) or IPv6 (`16` B each) addresses appended after the Checksum.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Auth Type (v2) / Rsvd (v3)',
                  bits: '8 bits (v2) / 4 bits (v3)',
                  offset: 'Byte 4',
                  valueExample: '0',
                  description: 'In VRRPv2, holds `Auth Type` (`0` = none). In VRRPv3, the upper `4` bits are reserved (`0`) because authentication was removed from the header.',
                  colorTone: 'rose',
                },
                {
                  name: 'Adver Int (v2) / Max Adver Int (v3)',
                  bits: '8 bits (v2) / 12 bits (v3)',
                  offset: 'Byte 5 (v2) / Bytes 4–5 (v3)',
                  valueExample: '1 s (v2) / 100 cs (v3)',
                  description: 'Advertisement interval: whole seconds in VRRPv2 (default `1` s) or centiseconds in VRRPv3 (default `100` cs = `1` s). Must match in v2; learned in v3.',
                  colorTone: 'amber',
                },
                {
                  name: 'Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 6–7',
                  valueExample: '0xA419',
                  description: 'One’s-complement checksum detecting corruption (covers the VRRP packet in v2; includes the IP pseudo-header in v3).',
                  colorTone: 'zinc',
                },
                {
                  name: 'IPvX Address(es)',
                  bits: '32 bits (IPv4) / 128 bits (IPv6) each',
                  offset: 'Bytes 8+',
                  valueExample: '10.10.10.1',
                  description: 'List of virtual gateway address(es) backed by this VRID. VRRPv2 appends an 8-byte trailing Authentication Data block (omitted in v3).',
                  colorTone: 'emerald',
                },
              ],
            },
          ],
          keyTakeaways: [
            'VRRP runs directly over IP Protocol `112` (`TTL 255`) using multicast `224.0.0.18` (IPv4) or `FF02::12` (IPv6).',
            'Default VRRP priority is `100`, IP owner is `255`, advertisement interval is `1` s, and preemption is ON by default.',
            'VRRPv3 adds IPv6 and switches timers from whole seconds to centiseconds (`100` cs = `1` s).',
          ],
        },
        {
          id: 'ccna-fhrp-redundancy-s4-l2',
          heading: 'GLBP Active Virtual Gateway & Active Virtual Forwarders',
          summary: 'Understand how Cisco GLBP achieves true active-active load balancing using one Virtual IP and multiple Virtual MACs.',
          content: [
            'While HSRP and VRRP require multiple groups (like MHSRP) and split host default gateways to utilize two routers simultaneously, Cisco’s proprietary Gateway Load Balancing Protocol (GLBP, `UDP 3222`, multicast `224.0.0.102`) delivers active-active load balancing behind one single Virtual IP. Every host on the VLAN uses the exact same default gateway IP.',
            'GLBP separates control-plane ARP assignment from data-plane packet forwarding using two roles. One elected Active Virtual Gateway (AVG) answers every ARP request for the single Virtual IP, handing out distinct Virtual MAC addresses (`0007.b400.XXYY`) belonging to up to four Active Virtual Forwarders (AVFs) in the group. Each AVF forwards traffic arriving for its assigned Virtual MAC—and backs up a peer’s Virtual MAC automatically if another AVF fails.',
          ],
          comparisonTable: {
            headers: ['GLBP Load-Balancing Method', 'How the AVG Assigns AVF Virtual MACs', 'Best Use Case'],
            rows: [
              ['`round-robin` (Default)', 'Cycles sequentially through AVFs for each incoming host ARP request.', 'Evenly distributing general campus clients.'],
              ['`weighted`', 'Distributes ARP replies proportionally to each router’s configured `weight` value (often tied to uplink bandwidth/tracking).', 'Asymmetric WAN uplinks (e.g., 1 Gbps + 200 Mbps).'],
              ['`host-dependent`', 'Hashes each host’s real MAC so the same client consistently receives the same AVF Virtual MAC.', 'Stateful flows sensitive to gateway MAC changes (such as NAT/firewalls).'],
            ],
          },
          keyTakeaways: [
            'GLBP elects 1 `AVG` (answers ARPs, assigns vMACs) and up to 4 `AVF`s (forward frames simultaneously).',
            'Hosts share one Virtual IP while distributing flows across distinct AVF Virtual MACs (`0007.b400.XXYY`).',
            'Default GLBP load-balancing mode is `round-robin`; `weighted` and `host-dependent` are selectable alternatives.',
          ],
        },
        {
          id: 'ccna-fhrp-redundancy-s4-l3',
          heading: 'Choosing Between HSRPv1, HSRPv2, VRRP & GLBP',
          summary: 'Consolidate every CCNA-tested attribute of HSRP, VRRP, and GLBP into a single comparison reference.',
          content: [
            'When choosing an FHRP for a campus or branch design, match the requirement to the protocol’s native behavior: choose VRRP for multi-vendor interoperability, HSRPv2 for Cisco-only Active/Standby with VLAN-matched group IDs and IPv6 support, or GLBP when you need simultaneous active-active forwarding behind a single Virtual IP on Cisco routers.',
            'Review the matrix below carefully—CCNA questions frequently test subtle default differences such as multicast addresses, transport protocols, default timers, and whether preemption starts enabled or disabled.',
          ],
          comparisonTable: {
            headers: ['Attribute', 'HSRPv1', 'HSRPv2', 'VRRPv2 / v3', 'GLBP'],
            rows: [
              ['Standard', 'Cisco proprietary', 'Cisco proprietary', 'Open standard (IETF)', 'Cisco proprietary'],
              ['Transport / Port', '`UDP 1985`', '`UDP 1985` (IPv6 `2029`)', '`IP Proto 112`', '`UDP 3222`'],
              ['Multicast (IPv4)', '`224.0.0.2`', '`224.0.0.102`', '`224.0.0.18`', '`224.0.0.102`'],
              ['Virtual MAC (IPv4)', '`0000.0c07.acXX`', '`0000.0c9f.fXXX`', '`0000.5e00.01XX`', '`0007.b400.XXYY`'],
              ['Roles', '`Active` / `Standby`', '`Active` / `Standby`', '`Master` / `Backup`', '1 `AVG`, up to 4 `AVF`s'],
              ['Default Timers', '`3` s / `10` s', '`3` s / `10` s (`msec` ok)', '`1` s / ~`3.6` s', '`3` s / `10` s'],
              ['Preemption Default', 'Disabled (OFF)', 'Disabled (OFF)', 'Enabled (ON)', 'OFF (AVG) / ON (AVF, delay `30` s)'],
              ['Single-VIP Load Balancing', 'No (use MHSRP)', 'No (use MHSRP)', 'No (multi-VRID)', 'Yes (native via AVG/AVFs)'],
            ],
          },
          keyTakeaways: [
            'Use VRRP for multi-vendor interoperability; use HSRPv2 instead of HSRPv1 on Cisco Active/Standby segments.',
            'Remember the transport split: HSRP (`UDP 1985`), GLBP (`UDP 3222`), VRRP (`IP Proto 112`).',
            'Only VRRP enables preemption by default.',
          ],
        },
      ],
      keyTakeaways: [
        'VRRP uses IP Protocol `112` (`224.0.0.18`, `TTL 255`), elects a `Master` and `Backup`, and enables preemption by default.',
        'GLBP (`UDP 3222`, `224.0.0.102`) delivers active-active forwarding behind one VIP via 1 AVG and up to 4 AVFs.',
        'Memorize the multicast, Virtual MAC, timer, and preemption differences between HSRPv1, HSRPv2, VRRP, and GLBP.',
      ],
    },
    {
      id: 'ccna-fhrp-redundancy-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Verify HSRP roles and preemption with show standby, isolate split-brain and election faults, and remediate the five most common FHRP failures.',
      content: [
        'Most FHRP outages surface only when an upgrade, power loss, or WAN cut tests failover. This part walks through verifying live state using Cisco IOS-XE `show` commands, diagnoses dual-active split-brain conditions, and ties five common failure modes directly back to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-fhrp-redundancy-s5-l1',
          heading: 'Verifying FHRP Roles & State with IOS-XE Show Commands',
          summary: 'Decode every column in show standby brief and inspect tracking, timers, and virtual MACs in show standby.',
          content: [
            'Begin verification with `show standby brief` (or `show vrrp brief` / `show glbp brief` for VRRP and GLBP). Confirm the interface, group number (`Grp`), active priority (`Pri`), preemption flag (`P` means enabled; blank means disabled), local state (`Active` or `Standby`), peer IPs, and shared Virtual IP (`Virtual IP`). Both peers should list each other cleanly rather than `unknown` or `local`.',
            'Follow up with `show standby` whenever failover behavior looks wrong. Detailed output reveals the exact HSRP version (`Version 2`), the active Virtual MAC (`0000.0c9f.f00a`), whether `Preemption enabled` is set, active `Hellotime`/`Holdtime`, and the live status (`State Up`/`Down`) plus priority decrement of every tracked object.',
          ],
          sequence: [
            {
              label: '1. Audit Summary Table',
              detail: 'Run `show standby brief` on both routers; verify matching group numbers, expected `Active`/`Standby` peers, identical Virtual IPs, and the `P` preemption marker.',
            },
            {
              label: '2. Confirm Version, Virtual MAC & Timers',
              detail: 'Run `show standby` to verify `Version 1` vs `Version 2`, the expected hex Virtual MAC, and configured `Hello`/`Hold` timers.',
            },
            {
              label: '3. Validate Tracked Objects',
              detail: 'Inspect `Track object <n> state Up decrement <val>` inside `show standby` and cross-check with `show track` to confirm decrements lower priority below the Standby peer.',
            },
            {
              label: '4. Cross-Check VRRP / GLBP Equivalents',
              detail: 'Use `show vrrp brief` (confirm `Master`/`Backup` and `Pre`) or `show glbp brief` (confirm `Active` AVG and `Fwd` AVF assignments).',
            },
          ],
          keyTakeaways: [
            'Seeing `P` in `show standby brief` confirms preemption is enabled on that group.',
            '`Standby unknown` on both routers indicates they are not receiving each other’s Hellos (split-brain).',
            'Always validate `show track` alongside `show standby` to verify uplink monitoring is operational.',
          ],
        },
        {
          id: 'ccna-fhrp-redundancy-s5-l2',
          heading: 'Diagnosing Split-Brain (Dual Active) & Election Failures',
          summary: 'Step through a structured checklist when both routers report Active simultaneously or refuse to fail back.',
          content: [
            'A split-brain (dual-active) condition occurs when two routers in the same VLAN both report `Active` (`Standby unknown`) and answer ARP requests for the same Virtual IP. Because both claim the Virtual MAC, access switch MAC tables thrash between the two uplinks, causing intermittent packet loss and broken sessions.',
            'Split-brain always stems from peers failing to accept each other’s HSRP Hellos. Walk through the checklist sequentially: verify Layer 2 VLAN/trunk continuity, matching HSRP version (`v1` vs `v2`), matching group number, matching authentication strings, and confirming no ACL or firewall drops `UDP 1985` to `224.0.0.2` or `224.0.0.102`.',
          ],
          comparisonTable: {
            headers: ['Symptom', 'Likely Root Cause', 'Diagnostic Command / Remediation'],
            rows: [
              ['Both routers say `Active` / `Standby unknown`', 'HSRPv1 vs v2 mismatch, broken L2 VLAN link, or ACL blocking UDP `1985` / multicast.', '`show standby` (check version) + verify trunk VLAN allowed list and ACLs.'],
              ['Active router stuck with dead WAN link', 'Missing `track` object, insufficient `decrement`, or missing `preempt` on Standby.', '`show track` + `show standby brief` (check `Pri` and `P` column).'],
              ['State stuck in `Init`', 'Interface down/down, missing IPv4 address, or VIP outside the interface subnet.', '`show ip interface brief` — align VIP within the connected subnet.'],
              ['Higher-priority router stays `Standby` after reboot', 'HSRP preemption disabled by default.', 'Add `standby <group> preempt` on the preferred router.'],
            ],
          },
          keyTakeaways: [
            'Dual-Active (`Active` / `Standby unknown` on both peers) causes CAM-table flapping and intermittent host outages.',
            'Verify L2 VLAN continuity, matching HSRP version, group ID, auth string, and UDP `1985` ACL permits.',
            'Fix `Init` states by verifying the interface is `up/up` and the VIP falls inside the connected subnet.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Missing Preemption Prevents Failback & Breaks Tracking',
          triggerCondition: 'R1 (`priority 110`) tracks its uplink with `decrement 20`, or reloads after maintenance, while `standby 10 preempt` is omitted on R2 (or R1).',
          behavior: 'Because HSRP disables preemption by default (see Part 2), R2 stays `Standby` even when R1’s priority drops to `90`, silently black-holing outbound traffic—or R1 stays `Standby` forever after recovering.',
          remediation: 'Enable `standby <group> preempt` on both R1 and R2 (consider adding `delay reload 60` on R1 so routing converges before reclaiming Active).',
          relatedProtocol: 'HSRP Preemption (Parts 2 & 3)',
        },
        {
          title: 'HSRPv1 vs. HSRPv2 Version Mismatch Causes Dual-Active Split-Brain',
          triggerCondition: 'R1 runs default `standby version 1` (`224.0.0.2`) while R2 sets `standby version 2` (`224.0.0.102`) on the same VLAN.',
          behavior: 'Because HSRPv1 and HSRPv2 use incompatible packet formats and multicast groups (see Part 2), neither router decodes the other’s Hellos. Both transition to `Active` with `Standby unknown`, flapping the access switch MAC table.',
          remediation: 'Configure `standby version 2` identically on every router sharing the VLAN and verify `Active`/`Standby` peering via `show standby brief`.',
          relatedProtocol: 'HSRPv1/v2 Wire Format (Part 2)',
        },
        {
          title: 'Insufficient Tracking Decrement Leaves Dead Uplink Active',
          triggerCondition: 'R1 runs `priority 120` and R2 runs `priority 100`, with `standby 10 track 1` relying on the default decrement of `10`.',
          behavior: 'When tracked uplink `1` goes down, R1 drops from `120` to `110`, which is still higher than R2’s `100` (see Part 3). R1 stays `Active` and continues forwarding host packets into a dead uplink.',
          remediation: 'Specify an explicit decrement that pushes R1 strictly below R2 (for example, `standby 10 track 1 decrement 30`, lowering `120` to `90 < 100`).',
          relatedProtocol: 'HSRP Tracking (Part 3)',
        },
        {
          title: 'Virtual IP Outside Subnet or Duplicate Real IP Causes Init / ARP Conflict',
          triggerCondition: 'The configured HSRP Virtual IP does not match the interface’s subnet, or accidentally equals R2’s physical interface IP.',
          behavior: 'An out-of-subnet VIP prevents HSRP from leaving `Init` (see Part 2). In HSRP, duplicating a physical interface IP triggers `%HSRP-4-DIFFVIP1` / ARP conflicts (unlike VRRP, which allows an IP address owner at priority `255`).',
          remediation: 'Assign a dedicated unused VIP inside the connected subnet (commonly `.1` or `.254`) and give physical routers separate real IPs (`.2` and `.3`).',
          relatedProtocol: 'Virtual IP & ARP (Parts 1 & 2)',
        },
        {
          title: 'Preemption Flapping After Router Reload Before IGP Converges',
          triggerCondition: 'R1 recovers from a reboot with `standby 10 preempt` enabled and zero preemption delay.',
          behavior: 'R1’s LAN SVI comes up before OSPF finishes forming `FULL` adjacencies northbound (see Parts 2 & 3). R1 immediately sends a `Coup` and pulls all host traffic toward itself before having routes in its RIB, causing a brief outage.',
          remediation: 'Configure `standby 10 preempt delay reload 60` (or `delay minimum`) so R1 waits for its northbound IGP to populate routes before preempting.',
          relatedProtocol: 'HSRP Preemption Delay (Part 3)',
        },
      ],
      keyTakeaways: [
        'Use `show standby brief`, `show standby`, and `show track` together to catch missing preemption, version mismatch, and weak decrements.',
        'Treat dual-Active (`Standby unknown`) as a Layer 2, version, group, auth, or UDP `1985` blocking fault.',
        'Pair `preempt` with `delay reload` in production so recovering gateways finish OSPF convergence before pulling user traffic.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-hsrp-version-2',
      title: 'Enable HSRPv2 on a Layer 3 Interface or SVI',
      mode: 'Interface Config',
      syntax: 'standby version {1 | 2}',
      purpose:
        'Switch the interface from default HSRPv1 (`224.0.0.2`, groups `0`–`255`) to HSRPv2 (`224.0.0.102`, groups `0`–`4095`, millisecond timers, IPv6 support).',
      exampleConfig: `interface Vlan10
 description Campus User VLAN 10
 ip address 10.10.10.2 255.255.255.0
 standby version 2`,
      sampleOutput: `R1# show standby Vlan10 | include version|Virtual MAC
Vlan10 - Group 10 (version 2)
  Virtual MAC address is 0000.0c9f.f00a`,
      annotations: [
        { token: 'standby version 2', explanation: 'Enables HSRPv2 TLV format and multicast `224.0.0.102`; must match on all peers sharing the VLAN.' },
        { token: '0000.0c9f.f00a', explanation: 'HSRPv2 Virtual MAC encoding Group `10` (`0x00a`).' },
      ],
    },
    {
      id: 'cmd-ccna-hsrp-ip-pri-preempt',
      title: 'Configure HSRP Group IP, Priority & Preemption',
      mode: 'Interface Config',
      syntax: 'standby <group> ip <vip> / standby <group> priority <0-255> / standby <group> preempt [delay reload <s>]',
      purpose:
        'Activate an HSRP group sharing a Virtual IP, set deterministic Active election priority above the default `100`, and allow reclaiming Active after recovery.',
      exampleConfig: `interface Vlan10
 standby version 2
 standby 10 ip 10.10.10.1
 standby 10 priority 110
 standby 10 preempt delay reload 60`,
      sampleOutput: `R1# show standby Vlan10 | include Local state|Virtual IP|Preemption
  State is Active
  Virtual IP address is 10.10.10.1
  Preemption enabled, delay reload 60 secs
  Priority 110 (configured 110)`,
      annotations: [
        { token: 'standby 10 ip 10.10.10.1', explanation: 'Creates Group `10` and sets the shared default gateway Virtual IP.' },
        { token: 'standby 10 priority 110', explanation: 'Raises priority above default `100` so R1 wins the Active role.' },
        { token: 'preempt delay reload 60', explanation: 'Enables preemption (OFF by default) and waits `60` s after reload so OSPF converges before pulling traffic.' },
      ],
    },
    {
      id: 'cmd-ccna-hsrp-track',
      title: 'Configure Enhanced Object Tracking for Uplink Failover',
      mode: 'Interface Config',
      syntax: 'track <num> interface <intf> line-protocol | standby <group> track <num> decrement <val>',
      purpose:
        'Monitor an upstream interface and dynamically lower HSRP priority below the Standby peer when the uplink goes down.',
      exampleConfig: `track 1 interface GigabitEthernet0/1 line-protocol
!
interface Vlan10
 standby 10 track 1 decrement 20`,
      sampleOutput: `R1# show standby Vlan10 | include Priority|Track
  Priority 110 (configured 110)
    Track object 1 state Up decrement 20
R1# show track 1
Track 1
  Interface GigabitEthernet0/1 line-protocol
  Line protocol is Up`,
      annotations: [
        { token: 'track 1 interface GigabitEthernet0/1 line-protocol', explanation: 'Global object monitoring whether uplink `Gi0/1` remains `up/up`.' },
        { token: 'decrement 20', explanation: 'Drops priority from `110` to `90` (strictly below Standby `100`) if object `1` goes `Down`.' },
      ],
    },
    {
      id: 'cmd-ccna-hsrp-show-brief',
      title: 'Verify HSRP Summary Status',
      mode: 'Privileged EXEC',
      syntax: 'show standby brief',
      purpose:
        'Display a compact table of every HSRP interface/group showing priority, preemption (`P`), local state, Active/Standby peers, and Virtual IP.',
      exampleConfig: `R1# show standby brief`,
      sampleOutput: `                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl10        10   110 P Active  local           10.10.10.3      10.10.10.1
Vl20        20   100 P Standby 10.10.20.3      local           10.10.20.1`,
      annotations: [
        { token: 'P', explanation: 'Confirms `preempt` is enabled on the group; blank means preemption is disabled.' },
        { token: 'Active / Standby', explanation: 'Shows `local` when this router owns that role and the peer’s physical IP otherwise.' },
        { token: 'Vl10 / Vl20', explanation: 'Illustrates MHSRP load sharing: R1 is Active for VLAN 10 and Standby for VLAN 20.' },
      ],
    },
    {
      id: 'cmd-ccna-hsrp-show-detail',
      title: 'Inspect Detailed HSRP Group Parameters',
      mode: 'Privileged EXEC',
      syntax: 'show standby [<interface> [<group>]]',
      purpose:
        'Verify HSRP version, Virtual MAC address, Hello/Hold timers, preemption delays, tracked objects, and state-change counters.',
      exampleConfig: `R1# show standby Vlan10`,
      sampleOutput: `Vlan10 - Group 10 (version 2)
  State is Active
    2 state changes, last state change 00:42:18
  Virtual IP address is 10.10.10.1
  Active virtual MAC address is 0000.0c9f.f00a
    Local virtual MAC address is 0000.0c9f.f00a (v2 default)
  Hello time 3 sec, hold time 10 sec
    Next hello sent in 1.482 secs
  Preemption enabled, delay reload 60 secs
  Active router is local
  Standby router is 10.10.10.3, priority 100 (expires in 8.114 sec)
  Priority 110 (configured 110)
    Track object 1 state Up decrement 20`,
      annotations: [
        { token: 'version 2', explanation: 'Confirms HSRPv2 is running (`224.0.0.102`).' },
        { token: '0000.0c9f.f00a', explanation: 'Displays the exact active Virtual MAC announced via ARP/GARP.' },
        { token: 'expires in 8.114 sec', explanation: 'Holdtime countdown tracking the last Hello received from Standby peer `10.10.10.3`.' },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-vlans-trunking',
      targetTitle: 'VLANs & 802.1Q Trunking',
      relationship: 'depends-on',
      explanation: 'HSRP/VRRP peers must share Layer 2 reachability inside the same VLAN trunk so multicast Hellos (`224.0.0.2`/`224.0.0.102`/`224.0.0.18`) reach every member router.',
      examScenario: 'Pruning VLAN 10 from the inter-switch trunk between distribution switches cuts off HSRP Hellos and forces a dual-active split-brain.',
    },
    {
      targetTopicId: 'ccna-rstp-spanning-tree',
      targetTitle: 'Rapid Spanning Tree Protocol (RSTP)',
      relationship: 'interacts-with',
      explanation: 'In MHSRP designs, aligning each VLAN’s STP Root Bridge with its Active HSRP gateway prevents hosts from traversing an extra inter-switch link to reach their default gateway.',
      examScenario: 'R1 is Active HSRP for VLAN 10 while R2 is the STP Root Bridge for VLAN 10; access switch traffic detours through R2 first before crossing to R1.',
    },
    {
      targetTopicId: 'ccna-routing-table-static',
      targetTitle: 'IP Routing Table & Static Routing',
      relationship: 'interacts-with',
      explanation: 'FHRP delivers resilient first-hop reachability from hosts to the gateway, while the Active router still depends on its RIB (static or dynamic routes) to reach off-subnet destinations.',
      examScenario: 'An Active HSRP router with a missing return route forwards outbound packets cleanly while replies drop asynchronously.',
    },
    {
      targetTopicId: 'ccna-ospfv2-single-area',
      targetTitle: 'Single-Area OSPFv2 Implementation & Troubleshooting',
      relationship: 'interacts-with',
      explanation: 'Distribution switches run HSRP southbound toward clients and OSPF northbound toward the core; preemption reload delay lets OSPF reach `FULL` before pulling host traffic.',
      examScenario: 'Setting `standby 10 preempt delay reload 60` gives OSPF enough time to populate the RIB after a switch reboot before R1 sends an HSRP `Coup`.',
    },
  ],
  labGuide: {
    title: 'Configuring HSRPv2 Active/Standby, Preemption & Uplink Tracking',
    estimatedMinutes: 30,
    difficulty: 'Intermediate',
    topologyPresetId: 'ccna-fhrp-hsrp-lab',
    objectives: [
      'Configure HSRPv2 Group `10` with Virtual IP `10.10.10.1` across two redundant gateways (R1 and R2).',
      'Verify non-preemptive default behavior, then enable `preempt` with priority `110` on R1.',
      'Attach Enhanced Object Tracking to R1’s WAN uplink and validate automatic failover when the uplink is shut down.',
    ],
    devices: [
      {
        name: 'R1',
        role: 'Primary Gateway (Active)',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.10.10.2/24 LAN)', 'Gi2 (10.0.13.1/30 WAN)'],
      },
      {
        name: 'R2',
        role: 'Backup Gateway (Standby)',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi1 (10.10.10.3/24 LAN)', 'Gi2 (10.0.23.1/30 WAN)'],
      },
      {
        name: 'PC1',
        role: 'LAN Client',
        platform: 'Virtual PC / Host',
        interfaces: ['eth0 (10.10.10.25/24, GW 10.10.10.1)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable HSRPv2 & Verify Active/Standby Roles',
        instruction: 'On R1 and R2 `Gi1`, configure `standby version 2`, `standby 10 ip 10.10.10.1`, and set R1 `priority 110` (leave R2 at default `100`).',
        cliHint: 'standby version 2 / standby 10 ip 10.10.10.1 / standby 10 priority 110',
        verificationCommand: 'show standby brief',
        expectedResult: 'R1 displays `Active` (`Pri 110`, blank `P`) and R2 displays `Standby` (`Pri 100`, blank `P`).',
      },
      {
        stepNumber: 2,
        title: 'Observe Missing Preemption on Failback',
        instruction: 'Shut down R1 `Gi1` until R2 becomes `Active`, then bring R1 `Gi1` back up without `preempt` configured.',
        cliHint: 'interface Gi1 -> shutdown / no shutdown',
        verificationCommand: 'show standby brief',
        expectedResult: 'R2 remains `Active` even though R1 advertises priority `110`, proving preemption is off by default.',
      },
      {
        stepNumber: 3,
        title: 'Enable Preemption & Check Virtual MAC',
        instruction: 'Enable `standby 10 preempt` on both R1 and R2 and confirm R1 immediately reclaims `Active` using HSRPv2 Virtual MAC `0000.0c9f.f00a`.',
        cliHint: 'standby 10 preempt',
        verificationCommand: 'show standby GigabitEthernet1',
        expectedResult: 'R1 returns to `Active` with `Preemption enabled` and Virtual MAC `0000.0c9f.f00a`.',
      },
      {
        stepNumber: 4,
        title: 'Test Uplink Tracking Failover',
        instruction: 'Create `track 1 interface Gi2 line-protocol` globally on R1, add `standby 10 track 1 decrement 20`, and shut down R1 `Gi2` while pinging a WAN IP from PC1.',
        cliHint: 'track 1 interface Gi2 line-protocol / standby 10 track 1 decrement 20',
        verificationCommand: 'show standby brief',
        expectedResult: 'R1 drops from `Pri 110` to `90` and R2 (`Pri 100`, `P` set) automatically preempts to `Active`.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom: 'Both R1 and R2 report `Active` with `Standby unknown`, and PC1 suffers intermittent packet loss.',
        rootCause: 'R1 omitted `standby version 2` and sends HSRPv1 packets to `224.0.0.2`, while R2 sends HSRPv2 packets to `224.0.0.102`.',
        fix: 'Add `standby version 2` to R1 `Gi1` and verify `show standby brief` lists each router as the other’s peer.',
      },
      {
        symptom: 'Shutting down R1’s WAN uplink `Gi2` leaves R1 `Active` at priority `100` alongside Standby R2 at priority `100`.',
        rootCause: 'The `standby 10 track 1` command omitted `decrement`, so it applied the default decrement of `10` (`110 - 10 = 100`).',
        fix: 'Update the command to `standby 10 track 1 decrement 20` so R1 drops to `90` below R2’s `100`.',
      },
      {
        symptom: 'PC1 cannot ping `10.10.10.1`, and R2 reports HSRP group `10` stuck in `Init`.',
        rootCause: 'R2 `Gi1` is configured with `10.10.20.3/24`, placing the Virtual IP `10.10.10.1` outside the connected subnet.',
        fix: 'Correct R2 `Gi1` IP address to `10.10.10.3/24` and confirm HSRP transitions out of `Init` into `Standby`.',
      },
    ],
  },
};
