import type { Topic } from '@/types/curriculum';

export const catalystCenterAssuranceTopic: Topic = {
  id: 'catalyst-center-assurance',
  certId: 'ccnp-enarsi',
  domainId: 'enarsi-d4',
  blueprintCode: '4.4',
  title: 'Cisco Catalyst Center Assurance & Telemetry',
  subtitle: 'NCP/NDP Architecture, MDT & NetFlow v9 Framing, 0–10 Health Scores, AI Analytics, Path Trace & Intelligent Capture',
  summary: 'End-to-end Cisco Catalyst Center (formerly DNA Center) Assurance architecture and ENARSI 4.7 troubleshooting: NCP/NDP control and data planes, pxGrid integration, HTTP/2 + gRPC streaming telemetry and NetFlow v9 wire framing, 0–10 Network/Device/Client/Application health scores, AI Network Analytics, Machine Reasoning Engine, Path Trace, and Intelligent Capture (iCAP).',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 70,
  protocolTags: ['Troubleshooting', 'Services', 'Security', 'Routing'],
  rfcReferences: [
    'RFC 3954 (Cisco NetFlow v9)',
    'RFC 6241 (NETCONF Protocol)',
    'RFC 8641 (YANG-Push Subscriptions)',
    'RFC 9113 (HTTP/2)',
  ],
  officialDocs: [
    {
      title: 'Cisco Catalyst Center Assurance User Guide',
      source: 'Cisco Design Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/dna-center/2-3-7/user_guide/b_cisco_dna_center_ug_2_3_7.html',
      note: 'Covers Network, Device, Client, and Application Health, Issues, AI Network Analytics, Path Trace, and Intelligent Capture.',
    },
    {
      title: 'Model-Driven Telemetry Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/prog/configuration/1712/b_1712_programmability_cg/m_telemetry_iosxe.html',
      note: 'Details `telemetry ietf subscription` gRPC-TLS receivers on TCP 25103, XPath filters, and `kvGPB` encoding.',
    },
    {
      title: 'RFC 9113: HTTP/2',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc9113',
      note: 'Defines the 9-octet HTTP/2 frame header carrying gRPC Model-Driven Telemetry and iCAP streams.',
    },
    {
      title: 'RFC 3954: Cisco Systems NetFlow Services Export Version 9',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc3954',
      note: 'Defines the 20-byte NetFlow v9 export header (`sysUpTime`, `UNIX Secs`, Sequence Number, Source ID) used on UDP 6007.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Cisco Catalyst Center Appliance (NCP & NDP)',
      roleInDomain: 'Controller Provisioning Plane (NCP) & Assurance Analytics Engine (NDP)',
      protocolExchange: 'NCP discovers inventory and pushes site telemetry configurations over NETCONF (TCP 830) and SSH (TCP 22); NDP ingests gRPC MDT (TCP 25103), NetFlow v9 (UDP 6007), Syslog (UDP 514), SNMP traps (UDP 162), and `iCAP` (TCP 32626).',
      failureImpact: 'Blocked collector ports, expired `DNAC-CA` PKI trustpoints, or omitted telemetry pushes leave devices with Health Score `0` (`No Data`) or `Partial Collection Failure`.',
    },
    {
      equipmentType: 'WAN / Core Router (Catalyst 8000 / ISR)',
      roleInDomain: 'Routing, Flexible NetFlow Exporter & Streaming Telemetry Source',
      protocolExchange: 'Exports `NBAR2` / AVC Flexible NetFlow v9 records to NDP on UDP 6007, streams gRPC-TLS interface and routing operational data on TCP 25103, and replies to Path Trace CEF/FIB queries.',
      failureImpact: 'Unsynchronized NTP skews NetFlow `UNIX Secs` timestamps, and stale out-of-band CLI edits cause Path Trace to evaluate outdated routing tables.',
    },
    {
      equipmentType: 'Campus Access Switch (Catalyst 9300) & WLC (9800)',
      roleInDomain: 'Wired/Wireless Client Onboarding, Telemetry & iCAP Source',
      protocolExchange: 'Reports 802.1X, DHCP, PoE, RF RSSI/SNR, and roaming telemetry via gRPC MDT (TCP 25103), Syslog, and SNMP, while streaming live `iCAP` captures over TCP 32626.',
      failureImpact: 'Broken `telemetry ietf subscription` or unreachable `TCP 32626` blinds Client 360 onboarding timelines and prevents remote packet capture.',
    },
    {
      equipmentType: 'Cisco ISE Policy Services Node',
      roleInDomain: 'Identity, SGT & AAA Context Provider (`pxGrid`)',
      protocolExchange: 'Streams authenticated usernames, endpoint profiles, Security Group Tags (SGTs), 802.1X/MAB failure reasons, and RADIUS CoA events to Catalyst Center over `pxGrid` (TCP 8910).',
      failureImpact: 'When `pxGrid` disconnects, Client 360 displays only IP/MAC addresses without usernames, SGTs, or authentication root causes.',
    },
  ],
  prerequisites: ['device-management', 'network-assurance-troubleshooting'],
  relatedTopicIds: [
    'device-management',
    'network-assurance-troubleshooting',
    'router-security-copp-urpf',
  ],
  sections: [
    {
      id: 'catalyst-center-assurance-s1',
      heading: 'Catalyst Center Assurance Architecture & Telemetry Ingestion',
      summary: 'Separate the Network Control Platform from the Network Data Platform, map collector ports and `pxGrid`, inspect HTTP/2 gRPC and NetFlow v9 framing, and trace site telemetry pushes.',
      content: [
        'Cisco Catalyst Center divides network operations between a provisioning plane and a real-time analytics plane. On the ENARSI v1.1 blueprint (Objective 4.7), troubleshooting with Catalyst Center Assurance starts by knowing which appliance subsystem owns configuration pushes versus telemetry ingestion.',
        'This part maps the Network Control Platform (NCP), Network Data Platform (NDP), and Cisco ISE `pxGrid` integration, examines the wire headers for gRPC streaming telemetry and NetFlow v9, and traces how site-level telemetry pushes configure IOS-XE devices.',
      ],
      lessons: [
        {
          id: 'catalyst-center-assurance-s1-l1',
          heading: 'NCP, NDP, pxGrid & Collector Ports',
          summary: 'Distinguish NCP control-plane orchestration from NDP assurance ingestion, Cisco ISE `pxGrid` enrichment, and exact collector ports.',
          content: [
            'Catalyst Center separates intent-based orchestration from telemetry analytics using two internal platforms. The Network Control Platform (NCP) handles device discovery, inventory synchronization, site assignment, configuration provisioning, and Cisco ISE registration. The Network Data Platform (NDP) acts as the big-data Assurance engine that ingests, normalizes, correlates, and stores operational telemetry.',
            'To enrich device and link telemetry with user identity, Catalyst Center integrates with Cisco ISE over `pxGrid` on `TCP 8910` (with legacy `XMPP` deployments historically using `TCP 5222`). Through `pxGrid`, ISE supplies authenticated usernames, endpoint profiling groups, Security Group Tags (SGTs), 802.1X or MAB authentication failure reasons, and RADIUS Change of Authorization (CoA) context directly into Client 360.',
            'Every telemetry stream between managed IOS-XE nodes and Catalyst Center uses a distinct transport port. Firewall or CoPP rules blocking even one port cause partial Assurance visibility—such as reachable inventory in NCP paired with missing application graphs or blank packet captures in NDP.',
          ],
          comparisonTable: {
            headers: ['Channel / Protocol', 'Transport & Port', 'Direction', 'Assurance Purpose'],
            rows: [
              [
                'Streaming Telemetry (MDT gRPC-TLS)',
                '`TCP 25103`',
                'Device -> NDP',
                'Near-real-time interface, CPU, RF, and `kvGPB` state pushes',
              ],
              [
                'Intelligent Capture (`iCAP`)',
                '`TCP 32626`',
                'WLC / AP -> NDP',
                'Live and anomaly-triggered wireless packet captures',
              ],
              [
                'Flexible NetFlow / AVC',
                '`UDP 6007`',
                'Device -> NDP',
                'Application Recognition (`NBAR2`) and flow export for Application Health',
              ],
              [
                'Syslog & SNMP Traps',
                '`UDP 514` / `UDP 162`',
                'Device -> NDP',
                'Asynchronous link, protocol, and hardware fault events',
              ],
              [
                'SNMP Polling & NETCONF/YANG',
                '`UDP 161` / `TCP 830`',
                'NCP <-> Device',
                'Inventory collection, telemetry config push, and Command Runner',
              ],
              [
                'Cisco ISE `pxGrid`',
                '`TCP 8910` (legacy `5222`)',
                'ISE <-> NCP/NDP',
                'Usernames, endpoint profiles, SGTs, 802.1X/MAB failures, CoA',
              ],
              [
                'SSH Device CLI & `maglev` CLI',
                '`TCP 22` / `TCP 2222`',
                'Admin / NCP -> Node',
                'CLI fallback provisioning (`22`) and Catalyst Center `maglev` shell (`2222`)',
              ],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Distinct Collector Ports for NetFlow and MDT',
            body: 'Generic NetFlow labs often default to `UDP 2055` or `9995`, whereas Catalyst Center NDP listens for Flexible NetFlow / AVC specifically on `UDP 6007` and receives gRPC Model-Driven Telemetry over TLS on `TCP 25103`.',
          },
          keyTakeaways: [
            'NCP manages discovery, inventory, and configuration pushes; NDP ingests, normalizes, and correlates Assurance telemetry.',
            'Cisco ISE `pxGrid` (`TCP 8910`) supplies user, SGT, endpoint profile, and 802.1X/MAB failure context to Assurance.',
            'Verify `TCP 25103` (MDT), `UDP 6007` (NetFlow), `TCP 32626` (`iCAP`), `UDP 514` (Syslog), `UDP 161/162` (SNMP), and `TCP 830` (NETCONF).',
          ],
        },
        {
          id: 'catalyst-center-assurance-s1-l2',
          heading: 'Wire Framing: HTTP/2 + gRPC MDT & NetFlow v9 Export',
          summary: 'Inspect the HTTP/2 + gRPC message framing carrying MDT/iCAP over TLS and the RFC 3954 NetFlow v9 header sent to UDP 6007.',
          content: [
            'Unlike legacy SNMP polling where a manager repeatedly queries MIB tables, Model-Driven Telemetry (MDT) opens an outbound TLS-encrypted HTTP/2 socket from the IOS-XE device to Catalyst Center on `TCP 25103` (while `iCAP` streams use the same HTTP/2 + gRPC framing on `TCP 32626`). Each YANG `XPath` subscription rides inside an HTTP/2 `DATA` frame carrying a 5-byte gRPC length-prefixed header followed by Protobuf or `kvGPB` payload.',
            'Application Health and AVC visibility still rely on Flexible NetFlow v9 exported over `UDP 6007` per RFC 3954. Because NetFlow v9 runs over connectionless UDP, its 20-byte packet header embeds `sysUpTime`, `UNIX Secs`, a `Sequence Number` for drop detection, and a `Source ID` to isolate Template IDs per exporter. If device NTP drifts, `UNIX Secs` shifts relative to syslog and MDT timestamps, breaking correlation.',
          ],
          headerDiagrams: [
            {
              id: 'catalyst-center-assurance-s1-l2-hd1-http-2-frame-header-rfc-9113-grpc-message-header',
              title: 'HTTP/2 Frame Header (RFC 9113) + gRPC Message Header',
              subtitle: 'Used by Model-Driven Telemetry (TCP 25103) and Intelligent Capture (TCP 32626) inside TLS',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 (Protocol 6, TCP)',
                'TCP (Dst 25103 MDT / Dst 32626 iCAP)',
                'TLS 1.2 / 1.3 Encrypted Record',
                'HTTP/2 Frame Header (9 B) + gRPC Prefix (5 B)',
              ],
              totalOverheadBytes: '14 bytes fixed + variable',
              fields: [
                {
                  name: 'Length',
                  bits: '24 bits',
                  offset: 'Bytes 0–2',
                  valueExample: '0x0001A4 (420 bytes)',
                  description: 'Unsigned 24-bit payload length of the HTTP/2 frame excluding this 9-byte header; allows NDP to delimit each frame on the stream.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Type',
                  bits: '8 bits',
                  offset: 'Byte 3',
                  valueExample: '0x00 (DATA)',
                  description: 'HTTP/2 frame type: `0x00` `DATA` carries gRPC bytes, `0x01` `HEADERS` opens streams, `0x04` `SETTINGS` negotiates parameters, `0x06` `PING` checks liveness, and `0x07` `GOAWAY` closes connections gracefully.',
                  colorTone: 'blue',
                },
                {
                  name: 'Flags',
                  bits: '8 bits',
                  offset: 'Byte 4',
                  valueExample: '0x01 (END_STREAM)',
                  description: 'Type-specific boolean flags such as `END_STREAM` (`0x01`) or `END_HEADERS` (`0x04`) controlling stream and header block boundaries.',
                  colorTone: 'amber',
                },
                {
                  name: 'R',
                  bits: '1 bit',
                  offset: 'Byte 5, bit 0',
                  valueExample: '0',
                  description: 'Reserved bit set to `0` by the sender and ignored upon receipt per RFC 9113 §4.1.',
                  colorTone: 'violet',
                },
                {
                  name: 'Stream Identifier',
                  bits: '31 bits',
                  offset: 'Bytes 5–8 (bits 41–71)',
                  valueExample: '0x00000001',
                  description: 'Identifies the logical bidirectional HTTP/2 stream; multiple MDT subscriptions multiplex concurrently over one `TCP 25103` socket.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Compressed-Flag',
                  bits: '8 bits',
                  offset: 'Byte 9',
                  valueExample: '0x00 (Uncompressed)',
                  description: 'First byte of the gRPC length-prefixed message indicating uncompressed (`0`) or compressed (`1`) Protobuf data.',
                  colorTone: 'amber',
                },
                {
                  name: 'Message-Length',
                  bits: '32 bits',
                  offset: 'Bytes 10–13',
                  valueExample: '0x0000019F (415 bytes)',
                  description: 'Big-endian 32-bit length of the serialized Protobuf or Cisco `kvGPB` message body that follows.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Protobuf / kvGPB Payload',
                  bits: 'Variable',
                  offset: 'Bytes 14+',
                  valueExample: 'telemetry.Telemetry (node_id, subscription_id, data_gpbkv)',
                  description: 'Encoded `kvGPB` telemetry metrics (YANG `XPath` keys and values) or `iCAP` packet-capture payload parsed by NDP.',
                  colorTone: 'emerald',
                },
              ],
            },
            {
              id: 'catalyst-center-assurance-s1-l2-hd2-netflow-v9-export-packet-header-rfc-3954',
              title: 'NetFlow v9 Export Packet Header (RFC 3954)',
              subtitle: 'Sent over UDP 6007 to Catalyst Center NDP for Application Health and AVC',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 (Protocol 17, UDP)',
                'UDP (Dst 6007)',
                'NetFlow v9 Packet Header (20 B)',
              ],
              totalOverheadBytes: '20 bytes',
              fields: [
                {
                  name: 'Version Number',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '9',
                  description: 'NetFlow export format version set to `9` per RFC 3954 so NDP invokes its template-driven v9 decoder.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Count',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '18',
                  description: 'Total number of Template, Options Template, and Data FlowSets contained in this export datagram.',
                  colorTone: 'emerald',
                },
                {
                  name: 'sysUpTime',
                  bits: '32 bits',
                  offset: 'Bytes 4–7',
                  valueExample: '0x05265C00 (86,400,000 ms)',
                  description: 'Milliseconds since the IOS-XE exporter last booted; NDP combines this with flow start/end offsets to compute flow durations.',
                  colorTone: 'amber',
                },
                {
                  name: 'UNIX Secs',
                  bits: '32 bits',
                  offset: 'Bytes 8–11',
                  valueExample: '0x693F6D20',
                  description: 'Epoch seconds since 0000 UTC 1970 from the exporter clock; accurate NTP synchronization prevents timeline skew in Assurance.',
                  colorTone: 'violet',
                },
                {
                  name: 'Sequence Number',
                  bits: '32 bits',
                  offset: 'Bytes 12–15',
                  valueExample: '41209',
                  description: 'Monotonic export packet counter per observation domain, enabling NDP to detect dropped UDP 6007 datagrams.',
                  colorTone: 'rose',
                },
                {
                  name: 'Source ID',
                  bits: '32 bits',
                  offset: 'Bytes 16–19',
                  valueExample: '0x00000001',
                  description: '32-bit observation domain ID scoping NetFlow v9 Template IDs per device so templates from different routers do not collide.',
                  colorTone: 'emerald',
                },
              ],
            },
          ],
          callout: {
            type: 'rfc-note',
            title: 'Why NTP Matters Inside the RFC 3954 Header',
            body: 'Every NetFlow v9 datagram carries `UNIX Secs` directly from the exporter system clock. If NTP fails on a router, NDP plots Application Health traffic in the wrong time window or discards misaligned correlation records.',
          },
          keyTakeaways: [
            'MDT (`TCP 25103`) and `iCAP` (`TCP 32626`) encapsulate `kvGPB` / Protobuf payloads inside 9-byte HTTP/2 frames plus 5-byte gRPC message prefixes.',
            'NetFlow v9 (`UDP 6007`) carries a 20-byte RFC 3954 header containing `sysUpTime`, `UNIX Secs`, `Sequence Number`, and `Source ID`.',
            'Accurate NTP on managed routers and switches keeps `UNIX Secs` aligned with NDP syslog and MDT timelines.',
          ],
        },
        {
          id: 'catalyst-center-assurance-s1-l3',
          heading: 'Site Telemetry Settings & IOS-XE Push',
          summary: 'Trace how Catalyst Center `Update Telemetry Settings` provisions PKI trustpoints, subscriptions, NetFlow exporters, Syslog, and SNMP onto IOS-XE devices.',
          content: [
            'Manual CLI telemetry configuration across hundreds of switches and routers is error-prone, so Catalyst Center manages Assurance collectors declaratively through Site Hierarchy Telemetry Settings. When an engineer selects a site or device and runs `Update Telemetry Settings` (or `Force Configuration Push`), NCP translates those site servers into device-specific IOS-XE CLI blocks via NETCONF (`TCP 830`) or SSH (`TCP 22`).',
            'A successful push installs PKI trustpoints (`DNAC-CA` or `sdn-network-infra-iwan`) so the device trusts the Catalyst Center TLS certificate on `TCP 25103`, enables `netconf-yang`, creates `telemetry ietf subscription` stanzas using `grpc-tls`, adds `logging host` (`UDP 514`) and `snmp-server host` (`UDP 162`), configures `flow exporter` (`UDP 6007`) with `ip nbar protocol-discovery` (`NBAR2`), and aligns NTP, AAA, and DNS servers.',
          ],
          sequence: [
            {
              label: '1. Discovery & Inventory',
              detail: 'NCP discovers devices via CDP, `LLDP`, or IP ranges using SNMP (`UDP 161`), SSH (`TCP 22`), and NETCONF (`TCP 830`).',
            },
            {
              label: '2. Site Assignment',
              detail: 'Assigning a device to a Site binds global or site-level Network Settings (NTP, DNS, AAA, Syslog, SNMP, NetFlow collectors).',
            },
            {
              label: '3. PKI Trustpoint & Certificate Enrollment',
              detail: 'NCP pushes `DNAC-CA` (or `sdn-network-infra-iwan`) trustpoint certificates so outbound `TCP 25103` gRPC-TLS sessions authenticate NDP.',
            },
            {
              label: '4. Telemetry Configuration Push',
              detail: '`Update Telemetry Settings` / `Force Configuration Push` writes `telemetry ietf subscription`, `flow exporter` (`UDP 6007`), `ip nbar protocol-discovery`, `logging host`, and `snmp-server host`.',
            },
            {
              label: '5. NDP Ingestion & Normalization',
              detail: 'The IOS-XE device opens `TCP 25103` MDT streams and exports UDP telemetry, populating 0–10 Assurance Health Scores.',
            },
          ],
          keyTakeaways: [
            'Run `Update Telemetry Settings` or `Force Configuration Push` after modifying site collector settings or onboarding new hardware.',
            'The push installs PKI trustpoints (`DNAC-CA`), `netconf-yang`, `telemetry ietf subscription` (`TCP 25103`), `flow exporter` (`UDP 6007`), `NBAR2`, Syslog, SNMP, NTP, AAA, and DNS.',
            'Missing certificates or skipped pushes leave managed devices reachable in NCP yet dark in NDP.',
          ],
        },
      ],
      equipmentDiagram: {
        id: 'eq-catalyst-center-assurance',
        title: 'Catalyst Center Assurance Control, Telemetry & Identity Planes',
        caption: 'NCP provisions telemetry over NETCONF/SSH, ISE feeds identity via pxGrid (TCP 8910), and network devices stream MDT, NetFlow v9, Syslog, SNMP, and iCAP to NDP.',
        nodes: [
          {
            id: 'catcenter',
            label: 'Catalyst-Center',
            role: 'NCP / NDP Collector',
            x: 50,
            y: 50,
            tone: 'violet',
          },
          {
            id: 'rtr',
            label: 'Core-Cat8000',
            role: 'WAN Router / NetFlow',
            x: 15,
            y: 22,
            tone: 'zinc',
          },
          {
            id: 'sw',
            label: 'Access-Cat9300',
            role: 'Campus Switch / Onboarding',
            x: 85,
            y: 22,
            tone: 'emerald',
          },
          {
            id: 'wlc',
            label: 'WLC-9800',
            role: 'Wireless Controller / iCAP',
            x: 15,
            y: 78,
            tone: 'violet',
          },
          {
            id: 'ise',
            label: 'Cisco-ISE',
            role: 'Identity / pxGrid',
            x: 85,
            y: 78,
            tone: 'violet',
          },
        ],
        links: [
          {
            fromId: 'rtr',
            toId: 'catcenter',
            label: 'MDT gRPC + NetFlow v9',
            protocol: 'TCP 25103 / UDP 6007',
            bidirectional: true,
          },
          {
            fromId: 'sw',
            toId: 'catcenter',
            label: 'NETCONF + Syslog + SNMP',
            protocol: 'TCP 830 / UDP 514, 161-162',
            bidirectional: true,
          },
          {
            fromId: 'wlc',
            toId: 'catcenter',
            label: 'MDT gRPC + iCAP',
            protocol: 'TCP 25103 / TCP 32626',
            bidirectional: true,
          },
          {
            fromId: 'ise',
            toId: 'catcenter',
            label: 'pxGrid User, SGT & AAA',
            protocol: 'TCP 8910',
            bidirectional: true,
          },
        ],
      },
      keyTakeaways: [
        'NCP orchestrates discovery and CLI/NETCONF provisioning; NDP ingests and analyzes Assurance telemetry.',
        'Confirm exact Assurance ports (`TCP 25103`, `UDP 6007`, `TCP 32626`, `TCP 8910`, `TCP 830`, `UDP 514`, `UDP 161/162`) along the management path.',
        'Use `Update Telemetry Settings` and `Force Configuration Push` to deploy consistent trustpoints, MDT subscriptions, NetFlow exporters, and NTP.',
      ],
    },
    {
      id: 'catalyst-center-assurance-s2',
      heading: 'Monitoring, Health Scores, Network Health & Device Health',
      summary: 'Interpret the 0–10 health score model across Network Health, Device 360 with Time Travel, Client 360 onboarding/connectivity scores, and Application Experience.',
      content: [
        'Once telemetry flows into NDP, Catalyst Center aggregates thousands of raw metrics into a unified `0–10` health score across Network devices, Clients, and Applications. Rather than hunting through raw counters first, engineers triage outages top-down from score degradation to individual 360 views.',
        'This part covers the `0–10` health scale and Network Health KPIs, Device 360 and Network Time Travel, and Client 360 versus Application Experience metrics.',
      ],
      lessons: [
        {
          id: 'catalyst-center-assurance-s2-l1',
          heading: 'Health Score Scale 0–10 & Network Health KPIs',
          summary: 'Decode the green/amber/red/grey `0–10` health score bands and the KPIs driving Network Health across routing, switching, wireless, and SD-Access.',
          content: [
            'Every health dashboard in Catalyst Center uses a standardized `0–10` numerical scale to express operational status at a glance. Scores `8–10` (green) indicate Healthy operation within normal bounds, `4–7` (amber) indicate Fair status with moderate degradation or non-critical warnings, `1–3` (red) indicate Poor status with active service impact, and `0` (grey) means `No Data` rather than a healthy idle link.',
            'The Overall Network Health dashboard breaks scores down by device role: Routers, Core, Distribution, Access, WLCs, and APs. NDP computes each device’s score from weighted Key Performance Indicators (KPIs) including Availability/Reachability, Routing/Connectivity (BGP, OSPF, EIGRP, and SD-Access fabric control plane), hardware health (CPU, memory, temperature, power), interface errors/drops/utilization, and PoE draw.',
          ],
          comparisonTable: {
            headers: [
              'Health Score',
              'Color & State',
              'Meaning',
              'Typical Network Health KPI Triggers',
            ],
            rows: [
              [
                '`8–10`',
                'Green — Healthy',
                'Normal operation',
                'Devices reachable, low interface drops/errors, CPU/memory nominal',
              ],
              [
                '`4–7`',
                'Amber — Fair',
                'Degraded / warning',
                'Elevated CRC/input errors, high interface utilization, or minor PoE/RF warning',
              ],
              [
                '`1–3`',
                'Red — Poor',
                'Service-impacting fault',
                'Device unreachable, routing adjacency drop, fabric border/control-plane failure, CPU spike',
              ],
              [
                '`0`',
                'Grey — No Data',
                'Telemetry absent',
                'NDP receives no SNMP/MDT/NetFlow updates for the evaluation window',
              ],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Treat Score 0 (Grey) as a Telemetry Fault First',
            body: 'A score of `0` does not mean zero traffic or a `1–3` failure; it means NDP lacks current data. Check device reachability, `TCP 25103` MDT, SNMP polling, and `Update Telemetry Settings` before assuming a data-plane outage.',
          },
          keyTakeaways: [
            'Health scores map to `8–10` (Healthy/green), `4–7` (Fair/amber), `1–3` (Poor/red), and `0` (No Data/grey).',
            'Network Health evaluates Routers, Core, Distribution, Access, WLCs, and APs across reachability, routing/fabric, hardware, interfaces, and PoE.',
            'Score `0` indicates missing telemetry ingestion rather than a degraded `1–3` device metric.',
          ],
        },
        {
          id: 'catalyst-center-assurance-s2-l2',
          heading: 'Device Health, Device 360 & Network Time Travel',
          summary: 'Correlate historical CPU, interface, routing, and syslog faults inside Device 360 using Network Time Travel, Neighbor Topology, and Command Runner.',
          content: [
            'Clicking any router, switch, WLC, or AP in Network Health opens its `Device 360` page, unifying real-time and historical diagnostics in one view. At the top sits Network Time Travel, a timeline slider that lets engineers rewind device health, interface counters, and active issues back up to `14 days` at granular resolution (or up to `30 days` with extended data retention) to inspect conditions exactly when a transient outage occurred.',
            'Below the timeline, `Device 360` displays Neighbor Topology derived from CDP and `LLDP`, live BGP/OSPF/EIGRP routing protocol neighbor state, hardware environmentals, correlated Syslog events, and open Issues. From the same pane, operators can launch Path Trace directly from the device or invoke Command Runner to execute read-only IOS-XE `show` commands via NCP without opening a separate SSH terminal.',
          ],
          sequence: [
            {
              label: '1. Filter Network Health by Role or Site',
              detail: 'Locate the affected Router, Core, Access switch, or WLC showing a `1–3` (Poor) or `4–7` (Fair) score.',
            },
            {
              label: '2. Rewind Network Time Travel',
              detail: 'Scrub the `Device 360` timeline back (up to `14 days` granular / `30 days` extended) to align with the user-reported incident window.',
            },
            {
              label: '3. Correlate Routing, Neighbors & Interfaces',
              detail: 'Inspect `CDP`/`LLDP` Neighbor Topology, BGP/OSPF/EIGRP state, interface CRC/queue drops, and CPU/memory spikes at that exact timestamp.',
            },
            {
              label: '4. Validate Live CLI via Command Runner or Path Trace',
              detail: 'Run read-only `show` commands in Command Runner or launch a hop-by-hop Path Trace (Part 4) directly from `Device 360`.',
            },
          ],
          keyTakeaways: [
            'Network Time Travel retains up to `14 days` of granular Assurance telemetry (up to `30 days` extended) for post-incident root-cause analysis.',
            '`Device 360` combines `CDP`/`LLDP` Neighbor Topology, BGP/OSPF/EIGRP routing state, Syslog, Issues, Path Trace launch, and Command Runner.',
            'Command Runner executes read-only `show` verification via NCP without leaving the Assurance console.',
          ],
        },
        {
          id: 'catalyst-center-assurance-s2-l3',
          heading: 'Client 360 Onboarding vs. Connectivity & Application Experience',
          summary: 'Separate wired/wireless Onboarding failures from post-connect RF/path Connectivity drops in Client 360, and monitor Application Health via NBAR2 and ThousandEyes.',
          content: [
            'Client Health and `Client 360` track both wired and wireless endpoints by separating two distinct lifecycle phases: Onboarding and Connectivity. The Onboarding score isolates pre-traffic stages—wireless Association, 802.1X/AAA authentication (enriched by ISE `pxGrid`), DHCP lease acquisition, WebAuth portal redirects, and DNS resolution—so an authentication timeout never masquerades as a Wi-Fi coverage problem.',
            'Once an endpoint obtains an IP address, the Connectivity score evaluates ongoing session quality using wireless `RSSI`, SNR, negotiated data rates, frame retries, roaming transitions, and throughput. `Client 360` pairs these charts with an interactive Event Viewer timeline and on-demand `iCAP` packet capture triggers (Part 4) for deep wireless debugging.',
            'Application Health complements client metrics by combining `NBAR2` Deep Packet Inspection and Flexible NetFlow (`UDP 6007`) on campus/WAN nodes with Cisco ThousandEyes Enterprise Agents. ThousandEyes synthetic tests measure external SaaS and WAN network latency, jitter, packet loss, and HTTP/DNS response times alongside internal NetFlow application throughput.',
          ],
          comparisonTable: {
            headers: [
              'Client 360 Dimension',
              'Tracked KPIs',
              'Primary Data Sources',
              'Typical Root Cause',
            ],
            rows: [
              [
                'Onboarding Score',
                'Association, 802.1X/MAB/AAA, DHCP, WebAuth, DNS',
                'WLC/Switch MDT, Syslog, ISE `pxGrid` (`TCP 8910`)',
                'Expired cert, wrong RADIUS policy, DHCP pool exhaustion, unreachable DNS',
              ],
              [
                'Connectivity Score',
                '`RSSI`, SNR, MCS/data rates, retries, roaming, throughput',
                'WLC/AP MDT (`TCP 25103`), Switch interface stats, `iCAP`',
                'Co-channel interference, sticky client low `RSSI`, AP coverage hole, port errors',
              ],
              [
                'Application Health',
                'Throughput, packet loss, jitter, latency, app latency',
                '`NBAR2` + AVC NetFlow v9 (`UDP 6007`), ThousandEyes Agents',
                'WAN congestion, missing QoS DSCP marking, ISP transit loss, server delay',
              ],
            ],
          },
          keyTakeaways: [
            'Client 360 separates Onboarding (Association, 802.1X/AAA, DHCP, WebAuth, DNS) from Connectivity (`RSSI`, SNR, data rates, retries, roaming, throughput).',
            'Event Viewer fuses WLC/switch telemetry with ISE `pxGrid` events to pinpoint the exact failing onboarding phase.',
            'Application Health combines `NBAR2`/AVC Flexible NetFlow (`UDP 6007`) with Cisco ThousandEyes Enterprise Agents.',
          ],
        },
      ],
      keyTakeaways: [
        'Use the `0–10` health scale (`8–10` green, `4–7` amber, `1–3` red, `0` grey No Data) to separate real outages from telemetry loss.',
        'Device 360 and Network Time Travel (`14 days` granular / `30 days` extended) pinpoint historical routing, interface, and hardware faults.',
        'Client 360 separates Onboarding from Connectivity KPIs, while Application Health merges `NBAR2` NetFlow v9 (`UDP 6007`) with ThousandEyes.',
      ],
    },
    {
      id: 'catalyst-center-assurance-s3',
      heading: 'Issues, AI Network Analytics & Machine Reasoning Engine',
      summary: 'Triage P1–P4 Issues with Global/Site scope and leverage ML-driven AI Network Analytics and automated MRE/MRKB workflows.',
      content: [
        'Raw syslog messages and SNMP traps overwhelm operations teams during major network events. Catalyst Center Assurance correlates related symptoms into structured Issues, ranks business impact, and applies machine learning and automated reasoning workflows to accelerate triage.',
        'This part examines Issue priority tiers `P1–P4` and their diagnostic drawers, followed by AI Network Analytics dynamic baselining and the Machine Reasoning Engine (MRE).',
      ],
      lessons: [
        {
          id: 'catalyst-center-assurance-s3-l1',
          heading: 'Issue Priorities P1–P4 & Root-Cause Workflows',
          summary: 'Prioritize network incidents from P1 Critical to P4 Low using Global vs. Site scope and the four-part Issue remediation workflow.',
          content: [
            'Assurance Issues replace raw event floods by correlating multiple telemetry signals—such as an interface flap, OSPF neighbor down trap, and sudden client onboarding failures—into a single actionable incident. Each Issue is scoped either Globally across the enterprise or to a specific Site hierarchy node so regional teams focus only on impacted locations.',
            'Catalyst Center assigns every Issue a priority from `P1` (Critical) down to `P4` (Low) based on service severity and blast radius. Opening an Issue reveals four standardized sections: Summary (what failed and when), Impact (exact count of affected devices, sites, or wired/wireless clients), Root Cause (the most probable underlying trigger from correlated telemetry), and Suggested Actions (step-by-step remediation checks, often including one-click MRE execution).',
          ],
          comparisonTable: {
            headers: [
              'Priority',
              'Severity Level',
              'Typical Blast Radius',
              'Example Catalyst Center Issues',
            ],
            rows: [
              [
                '`P1`',
                'Critical',
                'Core/WAN outage, WLC down, wide client outage',
                'Device Unreachable, BGP/OSPF Core Neighbor Down, Fabric Control-Plane Down',
              ],
              [
                '`P2`',
                'High',
                'Site/floor impact or severe degradation',
                'High DHCP failure rate at site, AAA server unreachable, excessive RF interference',
              ],
              [
                '`P3`',
                'Medium',
                'Localized link, PoE, or minor protocol warning',
                'Interface CRC/input errors above threshold, PoE budget warning, AP channel change',
              ],
              [
                '`P4`',
                'Low',
                'Informational or single non-critical anomaly',
                'Minor environmental notice, transient single-client onboarding retry',
              ],
            ],
          },
          keyTakeaways: [
            'Issues are ranked `P1` (Critical) through `P4` (Low) and filtered by Global or Site scope.',
            'Every Issue provides Summary, Impact, Root Cause, and Suggested Actions—eliminating raw syslog correlation guesswork.',
            'Engineers can mark issues Resolved, Ignored, or Snoozed while tracking recurrence in Assurance.',
          ],
        },
        {
          id: 'catalyst-center-assurance-s3-l2',
          heading: 'AI Network Analytics & Machine Reasoning Engine',
          summary: 'Replace static alert thresholds with AI Network Analytics baselining and automate multi-step TAC troubleshooting with MRE and MRKB.',
          content: [
            'Static thresholds either flood dashboards during busy Monday mornings or miss subtle regressions on quiet branches. AI Network Analytics uses cloud-assisted machine learning to compute dynamic baselines tailored to each site’s historical patterns, firing Anomaly Detection alerts only when onboarding duration, throughput, or RF interference deviates significantly from expected peer behavior.',
            'AI Network Analytics also provides Peer Comparisons—benchmarking a building or AP model against comparable sites—and Comparative Trends across weeks or software upgrades. Complementing ML baselines, the Machine Reasoning Engine (MRE) draws from the Machine Reasoning Knowledge Base (`MRKB`) to automate multi-step Cisco TAC diagnostic workflows. Accessed via `Tools > Network Reasoner > Assurance Telemetry Analysis` or directly from an Issue, MRE inspects device CLI state and telemetry pipelines automatically to pinpoint root causes like loops, high CPU, or broken MDT collectors.',
          ],
          callout: {
            type: 'architecture',
            title: 'Distinguishing AI Network Analytics from MRE',
            body: 'AI Network Analytics performs statistical baselining, Anomaly Detection, Peer Comparisons, and Comparative Trends over time-series telemetry. The Machine Reasoning Engine (`MRE` / `MRKB`) runs deterministic, TAC-authored state-machine workflows such as `Tools > Network Reasoner > Assurance Telemetry Analysis`.',
          },
          keyTakeaways: [
            'AI Network Analytics delivers ML dynamic baselining, Anomaly Detection, Peer Comparisons, and Comparative Trends.',
            'MRE uses the `MRKB` knowledge base to automate multi-step TAC diagnostic workflows.',
            'Run `Tools > Network Reasoner > Assurance Telemetry Analysis` to verify why a device is missing Assurance telemetry.',
          ],
        },
      ],
      keyTakeaways: [
        'Triage Issues from `P1` to `P4` using Impact scope, Root Cause correlation, and Suggested Actions.',
        'Use AI Network Analytics dynamic baselines and Peer Comparisons to spot subtle site-wide regressions.',
        'Invoke MRE (`Tools > Network Reasoner > Assurance Telemetry Analysis`) to automate multi-step diagnostic checks.',
      ],
    },
    {
      id: 'catalyst-center-assurance-s4',
      heading: 'Connectivity Troubleshooting: Path Trace & Intelligent Capture',
      summary: 'Trace hop-by-hop forwarding via CEF/FIB, ARP, MAC, and ACL-TRACE overlays, recognize Path Trace blind spots, and capture live frames with iCAP.',
      content: [
        'When users report unreachable applications or asymmetric drops, traditional ICMP `traceroute` reveals only Layer 3 hops that happen to respond with TTL Exceeded. Catalyst Center Path Trace inspects actual forwarding tables across managed switches and routers, while Intelligent Capture (`iCAP`) streams packet captures straight from wireless infrastructure.',
        'This part walks through Path Trace mechanics and overlays, documents the exact topology and ACL conditions where Path Trace is unsupported or requires a reverse trace, and explains `iCAP` packet-level troubleshooting.',
      ],
      lessons: [
        {
          id: 'catalyst-center-assurance-s4-l1',
          heading: 'Path Trace Mechanics, 5-Tuple & Stat Overlays',
          summary: 'Follow how Path Trace queries CEF/FIB, ARP, MAC, CDP/LLDP, and VRF state hop by hop and layers optional telemetry overlays.',
          content: [
            'Path Trace simulates how a specific flow traverses the managed network without injecting live ICMP probes along the data plane. Given a source IP and destination IP (plus optional protocol and Layer 4 ports), NCP queries its synchronized device models and live forwarding tables—including CEF/FIB entries, routing tables, ARP caches, Layer 2 MAC address tables, `CDP`/`LLDP` neighbor adjacencies, and VRF instances—to reconstruct the Layer 2 and Layer 3 forwarding path.',
            'Engineers can enable up to five optional overlays on a Path Trace run: `DEVICE-STATS` (CPU and memory on each hop), `INTERFACE-STATS` (input/output errors, drops, and link utilization), `QOS-STATS` (class-map queues and drops), `ACL-TRACE` (evaluating ingress/egress Layer 3 ACLs along the path), and Performance/AVC (application latency and jitter metrics).',
          ],
          sequence: [
            {
              label: '1. Specify Flow Tuple & Overlays',
              detail: 'Enter Source IP, Destination IP, and full 5-tuple (Protocol + Source/Destination Ports) if enabling `ACL-TRACE`, then select desired stat overlays.',
            },
            {
              label: '2. Ingress Switch & Gateway Resolution',
              detail: 'NCP locates the source endpoint’s access switch MAC entry, traces trunks via `CDP`/`LLDP` to its first-hop gateway, and resolves ARP and VRF.',
            },
            {
              label: '3. Hop-by-Hop CEF/FIB & Routing Walk',
              detail: 'At each managed router or Layer 3 switch, Path Trace reads CEF/FIB adjacency tables to determine the egress interface and next-hop IP.',
            },
            {
              label: '4. Overlay Evaluation (`ACL-TRACE` & Stats)',
              detail: 'NCP evaluates Layer 3 ACLs on traversed interfaces (`Permit` or `Deny` line) and attaches `DEVICE-STATS`, `INTERFACE-STATS`, `QOS-STATS`, and AVC metrics.',
            },
            {
              label: '5. Render Interactive Path Topology',
              detail: 'The UI displays each hop, egress/ingress interfaces, VLANs, ACL hit results, and red/amber health indicators.',
            },
          ],
          keyTakeaways: [
            'Path Trace queries CEF/FIB, routing tables, ARP, MAC tables, `CDP`/`LLDP`, and VRF state rather than relying solely on ICMP traceroute.',
            'Optional overlays include `DEVICE-STATS`, `INTERFACE-STATS`, `QOS-STATS`, `ACL-TRACE`, and Performance/AVC.',
            'Supplying all 5 tuple fields (Protocol + Src/Dst Ports) is mandatory for accurate `ACL-TRACE` permit/deny evaluation.',
          ],
        },
        {
          id: 'catalyst-center-assurance-s4-l2',
          heading: 'Path Trace Limitations, Asymmetric Flows & iCAP',
          summary: 'Avoid false conclusions from unidirectional traces, unsupported VACLs/object-groups/firewalls/ECMP-over-SVI, stale inventory, and trigger `iCAP` on TCP 32626.',
          content: [
            'Because Path Trace evaluates a unidirectional forward path from Source to Destination, a clean green forward trace does not prove bidirectional connectivity. Whenever asymmetric routing or stateful return-path drops are suspected, run a second reverse Path Trace (`Dst -> Src`). Furthermore, `ACL-TRACE` requires a full 5-tuple and cannot evaluate `VACL` policies or Object-Group ACLs.',
            'Several topology constructs are unsupported or degrade Path Trace visibility: unmanaged hops such as third-party routers, NAT gateways, and ASA or firewall appliances appear as `Unknown` nodes; ECMP over SVIs, VSS, vPC, router loopback source addresses, and overlapping RFC 1918 IP spaces are unsupported; and out-of-band CLI changes leave stale inventory until an Inventory Resync runs.',
            'When control-plane and interface statistics cannot explain wireless drops, Intelligent Capture (`iCAP`) streams live or anomaly-triggered 802.11 management, control, and data frames directly from Catalyst 9800 WLCs and APs to Catalyst Center over `TCP 32626`. Launched from `Client 360` or `Device 360`, `iCAP` avoids dispatching an engineer on-site with a packet sniffer.',
          ],
          comparisonTable: {
            headers: [
              'Scenario / Feature',
              'Path Trace / iCAP Behavior',
              'Required Operator Action',
            ],
            rows: [
              [
                '`ACL-TRACE` without L4 ports',
                'Cannot match TCP/UDP port ACEs accurately',
                'Provide full 5-tuple (Protocol + Src/Dst Ports)',
              ],
              [
                '`VACL` or Object-Group ACL',
                'Unsupported by `ACL-TRACE` evaluation',
                'Verify manually via CLI (`show access-lists`, VLAN access-maps)',
              ],
              [
                'Asymmetric routing',
                'Single trace checks `Src -> Dst` only',
                'Run a second reverse Path Trace (`Dst -> Src`)',
              ],
              [
                'Firewalls / NAT / ASA / `Unknown`',
                'Unmanaged hop breaks full forwarding visibility',
                'Inspect firewall/NAT policy directly on security appliance',
              ],
              [
                'ECMP over SVI, VSS, vPC, Loopback Src, Overlapping IPs',
                'Unsupported path calculation scenarios',
                'Use CLI `show ip cef <dst>` and interface counters',
              ],
              [
                'Out-of-band CLI edits',
                'Stale NCP database produces wrong path',
                'Run Inventory Resync before trusting Path Trace',
              ],
              [
                '`iCAP` (`TCP 32626`)',
                'Streams live or anomaly-triggered captures from Client/Device 360',
                'Verify WLC/AP support and permit `TCP 32626` to NDP',
              ],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Out-of-Band CLI Changes Break Path Trace Accuracy',
            body: 'Path Trace reads NCP’s inventory database and cached forwarding state. If an engineer edits a static route, VLAN, or ACL directly via SSH without running an Inventory Resync in Catalyst Center, Path Trace displays the pre-change path.',
          },
          keyTakeaways: [
            'Always run a second reverse Path Trace (`Dst -> Src`) to catch asymmetric return-path drops.',
            'Remember Path Trace limits: full 5-tuple for `ACL-TRACE`, no `VACL`/Object-Group ACLs, no unmanaged firewalls/NAT/ASA, no ECMP over SVI/VSS/vPC/loopback source/overlapping IPs, and resync after out-of-band CLI edits.',
            '`iCAP` (`TCP 32626`) delivers live and anomaly-triggered packet captures from `Client 360` and `Device 360`.',
          ],
        },
      ],
      keyTakeaways: [
        'Path Trace inspects CEF/FIB, ARP, MAC, `CDP`/`LLDP`, and VRF tables with `DEVICE-STATS`, `INTERFACE-STATS`, `QOS-STATS`, `ACL-TRACE`, and AVC overlays.',
        'Validate 5-tuple inputs, run reverse traces for asymmetry, resync after out-of-band CLI edits, and fall back to CLI on `VACL`/object-group/firewall hops.',
        'Use `iCAP` (`TCP 32626`) in `Client 360` or `Device 360` for on-demand and anomaly-triggered wireless packet captures.',
      ],
    },
    {
      id: 'catalyst-center-assurance-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary: 'Isolate `Unreachable`, `Partial Collection Failure`, Health Score `0`, NTP drift, stale inventory, and Path Trace blind spots using Catalyst Center and IOS-XE CLI verification.',
      content: [
        'ENARSI Assurance troubleshooting spans two layers: verifying that Catalyst Center itself is receiving healthy telemetry from managed IOS-XE devices, and recognizing when Assurance tools encounter topology or inventory limits.',
        'This final part provides a systematic CLI and workflow checklist for `Unreachable` and `Partial Collection Failure` devices, Health Score `0` remediation, NTP clock skew, stale inventory resyncs, and Path Trace verification.',
      ],
      lessons: [
        {
          id: 'catalyst-center-assurance-s5-l1',
          heading: 'Isolating Unreachable, Partial Collection Failure & Health Score 0',
          summary: 'Resolve inventory collection failures and grey `0` health scores by checking credentials, PKI trustpoints, MDT subscriptions, NetFlow exporters, and telemetry pushes.',
          content: [
            'When Inventory reports a device as `Unreachable` or `Partial Collection Failure`, first isolate NCP management access from NDP telemetry streaming. Confirm IP reachability from Catalyst Center, validate SNMP (`UDP 161`), SSH (`TCP 22`), and NETCONF (`TCP 830`) credentials, and test whether `netconf-yang` is active on the IOS-XE box.',
            'If a device is `Managed` in Inventory yet displays Health Score `0` (`No Data`) in Assurance, inspect the outbound telemetry pipeline on the IOS-XE CLI (Part 1). Run `show telemetry connection all` and `show telemetry ietf subscription all` to verify the `TCP 25103` gRPC-TLS session is `Active` rather than stuck `Connecting`; run `show crypto pki certificates` to verify the `DNAC-CA` (or `sdn-network-infra-iwan`) trustpoint is valid and unexpired; and check `show flow exporter statistics`, `show logging`, and `show snmp`. Re-push missing config via `Update Telemetry Settings` or `Force Configuration Push`, or run `Tools > Network Reasoner > Assurance Telemetry Analysis`.',
          ],
          sequence: [
            {
              label: '1. Check Inventory Status (NCP)',
              detail: 'If `Unreachable` or `Partial Collection Failure`, verify SNMPv3/v2c (`UDP 161`), SSH (`TCP 22`), NETCONF (`TCP 830`), and management VRF reachability.',
            },
            {
              label: '2. Verify MDT Connection & Subscriptions',
              detail: 'Run `show telemetry connection all` and `show telemetry ietf subscription all` on IOS-XE to confirm `Active` state toward NDP on `TCP 25103`.',
            },
            {
              label: '3. Validate PKI Trustpoint Certificates',
              detail: 'Run `show crypto pki certificates` to ensure `DNAC-CA` / `sdn-network-infra-iwan` certificates are present and not expired.',
            },
            {
              label: '4. Check NetFlow v9, Syslog & SNMP',
              detail: 'Run `show flow exporter statistics` (`UDP 6007`), `show logging` (`UDP 514`), and `show snmp` (`UDP 162`).',
            },
            {
              label: '5. Re-Push Telemetry or Run MRE',
              detail: 'Trigger `Update Telemetry Settings` / `Force Configuration Push` in Catalyst Center, or execute `Tools > Network Reasoner > Assurance Telemetry Analysis`.',
            },
          ],
          keyTakeaways: [
            '`Unreachable` or `Partial Collection Failure` points to NCP credential, SNMP/SSH/NETCONF, or management-path blocks.',
            'Health Score `0` on a `Managed` device requires checking `show telemetry connection all`, `show crypto pki certificates`, and `show flow exporter statistics`.',
            'Stuck `Connecting` MDT sockets most commonly stem from blocked `TCP 25103` or missing/expired `DNAC-CA` PKI certificates.',
          ],
        },
        {
          id: 'catalyst-center-assurance-s5-l2',
          heading: 'Fixing Stale Inventory, NTP Skew & Path Trace Blind Spots',
          summary: 'Synchronize stale NCP inventory after CLI edits, eliminate NTP skew in NetFlow v9 and Time Travel, and verify forwarding directly via IOS-XE CEF and ACL CLI.',
          content: [
            'Assurance outputs are only as accurate as the synchronized state and clocks underneath them. If an engineer modifies a route, SVI, or ACL directly via SSH outside Catalyst Center, NCP’s cached database lags behind reality and Path Trace produces misleading paths until an Inventory Resync completes.',
            'Similarly, unsynchronized router or switch clocks corrupt the `UNIX Secs` field in NetFlow v9 headers (Part 1) and misalign Syslog and Network Time Travel windows—verify alignment on every device using `show clock` and `show ntp status`. Finally, whenever Path Trace encounters an unmanaged firewall, NAT hop, `VACL`, Object-Group ACL, or ECMP-over-SVI topology (Part 4), validate forwarding directly on IOS-XE using `show ip cef <dst>` and `show access-lists`.',
          ],
          comparisonTable: {
            headers: [
              'Symptom',
              'Primary Cause',
              'IOS-XE / Catalyst Center Check',
              'Remediation',
            ],
            rows: [
              [
                'Wrong Path Trace after CLI edit',
                'Stale NCP inventory cache',
                'Compare `show ip cef <dst>` vs Path Trace',
                'Run Inventory Resync in Catalyst Center',
              ],
              [
                'Time Travel / NetFlow graphs shifted',
                'NTP drift corrupts `UNIX Secs`',
                'Run `show clock` and `show ntp status`',
                'Fix NTP server reachability/key and push site NTP',
              ],
              [
                '`ACL-TRACE` inconclusive or blank',
                'Missing L4 ports, `VACL`, or Object-Group ACL',
                'Run `show access-lists` on hop',
                'Use full 5-tuple or inspect `VACL`/object-group via CLI',
              ],
              [
                'Green forward trace, app still fails',
                'Asymmetric return drop or `Unknown` FW hop',
                'Run reverse Path Trace (`Dst -> Src`)',
                'Troubleshoot reverse path and unmanaged firewall/NAT',
              ],
            ],
          },
          keyTakeaways: [
            'Always run an Inventory Resync after out-of-band CLI changes before trusting Path Trace or `Device 360` topology.',
            'Verify `show clock` and `show ntp status` whenever NetFlow v9 graphs or Network Time Travel timestamps diverge from real incident times.',
            'Use `show ip cef <dst>` and `show access-lists` to verify unsupported Path Trace constructs (`VACL`, Object-Group ACLs, ECMP over SVI, unmanaged firewalls).',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Health Score 0 (`No Data`) on a `Managed` Device',
          triggerCondition: 'A router or switch shows `Managed` in Inventory, yet Assurance displays Health Score `0` (grey) with empty interface or application charts.',
          behavior: 'NDP receives no streaming telemetry or NetFlow v9 exports because `TCP 25103` / `UDP 6007` is blocked, `DNAC-CA` PKI certificates failed enrollment, or site telemetry settings were never pushed (see Part 1 and Part 2).',
          remediation: 'Check `show telemetry connection all`, `show telemetry ietf subscription all`, `show crypto pki certificates`, and `show flow exporter statistics`, then run `Update Telemetry Settings` or `Force Configuration Push`.',
          relatedProtocol: 'MDT gRPC (TCP 25103) / NetFlow v9 (UDP 6007)',
        },
        {
          title: '`Partial Collection Failure` During Inventory Sync',
          triggerCondition: 'ICMP reachability succeeds, but SNMPv3 privacy credentials, SSH, or `netconf-yang` fail or time out mid-collection.',
          behavior: 'NCP marks the device `Partial Collection Failure`, leaving Neighbor Topology, `ACL-TRACE`, or Command Runner incomplete and degrading Device 360 accuracy (see Part 1 and Part 2).',
          remediation: 'Verify SNMP (`UDP 161`), SSH (`TCP 22`), and NETCONF (`TCP 830`) credentials and ACLs, confirm `netconf-yang` is enabled, and trigger an Inventory Resync.',
          relatedProtocol: 'SNMP / NETCONF (TCP 830)',
        },
        {
          title: 'Skewed Application Health & Time Travel From NTP Drift',
          triggerCondition: 'An IOS-XE exporter loses NTP synchronization while continuing to send NetFlow v9 (`UDP 6007`) and Syslog (`UDP 514`).',
          behavior: 'The NetFlow v9 `UNIX Secs` field carries a drifted epoch timestamp, placing Application Health data in the wrong Network Time Travel window or breaking NDP correlation (see Part 1 and Part 2).',
          remediation: 'Verify `show clock` and `show ntp status`, restore NTP reachability to the site NTP server, and confirm clock alignment across all managed nodes.',
          relatedProtocol: 'NetFlow v9 (RFC 3954) / NTP',
        },
        {
          title: 'Stale Path Trace Results After Out-of-Band CLI Changes',
          triggerCondition: 'An engineer modifies a static route, SVI, or ACL directly via SSH without updating or resyncing Catalyst Center.',
          behavior: 'Path Trace queries cached NCP topology and stale forwarding records, displaying a pre-change path that contradicts live traffic behavior (see Part 4).',
          remediation: 'Trigger an Inventory Resync in Catalyst Center before re-running Path Trace, and cross-check live forwarding with `show ip cef <dst>`.',
          relatedProtocol: 'Path Trace / NCP Inventory',
        },
        {
          title: 'Inconclusive `ACL-TRACE` or Asymmetric Drop Hidden by Single Path Trace',
          triggerCondition: 'An operator omits Layer 4 ports in Path Trace, hits a `VACL` / Object-Group ACL / `Unknown` firewall hop, or inspects only `Src -> Dst` on an asymmetric flow.',
          behavior: '`ACL-TRACE` returns inconclusive or unsupported results on `VACL`/object-groups, unmanaged firewalls obscure drops, and forward-only Path Trace reports healthy green hops while return packets fail (see Part 4).',
          remediation: 'Supply a full 5-tuple, run a second reverse Path Trace (`Dst -> Src`), and inspect `VACL`, Object-Group ACLs (`show access-lists`), and unmanaged firewalls directly.',
          relatedProtocol: 'Path Trace (`ACL-TRACE`)',
        },
        {
          title: 'Missing Client 360 Usernames, SGTs & 802.1X Causes (`pxGrid` Down)',
          triggerCondition: 'Cisco ISE `pxGrid` (`TCP 8910`) disconnects, fails certificate trust, or ISE registration breaks in Catalyst Center.',
          behavior: 'Client 360 still shows wired/wireless IP and MAC metrics from switch/WLC MDT, but usernames, endpoint profiles, SGTs, and 802.1X/MAB failure causes disappear from Event Viewer (see Part 1 and Part 2).',
          remediation: 'Verify ISE integration status in Catalyst Center System Settings, permit `TCP 8910` between ISE and Catalyst Center, and validate `pxGrid` trust certificates.',
          relatedProtocol: 'Cisco ISE pxGrid (TCP 8910)',
        },
      ],
      keyTakeaways: [
        'Separate NCP inventory access (`UDP 161`, `TCP 22`, `TCP 830`) from NDP telemetry streaming (`TCP 25103`, `UDP 6007`, `UDP 514`, `TCP 32626`).',
        'Check `show telemetry connection all`, `show crypto pki certificates`, `show flow exporter statistics`, and `show ntp status` to resolve Health Score `0` and timeline skew.',
        'Run Inventory Resync after out-of-band CLI edits, run reverse Path Traces for asymmetric flows, and verify `VACL`/object-group/firewall hops directly on CLI.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'iosxe-telemetry-mdt-verify',
      title: 'Verify Model-Driven Telemetry (TCP 25103) & PKI Trustpoint',
      mode: 'Privileged EXEC',
      syntax: 'show telemetry connection all\nshow telemetry ietf subscription all\nshow crypto pki certificates',
      purpose: 'Confirms that Catalyst Center pushed `grpc-tls` telemetry subscriptions and `DNAC-CA` certificates and that the outbound `TCP 25103` connection to NDP is `Active`.',
      exampleConfig: 'R1# show telemetry connection all\nR1# show telemetry ietf subscription all\nR1# show crypto pki certificates DNAC-CA',
      sampleOutput: 'R1# show telemetry connection all\nIndex Peer Address               Port  VRF Source Address             State      State Description\n----- -------------------------- ----- --- ---------------------------- ---------- --------------------\n    0 10.255.10.50               25103   0 10.255.10.1                  Active     Connection up\n\nR1# show telemetry ietf subscription all\nTelemetry subscription brief\n\nID               Type        State       Filter type\n-----------------------------------------------------\n101              Configured  Valid       xpath\n102              Configured  Valid       xpath',
      annotations: [
        {
          token: '25103',
          explanation: 'Catalyst Center NDP gRPC-TLS collector port; `State: Active` confirms TCP + TLS handshake succeeded.',
        },
        {
          token: 'Configured / Valid',
          explanation: 'Shows the YANG `XPath` subscription pushed by NCP parsed cleanly without schema errors.',
        },
        {
          token: 'DNAC-CA',
          explanation: 'Trustpoint pushed during `Update Telemetry Settings` so the IOS-XE device trusts Catalyst Center’s TLS server certificate.',
        },
      ],
    },
    {
      id: 'iosxe-netflow-dnac-verify',
      title: 'Verify Catalyst Center NetFlow v9 (UDP 6007), Syslog, SNMP & NTP',
      mode: 'Privileged EXEC',
      syntax: 'show flow exporter statistics\nshow logging\nshow snmp\nshow ntp status',
      purpose: 'Validates Application Health NetFlow v9 export to `UDP 6007`, Syslog/SNMP trap delivery, and NTP synchronization for `UNIX Secs` accuracy.',
      exampleConfig: 'R1# show flow exporter statistics\nR1# show logging | include 10.255.10.50\nR1# show ntp status',
      sampleOutput: 'R1# show flow exporter statistics\nFlow Exporter dnac_exporter:\n  Packet send statistics (last cleared 1d04h ago):\n    Successfully sent:         48120  (31249000 bytes)\n    Reason not given:              0\n\nR1# show ntp status\nClock is synchronized, stratum 2, reference is 10.255.10.10\nnominal freq is 250.0000 Hz, actual freq is 250.0000 Hz, precision is 2**10',
      annotations: [
        {
          token: 'dnac_exporter',
          explanation: 'Site-pushed flow exporter targeting Catalyst Center on `UDP 6007` alongside `ip nbar protocol-discovery`.',
        },
        {
          token: 'Successfully sent',
          explanation: 'Confirms NetFlow v9 packets and templates are leaving the router toward NDP; zero packets indicate missing monitor binding or VRF routing fault.',
        },
        {
          token: 'Clock is synchronized',
          explanation: 'Ensures NetFlow v9 `UNIX Secs` and Syslog timestamps align with Network Time Travel.',
        },
      ],
    },
    {
      id: 'iosxe-path-trace-verify',
      title: 'Verify Path Trace Forwarding & ACL State on IOS-XE',
      mode: 'Privileged EXEC',
      syntax: 'show ip cef <DST_IP>\nshow access-lists\nshow clock',
      purpose: 'Validates live CEF next-hop resolution and Layer 3 ACL hit counters when Path Trace encounters stale inventory, `VACL`/Object-Group ACLs, or unmanaged hops.',
      exampleConfig: 'R1# show ip cef 10.20.40.100 detail\nR1# show access-lists EDGE_IN\nR1# show clock',
      sampleOutput: 'R1# show ip cef 10.20.40.100 detail\n10.20.40.0/24, epoch 2, flags [rib defined all labels]\n  nexthop 10.10.12.2 GigabitEthernet1\n\nR1# show access-lists EDGE_IN\nExtended IP access list EDGE_IN\n    10 permit tcp 10.10.10.0 0.0.0.255 10.20.40.0 0.0.0.255 eq 443 (142 matches)',
      annotations: [
        {
          token: 'show ip cef <dst>',
          explanation: 'Displays the hardware-programmed FIB next-hop and egress interface; compare against Path Trace if out-of-band CLI edits occurred.',
        },
        {
          token: 'show access-lists',
          explanation: 'Verifies exact ACE match counts when `ACL-TRACE` is unsupported (`VACL` or Object-Group ACLs) or missing L4 ports.',
        },
        {
          token: 'show clock',
          explanation: 'Quick check for local clock offset when correlating ACL/Syslog events against Catalyst Center Issue timestamps.',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'device-management',
      targetTitle: 'Device Management: SSH, SNMPv3 & Syslog',
      relationship: 'depends-on',
      explanation: 'Catalyst Center NCP uses SNMP (`UDP 161`), SSH (`TCP 22`), and NETCONF (`TCP 830`) to discover and push site configurations, while NDP relies on Syslog (`UDP 514`), SNMP traps (`UDP 162`), and NTP synchronization for Assurance correlation.',
      examScenario: 'An IOS-XE switch shows `Partial Collection Failure` or Health Score `0` because SNMPv3 privacy credentials failed or NTP drift skewed `UNIX Secs`.',
    },
    {
      targetTopicId: 'network-assurance-troubleshooting',
      targetTitle: 'Network Assurance: IP SLA, NetFlow & Debugs',
      relationship: 'monitors',
      explanation: 'Catalyst Center Application Health ingests Flexible NetFlow v9 + `NBAR2` AVC records on `UDP 6007` using the same RFC 3954 Template/Data architecture taught in standalone IOS-XE assurance.',
      examScenario: 'Application Health charts stay blank while `Device 360` is green because `flow exporter` points to `UDP 2055` instead of `UDP 6007` or `ip nbar protocol-discovery` is missing.',
    },
    {
      targetTopicId: 'router-security-copp-urpf',
      targetTitle: 'Router Security: CoPP, uRPF & ACLs',
      relationship: 'interacts-with',
      explanation: 'Control Plane Policing (CoPP) and infrastructure ACLs directly govern whether `TCP 25103` MDT, `TCP 830` NETCONF, `UDP 6007` NetFlow, and `UDP 161/162` SNMP reach Catalyst Center, while Path Trace `ACL-TRACE` inspects interface ACLs.',
      examScenario: 'A newly hardened CoPP policy drops `TCP 830` NETCONF or `TCP 25103` telemetry, causing `Partial Collection Failure` and Health Score `0`.',
    },
  ],
  labGuide: {
    title: 'Catalyst Center Assurance Telemetry, Path Trace & Failure Isolation Lab',
    estimatedMinutes: 50,
    difficulty: 'Exam-Critical',
    topologyPresetId: 'catalyst-center-assurance',
    objectives: [
      'Verify NCP provisioning (`NETCONF TCP 830`), `DNAC-CA` PKI trustpoint enrollment, and active `TCP 25103` gRPC-TLS Model-Driven Telemetry connections on IOS-XE.',
      'Configure and validate `NBAR2` Flexible NetFlow v9 (`UDP 6007`), Syslog (`UDP 514`), SNMPv3 (`UDP 161/162`), NTP synchronization, and Cisco ISE `pxGrid` (`TCP 8910`) enrichment.',
      'Diagnose and recover from simulated `Partial Collection Failure`, grey Health Score `0` (`No Data`), and NTP clock-drift skew using IOS-XE CLI and Machine Reasoning Engine (`MRE`).',
      'Execute forward and reverse 5-tuple Path Traces with `ACL-TRACE`, recover from out-of-band CLI drift via Inventory Resync, and stream live wireless `iCAP` captures over `TCP 32626`.',
    ],
    devices: [
      {
        name: 'WLC-9800',
        role: 'Wireless LAN Controller & iCAP Source',
        platform: 'Cisco Catalyst 9800-CL (IOS-XE 17.x)',
        interfaces: ['Gi1 (10.255.10.20/28)', 'Lo0 (10.255.10.3/32)'],
      },
      {
        name: 'Access-Cat9300',
        role: 'Campus Access Switch (Wired Edge)',
        platform: 'Cisco Catalyst 9300 (IOS-XE 17.x)',
        interfaces: [
          'Te1/1/1 (10.10.12.2/30)',
          'Vlan10 (10.10.10.1/24)',
          'Gi1/0/1 (VLAN 10 Client 10.10.10.25)',
          'Lo0 (10.255.10.2/32)',
        ],
      },
      {
        name: 'Core-Cat8000',
        role: 'WAN / Core Router & FNF/MDT Aggregation Hub',
        platform: 'Cisco Catalyst 8000v (IOS-XE 17.x)',
        interfaces: [
          'Gi1 (10.10.12.1/30)',
          'Gi2 (10.255.10.17/28)',
          'Gi3 (10.255.10.49/28)',
          'Gi4 (10.255.10.33/28)',
          'Lo0 (10.255.10.1/32)',
          'Lo10 (10.255.10.10/32 NTP)',
          'Lo40 (10.20.40.100/24 App-VIP)',
        ],
      },
      {
        name: 'CatCenter-1',
        role: 'Catalyst Center Appliance (NCP & NDP)',
        platform: 'Cisco Catalyst Center 2.3.x',
        interfaces: ['eth0 (10.255.10.50/28)'],
      },
      {
        name: 'ISE-1',
        role: 'Identity, AAA & pxGrid Server',
        platform: 'Cisco ISE 3.x',
        interfaces: ['eth0 (10.255.10.40/28)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Provision PKI DNAC-CA, NETCONF (TCP 830) & gRPC MDT (TCP 25103)',
        instruction:
          'Enable `netconf-yang` on `Core-Cat8000`, `Access-Cat9300`, and `WLC-9800`, then run `Update Telemetry Settings` from `CatCenter-1` (`10.255.10.50`) to push the `DNAC-CA` PKI trustpoint and `grpc-tls` YANG `XPath` subscriptions over `TCP 25103`.',
        cliHint: 'show telemetry connection all',
        verificationCommand:
          'show telemetry connection all && show telemetry ietf subscription all && show crypto pki certificates DNAC-CA',
        expectedResult:
          'Peer `10.255.10.50` port `25103` reports `State: Active`, subscription `101` (`201` on `WLC-9800`) reports `Configured / Valid`, and `DNAC-CA` certificates are installed cleanly.',
      },
      {
        stepNumber: 2,
        title: 'Enable NetFlow v9 (UDP 6007), NBAR2 AVC, Syslog/SNMP, NTP & pxGrid',
        instruction:
          'Bind `flow monitor dnac_monitor` (`dnac_exporter` targeting `10.255.10.50:6007`) and `ip nbar protocol-discovery` on `Core-Cat8000` `Gi1`, point Syslog (`UDP 514`) and SNMPv3 traps to `CatCenter-1`, synchronize `Access-Cat9300` and `WLC-9800` to `Core-Cat8000` NTP `10.255.10.10`, and confirm `ISE-1` `pxGrid` (`TCP 8910`) is active.',
        cliHint: 'show flow exporter statistics',
        verificationCommand:
          'show flow exporter statistics && show ntp status && show logging | include 10.255.10.50',
        expectedResult:
          '`dnac_exporter` `Successfully sent` counters increment steadily toward `10.255.10.50`, `show ntp status` confirms `Clock is synchronized` to `10.255.10.10`, and Client 360 populates ISE usernames and SGTs.',
      },
      {
        stepNumber: 3,
        title: 'Isolate Partial Collection Failure, Health Score 0 & NTP Clock Drift',
        instruction:
          'Apply outbound ACL `MGMT_FILTER` on `Core-Cat8000` `Gi3` blocking `TCP 25103`, `UDP 6007`, and `TCP 830` while removing NTP on `Access-Cat9300`. Observe `Managed` + grey Health Score `0` on `Core-Cat8000` and `Partial Collection Failure` + timeline skew on `Access-Cat9300`. Run `Tools > Network Reasoner > Assurance Telemetry Analysis` in `CatCenter-1`, remediate the ACL and NTP, and trigger `Force Configuration Push`.',
        cliHint: 'show telemetry connection all',
        verificationCommand:
          'show telemetry connection all && show access-lists MGMT_FILTER && show ntp status',
        expectedResult:
          'Before remediation, `TCP 25103` stalls in `Connecting` and MRE flags telemetry loss; after permitting `25103`/`6007`/`830`, restoring NTP, and pushing telemetry settings, MDT returns to `Active` and Health Scores recover to `8–10`.',
      },
      {
        stepNumber: 4,
        title: 'Run 5-Tuple Path Trace (ACL-TRACE), Isolate CEF Drop & Resync Drift',
        instruction:
          'Apply an out-of-band inbound deny ACE in `EDGE_IN` on `Core-Cat8000` `Gi1` blocking `10.10.10.0/24` to `10.20.40.0/24` `TCP 443`. Observe stale Path Trace output prior to resync, run Inventory Resync in `CatCenter-1`, execute a full 5-tuple Path Trace (`10.10.10.25 -> 10.20.40.100 TCP 443`) with `INTERFACE-STATS` and `ACL-TRACE` plus a reverse Path Trace (`10.20.40.100 -> 10.10.10.25`), cross-check CEF and ACL counters on CLI, then permit `TCP 443`.',
        cliHint: 'show ip cef 10.20.40.100 detail',
        verificationCommand:
          'show ip cef 10.20.40.100 detail && show access-lists EDGE_IN',
        expectedResult:
          'Following Inventory Resync, `ACL-TRACE` pinpoints the exact `EDGE_IN` drop matching `show access-lists EDGE_IN`; once `TCP 443` is permitted, both forward and reverse Path Traces report green Permit end-to-end.',
      },
      {
        stepNumber: 5,
        title: 'Trigger Intelligent Capture (iCAP TCP 32626) & Validate End-to-End Assurance',
        instruction:
          'Permit `TCP 32626` (`iCAP`) and `TCP 8910` (`pxGrid`) explicitly in `Core-Cat8000` `MGMT_FILTER`, activate `iCAP` Anomaly and On-Demand Capture in `CatCenter-1` `Client 360` for a wireless client on `WLC-9800`, and correlate `WLC-9800` RF/dot11 MDT with `ISE-1` `pxGrid` Event Viewer logs to verify green `8–10` Assurance scores across all domains.',
        cliHint: 'show access-lists MGMT_FILTER',
        verificationCommand:
          'show access-lists MGMT_FILTER && show telemetry connection all',
        expectedResult:
          '`MGMT_FILTER` shows incrementing permit hits on `TCP 25103`, `UDP 6007`, `TCP 830`, `TCP 32626`, and `TCP 8910`, `iCAP` streams live frames into `Client 360`, and MRE reports zero telemetry gaps.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          '`Core-Cat8000` shows `Managed` in Catalyst Center Inventory, yet Assurance displays Health Score `0` (grey `No Data`) and `show telemetry connection all` stays stuck in `Connecting` to `10.255.10.50:25103`.',
        rootCause:
          'Outbound ACL `MGMT_FILTER` on `Core-Cat8000` `Gi3` blocked `TCP 25103`, or the `DNAC-CA` PKI trustpoint certificate failed enrollment/expired so the gRPC-TLS handshake could not complete.',
        fix: 'Permit `TCP 25103` from `10.255.10.1` to `10.255.10.50`, verify `show crypto pki certificates DNAC-CA`, run `Tools > Network Reasoner > Assurance Telemetry Analysis`, and execute `Force Configuration Push`.',
      },
      {
        symptom:
          '`Access-Cat9300` transitions to `Partial Collection Failure` while Application Health graphs appear shifted in Network Time Travel and fail to correlate with `Core-Cat8000` Syslog events.',
        rootCause:
          '`TCP 830` (`netconf-yang`) or SNMPv3 polling failed mid-collection on the management path, and unsynchronized NTP on `Access-Cat9300` caused drifted RFC 3954 NetFlow v9 `UNIX Secs` and Syslog timestamps.',
        fix: 'Restore `TCP 830` and `UDP 161` reachability, verify `netconf-yang` is enabled, reconfigure `ntp server 10.255.10.10` until `show ntp status` reports `Clock is synchronized`, and run an Inventory Resync.',
      },
      {
        symptom:
          'A forward Path Trace from `10.10.10.25` to `10.20.40.100` (`TCP 443`) displays all green hops after an emergency CLI change, yet the client still cannot open HTTPS sessions to `10.20.40.100`.',
        rootCause:
          'Path Trace either evaluated stale cached NCP topology/ACL state following an out-of-band SSH edit, hit an unsupported `VACL`/Object-Group ACL hop, or missed an asymmetric return-path drop because only `Src -> Dst` was traced.',
        fix: 'Trigger an Inventory Resync in `CatCenter-1`, supply a full 5-tuple with `ACL-TRACE` enabled, execute a reverse Path Trace (`10.20.40.100 -> 10.10.10.25`), and cross-check live forwarding with `show ip cef 10.20.40.100 detail` and `show access-lists EDGE_IN`.',
      },
      {
        symptom:
          '`Client 360` displays wireless client MAC, IP, and RSSI metrics from `WLC-9800`, but usernames, SGTs, and 802.1X failure causes are blank and on-demand `iCAP` captures fail to start.',
        rootCause:
          'Cisco ISE `pxGrid` (`TCP 8910`) between `ISE-1` (`10.255.10.40`) and `CatCenter-1` (`10.255.10.50`) is disconnected or untrusted, and `TCP 32626` (`iCAP`) from `WLC-9800` (`10.255.10.20`) to `CatCenter-1` is blocked.',
        fix: 'Permit `TCP 8910` and `TCP 32626` in `Core-Cat8000` `MGMT_FILTER`, re-validate the ISE `pxGrid` certificate and integration status in Catalyst Center System Settings, and restart `iCAP` from `Client 360`.',
      },
    ],
  },
};
