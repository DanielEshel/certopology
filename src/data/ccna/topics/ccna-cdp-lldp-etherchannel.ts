import type { Topic } from '@/types/curriculum';

export const ccnaCdpLldpEtherchannelTopic: Topic = {
  id: 'ccna-cdp-lldp-etherchannel',
  certId: 'ccna-200-301',
  domainId: 'ccna-d2',
  blueprintCode: '2.2',
  title: 'CDP/LLDP Neighbor Discovery & L2/L3 EtherChannel',
  subtitle:
    'Link-Local Discovery Protocols (CDP & IEEE 802.1AB LLDP), LACP/PAgP/Static Bundling, Compatibility Checks & Hash-Based Load Balancing',
  summary:
    'Master Layer 2 neighbor discovery and link aggregation on Cisco IOS-XE switches: CDP multicast frames and timers versus vendor-neutral IEEE 802.1AB LLDP TLVs, global and per-interface controls, Layer 2 and Layer 3 EtherChannel bundling with LACP (802.3ad/802.1AX), PAgP, and static on mode, member compatibility checks, LACP active/standby election, and flow-based load balancing.',
  difficulty: 'Intermediate',
  estimatedMinutes: 50,
  protocolTags: ['Switching', 'EtherChannel', 'Fundamentals', 'Troubleshooting'],
  rfcReferences: ['IEEE 802.1AB', 'IEEE 802.3ad', 'IEEE 802.1AX'],
  officialDocs: [
    {
      title: 'Layer 2 Configuration Guide, Cisco IOS XE 17 — Configuring CDP and LLDP',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/b_179_9300_cg/configuring_cdp.html',
      note: 'Covers global and per-interface CDP/LLDP activation, timers, holdtime, and TLV transmission behavior.',
    },
    {
      title: 'Layer 2 Configuration Guide, Cisco IOS XE 17 — Configuring EtherChannel',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/lyr2/b_179_lyr2_9300_cg/configuring_etherchannel.html',
      note: 'Reference for L2/L3 Port-channel creation, LACP, PAgP, compatibility rules, and load-balancing hashes.',
    },
    {
      title: 'EtherChannel Load-Balancing TechNote',
      source: 'Cisco TechNote',
      url: 'https://www.cisco.com/c/en/us/support/docs/lan-switching/etherchannel/12023-4.html',
      note: 'Explains XOR hash inputs, polarization risks, and per-flow forwarding across bundled links.',
    },
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Exam Topics 2.3 and 2.4 cover Layer 2 discovery protocols (CDP/LLDP) and L2/L3 EtherChannel (LACP).',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Access Switch (Catalyst 9200 / 2960-X)',
      roleInDomain: 'Connects endpoints, IP phones, and access points while aggregating dual uplinks to the distribution layer.',
      protocolExchange: 'Exchanges CDP/LLDP TLVs for voice VLAN and PoE negotiation and runs LACP `active` across uplink trunks.',
      failureImpact: 'Misconfigured trunk VLANs or mismatched `on` versus `active` EtherChannel modes trigger `err-disabled` states and isolate access VLANs.',
    },
    {
      equipmentType: 'Distribution L3 Switch (Catalyst 9300 / 9500)',
      roleInDomain: 'Terminates redundant L2 EtherChannel uplinks from access switches and L3 EtherChannels between peer distribution cores.',
      protocolExchange: 'Advertises platform and management IP via CDP/LLDP, aggregates L2/L3 Port-channels, and computes hardware hash buckets.',
      failureImpact: 'Suboptimal default load-balance hashing (for example `src-mac` on routed traffic) pins all server flows onto a single physical link.',
    },
    {
      equipmentType: 'IP Phone / Wireless Access Point',
      roleInDomain: 'Relies on link-local discovery to learn its voice VLAN, PoE budget, and switchport identity before booting.',
      protocolExchange: 'Exchanges CDP or LLDP/LLDP-MED TLVs on the access port using `01:00:0c:cc:cc:cc` or `01:80:c2:00:00:0e`.',
      failureImpact: 'Disabling both CDP and LLDP globally drops auxiliary voice VLAN assignment and causes IP phones to negotiate lower PoE power.',
    },
    {
      equipmentType: 'Non-Cisco Server / Firewall NIC Team',
      roleInDomain: 'Connects dual NICs into a single switch Port-channel for bandwidth aggregation and link failover.',
      protocolExchange: 'Speaks vendor-neutral LLDP (`0x88CC`) and IEEE 802.3ad/802.1AX LACP (`0x8809`); does not understand CDP or PAgP.',
      failureImpact: 'Configuring Cisco-proprietary PAgP toward a Linux bond or firewall leaves ports unbundled (`I` standalone or `s` suspended).',
    },
  ],
  prerequisites: ['ccna-cabling-interfaces-switching', 'ccna-vlans-trunking'],
  relatedTopicIds: [
    'ccna-rstp-spanning-tree',
    'ccna-layer2-wireless-security',
    'ccna-snmp-syslog-qos-mgmt',
  ],
  sections: [
    {
      id: 'ccna-cdp-lldp-etherchannel-s1',
      heading: 'Layer 2 Discovery Fundamentals & CDP',
      summary:
        'Understand why link-local discovery exists, how Cisco Discovery Protocol operates on IOS-XE, and every field inside the CDPv2 header and TLV list.',
      content: [
        'Network operators need an automated way to verify physical cabling, remote interface names, management IP addresses, and native VLAN mismatches without relying on Layer 3 routing. This part introduces link-local Layer 2 discovery, covers Cisco Discovery Protocol (CDP) defaults and controls, and examines the CDPv2 wire header and TLV format.',
      ],
      lessons: [
        {
          id: 'ccna-cdp-lldp-etherchannel-s1-l1',
          heading: 'Why Link-Local Discovery Exists & Forwarding Scope',
          summary: 'Define Layer 2 link-local multicast discovery and explain why switches never forward discovery frames.',
          content: [
            'Neighbor discovery protocols operate strictly at Layer 2 between directly connected devices on the same physical or point-to-point link. Even if a router lacks IP addresses or routing protocols fail, adjacent interfaces can still exchange device hostnames, port identifiers, platform models, and capabilities to speed up topology mapping and troubleshooting.',
            'Both CDP and LLDP transmit frames to reserved link-local multicast MAC addresses (`01:00:0c:cc:cc:cc` for CDP and `01:80:c2:00:00:0e` for LLDP). Bridges and routers consume these frames at the local control plane and never flood them out other ports, ensuring each device learns only its immediate single-hop neighbor.',
          ],
          sequence: [
            {
              label: 'Local Advertisement Generation',
              detail: 'Each enabled interface builds a discovery frame containing its local hostname, port ID, capabilities, and management IP address.',
            },
            {
              label: 'Link-Local Multicast Transmission',
              detail: 'The switch transmits the frame to the reserved multicast MAC (`01:00:0c:cc:cc:cc` or `01:80:c2:00:00:0e`) without an IP or UDP header.',
            },
            {
              label: 'Neighbor Control-Plane Consumption',
              detail: 'The directly attached peer intercepts the frame, parses each TLV, and stores or refreshes an entry in its local neighbor table.',
            },
            {
              label: 'Holdtime Aging',
              detail: 'If no fresh advertisement arrives before the holdtime expires, the peer removes the neighbor entry automatically.',
            },
          ],
          callout: {
            type: 'best-practice',
            title: 'Disable Discovery on Untrusted External Ports',
            body: 'Because discovery frames advertise IOS-XE software versions, hardware models, and management IP addresses in cleartext, disable CDP and LLDP on ISP handoffs and untrusted public ports to reduce reconnaissance exposure.',
          },
          keyTakeaways: [
            'Discovery protocols operate directly over Layer 2 without requiring IP reachability.',
            'Reserved link-local multicast MACs prevent frames from crossing routers or being flooded across a switch.',
            'Neighbor tables refresh periodically and purge stale entries when the sender’s holdtime reaches zero.',
          ],
        },
        {
          id: 'ccna-cdp-lldp-etherchannel-s1-l2',
          heading: 'Cisco Discovery Protocol (CDP) Operation & Controls',
          summary: 'Master CDP default state, advertisement timer, holdtime, and global versus per-interface IOS-XE commands.',
          content: [
            'Cisco Discovery Protocol (CDP) is a Cisco-proprietary Layer 2 protocol enabled by default globally and on every supported interface on Cisco IOS-XE switches and routers. By default, an interface transmits a CDPv2 advertisement every `60` seconds and inserts a holdtime value of `180` seconds (three times the send interval) instructing neighbors how long to cache the entry.',
            'Administrators can tune timers globally with `cdp timer <5-254>` and `cdp holdtime <10-255>`. Disabling CDP globally with `no cdp run` shuts down the process across all interfaces, while `no cdp enable` suppresses CDP on a single interface without affecting other links. Running `cdp run` is mandatory before per-interface `cdp enable` can take effect.',
          ],
          comparisonTable: {
            headers: ['Control Scope', 'IOS-XE Command', 'Default on IOS-XE', 'Operational Effect'],
            rows: [
              ['Global Enable/Disable', '`cdp run` / `no cdp run`', 'Enabled globally', 'Starts or stops the CDP process across the entire switch or router.'],
              ['Interface Enable/Disable', '`cdp enable` / `no cdp enable`', 'Enabled per interface', 'Controls CDP transmit and receive on one interface (requires `cdp run`).'],
              ['Advertisement Timer', '`cdp timer <seconds>`', '`60` seconds', 'Sets how often CDP frames leave each enabled interface (`5`–`254` s).'],
              ['Holdtime Value', '`cdp holdtime <seconds>`', '`180` seconds', 'Value advertised to neighbors before aging out the entry (`10`–`255` s).'],
              ['Version 2 Support', '`cdp advertise-v2`', 'Enabled (CDPv2)', 'Includes native VLAN, duplex, and VTP domain mismatch TLVs.'],
            ],
          },
          keyTakeaways: [
            'CDP defaults on IOS-XE are globally enabled, `60` s advertisement timer, and `180` s holdtime.',
            'Notice that the holdtime is carried inside the outgoing frame, so the receiver honors the sender’s advertised holdtime.',
            'Use `no cdp enable` on individual external links when internal switches still rely on CDP for IP phones or APs.',
          ],
        },
        {
          id: 'ccna-cdp-lldp-etherchannel-s1-l3',
          heading: 'CDPv2 Wire Encapsulation & TLV Header Format',
          summary: 'Read the IEEE 802.3/LLC/SNAP encapsulation, 4-byte CDP header, and Type-Length-Value payload structure.',
          content: [
            'Unlike standard Ethernet II protocols, CDP uses an IEEE 802.3 Length header followed by an LLC header (`DSAP 0xAA`, `SSAP 0xAA`, `Control 0x03`) and a SNAP header carrying Cisco’s OUI (`0x00000C`) and Protocol ID (`0x2000`). The CDP payload begins with a fixed 4-byte header followed by a variable sequence of Type-Length-Value (TLV) records.',
            'Each CDP TLV uses a 16-bit Type, a 16-bit Length covering the entire TLV including its 4-byte header, and a variable Value field. CDPv2 added mismatch-detection TLVs—most notably Native VLAN (`0x000A`) and Duplex (`0x000B`)—enabling IOS-XE to print console warnings whenever two connected trunk or access ports disagree.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-cdp-tlv-header',
              title: 'CDPv2 Fixed Header & TLV Entry Format',
              subtitle: 'Link-local multicast 01:00:0c:cc:cc:cc carrying the 4-byte CDP header followed by 4-byte-header TLV records',
              encapsulationStack: [
                'IEEE 802.3 Length Header (14 B, dst 01:00:0c:cc:cc:cc)',
                'LLC (DSAP 0xAA, SSAP 0xAA, Control 0x03)',
                'SNAP (OUI 0x00000C, PID 0x2000)',
                'CDP Header (4 B) & TLV List',
              ],
              totalOverheadBytes: '4 bytes fixed header + 4 bytes per TLV entry (plus LLC/SNAP 8 B)',
              fields: [
                {
                  name: 'Version',
                  bits: '8 bits',
                  offset: 'Byte 0',
                  valueExample: '0x02 (CDPv2)',
                  description: 'CDP protocol version (`0x01` for legacy CDPv1, `0x02` for CDPv2). CDPv2 enables native VLAN, duplex, and VTP domain mismatch reporting.',
                  colorTone: 'blue',
                },
                {
                  name: 'TTL (Holdtime)',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '180 (0xB4)',
                  description: 'Holdtime in seconds (`10`–`255`) telling the receiving neighbor how long to retain this entry if no new frame arrives.',
                  colorTone: 'amber',
                },
                {
                  name: 'Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '0xA34F',
                  description: 'Standard one’s-complement checksum calculated across the entire CDP header and all TLVs. Receivers silently drop frames with an invalid checksum.',
                  colorTone: 'rose',
                },
                {
                  name: 'TLV Type',
                  bits: '16 bits',
                  offset: 'TLV Bytes 0–1',
                  valueExample: '0x0001 (Device ID)',
                  description: 'Identifies the attribute: `0x0001` Device ID, `0x0002` Addresses, `0x0003` Port ID, `0x0004` Capabilities, `0x0005` Software Version, `0x0006` Platform, `0x000A` Native VLAN, `0x000B` Duplex, `0x0016` Management Address.',
                  colorTone: 'violet',
                },
                {
                  name: 'TLV Length',
                  bits: '16 bits',
                  offset: 'TLV Bytes 2–3',
                  valueExample: '14 (4 B hdr + 10 B val)',
                  description: 'Total length in octets of this TLV including the 2-byte Type and 2-byte Length fields (minimum legal value is `4`). Receivers advance by `Length` to skip unknown TLVs.',
                  colorTone: 'cyan',
                },
                {
                  name: 'TLV Value',
                  bits: 'Variable',
                  offset: 'TLV Byte 4..',
                  valueExample: 'Dist-SW1',
                  description: 'Encoded payload matching `TLV Type`—for example ASCII hostname, interface name (`GigabitEthernet1/0/1`), 32-bit capability mask (`0x00000029`), 16-bit native VLAN ID, or 1-byte duplex flag (`0x00` half, `0x01` full).',
                  colorTone: 'emerald',
                },
              ],
            },
          ],
          callout: {
            type: 'exam-trap',
            title: 'CDP Length Includes the 4-Byte TLV Header',
            body: 'When reading packet captures, remember that the CDP `TLV Length` counts the Type (2 B) and Length (2 B) bytes alongside the Value. A Device ID string of 8 ASCII characters yields a `TLV Length` of `12`, not `8`.',
          },
          keyTakeaways: [
            'CDP rides inside IEEE 802.3 + LLC/SNAP using OUI `0x00000C` and PID `0x2000`.',
            'CDPv2 `0x000A` (Native VLAN) and `0x000B` (Duplex) TLVs power IOS-XE mismatch syslog alerts.',
            'Unknown TLV types are skipped cleanly by advancing the byte offset by `TLV Length`.',
          ],
        },
      ],
      equipmentDiagram: {
        id: 'ccna-discovery-etherchannel-diagram',
        title: 'Access-to-Distribution Discovery & L2/L3 EtherChannel Topology',
        caption: 'Access-SW1 exchanges CDP/LLDP with phones and uplinks over an L2 LACP trunk (Po1); Dist-SW1 and Dist-SW2 run an L3 LACP routed bundle (Po10) and LLDP with servers.',
        nodes: [
          { id: 'phone', label: 'IP Phone / AP', role: 'CDP / LLDP-MED Client', x: 86, y: 54, tone: 'cyan' },
          { id: 'acc', label: 'Access-SW1', role: 'L2 Switch (Po1 Trunk)', x: 256, y: 130, tone: 'blue' },
          { id: 'srv', label: 'Linux Server', role: 'LLDP + 802.3ad Bond', x: 86, y: 206, tone: 'zinc' },
          { id: 'd1', label: 'Dist-SW1', role: 'L3 Switch (Po1 / Po10)', x: 432, y: 54, tone: 'emerald' },
          { id: 'd2', label: 'Dist-SW2', role: 'L3 Switch (Po10 Peer)', x: 594, y: 130, tone: 'violet' },
        ],
        links: [
          { fromId: 'phone', toId: 'acc', label: 'Voice VLAN & PoE TLV', protocol: 'CDP / LLDP', bidirectional: true },
          { fromId: 'srv', toId: 'acc', label: 'No CDP; LLDP Only', protocol: 'LLDP (0x88CC)', bidirectional: true },
          { fromId: 'acc', toId: 'd1', label: 'L2 Trunk Po1 (active)', protocol: 'LACP (0x8809)', bidirectional: true },
          { fromId: 'd1', toId: 'd2', label: 'L3 Routed Po10 (/30)', protocol: 'LACP + IPv4', bidirectional: true },
          { fromId: 'd1', toId: 'acc', label: 'Native VLAN & Duplex', protocol: 'CDPv2 (PID 0x2000)' },
        ],
      },
      keyTakeaways: [
        'Link-local discovery maps neighbors strictly at Layer 2 using reserved multicast MAC addresses.',
        'CDP is enabled by default on IOS-XE (`60` s timer, `180` s holdtime) and uses `01:00:0c:cc:cc:cc` with LLC/SNAP.',
        'CDPv2 carries 16-bit Type / 16-bit Length TLVs for platform, capabilities, management IP, native VLAN, and duplex.',
      ],
    },
    {
      id: 'ccna-cdp-lldp-etherchannel-s2',
      heading: 'IEEE 802.1AB LLDP Operation & Comparison',
      summary:
        'Learn the vendor-neutral IEEE 802.1AB LLDPDU mandatory TLV sequence, compact 7+9 bit TLV header, directional IOS-XE commands, and key differences from CDP.',
      content: [
        'Multi-vendor campuses containing Cisco switches, Linux servers, VoIP handsets, and non-Cisco firewalls cannot rely on proprietary CDP. This part examines IEEE 802.1AB Link Layer Discovery Protocol (LLDP), its compact wire encoding, mandatory TLV ordering, and side-by-side behavioral differences against CDP.',
      ],
      lessons: [
        {
          id: 'ccna-cdp-lldp-etherchannel-s2-l1',
          heading: 'LLDPDU Frame Format & Mandatory TLVs',
          summary: 'Inspect Ethernet II EtherType 0x88CC, the 2-byte TLV header, and the required order of mandatory TLVs.',
          content: [
            'LLDP simplifies framing by using standard Ethernet II directly with EtherType `0x88CC`—no LLC or SNAP wrapper is required. By default on IOS-XE, frames go to the Nearest Bridge multicast MAC `01:80:c2:00:00:0e` (IEEE 802.1AB also defines `01:80:c2:00:00:03` for non-TPMR bridges and `01:80:c2:00:00:00` for customer bridges).',
            'Each LLDP TLV starts with a compact 2-byte header: a 7-bit `Type` (`0`–`127`) followed by a 9-bit `Length` (`0`–`511` bytes covering only the Value field, not the header). Every valid LLDPDU must place Chassis ID (`Type 1`), Port ID (`Type 2`), and TTL (`Type 3`) first in that exact order, append optional TLVs, and finish with End of LLDPDU (`Type 0`).',
          ],
          headerDiagrams: [
            {
              id: 'ccna-lldpdu-mandatory-tlvs',
              title: 'IEEE 802.1AB LLDPDU Mandatory TLV Structure',
              subtitle: 'Ethernet II (EtherType 0x88CC) carrying 7-bit Type / 9-bit Length TLVs in strict mandatory sequence',
              encapsulationStack: [
                'Ethernet II (EtherType 0x88CC, dst 01:80:c2:00:00:0e)',
                'LLDPDU (Mandatory + Optional TLVs)',
              ],
              totalOverheadBytes: '2 bytes per TLV header (plus 2-byte End of LLDPDU sentinel)',
              fields: [
                {
                  name: 'TLV Type',
                  bits: '7 bits',
                  offset: 'TLV Byte 0, bits 0–6',
                  valueExample: '1 (Chassis ID)',
                  description: 'Identifies the TLV type (`0`–`127`) inside every TLV’s 2-byte header. Mandatory types are `1`, `2`, `3`, and `0`; optional standard types are `4`–`8` and org-specific `127`.',
                  colorTone: 'violet',
                },
                {
                  name: 'TLV Info String Length',
                  bits: '9 bits',
                  offset: 'TLV Byte 0 bit 7 – Byte 1',
                  valueExample: '7 (bytes of value)',
                  description: 'Length in octets of the Information String only (`0`–`511`), excluding the 2-byte TLV header itself—unlike CDP where Length includes the header.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Chassis ID TLV (Type 1)',
                  bits: '16 bits hdr + 8-bit subtype + var',
                  offset: 'First TLV (LLDPDU Byte 0)',
                  valueExample: 'Subtype 4: 00:1a:2b:3c:4d:00',
                  description: 'Mandatory first TLV identifying the sending device. Subtype `4` carries a MAC address; subtype `5` carries a network address; subtype `7` carries a locally assigned name.',
                  colorTone: 'blue',
                },
                {
                  name: 'Port ID TLV (Type 2)',
                  bits: '16 bits hdr + 8-bit subtype + var',
                  offset: 'Second TLV (mandatory)',
                  valueExample: 'Subtype 5: Gi1/0/1',
                  description: 'Mandatory second TLV identifying the egress port on the sender. Subtype `5` encodes the interface name (such as `Gi1/0/1`), while subtype `3` uses the port MAC address.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Time To Live TLV (Type 3)',
                  bits: '16 bits hdr + 16-bit TTL',
                  offset: 'Third TLV (mandatory)',
                  valueExample: '120 (0x0078)',
                  description: 'Mandatory third TLV specifying seconds (`0`–`65535`) the neighbor caches this LLDPDU. Default on IOS-XE is `120` s. A TTL of `0` acts as a shutdown frame forcing immediate deletion.',
                  colorTone: 'amber',
                },
                {
                  name: 'Optional TLVs (Types 4–8, 127)',
                  bits: 'Variable (0 or more TLVs)',
                  offset: 'After TTL TLV',
                  valueExample: 'Type 5: Dist-SW1',
                  description: 'Port Description (`4`), System Name (`5`), System Description (`6`), System Capabilities (`7`), Management Address (`8`), and Org-Specific (`127`, such as LLDP-MED voice VLAN and PoE).',
                  colorTone: 'zinc',
                },
                {
                  name: 'End of LLDPDU TLV (Type 0)',
                  bits: '16 bits (Length = 0)',
                  offset: 'Last TLV (mandatory)',
                  valueExample: '0x0000',
                  description: 'Two zero bytes (`Type 0`, `Length 0`) terminating the LLDPDU. Receivers stop parsing when encountering this sentinel and discard malformed frames missing mandatory TLVs.',
                  colorTone: 'rose',
                },
              ],
            },
          ],
          callout: {
            type: 'rfc-note',
            title: 'CDP vs. LLDP Length Accounting Difference',
            body: 'In CDP, `TLV Length` includes the 4-byte TLV header. In IEEE 802.1AB LLDP, the 9-bit `Length` counts strictly the payload bytes following the 2-byte TLV header, so End of LLDPDU carries `Length = 0`.',
          },
          keyTakeaways: [
            'LLDP rides directly inside Ethernet II with EtherType `0x88CC` and destination MAC `01:80:c2:00:00:0e`.',
            'Every LLDPDU begins with Chassis ID (`1`), Port ID (`2`), and TTL (`3`) and terminates with End of LLDPDU (`0`).',
            'Sending a shutdown LLDPDU with `TTL = 0` purges the neighbor cache entry instantly without waiting `120` seconds.',
          ],
        },
        {
          id: 'ccna-cdp-lldp-etherchannel-s2-l2',
          heading: 'LLDP Timers, Directional Control & CDP Comparison',
          summary: 'Configure global and per-interface LLDP transmit/receive directions and compare every key parameter against CDP.',
          content: [
            'On Cisco IOS-XE, LLDP is disabled globally by default and must be activated with `lldp run`. Once enabled globally, both `lldp transmit` and `lldp receive` turn on across switchports, allowing you to disable one direction independently (for example, `no lldp receive` on an edge port) while still broadcasting inventory details or vice versa.',
            'Default IOS-XE LLDP timers advertise every `30` seconds (`lldp timer 30`) with a holdtime of `120` seconds (`lldp holdtime 120`, four times the timer) and a `2`-second reinitialization delay (`lldp reinit 2`). Notice that LLDP holdtime (`120` s) is sent inside the `TTL` TLV, giving faster neighbor detection than CDP’s `60` s / `180` s defaults.',
          ],
          comparisonTable: {
            headers: ['Attribute', 'CDP (CDPv2)', 'LLDP (IEEE 802.1AB)'],
            rows: [
              ['Standard / Vendor', 'Cisco proprietary', 'Open IEEE 802.1AB standard'],
              ['Default IOS-XE State', 'Enabled globally & per interface', 'Disabled globally (`lldp run` required)'],
              ['Multicast Dst MAC', '`01:00:0c:cc:cc:cc`', '`01:80:c2:00:00:0e` (Nearest Bridge)'],
              ['Encapsulation', 'IEEE 802.3 + LLC/SNAP (PID `0x2000`)', 'Ethernet II (`EtherType 0x88CC`)'],
              ['Default Timer / Holdtime', '`60` s / `180` s', '`30` s / `120` s (reinit delay `2` s)'],
              ['Per-Interface Control', '`cdp enable` / `no cdp enable` (both directions)', 'Separate `lldp transmit` & `lldp receive`'],
              ['Voice / PoE Extension', 'Built-in CDPv2 TLVs', 'LLDP-MED (Org-Specific TLV `127`)'],
            ],
          },
          keyTakeaways: [
            'LLDP requires `lldp run` globally and supports independent `lldp transmit` and `lldp receive` controls.',
            'Default timers are `30` s / `120` s for LLDP versus `60` s / `180` s for CDP.',
            'Both protocols can run concurrently on the same interface to support mixed Cisco and third-party devices.',
          ],
        },
      ],
      keyTakeaways: [
        'LLDP uses Ethernet II (`0x88CC`) and `01:80:c2:00:00:0e` with a compact 7-bit Type / 9-bit Length header.',
        'Mandatory LLDPDU order is Chassis ID (`1`), Port ID (`2`), TTL (`3`), optional TLVs, and End (`0`).',
        'LLDP is disabled by default on IOS-XE, uses `30` s / `120` s timers, and separates transmit from receive.',
      ],
    },
    {
      id: 'ccna-cdp-lldp-etherchannel-s3',
      heading: 'EtherChannel Architecture & Negotiation Protocols',
      summary:
        'Explore logical Port-channel bundling for L2 and L3 links, dissect the IEEE 802.3ad/802.1AX LACPDU header, and compare LACP, PAgP, and static modes.',
      content: [
        'Parallel physical links between switches normally force Spanning Tree Protocol (STP) to block all redundant paths except one to prevent Layer 2 loops. EtherChannel aggregates multiple physical links into one logical `Port-channel` interface so STP sees a single link, increasing aggregate bandwidth while delivering sub-second link failover. This part covers L2/L3 architecture, LACP wire signaling, PAgP, and static bundling.',
      ],
      lessons: [
        {
          id: 'ccna-cdp-lldp-etherchannel-s3-l1',
          heading: 'Bundling Fundamentals: L2 vs. L3 EtherChannel',
          summary: 'Contrast switched Layer 2 Port-channels with routed Layer 3 Port-channels on Catalyst switches.',
          content: [
            'An EtherChannel presents up to eight active physical links as one logical interface called a `Port-channel` (for example, `Port-channel1`). In a Layer 2 EtherChannel, STP computes a single cost and port role for the bundle rather than blocking individual members, and changes applied to `interface Port-channel1` propagate down to member ports.',
            'In a Layer 3 EtherChannel, both the physical member ports and the `Port-channel` run `no switchport` so the bundle acts as a routed point-to-point link between distribution or core switches. Only the logical `Port-channel` interface receives the IPv4/IPv6 address—physical members must never carry IP addresses individually.',
          ],
          comparisonTable: {
            headers: ['Property', 'Layer 2 EtherChannel', 'Layer 3 EtherChannel'],
            rows: [
              ['Switchport State', '`switchport` (access or trunk)', '`no switchport` on members & Port-channel'],
              ['IP Addressing', 'None on Port-channel (use SVIs for VLANs)', 'IPv4/IPv6 assigned on `interface Port-channel<n>`'],
              ['STP Participation', 'Participates as one logical bridge port', 'Exempt from STP (routed Layer 3 link)'],
              ['Typical Placement', 'Access-to-Distribution trunks, servers', 'Distribution-to-Core or peer routed links'],
              ['IOS-XE Config Order', 'Set matching VLAN/trunk, then `channel-group`', 'Set `no switchport` on members before creating `Po` IP'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Apply L2/L3 Attributes Consistently via Port-channel',
            body: 'Before adding an active physical port to a `channel-group`, ensure its speed, duplex, and `switchport` state match. Once bundled in Layer 2, modify trunk encapsulation, allowed VLANs, and native VLAN on `interface Port-channel<n>` so IOS-XE pushes settings uniformly to every member.',
          },
          keyTakeaways: [
            'EtherChannel turns parallel links into one logical `Port-channel`, keeping STP from blocking redundant uplinks.',
            'Layer 3 EtherChannels require `no switchport` on both member ports and the logical `Port-channel` with the IP on `Po<n>` only.',
            'Consistent configuration on the logical interface prevents accidental single-link suspension.',
          ],
        },
        {
          id: 'ccna-cdp-lldp-etherchannel-s3-l2',
          heading: 'LACP (IEEE 802.3ad / 802.1AX) & LACPDU Structure',
          summary: 'Examine standard LACP negotiation, Slow Protocol encapsulation, and the 110-byte LACPDU Actor/Partner/Collector layout.',
          content: [
            'Link Aggregation Control Protocol (LACP), originally defined in IEEE 802.3ad and later moved into IEEE 802.1AX, is the open-standard negotiation protocol for EtherChannel across Cisco and third-party gear. LACP exchanges Link Aggregation Control Protocol Data Units (LACPDUs) over Ethernet II (`EtherType 0x8809`) to destination multicast MAC `01:80:c2:00:00:02` (Slow Protocols).',
            'Each LACPDU is `110` bytes (`124` bytes with the Ethernet II header, `128` bytes including FCS) and carries Subtype `0x01`, Version `0x01`, and four TLVs: Actor Information (local sender state), Partner Information (what the sender last heard from its peer), Collector Information (maximum frame delay), and Terminator (`0x0000`) followed by 50 zero bytes of padding.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-lacpdu-header',
              title: 'IEEE 802.1AX LACPDU Payload (110 Bytes, EtherType 0x8809)',
              subtitle: 'Slow Protocol subtype 0x01 sent to 01:80:c2:00:00:02 carrying Actor, Partner, Collector, and Terminator TLVs',
              encapsulationStack: [
                'Ethernet II (EtherType 0x8809, dst 01:80:c2:00:00:02)',
                'LACPDU Payload (110 B; 124 B w/ L2 hdr, 128 B w/ FCS)',
              ],
              totalOverheadBytes: '110 bytes LACPDU payload (128 bytes total Ethernet frame including FCS)',
              fields: [
                {
                  name: 'Subtype',
                  bits: '8 bits',
                  offset: 'Byte 0',
                  valueExample: '0x01 (LACP)',
                  description: 'IEEE 802.3 Slow Protocols subtype (`0x01` = LACP, `0x02` = Marker Protocol). Switches drop frames with unrecognized subtypes.',
                  colorTone: 'blue',
                },
                {
                  name: 'Version Number',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '0x01',
                  description: 'LACP protocol version (`0x01`). Ensures both ends parse the Actor and Partner TLV structures identically.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Actor TLV Header',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: 'Type 0x01, Len 0x14 (20 B)',
                  description: 'Identifies the Actor Information TLV (`0x01`) covering the sender’s own identity, key, port, and state flags (`20` bytes total).',
                  colorTone: 'violet',
                },
                {
                  name: 'Actor System Priority & MAC',
                  bits: '64 bits',
                  offset: 'Bytes 4–11',
                  valueExample: '32768 : 00:1a:2b:3c:4d:00',
                  description: '16-bit System Priority (`Bytes 4–5`, default `32768`) concatenated with 48-bit System MAC (`Bytes 6–11`). Lowest System ID elects the master switch for standby decisions.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Actor Key',
                  bits: '16 bits',
                  offset: 'Bytes 12–13',
                  valueExample: '0x0001',
                  description: 'Operational key representing the local Port-channel group, speed, and duplex compatibility. Ports sharing a Key can aggregate together.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Actor Port Priority & Port',
                  bits: '32 bits',
                  offset: 'Bytes 14–17',
                  valueExample: '32768 : 0x0001',
                  description: '16-bit Port Priority (`Bytes 14–15`, default `32768`) plus 16-bit Port Number (`Bytes 16–17`). Breaks ties when more than 8 links exist in one channel.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Actor State Flags',
                  bits: '8 bits',
                  offset: 'Byte 18',
                  valueExample: '0x3D (0011 1101)',
                  description: 'Bit 0 `LACP_Activity` (`1` active), bit 1 `LACP_Timeout` (`0` slow 30s / `1` fast 1s), bit 2 `Aggregation`, bit 3 `Synchronization`, bit 4 `Collecting`, bit 5 `Distributing`, bit 6 `Defaulted`, bit 7 `Expired`.',
                  colorTone: 'amber',
                },
                {
                  name: 'Actor Reserved',
                  bits: '24 bits',
                  offset: 'Bytes 19–21',
                  valueExample: '0x000000',
                  description: 'Three reserved padding bytes set to zero to align the Actor TLV to 20 bytes.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Partner Information TLV',
                  bits: '160 bits (20 B)',
                  offset: 'Bytes 22–41',
                  valueExample: 'Type 0x02, Len 0x14 (20 B)',
                  description: 'Echoes the peer’s System Priority, System MAC, Key, Port Priority, Port Number, State byte, and 3 reserved bytes so the peer confirms two-way agreement.',
                  colorTone: 'violet',
                },
                {
                  name: 'Collector Information TLV',
                  bits: '128 bits (16 B)',
                  offset: 'Bytes 42–57',
                  valueExample: 'Type 0x03, Len 0x10, Delay 0',
                  description: 'Contains Type `0x03`, Length `0x10` (`16`), 16-bit Collector Max Delay in 10-microsecond units (`Bytes 44–45`), and 12 reserved zero bytes (`Bytes 46–57`).',
                  colorTone: 'cyan',
                },
                {
                  name: 'Terminator TLV',
                  bits: '16 bits (2 B)',
                  offset: 'Bytes 58–59',
                  valueExample: '0x0000',
                  description: 'Type `0x00`, Length `0x00` marking the end of meaningful LACP TLVs.',
                  colorTone: 'rose',
                },
                {
                  name: 'Reserved Padding',
                  bits: '400 bits (50 B)',
                  offset: 'Bytes 60–109',
                  valueExample: 'All zeros',
                  description: 'Fifty zero bytes padding the LACPDU payload to 110 bytes so the full Ethernet frame measures 128 bytes with FCS.',
                  colorTone: 'zinc',
                },
              ],
            },
          ],
          keyTakeaways: [
            'LACP uses `EtherType 0x8809`, Slow Protocol subtype `0x01`, and multicast MAC `01:80:c2:00:00:02`.',
            'Echoing the peer’s parameters in the Partner TLV guarantees bidirectional consistency before setting `Collecting` and `Distributing`.',
            'Default IOS-XE LACP timeout is slow/long (`30` s tx, `90` s timeout); `lacp rate fast` changes it to `1` s tx and `3` s timeout.',
          ],
        },
        {
          id: 'ccna-cdp-lldp-etherchannel-s3-l3',
          heading: 'PAgP, Static On Mode & Negotiation Matrix',
          summary: 'Compare LACP, Cisco PAgP, and static unconditional bundling across every valid and invalid mode pairing.',
          content: [
            'Besides LACP (`active` and `passive`), Cisco IOS-XE supports legacy Cisco-proprietary Port Aggregation Protocol (PAgP, modes `desirable` and `auto`) and static unconditional EtherChannel (`on`). PAgP sends proprietary frames using `01:00:0c:cc:cc:cc` (SNAP PID `0x0104`) and supports up to `8` active links without hot-standby ports.',
            'Static `on` mode forces physical ports into a bundle immediately with zero protocol signaling. Never pair `on` with `active`, `passive`, `desirable`, or `auto`: the dynamic side waits for control frames that never arrive, either suspending the links or creating a blackhole/bridging loop if one side forces traffic onto a standalone port.',
          ],
          comparisonTable: {
            headers: ['Switch A Mode', 'Switch B Mode', 'Protocol', 'Forms Bundle?'],
            rows: [
              ['`active`', '`active`', 'LACP (802.1AX)', 'Yes (both initiate LACPDUs)'],
              ['`active`', '`passive`', 'LACP (802.1AX)', 'Yes (`active` initiates, `passive` replies)'],
              ['`passive`', '`passive`', 'LACP (802.1AX)', 'No (neither side sends first LACPDU)'],
              ['`desirable`', '`desirable`', 'PAgP (Cisco)', 'Yes (both initiate PAgP)'],
              ['`desirable`', '`auto`', 'PAgP (Cisco)', 'Yes (`desirable` initiates, `auto` replies)'],
              ['`auto`', '`auto`', 'PAgP (Cisco)', 'No (neither side initiates PAgP)'],
              ['`on`', '`on`', 'Static (none)', 'Yes (unconditional; no link safety check)'],
              ['`on`', '`active`/`passive`/`desirable`/`auto`', 'Mismatch', 'No (risk of suspended links or L2 loop)'],
            ],
          },
          keyTakeaways: [
            'Prefer LACP `active`/`active` in production for open-standard interoperability and miswiring protection.',
            '`passive`/`passive` and `auto`/`auto` both fail to negotiate because neither side initiates frames.',
            'Remember that `channel-group <n>` numbers are locally significant—`Po1` on Switch A can legally peer with `Po2` on Switch B.',
          ],
        },
      ],
      keyTakeaways: [
        'EtherChannel bundles physical ports into one logical `Port-channel`, supporting both L2 trunks/access and L3 routed links.',
        'LACP (`0x8809`) verifies bidirectional Partner TLV agreement using Actor State flags before forwarding.',
        'Never mix static `on` mode with dynamic LACP (`active`/`passive`) or PAgP (`desirable`/`auto`).',
      ],
    },
    {
      id: 'ccna-cdp-lldp-etherchannel-s4',
      heading: 'Compatibility Checks, Standby Links & Load Balancing',
      summary:
        'Understand every parameter checked before bundling, how LACP picks up to 8 active links from 16 candidates, and how hardware hashing distributes flows.',
      content: [
        'Negotiating LACP or PAgP packets is only half the requirement for a healthy bundle. This part covers the exact port compatibility checks Catalyst switches enforce before aggregating links, how LACP elects active versus hot-standby members, and how per-flow hashing spreads traffic across physical interfaces.',
      ],
      lessons: [
        {
          id: 'ccna-cdp-lldp-etherchannel-s4-l1',
          heading: 'Member Compatibility Checks & LACP Active/Standby Election',
          summary: 'List required matching port settings and trace LACP system/port priority tie-breaking for up to 16 links.',
          content: [
            'Every physical interface in a `Port-channel` must share identical operational attributes: speed, duplex, Layer 2 versus Layer 3 mode, access VLAN (if access), or trunk encapsulation (`dot1q`), native VLAN, and allowed VLAN list (if trunk). If one port disagrees, IOS-XE suspends or puts the mismatched port into `err-disabled` rather than corrupting forwarding.',
            'Classic Catalyst switches allow up to `16` LACP ports configured in one channel: `8` actively bundle (`P`) while up to `8` wait as hot standby (`H`). The switch with the lowest LACP System ID (16-bit `lacp system-priority`, default `32768`, plus base MAC) acts as master and decides which `8` links become active based on lowest LACP Port Priority (`lacp port-priority`, default `32768`) and port number.',
          ],
          sequence: [
            {
              label: 'Elect Master Switch (System ID)',
              detail: 'Switches compare 16-bit `lacp system-priority` (default `32768`) followed by base MAC address; the lowest System ID wins decision authority.',
            },
            {
              label: 'Verify Compatibility Attributes',
              detail: 'Each member is checked for matching speed, duplex, L2/L3 mode, access VLAN, trunk mode, native VLAN, and allowed VLAN list.',
            },
            {
              label: 'Rank Eligible Ports',
              detail: 'The master ranks its eligible ports by lowest `lacp port-priority` (default `32768`) and then lowest physical port number.',
            },
            {
              label: 'Assign Active & Hot-Standby Roles',
              detail: 'The top `8` links enter `bundled` (`P`) state; remaining compatible links enter `hot-standby` (`H`) state and take over instantly if an active link fails.',
            },
          ],
          keyTakeaways: [
            'Speed, duplex, access VLAN, trunking mode, native VLAN, and allowed VLAN list must match across every member.',
            'LACP hot-standby election is dictated by the switch with the lowest System ID (`system-priority` + MAC).',
            'Change `lacp system-priority` on the preferred master and `lacp port-priority` on that same switch to pick active links.',
          ],
        },
        {
          id: 'ccna-cdp-lldp-etherchannel-s4-l2',
          heading: 'Hash-Based Load Balancing & Flow Polarization',
          summary: 'Choose the right `port-channel load-balance` algorithm and understand why single flows use one physical link.',
          content: [
            'EtherChannel never performs round-robin per-packet load balancing across member links because variable queuing delays would reorder packets inside a TCP stream and degrade throughput. Instead, the switch ASIC runs a stateless hash over selected header fields (source/destination MAC, IPv4/IPv6 IP, and/or TCP/UDP ports) to select one physical link per flow.',
            'The global command `port-channel load-balance <method>` tunes hash inputs (defaults vary by Catalyst series, commonly `src-dst-ip` or `src-dst-mixed-ip-port` on Catalyst 9000 and `src-mac` on older Catalyst 2960s). Always pick inputs with high entropy: using `src-mac` on a routed link pins all traffic arriving from a single upstream router MAC onto one physical member.',
          ],
          comparisonTable: {
            headers: ['Hash Method', 'Header Inputs Hashed', 'Best Use Case', 'Polarization Risk'],
            rows: [
              ['`src-mac` / `dst-mac`', 'L2 MAC address only', 'Many local hosts on one L2 segment', 'High behind a router (all packets share router MAC)'],
              ['`src-dst-mac`', 'Both L2 MAC addresses', 'Server farms with many L2 peers', 'High if traffic traverses one L3 gateway'],
              ['`src-dst-ip`', 'L3 IPv4/IPv6 addresses', 'Campus uplinks with diverse client/server IPs', 'Moderate if one backup pair dominates traffic'],
              ['`src-dst-mixed-ip-port`', 'L3 IPs + L4 TCP/UDP ports', 'Best general Catalyst 9000 default', 'Lowest entropy risk across multi-session flows'],
            ],
          },
          callout: {
            type: 'architecture',
            title: 'Two 1 Gbps Links Do Not Equal One 2 Gbps TCP Flow',
            body: 'Because per-flow hashing locks all packets of a single TCP/UDP session to one physical interface, one file transfer over a 2 × 1 Gbps bundle peaks at 1 Gbps. Aggregate capacity reaches 2 Gbps only across multiple simultaneous flows whose hashes land on different links.',
          },
          keyTakeaways: [
            'Stateless per-flow hashing preserves packet order within TCP/UDP sessions at the cost of pinning any single flow to one link.',
            'Match `port-channel load-balance` to the fields that vary most (`src-dst-mixed-ip-port` or `src-dst-ip` across routed segments).',
            'Use `show etherchannel load-balance` and `test etherchannel load-balance` to verify which member carries a given flow.',
          ],
        },
      ],
      keyTakeaways: [
        'Mismatched speed, duplex, native VLAN, or allowed VLANs block aggregation and trigger suspension or `err-disabled`.',
        'LACP supports up to 8 active plus 8 hot-standby links using lowest System ID and Port Priority tie-breakers.',
        'Per-flow hashing prevents TCP reordering; choose high-entropy IP/port hashes rather than MAC-only hashes on routed uplinks.',
      ],
    },
    {
      id: 'ccna-cdp-lldp-etherchannel-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Interpret `show etherchannel summary` status flags, isolate CDP/LLDP neighbor gaps, and resolve the five most common deployment failures.',
      content: [
        'Layer 2 discovery gaps and broken EtherChannels typically stem from disabled global processes, asymmetric modes, or subtle VLAN/duplex mismatches. This final part walks through IOS-XE diagnostic flags and presents five concrete failure scenarios linked back to the mechanisms in Parts 1 through 4.',
      ],
      lessons: [
        {
          id: 'ccna-cdp-lldp-etherchannel-s5-l1',
          heading: 'Interpreting Discovery Tables & EtherChannel Flags',
          summary: 'Decode `show cdp neighbors detail`, `show lldp neighbors detail`, and `show etherchannel summary` flags.',
          content: [
            'Start neighbor verification with `show cdp neighbors` (or `show lldp neighbors`) to confirm local interface, holdtime countdown, and remote port ID. Switch to the `detail` variant whenever you need the peer’s management IP address, IOS-XE software release, native VLAN, or duplex advertisement for mismatch debugging (Parts 1 and 2).',
            'For EtherChannels, `show etherchannel summary` summarizes both the logical `Port-channel` flags and each member port flag. A healthy Layer 2 bundle shows `(SU)` on the Port-channel (`S` Layer 2, `U` in use) with `(P)` on every member; a healthy Layer 3 bundle shows `(RU)` (`R` Layer 3, `U` in use). Flags such as `(D)` down, `(I)` standalone, `(s)` suspended, or `(H)` hot-standby pinpoint the failure immediately.',
          ],
          comparisonTable: {
            headers: ['Flag', 'Applies To', 'Meaning', 'First Check'],
            rows: [
              ['`SU` / `RU`', 'Port-channel', 'Layer 2 (`S`) or Layer 3 (`R`) and in use (`U`)', 'Healthy bundle; verify member flags next.'],
              ['`SD` / `RD`', 'Port-channel', 'Layer 2 or Layer 3 bundle is down (`D`)', 'Check physical link state, `shutdown`, and member flags.'],
              ['`P`', 'Member port', 'Bundled in Port-channel', 'Healthy forwarding member.'],
              ['`H`', 'Member port', 'Hot-standby (LACP spare > 8 links)', 'Expected when > 8 links exist; check `lacp port-priority`.'],
              ['`I`', 'Member port', 'Stand-alone (not receiving peer LACPDUs/PAgP)', 'Verify peer `channel-group` mode (`active`/`passive`).'],
              ['`s`', 'Member port', 'Suspended (compatibility or protocol mismatch)', 'Compare speed, duplex, native VLAN, allowed VLANs.'],
            ],
          },
          keyTakeaways: [
            'Expect `Po1(SU)` with `(P)` members for L2 bundles and `Po10(RU)` with `(P)` members for L3 bundles.',
            'Member flag `(I)` points to missing negotiation packets; flag `(s)` points to mismatched attributes or mode conflicts.',
            'Use `detail` outputs in CDP and LLDP to inspect remote management IPs, native VLANs, and holdtime expiration.',
          ],
        },
        {
          id: 'ccna-cdp-lldp-etherchannel-s5-l2',
          heading: 'Safe Remediation & L2-to-L3 Migration Checks',
          summary: 'Recover err-disabled ports, reset misconfigured bundles cleanly, and verify load-balance distribution.',
          content: [
            'When a misconfiguration pushes a member into `err-disabled` (`PM_ERR_DISABLE` or `channel-misconfig`), check `show interfaces status err-disabled` and `show logging` to read the exact guard trigger before bouncing the interface. Fixing the mismatched trunk VLAN or mode on both peers first prevents the port from immediately re-entering `err-disabled`.',
            'When migrating an EtherChannel from Layer 2 to Layer 3, shutting down the member ports before executing `no switchport` avoids mismatched transient states. Always finish with `show etherchannel port-channel` and `show interfaces trunk` (or `show ip interface brief` for L3) to confirm that every intended member is bundled and carrying traffic.',
          ],
          keyTakeaways: [
            'Check `show interfaces status err-disabled` and syslog before running `shutdown` / `no shutdown`.',
            'Shut down member interfaces during L2-to-L3 conversion so no member stays in a conflicting switchport state.',
            'Validate both logical control-plane state (`show etherchannel summary`) and active VLAN/IP forwarding state.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Static `on` Paired with LACP `active` Err-Disables the Channel',
          triggerCondition: 'One switch configures `channel-group 1 mode on` while the peer configures `channel-group 1 mode active` (or `passive`/`desirable`/`auto`).',
          behavior: 'The dynamic peer receives no LACPDUs or PAgP frames and keeps links standalone (`I`) or suspended (`s`), while the `on` side transmits frames immediately, triggering `channel-misconfig` `err-disabled` protection or blackholing traffic (see Part 3).',
          remediation: 'Align both sides to `channel-group 1 mode active` (preferred) or `on` on both ends, then bounce err-disabled interfaces with `shutdown` and `no shutdown`.',
          relatedProtocol: 'LACP / Static EtherChannel (Part 3)',
        },
        {
          title: 'Both Ends Set to LACP `passive` or PAgP `auto`',
          triggerCondition: 'Switch A and Switch B both use `mode passive` (LACP) or both use `mode auto` (PAgP).',
          behavior: 'Neither switch initiates negotiation frames, leaving all member ports permanently in `(I)` stand-alone state and preventing the `Port-channel` from coming up (see Part 3).',
          remediation: 'Change at least one side—ideally both—to `mode active` (LACP) or `mode desirable` (PAgP) and verify `Po1(SU)` with `(P)` members.',
          relatedProtocol: 'LACP / PAgP (Part 3)',
        },
        {
          title: 'Trunk Allowed VLAN or Native VLAN Mismatch Suspends Members',
          triggerCondition: 'Adding a new VLAN or altering native VLAN on a physical member interface rather than `interface Port-channel1`.',
          behavior: 'The compatibility check detects divergent VLAN lists or native VLANs across members (see Part 4), dropping the inconsistent port into `(s)` suspended or `err-disabled` state while halving bundle capacity.',
          remediation: 'Apply identical `switchport trunk native vlan` and `switchport trunk allowed vlan` commands under `interface Port-channel1` and verify via `show run interface` on each member.',
          relatedProtocol: 'EtherChannel Compatibility (Part 4)',
        },
        {
          title: 'LLDP Shows Empty Neighbor Table on Cisco Switches',
          triggerCondition: 'Running `show lldp neighbors` on IOS-XE after cabling to a third-party switch without running `lldp run`.',
          behavior: 'Because LLDP defaults to globally disabled on Cisco IOS-XE (unlike CDP, see Part 2), the switch neither transmits `0x88CC` frames nor stores incoming LLDPDUs, returning zero neighbors.',
          remediation: 'Enable LLDP globally with `lldp run`, verify `lldp transmit` and `lldp receive` are active on the uplink, and confirm the remote peer also sends LLDP.',
          relatedProtocol: 'IEEE 802.1AB LLDP (Part 2)',
        },
        {
          title: 'MAC-Only Hash Polarizes All Routed Traffic onto One Link',
          triggerCondition: 'Leaving `port-channel load-balance src-mac` on an EtherChannel carrying inter-VLAN traffic from a single default gateway router.',
          behavior: 'Every packet routed by the gateway bears the same source MAC address, so the stateless hash selects one identical physical member for all flows (see Part 4) while peer links stay near zero utilization.',
          remediation: 'Switch the global hash method to `port-channel load-balance src-dst-mixed-ip-port` (or `src-dst-ip`) and verify distribution with `show interfaces` counters.',
          relatedProtocol: 'EtherChannel Load Balancing (Part 4)',
        },
      ],
      keyTakeaways: [
        'Decode `show etherchannel summary` flags (`SU`, `RU`, `P`, `H`, `I`, `s`) before touching configuration.',
        'Remember IOS-XE defaults: CDP is on globally, LLDP is off globally (`lldp run` needed).',
        'Verify both control-plane compatibility and load-balance entropy when links stay underutilized.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-show-cdp-detail',
      title: 'Inspect Detailed CDP Neighbors',
      mode: 'Privileged EXEC',
      syntax: 'show cdp neighbors [<interface>] detail',
      purpose:
        'Display management IP addresses, software versions, capabilities, native VLANs, and duplex settings reported by adjacent Cisco devices.',
      exampleConfig: `Access-SW1# show cdp neighbors GigabitEthernet1/0/24 detail`,
      sampleOutput: `-------------------------
Device ID: Dist-SW1.corp.local
Entry address(es):
  IP address: 10.10.99.2
Platform: cisco C9300-48P,  Capabilities: Router Switch IGMP
Interface: GigabitEthernet1/0/24,  Port ID (outgoing port): GigabitEthernet1/0/1
Holdtime : 158 sec
Version :
Cisco IOS Software [Bengaluru], Catalyst L3 Switch Software, Version 17.6.4
Native VLAN: 99
Duplex: full`,
      annotations: [
        {
          token: 'Entry address(es)',
          explanation: 'Management IP address learned from CDPv2 Addresses TLV (`0x0002`) or Management Address TLV (`0x0016`).',
        },
        {
          token: 'Holdtime : 158 sec',
          explanation: 'Seconds remaining before Access-SW1 ages out Dist-SW1 (counts down from the sender’s `180` s holdtime).',
        },
        {
          token: 'Native VLAN: 99',
          explanation: 'Reported by CDPv2 TLV `0x000A`; triggers a console mismatch warning if local native VLAN differs.',
        },
      ],
    },
    {
      id: 'cmd-ccna-show-lldp-detail',
      title: 'Inspect Detailed LLDP Neighbors',
      mode: 'Privileged EXEC',
      syntax: 'show lldp neighbors [<interface>] detail',
      purpose:
        'Verify IEEE 802.1AB Chassis ID, Port ID, TTL, system capabilities, and management addresses from multi-vendor peers.',
      exampleConfig: `Access-SW1# show lldp neighbors GigabitEthernet1/0/10 detail`,
      sampleOutput: `------------------------------------------------
Local Intf: Gi1/0/10
Chassis id: 5254.00ab.1234
Port id: eth0
Port Description: eth0
System Name: web-srv01.corp.local
Time remaining: 104 seconds
System Capabilities: B,W,R,S
Enabled Capabilities: S
Management Addresses:
    IP: 10.10.20.15`,
      annotations: [
        {
          token: 'Chassis id',
          explanation: 'Mandatory LLDPDU Type `1` TLV identifying the peer device (MAC address subtype `4`).',
        },
        {
          token: 'Port id',
          explanation: 'Mandatory LLDPDU Type `2` TLV showing the peer’s physical or logical port identifier.',
        },
        {
          token: 'Time remaining: 104 seconds',
          explanation: 'Countdown driven by mandatory LLDPDU Type `3` TTL TLV (`120` s default on IOS-XE).',
        },
      ],
    },
    {
      id: 'cmd-ccna-channel-group-lacp',
      title: 'Assign Member Interfaces to LACP EtherChannel',
      mode: 'Interface Config',
      syntax: 'channel-group <1-128> mode {active | passive | desirable | auto | on}',
      purpose:
        'Bind physical interfaces into a logical Port-channel using IEEE 802.1AX LACP active negotiation.',
      exampleConfig: `Access-SW1(config)# interface range GigabitEthernet1/0/23 - 24
Access-SW1(config-if-range)# description Uplink to Dist-SW1 Po1
Access-SW1(config-if-range)# switchport trunk encapsulation dot1q
Access-SW1(config-if-range)# switchport mode trunk
Access-SW1(config-if-range)# switchport trunk allowed vlan 10,20,99
Access-SW1(config-if-range)# channel-group 1 mode active`,
      sampleOutput: `Creating a port-channel interface Port-channel 1
%LINEPROTO-5-UPDOWN: Line protocol on Interface Port-channel1, changed state to up`,
      annotations: [
        {
          token: 'interface range',
          explanation: 'Ensures identical trunk, speed, and duplex settings across every bundled link simultaneously.',
        },
        {
          token: 'channel-group 1',
          explanation: 'Locally significant bundle number linking physical ports to `Port-channel1`.',
        },
        {
          token: 'mode active',
          explanation: 'Enables LACP and initiates LACPDUs unconditionally (`0x8809`).',
        },
      ],
    },
    {
      id: 'cmd-ccna-port-channel-l2-l3',
      title: 'Configure L2 Trunk or L3 Routed Port-channel',
      mode: 'Interface Config',
      syntax: 'interface Port-channel <number> (switchport | no switchport)',
      purpose:
        'Configure logical Layer 2 trunk parameters or routed Layer 3 IP addressing cleanly on the Port-channel interface.',
      exampleConfig: `! Layer 2 Trunk Port-channel
Access-SW1(config)# interface Port-channel1
Access-SW1(config-if)# switchport mode trunk
Access-SW1(config-if)# switchport trunk native vlan 99
Access-SW1(config-if)# switchport trunk allowed vlan 10,20,99

! Layer 3 Routed Port-channel (members already set to no switchport)
Dist-SW1(config)# interface range TenGigabitEthernet1/1/1 - 2
Dist-SW1(config-if-range)# no switchport
Dist-SW1(config-if-range)# channel-group 10 mode active
Dist-SW1(config)# interface Port-channel10
Dist-SW1(config-if)# no switchport
Dist-SW1(config-if)# ip address 10.255.12.1 255.255.255.252`,
      sampleOutput: `Dist-SW1# show ip interface brief | include Port-channel10
Port-channel10         10.255.12.1     YES manual up                    up`,
      annotations: [
        {
          token: 'switchport mode trunk',
          explanation: 'Configures the L2 bundle uniformly; IOS-XE propagates native and allowed VLANs to members.',
        },
        {
          token: 'no switchport',
          explanation: 'Converts both physical members and `Port-channel10` to routed Layer 3 mode before assigning an IP.',
        },
        {
          token: 'ip address 10.255.12.1',
          explanation: 'Assigned strictly on the logical `Port-channel10` interface—never on individual physical links.',
        },
      ],
    },
    {
      id: 'cmd-ccna-show-etherchannel-summary',
      title: 'Verify EtherChannel Status & Flags',
      mode: 'Privileged EXEC',
      syntax: 'show etherchannel summary',
      purpose:
        'Check one-line operational status, negotiation protocol, and per-member bundle flags for all Port-channels.',
      exampleConfig: `Dist-SW1# show etherchannel summary`,
      sampleOutput: `Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        H - Hot-standby (LACP only)
        R - Layer3      S - Layer2
        U - in use      f - failed to allocate aggregator
Number of channel-groups in use: 2
Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Gi1/0/1(P)  Gi1/0/2(P)
10     Po10(RU)        LACP      Te1/1/1(P)  Te1/1/2(P)`,
      annotations: [
        {
          token: 'Po1(SU)',
          explanation: 'Layer 2 (`S`) Port-channel currently active and in use (`U`).',
        },
        {
          token: 'Po10(RU)',
          explanation: 'Layer 3 routed (`R`) Port-channel currently active and in use (`U`).',
        },
        {
          token: '(P)',
          explanation: 'Member interface is verified compatible and actively bundled into forwarding.',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-vlans-trunking',
      targetTitle: 'VLANs, 802.1Q Trunking & Native VLAN',
      relationship: 'depends-on',
      explanation:
        'Layer 2 EtherChannels carry tagged VLANs and require identical native VLAN, encapsulation, and allowed VLAN lists across every physical member.',
      examScenario:
        'Configuring `switchport trunk allowed vlan` on one member without updating the peer member suspends the mismatched port in `show etherchannel summary`.',
    },
    {
      targetTopicId: 'ccna-rstp-spanning-tree',
      targetTitle: 'Rapid PVST+ (RSTP 802.1w) & STP Protection Toolkit',
      relationship: 'interacts-with',
      explanation:
        'STP treats an entire Layer 2 EtherChannel as one logical interface with a lower aggregate port cost, preventing STP from blocking parallel uplinks.',
      examScenario:
        'Bundling two 1 Gbps links into `Po1` lowers the aggregate STP path cost from `4` to `3` (short method), shifting Root Port selection away from a single 1 Gbps link.',
    },
    {
      targetTopicId: 'ccna-layer2-wireless-security',
      targetTitle: 'Layer 2 Security (Port Security, DHCP Snooping, DAI) & Wireless Security',
      relationship: 'secures',
      explanation:
        'CDP and LLDP disclose device models, software versions, and management IPs in cleartext, making interface-level disablement a baseline Layer 2 hardening control.',
      examScenario:
        'Hardening an untrusted conference-room or ISP edge port requires `no cdp enable`, `no lldp transmit`, and `no lldp receive` while leaving internal AP uplinks enabled.',
    },
    {
      targetTopicId: 'ccna-snmp-syslog-qos-mgmt',
      targetTitle: 'SNMP, Syslog, NetFlow, NTP & QoS Fundamentals',
      relationship: 'monitors',
      explanation:
        'Syslog captures CDPv2 native VLAN/duplex mismatch alerts and EtherChannel member down/err-disabled notifications for rapid operations triage.',
      examScenario:
        'Operators detect a flapping `Gi1/0/2` member inside `Po1` via `%EC-5-L3DONTBNDL2` or `%CDP-4-NATIVE_VLAN_MISMATCH` syslog events.',
    },
  ],
  labGuide: {
    title: 'Multi-Vendor Discovery & L2/L3 LACP EtherChannel Build',
    estimatedMinutes: 30,
    difficulty: 'Intermediate',
    topologyPresetId: 'ccna-campus-l2',
    objectives: [
      'Verify CDP defaults, enable LLDP globally, and suppress discovery on an untrusted edge port.',
      'Build a Layer 2 LACP trunk EtherChannel (`Po1`) between Access-SW1 and Dist-SW1.',
      'Build a Layer 3 routed LACP EtherChannel (`Po10`) between Dist-SW1 and Dist-SW2 and tune load balancing.',
    ],
    devices: [
      {
        name: 'Access-SW1',
        role: 'Access Layer Switch',
        platform: 'Cisco Catalyst 9200 / IOSvL2',
        interfaces: ['Gi1/0/10 (Server)', 'Gi1/0/23–24 (Po1 Trunk)', 'Gi1/0/1 (Untrusted Edge)'],
      },
      {
        name: 'Dist-SW1',
        role: 'Distribution L3 Switch 1',
        platform: 'Cisco Catalyst 9300 / IOSvL2',
        interfaces: ['Gi1/0/1–2 (Po1 Trunk)', 'Te1/1/1–2 (Po10 L3, 10.255.12.1/30)'],
      },
      {
        name: 'Dist-SW2',
        role: 'Distribution L3 Switch 2',
        platform: 'Cisco Catalyst 9300 / IOSvL2',
        interfaces: ['Te1/1/1–2 (Po10 L3, 10.255.12.2/30)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable LLDP & Harden Untrusted Port',
        instruction:
          'Enable LLDP globally on Access-SW1 and Dist-SW1, then disable both CDP and LLDP on Access-SW1 `Gi1/0/1`.',
        cliHint: 'lldp run; int Gi1/0/1 -> no cdp enable, no lldp transmit, no lldp receive',
        verificationCommand: 'show lldp neighbors detail',
        expectedResult:
          'Dist-SW1 appears on `Gi1/0/23` and `Gi1/0/24` with its management IP and `120` s TTL countdown; `Gi1/0/1` sends no frames.',
      },
      {
        stepNumber: 2,
        title: 'Configure L2 LACP Trunk EtherChannel (Po1)',
        instruction:
          'Configure `Gi1/0/23–24` on Access-SW1 and `Gi1/0/1–2` on Dist-SW1 as dot1q trunks carrying VLANs 10, 20, and native VLAN 99 using LACP `active`.',
        cliHint: 'channel-group 1 mode active; interface Port-channel1 -> switchport trunk native vlan 99',
        verificationCommand: 'show etherchannel summary',
        expectedResult:
          'Both switches show `Po1(SU) LACP` with both physical interfaces flagged `(P)`.',
      },
      {
        stepNumber: 3,
        title: 'Configure L3 Routed LACP EtherChannel (Po10)',
        instruction:
          'Convert `Te1/1/1–2` on Dist-SW1 and Dist-SW2 to `no switchport`, bundle via `channel-group 10 mode active`, and assign `10.255.12.1/30` and `.2/30` on `Port-channel10`.',
        cliHint: 'int range Te1/1/1-2 -> no switchport, channel-group 10 mode active; int Po10 -> ip address ...',
        verificationCommand: 'show etherchannel summary',
        expectedResult:
          'Both distribution switches display `Po10(RU) LACP` with `(P)` members and respond to `ping 10.255.12.2`.',
      },
      {
        stepNumber: 4,
        title: 'Verify & Optimize Load-Balancing Hash',
        instruction:
          'Inspect the active EtherChannel load-balancing method and set it to `src-dst-mixed-ip-port` (or `src-dst-ip` if unsupported in lab image).',
        cliHint: 'port-channel load-balance src-dst-mixed-ip-port',
        verificationCommand: 'show etherchannel load-balance',
        expectedResult:
          'Output confirms IP-and-port-based hashing across all active Port-channels.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          '`show etherchannel summary` shows `Po1(SD)` and members flagged `(I)` on Access-SW1.',
        rootCause:
          'Dist-SW1 was left in LACP `passive` mode while Access-SW1 also ran `passive`, so neither side initiated LACPDUs.',
        fix: 'Reconfigure both ends to `channel-group 1 mode active` and confirm transition to `Po1(SU)` with `(P)` members.',
      },
      {
        symptom:
          'Adding `Gi1/0/24` to `Po1` places it into `(s)` suspended state while `Gi1/0/23` remains `(P)`.',
        rootCause:
          'Physical member `Gi1/0/24` had a different allowed VLAN list or native VLAN than `Port-channel1` and `Gi1/0/23`.',
        fix: 'Reapply the trunk native and allowed VLAN settings on `interface Port-channel1` and match `Gi1/0/24` cleanly.',
      },
      {
        symptom:
          'Routed `Po10` refuses to accept `ip address 10.255.12.1 255.255.255.252` or shows `Po10(SU)` instead of `(RU)`.',
        rootCause:
          'One or more physical members or `Port-channel10` remained in Layer 2 `switchport` mode.',
        fix: 'Shut down member ports, run `no switchport` on both physical members and `Port-channel10`, assign the IP to `Po10`, and re-enable.',
      },
    ],
  },
};
