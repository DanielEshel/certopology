import type { Topic } from '@/types/curriculum';

export const ccnaVlansTrunkingTopic: Topic = {
  id: 'ccna-vlans-trunking',
  certId: 'ccna-200-301',
  domainId: 'ccna-d2',
  blueprintCode: '2.1',
  title: 'VLANs, 802.1Q Trunking, DTP/VTP & Inter-VLAN Routing',
  subtitle: 'Normal & Extended VLANs, Voice Access Ports, IEEE 802.1Q Tagging, Native VLAN, DTP/VTP, ROAS & L3 SVIs',
  summary:
    'Master Cisco CCNA 200-301 (v1.1 objectives 2.1 and 2.2) LAN segmentation and switching: normal-range (1–1005) and extended-range (1006–4094) VLANs, data and voice access ports, IEEE 802.1Q frame tagging and native VLAN rules, allowed VLAN pruning, DTP negotiation modes, VTP v1/v2/v3 revision-number behavior, and inter-VLAN routing via Router-on-a-Stick (ROAS) and Layer 3 SVIs.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 60,
  protocolTags: ['VLANs', 'Switching', 'Routing', 'Troubleshooting'],
  rfcReferences: ['IEEE 802.1Q-2018', 'IEEE 802.1p', 'RFC 826', 'RFC 1812'],
  officialDocs: [
    {
      title: 'VLAN Configuration Guide, Cisco IOS XE 17 (Catalyst 9200/9300)',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/vlan/b_179_vlan_9300_cg.html',
      note: 'Covers normal/extended VLAN databases, voice VLANs, 802.1Q trunks, native VLAN tagging, DTP, and VTP v1/v2/v3.',
    },
    {
      title: 'Configuring Inter-VLAN Routing (ROAS and SVIs)',
      source: 'Cisco TechNote',
      url: 'https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/41860-howto-L3-intervlanrouting.html',
      note: 'Step-by-step comparison and verification of Router-on-a-Stick subinterfaces and Catalyst multilayer switch SVIs.',
    },
    {
      title: 'Campus LAN and Wireless LAN Solution Design Guide',
      source: 'Cisco Design Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/solutions/Enterprise/Campus/routed-access-dg/campus-routed-access.html',
      note: 'Best practices for dedicated management VLANs, unused VLAN parking, and disabling DTP/VTP.',
    },
    {
      title: 'RFC 1812 — Requirements for IP Version 4 Routers (Section 5.2 Forwarding)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc1812',
      note: 'Defines Layer 3 forwarding, TTL decrement, and Layer 2 header rewrite when routing between VLAN subnets.',
    },
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Domain 2.1 covers VLANs, access/voice ports; 2.2 covers 802.1Q trunking, native VLANs, DTP, and VTP.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Access Layer Switch (Catalyst 9200 / 9300)',
      roleInDomain: 'Assigns end-host ports to data and voice VLANs, terminates IP phone CDP/LLDP discovery, and tags traffic on uplinks.',
      protocolExchange: 'Learns source MACs per VLAN, runs DTP on unhardened links, and forwards 802.1Q-tagged frames on uplinks toward distribution.',
      failureImpact: 'Omitting a VLAN from the uplink allowed list isolates every access port in that VLAN even though local access links remain `up/up`.',
    },
    {
      equipmentType: 'Distribution Multilayer Switch (Catalyst 9300 / 9500)',
      roleInDomain: 'Aggregates access trunks and performs wire-speed inter-VLAN routing in ASIC hardware using Layer 3 SVIs.',
      protocolExchange: 'Terminates `interface vlan <id>` default gateways, responds to ARP per VLAN, and routes packets across SVIs via CEF.',
      failureImpact: 'If no active port carries a VLAN (or `ip routing` is disabled), the SVI drops to `up/down` and traffic between subnets halts.',
    },
    {
      equipmentType: 'Enterprise Branch Router (ISR 4000 / Catalyst 8300)',
      roleInDomain: 'Provides Router-on-a-Stick (ROAS) inter-VLAN routing in small branches lacking a multilayer switch.',
      protocolExchange: 'Demultiplexes incoming 802.1Q frames onto logical subinterfaces (`Gi0/0.10`), routes IPv4/IPv6, and re-tags on egress.',
      failureImpact: 'Shutting down the parent interface or omitting the `native` keyword on the native-VLAN subinterface breaks routing across the entire trunk.',
    },
    {
      equipmentType: 'Cisco IP Phone + Daisy-Chained Workstation',
      roleInDomain: 'Shares a single wall jack by separating tagged voice frames from untagged workstation data frames.',
      protocolExchange: 'Uses CDP/LLDP to learn the auxiliary voice VLAN ID, tagging phone traffic with `PCP 5` while passing PC frames untagged.',
      failureImpact: 'Without `switchport voice vlan`, voice and data share one broadcast domain and lose Layer 2 CoS priority marking.',
    },
  ],
  prerequisites: ['ccna-cabling-interfaces-switching', 'ccna-ipv4-subnetting-vlsm'],
  relatedTopicIds: [
    'ccna-cdp-lldp-etherchannel',
    'ccna-rstp-spanning-tree',
    'ccna-routing-table-static',
    'ccna-cisco-wireless-wlc',
  ],
  sections: [
    {
      id: 'ccna-vlans-trunking-s1',
      heading: 'VLAN Fundamentals, Ranges & Access Ports',
      summary:
        'Segment Layer 2 broadcast domains with normal- and extended-range VLANs and configure data and auxiliary voice access ports.',
      content: [
        'A Virtual Local Area Network (VLAN) partitions a single physical switch fabric into independent Layer 2 broadcast domains, aligning each broadcast domain one-to-one with an IP subnet. This part establishes VLAN ranges, explains default VLAN `1` and database storage, and covers dual-VLAN access ports serving both a PC and an IP phone.',
      ],
      equipmentDiagram: {
        id: 'ccna-vlan-roas-topology',
        title: 'VLAN Segmentation, 802.1Q Trunks & Inter-VLAN Routing Topology',
        caption: 'Endpoints connect to access ports (untagged data, tagged voice), trunks carry multiple VLANs with 802.1Q tags, and SVIs or a ROAS router forward traffic between VLAN subnets.',
        nodes: [
          { id: 'pc', label: 'IP Phone + PC', role: 'Data V10 / Voice V150', x: 80, y: 130, tone: 'cyan' },
          { id: 'sw1', label: 'Access Switch SW1', role: 'Access & 802.1Q Uplink', x: 250, y: 130, tone: 'blue' },
          { id: 'dsw1', label: 'Dist Switch DSW1', role: 'L3 SVIs (V10/V20/V150)', x: 425, y: 60, tone: 'emerald' },
          { id: 'r1', label: 'Branch Router R1', role: 'ROAS (Gi0/0.10 / .20)', x: 425, y: 200, tone: 'amber' },
          { id: 'srv', label: 'App Server (V20)', role: '10.1.20.10/24', x: 600, y: 130, tone: 'violet' },
        ],
        links: [
          { fromId: 'pc', toId: 'sw1', label: 'Data untagged / Voice V150', protocol: 'Access + Voice', bidirectional: true },
          { fromId: 'sw1', toId: 'dsw1', label: 'Trunk (Allowed 10,20,150)', protocol: 'IEEE 802.1Q', bidirectional: true },
          { fromId: 'sw1', toId: 'r1', label: 'Alt: Branch ROAS Trunk', protocol: '802.1Q Subif', bidirectional: true },
          { fromId: 'dsw1', toId: 'srv', label: 'Routed to VLAN 20', protocol: 'L3 SVI / CEF', bidirectional: true },
        ],
      },
      lessons: [
        {
          id: 'ccna-vlans-trunking-s1-l1',
          heading: 'Broadcast Domain Segmentation & Default VLAN 1',
          summary: 'Understand how VLANs limit broadcast scope, enhance security, and handle default VLAN 1 and legacy VLANs.',
          content: [
            'By default, every port on a Cisco Catalyst switch belongs to VLAN `1`, forming one large broadcast domain where ARP requests and unknown unicasts flood every port. Creating VLANs isolates traffic logically across floors or departments—reducing broadcast overhead, enforcing security boundaries, and letting switches place devices in separate IP subnets regardless of physical wiring closet.',
            'VLAN `1` cannot be deleted or renamed because Cisco switches rely on it as the default native VLAN and for certain control protocols (`CDP`, `VTP`, `PAgP`, `DTP`, `UDLD`) that still traverse VLAN `1` untagged even when user ports move elsewhere. Best practice leaves no user hosts in VLAN `1`, parks unused ports in a dead shutdown VLAN, and creates a dedicated management VLAN for SSH/SNMP.',
          ],
          keyTakeaways: [
            'Each VLAN is an independent Layer 2 broadcast domain paired with its own IP subnet.',
            'VLAN `1` is the default VLAN on every port and cannot be renamed or deleted.',
            'Avoid putting end hosts or management IPs in VLAN `1`; assign a dedicated management VLAN and unused parking VLAN.',
          ],
        },
        {
          id: 'ccna-vlans-trunking-s1-l2',
          heading: 'Normal-Range (1–1005) vs. Extended-Range VLANs (1006–4094)',
          summary: 'Compare the 12-bit VLAN ID space, database storage files, and VTP compatibility constraints.',
          content: [
            'IEEE `802.1Q` encodes the VLAN Identifier (`VID`) in `12` bits (`0–4095`). Values `0` (priority-tagged only) and `4095` (reserved) are unusable as normal VLANs, leaving `1–4094`. Cisco IOS splits those into normal-range VLANs (`1–1005`) and extended-range VLANs (`1006–4094`).',
            'Normal-range VLANs are stored in flash inside `vlan.dat` (not `running-config` when VTP is Server or Client), whereas VLANs `1002–1005` are reserved legacy Token Ring and FDDI VLANs that cannot be removed. Extended-range VLANs (`1006–4094`) are stored in `running-config` and require VTP Transparent, VTP Off, or VTP version `3` (Part 3).',
          ],
          comparisonTable: {
            headers: ['Range', 'VLAN IDs', 'Storage File', 'VTP Support', 'Notes'],
            rows: [
              ['Reserved', '`0`, `4095`', 'N/A (not assignable)', 'None', '`0` = priority tag only; `4095` = system reserved'],
              ['Normal (Standard)', '`1–1001`', '`flash:vlan.dat`', 'VTP v1, v2, v3', 'VLAN `1` default; cannot delete VLAN `1`'],
              ['Legacy Reserved', '`1002–1005`', '`flash:vlan.dat`', 'Always present', 'FDDI / Token Ring defaults; cannot delete'],
              ['Extended', '`1006–4094`', '`running-config` (v1/v2 off/transp.)', 'VTP v3 only (or Off/Transp.)', 'Requires `vtp mode transparent/off` on v1/v2'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Erasing startup-config Does Not Delete Normal VLANs',
            body: 'Running `write erase` clears `nvram:startup-config` while leaving `flash:vlan.dat` untouched. To reset normal-range VLANs in a lab, you must also run `delete flash:vlan.dat` before reloading.',
          },
          keyTakeaways: [
            'Normal-range VLANs (`1–1005`) live in `flash:vlan.dat`; `1` and `1002–1005` cannot be deleted.',
            'Extended-range VLANs (`1006–4094`) require VTP Transparent/Off or VTP v3 and appear in `running-config` on v1/v2.',
            'Values `0` and `4095` cannot be assigned to switch ports.',
          ],
        },
        {
          id: 'ccna-vlans-trunking-s1-l3',
          heading: 'Access Ports, Data VLANs & Auxiliary Voice VLANs',
          summary: 'Configure single-VLAN access ports and dual-VLAN voice/data ports for Cisco IP phones with attached PCs.',
          content: [
            'An access port (`switchport mode access`) connects to an endpoint such as a workstation, printer, or server and carries a single data VLAN (`switchport access vlan <id>`) with standard untagged Ethernet II frames. If you assign a port to a VLAN ID that does not yet exist, Cisco IOS creates that normal-range VLAN automatically.',
            'Modern cubicles save cable runs by daisy-chaining a PC behind an IP phone on one switch port. Adding `switchport voice vlan <id>` turns that access port into a special mini-trunk: CDP or LLDP informs the phone which auxiliary VLAN to use, the phone sends voice frames tagged with `802.1Q` and CoS `PCP 5`, and PC frames traverse the data VLAN untagged.',
          ],
          sequence: [
            {
              label: 'Configure Static Access & Data VLAN',
              detail: 'Apply `switchport mode access` and `switchport access vlan 10` to disable dynamic trunk negotiation and bind the PC subnet.',
            },
            {
              label: 'Bind Auxiliary Voice VLAN',
              detail: 'Apply `switchport voice vlan 150` so CDP/LLDP advertises VLAN `150` to the attached IP phone.',
            },
            {
              label: 'Frame Separation on the Wire',
              detail: 'Phone marks its own frames with `802.1Q` tag `VID 150` and `PCP 5` (EF priority) while forwarding PC frames untagged into VLAN `10`.',
            },
          ],
          callout: {
            type: 'best-practice',
            title: 'Account for Both VLANs in Port Security & Verification',
            body: 'In `show vlan brief`, the port appears under both the data VLAN and voice VLAN; in `show interfaces trunk`, a voice access port is not listed as a trunk even though voice frames carry `802.1Q` tags.',
          },
          keyTakeaways: [
            '`switchport mode access` forces a port to carry untagged frames in one data VLAN and disables DTP.',
            '`switchport voice vlan` uses CDP/LLDP so IP phones tag voice (`PCP 5`) while attached PCs stay untagged.',
            'Voice+data ports appear in `show vlan brief` under both VLANs, not in `show interfaces trunk`.',
          ],
        },
      ],
      keyTakeaways: [
        'VLANs isolate Layer 2 broadcast domains one-to-one with IP subnets; default VLAN `1` cannot be removed.',
        'Normal VLANs (`1–1005`) reside in `flash:vlan.dat`; extended VLANs (`1006–4094`) require VTP Off/Transparent or VTP v3.',
        'Access ports carry one untagged data VLAN, plus an optional `802.1Q`-tagged auxiliary voice VLAN for IP phones.',
      ],
    },
    {
      id: 'ccna-vlans-trunking-s2',
      heading: 'IEEE 802.1Q Tagging, Native VLAN & Trunk Links',
      summary:
        'Dissect the 4-byte IEEE 802.1Q tag on the wire, apply native VLAN untagged rules, and prune allowed VLAN lists safely.',
      content: [
        'When two switches (or a switch and a router) interconnect, running a separate cable per VLAN wastes physical ports. An IEEE `802.1Q` trunk multiplexes many VLANs over a single physical or EtherChannel link by inserting a `4`-byte VLAN tag inside every Ethernet frame except the native VLAN. This part inspects every tag bit and covers native and allowed VLAN rules.',
      ],
      lessons: [
        {
          id: 'ccna-vlans-trunking-s2-l1',
          heading: 'IEEE 802.1Q Frame Tagging & Overhead',
          summary: 'Trace every field of the 4-byte 802.1Q tag inserted between Source MAC and EtherType.',
          content: [
            'Cisco deprecated its proprietary `26`-byte ISL encapsulation in favor of the open standard IEEE `802.1Q`, which inserts a `4`-byte tag directly between the Source MAC address and the original `EtherType`/`Length` field. Because inserting or stripping bytes changes the frame payload, the sending switch recomputes the trailing `4`-byte Frame Check Sequence (`FCS`).',
            'Adding `4` bytes increases a maximum-sized standard Ethernet II frame from `1518` bytes to `1522` bytes (`1526` with double `QinQ` tags)—often called a baby giant frame. Modern Catalyst switches accept `1522`-byte tagged frames automatically, though older hubs or strict NICs can flag them as giants.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-8021q-tag-header',
              title: 'IEEE 802.1Q VLAN Tag Header (4 Bytes)',
              subtitle: 'Inserted immediately after Source MAC and before original EtherType; shifts maximum Ethernet II frame size from 1518 to 1522 bytes (with FCS recomputation)',
              encapsulationStack: [
                'Ethernet II Preamble & SFD (8 B)',
                'Destination MAC (6 B)',
                'Source MAC (6 B)',
                'IEEE 802.1Q Tag (4 B)',
                'Original EtherType / Length (2 B)',
              ],
              totalOverheadBytes: '4 bytes (frame max grows from 1518 B to 1522 B including 4 B FCS)',
              fields: [
                {
                  name: 'TPID',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '0x8100',
                  description: 'Tag Protocol Identifier. Always `0x8100` for standard `802.1Q`, telling the receiver that the next `2` bytes hold TCI followed by the original `EtherType` (`0x0800`, `0x86DD`, `0x0806`).',
                  colorTone: 'blue',
                },
                {
                  name: 'PCP',
                  bits: '3 bits',
                  offset: 'Byte 2, bits 0–2',
                  valueExample: '5 (Voice)',
                  description: 'Priority Code Point (IEEE `802.1p`), values `0–7`, conveying Layer 2 Class of Service (CoS) queueing priority (for example, `0` Best Effort, `5` Voice).',
                  colorTone: 'emerald',
                },
                {
                  name: 'DEI',
                  bits: '1 bit',
                  offset: 'Byte 2, bit 3',
                  valueExample: '0',
                  description: 'Drop Eligible Indicator (formerly Canonical Format Indicator, `CFI`). When set to `1`, congested switches may drop the frame before non-eligible frames.',
                  colorTone: 'amber',
                },
                {
                  name: 'VID',
                  bits: '12 bits',
                  offset: 'Bytes 2–3 (low 12 bits)',
                  valueExample: '10 (0x00A)',
                  description: 'VLAN Identifier (`1–4094` usable). `0` marks a priority-tagged frame carrying PCP/DEI only (no VLAN membership); `4095` is reserved.',
                  colorTone: 'violet',
                },
              ],
            },
          ],
          keyTakeaways: [
            '`802.1Q` adds `4` bytes (`TPID 0x8100`, `3`-bit `PCP`, `1`-bit `DEI`, `12`-bit `VID`) between Source MAC and EtherType.',
            'Switches recompute the Ethernet `FCS` whenever they insert or remove an `802.1Q` tag.',
            'Tagged Ethernet II frames grow up to `1522` bytes (baby giants), keeping the `1500`-byte IP payload intact.',
          ],
        },
        {
          id: 'ccna-vlans-trunking-s2-l2',
          heading: 'Native VLAN Behavior & Tagging Best Practices',
          summary: 'Control untagged frames on 802.1Q trunks and prevent mismatches and VLAN hopping attacks.',
          content: [
            'By definition, IEEE `802.1Q` leaves frames belonging to one designated VLAN—the native VLAN (default VLAN `1`)—completely untagged when exiting a trunk. Likewise, any untagged frame arriving on an `802.1Q` trunk is placed into the receiving port’s configured native VLAN.',
            'To harden campus trunks, change the native VLAN on both ends to an unused VLAN ID (for example, VLAN `999`) with `switchport trunk native vlan 999`. Never leave a mismatch: if Switch A treats VLAN `10` as native while Switch B treats VLAN `20` as native, untagged frames hop silently from VLAN `10` into VLAN `20`, triggering CDP mismatch logs and Spanning Tree blocks.',
            'For maximum protection against double-tagging VLAN hopping attacks—where an attacker sends a frame containing an outer native tag and inner victim tag—enable `vlan dot1q tag native` globally so even native-VLAN frames carry an explicit `802.1Q` tag across trunks.',
          ],
          callout: {
            type: 'exam-trap',
            title: 'Why Double-Tagging Hopping Is One-Way',
            body: 'If an attacker on an access port in the native VLAN sends a double-tagged frame, the first trunk switch strips the outer native tag and forwards the inner victim tag across the trunk. Moving the native VLAN away from all user access ports eliminates the attack.',
          },
          keyTakeaways: [
            'Native VLAN frames traverse `802.1Q` trunks untagged by default (VLAN `1` unless changed).',
            'Both ends of a trunk must agree on the native VLAN ID to avoid cross-VLAN leaking and STP blocks.',
            'Assign an unused native VLAN ID (never an active user VLAN) or enable `vlan dot1q tag native` globally.',
          ],
        },
        {
          id: 'ccna-vlans-trunking-s2-l3',
          heading: 'Allowed VLAN Lists & Manual Trunk Pruning',
          summary: 'Restrict unnecessary broadcast flooding across trunks without accidentally overwriting active VLANs.',
          content: [
            'By default, a newly configured trunk permits all VLANs (`1–4094`). In large campuses, flooding broadcast traffic for unused VLANs across every trunk wastes uplink bandwidth and expands STP failure domains. Administrators restrict trunk traffic manually using `switchport trunk allowed vlan <list>`.',
            'Always pay close attention to syntax keywords: running `switchport trunk allowed vlan 30` replaces the entire allowed list with VLAN `30` alone, instantly dropping existing VLANs `10` and `20`. Use `add`, `remove`, or `except` (`switchport trunk allowed vlan add 30`) to update production trunks safely.',
            'Note that `switchport trunk encapsulation dot1q` is required on older multi-encapsulation platforms (like Catalyst 3560/3750) before `switchport mode trunk`. Current Catalyst 9200/9300 IOS-XE switches support only `802.1Q` and omit the encapsulation command.',
          ],
          comparisonTable: {
            headers: ['Command Form', 'Effect on Existing List (`10,20`)', 'Production Safety'],
            rows: [
              ['`switchport trunk allowed vlan 30`', 'Overwrites list → `30` only', 'Dangerous (drops `10,20` immediately)'],
              ['`switchport trunk allowed vlan add 30`', 'Appends → `10,20,30`', 'Safe for adding new VLANs'],
              ['`switchport trunk allowed vlan remove 20`', 'Removes → `10`', 'Safe for retiring one VLAN'],
              ['`switchport trunk allowed vlan except 999`', 'Allows `1–998,1000–4094`', 'Useful to block one restricted VLAN'],
              ['`switchport trunk allowed vlan all`', 'Resets → `1–4094`', 'Restores default behavior'],
            ],
          },
          keyTakeaways: [
            'New `802.1Q` trunks permit VLANs `1–4094` until restricted by `switchport trunk allowed vlan`.',
            'Omitting the `add` keyword overwrites the existing list and causes immediate outages on active VLANs.',
            'Catalyst 9200/9300 switches support `802.1Q` natively without needing `switchport trunk encapsulation dot1q`.',
          ],
        },
      ],
      keyTakeaways: [
        'IEEE `802.1Q` inserts a `4`-byte tag (`TPID 0x8100`, `PCP`, `DEI`, `VID`) and recomputes `FCS`.',
        'Native VLAN frames cross trunks untagged by default; keep native VLANs identical on both ends and unused by hosts.',
        'Always use `add` or `remove` when modifying `switchport trunk allowed vlan` on live uplinks.',
      ],
    },
    {
      id: 'ccna-vlans-trunking-s3',
      heading: 'DTP Negotiation & VTP Versions 1, 2 & 3',
      summary:
        'Predict Dynamic Trunking Protocol negotiation outcomes and compare VTP versions, modes, and revision-number risks.',
      content: [
        'Cisco switches include two legacy automation protocols that appear frequently on CCNA exams and brownfield networks: Dynamic Trunking Protocol (`DTP`) negotiates trunking automatically on switch-to-switch links, and VLAN Trunking Protocol (`VTP`) synchronizes VLAN databases across a Layer 2 domain. Understanding both prevents unintended trunks and catastrophic VLAN wipes.',
      ],
      lessons: [
        {
          id: 'ccna-vlans-trunking-s3-l1',
          heading: 'Dynamic Trunking Protocol (DTP) Modes & Matrix',
          summary: 'Evaluate every switchport mode pairing under DTP and harden ports with static mode plus nonegotiate.',
          content: [
            'DTP is a Cisco-proprietary Layer 2 protocol sent every `30` seconds over VLAN `1` (or the native VLAN) to negotiate whether a link becomes an `802.1Q` trunk or stays an access port. Depending on Catalyst model and IOS version, unconfigured switch ports default to `dynamic auto` (Catalyst 2960-X/9200/9300 modern defaults vary by platform—check `show interfaces switchport`).',
            'A trunk forms whenever at least one side actively initiates negotiation (`dynamic desirable` or static `trunk` without `nonegotiate`) and the opposite side permits trunking (`auto`, `desirable`, or `trunk`). Pairing `dynamic auto` with `dynamic auto` remains an access port because neither side initiates. Cisco security guidance disables DTP on every link: use `switchport mode access` on host ports and `switchport mode trunk` paired with `switchport nonegotiate` on trunks.',
          ],
          comparisonTable: {
            headers: ['Local \\ Remote', '`dynamic auto`', '`dynamic desirable`', '`trunk` (DTP on)', '`access`'],
            rows: [
              ['`dynamic auto`', 'Access', 'Trunk', 'Trunk', 'Access'],
              ['`dynamic desirable`', 'Trunk', 'Trunk', 'Trunk', 'Access'],
              ['`trunk` (DTP on)', 'Trunk', 'Trunk', 'Trunk', 'Mismatch (limited)'],
              ['`trunk` + `nonegotiate`', 'Mismatch (Access vs Trunk)', 'Mismatch (Access vs Trunk)', 'Trunk (manual)', 'Mismatch (broken)'],
              ['`access`', 'Access', 'Access', 'Mismatch (limited)', 'Access'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Routers Do Not Speak DTP',
            body: 'Because Cisco routers do not run DTP, switch ports facing a Router-on-a-Stick (`ROAS`) router must be statically configured with `switchport mode trunk` and `switchport nonegotiate`.',
          },
          keyTakeaways: [
            '`dynamic auto` + `dynamic auto` never forms a trunk; at least one side must be `desirable` or `trunk`.',
            '`switchport nonegotiate` stops DTP frames completely—use it on every static trunk and ROAS uplink.',
            'Always set user-facing ports explicitly to `switchport mode access` to prevent rogue trunk negotiation.',
          ],
        },
        {
          id: 'ccna-vlans-trunking-s3-l2',
          heading: 'VTP Versions 1, 2 & 3, Modes & Configuration Revision Number',
          summary: 'Compare VTP modes and versions, including extended VLANs, primary server control, and revision wipes.',
          content: [
            'VTP propagates normal-range VLAN additions, deletions, and renames from a VTP Server to VTP Clients over `802.1Q` trunks sharing the same VTP domain name and password. Every change increments a `32`-bit Configuration Revision Number. A switch overwrites its VLAN database whenever it receives a VTP summary advertisement with a strictly higher revision number—even from a VTP Client joining the network.',
            'VTP Transparent switches ignore incoming updates for their own database (`vlan.dat`), require local VLAN edits, and forward advertisements across trunks in `v2/v3` (only matching-domain in `v1`). VTP Off (`v3` only) ignores and drops VTP advertisements completely. VTP version `3` resolves v1/v2 risks by supporting extended VLANs (`1006–4094`), protecting passwords with `hidden`/`secret`, syncing MST, and restricting writes to a single elected Primary Server.',
          ],
          comparisonTable: {
            headers: ['Feature', 'VTP v1', 'VTP v2', 'VTP v3'],
            rows: [
              ['Extended VLANs (`1006–4094`)', 'No', 'No', 'Yes (propagated)'],
              ['Transparent Relay Behavior', 'Matches domain only', 'Forwards regardless of domain', 'Forwards regardless of domain'],
              ['Server Protection', 'Any Server edits DB', 'Any Server edits DB', 'Single Primary Server required'],
              ['`off` Mode', 'No', 'No', 'Yes (disables VTP cleanly)'],
              ['Password Storage', 'Plaintext in config', 'Plaintext in config', 'Supports `hidden` / `secret`'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Reset Revision to Zero Before Connecting Any Lab Switch',
            body: 'Before cabling a used VTP Server or Client into a production domain, change its VTP mode to `transparent` (or change the domain name temporarily and back) and confirm `Configuration Revision : 0` in `show vtp status` so it cannot wipe live VLANs.',
          },
          keyTakeaways: [
            'A VTP Server or Client overwrites its VLAN database from any matching-domain switch advertising a higher revision number.',
            'VTP Transparent relays updates without applying them; VTP Off (`v3`) ignores and drops VTP completely.',
            'VTP v3 adds extended VLAN sync, `hidden` passwords, and Primary Server election to prevent accidental database overwrites.',
          ],
        },
      ],
      keyTakeaways: [
        'Disable DTP with static `switchport mode access` or `switchport mode trunk` plus `switchport nonegotiate`.',
        'VTP synchronizes VLANs across matching domains using the Configuration Revision Number—higher revision wins even from a Client.',
        'Prefer `vtp mode transparent` or `vtp mode off` (v3) in modern campuses unless VTP v3 Primary Server control is intentionally deployed.',
      ],
    },
    {
      id: 'ccna-vlans-trunking-s4',
      heading: 'Inter-VLAN Routing: Router-on-a-Stick & Layer 3 SVIs',
      summary:
        'Route IP packets between isolated VLAN subnets using Router-on-a-Stick subinterfaces and wire-speed multilayer switch SVIs.',
      content: [
        'Because VLANs create separate Layer 2 broadcast domains mapped to distinct IP subnets, hosts in VLAN `10` cannot communicate directly with hosts in VLAN `20` without a Layer 3 device. This part follows an inter-VLAN packet through a Router-on-a-Stick (`ROAS`) subinterface header rewrite and contrasts `ROAS` against Catalyst multilayer switch SVIs.',
      ],
      lessons: [
        {
          id: 'ccna-vlans-trunking-s4-l1',
          heading: 'Router-on-a-Stick (ROAS) Architecture & Subinterfaces',
          summary: 'Configure logical 802.1Q subinterfaces on a router trunk and trace ingress demultiplexing and L2 header rewrites.',
          content: [
            'In small branches without a Layer 3 switch, Router-on-a-Stick (`ROAS`) connects a single physical router interface (for example, `Gi0/0`) to a trunk port on the access switch (`switchport mode trunk`, `switchport nonegotiate`). The physical interface stays unaddressed and enabled (`no shutdown`), while logical subinterfaces (`Gi0/0.10`, `Gi0/0.20`) carry each VLAN’s default gateway IP and `encapsulation dot1Q <vid>`.',
            'When a packet flows from `10.1.10.50` (VLAN `10`) to `10.1.20.10` (VLAN `20`), the switch sends an `802.1Q`-tagged frame (`VID 10`) up to `R1`. `R1` matches `VID 10` to `Gi0/0.10`, strips the Layer 2 header, decrements IPv4 TTL, performs a routing lookup for `10.1.20.0/24`, resolves `10.1.20.10` via ARP on `Gi0/0.20`, and re-transmits the frame back down the same physical cable tagged with `VID 20`.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-roas-subinterface-encap',
              title: 'ROAS 802.1Q Subinterface Frame Encapsulation & Rewrite',
              subtitle: 'Ingress frame arriving at router Gi0/0.10 matches VID 10; after L3 lookup and TTL decrement, egress frame leaves Gi0/0.20 with new MACs and VID 20',
              encapsulationStack: [
                'Ethernet II MAC Header (12 B)',
                'IEEE 802.1Q Tag (4 B, Subinterface Key)',
                'Inner EtherType (2 B)',
                'IPv4 Packet (20 B Header + Payload)',
              ],
              totalOverheadBytes: '18 bytes L2 header (14 B Ethernet II + 4 B 802.1Q; +4 B FCS trailer)',
              fields: [
                {
                  name: 'Destination MAC',
                  bits: '48 bits',
                  offset: 'Bytes 0–5',
                  valueExample: 'R1 Gi0/0 MAC (in) / Host MAC (out)',
                  description: 'On ingress, holds router subinterface MAC; on egress, `R1` rewrites this to the next-hop or target host MAC learned via ARP on `Gi0/0.20`.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Source MAC',
                  bits: '48 bits',
                  offset: 'Bytes 6–11',
                  valueExample: 'PC1 MAC (in) / R1 Gi0/0 MAC (out)',
                  description: 'On ingress, carries sender MAC; on egress, `R1` writes its own `Gi0/0` MAC address before re-transmitting down the trunk.',
                  colorTone: 'cyan',
                },
                {
                  name: '802.1Q TPID',
                  bits: '16 bits',
                  offset: 'Bytes 12–13',
                  valueExample: '0x8100',
                  description: 'Signals that a `4`-byte `802.1Q` VLAN tag precedes the original `EtherType`; omitted if the subinterface uses `encapsulation dot1Q <id> native`.',
                  colorTone: 'blue',
                },
                {
                  name: 'TCI (PCP / DEI / VID)',
                  bits: '16 bits',
                  offset: 'Bytes 14–15',
                  valueExample: '0x000A (VID 10 → Gi0/0.10)',
                  description: 'Router demultiplexes ingress frames to the matching `encapsulation dot1Q <vid>` subinterface, and writes the egress VLAN ID (`VID 20`) on exit.',
                  colorTone: 'violet',
                },
                {
                  name: 'Inner EtherType',
                  bits: '16 bits',
                  offset: 'Bytes 16–17',
                  valueExample: '0x0800 (IPv4)',
                  description: 'Identifies the Layer 3 payload (`0x0800` IPv4, `0x86DD` IPv6, `0x0806` ARP) processed by the subinterface.',
                  colorTone: 'emerald',
                },
                {
                  name: 'IPv4 Header (RFC 791)',
                  bits: '160 bits',
                  offset: 'Bytes 18–37',
                  valueExample: '10.1.10.50 → 10.1.20.10, TTL -1',
                  description: 'Source and Destination IPv4 addresses remain unchanged during routing; router decrements TTL by `1` and recalculates IPv4 Header Checksum.',
                  colorTone: 'amber',
                },
              ],
            },
          ],
          sequence: [
            {
              label: 'Tag Ingress Match',
              detail: 'Frame arrives on `Gi0/0` with `VID 10`; IOS delivers it to `Gi0/0.10` (`encapsulation dot1Q 10`).',
            },
            {
              label: 'De-encapsulate & Route',
              detail: 'Router strips L2/`802.1Q` headers, decrements IPv4 TTL, and matches `10.1.20.0/24` connected via `Gi0/0.20`.',
            },
            {
              label: 'Re-tag & Hairpin Egress',
              detail: 'Router prepends new MACs and `VID 20`, recomputes FCS, and transmits the frame back out the same `Gi0/0` link.',
            },
          ],
          callout: {
            type: 'best-practice',
            title: 'Match Native VLAN Keyword Exactly',
            body: 'If VLAN `99` is native on the switch trunk, configure `encapsulation dot1Q 99 native` on `Gi0/0.99` so the router expects and sends VLAN `99` frames untagged (otherwise packets drop).',
          },
          keyTakeaways: [
            'Keep the parent physical interface (`Gi0/0`) unaddressed and `no shutdown`; assign IPs and `encapsulation dot1Q` on subinterfaces.',
            'Subinterface numbers need not match the VLAN ID, though matching (`Gi0/0.10` ↔ VLAN `10`) eases operations.',
            'All inter-VLAN traffic shares one physical trunk link (hairpinning), capping total throughput at half of bidirectional link capacity.',
          ],
        },
        {
          id: 'ccna-vlans-trunking-s4-l2',
          heading: 'Multilayer Switch Inter-VLAN Routing with SVIs',
          summary: 'Deploy hardware-accelerated inter-VLAN routing using Layer 3 Switched Virtual Interfaces and verify up/up prerequisites.',
          content: [
            'A multilayer switch (such as a Catalyst 9300 or 9500) routes between VLANs inside its switching ASIC at wire speed without sending packets to an external router. Enable Layer 3 routing globally with `ip routing` (default off on some L2/L3 base images), create an `interface vlan <id>` Switched Virtual Interface (SVI) for each VLAN, and assign each SVI that subnet’s default gateway IP.',
            'For an SVI to reach `up/up` line-protocol state, four conditions must hold: (1) the VLAN exists and is `active` in the VLAN database; (2) the SVI is `no shutdown`; (3) at least one Layer 2 access port or trunk port carrying that VLAN (not pruned) is `up/up` and in STP `forwarding` state (unless `switchport autostate exclude` is set); and (4) the switch has an enabled VLAN interface configuration. You can also turn a physical port into a routed Layer 3 port using `no switchport`.',
          ],
          keyTakeaways: [
            'Enable `ip routing` globally before expecting a Catalyst multilayer switch to forward between SVIs.',
            'An SVI stays `up/down` if its VLAN is absent from the database or has zero active STP-forwarding access/trunk ports.',
            'SVIs route in ASIC hardware via CEF—eliminating ROAS single-link hairpin bottlenecks.',
          ],
        },
        {
          id: 'ccna-vlans-trunking-s4-l3',
          heading: 'Comparing ROAS, Multilayer SVIs & Legacy Physical Interfaces',
          summary: 'Choose the right inter-VLAN routing architecture based on throughput, port density, and campus tier.',
          content: [
            'Legacy inter-VLAN routing wired one physical router port into one switch access port per VLAN—unscalable past a handful of subnets because physical router interfaces are scarce and expensive. Modern enterprises reserve `ROAS` for small branches with low inter-VLAN volume and deploy multilayer switch SVIs across campus distribution and core layers.',
          ],
          comparisonTable: {
            headers: ['Method', 'Hardware Forwarding', 'Physical Ports Needed', 'Bottleneck', 'Best Fit'],
            rows: [
              ['Legacy (1 Port / VLAN)', 'Software (CPU/CEF router)', 'One per VLAN', 'Port exhaustion', 'Obsolete (lab history only)'],
              ['Router-on-a-Stick (`ROAS`)', 'Router CEF / CPU', '`1` trunk port total', 'Single-link hairpin bandwidth', 'Small branches, low east-west load'],
              ['Multilayer Switch (`SVIs`)', 'ASIC wire-speed CEF', '`0` external links', 'Backplane / uplink capacity', 'Enterprise campus core & distribution'],
            ],
          },
          keyTakeaways: [
            'One physical router port per VLAN does not scale; `ROAS` consolidates VLANs onto one trunk.',
            'Layer 3 SVIs scale to dozens or hundreds of VLANs at multi-gigabit ASIC wire speed.',
            'Use routed ports (`no switchport`) for point-to-point switch-to-router uplinks once traffic leaves the access/distribution layer.',
          ],
        },
      ],
      keyTakeaways: [
        '`ROAS` uses logical `Gi0/0.<id>` subinterfaces with `encapsulation dot1Q <vid>` over one trunk link (plus `native` when needed).',
        'SVIs require `ip routing`, an active VLAN in the DB, `no shutdown`, and at least one forwarding port carrying that VLAN.',
        'Multilayer SVIs outperform `ROAS` by eliminating single-link hairpin congestion with ASIC hardware switching.',
      ],
    },
    {
      id: 'ccna-vlans-trunking-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Use IOS-XE switching verification commands to isolate native VLAN mismatches, wiped allowed lists, VTP overwrites, DTP stalls, and SVI/ROAS faults.',
      content: [
        'VLAN and trunking faults often leave physical LEDs green and interfaces `up/up` while silently blackholing specific subnets. This final part establishes a structured CLI verification checklist and catalogs five classic failure modes tied directly to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-vlans-trunking-s5-l1',
          heading: 'Systematic VLAN, Trunk & Inter-VLAN Verification',
          summary: 'Inspect VLAN databases, active trunk state, allowed lists, DTP mode, and VTP status in one sequence.',
          content: [
            'Start every Layer 2 switching investigation bottom-up: confirm the VLAN exists and is `active` on every switch along the path (`show vlan brief`), verify trunk negotiation and allowed VLANs (`show interfaces trunk`), inspect administrative vs. operational mode (`show interfaces <id> switchport`), and confirm VTP mode and revision alignment (`show vtp status`).',
            'Once Layer 2 trunk forwarding checks out, move to Layer 3: verify `show ip interface brief` shows the ROAS subinterface or SVI as `up/up` with the right gateway IP, and verify `show ip route connected` lists the subnet before testing cross-VLAN pings.',
          ],
          comparisonTable: {
            headers: ['IOS-XE Command', 'Layer Checked', 'Key Fields', 'Fault Exposed'],
            rows: [
              ['`show vlan brief`', 'VLAN DB & Access', 'VLAN ID, Name, Status, Access Ports', 'Missing VLAN, port in wrong VLAN, suspended state'],
              ['`show interfaces trunk`', 'Trunk Health', 'Mode, Encap, Native VLAN, Allowed/Active', 'Link missing from trunk list, native mismatch, pruned VLAN'],
              ['`show interfaces <id> switchport`', 'DTP & Voice', 'Admin/Oper Mode, DTP, Access/Voice/Native', '`auto`/`auto` access fallback, wrong voice VLAN'],
              ['`show vtp status`', 'VTP Domain', 'Version, Mode, Domain, Config Revision', 'High revision risk, accidental Client mode'],
              ['`show ip interface brief`', 'L3 Gateway', 'Subinterface/SVI IP, Status, Protocol', 'Parent port down, SVI stuck `up/down`'],
            ],
          },
          keyTakeaways: [
            'Check `show vlan brief` and `show interfaces trunk` end-to-end across every switch hop before blaming Layer 3.',
            'Remember `show interfaces trunk` displays three separate lists: allowed, active in management domain, and not STP-pruned.',
            'Use `show interfaces <id> switchport` to compare configured administrative mode against negotiated operational mode.',
          ],
        },
        {
          id: 'ccna-vlans-trunking-s5-l2',
          heading: 'Isolating SVI Down States, Allowed-List Drops & Tagging Faults',
          summary: 'Separate Layer 2 trunk filtering from STP forwarding blocks, missing native keywords, and Layer 3 routing gaps.',
          content: [
            'A host unable to ping its default gateway passes through four checkpoints: access-port VLAN membership (Part 1), trunk allowed list and native VLAN match across every switch hop (Part 2), STP forwarding state on those trunks and access ports (Part 4), and gateway configuration on the ROAS subinterface or SVI (Part 4).',
            'If `show interfaces trunk` shows VLAN `20` under `Vlans allowed on trunk` yet omits VLAN `20` from `Vlans allowed and active in management domain`, the VLAN does not exist in `vlan.dat` on that switch. If VLAN `20` appears there yet is missing from `Vlans in spanning tree forwarding state and not pruned`, Spanning Tree or VTP pruning is blocking it.',
          ],
          sequence: [
            {
              label: 'Confirm Access Port VLAN',
              detail: 'Run `show vlan brief` and confirm the client port belongs to an `active` VLAN (plus voice VLAN if an IP phone is attached).',
            },
            {
              label: 'Compare All Three Trunk Lists',
              detail: 'Inspect `show interfaces trunk` for allowed, active-in-domain, and STP-forwarding lists on both ends of every uplink.',
            },
            {
              label: 'Check Native & Encapsulation Match',
              detail: 'Verify `Native vlan` matches across both switches and matches any `encapsulation dot1Q <id> native` subinterface on a ROAS router.',
            },
            {
              label: 'Validate SVI / ROAS Layer 3 State',
              detail: 'Confirm `ip routing` (on L3 switches), `no shutdown` on parent/SVI, and matching subnet mask in `show ip interface brief`.',
            },
          ],
          keyTakeaways: [
            'Compare the three VLAN lists in `show interfaces trunk` to distinguish pruning, missing VLANs, and STP blocking.',
            'An SVI drops to `up/down` whenever zero active forwarding ports carry that VLAN.',
            'Always verify both directions of return reachability if pings fail across VLANs.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Native VLAN Mismatch Between Trunk Peers',
          triggerCondition: 'Switch A configures `switchport trunk native vlan 10` while Switch B leaves the native VLAN at `1` (or configures `20`).',
          behavior: 'Frames in VLAN `10` leave Switch A untagged and enter VLAN `1`/`20` on Switch B (see Part 2), leaking traffic across broadcast domains; CDP reports `%CDP-4-NATIVE_VLAN_MISMATCH` and STP may block affected VLANs with `PVID_Inc`.',
          remediation: 'Align `switchport trunk native vlan <id>` identically on both trunk endpoints (preferably an unused ID) or enable `vlan dot1q tag native`.',
          relatedProtocol: '802.1Q / STP (Part 2)',
        },
        {
          title: 'Overwriting Allowed VLAN List Without the add Keyword',
          triggerCondition: 'An engineer enters `switchport trunk allowed vlan 50` on a live uplink already carrying VLANs `10, 20, 30`.',
          behavior: 'IOS replaces the entire allowed list with VLAN `50` alone (see Part 2), immediately isolating VLANs `10`, `20`, and `30` without taking the physical interface down.',
          remediation: 'Restore immediately with `switchport trunk allowed vlan add 10,20,30` and always include `add` or `remove` on active trunks.',
          relatedProtocol: '802.1Q Trunks (Part 2)',
        },
        {
          title: 'Higher VTP Configuration Revision Wipes Campus VLAN Database',
          triggerCondition: 'A used switch running VTP v1/v2 Server or Client with matching domain/password and revision `42` connects to a live campus trunk running revision `15`.',
          behavior: 'Because `42 > 15` (see Part 3), every switch in the domain immediately overwrites its `vlan.dat` with the rogue switch’s database, dropping ports whose VLANs disappeared into inactive state.',
          remediation: 'Reset revision to `0` (`vtp mode transparent`) before cabling switches, keep VTP Transparent/Off, or migrate to VTP v3 Primary Server protection.',
          relatedProtocol: 'VTP (Part 3)',
        },
        {
          title: 'DTP dynamic auto Paired With dynamic auto Leaves Link in Access Mode',
          triggerCondition: 'Two Catalyst switches connect with both ports left in `dynamic auto`, or one end forces `nonegotiate` while the peer relies on `dynamic auto`/`desirable`.',
          behavior: 'Neither side initiates trunking (see Part 3), so the uplink negotiates `static access` mode on VLAN `1`, dropping all tagged VLAN traffic silently while staying `up/up`.',
          remediation: 'Hardcode `switchport mode trunk` and `switchport nonegotiate` identically on both ends of every switch-to-switch uplink.',
          relatedProtocol: 'DTP (Part 3)',
        },
        {
          title: 'ROAS Missing native Keyword or SVI Stuck in up/down State',
          triggerCondition: 'A ROAS router lacks `native` on its native-VLAN subinterface (or leaves parent `Gi0/0` shut down), or an L3 switch defines an SVI whose VLAN has zero forwarding ports.',
          behavior: 'ROAS drops untagged native frames or halts all subinterfaces when `Gi0/0` is shut down (see Part 4); an SVI without an active VLAN entry or forwarding port stays `up/down` and withdraws its connected route.',
          remediation: 'Apply `no shutdown` on `Gi0/0`, match `encapsulation dot1Q <id> native` to the trunk, create the VLAN in `vlan.dat`, and verify at least one forwarding port (or `switchport autostate exclude`).',
          relatedProtocol: 'ROAS / SVI (Part 4)',
        },
      ],
      keyTakeaways: [
        'Use `show vlan brief`, `show interfaces trunk`, `show interfaces switchport`, `show vtp status`, and `show ip interface brief` systematically.',
        'Watch for native VLAN mismatches, missing `add` keywords, rogue VTP revision overwrites, and `auto`/`auto` DTP fallbacks.',
        'Verify parent `no shutdown` on ROAS routers and active VLAN + STP forwarding state on multilayer switch SVIs.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-vlan-access-voice',
      title: 'Configure Data & Voice Access Port',
      mode: 'Interface Config',
      syntax: 'switchport mode access; switchport access vlan <data-id>; switchport voice vlan <voice-id>',
      purpose:
        'Harden a user port against DTP trunking, assign an untagged data VLAN for a PC, and add an auxiliary tagged voice VLAN for an IP phone.',
      exampleConfig: `SW1(config)# interface GigabitEthernet1/0/5
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 10
SW1(config-if)# switchport voice vlan 150
SW1(config-if)# spanning-tree portfast`,
      sampleOutput: `SW1# show interfaces GigabitEthernet1/0/5 switchport | include Mode|Access|Voice|Negotiation
Administrative Mode: static access
Operational Mode: static access
Negotiation of Trunking: Off
Access Mode VLAN: 10 (USERS)
Voice VLAN: 150 (VOICE)`,
      annotations: [
        {
          token: 'switchport mode access',
          explanation: 'Forces static access mode and disables DTP trunk negotiation on the port.',
        },
        {
          token: 'switchport access vlan 10',
          explanation: 'Assigns untagged frames (e.g. attached PC) to VLAN 10; auto-creates VLAN 10 if absent.',
        },
        {
          token: 'switchport voice vlan 150',
          explanation: 'Instructs CDP/LLDP to tell the Cisco IP phone to tag voice frames in VLAN 150 with PCP 5.',
        },
      ],
    },
    {
      id: 'cmd-ccna-vlan-trunk-config',
      title: 'Configure Hardened 802.1Q Trunk Port',
      mode: 'Interface Config',
      syntax: 'switchport mode trunk; switchport trunk native vlan <id>; switchport trunk allowed vlan <list>; switchport nonegotiate',
      purpose:
        'Establish an explicit 802.1Q trunk with a dedicated unused native VLAN, pruned allowed VLAN list, and DTP disabled.',
      exampleConfig: `SW1(config)# interface GigabitEthernet1/0/24
SW1(config-if)# switchport mode trunk
SW1(config-if)# switchport trunk native vlan 999
SW1(config-if)# switchport trunk allowed vlan 10,20,150,999
SW1(config-if)# switchport nonegotiate`,
      sampleOutput: `SW1# show interfaces GigabitEthernet1/0/24 switchport | include Mode|Trunking|Native|Negotiation
Administrative Mode: trunk
Operational Mode: trunk
Operational Trunking Encapsulation: dot1q
Negotiation of Trunking: Off
Trunking Native Mode VLAN: 999 (NATIVE_UNUSED)
Trunking VLANs Enabled: 10,20,150,999`,
      annotations: [
        {
          token: 'native vlan 999',
          explanation: 'Moves untagged native traffic away from default VLAN 1; must match the peer switch exactly.',
        },
        {
          token: 'allowed vlan 10,20,150,999',
          explanation: 'Restricts the trunk to active VLANs; use `add` or `remove` on live trunks to avoid overwrites.',
        },
        {
          token: 'switchport nonegotiate',
          explanation: 'Suppresses DTP frames so routers and peer trunks never wait on negotiation.',
        },
      ],
    },
    {
      id: 'cmd-ccna-show-vlan-brief',
      title: 'Verify VLAN Database & Access Assignments',
      mode: 'Privileged EXEC',
      syntax: 'show vlan brief',
      purpose:
        'Display every normal and extended VLAN ID, name, active/suspended status, and assigned access/voice ports (excludes trunk ports).',
      exampleConfig: 'SW1# show vlan brief',
      sampleOutput: `VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Gi1/0/1, Gi1/0/2
10   USERS                            active    Gi1/0/5, Gi1/0/6
20   SERVERS                          active    Gi1/0/10
150  VOICE                            active    Gi1/0/5, Gi1/0/6
999  NATIVE_UNUSED                    active
1002 fddi-default                     act/unsup
1003 token-ring-default               act/unsup`,
      annotations: [
        {
          token: 'Gi1/0/5 (in 10 and 150)',
          explanation: 'Shows a dual-VLAN port assigned to data VLAN 10 and auxiliary voice VLAN 150.',
        },
        {
          token: 'Status : active',
          explanation: 'Confirms the VLAN is operational; trunk ports (`Gi1/0/24`) intentionally never appear in `show vlan brief`.',
        },
        {
          token: '1002 / 1003',
          explanation: 'Legacy reserved normal-range VLANs that cannot be deleted.',
        },
      ],
    },
    {
      id: 'cmd-ccna-show-interfaces-trunk',
      title: 'Verify Active Trunks, Native & Allowed Lists',
      mode: 'Privileged EXEC',
      syntax: 'show interfaces trunk',
      purpose:
        'Confirm which interfaces operate as 802.1Q trunks, inspect native VLAN alignment, and compare allowed vs. active vs. STP-forwarding VLAN lists.',
      exampleConfig: 'SW1# show interfaces trunk',
      sampleOutput: `Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/24    on               802.1q         trunking      999

Port        Vlans allowed on trunk
Gi1/0/24    10,20,150,999

Port        Vlans allowed and active in management domain
Gi1/0/24    10,20,150,999

Port        Vlans in spanning tree forwarding state and not pruned
Gi1/0/24    10,20,150,999`,
      annotations: [
        {
          token: 'Mode : on',
          explanation: 'Indicates static trunk configuration (`switchport mode trunk`) rather than `auto` or `desirable`.',
        },
        {
          token: 'Native vlan : 999',
          explanation: 'Must match the peer trunk port to prevent CDP mismatch warnings and cross-VLAN leaks.',
        },
        {
          token: 'spanning tree forwarding state',
          explanation: 'If a VLAN is listed as allowed and active yet missing here, check STP blocking or VTP pruning.',
        },
      ],
    },
    {
      id: 'cmd-ccna-roas-subinterface',
      title: 'Configure Router-on-a-Stick (ROAS) Subinterface',
      mode: 'Interface Config',
      syntax: 'interface <if>.<subif-id>; encapsulation dot1Q <vlan-id> [native]; ip address <ip> <mask>',
      purpose:
        'Create logical 802.1Q subinterfaces on a router trunk to route IP traffic between isolated VLAN subnets.',
      exampleConfig: `R1(config)# interface GigabitEthernet0/0
R1(config-if)# no ip address
R1(config-if)# no shutdown
R1(config-if)# interface GigabitEthernet0/0.10
R1(config-subif)# encapsulation dot1Q 10
R1(config-subif)# ip address 10.1.10.1 255.255.255.0
R1(config-subif)# interface GigabitEthernet0/0.999
R1(config-subif)# encapsulation dot1Q 999 native`,
      sampleOutput: `R1# show ip interface brief | include GigabitEthernet0/0
GigabitEthernet0/0         unassigned      YES unset  up                    up
GigabitEthernet0/0.10      10.1.10.1       YES manual up                    up
GigabitEthernet0/0.999     unassigned      YES unset  up                    up`,
      annotations: [
        {
          token: 'no shutdown (parent)',
          explanation: 'All logical subinterfaces inherit L1/L2 state from `Gi0/0`; shutting the parent drops every VLAN.',
        },
        {
          token: 'encapsulation dot1Q 10',
          explanation: 'Binds this subinterface to 802.1Q tag VID 10 (required before assigning an IP address on the subinterface).',
        },
        {
          token: 'native',
          explanation: 'Instructs the router to treat untagged frames on the trunk as VLAN 999.',
        },
      ],
    },
    {
      id: 'cmd-ccna-show-vtp-status',
      title: 'Audit VTP Mode, Domain & Revision Number',
      mode: 'Privileged EXEC',
      syntax: 'show vtp status',
      purpose:
        'Inspect VTP version, operating mode (Server/Client/Transparent/Off), domain name, and Configuration Revision Number before making VLAN changes or adding switches.',
      exampleConfig: 'SW1# show vtp status',
      sampleOutput: `VTP Version capable             : 1 to 3
VTP version running             : 2
VTP Domain Name                 : CAMPUS
VTP Pruning Mode                : Disabled
VTP Traps Generation            : Disabled
Device ID                       : 0011.2233.aa00
Configuration last modified by 10.1.99.1 at 09-14-26 11:02:18

Feature VLAN:
--------------
VTP Operating Mode                : Transparent
Maximum VLANs supported locally   : 1005
Number of existing VLANs          : 10
Configuration Revision            : 0`,
      annotations: [
        {
          token: 'VTP Operating Mode : Transparent',
          explanation: 'Switch manages VLANs locally in `running-config` and ignores incoming revisions (revision stays 0).',
        },
        {
          token: 'Configuration Revision : 0',
          explanation: 'Safe value before attaching a switch into a VTP v1/v2 domain; high revisions overwrite live databases.',
        },
        {
          token: 'VTP version running : 2',
          explanation: 'Extended VLANs (`1006–4094`) cannot propagate over VTP v1/v2; use Transparent/Off or VTP v3.',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-rstp-spanning-tree',
      targetTitle: 'Rapid PVST+ Spanning Tree Protocol',
      relationship: 'interacts-with',
      explanation:
        'Cisco Rapid PVST+ runs one independent spanning-tree instance per active VLAN across allowed trunk links; native mismatches trigger `PVID_Inc` blocking.',
      examScenario:
        'A VLAN appears in `Vlans allowed and active` on a trunk yet is absent from `Vlans in spanning tree forwarding state` because RSTP put the port into blocking state.',
    },
    {
      targetTopicId: 'ccna-cdp-lldp-etherchannel',
      targetTitle: 'CDP, LLDP & LACP/PAgP EtherChannel',
      relationship: 'interacts-with',
      explanation:
        'CDP/LLDP advertises voice VLAN IDs to IP phones and flags native VLAN mismatches; EtherChannel bundles must share identical trunk, native, and allowed VLAN settings.',
      examScenario:
        'An LACP port-channel member refuses to bundle or enters suspended state because one member port has a mismatched `allowed vlan` list or native VLAN.',
    },
    {
      targetTopicId: 'ccna-routing-table-static',
      targetTitle: 'Routing Table Decisions & Static Routes',
      relationship: 'interacts-with',
      explanation:
        'Each ROAS subinterface or active SVI installs a directly connected subnet (`C`/`L`) into the routing table so Layer 3 routing can forward between VLANs.',
      examScenario:
        'Pings between VLAN 10 and VLAN 20 fail on a multilayer switch because `ip routing` is disabled or the VLAN 20 SVI stays `up/down`.',
    },
    {
      targetTopicId: 'ccna-cisco-wireless-wlc',
      targetTitle: 'Cisco Wireless Architectures, CAPWAP & WLC Configuration',
      relationship: 'transports',
      explanation:
        'Wireless controllers map client SSIDs to specific wired VLANs across 802.1Q trunk ports (or FlexConnect trunks directly on AP switch ports).',
      examScenario:
        'A newly created guest WLAN broadcasts properly, yet clients never receive DHCP leases because the guest VLAN is missing from the switch-to-WLC trunk.',
    },
  ],
  labGuide: {
    title: 'Building Access/Voice Ports, 802.1Q Trunks & Inter-VLAN Routing',
    estimatedMinutes: 35,
    difficulty: 'Intermediate',
    topologyPresetId: 'enarsi-l3-core',
    objectives: [
      'Create normal-range data/voice VLANs and configure hardened access ports with `switchport voice vlan`.',
      'Establish a static 802.1Q trunk with a dedicated native VLAN, pruned allowed list, and DTP disabled.',
      'Validate inter-VLAN routing using both Router-on-a-Stick (`Gi0/0.x`) and Layer 3 SVIs.',
    ],
    devices: [
      {
        name: 'SW1',
        role: 'Access Layer Switch',
        platform: 'Cisco Catalyst 9300',
        interfaces: ['Gi1/0/5 (PC + Phone)', 'Gi1/0/24 (Trunk to R1/DSW1)'],
      },
      {
        name: 'DSW1',
        role: 'Distribution Multilayer Switch',
        platform: 'Cisco Catalyst 9300',
        interfaces: ['Gi1/0/24 (Trunk to SW1)', 'Vlan10 (10.1.10.1/24)', 'Vlan20 (10.1.20.1/24)'],
      },
      {
        name: 'R1',
        role: 'Branch ROAS Router (Alternate)',
        platform: 'Cisco IOS-XE ISR 4331',
        interfaces: ['Gi0/0 (Trunk)', 'Gi0/0.10 (10.1.10.1/24)', 'Gi0/0.20 (10.1.20.1/24)', 'Gi0/0.999 (Native)'],
      },
      {
        name: 'PC1',
        role: 'Workstation behind IP Phone',
        platform: 'Endpoint Host',
        interfaces: ['eth0 (10.1.10.50/24, GW 10.1.10.1)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create VLANs & Set VTP Transparent Mode',
        instruction:
          'Configure VTP mode transparent on SW1 and DSW1, then create VLANs 10 (USERS), 20 (SERVERS), 150 (VOICE), and 999 (NATIVE_UNUSED).',
        cliHint: 'vtp mode transparent && vlan 10,20,150,999',
        verificationCommand: 'show vlan brief',
        expectedResult:
          'VLANs 10, 20, 150, and 999 appear in active state on both SW1 and DSW1, and VTP revision remains 0.',
      },
      {
        stepNumber: 2,
        title: 'Configure Access & Voice Port',
        instruction:
          'Assign SW1 Gi1/0/5 to static access mode in VLAN 10 with auxiliary voice VLAN 150.',
        cliHint: 'switchport mode access -> access vlan 10 -> voice vlan 150',
        verificationCommand: 'show interfaces Gi1/0/5 switchport',
        expectedResult:
          'Operational Mode is static access, DTP is Off, Access Mode VLAN is 10, and Voice VLAN is 150.',
      },
      {
        stepNumber: 3,
        title: 'Bring Up Hardened 802.1Q Trunk',
        instruction:
          'Configure Gi1/0/24 on SW1 and DSW1 as static trunks with native VLAN 999, allowed list 10,20,150,999, and `switchport nonegotiate`.',
        cliHint: 'switchport mode trunk -> native vlan 999 -> allowed vlan 10,20,150,999 -> nonegotiate',
        verificationCommand: 'show interfaces trunk',
        expectedResult:
          'Mode is `on`, encapsulation is `802.1q`, native VLAN is 999, and all four VLANs appear in all three output sections.',
      },
      {
        stepNumber: 4,
        title: 'Enable Inter-VLAN Routing via SVIs or ROAS',
        instruction:
          'On DSW1 enable `ip routing` and create SVI Vlan10 (`10.1.10.1/24`) and Vlan20 (`10.1.20.1/24`) with `no shutdown` (or configure `Gi0/0.10`/`.20`/`.999` on R1).',
        cliHint: 'ip routing -> interface vlan 10 -> ip address 10.1.10.1 255.255.255.0',
        verificationCommand: 'show ip interface brief',
        expectedResult:
          'Both SVIs (or ROAS subinterfaces) report status/protocol `up/up` and PC1 pings 10.1.20.1 and server 10.1.20.10.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          'After adding new VLAN 30 to the trunk uplink using `switchport trunk allowed vlan 30`, all users in VLAN 10 and 20 immediately lose connectivity.',
        rootCause:
          'Omitting the `add` keyword overwrote the allowed VLAN list with VLAN 30 alone.',
        fix: 'Run `switchport trunk allowed vlan add 10,20,150,999` immediately and confirm all VLANs appear in `show interfaces trunk`.',
      },
      {
        symptom:
          'CDP logs `%CDP-4-NATIVE_VLAN_MISMATCH` on Gi1/0/24 and VLAN 999 traffic leaks unexpectedly.',
        rootCause:
          'SW1 set `switchport trunk native vlan 999` while the remote peer remained on default native VLAN 1.',
        fix: 'Configure `switchport trunk native vlan 999` on the remote trunk port (and add `native` on the ROAS subinterface if applicable).',
      },
      {
        symptom:
          'DSW1 `interface vlan 20` displays `up/down` even after running `no shutdown` and creating VLAN 20.',
        rootCause:
          'No active Layer 2 access port or STP-forwarding trunk currently carries VLAN 20 on DSW1.',
        fix: 'Assign an active access port to VLAN 20 or add VLAN 20 to an active forwarding trunk uplink (`show interfaces trunk`).',
      },
    ],
  },
};
