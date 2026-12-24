import type { Topic } from '@/types/curriculum';

export const ccnaCiscoWirelessWlcTopic: Topic = {
  id: 'ccna-cisco-wireless-wlc',
  certId: 'ccna-200-301',
  domainId: 'ccna-d2',
  blueprintCode: '2.4',
  title: 'Cisco Wireless Architectures, AP Modes, CAPWAP & WLC Management',
  subtitle: 'Autonomous, Split-MAC & Cloud Models, Lightweight AP Modes, CAPWAP Tunnels, Option 43 Discovery, Switchport/LAG Design & WLC GUI Provisioning',
  summary:
    'Learn how Cisco wireless networks operate end to end: Autonomous vs. Split-MAC WLC vs. Embedded vs. Cloud/Meraki architectures, lightweight AP operating modes, CAPWAP Control (UDP 5246) and Data (UDP 5247) tunnels with DTLS, AP discovery via Option 43 and DNS, AP access/trunk switchports and WLC LAG uplinks, secure management access, WLAN GUI provisioning with QoS profiles, and troubleshooting AP join and switching failures.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 55,
  protocolTags: ['Wireless', 'VLANs', 'EtherChannel', 'QoS', 'Security', 'Troubleshooting'],
  rfcReferences: ['RFC 5415', 'RFC 5416', 'RFC 6347', 'RFC 2132'],
  officialDocs: [
    {
      title: 'Catalyst 9800 Series Wireless Controller Software Configuration Guide, IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/17-9/config-guide/b_wl_17_9_cg.html',
      note: 'Covers WLAN profiles, policy tags, FlexConnect, LAG, and AP management on Catalyst 9800.',
    },
    {
      title: 'DHCP Option 43 for Lightweight Cisco Aironet Access Points Configuration Example',
      source: 'Cisco TechNote',
      url: 'https://www.cisco.com/c/en/us/support/docs/wireless-mobility/wireless-lan-wlan/97066-dhcp-option-43-00.html',
      note: 'Details sub-option 0xF1 TLV encoding for IPv4 CAPWAP controller discovery.',
    },
    {
      title: 'RFC 5415 — Control And Provisioning of Wireless Access Points (CAPWAP) Protocol',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc5415',
      note: 'Defines CAPWAP UDP 5246/5247 tunnels, header bit layout, DTLS protection, and join state machine.',
    },
    {
      title: 'RFC 5416 — CAPWAP Protocol Binding for IEEE 802.11',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc5416',
      note: 'Specifies Wireless Binding ID (WBID 1) and split-MAC frame handling for IEEE 802.11.',
    },
    {
      title: 'Cisco CCNA (200-301 v1.1) Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Domain 2.6–2.9 cover Cisco wireless architectures, AP/WLC connections, management access, and WLAN GUI setup.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Lightweight Access Point (Catalyst 9100 Series)',
      roleInDomain: 'Terminates IEEE 802.11 RF frames from clients, performs real-time MAC functions, and builds CAPWAP tunnels to the WLC.',
      protocolExchange: 'Discovers WLC via DHCP Option 43 or DNS, then establishes DTLS-encrypted CAPWAP Control (`UDP 5246`) and CAPWAP Data (`UDP 5247`).',
      failureImpact: 'If PoE, Option 43, or `UDP 5246` fails, the AP never reaches the `Run` state and stops broadcasting centrally managed SSIDs.',
    },
    {
      equipmentType: 'Wireless LAN Controller (Catalyst 9800 / AireOS)',
      roleInDomain: 'Centralizes WLAN policy, RF management (RRM), roaming, authentication proxying, and (in Local mode) client data switching.',
      protocolExchange: 'Aggregates CAPWAP tunnels from dozens or thousands of APs, maps SSIDs to VLANs, and queries RADIUS/TACACS+ servers.',
      failureImpact: 'WLC loss drops Local-mode SSIDs immediately; FlexConnect APs keep local-switching SSIDs alive for existing authenticated clients.',
    },
    {
      equipmentType: 'Access / Distribution Switch (Catalyst 9200 / 9300)',
      roleInDomain: 'Powers APs over PoE/PoE+ and forwards AP management plus client VLAN traffic toward the WLC and core.',
      protocolExchange: 'Access port for Local-mode APs; 802.1Q trunk port for FlexConnect local-switching APs and WLC LAG `Port-channel` uplinks.',
      failureImpact: 'Configuring an access port for a FlexConnect local-switching AP blackholes tagged client VLAN traffic.',
    },
    {
      equipmentType: 'Core Services (DHCP, DNS & AAA Server)',
      roleInDomain: 'Supplies AP IP leases, controller discovery metadata, client IP leases, and user/admin authentication.',
      protocolExchange: 'DHCP Option 43 (`0xF1`), DNS `CISCO-CAPWAP-CONTROLLER`, RADIUS (`UDP 1812/1813`) for 802.1X, and TACACS+ (`TCP 49`) for CLI/GUI RBAC.',
      failureImpact: 'Malformed Option 43 hex strings block AP onboarding; AAA outages prevent new WPA2/WPA3-Enterprise logins and WLC admin logins.',
    },
  ],
  prerequisites: ['ccna-wireless-fundamentals', 'ccna-vlans-trunking'],
  relatedTopicIds: [
    'ccna-layer2-wireless-security',
    'ccna-cdp-lldp-etherchannel',
    'ccna-dhcp-dns-ntp',
    'ccna-snmp-syslog-qos-mgmt',
  ],
  sections: [
    {
      id: 'ccna-cisco-wireless-wlc-s1',
      heading: 'Cisco Wireless Architectures & AP Deployment Modes',
      summary:
        'Compare Autonomous, Split-MAC WLC, Embedded, and Cloud/Meraki wireless models and classify Cisco lightweight AP operating modes.',
      content: [
        'As wireless deployments scale from a single office to multi-building campuses and branches, managing each access point independently becomes operationally impractical. This part compares Cisco’s four wireless control architectures, explains the split-MAC boundary between lightweight APs and Wireless LAN Controllers (WLCs), and categorizes the six core lightweight AP modes tested on CCNA 200-301.',
      ],
      lessons: [
        {
          id: 'ccna-cisco-wireless-wlc-s1-l1',
          heading: 'Autonomous, Split-MAC, Cloud & Embedded Wireless Architectures',
          summary: 'Contrast standalone APs, centralized WLCs, FlexConnect branches, embedded controllers, and cloud-managed Meraki deployments.',
          content: [
            'Cisco wireless networks follow four primary control-plane placement models. In an Autonomous architecture, every AP acts as a self-contained network device with its own CLI/GUI, SSID mappings, security keys, and VLAN trunk directly to an access switch. That simplicity suits tiny sites with one or two APs, yet scaling to dozens of APs requires repeating every change per device.',
            'Larger environments adopt Split-MAC architecture using Lightweight APs (LAPs) paired with a WLC: a Centralized WLC sits at the campus core and tunnels client traffic over CAPWAP (Part 2), an Embedded Wireless Controller (EWC) runs the WLC software directly on a Catalyst AP or switch for small branches, and a Cloud-managed architecture (Cisco Meraki) moves control and monitoring to a vendor cloud dashboard while keeping user data local.',
          ],
          comparisonTable: {
            headers: ['Architecture', 'Control Plane Location', 'Data Plane Path', 'Typical Scale & Use Case'],
            rows: [
              ['Autonomous AP', 'Inside each standalone AP', 'Switched locally to AP switchport trunk', '1–2 APs, small retail or lab; no WLC required'],
              ['Centralized WLC (Split-MAC)', 'Dedicated WLC appliance (campus core)', 'Tunneled via CAPWAP Data (`UDP 5247`) to WLC', 'Medium to large campuses (10s to 6,000+ APs)'],
              ['FlexConnect (Hybrid)', 'Central WLC over WAN link', 'Local switching at branch OR central at WLC', 'Remote branches over WAN without backhauling data'],
              ['Embedded Wireless (EWC)', 'Virtual WLC running on one Catalyst AP or switch', 'Switched locally at site VLANs', 'Small/mid branches (up to ~100 APs, no hardware WLC)'],
              ['Cloud-Managed (Meraki)', 'Cisco Meraki cloud dashboard (outbound HTTPS)', 'Switched locally at AP switchport (never sent to cloud)', 'Distributed multi-site retail, K-12, lean IT teams'],
            ],
          },
          callout: {
            type: 'architecture',
            title: 'Cloud Control Plane Does Not Carry User Data',
            body: 'In a Cisco Meraki cloud-managed deployment, only management, telemetry, and configuration traffic traverse the WAN to the cloud dashboard over encrypted tunnels. Normal client frames are bridged directly onto the local switch VLAN.',
          },
          keyTakeaways: [
            'Autonomous APs are standalone devices; Lightweight APs depend on a WLC for configuration and control.',
            'Split-MAC centralizes management on campus WLCs, FlexConnect keeps branch data local, and EWC embeds controller code on a Catalyst AP or switch.',
            'Cloud-managed (Meraki) keeps management in the cloud while forwarding user traffic strictly on the local LAN.',
          ],
        },
        {
          id: 'ccna-cisco-wireless-wlc-s1-l2',
          heading: 'Split-MAC Division of Functions (AP vs. WLC)',
          summary: 'Separate time-sensitive real-time IEEE 802.11 duties on the AP from centralized policy and mobility duties on the WLC.',
          content: [
            'Why not run every wireless function on the WLC? IEEE 802.11 requires microsecond-level acknowledgments, beacon scheduling, and frame encryption that cannot tolerate round-trip latency across a campus IP network or WAN. Split-MAC solves this by keeping time-critical RF and Layer 2 real-time tasks on the lightweight AP while moving policy, roaming, and fleet management to the WLC.',
            'Because the WLC handles client association policy, Radio Resource Management (RRM), and authentication coordination, all APs share a unified view of neighboring channels, transmit power, and roaming keys. Every split-MAC exchange between the AP and WLC rides inside CAPWAP Control and Data tunnels (Part 2).',
          ],
          comparisonTable: {
            headers: ['Real-Time Functions (Lightweight AP)', 'Management & Control Functions (WLC)'],
            rows: [
              ['IEEE 802.11 beacon generation', 'Client authentication coordination (RADIUS/802.1X)'],
              ['Probe response and ACK frame transmission', 'Client association, disassociation, and roaming state'],
              ['RF channel sensing, queuing, and packet buffering', 'Dynamic channel and power tuning (RRM)'],
              ['Per-packet WPA2/WPA3 encryption and decryption', 'Security policies, ACLs, and QoS profile mapping'],
              ['Real-time MAC-layer frame retransmission', 'AP firmware/image upgrades and centralized config push'],
              ['802.11-to-802.3 header translation (in FlexConnect local)', 'Centralized client VLAN switching (in Local mode)'],
            ],
          },
          keyTakeaways: [
            'Lightweight APs execute latency-sensitive tasks: beacons, probes, ACKs, encryption, buffering, and retransmissions.',
            'WLCs own global decisions: authentication, association/roaming, RRM channel/power tuning, QoS, and software pushes.',
            'Split-MAC avoids WAN/LAN latency breaking 802.11 timing while preserving single-pane configuration.',
          ],
        },
        {
          id: 'ccna-cisco-wireless-wlc-s1-l3',
          heading: 'Cisco Lightweight AP Operating Modes',
          summary: 'Distinguish the six primary AP modes: Local, FlexConnect, Monitor, Rogue Detector, Sniffer, and Bridge/Mesh.',
          content: [
            'Not every lightweight AP connected to a WLC serves wireless client data. Administrators assign each AP an operating mode tailored to either client access, branch survivability, security monitoring, troubleshooting, or wireless backhaul. Changing an AP’s mode usually triggers an AP reboot before the new behavior takes effect.',
            'Local mode is the factory default for campus deployments: the AP serves clients on its radio channels and tunnels all client data back to the WLC over CAPWAP Data (`UDP 5247`). FlexConnect serves branch sites so data can switch directly onto local switch VLANs, while Monitor, Rogue Detector, and Sniffer modes dedicate radios to IDS, rogue correlation, or packet capture without accepting client associations.',
          ],
          comparisonTable: {
            headers: ['AP Mode', 'Serves Clients?', 'Data Switching / CAPWAP Data', 'Primary Role & Switchport'],
            rows: [
              ['`Local` (default)', 'Yes', 'Central switching; tunneled via `UDP 5247` to WLC', 'Campus access; switch access port on AP mgmt VLAN'],
              ['`FlexConnect`', 'Yes', 'Local switching at branch OR central switching to WLC', 'Branch WAN sites; trunk port for local VLANs'],
              ['`Monitor`', 'No', 'No client data; sends IDS/RF reports on `UDP 5246`', 'Dedicated wIPS, rogue AP detection, location tracking'],
              ['`Rogue Detector`', 'No (radios off)', 'No client data; listens on wired LAN only', 'Trunk port scanning ARP/MAC to match rogue APs to wired ports'],
              ['`Sniffer`', 'No', 'Streams raw 802.11 frames to Wireshark/OmniPeek host', 'Over-the-air packet capture on a chosen channel'],
              ['`Bridge` / `Mesh`', 'Optional / backhaul', 'Point-to-point or multi-hop wireless backhaul to WLC', 'Outdoor/warehouse links without Ethernet drops'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Rogue Detector Turns Radios Off and Needs a Trunk Port',
            body: 'Unlike Monitor mode (which scans RF over the air with no client service), Rogue Detector mode disables its radios completely and inspects wired ARP/MAC traffic across a switch trunk port to confirm whether a suspected rogue AP is plugged into the corporate LAN.',
          },
          keyTakeaways: [
            '`Local` mode is the default campus mode and centrally tunnels all client frames to the WLC.',
            '`FlexConnect` supports local branch switching and survives temporary WAN loss to the WLC.',
            '`Monitor`, `Rogue Detector`, and `Sniffer` serve zero clients; `Bridge`/`Mesh` provides wireless backhaul.',
          ],
        },
      ],
      equipmentDiagram: {
        id: 'ccna-wlc-architecture-diagram',
        title: 'Cisco Split-MAC Centralized Wireless & CAPWAP Architecture',
        caption: 'Lightweight APs connect to PoE access switches and build CAPWAP Control (UDP 5246, DTLS) and Data (UDP 5247) tunnels to a Catalyst 9800 WLC connected via a trunked LAG.',
        nodes: [
          { id: 'client', label: 'Wireless Client', role: 'IEEE 802.11ax / WPA3', x: 75, y: 130, tone: 'emerald' },
          { id: 'ap', label: 'Lightweight AP', role: 'Catalyst 9100 (Local Mode)', x: 245, y: 130, tone: 'blue' },
          { id: 'sw', label: 'Access Switch', role: 'PoE+ / AP Mgmt VLAN 100', x: 420, y: 130, tone: 'cyan' },
          { id: 'wlc', label: 'Catalyst 9800 WLC', role: 'LAG Trunk (Client VLANs)', x: 600, y: 50, tone: 'violet' },
          { id: 'svc', label: 'DHCP / DNS / AAA', role: 'Opt 43, RADIUS, TACACS+', x: 600, y: 210, tone: 'amber' },
        ],
        links: [
          { fromId: 'client', toId: 'ap', label: '802.11 RF', protocol: 'Wi-Fi', bidirectional: true },
          { fromId: 'ap', toId: 'sw', label: 'Access Port + PoE+', protocol: 'CAPWAP/UDP', bidirectional: true },
          { fromId: 'sw', toId: 'wlc', label: 'LAG Trunk (5246/5247)', protocol: 'CAPWAP+DTLS', bidirectional: true },
          { fromId: 'sw', toId: 'svc', label: 'Opt 43 / 802.1X', protocol: 'DHCP/RADIUS', bidirectional: true },
        ],
      },
      keyTakeaways: [
        'Autonomous APs manage themselves; Split-MAC WLCs, FlexConnect, EWC, and Meraki cloud models centralize wireless control.',
        'Real-time 802.11 tasks remain on the AP while authentication, roaming, RRM, and policy stay on the WLC.',
        'Local mode centrally switches traffic over CAPWAP, FlexConnect switches locally at branches, and Monitor/Rogue Detector/Sniffer provide visibility without serving clients.',
      ],
    },
    {
      id: 'ccna-cisco-wireless-wlc-s2',
      heading: 'CAPWAP Tunnels, DTLS Security & AP Discovery',
      summary:
        'Trace the RFC 5415 CAPWAP header, Control vs. Data UDP ports, DTLS encryption rules, and the ordered AP discovery process including Option 43 and DNS.',
      content: [
        'Lightweight APs communicate with WLCs across any routed Layer 3 network using Control And Provisioning of Wireless Access Points (CAPWAP, RFC 5415). This part examines the two UDP tunnels and exact CAPWAP wire header, explains where DTLS encryption is required, and walks through how a newly booted AP discovers and joins its WLC.',
      ],
      lessons: [
        {
          id: 'ccna-cisco-wireless-wlc-s2-l1',
          heading: 'CAPWAP Control & Data Tunnels (UDP 5246 & 5247)',
          summary: 'Inspect the separate CAPWAP Control and Data planes, DTLS encryption rules, and RFC 5415 header fields.',
          content: [
            'CAPWAP separates management traffic from user frames using two distinct UDP ports. Control traffic—discovery requests, join messages, AP configuration pushes, RRM telemetry, firmware alerts, and keepalives—uses `UDP 5246` and is always encrypted with DTLS (`RFC 6347`) using AP/WLC X.509 certificates. User client frames (in Local mode or central-switching FlexConnect) travel over `UDP 5247`, where DTLS encryption is disabled by default to preserve throughput and save CPU cycles.',
            'Every CAPWAP message begins with an 8-byte minimum header (RFC 5415 Section 4.3). When DTLS wraps a packet on `UDP 5246` (or optionally `UDP 5247`), a 4-byte CAPWAP DTLS header with `Type = 1` precedes the DTLS record so receivers distinguish encrypted traffic from plaintext (`Type = 0`). Inside the decrypted packet, the Preamble, `HLEN`, `RID`, `WBID`, single-bit flags (`T`, `F`, `L`, `W`, `M`, `K`), and fragmentation fields steer the payload to the correct radio interface.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-capwap-header',
              title: 'CAPWAP Header (Minimum 8 Bytes, RFC 5415)',
              subtitle: 'Common CAPWAP header carried on UDP 5246 (Control, mandatory DTLS) and UDP 5247 (Data, DTLS optional)',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (Protocol 17 / UDP)',
                'UDP (dst port 5246 Control / 5247 Data)',
                'DTLS Record (mandatory on Control; preceded by 4 B DTLS header Type=1)',
                'CAPWAP Header (min 8 B, RFC 5415)',
              ],
              totalOverheadBytes: '8 bytes base (plus optional Radio MAC / Wireless Info and DTLS overhead)',
              fields: [
                {
                  name: 'Version',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 0–3',
                  valueExample: '0',
                  description: 'CAPWAP protocol version inside the Preamble byte; RFC 5415 defines `0`. Receivers discard unsupported versions.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Type',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 4–7',
                  valueExample: '0 (plain) / 1 (DTLS)',
                  description: 'Second half of the Preamble byte: `0` indicates a standard CAPWAP header, while `1` marks the 4-byte CAPWAP DTLS header preceding a DTLS record.',
                  colorTone: 'violet',
                },
                {
                  name: 'HLEN',
                  bits: '5 bits',
                  offset: 'Byte 1, bits 0–4',
                  valueExample: '2 (8 bytes)',
                  description: 'Header Length counted in 4-byte words (minimum `2` = 8 bytes when no optional Radio MAC or Wireless Info fields are present).',
                  colorTone: 'blue',
                },
                {
                  name: 'RID',
                  bits: '5 bits',
                  offset: 'Bytes 1–2 (bits 5–7, 0–1)',
                  valueExample: '1 (5 GHz radio)',
                  description: 'Radio ID identifying which physical radio interface on the AP (`1`–`31`) originated or receives the message; `0` applies to the AP as a whole.',
                  colorTone: 'cyan',
                },
                {
                  name: 'WBID',
                  bits: '5 bits',
                  offset: 'Byte 2, bits 2–6',
                  valueExample: '1 (IEEE 802.11)',
                  description: 'Wireless Binding ID identifying the wireless technology: `1` designates IEEE 802.11 per RFC 5416 (used by Cisco APs).',
                  colorTone: 'emerald',
                },
                {
                  name: 'T (Payload Type)',
                  bits: '1 bit',
                  offset: 'Byte 2, bit 7',
                  valueExample: '0 (Ethernet II)',
                  description: 'Payload format flag: `0` indicates a native frame (such as Ethernet II `802.3`), and `1` indicates a native wireless frame defined by `WBID` (`802.11`).',
                  colorTone: 'amber',
                },
                {
                  name: 'F (Fragment)',
                  bits: '1 bit',
                  offset: 'Byte 3, bit 0',
                  valueExample: '0',
                  description: 'Set to `1` when this CAPWAP message is fragmented across multiple UDP packets due to path MTU limits.',
                  colorTone: 'amber',
                },
                {
                  name: 'L (Last Fragment)',
                  bits: '1 bit',
                  offset: 'Byte 3, bit 1',
                  valueExample: '0',
                  description: 'Set to `1` on the final fragment of a fragmented CAPWAP message (meaningful only when `F = 1`).',
                  colorTone: 'amber',
                },
                {
                  name: 'W (Wireless Info)',
                  bits: '1 bit',
                  offset: 'Byte 3, bit 2',
                  valueExample: '0',
                  description: 'Set to `1` when the optional Wireless Specific Information field (RSSI, SNR, data rate) follows the fixed 8-byte header.',
                  colorTone: 'amber',
                },
                {
                  name: 'M (Radio MAC)',
                  bits: '1 bit',
                  offset: 'Byte 3, bit 3',
                  valueExample: '0',
                  description: 'Set to `1` when the optional AP Radio MAC Address field is appended (4-byte aligned) after the fixed header.',
                  colorTone: 'amber',
                },
                {
                  name: 'K (Keep-Alive)',
                  bits: '1 bit',
                  offset: 'Byte 3, bit 4',
                  valueExample: '0 (1 on KA)',
                  description: 'Set to `1` on CAPWAP Data channel Keep-Alive packets sent over `UDP 5247` to confirm bidirectional data-path liveness.',
                  colorTone: 'amber',
                },
                {
                  name: 'Flags',
                  bits: '3 bits',
                  offset: 'Byte 3, bits 5–7',
                  valueExample: '000',
                  description: 'Reserved flag bits in RFC 5415; senders transmit `0` and receivers ignore them for forward compatibility.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Fragment ID',
                  bits: '16 bits',
                  offset: 'Bytes 4–5',
                  valueExample: '0x0000',
                  description: 'Identifier grouping all fragments belonging to the same logical CAPWAP packet for reassembly.',
                  colorTone: 'blue',
                },
                {
                  name: 'Frag Offset',
                  bits: '13 bits',
                  offset: 'Bytes 6–7 (high 13 bits)',
                  valueExample: '0',
                  description: 'Byte offset of this fragment payload relative to the start of the unfragmented payload, measured in 8-byte units.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Rsvd',
                  bits: '3 bits',
                  offset: 'Byte 7, bits 5–7',
                  valueExample: '000',
                  description: 'Reserved bits padded to zero to complete the 8-byte fixed CAPWAP header.',
                  colorTone: 'zinc',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Tunnel Channel', 'Transport Port', 'DTLS Encryption Default', 'Traffic Carried'],
            rows: [
              ['CAPWAP Control', '`UDP 5246`', 'Always enabled (mandatory)', 'Discovery, Join, config push, RRM, alarms, firmware, keepalives'],
              ['CAPWAP Data', '`UDP 5247`', 'Disabled by default (optional)', 'Encapsulated wireless client frames (Local / central FlexConnect) & Data Keep-Alive'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'CAPWAP Replaces Legacy LWAPP',
            body: 'Cisco’s older proprietary LWAPP used `UDP 12222` (Data) and `UDP 12223` (Control) without standard DTLS. RFC 5415 CAPWAP reversed the numeric order to `UDP 5246` (Control) and `UDP 5247` (Data), adding native path-MTU discovery and DTLS.',
          },
          keyTakeaways: [
            'CAPWAP Control uses `UDP 5246` with mandatory DTLS; CAPWAP Data uses `UDP 5247` with DTLS optional (off by default).',
            'The fixed RFC 5415 header is 8 bytes (`HLEN = 2`) carrying `RID`, `WBID` (`1` = 802.11), single-bit flags (`T/F/L/W/M/K`), and fragment tracking.',
            'Data encryption on the air is handled separately by WPA2/WPA3 between the client and AP, not solely by CAPWAP DTLS.',
          ],
        },
        {
          id: 'ccna-cisco-wireless-wlc-s2-l2',
          heading: 'AP Discovery Order & Join State Machine',
          summary: 'Follow how an unboxed lightweight AP locates candidate WLCs and progresses through Discovery, DTLS, Join, and Run states.',
          content: [
            'When a lightweight AP powers on and receives an IPv4 lease via DHCP, it must locate a WLC before it can advertise any SSIDs. Rather than relying on a single mechanism, Cisco APs execute an ordered discovery sequence that checks local memory first, then broadcast, DHCP, DNS, and finally legacy provisioning.',
            'Once the AP receives Discovery Responses from one or more WLCs, it chooses a controller (preferring configured Primary/Secondary/Tertiary names, then the Master Controller or least-loaded WLC), negotiates DTLS on `UDP 5246`, downloads configuration and matching software if needed, and enters the `Run` state.',
          ],
          sequence: [
            {
              label: '1. Layer 2 Broadcast & Previously Known WLCs',
              detail: 'The AP broadcasts a CAPWAP Discovery Request on the local subnet (`255.255.255.255`, `UDP 5246`) and unicasts to any Primary/Secondary/Tertiary or previously joined WLC IPs stored in NVRAM.',
            },
            {
              label: '2. DHCP Option 43 Unicast List',
              detail: 'If DHCP supplied Option 43 (`0xF1`), the AP decodes the embedded WLC IPv4 addresses and sends unicast Discovery Requests directly across Layer 3 routed networks.',
            },
            {
              label: '3. DNS Lookup',
              detail: 'Using the domain name learned via DHCP Option 15, the AP queries DNS for `CISCO-CAPWAP-CONTROLLER.<localdomain>` and sends unicast Discovery Requests to the returned IPv4 address.',
            },
            {
              label: '4. DTLS Handshake & Join Request',
              detail: 'After selecting a WLC from Discovery Responses, the AP establishes DTLS (`UDP 5246`) validating X.509 certificates and clock time, then exchanges Join Request and Join Response.',
            },
            {
              label: '5. Image Download, Config & Run State',
              detail: 'If the AP’s IOS/firmware version mismatches the WLC, it downloads the image and reboots; otherwise it receives WLAN profiles, brings up the `UDP 5247` data tunnel, and enters `Run`.',
            },
          ],
          keyTakeaways: [
            'APs check local broadcasts, primed/saved NVRAM WLC IPs, DHCP Option 43, and DNS `CISCO-CAPWAP-CONTROLLER.<domain>` to locate WLCs across L3 subnets.',
            'Static priming via AP CLI (`capwap ap primary-base`) pins an AP directly to a preferred controller after initial onboarding.',
            'An AP only begins serving WLAN clients after completing DTLS, Join, optional image sync, and entering the `Run` state.',
          ],
        },
        {
          id: 'ccna-cisco-wireless-wlc-s2-l3',
          heading: 'DHCP Option 43 & DNS Discovery Encoding',
          summary: 'Construct and decode Cisco DHCP Option 43 hex TLVs and verify DNS A records for routed Layer 3 AP discovery.',
          content: [
            'Because Layer 2 broadcasts stop at the first router, campus and branch APs placed on separate subnets from the WLC rely primarily on DHCP Option 43 or DNS. In IOS-XE DHCP pools, administrators configure `option 43 hex <string>` using Cisco’s vendor-specific TLV format: sub-option type `0xF1`, byte length (`0x04` multiplied by the number of WLC IPs), and each WLC management IPv4 address converted to eight hexadecimal digits.',
            'For example, advertising a single WLC at `10.10.20.5` (`0A`.`0A`.`14`.`05`) encodes as `f1040a0a1405`. Advertising two WLCs (`10.10.20.5` and `10.10.20.6`) doubles the length byte to `08`, producing `f1080a0a14050a0a1406`. As an alternative, administrators create a DNS `A` record named `CISCO-CAPWAP-CONTROLLER.<domain>` and ensure DHCP Option 15 supplies that matching domain name.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-dhcp-opt43-tlv',
              title: 'DHCP Option 43 Vendor-Specific TLV (Cisco CAPWAP)',
              subtitle: 'RFC 2132 Option 43 container carrying Cisco sub-option 0xF1 and 4-byte WLC IPv4 addresses in hexadecimal',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (Protocol 17 / UDP)',
                'UDP (src port 67 / dst port 68, DHCPOFFER / DHCPACK)',
                'DHCPv4 Options Field — Option 43 TLV',
              ],
              totalOverheadBytes: '4 bytes framing + 4 bytes per WLC IPv4 address (8 B total for 1 WLC)',
              fields: [
                {
                  name: 'Option Code',
                  bits: '8 bits',
                  offset: 'Byte 0',
                  valueExample: '43 (0x2B)',
                  description: 'RFC 2132 Vendor-Specific Information option number inserted automatically by the DHCP server.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Option Length',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '6 (0x06)',
                  description: 'Total length in bytes of the sub-option payload that follows (`2 + 4 × N` WLCs; inserted automatically by IOS-XE DHCP).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Sub-Option Type',
                  bits: '8 bits',
                  offset: 'Byte 2',
                  valueExample: '0xF1 (241)',
                  description: 'Cisco vendor-specific sub-option identifier designating a list of CAPWAP WLC IPv4 addresses (first byte of `option 43 hex`).',
                  colorTone: 'violet',
                },
                {
                  name: 'Sub-Option Length',
                  bits: '8 bits',
                  offset: 'Byte 3',
                  valueExample: '0x04 (1 WLC) / 0x08 (2)',
                  description: 'Byte count of the WLC IPv4 address list that follows; must equal `4 ×` the number of WLC IPv4 addresses.',
                  colorTone: 'amber',
                },
                {
                  name: 'WLC IPv4 Address 1',
                  bits: '32 bits',
                  offset: 'Bytes 4–7',
                  valueExample: '0A0A1405 (10.10.20.5)',
                  description: 'First WLC management IPv4 address encoded in dotted-decimal-to-hex order (one byte per octet). Additional WLC IPs follow in Bytes 8–11, etc.',
                  colorTone: 'blue',
                },
              ],
            },
          ],
          callout: {
            type: 'exam-trap',
            title: 'Never Add Option Code 43 Inside the Hex String',
            body: 'On Cisco IOS-XE `ip dhcp pool`, the `option 43 hex` value begins with `f1` (the sub-option type), not `2b` (Option 43). Entering `0x2b` inside the hex string causes the AP to misparse the WLC IP address and skip discovery.',
          },
          keyTakeaways: [
            'Cisco Option 43 format is `f1` + (`04` × number of WLCs) + each WLC IPv4 address in hex (`10.10.20.5` = `f1040a0a1405`).',
            'DNS discovery relies on both an `A` record for `CISCO-CAPWAP-CONTROLLER.<domain>` and DHCP Option 15 domain delivery.',
            'Both methods allow unicast CAPWAP discovery across routed Layer 3 subnets without flooding broadcasts.',
          ],
        },
      ],
      keyTakeaways: [
        'CAPWAP uses `UDP 5246` (Control, mandatory DTLS) and `UDP 5247` (Data, DTLS optional) with an 8-byte fixed RFC 5415 header.',
        'APs locate controllers using saved NVRAM IPs, L2 broadcast, DHCP Option 43 (`0xF1`), and DNS `CISCO-CAPWAP-CONTROLLER.<domain>`.',
        'Correct Option 43 length encoding (`04` per WLC) and matching DNS domain names are essential for routed Layer 3 onboarding.',
      ],
    },
    {
      id: 'ccna-cisco-wireless-wlc-s3',
      heading: 'Physical Switch Connections, WLC LAG & Management Access',
      summary:
        'Configure switchports for Local vs. FlexConnect APs, bundle WLC uplinks with LAG, and secure WLC/AP administrative access.',
      content: [
        'Even well-planned wireless policies fail if the wired switchports beneath APs and WLCs misalign VLAN tagging, PoE budgets, or link aggregation. This part covers Exam 2.7 (AP access/trunk switchports and WLC LAG uplinks) and Exam 2.8 (secure device management over SSH, HTTPS, console, AAA, and cloud dashboards).',
      ],
      lessons: [
        {
          id: 'ccna-cisco-wireless-wlc-s3-l1',
          heading: 'AP Switchport Modes: Access, Trunk & PoE Provisioning',
          summary: 'Choose access vs. 802.1Q trunk switchports based on AP operating mode and verify PoE/PoE+ power negotiation.',
          content: [
            'A Local-mode lightweight AP requires only a single switch access port assigned to the AP management VLAN. Because every client frame is wrapped in CAPWAP Data (`UDP 5247`) and sent to the WLC inside an IP packet sourced from the AP management IP, the access switch never sees the clients’ 802.1Q VLAN tags on the AP port.',
            'By contrast, a FlexConnect AP using local switching (or a Rogue Detector AP, or an Autonomous AP) requires an 802.1Q trunk port. The AP management VLAN must match the trunk’s native VLAN (untagged, so the AP can pull DHCP and build CAPWAP cleanly), while every locally switched client VLAN is allowed tagged across the trunk. Enable `spanning-tree portfast` (or `portfast trunk`) and verify IEEE `802.3af` PoE / `802.3at` PoE+ / `802.3bt` UPOE power delivery via CDP or LLDP.',
          ],
          comparisonTable: {
            headers: ['AP Mode / Use Case', 'Switchport Mode', 'VLAN Assignment', 'PoE / STP Notes'],
            rows: [
              ['`Local` mode (central switching)', 'Access (`switchport mode access`)', 'Single AP management VLAN (untagged)', '`portfast`, PoE+/UPOE via CDP/LLDP'],
              ['`FlexConnect` (local switching)', 'Trunk (`switchport mode trunk`)', 'Native = AP mgmt VLAN; allowed = client VLANs', '`portfast trunk`, `native` matches AP subnet'],
              ['`Rogue Detector`', 'Trunk (`switchport mode trunk`)', 'Allowed = all corporate wired VLANs to monitor', 'No client RF traffic; inspects wired ARP'],
              ['`Autonomous` AP', 'Trunk (`switchport mode trunk`)', 'Native = mgmt VLAN; allowed = mapped SSID VLANs', 'Legacy standalone design'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Match Native VLAN for FlexConnect Onboarding',
            body: 'Always set `switchport trunk native vlan <mgmt>` on FlexConnect AP ports so an unconfigured replacement AP (which sends untagged DHCP requests before learning FlexConnect mode) still joins the AP management VLAN automatically.',
          },
          keyTakeaways: [
            'Local-mode APs plug into access ports on the AP management VLAN because client traffic rides inside CAPWAP.',
            'FlexConnect local-switching APs need 802.1Q trunks with the AP management VLAN as native and client VLANs allowed.',
            'Enable `portfast` (or `portfast trunk`) and confirm sufficient PoE+ / UPOE power via CDP or LLDP.',
          ],
        },
        {
          id: 'ccna-cisco-wireless-wlc-s3-l2',
          heading: 'WLC Uplink Connections & Link Aggregation Groups (LAG)',
          summary: 'Aggregate multiple WLC distribution ports into a single trunked Port-Channel and note AireOS vs. Catalyst 9800 LAG modes.',
          content: [
            'Because a centralized WLC terminates CAPWAP Data tunnels for every Local-mode AP and switches client traffic onto wired VLANs, its uplink must always be an 802.1Q trunk carrying the WLC management VLAN plus every wireless client VLAN (for example, corporate, voice, and guest). Multi-gigabit controllers bundle two or more physical distribution ports into a single Link Aggregation Group (LAG) for combined throughput and link redundancy.',
            'An important platform distinction exists between legacy AireOS WLCs and modern Catalyst 9800 IOS-XE WLCs. AireOS controllers support only a single global static LAG (`mode on` on the switch, with no LACP or PAgP negotiation). Catalyst 9800 controllers run standard IOS-XE `Port-channel` interfaces and support LACP (`channel-group <id> mode active`), enabling dynamic link-health negotiation with upstream Catalyst switches.',
          ],
          comparisonTable: {
            headers: ['Platform', 'LAG / EtherChannel Support', 'Upstream Switch Mode', 'Port Management'],
            rows: [
              ['Legacy AireOS WLC (3504/5520/8540)', 'Single global LAG (no LACP/PAgP)', '`channel-group <n> mode on` (static)', 'All dynamic interfaces bind to logical LAG'],
              ['Catalyst 9800 WLC (IOS-XE)', 'Standard `Port-channel` with LACP', '`channel-group <n> mode active` (or `on`)', 'Multiple port-channels supported per chassis'],
            ],
          },
          keyTakeaways: [
            'WLC uplinks are 802.1Q trunks carrying the AP/WLC management VLAN and all mapped wireless client VLANs.',
            'LAG combines WLC physical ports into one logical interface for bandwidth aggregation and physical link failover.',
            'Match `mode on` for legacy AireOS LAG and `mode active` (LACP) for Catalyst 9800 IOS-XE deployments.',
          ],
        },
        {
          id: 'ccna-cisco-wireless-wlc-s3-l3',
          heading: 'WLC & AP Management Access (SSH, HTTPS, Console & AAA)',
          summary: 'Secure CLI, GUI, console, and cloud management planes using encrypted protocols and centralized AAA servers.',
          content: [
            'Exam objective 2.8 requires distinguishing how administrators access WLCs, APs, and switches securely. Disable plaintext `Telnet` (`TCP 23`) and `HTTP` (`TCP 80`) in production; manage WLCs exclusively via `SSH` (`TCP 22`), `HTTPS` (`TCP 443`), or physical out-of-band console during bootstrap and emergency recovery. Dedicated WLC appliances also provide an out-of-band Service Port (or `GigabitEthernet0` management port on Catalyst 9800) isolated from production client VLANs.',
            'Rather than sharing local admin passwords across every controller and AP, integrate management login with centralized AAA. `TACACS+` (`TCP 49`) encrypts the entire payload and supports per-command authorization and granular RBAC—ideal for network device administration. `RADIUS` (`UDP 1812/1813`) encrypts only the password field and is primarily used for wireless client 802.1X authentication (though WLCs can also fall back to RADIUS for admin logins). In Meraki cloud networks, admins sign in over `HTTPS` to the dashboard with MFA and SSO.',
          ],
          comparisonTable: {
            headers: ['Access / AAA Protocol', 'Transport Port', 'Encryption Scope', 'Recommended Role'],
            rows: [
              ['`Console` (RS-232 / USB)', 'Local serial', 'Physical access only', 'Initial setup and out-of-band recovery'],
              ['`Telnet` / `HTTP`', '`TCP 23` / `TCP 80`', 'None (cleartext)', 'Disable in production; credentials exposed'],
              ['`SSH` / `HTTPS`', '`TCP 22` / `TCP 443`', 'Full session encrypted (SSHv2 / TLS)', 'Standard CLI and GUI WLC management'],
              ['`TACACS+`', '`TCP 49`', 'Full payload encrypted', 'Device admin AAA & per-command authorization'],
              ['`RADIUS`', '`UDP 1812` / `1813`', 'Password field only', 'Wireless client 802.1X authentication & accounting'],
            ],
          },
          keyTakeaways: [
            'Always prefer `SSH` (`TCP 22`), `HTTPS` (`TCP 443`), and dedicated out-of-band console/service ports over cleartext `Telnet` and `HTTP`.',
            'Use `TACACS+` (`TCP 49`) for encrypted device-admin RBAC and per-command accounting; use `RADIUS` (`UDP 1812/1813`) for 802.1X client auth.',
            'Cloud-managed WLC/AP platforms centralize GUI access over HTTPS with MFA and role-based dashboard permissions.',
          ],
        },
      ],
      keyTakeaways: [
        'Local-mode APs require access ports on the AP management VLAN; FlexConnect local-switching APs require 802.1Q trunks with native management VLAN.',
        'WLC LAG bundles trunk ports into a logical uplink—use static `mode on` on AireOS and LACP `mode active` on Catalyst 9800.',
        'Secure management access with `SSH`/`HTTPS`, disable `Telnet`/`HTTP`, and integrate `TACACS+` for admin AAA plus `RADIUS` for 802.1X.',
      ],
    },
    {
      id: 'ccna-cisco-wireless-wlc-s4',
      heading: 'WLAN Configuration, QoS Profiles & Advanced WLC Settings',
      summary:
        'Provision WLANs in the WLC GUI, map SSIDs to VLANs/interfaces, apply security and QoS profiles, and tune FlexConnect and session timers.',
      content: [
        'Exam objective 2.9 tests the exact workflow used in a WLC GUI to create and tune a wireless LAN. This part walks through WLAN creation and VLAN mapping (contrasting AireOS single-page dynamic interfaces with Catalyst 9800 Policy Profiles and Tags), reviews Layer 2/Layer 3 security and Cisco’s four standard QoS profiles, and explains key advanced settings such as FlexConnect local switching and session timeouts.',
      ],
      lessons: [
        {
          id: 'ccna-cisco-wireless-wlc-s4-l1',
          heading: 'WLAN Creation, SSIDs & Interface / VLAN Mapping',
          summary: 'Configure Profile Name, SSID, WLAN ID, Admin Status, and VLAN bindings across AireOS and Catalyst 9800 GUIs.',
          content: [
            'Creating a wireless network starts in the WLC GUI (`WLANs > Create New` on AireOS, or `Configuration > Tags & Profiles > WLANs` on Catalyst 9800). Three identifiers define every WLAN: the internal Profile Name (for admin reference, e.g., `Corp-WiFi`), the broadcast SSID seen by clients (case-sensitive, up to 32 bytes, e.g., `CORP-NET`), and the numeric WLAN ID (1–512 on Catalyst 9800). You must explicitly toggle the WLAN Status to `Enabled` before any AP broadcasts it.',
            'Next, bind the SSID to a wired client VLAN. On AireOS, you map each WLAN directly to a pre-created Dynamic Interface tied to a VLAN ID and trunk port. Catalyst 9800 uses modular tags: a WLAN Profile defines SSID and security, a Policy Profile assigns VLAN ID, QoS, ACLs, and switching mode, a Policy Tag pairs the two, and APs inherit that Policy Tag so different buildings can map the same SSID to different local VLANs.',
          ],
          sequence: [
            {
              label: '1. Create VLAN / Interface Mapping',
              detail: 'Create the target client VLAN (e.g., VLAN `110`) on the WLC/switch trunk (Dynamic Interface on AireOS, or VLAN ID inside a Catalyst 9800 Policy Profile).',
            },
            {
              label: '2. Define WLAN Profile & SSID',
              detail: 'Assign a unique `WLAN ID`, administrative `Profile Name`, case-sensitive `SSID`, and enable the WLAN status (`Enabled`).',
            },
            {
              label: '3. Configure Security & QoS Tabs',
              detail: 'Select Layer 2 authentication (`WPA2`/`WPA3` Personal or Enterprise), attach RADIUS servers if using 802.1X, and choose a QoS profile (`Platinum`/`Gold`/`Silver`/`Bronze`).',
            },
            {
              label: '4. Apply Tags & Advanced Policy',
              detail: 'Bind the WLAN and Policy Profile via a `Policy Tag` on Catalyst 9800 (or AP Group on AireOS), set switching mode and timers, and assign the tag to target APs.',
            },
          ],
          keyTakeaways: [
            'Every WLAN requires a `Profile Name`, case-sensitive `SSID`, `WLAN ID`, `Enabled` status, and a mapped client VLAN.',
            'AireOS maps WLANs to Dynamic Interfaces; Catalyst 9800 separates `WLAN Profile` (SSID/security) from `Policy Profile` (VLAN/QoS/FlexConnect) joined by a `Policy Tag`.',
            'Even if a WLAN is enabled globally, APs will not broadcast it until it belongs to their assigned AP Group or `Policy Tag`.',
          ],
        },
        {
          id: 'ccna-cisco-wireless-wlc-s4-l2',
          heading: 'WLAN Security Policies & QoS Profiles',
          summary: 'Select Layer 2/3 WLAN security options and classify Cisco’s four WLC QoS profiles: Platinum, Gold, Silver, and Bronze.',
          content: [
            'Inside the WLAN Security tab, administrators separate Layer 2 link authentication from Layer 3 captive-portal authentication. Enterprise SSIDs select `WPA2` or `WPA3` with `802.1X` (`AES-CCMP` / `GCMP`) referencing configured `RADIUS` servers; PSK/SAE Personal SSIDs authenticate with a shared passphrase; Guest SSIDs often combine Open L2 access with L3 WebAuth redirecting clients to a splash page.',
            'On the QoS tab, Cisco WLCs assign a ceiling classification profile that caps both wireless WMM (802.11e) priority and wired DSCP markings in CAPWAP outer headers. Voice SSIDs use Platinum, interactive video uses Gold, standard data defaults to Silver, and bulk/guest traffic can be capped at Bronze so downloads never starve real-time calls.',
          ],
          comparisonTable: {
            headers: ['WLC QoS Profile', 'Primary Traffic Class', 'Max Wired DSCP', 'Max 802.11e / WMM Priority'],
            rows: [
              ['`Platinum`', 'Voice (real-time VoIP)', '`EF` (`46`)', 'Voice (`UP 6` / `AC_VO`)'],
              ['`Gold`', 'Video (interactive conferencing)', '`AF41` (`34`)', 'Video (`UP 4` / `AC_VI`)'],
              ['`Silver` (default)', 'Best Effort (general corporate data)', '`BE` (`0`)', 'Best Effort (`UP 0` / `AC_BE`)'],
              ['`Bronze`', 'Background (guest, backups, bulk)', '`AF11` (`10`) / `CS1`', 'Background (`UP 1` / `AC_BK`)'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'QoS Profiles Act as a Marking Ceiling',
            body: 'Selecting `Silver` (Best Effort) on a corporate WLAN prevents VoIP packets sent from Wi-Fi phones on that SSID from receiving `EF` (`46`) / `AC_VO` priority, even if the phone marks its own packets as voice.',
          },
          keyTakeaways: [
            'Pair `WPA2`/`WPA3` + `802.1X` (`RADIUS`) for corporate SSIDs and avoid legacy WEP or TKIP ciphers.',
            'Remember the four Cisco QoS profiles in descending priority: `Platinum` (Voice), `Gold` (Video), `Silver` (Best Effort, default), `Bronze` (Background).',
            'The selected WLC QoS profile caps the maximum DSCP/WMM priority permitted for packets on that WLAN.',
          ],
        },
        {
          id: 'ccna-cisco-wireless-wlc-s4-l3',
          heading: 'Advanced WLAN Settings & FlexConnect Local Switching',
          summary: 'Configure FlexConnect local switching/authentication, session timeouts, client exclusion, and radio policy controls.',
          content: [
            'The Advanced tab (or Policy Profile `Advanced` / `Access Policies` on Catalyst 9800) controls how the AP handles data-plane switching and client lifecycle. Enabling FlexConnect Local Switching tells branch APs in FlexConnect mode to bridge client frames straight onto the AP’s trunk port VLAN rather than encapsulating them over `UDP 5247` back across the WAN to the WLC. Pairing it with FlexConnect Local Auth allows the AP to authenticate branch clients directly against a local RADIUS server during WAN outages.',
            'Timer and stability settings protect shared airspace: Session Timeout (default `1800` seconds / 30 minutes on AireOS and Catalyst 9800) forces periodic re-authentication or key refresh, Client Exclusion temporarily blocks devices that repeatedly fail 802.1X/PSK or trigger theft checks, Band Select nudges dual-band clients onto cleaner `5 GHz` channels, and 802.11r Fast Transition speeds roaming for voice handsets.',
          ],
          comparisonTable: {
            headers: ['Advanced Setting', 'Default / Typical Value', 'Operational Effect'],
            rows: [
              ['FlexConnect Local Switching', 'Disabled (Central Switching)', 'Bridges traffic directly to AP trunk VLAN instead of `UDP 5247` tunnel'],
              ['FlexConnect Local Auth', 'Disabled (Central Auth)', 'Allows branch AP to contact RADIUS directly if WAN to WLC fails'],
              ['Session Timeout', '`1800` seconds (30 min)', 'Forces periodic client re-authentication and session key refresh'],
              ['Client Exclusion', 'Enabled (`60` s block typical)', 'Temporarily blacklists clients with repeated auth failures'],
              ['Radio Policy', 'All (`2.4 GHz` + `5 GHz` + `6 GHz`)', 'Restricts a WLAN to selected bands (e.g., `5 GHz` only for voice)'],
            ],
          },
          keyTakeaways: [
            'Enable `FlexConnect Local Switching` on branch WLANs to prevent WAN hairpins and ensure branch AP trunk ports carry client VLANs.',
            '`Session Timeout` defaults to `1800` seconds; adjust carefully on guest captive portals or voice SSIDs.',
            'Use `Client Exclusion`, `Radio Policy`, and `Band Select` to protect RF stability and guide capable clients off congested `2.4 GHz`.',
          ],
        },
      ],
      keyTakeaways: [
        'Provisioning a WLAN requires Profile Name, SSID, WLAN ID, `Enabled` status, VLAN/Interface binding, and AP Group / `Policy Tag` assignment.',
        'Security combines L2 `WPA2`/`WPA3` (`802.1X`/PSK/SAE) or L3 WebAuth; QoS caps traffic using `Platinum`, `Gold`, `Silver`, or `Bronze`.',
        'Advanced controls govern `FlexConnect Local Switching`, `Local Auth`, `1800` s session timeout, client exclusion, and radio policy.',
      ],
    },
    {
      id: 'ccna-cisco-wireless-wlc-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Verify AP registration, CAPWAP tunnels, WLAN status, and client sessions, and diagnose common wireless onboarding and switching faults.',
      content: [
        'Wireless failures typically break at one of four layers: physical switchport/PoE, Layer 3 discovery (`Option 43`/DNS/`UDP 5246`), DTLS certificate/time validation, or VLAN/Policy Profile switching. This final part pairs core Catalyst 9800 verification commands with five concrete failure modes tied directly to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-cisco-wireless-wlc-s5-l1',
          heading: 'Verifying AP Join, CAPWAP State & Wireless Clients',
          summary: 'Inspect AP registration, WLAN status, active wireless clients, and switchport PoE/trunk alignment in order.',
          content: [
            'Start every troubleshooting session from the WLC CLI (or GUI Dashboard) before walking out to a ceiling tile. Run `show ap summary` to confirm the AP appears in the `Registered` state with a valid IPv4 address and assigned Site/Policy tags. If the AP is absent, verify PoE power and VLAN assignment on the access switch first, then inspect CAPWAP discovery traffic and `UDP 5246` reachability.',
            'Once the AP is registered, confirm SSIDs are enabled with `show wlan summary` (checking `UP` status and expected L2/L3 security) and verify client association, WLAN ID, state (`Run`), and auth method with `show wireless client summary`. Use `show ap name <name> config general` or `show capwap summary` to confirm CAPWAP tunnel details, AP mode, and FlexConnect switching configuration.',
          ],
          comparisonTable: {
            headers: ['Command', 'Device', 'What It Confirms', 'Typical Fault Exposed'],
            rows: [
              ['`show ap summary`', 'Catalyst 9800 WLC', 'AP name, IP, model, Site/Location, `Registered` state', 'AP missing (PoE/Opt 43/DTLS fail) or stuck downloading'],
              ['`show wlan summary`', 'Catalyst 9800 WLC', 'WLAN ID, Profile Name, SSID, `UP`/`DOWN`, Security', 'WLAN left `DOWN` or wrong security (`Open` vs `802.1X`)'],
              ['`show wireless client summary`', 'Catalyst 9800 WLC', 'Client MAC, AP, WLAN ID, `Run` state, PHY, auth method', 'Client stuck in `IP Learn` (DHCP) or `Auth` (RADIUS)'],
              ['`show capwap summary`', 'WLC / AP CLI', 'CAPWAP tunnel status, control/data ports, DTLS state', '`UDP 5246`/`5247` ACL drop or Data Keep-Alive failure'],
              ['`show interfaces trunk` / `show power inline`', 'Access / Core Switch', 'Allowed VLANs, native VLAN, PoE wattage negotiated', 'Missing client VLAN on FlexConnect or WLC LAG trunk'],
            ],
          },
          keyTakeaways: [
            'Check `show ap summary` first to confirm whether the AP completed CAPWAP registration.',
            'Check `show wlan summary` and `show wireless client summary` to separate SSID disabled issues from DHCP (`IP Learn`) or RADIUS (`Auth`) failures.',
            'Always pair WLC checks with `show interfaces trunk` and `show power inline` on the wired switch.',
          ],
        },
        {
          id: 'ccna-cisco-wireless-wlc-s5-l2',
          heading: 'Isolating Discovery, VLAN, LAG & Policy Profile Mismatches',
          summary: 'Pinpoint why APs join yet clients lack IP addresses, why branches lose connectivity, or why voice quality degrades.',
          content: [
            'When an AP shows `Registered` yet wireless clients cannot connect, check the data plane separately from the control plane. If clients fail authentication, verify `RADIUS` reachability and shared secrets; if clients authenticate yet get stuck in `IP Learn` with `169.254.x.x` APIPA addresses, check whether the mapped client VLAN exists on the WLC LAG trunk (Local mode) or on the AP’s trunk port (FlexConnect local switching, Part 3).',
            'If an AP never appears on the WLC at all, trace Layer 3 discovery in order: verify the AP pulled an IPv4 lease, inspect DHCP `option 43 hex` for a valid `f1` prefix and `4 × N` length byte, test DNS resolution for `CISCO-CAPWAP-CONTROLLER.<domain>`, check firewall permits for both `UDP 5246` and `UDP 5247`, and verify the WLC system clock so DTLS X.509 certificates evaluate as valid (Part 2).',
          ],
          keyTakeaways: [
            'Clients stuck in `IP Learn` point to missing client VLANs on trunks, missing DHCP relay (`ip helper-address`), or blocked `UDP 5247`.',
            'APs missing from `show ap summary` point to PoE, wrong native/access VLAN, bad Option 43 hex, blocked `UDP 5246`, or expired/skewed DTLS clock.',
            'Verify Catalyst 9800 `Policy Tag` bindings whenever a registered AP fails to broadcast a newly enabled WLAN.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Firewall Blocks UDP 5247 While Permitting UDP 5246',
          triggerCondition: 'An ACL or firewall between a remote branch AP and the campus WLC allows CAPWAP Control (`UDP 5246`) but omits CAPWAP Data (`UDP 5247`).',
          behavior: 'The AP joins the WLC, appears as `Registered` in `show ap summary`, and broadcasts Local-mode SSIDs (see Part 2), yet client DHCP and user traffic silently blackhole because the data tunnel fails.',
          remediation: 'Permit bidirectional `UDP 5246` and `UDP 5247` between AP management subnets and the WLC wireless management IP (and check `Data Keep-Alive` status).',
          relatedProtocol: 'CAPWAP (Part 2)',
        },
        {
          title: 'Malformed DHCP Option 43 Hex String Prevents AP Discovery',
          triggerCondition: 'Configuring `option 43 hex 2b06f1040a0a1405` (accidentally prepending Option 43 code `2b`) or miscalculating the length byte for two WLCs (`f104...` instead of `f108...`).',
          behavior: 'The AP receives the DHCP offer normally but discards or truncates the WLC IPv4 list (see Part 2), staying disconnected from the WLC unless DNS discovery happens to succeed.',
          remediation: 'Begin IOS-XE `option 43 hex` strictly with `f1`, set length to `04` for one WLC or `08` for two WLCs, and append each WLC IPv4 octet as two hex digits.',
          relatedProtocol: 'DHCP Option 43 (Part 2)',
        },
        {
          title: 'FlexConnect Local Switching Fails on an Access Switchport',
          triggerCondition: 'Changing a branch AP from `Local` mode to `FlexConnect` with local switching enabled while leaving the switchport configured as `switchport mode access`.',
          behavior: 'The AP stays registered via untagged management traffic (see Part 3), but client frames egressing the AP with 802.1Q VLAN tags are dropped by the access port, leaving clients unable to pull IP addresses or pass traffic.',
          remediation: 'Convert the AP switchport to `switchport mode trunk`, set `switchport trunk native vlan <ap-mgmt-vlan>`, and allow all locally switched client VLANs.',
          relatedProtocol: '802.1Q Trunking (Part 3)',
        },
        {
          title: 'WLC LAG Channel-Group Mode Mismatch Causes Flap or Blackhole',
          triggerCondition: 'Configuring `channel-group 1 mode active` (LACP) on the upstream switch facing a legacy AireOS WLC static LAG (which does not speak LACP), or `mode on` against a Catalyst 9800 running LACP.',
          behavior: 'The switch places member links into suspended/independent state or drops the EtherChannel bundle completely (see Part 3), severing all AP CAPWAP tunnels simultaneously.',
          remediation: 'Match `mode on` (static) on both ends for AireOS WLCs, or configure LACP `active`/`active` on Catalyst 9800 IOS-XE port-channels and upstream switches.',
          relatedProtocol: 'WLC LAG / EtherChannel (Part 3)',
        },
        {
          title: 'AP or WLC System Clock Skew Breaks CAPWAP DTLS Handshake',
          triggerCondition: 'A WLC boots with an un-synced factory clock (e.g., year `2000` or far in the future) outside the validity window of the AP’s manufacturing-installed certificate (MIC).',
          behavior: 'Discovery succeeds, but the DTLS handshake on `UDP 5246` aborts with a certificate expired/not-yet-valid error (see Part 2), causing APs to loop continuously before reaching `Join`.',
          remediation: 'Configure reliable NTP synchronization on the WLC (and verify `show clock` falls within both AP and WLC certificate validity dates).',
          relatedProtocol: 'CAPWAP DTLS (Part 2)',
        },
      ],
      keyTakeaways: [
        'Use `show ap summary`, `show wlan summary`, `show wireless client summary`, and `show capwap summary` to localize faults across discovery, auth, and data plane.',
        'Allow both `UDP 5246` and `UDP 5247` end to end, keep NTP synced for DTLS certificates, and validate Option 43 `f1` TLV hex length.',
        'Align switchport trunking for FlexConnect local switching and match LAG mode (`on` for AireOS, LACP `active` for Catalyst 9800).',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-wlc-show-ap-summary',
      title: 'Verify Lightweight AP Registration Status',
      mode: 'Privileged EXEC',
      syntax: 'show ap summary',
      purpose:
        'Confirm which lightweight APs have completed CAPWAP discovery, DTLS, and join onto a Catalyst 9800 WLC.',
      exampleConfig: 'WLC-9800# show ap summary',
      sampleOutput: `Number of APs: 2

CC = Country Code
RD = Regulatory Domain

AP Name            Slots AP Model     Ethernet MAC   Radio MAC      CC   RD   IP Address      State        Location
------------------------------------------------------------------------------------------------------------------------
AP-FL1-EAST        2     C9120AXI-E   00a3.d14b.1120 7069.5a11.0800 IL   -E   10.10.100.21    Registered   Floor-1
AP-FL2-WEST        2     C9120AXI-E   00a3.d14b.118c 7069.5a11.0c40 IL   -E   10.10.100.22    Registered   Floor-2`,
      annotations: [
        {
          token: 'Number of APs: 2',
          explanation: 'Total APs currently joined to this WLC instance.',
        },
        {
          token: 'IP Address',
          explanation: 'AP management IPv4 address obtained via DHCP or static configuration.',
        },
        {
          token: 'State',
          explanation: '`Registered` confirms successful CAPWAP Control/DTLS join (equivalent to `Run` state).',
        },
      ],
    },
    {
      id: 'cmd-wlc-show-wlan-summary',
      title: 'Verify Configured WLANs & Security Status',
      mode: 'Privileged EXEC',
      syntax: 'show wlan summary',
      purpose:
        'Audit active SSIDs, WLAN IDs, administrative status, and configured Layer 2/Layer 3 security suites.',
      exampleConfig: 'WLC-9800# show wlan summary',
      sampleOutput: `Number of WLANs: 3

ID   Profile Name       SSID               Status Security
----------------------------------------------------------------------------------------------------
1    Corp-Enterprise    CORP-WIFI          UP     [WPA2][Auth(802.1X)]
2    Voice-WLAN         CORP-VOICE         UP     [WPA2][Auth(PSK)]
3    Guest-Portal       CORP-GUEST         DOWN   [Open][Web Auth]`,
      annotations: [
        {
          token: 'ID',
          explanation: 'Numeric WLAN ID referenced by Policy Tags and client summaries.',
        },
        {
          token: 'Status',
          explanation: '`UP` means enabled; `DOWN` (such as ID `3`) suppresses broadcasting on all APs.',
        },
        {
          token: '[WPA2][Auth(802.1X)]',
          explanation: 'Confirms WPA2 Enterprise authentication backed by RADIUS.',
        },
      ],
    },
    {
      id: 'cmd-wlc-show-client-summary',
      title: 'Inspect Connected Wireless Clients',
      mode: 'Privileged EXEC',
      syntax: 'show wireless client summary',
      purpose:
        'Check active wireless client associations, state transitions (`Auth`, `IP Learn`, `Run`), PHY protocols, and authentication methods.',
      exampleConfig: 'WLC-9800# show wireless client summary',
      sampleOutput: `Number of Clients: 2

MAC Address    AP Name        Type ID   State             Protocol Method     Role
----------------------------------------------------------------------------------------------------
a4b1.c120.4401 AP-FL1-EAST    WLAN 1    Run               11ax(5)  Dot1x      Local
a4b1.c120.4488 AP-FL2-WEST    WLAN 2    IP Learn          11ac     None       Local`,
      annotations: [
        {
          token: 'Run',
          explanation: 'Client completed association, authentication, and IP learning and is forwarding traffic normally.',
        },
        {
          token: 'IP Learn',
          explanation: 'Indicates a client stalled awaiting a DHCP lease—commonly a missing VLAN on the WLC/AP trunk.',
        },
        {
          token: '11ax(5)',
          explanation: 'Shows Wi-Fi 6 (802.11ax) operating on the 5 GHz band.',
        },
      ],
    },
    {
      id: 'cmd-ap-flexconnect-trunk',
      title: 'AP Switchport Trunk for FlexConnect Local Switching',
      mode: 'Interface Config',
      syntax: 'switchport mode trunk / switchport trunk native vlan <mgmt-vlan>',
      purpose:
        'Configure an access switchport for a FlexConnect AP performing local switching across multiple tagged client VLANs.',
      exampleConfig: `Switch(config)# interface GigabitEthernet1/0/12
Switch(config-if)# description Branch-AP-FlexConnect
Switch(config-if)# switchport mode trunk
Switch(config-if)# switchport trunk native vlan 100
Switch(config-if)# switchport trunk allowed vlan 100,110,120
Switch(config-if)# spanning-tree portfast trunk
Switch(config-if)# power inline auto`,
      sampleOutput: `Switch# show interfaces GigabitEthernet1/0/12 trunk

Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/12    on               802.1q         trunking      100

Port        Vlans allowed on trunk
Gi1/0/12    100,110,120`,
      annotations: [
        {
          token: 'switchport trunk native vlan 100',
          explanation: 'Keeps AP management VLAN 100 untagged so AP DHCP onboarding works cleanly.',
        },
        {
          token: 'allowed vlan 100,110,120',
          explanation: 'Permits AP management (100) plus locally switched corporate (110) and guest (120) client VLANs.',
        },
        {
          token: 'spanning-tree portfast trunk',
          explanation: 'Avoids 30-second STP listening/learning delays during AP reboots.',
        },
      ],
    },
    {
      id: 'cmd-wlc-lag-port-channel',
      title: 'WLC LAG Trunk Port-Channel (Catalyst 9800)',
      mode: 'Interface Config',
      syntax: 'channel-group <id> mode {active | on}',
      purpose:
        'Bundle multiple Catalyst 9800 physical uplinks into an LACP 802.1Q trunk carrying management and client VLANs (use `mode on` for legacy AireOS).',
      exampleConfig: `WLC-9800(config)# interface Port-channel1
WLC-9800(config-if)# description LAG-to-Core-Switch
WLC-9800(config-if)# switchport mode trunk
WLC-9800(config-if)# switchport trunk allowed vlan 100,110,120,200
WLC-9800(config)# interface range TenGigabitEthernet0/0/0 - 1
WLC-9800(config-if-range)# channel-group 1 mode active`,
      sampleOutput: `WLC-9800# show etherchannel summary
Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Te0/0/0(P)    Te0/0/1(P)`,
      annotations: [
        {
          token: 'Po1(SU)',
          explanation: '`S` = Layer 2 switched trunk, `U` = in use and healthy.',
        },
        {
          token: 'mode active',
          explanation: 'Enables IEEE 802.3ad LACP on Catalyst 9800 IOS-XE; replace with `mode on` when integrating a legacy AireOS static LAG.',
        },
        {
          token: 'allowed vlan 100,110,120,200',
          explanation: 'Carries AP/WLC management plus all centrally switched client VLANs.',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-wireless-fundamentals',
      targetTitle: 'Wireless LAN Fundamentals',
      relationship: 'depends-on',
      explanation:
        'CAPWAP Split-MAC APs transmit and schedule the underlying IEEE 802.11 RF channels, SSIDs/BSSIDs, and frame types covered in wireless fundamentals.',
      examScenario:
        'A WLC RRM algorithm assigns non-overlapping 5 GHz channels to Local-mode APs while each AP maintains separate BSSIDs per configured WLAN.',
    },
    {
      targetTopicId: 'ccna-vlans-trunking',
      targetTitle: 'VLANs & 802.1Q Trunking',
      relationship: 'depends-on',
      explanation:
        'FlexConnect local-switching APs, Rogue Detectors, and WLC LAG uplinks rely on 802.1Q trunks and matching native VLANs to separate client subnets.',
      examScenario:
        'Changing an AP from Local to FlexConnect local switching requires converting its switchport from access to trunk with native AP management VLAN.',
    },
    {
      targetTopicId: 'ccna-dhcp-dns-ntp',
      targetTitle: 'DHCP, DNS & NTP Services',
      relationship: 'interacts-with',
      explanation:
        'Routed Layer 3 AP onboarding relies on DHCP Option 43 (`0xF1`), DNS `CISCO-CAPWAP-CONTROLLER.<domain>`, and NTP clock accuracy for DTLS certificates.',
      examScenario:
        'APs on a branch subnet fail to discover a campus WLC until DHCP Option 43 hex `f104...` or DNS plus NTP are properly configured.',
    },
    {
      targetTopicId: 'ccna-layer2-wireless-security',
      targetTitle: 'Layer 2 & Wireless Security',
      relationship: 'secures',
      explanation:
        'WLAN GUI security tabs enforce WPA2/WPA3 Personal (PSK/SAE), WPA2/WPA3 Enterprise (802.1X + RADIUS), and rogue detection via Monitor/Rogue Detector modes.',
      examScenario:
        'Deploying `CORP-WIFI` combines a Catalyst 9800 WLAN Profile using WPA2/WPA3-Enterprise with RADIUS authentication and dedicated Monitor-mode APs.',
    },
  ],
  labGuide: {
    title: 'Onboarding Lightweight APs, Configuring FlexConnect & Provisioning a WLAN',
    estimatedMinutes: 35,
    difficulty: 'Intermediate',
    topologyPresetId: 'ccna-wireless-campus',
    objectives: [
      'Configure DHCP Option 43 hex encoding so a routed AP discovers a WLC over Layer 3.',
      'Provision an AP access port (Local mode) and trunk port (FlexConnect local switching) plus a WLC LAG trunk.',
      'Create a WLAN in the WLC GUI/CLI, assign Platinum/Silver QoS, and verify AP/client registration.',
    ],
    devices: [
      {
        name: 'WLC1',
        role: 'Catalyst 9800-CL Wireless Controller',
        platform: 'Cisco IOS-XE 17',
        interfaces: ['Te0/0/0–1 (Po1 LAG trunk, VLANs 100/110/120)', 'Vlan100 (10.10.100.5/24)'],
      },
      {
        name: 'SW1',
        role: 'Campus PoE+ Access Switch',
        platform: 'Catalyst 9300',
        interfaces: ['Gi1/0/1 (AP1 access VLAN 100)', 'Gi1/0/2 (AP2 FlexConnect trunk)', 'Po1 (LAG to WLC1)'],
      },
      {
        name: 'CORE1',
        role: 'L3 Core Switch & DHCP Server',
        platform: 'Catalyst 9500',
        interfaces: ['Vlan100 (10.10.100.1/24)', 'Vlan110 (10.10.110.1/24)', 'Vlan120 (10.10.120.1/24)'],
      },
      {
        name: 'AP1 / AP2',
        role: 'Lightweight Access Points',
        platform: 'Catalyst 9120AXI',
        interfaces: ['Gi0 (PoE+ uplink, DHCP client)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Configure DHCP Pool With Option 43',
        instruction:
          'On CORE1, define a DHCP pool for AP management VLAN 100 (`10.10.100.0/24`) advertising WLC1 (`10.10.100.5`) via Option 43 hex (`f1040a0a6405`).',
        cliHint: 'ip dhcp pool AP_MGMT -> option 43 hex f1040a0a6405',
        verificationCommand: 'show ip dhcp binding',
        expectedResult: 'AP1 and AP2 receive IPv4 leases in `10.10.100.0/24` with Option 43 encoded.',
      },
      {
        stepNumber: 2,
        title: 'Configure WLC LAG Trunk & AP Switchports',
        instruction:
          'Bundle `Te0/0/0-1` on WLC1 and matching ports on SW1 into LACP `Port-channel1` allowing VLANs `100,110,120`. Set `Gi1/0/1` to access VLAN `100` (AP1 Local) and `Gi1/0/2` to trunk native `100` allowed `100,110,120` (AP2 FlexConnect).',
        cliHint: 'channel-group 1 mode active; switchport trunk native vlan 100',
        verificationCommand: 'show etherchannel summary',
        expectedResult: '`Po1(SU)` shows both physical links bundled with `(P)` status.',
      },
      {
        stepNumber: 3,
        title: 'Verify AP Join & Provision WLAN With QoS',
        instruction:
          'Wait for AP1 and AP2 to join WLC1. Create WLAN ID 1 (`CORP-WIFI`, WPA2-Enterprise) mapped to VLAN `110` with `Silver` QoS and WLAN ID 2 (`CORP-VOICE`, VLAN `120`) with `Platinum` QoS.',
        cliHint: 'WLC GUI: Configuration > Tags & Profiles > WLANs / Policy',
        verificationCommand: 'show ap summary && show wlan summary',
        expectedResult: 'Both APs report `Registered`, and both WLANs report `UP` with the expected security suites.',
      },
      {
        stepNumber: 4,
        title: 'Enable FlexConnect Local Switching on AP2',
        instruction:
          'Assign AP2 to FlexConnect mode and create a branch Policy Profile with central switching disabled (local switching enabled) bound to VLAN `110`.',
        cliHint: 'show wireless client summary',
        verificationCommand: 'show wireless client summary',
        expectedResult: 'A client associated to AP2 enters `Run` state and pulls a `10.10.110.x` DHCP lease switched directly through SW1 `Gi1/0/2`.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom: 'AP1 receives a DHCP IP address in VLAN 100 but never appears in `show ap summary`.',
        rootCause: 'DHCP Option 43 hex string accidentally omitted `f104` or included Option code `2b`, or NTP clock skew broke DTLS certificate validation.',
        fix: 'Set `option 43 hex f1040a0a6405`, verify `UDP 5246/5247` reachability, and sync WLC1 clock via NTP.',
      },
      {
        symptom: 'Clients on AP2 (FlexConnect local switching) authenticate successfully but remain stuck in `IP Learn`.',
        rootCause: 'SW1 `Gi1/0/2` was left as an access port in VLAN 100, dropping tagged client VLAN 110 frames from AP2.',
        fix: 'Change `Gi1/0/2` to `switchport mode trunk` with `native vlan 100` and `allowed vlan 100,110,120`.',
      },
      {
        symptom: 'LAG `Po1` drops into suspended state after connecting a legacy AireOS WLC.',
        rootCause: 'Upstream switch used `channel-group 1 mode active` (LACP), which AireOS static LAG does not negotiate.',
        fix: 'Configure `channel-group 1 mode on` on the switch trunk facing the AireOS WLC (or keep `active` on Catalyst 9800).',
      },
    ],
  },
};
