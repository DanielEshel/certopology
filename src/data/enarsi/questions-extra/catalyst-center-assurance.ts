import type { QuizQuestion } from '@/types';

export const ENARSI_EXTRA_CATALYST_CENTER_ASSURANCE: QuizQuestion[] = [
  {
    id: "enarsi-ext-catcenter-001",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s1",
    conceptTag: "mdt-http2-grpc-framing",
    scope: "protocol-mechanics",
    format: "single-choice",
    difficulty: "Standard",
    prompt: "How does Cisco Catalyst Center Assurance frame Model-Driven Telemetry (MDT) operational payloads streamed from managed IOS-XE devices to the Network Data Platform (NDP)?",
    options: [
      {
        id: "a",
        text: "kvGPB payloads encoded inside UDP 6007 datagrams using a 20-byte RFC 3954 header"
      },
      {
        id: "b",
        text: "kvGPB payloads inside 9-byte HTTP/2 frames and 5-byte gRPC prefixes over TCP 25103"
      },
      {
        id: "c",
        text: "JSON payloads encapsulated in NETCONF RPC envelopes over SSH sessions on TCP 830"
      },
      {
        id: "d",
        text: "SNMPv3 trap varbinds carried inside DTLS transport frames across UDP 162 to NDP hosts"
      }
    ],
    correctOptionIds: ["b"],
    explanation: "Model-Driven Telemetry (MDT) streams YANG-modeled operational data encoded in key-value Google Protocol Buffers (kvGPB / Protobuf) to the Catalyst Center Network Data Platform (NDP) over gRPC-TLS on TCP port 25103. On the wire, each Protobuf payload is wrapped inside a 5-byte gRPC length-prefixed message header carried within 9-byte HTTP/2 frames over TLS.",
    optionBreakdown: {
      a: "Incorrect. UDP 6007 with a 20-byte RFC 3954 header is used for Flexible NetFlow v9 exports (such as NBAR2/AVC Application Health), not kvGPB MDT streaming.",
      b: "Correct. Catalyst Center NDP ingests MDT over TCP 25103 using TLS-encrypted HTTP/2 (9-byte frame headers) carrying 5-byte gRPC message prefixes around kvGPB/Protobuf telemetry payloads.",
      c: "Incorrect. NETCONF over SSH on TCP 830 is used by the Network Control Platform (NCP) for XML-based configuration provisioning and inventory collection, not NDP MDT streaming.",
      d: "Incorrect. UDP 162 carries SNMP traps to NDP for legacy event alerts, not HTTP/2 gRPC-TLS Model-Driven Telemetry streams."
    },
    commandOrRfcRef: "RFC 7540 (HTTP/2) / gRPC-TLS MDT (TCP 25103)"
  },
  {
    id: "enarsi-ext-catcenter-002",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s1",
    conceptTag: "assurance-collector-ports",
    scope: "protocol-mechanics",
    format: "multi-select",
    difficulty: "Hard",
    prompt: "An engineer is configuring firewall rules along the management path between managed IOS-XE devices and the Catalyst Center Network Data Platform (NDP). Which THREE transport port and protocol pairings must be permitted for MDT, Application Health NetFlow, and Intelligent Capture? (Choose three.)",
    options: [
      {
        id: "a",
        text: "TCP 25103 for Model-Driven Telemetry gRPC-TLS streaming to NDP"
      },
      {
        id: "b",
        text: "TCP 8910 for Cisco ISE pxGrid identity and SGT context integration"
      },
      {
        id: "c",
        text: "UDP 6007 for NBAR2 Flexible NetFlow v9 exports to Catalyst NDP"
      },
      {
        id: "d",
        text: "UDP 2055 for RFC 3954 NetFlow v9 collection on the NDP cluster"
      },
      {
        id: "e",
        text: "TCP 32626 for Intelligent Capture (iCAP) live packet streaming"
      }
    ],
    correctOptionIds: ["a", "c", "e"],
    explanation: "Catalyst Center NDP uses dedicated collector ports for each telemetry pipeline: TCP 25103 for gRPC-TLS Model-Driven Telemetry (MDT), UDP 6007 for NBAR2/AVC Flexible NetFlow v9 Application Health exports, and TCP 32626 for Intelligent Capture (iCAP) live and anomaly-triggered packet streaming. TCP 8910 is used between Cisco ISE and Catalyst Center for pxGrid (not between managed IOS-XE devices and NDP for those three pipelines), and UDP 2055 is a generic third-party NetFlow port rather than the Catalyst Center UDP 6007 collector port.",
    optionBreakdown: {
      a: "Correct. Managed IOS-XE routers, switches, and WLCs open outbound gRPC-TLS MDT connections to NDP on TCP 25103.",
      b: "Incorrect. TCP 8910 is the Cisco ISE pxGrid port used for identity, SGT, and 802.1X enrichment between ISE and Catalyst Center, not one of the three device-to-NDP telemetry pipelines requested.",
      c: "Correct. Site telemetry pushes configure Flexible NetFlow v9 exporters targeting Catalyst Center NDP on UDP 6007 for Application Health and NBAR2 visibility.",
      d: "Incorrect. While UDP 2055 is common on generic NetFlow collectors, Cisco Catalyst Center NDP listens on UDP 6007 for NetFlow v9 exports.",
      e: "Correct. Intelligent Capture (iCAP) streams on-demand and anomaly-triggered wireless packet captures to NDP over TCP 32626."
    },
    commandOrRfcRef: "Cisco Catalyst Center Assurance Collector Port Matrix"
  },
  {
    id: "enarsi-ext-catcenter-003",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s1",
    conceptTag: "mdt-pki-trustpoint-failure",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Exam-Level",
    prompt: "A Catalyst 8000 router shows Managed in Catalyst Center Inventory, yet Assurance reports Health Score 0 (grey) with no interface or routing telemetry. Based on the CLI output, what is the root cause and remediation?",
    cliSnippet: "Core-R1# show telemetry ietf subscription all\nTelemetry subscription brief\n\nID               Type        State       Filter type\n-----------------------------------------------------\n101              Configured  Valid       xpath\n102              Configured  Valid       xpath\n\nCore-R1# show telemetry connection all\nIndex Peer Address               Port  VRF Source Address             State      State Description\n----- -------------------------- ----- --- ---------------------------- ---------- --------------------\n    0 10.255.10.50               25103   0 10.255.10.1                  Connecting TLS handshake failed\n\nCore-R1# show crypto pki certificates DNAC-CA\nCA Certificate\n  Status: Available\n  Certificate Serial Number (hex): 4F1A009C\n  Validity Date:\n    start date: 10:00:00 UTC Jan 01 2024\n    end   date: 10:00:00 UTC Jan 01 2025",
    options: [
      {
        id: "a",
        text: "The XPath telemetry filters failed YANG schema validation; delete subscriptions 101 and 102 and re-add them manually"
      },
      {
        id: "b",
        text: "An infrastructure ACL is dropping outbound TCP 25103 SYN packets; permit TCP 25103 in the WAN ingress access list"
      },
      {
        id: "c",
        text: "The DNAC-CA trustpoint certificate expired and broke TLS; re-push site certificates with Force Configuration Push"
      },
      {
        id: "d",
        text: "The router is missing a NetFlow exporter for UDP 6007; configure dnac_exporter and bind ip nbar protocol-discovery"
      }
    ],
    correctOptionIds: ["c"],
    explanation: "The `show telemetry ietf subscription all` output proves subscriptions 101 and 102 are `Configured` and `Valid`, while `show telemetry connection all` shows the TCP 25103 socket stuck in `Connecting` specifically with `TLS handshake failed`. Inspecting `show crypto pki certificates DNAC-CA` reveals the CA trustpoint certificate expired (`end date: Jan 01 2025`), causing the IOS-XE router to reject Catalyst Center's TLS server certificate. Re-enrolling and pushing updated telemetry trustpoints via `Update Telemetry Settings` with `Force Configuration Push` restores the `Active` gRPC-TLS session and clears Health Score 0.",
    optionBreakdown: {
      a: "Incorrect. Both subscriptions 101 and 102 show `State: Valid` with `Filter type: xpath`, confirming the YANG XPath subscriptions parsed cleanly without schema errors.",
      b: "Incorrect. A `TLS handshake failed` state description confirms the TCP 3-way handshake on port 25103 reached the collector and failed during TLS certificate validation, not on a blocked SYN packet.",
      c: "Correct. The `DNAC-CA` trustpoint certificate expired, breaking gRPC-TLS authentication on TCP 25103 and leaving the `Managed` device dark (Health Score 0) in NDP until re-pushed via `Force Configuration Push`.",
      d: "Incorrect. Missing NetFlow v9 (`UDP 6007`) blinds Application Health charts, whereas missing MDT (`TCP 25103`) due to the failed TLS handshake is what leaves Device Health at score 0 with no interface or routing telemetry."
    },
    commandOrRfcRef: "IOS-XE show telemetry connection all / show crypto pki certificates"
  },
  {
    id: "enarsi-ext-catcenter-004",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s2",
    conceptTag: "health-score-scale-bands",
    scope: "protocol-mechanics",
    format: "single-choice",
    difficulty: "Standard",
    prompt: "In the Cisco Catalyst Center Assurance 0-10 health scoring model, how does a Network Health or Device Health score of 0 (grey) differ operationally from a score in the 1-3 (red) band?",
    options: [
      {
        id: "a",
        text: "Score 0 indicates an active hardware failure on the device, whereas 1-3 indicates minor BGP or OSPF flaps"
      },
      {
        id: "b",
        text: "Score 0 indicates the device is unreachable over ICMP and SNMP, whereas 1-3 indicates an active PoE overload"
      },
      {
        id: "c",
        text: "Score 0 indicates a manually snoozed P1 incident on the node, whereas 1-3 indicates an unresolved P2 anomaly"
      },
      {
        id: "d",
        text: "Score 0 indicates missing telemetry ingestion in NDP, whereas 1-3 indicates severe degraded device KPIs"
      }
    ],
    correctOptionIds: ["d"],
    explanation: "Catalyst Center Assurance maps health scores to four distinct bands: 8-10 (Healthy / green), 4-7 (Fair / amber), 1-3 (Poor / red), and 0 (No Data / grey). A score of 0 does not mean the device is suffering a catastrophic metric failure; rather, it signals that NDP is not receiving telemetry data from the node (for example, blocked TCP 25103, expired DNAC-CA certificates, or unpushed site telemetry settings). Scores 1-3 confirm telemetry is arriving and report severely degraded hardware, routing, interface, or PoE KPIs.",
    optionBreakdown: {
      a: "Incorrect. Active hardware failures with working telemetry drive the health score into the 1-3 (Poor / red) band rather than 0 (grey).",
      b: "Incorrect. A device can be fully reachable over ICMP/SNMP and marked `Managed` in NCP Inventory while still displaying score 0 if NDP telemetry ingestion is broken.",
      c: "Incorrect. Snoozing or resolving an Issue does not assign a grey score of 0; score 0 strictly denotes `No Data` in the Assurance pipeline.",
      d: "Correct. Score 0 (grey) represents `No Data` due to missing telemetry ingestion in NDP, whereas 1-3 (red) reflects ingested telemetry showing severely degraded KPIs."
    },
    commandOrRfcRef: "Cisco Catalyst Center Assurance Health Score Model (0-10)"
  },
  {
    id: "enarsi-ext-catcenter-005",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s2",
    conceptTag: "client-360-pxgrid-dependency",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Hard",
    prompt: "Wireless and wired endpoints appear in Catalyst Center Client 360 with accurate IP addresses, MAC addresses, RSSI/SNR values, and roaming timelines, yet usernames, endpoint profiles, Security Group Tags (SGTs), and 802.1X/MAB failure causes are completely blank in Event Viewer. Which integration failure explains these symptoms?",
    options: [
      {
        id: "a",
        text: "Cisco ISE pxGrid integration over TCP 8910 is disconnected or untrusted while switch and WLC MDT remains active"
      },
      {
        id: "b",
        text: "Switch and WLC gRPC-TLS streaming over TCP 25103 stopped while Cisco ISE pxGrid context feeds remain synchronized"
      },
      {
        id: "c",
        text: "Flexible NetFlow v9 export over UDP 6007 stopped on access switches while SNMPv3 trap forwarding remains operational"
      },
      {
        id: "d",
        text: "Intelligent Capture over TCP 32626 lost AP connectivity while Catalyst Center Network Time Travel remains active"
      }
    ],
    correctOptionIds: ["a"],
    explanation: "Client 360 fuses telemetry from two independent sources: access switches and WLCs stream client IP/MAC addresses, RF RSSI/SNR, data rates, retries, and roaming metrics over gRPC MDT (TCP 25103), while Cisco ISE supplies identity context—authenticated usernames, endpoint profiles, SGTs, RADIUS CoA events, and 802.1X/MAB failure reasons—via pxGrid over TCP 8910. When pxGrid disconnects or fails certificate trust, switch/WLC Connectivity and IP/MAC data continue updating while all ISE identity fields vanish from Client 360 and Event Viewer.",
    optionBreakdown: {
      a: "Correct. Active switch/WLC MDT still delivers IP, MAC, RSSI/SNR, and roaming telemetry, while a broken or untrusted Cisco ISE pxGrid (TCP 8910) feed removes usernames, SGTs, endpoint profiles, and 802.1X/MAB failure causes.",
      b: "Incorrect. If switch and WLC MDT on TCP 25103 had stopped, Client 360 would lose RF RSSI/SNR and roaming timelines rather than retaining them while losing ISE identity fields.",
      c: "Incorrect. Flexible NetFlow v9 on UDP 6007 drives Application Health (NBAR2/AVC) visibility rather than Cisco ISE usernames, SGTs, or 802.1X failure causes.",
      d: "Incorrect. Intelligent Capture on TCP 32626 handles live and anomaly-triggered wireless packet captures and does not supply ISE identity or SGT context to Client 360."
    },
    commandOrRfcRef: "Cisco Catalyst Center Client 360 & ISE pxGrid (TCP 8910)"
  },
  {
    id: "enarsi-ext-catcenter-006",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s2",
    conceptTag: "netflow-vrf-export-troubleshooting",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Hard",
    prompt: "A WAN router displays a green Device Health score of 9 in Catalyst Center Assurance, yet Application Health charts for its branch traffic are completely empty. Review the IOS-XE verification output to determine the fault.",
    cliSnippet: "WAN-R1# show flow monitor dnac_monitor\nFlow Monitor dnac_monitor:\n  Description:       Catalyst Center AVC Monitor\n  Flow Record:       dnac_record\n  Flow Exporter:     dnac_exporter\n  Cache:\n    Type:                 normal (Platform cache)\n    Status:               allocated\n    Current entries:      418\n    Flows added:          68420\n    Flows aged:           68002\n\nWAN-R1# show flow exporter dnac_exporter\nFlow Exporter dnac_exporter:\n  Export protocol:        NetFlow Version 9\n  Transport Configuration:\n    Destination IP address: 10.255.10.50\n    VRF label:              MGMT\n    Source IP address:      10.255.10.1\n    Transport Protocol:     UDP\n    Destination Port:       6007\n\nWAN-R1# show flow exporter statistics\nFlow Exporter dnac_exporter:\n  Packet send statistics (last cleared 02:14:10 ago):\n    Successfully sent:               0  (0 bytes)\n    No route to host:             1842  (1197300 bytes)",
    options: [
      {
        id: "a",
        text: "The dnac_monitor cache is unallocated on interfaces, preventing any NBAR2 flow records from being created"
      },
      {
        id: "b",
        text: "VRF MGMT lacks a valid route to NDP 10.255.10.50, dropping all outbound NetFlow v9 UDP 6007 export datagrams"
      },
      {
        id: "c",
        text: "The dnac_exporter targets an invalid collector port, directing NetFlow v9 templates to TCP 25103 instead"
      },
      {
        id: "d",
        text: "The router MDT subscription over TCP 25103 failed TLS validation, blocking Application Health ingestion"
      }
    ],
    correctOptionIds: ["b"],
    explanation: "The `show flow monitor dnac_monitor` output confirms the cache is `allocated` with 68,420 flows added and 418 active entries, proving traffic is being captured locally on the router. The exporter targets the correct Catalyst Center collector port (`UDP 6007`) inside `VRF MGMT`, but `show flow exporter statistics` reveals `Successfully sent: 0` and `No route to host: 1842`. Because VRF `MGMT` has no route to `10.255.10.50`, every NetFlow v9 packet is dropped locally while Device Health (fed via MDT on TCP 25103 in the global table) stays green at 9.",
    optionBreakdown: {
      a: "Incorrect. The monitor output explicitly shows `Status: allocated`, `Current entries: 418`, and `Flows added: 68420`, confirming the flow monitor is active and capturing traffic.",
      b: "Correct. `show flow exporter statistics` shows 0 packets sent and 1,842 `No route to host` drops for `dnac_exporter` configured in `VRF MGMT` toward `10.255.10.50` on UDP 6007.",
      c: "Incorrect. `show flow exporter dnac_exporter` shows `Transport Protocol: UDP` and `Destination Port: 6007`, which is the exact port required for Catalyst Center NetFlow v9 ingestion.",
      d: "Incorrect. A Device Health score of 9 confirms MDT telemetry over TCP 25103 is working; Application Health relies on Flexible NetFlow v9 over UDP 6007, which is failing due to the missing VRF route."
    },
    commandOrRfcRef: "IOS-XE show flow monitor / show flow exporter statistics"
  },
  {
    id: "enarsi-ext-catcenter-007",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s3",
    conceptTag: "ai-network-analytics-mre",
    scope: "protocol-mechanics",
    format: "multi-select",
    difficulty: "Standard",
    prompt: "Which TWO statements accurately describe the roles of AI Network Analytics and the Machine Reasoning Engine (MRE) in Cisco Catalyst Center Assurance? (Choose two.)",
    options: [
      {
        id: "a",
        text: "AI Network Analytics relies exclusively on static administrator thresholds to trigger P1 through P4 alerts"
      },
      {
        id: "b",
        text: "AI Network Analytics uses ML dynamic baselining, Anomaly Detection, and Peer Comparisons to spot regressions"
      },
      {
        id: "c",
        text: "MRE replaces the Network Control Platform to execute automated NETCONF configuration pushes across sites"
      },
      {
        id: "d",
        text: "MRE queries the MRKB knowledge base to automate multi-step TAC workflows such as Assurance Telemetry Analysis"
      },
      {
        id: "e",
        text: "MRE streams raw wireless 802.11 management frames directly from access points over TCP 32626 during client issues"
      }
    ],
    correctOptionIds: ["b", "d"],
    explanation: "AI Network Analytics replaces rigid static alert thresholds with machine-learning dynamic baselines, Anomaly Detection, Peer Comparisons, and Comparative Trends to expose subtle site-wide regressions. The Machine Reasoning Engine (MRE) leverages the Machine Reasoning Knowledge Base (MRKB) to automate complex, multi-step Cisco TAC diagnostic workflows—such as `Tools > Network Reasoner > Assurance Telemetry Analysis` to diagnose missing telemetry.",
    optionBreakdown: {
      a: "Incorrect. AI Network Analytics specifically replaces static thresholds with ML-derived dynamic baselines tailored to each site's normal operational patterns.",
      b: "Correct. AI Network Analytics delivers ML dynamic baselining, Anomaly Detection, Peer Comparisons, and Comparative Trends to catch subtle regressions.",
      c: "Incorrect. MRE automates read-only and guided diagnostic reasoning workflows; the Network Control Platform (NCP) remains responsible for NETCONF/SSH configuration provisioning.",
      d: "Correct. MRE uses the MRKB to automate multi-step TAC diagnostic procedures, including `Assurance Telemetry Analysis` for troubleshooting missing telemetry.",
      e: "Incorrect. Streaming raw 802.11 packet captures from APs over TCP 32626 is the function of Intelligent Capture (iCAP), not the Machine Reasoning Engine."
    },
    commandOrRfcRef: "Cisco Catalyst Center AI Network Analytics & MRE/MRKB"
  },
  {
    id: "enarsi-ext-catcenter-008",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s3",
    conceptTag: "ai-anomaly-mre-triage",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Hard",
    prompt: "A campus site experiences recurring weekday 09:00 wireless 802.1X onboarding slowdowns that never breach static SNMP thresholds, while a newly onboarded Catalyst 9300 remains stuck at Health Score 0 despite showing Managed in Inventory. Which pair of Catalyst Center Assurance capabilities addresses both problems?",
    options: [
      {
        id: "a",
        text: "Path Trace with ACL-TRACE and INTERFACE-STATS overlays for onboarding trends, plus Intelligent Capture for missing telemetry"
      },
      {
        id: "b",
        text: "Global Issue P1-P4 static priority filters for onboarding trends, plus Device 360 Command Runner for automated telemetry audits"
      },
      {
        id: "c",
        text: "AI Network Analytics Anomaly Detection for dynamic onboarding trends, plus MRE Assurance Telemetry Analysis for missing data"
      },
      {
        id: "d",
        text: "Network Time Travel 30-day archive views for onboarding trends, plus Cisco ISE pxGrid trust sync for missing switch telemetry"
      }
    ],
    correctOptionIds: ["c"],
    explanation: "Time-of-day onboarding regressions that stay below fixed static thresholds are caught by AI Network Analytics using ML dynamic baselining and Anomaly Detection. For a `Managed` Catalyst 9300 stuck at Health Score 0 (`No Data`), running the Machine Reasoning Engine workflow (`Tools > Network Reasoner > Assurance Telemetry Analysis`) automates multi-step checks across NCP/NDP reachability, PKI trustpoints, subscriptions, and exporters to pinpoint why telemetry is missing.",
    optionBreakdown: {
      a: "Incorrect. Path Trace inspects Layer 2/3 forwarding and ACLs rather than ML onboarding baselines, and iCAP captures wireless packets rather than auditing missing switch MDT telemetry.",
      b: "Incorrect. Static P1-P4 filters do not perform dynamic ML baselining, and Command Runner executes individual manual read-only `show` commands rather than an automated multi-step MRKB audit.",
      c: "Correct. AI Network Analytics Anomaly Detection identifies deviations from learned weekday 09:00 onboarding baselines, while MRE `Assurance Telemetry Analysis` automates multi-step root-cause diagnosis for Health Score 0.",
      d: "Incorrect. Network Time Travel replays historical telemetry rather than generating dynamic ML anomaly baselines, and ISE pxGrid supplies client identity context rather than fixing switch Health Score 0."
    },
    commandOrRfcRef: "Catalyst Center AI Network Analytics / Tools > Network Reasoner"
  },
  {
    id: "enarsi-ext-catcenter-009",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s4",
    conceptTag: "path-trace-cef-5tuple",
    scope: "protocol-mechanics",
    format: "single-choice",
    difficulty: "Exam-Level",
    prompt: "How does Cisco Catalyst Center Path Trace compute hop-by-hop forwarding paths and perform accurate ACL-TRACE permit or deny evaluation across managed routers and switches?",
    options: [
      {
        id: "a",
        text: "It queries CEF/FIB, routing, ARP, MAC, CDP/LLDP, and VRF tables hop by hop and requires a full 5-tuple for ACL-TRACE"
      },
      {
        id: "b",
        text: "It injects incrementing-TTL ICMP Echo probes across hops and inspects SNMP trap counters for ACL-TRACE evaluation"
      },
      {
        id: "c",
        text: "It replays NetFlow v9 UDP 6007 records stored in NDP and evaluates Layer 3 source and destination IPs for ACL-TRACE"
      },
      {
        id: "d",
        text: "It polls Cisco ISE pxGrid session records on TCP 8910 and mirrors live interface traffic over iCAP for ACL-TRACE check"
      }
    ],
    correctOptionIds: ["a"],
    explanation: "Unlike traditional ICMP/UDP traceroute, Catalyst Center Path Trace programmatically queries managed devices' control and forwarding planes—CEF/FIB, RIB routing tables, ARP, MAC address tables, CDP/LLDP neighbor tables, and VRF instances—hop by hop from source to destination. To render accurate `ACL-TRACE` permit/deny results on extended Layer 4 access lists, the operator must provide all 5 tuple fields (Source IP, Destination IP, Protocol, Source Port, and Destination Port).",
    optionBreakdown: {
      a: "Correct. Path Trace walks CEF/FIB, routing, ARP, MAC, CDP/LLDP, and VRF state hop by hop and mandates a full 5-tuple (including protocol and Layer 4 ports) for accurate `ACL-TRACE` evaluation.",
      b: "Incorrect. Path Trace does not rely on incrementing-TTL ICMP traceroute probes or SNMP traps, which cannot expose Layer 2 switch hops or deterministic ACL match outcomes.",
      c: "Incorrect. NetFlow v9 on UDP 6007 tracks historical traffic statistics for Application Health, whereas Path Trace evaluates live/cached forwarding state and requires Layer 4 ports for `ACL-TRACE`.",
      d: "Incorrect. ISE pxGrid provides user/SGT identity enrichment and iCAP performs wireless packet captures; neither computes hop-by-hop CEF paths or ACL permit/deny traces."
    },
    commandOrRfcRef: "Cisco Catalyst Center Path Trace & ACL-TRACE Mechanics"
  },
  {
    id: "enarsi-ext-catcenter-010",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s4",
    conceptTag: "path-trace-blind-spots-asymmetry",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Exam-Level",
    prompt: "Users on an access VLAN report HTTPS (TCP 443) timeouts to a data center server. A forward Path Trace (Src to Dst) with full 5-tuple and ACL-TRACE shows green hops up to an Unknown perimeter firewall hop, while return traffic routes asynchronously across a distribution switch enforcing a VACL and an Object-Group ACL. Which action reliably exposes the hidden drop?",
    options: [
      {
        id: "a",
        text: "Enable QOS-STATS and DEVICE-STATS on the forward Path Trace and launch an iCAP session over TCP 8910"
      },
      {
        id: "b",
        text: "Change the Path Trace source to a router loopback IP and enable Performance/AVC charts on UDP 6007"
      },
      {
        id: "c",
        text: "Run Force Configuration Push on the distribution switch and mark the Unknown firewall hop as Resolved"
      },
      {
        id: "d",
        text: "Run a reverse Path Trace (Dst to Src) and inspect the VACL, Object-Group ACL, and firewall hops on CLI"
      }
    ],
    correctOptionIds: ["d"],
    explanation: "Path Trace is strictly unidirectional and has documented blind spots: it cannot evaluate VLAN ACLs (VACLs), Object-Group ACLs, or unmanaged perimeter firewalls/NAT devices (which render as `Unknown`). When forward hops look healthy on an asymmetric flow, the engineer must run a second reverse Path Trace (`Dst -> Src`) to expose the return path and directly verify `VACL` rules, Object-Group ACL counters (`show access-lists`), and firewall logs on CLI.",
    optionBreakdown: {
      a: "Incorrect. `QOS-STATS` and `DEVICE-STATS` on a forward trace still miss return-path asymmetry and VACL/firewall drops, and iCAP runs on TCP 32626 (not TCP 8910).",
      b: "Incorrect. Path Trace does not support using a router loopback interface as the source, and Performance/AVC NetFlow overlays cannot evaluate VACL or unmanaged firewall drops.",
      c: "Incorrect. Pushing telemetry settings does not remove Path Trace architectural limits on VACLs, Object-Group ACLs, or unmanaged firewalls, and marking an issue resolved hides the outage.",
      d: "Correct. Running a reverse Path Trace (`Dst -> Src`) reveals the asymmetric return path, and direct CLI/firewall inspection covers Path Trace blind spots (VACLs, Object-Group ACLs, and unmanaged firewalls)."
    },
    commandOrRfcRef: "Catalyst Center Path Trace Limitations / IOS-XE show access-lists"
  },
  {
    id: "enarsi-ext-catcenter-011",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s5",
    conceptTag: "stale-inventory-oob-cli-drift",
    scope: "cli-commands",
    format: "cli-analysis",
    difficulty: "Exam-Level",
    prompt: "After an engineer added a static route via SSH directly on Core-Cat8000, Catalyst Center Path Trace continues displaying traffic egressing GigabitEthernet2 toward 10.10.13.2. Based on the live IOS-XE output below, what explains the discrepancy and how should the engineer resolve it?",
    cliSnippet: "Core-Cat8000# show ip cef 10.20.40.100 detail\n10.20.40.0/24, epoch 2, flags [rib defined all labels]\n  nexthop 10.10.12.2 GigabitEthernet1\n\nCore-Cat8000# show access-lists EDGE_IN\nExtended IP access list EDGE_IN\n    10 permit tcp 10.10.10.0 0.0.0.255 10.20.40.0 0.0.0.255 eq 443 (142 matches)",
    options: [
      {
        id: "a",
        text: "NCP inventory cache is stale after the out-of-band CLI edit; trigger an Inventory Resync before re-running Path Trace"
      },
      {
        id: "b",
        text: "CEF hardware forwarding has not updated to GigabitEthernet2; clear ip route * and disable ip cef on GigabitEthernet1"
      },
      {
        id: "c",
        text: "The extended ACL EDGE_IN is blocking Path Trace query replies; add permit entries for ICMP and TCP 25103 in EDGE_IN now"
      },
      {
        id: "d",
        text: "NDP stopped ingesting NetFlow v9 updates for 10.20.40.0/24; restart dnac_exporter and re-apply site telemetry settings"
      }
    ],
    correctOptionIds: ["a"],
    explanation: "The live `show ip cef 10.20.40.100 detail` output confirms the router's hardware FIB is forwarding `10.20.40.0/24` via `10.10.12.2` on `GigabitEthernet1`, and `EDGE_IN` is actively matching HTTPS traffic (`142 matches`). Because the static route was added out-of-band via SSH, Catalyst Center's NCP inventory cache still holds the pre-change topology and routing state. Triggering an Inventory Resync updates NCP so Path Trace and Device 360 reflect live forwarding.",
    optionBreakdown: {
      a: "Correct. Out-of-band CLI edits leave NCP inventory records stale; running an Inventory Resync synchronizes Catalyst Center with the live CEF state shown in `show ip cef` before re-running Path Trace.",
      b: "Incorrect. Live CEF already reflects the intended new static route (`10.10.12.2` via `GigabitEthernet1`), and disabling CEF would severely degrade router forwarding.",
      c: "Incorrect. `EDGE_IN` is permitting user HTTPS traffic (`142 matches`), and the discrepancy is a stale next-hop from cached NCP inventory rather than blocked Path Trace queries.",
      d: "Incorrect. Path Trace computes next-hops from NCP inventory and CEF/FIB state, not from NDP NetFlow v9 application export records."
    },
    commandOrRfcRef: "IOS-XE show ip cef / Catalyst Center Inventory Resync"
  },
  {
    id: "enarsi-ext-catcenter-012",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s5",
    conceptTag: "ntp-drift-netflow-unix-secs",
    scope: "cross-topic-interactions",
    format: "scenario",
    difficulty: "Exam-Level",
    prompt: "Following a management-network failover on a branch Catalyst 8000 router, Application Health NBAR2 charts and Syslog incidents appear displaced 47 minutes ahead of the actual outage window in Network Time Travel, even though show flow exporter statistics increments Successfully sent on UDP 6007 and MDT TCP 25103 remains Active. What cross-protocol condition causes this timeline skew?",
    options: [
      {
        id: "a",
        text: "Fragmented 9-byte HTTP/2 gRPC frames on TCP 25103 are delaying NDP stream ingestion by 47 minutes"
      },
      {
        id: "b",
        text: "Lost NTP synchronization drifted the router clock, skewing RFC 3954 NetFlow v9 UNIX Secs and Syslog"
      },
      {
        id: "c",
        text: "Expired DNAC-CA trustpoint certificates are caching NetFlow v9 templates in the local platform table"
      },
      {
        id: "d",
        text: "Disconnected Cisco ISE pxGrid TCP 8910 sessions are buffering branch Application Health flow timestamps"
      }
    ],
    correctOptionIds: ["b"],
    explanation: "Every RFC 3954 NetFlow v9 packet exported on UDP 6007 carries a 20-byte header containing `sysUpTime`, `UNIX Secs`, `Sequence Number`, and `Source ID`. When an IOS-XE exporter loses NTP synchronization (verified via `show ntp status` and `show clock`), its local clock drifts and stamps future or past epoch values into `UNIX Secs` and Syslog headers, placing Application Health and event data into the wrong Network Time Travel window even while UDP 6007 and TCP 25103 transports remain operational.",
    optionBreakdown: {
      a: "Incorrect. HTTP/2 gRPC transport framing cannot shift timestamps 47 minutes into the future, and Application Health NBAR2 charts arrive over NetFlow v9 (UDP 6007) rather than TCP 25103.",
      b: "Correct. Unsynchronized NTP causes the router's clock to drift, embedding skewed `UNIX Secs` epoch timestamps in RFC 3954 NetFlow v9 headers and Syslog messages that misalign with Network Time Travel.",
      c: "Incorrect. `DNAC-CA` PKI certificates authenticate gRPC-TLS on TCP 25103 (which is reported `Active`) and do not govern or time-shift NetFlow v9 UDP 6007 exports.",
      d: "Incorrect. Cisco ISE pxGrid (TCP 8910) provides user, SGT, and 802.1X identity context to Client 360 and has no role in buffering or timestamping router NetFlow v9 exports."
    },
    commandOrRfcRef: "RFC 3954 (NetFlow v9 UNIX Secs) / IOS-XE show ntp status"
  },
  {
    id: "enarsi-ext-catcenter-013",
    certId: "ccnp-enarsi",
    topicId: "catalyst-center-assurance",
    sectionId: "catalyst-center-assurance-s5",
    conceptTag: "partial-collection-failure-icap",
    scope: "cli-commands",
    format: "multi-select",
    difficulty: "Hard",
    prompt: "A Catalyst 9300 switch responds to ICMP ping from Catalyst Center, yet Inventory reports Partial Collection Failure, Device 360 Command Runner fails, and Client 360 cannot start a live Intelligent Capture. Review the snippet and select THREE checks that directly isolate these NCP collection and iCAP failures. (Choose three.)",
    cliSnippet: "Access-Cat9300# show telemetry connection all\nIndex Peer Address               Port  VRF Source Address             State      State Description\n----- -------------------------- ----- --- ---------------------------- ---------- --------------------\n    0 10.255.10.50               25103   0 10.255.10.21                 Active     Connection up\n\nAccess-Cat9300# show snmp\nChassis: FCW2314A0B1\n0 SNMP packets input\n    0 Bad SNMP version errors\n0 SNMP packets output\n\nAccess-Cat9300# show running-config | include netconf-yang",
    options: [
      {
        id: "a",
        text: "Inspect show flow exporter statistics to confirm NBAR2 NetFlow v9 packet transmission to UDP 6007"
      },
      {
        id: "b",
        text: "Enable netconf-yang locally and permit TCP 830 plus TCP 22 SSH sessions from Catalyst Center"
      },
      {
        id: "c",
        text: "Verify SNMPv3 credentials and permit UDP 161 polling from NCP to fix zero SNMP input counters"
      },
      {
        id: "d",
        text: "Verify show crypto pki certificates DNAC-CA expiration dates to restore the TCP 25103 MDT socket"
      },
      {
        id: "e",
        text: "Confirm TCP 32626 reachability from the switch to NDP to allow live iCAP packet capture streams"
      }
    ],
    correctOptionIds: ["b", "c", "e"],
    explanation: "`Partial Collection Failure` and failed `Command Runner` execution on an ICMP-reachable device point directly to broken NCP management protocols: `show snmp` reports `0 SNMP packets input` (indicating blocked UDP 161 or credential/ACL mismatch), and `show running-config | include netconf-yang` returns empty (showing `netconf-yang` on TCP 830 is not enabled, alongside SSH TCP 22 needed for Command Runner). In addition, live `iCAP` packet captures require outbound `TCP 32626` to NDP. Meanwhile, `show telemetry connection all` already confirms TCP 25103 MDT is `Active`, ruling out `DNAC-CA` TLS failure.",
    optionBreakdown: {
      a: "Incorrect. Flexible NetFlow v9 (`UDP 6007`) supplies Application Health telemetry to NDP and does not cause NCP `Partial Collection Failure`, Command Runner timeouts, or `iCAP` capture errors.",
      b: "Correct. The empty `netconf-yang` output shows NETCONF (`TCP 830`) is missing, and NCP requires `netconf-yang` plus SSH (`TCP 22`) for full inventory sync and Device 360 Command Runner.",
      c: "Correct. Zero SNMP input/output packets in `show snmp` confirm NCP is failing to poll the switch over `UDP 161` (blocked ACL or mismatched SNMPv3 settings), directly triggering `Partial Collection Failure`.",
      d: "Incorrect. `show telemetry connection all` already displays `State: Active (Connection up)` to `10.255.10.50:25103`, proving the `DNAC-CA` trustpoint and gRPC-TLS session are healthy.",
      e: "Correct. Intelligent Capture (`iCAP`) streams remote live packet captures from switches/WLCs to NDP over `TCP 32626`, which must be permitted along the management path."
    },
    commandOrRfcRef: "IOS-XE show snmp / netconf-yang (TCP 830) / iCAP (TCP 32626)"
  }
];
