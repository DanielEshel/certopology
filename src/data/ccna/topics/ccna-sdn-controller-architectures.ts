import type { Topic } from '@/types/curriculum';

export const ccnaSdnControllerArchitecturesTopic: Topic = {
  id: 'ccna-sdn-controller-architectures',
  certId: 'ccna-200-301',
  domainId: 'ccna-d6',
  blueprintCode: '6.1',
  title: 'Controller-Based SDN, Cisco Catalyst Center & AI Ops (v1.1)',
  subtitle: 'Automation Impact, Traditional vs. Controller Planes, Northbound/Southbound APIs, SD-Access VXLAN/LISP/ISE & Predictive vs. Generative AI',
  summary:
    'Master CCNA 200-301 v1.1 blueprint objectives 6.1 through 6.4: how automation improves consistency, drift control, and scale; traditional distributed planes versus controller-based SDN; overlay, underlay, and fabric design; northbound and southbound APIs; Cisco Catalyst Center with SD-Access (VXLAN-GPO, LISP, and ISE SGT); and predictive versus generative AI workflows with safe operational guardrails.',
  difficulty: 'Intermediate',
  estimatedMinutes: 55,
  protocolTags: ['Automation', 'Fundamentals', 'Routing', 'Switching', 'Security', 'Troubleshooting'],
  rfcReferences: ['RFC 7348', 'RFC 6241', 'RFC 8040', 'RFC 6830', 'RFC 9300', 'RFC 7950'],
  officialDocs: [
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Domain 6.0 objectives 6.1–6.4 cover automation impact, controller-based networking, Catalyst Center, and AI/ML in network operations.',
    },
    {
      title: 'Cisco SD-Access Solution Design Guide (CVD)',
      source: 'Cisco Design Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-sda-design-guide.html',
      note: 'Reference architecture for underlay, VXLAN-GPO overlay, LISP control plane, and Cisco ISE group policy.',
    },
    {
      title: 'Programmability Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/prog/configuration/1712/b_1712_programmability_cg.html',
      note: 'Covers enabling `netconf-yang`, `restconf`, and verifying YANG management daemons on Catalyst platforms.',
    },
    {
      title: 'RFC 7348 — Virtual eXtensible Local Area Network (VXLAN)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc7348',
      note: 'Defines UDP port 4789 encapsulation and the 24-bit VXLAN Network Identifier (VNI) header format.',
    },
    {
      title: 'RFC 8040 — RESTCONF Protocol',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc8040',
      note: 'Specifies HTTP-based programmatic access to YANG-modeled configuration and operational datastores.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Cisco Catalyst Center (Controller)',
      roleInDomain: 'Acts as the centralized SDN controller, automation orchestrator, and AI-driven Assurance analytics engine for enterprise campus networks.',
      protocolExchange: 'Exposes northbound HTTPS REST Intent APIs (JSON) and manages devices southbound over NETCONF (TCP 830), RESTCONF (HTTPS 443), SSH, and SNMP.',
      failureImpact: 'If the controller becomes unreachable, existing fabric data-plane forwarding continues locally, though provisioning, policy updates, and centralized Assurance telemetry pause.',
    },
    {
      equipmentType: 'SD-Access Fabric Edge Switch (Catalyst 9300)',
      roleInDomain: 'Connects endpoints, authenticates users via 802.1X/MAB, assigns Virtual Networks and SGTs, and performs VXLAN-GPO encapsulation/decapsulation.',
      protocolExchange: 'Registers endpoint EIDs with the Control-Plane Node via LISP (UDP 4342), queries ISE via RADIUS, and tunnels user traffic in VXLAN (UDP 4789).',
      failureImpact: 'An Edge Node losing its underlay route or LISP link cannot register newly attached endpoints or reach remote subnets across the overlay fabric.',
    },
    {
      equipmentType: 'Fabric Border & Control-Plane Node (Catalyst 9500)',
      roleInDomain: 'Maintains the centralized LISP Host Tracking Database (HTDB) and routes traffic between the SD-Access fabric and external WAN/data-center networks.',
      protocolExchange: 'Answers LISP Map-Requests for EID-to-RLOC resolution and exchanges external routes via BGP or OSPF outside the fabric.',
      failureImpact: 'Loss of all redundant Control-Plane Nodes prevents new endpoint lookups while already cached flows temporarily continue; border failure isolates external traffic.',
    },
    {
      equipmentType: 'Cisco Identity Services Engine (ISE)',
      roleInDomain: 'Provides centralized authentication, authorization, and Security Group Tag (SGT) policy matrix governance integrated with Catalyst Center.',
      protocolExchange: 'Uses RADIUS (UDP 1812/1813) for endpoint classification and pxGrid or SXP (TCP 64999) to synchronize group mappings and SGACL matrices.',
      failureImpact: 'If ISE is unreachable without cached policies or survivability timers, new endpoints fall into critical/closed auth VLANs and lack proper SGT assignments.',
    },
  ],
  prerequisites: ['ccna-network-architectures', 'ccna-vlans-trunking', 'ccna-routing-table-static'],
  relatedTopicIds: [
    'ccna-network-architectures',
    'ccna-rest-apis-json-automation',
    'ccna-security-threats-aaa-vpn',
    'ccna-snmp-syslog-qos-mgmt',
  ],
  sections: [
    {
      id: 'ccna-sdn-controller-architectures-s1',
      heading: 'Why Automation & Controller-Based Networking Matter',
      summary:
        'Connect business intent and scale demands to automated provisioning, compare traditional distributed switches with centralized SDN controllers, and separate the three network planes.',
      content: [
        'Configuring hundreds of switches individually through SSH introduces human error, configuration drift, and slow change windows. This opening part examines how automation transforms network operations, contrasts traditional per-device control with controller-based Software-Defined Networking (SDN), and establishes the management, control, and data plane model used throughout the rest of the module.',
      ],
      equipmentDiagram: {
        id: 'ccna-sdn-controller-architecture-diagram',
        title: 'SDN Controller, Policy & Fabric Interaction Topology',
        caption: 'External apps call Catalyst Center northbound via REST/JSON; Catalyst Center coordinates ISE policy and programs fabric nodes southbound over NETCONF/SSH/CLI.',
        nodes: [
          { id: 'app', label: 'ITSM / Scripts', role: 'Northbound API Clients', x: 85, y: 70, tone: 'violet' },
          { id: 'cc', label: 'Catalyst Center', role: 'SDN Controller & AI Ops', x: 255, y: 70, tone: 'blue' },
          { id: 'ise', label: 'Cisco ISE', role: 'Auth, SGT & Policy Matrix', x: 430, y: 70, tone: 'rose' },
          { id: 'cp', label: 'Control / Border', role: 'LISP HTDB & External Route', x: 255, y: 205, tone: 'amber' },
          { id: 'edge', label: 'Fabric Edge', role: 'VTEP & SGACL Enforcer', x: 430, y: 205, tone: 'emerald' },
          { id: 'ep', label: 'AP & Endpoints', role: 'Users, IoT & Servers', x: 595, y: 205, tone: 'cyan' },
        ],
        links: [
          { fromId: 'app', toId: 'cc', label: 'REST / JSON Intent', protocol: 'HTTPS 443', bidirectional: true },
          { fromId: 'cc', toId: 'ise', label: 'Policy & Group Sync', protocol: 'pxGrid / REST', bidirectional: true },
          { fromId: 'cc', toId: 'cp', label: 'Config & Telemetry', protocol: 'NETCONF / SSH', bidirectional: true },
          { fromId: 'cc', toId: 'edge', label: 'Provision & Assurance', protocol: 'NETCONF / SNMP', bidirectional: true },
          { fromId: 'cp', toId: 'edge', label: 'EID-to-RLOC & VXLAN', protocol: 'LISP / UDP 4789', bidirectional: true },
          { fromId: 'edge', toId: 'ep', label: '802.1X Auth & Access', protocol: 'Ethernet / RADIUS', bidirectional: true },
        ],
      },
      lessons: [
        {
          id: 'ccna-sdn-controller-architectures-s1-l1',
          heading: 'Impact of Automation on Consistency, Drift & Scale',
          summary: 'Understand how repeatable automation reduces human error, detects configuration drift, and accelerates multi-site rollouts.',
          content: [
            'In a traditional CLI-managed campus, engineers apply VLAN, ACL, NTP, and AAA changes one device at a time during late-night maintenance windows. Manual repetition almost guarantees subtle inconsistencies such as missing `ntp server` lines, mismatched trunk allowed lists, or stale ACL entries—a gradual divergence known as configuration drift.',
            'Network automation replaces ad-hoc typing with version-controlled templates, programmatic APIs, and controller-driven workflows. A single validated definition can configure thousands of interfaces identically in minutes, log every change for compliance auditing, and continuously verify live devices against the approved baseline.',
            'Automation also reshapes engineering efficiency rather than eliminating network knowledge. Teams shift from repetitive syntax entry toward designing resilient topologies, validating intent models, reviewing automated tests, and resolving complex architectural exceptions.',
          ],
          comparisonTable: {
            headers: ['Operational Factor', 'Traditional Manual CLI', 'Automated / Controller-Driven'],
            rows: [
              ['Configuration Consistency', 'Prone to typos, omissions, and site-by-site variance', 'Identical template or policy applied uniformly across devices'],
              ['Configuration Drift', 'Discovered reactively during outages or manual audits', 'Detected proactively by state comparison and compliance checks'],
              ['Horizontal Scale', 'Linear effort; 10x devices demands nearly 10x engineer hours', 'Sub-linear effort; one workflow targets 10 or 1,000 devices'],
              ['Change Speed & Rollback', 'Slow manual entry; error-prone undo commands', 'Fast API execution with pre-change checks and repeatable rollback'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Standardize Before Automating',
            body: 'Automating an inconsistent or undocumented network simply propagates mistakes faster across more devices. Clean up naming schemes, VLAN standards, and security templates before scaling automated deployments.',
          },
          keyTakeaways: [
            'Automation reduces human error by replacing manual box-by-box CLI entry with repeatable, tested workflows.',
            'Configuration drift occurs when live devices diverge from the approved design baseline; automation detects and remediates drift.',
            'Automated provisioning scales across hundreds or thousands of devices without linear increases in manual effort.',
          ],
        },
        {
          id: 'ccna-sdn-controller-architectures-s1-l2',
          heading: 'Traditional Distributed vs. Controller-Based Networks',
          summary: 'Compare autonomous device-by-device forwarding control with centralized SDN controller visibility and policy orchestration.',
          content: [
            'In a traditional distributed network, every router and switch operates as an autonomous island running its own control plane. Switches exchange spanning-tree BPDUs and routers flood OSPF LSAs to build local tables independently; no single device holds a holistic view of application policy, security identity, and site-wide topology.',
            'A controller-based (Software-Defined Networking) architecture extracts high-level control intelligence, topology correlation, and policy governance into a centralized software controller such as Cisco Catalyst Center. The controller collects global state from every managed node and pushes coordinated forwarding or configuration intent downward.',
            'Crucially, most enterprise SDN platforms remain hybrid rather than stripping all local intelligence away. Switches still run local forwarding hardware and resilient underlay routing so transient controller outages do not immediately stop existing packet delivery.',
          ],
          comparisonTable: {
            headers: ['Characteristic', 'Traditional Distributed Network', 'Controller-Based SDN Network'],
            rows: [
              ['Policy Scope', 'Configured per box via local ACLs, VRFs, and VLANs', 'Defined once globally as business intent and distributed'],
              ['Topology Awareness', 'Local neighbor view via CDP, LLDP, OSPF LSDB, or STP', 'Centralized end-to-end graph spanning wired, wireless, and WAN'],
              ['Control-Plane Location', 'Distributed inside every router and switch CPU', 'Logically centralized in controller (often redundant cluster)'],
              ['Single Point of Failure Risk', 'Low for single box; localized failures reconverge peer-by-peer', 'Controller cluster HA mitigates risk; data plane continues locally'],
            ],
          },
          keyTakeaways: [
            'Traditional networks distribute independent control planes across every router and switch, complicating site-wide policy changes.',
            'Controller-based SDN centralizes visibility, automation, and policy intent while preserving fast local hardware forwarding.',
            'High-availability controller clusters reduce management risk without creating a data-plane single point of failure.',
          ],
        },
        {
          id: 'ccna-sdn-controller-architectures-s1-l3',
          heading: 'The Three Network Planes: Management, Control & Data',
          summary: 'Distinguish management-plane administration, control-plane route/table computation, and data-plane packet forwarding.',
          content: [
            'Network architects divide every router, switch, and SDN fabric into three functional planes: the management plane, the control plane, and the data (forwarding) plane. Separating these planes clarifies where automation operates and explains how controller-based architectures decouple policy decisions from packet switching.',
            'The data plane moves transit user traffic from ingress ports to egress ports at wire speed inside ASICs using pre-built CAM, TCAM, and CEF Forwarding Information Base (FIB) tables. The control plane populates those tables by running routing and switching protocols such as OSPF, BGP, STP, LACP, and LISP.',
            'The management plane handles device monitoring, configuration, and operator access using SSH, SNMP, Syslog, NTP, NETCONF, and RESTCONF. On a traditional router, all three planes share the same physical chassis; in SDN, parts of the control and management planes shift onto the controller (Part 2).',
          ],
          sequence: [
            {
              label: 'Management Plane (Configure & Monitor)',
              detail: 'An administrator or controller pushes desired policy via SSH, NETCONF, or RESTCONF and receives Syslog, SNMP, or streaming telemetry alerts.',
            },
            {
              label: 'Control Plane (Compute & Signal)',
              detail: 'Protocols such as OSPF, BGP, STP, or a centralized controller compute reachability, loop-free paths, and security bindings to populate forwarding tables.',
            },
            {
              label: 'Data Plane (Forward Transit Traffic)',
              detail: 'Dedicated ASICs match incoming frame headers against CAM, TCAM, or CEF FIB entries to rewrite headers and forward packets at line rate.',
            },
          ],
          callout: {
            type: 'exam-trap',
            title: 'Control Plane vs. Management Plane Protocol Classification',
            body: 'Exams often test which plane carries a protocol. Dynamic protocols that build forwarding tables (OSPF, EIGRP, BGP, ARP, STP, LISP) belong to the control plane, whereas administrative and telemetry protocols (SSH, Telnet, SNMP, Syslog, NETCONF, RESTCONF) belong to the management plane.',
          },
          keyTakeaways: [
            'The data plane forwards user packets in hardware using FIB, MAC, and TCAM tables built by the control plane.',
            'The control plane runs signaling protocols like OSPF, BGP, STP, and LISP to compute topology and reachability.',
            'The management plane handles configuration, auditing, and monitoring via SSH, SNMP, Syslog, NETCONF, and RESTCONF.',
          ],
        },
      ],
      keyTakeaways: [
        'Automation eliminates manual repetition, prevents configuration drift, and enables consistent multi-site scaling.',
        'Controller-based SDN replaces isolated box-by-box management with centralized visibility and intent-based policy.',
        'Every network element separates Management (config/telemetry), Control (table computation), and Data (packet forwarding) planes.',
        'Most enterprise SDN platforms preserve local ASIC forwarding so transient controller loss does not halt active user flows.',
      ],
    },
    {
      id: 'ccna-sdn-controller-architectures-s2',
      heading: 'SDN Architecture, APIs & Programmability Stack',
      summary:
        'Map northbound and southbound APIs across the SDN stack, compare NETCONF, RESTCONF, OpenFlow, and OpFlex, and distinguish underlay, overlay, and fabric layers.',
      content: [
        'An SDN controller sits in the middle of a layered software stack, translating high-level business applications into device-specific state changes. This part traces northbound and southbound interfaces, compares the major southbound protocols and YANG data models, and explains how underlay and overlay networks combine to form a programmable fabric.',
      ],
      lessons: [
        {
          id: 'ccna-sdn-controller-architectures-s2-l1',
          heading: 'Northbound & Southbound Interfaces',
          summary: 'Understand how NBIs expose controller abstractions to applications while SBIs program underlying network devices.',
          content: [
            'An Application Programming Interface (API) provides a structured contract allowing two software components to exchange data and trigger actions without human CLI parsing. In SDN diagrams, API direction is named from the perspective of the controller sitting at the center.',
            'A Northbound Interface (NBI) connects the controller upward to business applications, IT service ticketing platforms (such as ServiceNow), dashboards, Terraform, or Python scripts. NBIs typically use HTTP-based REST APIs carrying JSON payloads so developers express high-level intent—such as creating a segmented guest network—without knowing individual switch CLI syntax.',
            'A Southbound Interface (SBI) connects the controller downward to physical routers, switches, firewalls, and virtual switches. SBIs translate the controller’s centralized intent into device-level configuration changes, flow entries, or policy objects using protocols such as NETCONF, RESTCONF, OpenFlow, OpFlex, SSH, or SNMP.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-sdn-three-plane-api-stack',
              title: 'SDN Three-Plane & Northbound/Southbound API Architecture Stack',
              subtitle: 'Logical layering from application intent down to hardware ASIC forwarding (directional view centered on the SDN controller)',
              encapsulationStack: [
                'Application Plane (Python, ITSM, Custom Portals)',
                'Northbound Interface (REST API / HTTPS 443 / JSON)',
                'SDN Controller Plane (Catalyst Center / APIC / Control Logic)',
                'Southbound Interface (NETCONF 830 / RESTCONF 443 / OpenFlow 6653 / OpFlex)',
                'Infrastructure Data Plane (Switches, Routers, ASICs, TCAM)',
              ],
              totalOverheadBytes: 'Logical stack (no fixed single wire header)',
              fields: [
                {
                  name: 'Application Layer',
                  bits: 'Logical Layer',
                  offset: 'Tier 1 (Top)',
                  valueExample: 'ServiceNow, Ansible, Custom Web App',
                  description: 'Consumes abstracted network services and submits business intent without embedding device-specific CLI commands.',
                  colorTone: 'violet',
                },
                {
                  name: 'Northbound API (NBI)',
                  bits: 'HTTPS / JSON',
                  offset: 'App ↔ Controller',
                  valueExample: 'REST Intent API (TCP 443)',
                  description: 'Exposes controller inventory, assurance telemetry, and provisioning endpoints to external software using stateless CRUD calls.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Controller Core',
                  bits: 'Software Plane',
                  offset: 'Tier 2 (Center)',
                  valueExample: 'Cisco Catalyst Center / Cisco APIC',
                  description: 'Maintains global topology graph, identity correlations, compliance baselines, and translates intent into device payloads.',
                  colorTone: 'blue',
                },
                {
                  name: 'Southbound API (SBI)',
                  bits: 'Protocol Interface',
                  offset: 'Controller ↔ Device',
                  valueExample: 'NETCONF (830), RESTCONF (443), OpenFlow (6653), OpFlex',
                  description: 'Programs configuration datastores, flow tables, or declarative policies onto managed routers, switches, and wireless controllers.',
                  colorTone: 'amber',
                },
                {
                  name: 'Control Plane (Local)',
                  bits: 'Device CPU',
                  offset: 'Tier 3a (Device)',
                  valueExample: 'OSPF, IS-IS, BGP, LISP, STP',
                  description: 'Handles underlay routing, resilience, and local neighbor state when devices run in a hybrid or fabric-enabled SDN model.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Data Plane (ASIC)',
                  bits: 'Hardware Pipeline',
                  offset: 'Tier 3b (Bottom)',
                  valueExample: 'CEF FIB, MAC Table, VXLAN VTEP, TCAM',
                  description: 'Executes line-rate packet encapsulation, ACL/SGACL enforcement, and forwarding lookups without CPU intervention.',
                  colorTone: 'zinc',
                },
              ],
            },
          ],
          keyTakeaways: [
            'Northbound interfaces (typically REST/JSON over HTTPS) connect business apps and scripts to the SDN controller.',
            'Southbound interfaces connect the SDN controller down to managed network infrastructure.',
            'Abstraction lets northbound apps request outcomes (intent) while the controller handles per-platform southbound syntax.',
          ],
        },
        {
          id: 'ccna-sdn-controller-architectures-s2-l2',
          heading: 'Southbound Protocols: NETCONF, RESTCONF, OpenFlow & OpFlex',
          summary: 'Contrast model-driven NETCONF and RESTCONF (with YANG) against flow-based OpenFlow and Cisco ACI OpFlex.',
          content: [
            'Modern Cisco IOS-XE platforms emphasize model-driven programmability pairing YANG data models (RFC 7950) with NETCONF or RESTCONF. YANG defines a strict tree schema of valid configuration leaves and operational counters—like a blueprint for data—preventing malformed inputs before committing them to running memory.',
            'NETCONF (RFC 6241) operates over SSH on TCP port `830`, encodes payloads in XML, and supports transactional datastores (`candidate`, `running`, `startup`) with locking and atomic rollback. RESTCONF (RFC 8040) runs over HTTPS on TCP port `443`, encodes payloads in JSON or XML, and maps operations onto HTTP verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).',
            'In pure OpenFlow SDN (TCP port `6653`), the controller directly programs low-level match-action flow entries into switch TCAM tables rather than configuring protocols. By contrast, Cisco’s OpFlex (used in ACI data-center fabrics) pushes declarative abstract policy down to switches while letting endpoints resolve local operational details autonomously.',
          ],
          comparisonTable: {
            headers: ['Southbound Protocol', 'Transport & Port', 'Encoding / Schema', 'Primary Design Model'],
            rows: [
              ['NETCONF (RFC 6241)', 'SSH (TCP `830`)', 'XML / YANG (RFC 7950)', 'Stateful, transactional config datastores with rollback'],
              ['RESTCONF (RFC 8040)', 'HTTPS (TCP `443`)', 'JSON or XML / YANG', 'Stateless HTTP CRUD wrapper around YANG datastores'],
              ['OpenFlow (ONF)', 'TLS/TCP (`6653`)', 'Binary flow messages', 'Direct centralized control of switch match-action flow tables'],
              ['OpFlex (Cisco ACI)', 'TCP/TLS (`8009`)', 'JSON-RPC declarative', 'Distributes abstract policy; switches keep local forwarding state'],
              ['SSH CLI / SNMP', 'TCP `22` / UDP `161`', 'Unstructured text / MIB', 'Legacy fallback when devices lack model-driven APIs'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'YANG Defines the Schema, Not the Wire Encoding',
            body: 'A single YANG module such as `ietf-interfaces` defines identical container and leaf rules for both NETCONF and RESTCONF. NETCONF serializes that YANG model as XML over TCP `830`, while RESTCONF serializes it as JSON (or XML) over HTTPS port `443`.',
          },
          keyTakeaways: [
            'NETCONF uses SSH (TCP `830`), XML, and YANG to deliver transactional edits across `candidate` and `running` datastores.',
            'RESTCONF uses HTTPS (TCP `443`), JSON or XML, and HTTP verbs to expose YANG data without persistent sessions.',
            'OpenFlow programs match-action flow entries directly; OpFlex exchanges declarative policy while preserving local intelligence.',
          ],
        },
        {
          id: 'ccna-sdn-controller-architectures-s2-l3',
          heading: 'Underlay, Overlay & Fabric Concepts',
          summary: 'Separate the physical routed underlay, the tunneled virtual overlay, and the integrated SDN fabric.',
          content: [
            'Campus and data-center SDN designs break physical cabling and logical services into two decoupled layers: the underlay and the overlay. The underlay consists of physical switches, routers, fiber links, IP addresses, and a fast Layer 3 routing protocol (typically IS-IS or OSPF) whose sole job is reaching loopback addresses across the topology.',
            'The overlay is a virtualized logical topology built on top of the underlay using tunneling encapsulation—such as VXLAN in Cisco SD-Access or IPsec/GRE in SD-WAN. Endpoints communicate across virtual subnets, VRFs, and policy zones inside the overlay without requiring underlay switches to learn endpoint MAC addresses or enterprise ACLs.',
            'A fabric combines a standardized underlay, an automated overlay, and centralized control-plane/policy orchestration into one cohesive system. Adding a new campus floor requires connecting it to the IP underlay; the controller automatically extends overlay subnets and security policy onto the new switch.',
          ],
          sequence: [
            {
              label: 'Step 1 — Build Physical Underlay',
              detail: 'Cable leaf/access-to-spine/core links as routed Layer 3 links (no spanning tree blocking) and advertise switch loopback IPs via IS-IS or OSPF.',
            },
            {
              label: 'Step 2 — Establish Tunnel Overlay',
              detail: 'Switches form dynamic VXLAN tunnels (UDP `4789`) between loopback addresses (VTEPs) to carry virtual Layer 2/Layer 3 networks.',
            },
            {
              label: 'Step 3 — Attach Control & Policy',
              detail: 'Control-plane tracking (LISP) and security policy (ISE SGTs) map endpoints onto the overlay, turning raw topology into a programmable fabric.',
            },
          ],
          keyTakeaways: [
            'The underlay is the physical routed IP network providing reachability strictly between fabric switch loopback addresses.',
            'The overlay runs virtual networks inside encapsulated tunnels (like VXLAN) independent of physical cable layout.',
            'A fabric unites underlay transport, overlay virtualization, and centralized policy orchestration into one automated domain.',
          ],
        },
      ],
      keyTakeaways: [
        'Northbound APIs link apps to controllers (REST/JSON); southbound APIs link controllers to devices (NETCONF, RESTCONF, OpenFlow, OpFlex).',
        'YANG models define structured data schemas shared by both NETCONF (XML over TCP `830`) and RESTCONF (JSON/XML over TCP `443`).',
        'Decoupling the routed IP underlay from the tunneled overlay lets virtual networks span anywhere inside a unified fabric.',
        'Cisco’s SD-Access and ACI fabrics keep resilient underlay routing underneath centralized policy automation.',
      ],
    },
    {
      id: 'ccna-sdn-controller-architectures-s3',
      heading: 'Cisco Catalyst Center & SD-Access Fabric',
      summary:
        'Explore Cisco Catalyst Center’s four workflows, map SD-Access node roles across LISP and ISE, and inspect the VXLAN-GPO packet header carrying VNI and SGT values.',
      content: [
        'Cisco Catalyst Center (formerly Cisco DNA Center) is Cisco’s flagship enterprise SDN controller and Intent-Based Networking platform. This part covers Catalyst Center’s operational workflows and API surface, then traces how SD-Access integrates LISP, Cisco ISE, and VXLAN-GPO encapsulation down to exact header bits.',
      ],
      lessons: [
        {
          id: 'ccna-sdn-controller-architectures-s3-l1',
          heading: 'Cisco Catalyst Center Platform & Assurance',
          summary: 'Recognize Catalyst Center’s Design, Policy, Provision, and Assurance workflows plus its northbound REST Intent API.',
          content: [
            'Cisco Catalyst Center (renamed from Cisco DNA Center) centralizes campus wired and wireless automation alongside AI-driven Assurance. Instead of typing per-switch CLI, operators work through four core lifecycle workflows: Design (sites, IP pools, DNS/NTP/AAA), Policy (Virtual Networks, groups, SGACLs), Provision (pushing configs and PnP onboarding), and Assurance (telemetry health scoring).',
            'Through its northbound REST Intent API, external tools authenticate via `POST /dna/system/api/v1/auth/token` using HTTP Basic credentials to receive a temporary session token. Every subsequent call—such as `GET /dna/intent/api/v1/network-device` to fetch inventory—sends that token inside the `X-Auth-Token` header over HTTPS (TCP `443`).',
            'Assurance continuously correlates streaming telemetry, NetFlow, SNMP, Syslog, and wireless packet captures into client, device, and network health scores (1–10). When a wireless user fails DHCP or authentication, Assurance highlights the exact onboarding step rather than forcing manual log scraping.',
          ],
          comparisonTable: {
            headers: ['Catalyst Center Area', 'Primary Purpose', 'Example Artifact or Action'],
            rows: [
              ['Design', 'Define physical hierarchy and global network settings', 'Buildings/floors, DHCP/DNS/NTP servers, IP address pools'],
              ['Policy', 'Translate business rules into group-based access control', 'Virtual Networks (VRFs), Scalable Groups, SGACL contract matrix'],
              ['Provision', 'Deploy templates, images, and SD-Access roles to hardware', 'Zero-touch Plug and Play (PnP), SWIM upgrades, fabric edge role'],
              ['Assurance', 'Monitor health scores, trends, and guided troubleshooting', 'Client onboarding timeline, sensor tests, AI anomaly alerts'],
            ],
          },
          keyTakeaways: [
            'Catalyst Center (formerly DNA Center) organizes campus intent across Design, Policy, Provision, and Assurance.',
            'Its northbound REST API authenticates at `/dna/system/api/v1/auth/token` and passes `X-Auth-Token` on follow-up HTTPS requests.',
            'Assurance aggregates telemetry to score device and client health and isolate onboarding failures quickly.',
          ],
        },
        {
          id: 'ccna-sdn-controller-architectures-s3-l2',
          heading: 'SD-Access Roles & Control Plane (LISP & Cisco ISE)',
          summary: 'Follow how Edge, Border, and Control-Plane Nodes use LISP EID-to-RLOC tracking and ISE authentication for microsegmentation.',
          content: [
            'Cisco SD-Access (SDA) assigns switches distinct fabric roles over a routed underlay (typically IS-IS). Fabric Edge Nodes connect wired endpoints and wireless APs, Fabric Border Nodes connect the fabric to external WAN or data-center routers, and Control-Plane Nodes host the centralized LISP Host Tracking Database (HTDB) mapping every Endpoint ID (EID, user IP/MAC) to its current Edge Node loopback (RLOC, Routing Locator).',
            'Unlike flooding-heavy Layer 2 campuses, SD-Access relies on LISP (RFC 6830 / RFC 9300) as a pull-based directory. When a host connects, its Edge Node sends a LISP Map-Register (`UDP 4342`) to update the Control-Plane Node; when another Edge Node needs to reach that host, it sends a Map-Request (`UDP 4342`) to discover the destination RLOC on demand.',
            'Cisco Identity Services Engine (ISE) handles identity and segmentation. When an endpoint authenticates via 802.1X or MAC Authentication Bypass (MAB), ISE assigns both a Virtual Network (macro-segmentation, equivalent to a VRF) and a 16-bit Security Group Tag (SGT, micro-segmentation), then synchronizes Scalable Group Access Control Lists (SGACLs) via pxGrid or SXP.',
          ],
          sequence: [
            {
              label: '1. Endpoint Authentication (ISE)',
              detail: 'The Fabric Edge challenges the attached host via 802.1X or MAB; ISE authenticates the user and returns a VLAN/VN plus 16-bit SGT.',
            },
            {
              label: '2. LISP Location Registration',
              detail: 'The Edge Node learns the endpoint IP/MAC (EID) and sends a LISP Map-Register (`UDP 4342`) binding that EID to its loopback RLOC on the Control-Plane Node.',
            },
            {
              label: '3. On-Demand Map Resolution',
              detail: 'When a remote user sends a packet to the endpoint, its ingress Edge Node sends a LISP Map-Request (`UDP 4342`) and caches the returned destination RLOC.',
            },
            {
              label: '4. VXLAN-GPO Forwarding & Enforcement',
              detail: 'The ingress Edge wraps the frame in VXLAN-GPO (carrying VNI and source SGT), sends it across the underlay, and the egress Edge applies SGACL policy.',
            },
          ],
          keyTakeaways: [
            'SD-Access separates roles into Fabric Edge (user access), Border (external exits), and Control-Plane (LISP HTDB directory).',
            'LISP maps movable Endpoint IDs (EIDs) to physical Edge switch loopbacks (RLOCs), enabling seamless mobility without huge routing tables.',
            'Cisco ISE assigns each endpoint a Virtual Network (macro-segmentation) and a 16-bit SGT (micro-segmentation) enforced by SGACLs.',
          ],
        },
        {
          id: 'ccna-sdn-controller-architectures-s3-l3',
          heading: 'SD-Access Data Plane & VXLAN-GPO Encapsulation',
          summary: 'Inspect the 8-byte VXLAN header with Group Policy Option (GPO) carrying UDP port 4789, the 24-bit VNI, and the 16-bit SGT.',
          content: [
            'While LISP handles control-plane location tracking, SD-Access carries actual user frames across the routed IP underlay using VXLAN (RFC 7348) extended with the Group Policy Option (VXLAN-GPO, draft-smith-vxlan-group-policy). The ingress Fabric Edge wraps the entire original Ethernet frame inside an outer UDP packet destined to port `4789` and an outer IPv4 header addressed from source RLOC to destination RLOC.',
            'Inside the 8-byte VXLAN-GPO header, the 24-bit VXLAN Network Identifier (VNI) supports over 16 million isolated overlay segments—vastly exceeding the 12-bit (`4,094`) IEEE 802.1Q VLAN limit. Because the outer UDP source port is hashed from inner packet headers, underlay routers naturally load-balance overlay flows across Equal-Cost Multipath (ECMP) links.',
            'Standard RFC 7348 leaves Bytes 1–3 reserved as zeros, whereas VXLAN-GPO sets the `G` flag (`bit 0`) to `1` and inserts the 16-bit Group Policy ID (SGT) into Bytes 2–3. Egress Fabric Edge switches read both the source SGT directly from the header and the destination SGT locally, enforcing SGACL rules without rewriting IP-based ACLs whenever endpoints roam.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-vxlan-sda-fabric-header',
              title: 'VXLAN / SD-Access Fabric Header (8 Bytes, RFC 7348 + GPO)',
              subtitle: 'Outer UDP port 4789 tunnel header carrying the 24-bit VNI and Cisco 16-bit Group Policy ID (SGT) across the IP underlay',
              encapsulationStack: [
                'Outer Ethernet II (14 B, or 18 B with 802.1Q)',
                'Outer IPv4 Header (20 B, Protocol 17 UDP, Src/Dst RLOC)',
                'Outer UDP Header (8 B, Hash Src Port, Dst Port 4789)',
                'VXLAN-GPO Header (8 B, RFC 7348 + SGT Extension)',
                'Original Inner Ethernet Frame + Payload (L2 + IP + App)',
              ],
              totalOverheadBytes: '50 bytes total outer encap (14 B Eth + 20 B IPv4 + 8 B UDP + 8 B VXLAN); 54 bytes if outer 802.1Q tagged',
              fields: [
                {
                  name: 'G Flag (Group Policy)',
                  bits: '1 bit',
                  offset: 'Byte 0, bit 0',
                  valueExample: '1 (GPO active)',
                  description: 'When set to `1` (VXLAN-GPO extension), indicates that Bytes 2–3 carry a valid 16-bit Group Policy ID (SGT). Standard RFC 7348 sets `0`.',
                  colorTone: 'rose',
                },
                {
                  name: 'Reserved Flags (R)',
                  bits: '3 bits',
                  offset: 'Byte 0, bits 1–3',
                  valueExample: '000',
                  description: 'Reserved flag bits set to `0` on transmit and ignored on receive.',
                  colorTone: 'zinc',
                },
                {
                  name: 'I Flag (VNI Valid)',
                  bits: '1 bit',
                  offset: 'Byte 0, bit 4',
                  valueExample: '1 (0x88 w/ G=1)',
                  description: 'Defined by RFC 7348: set to `1` to indicate a valid 24-bit VNI is present. With `G=0, I=1`, Byte 0 equals `0x08`; with `G=1, I=1`, Byte 0 equals `0x88`.',
                  colorTone: 'amber',
                },
                {
                  name: 'Reserved Flags (R)',
                  bits: '3 bits',
                  offset: 'Byte 0, bits 5–7',
                  valueExample: '000',
                  description: 'Reserved bits set to `0` on transmit.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Reserved / D Flag / A Flag',
                  bits: '8 bits',
                  offset: 'Byte 1 (bits 8–15)',
                  valueExample: '0x00 (or A=1)',
                  description: 'Bit 9 (`D`, Don’t Learn) asks egress VTEP not to learn inner source MAC; bit 12 (`A`, Policy Applied) signals downstream nodes that SGACL policy was already enforced (`1`). Other bits are reserved (`0`).',
                  colorTone: 'violet',
                },
                {
                  name: 'Group Policy ID (SGT)',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '0x000A (SGT 10)',
                  description: 'Carries the 16-bit Security Group Tag assigned by Cisco ISE to represent the source endpoint’s logical role (for example, Employee, Contractor, or IoT).',
                  colorTone: 'emerald',
                },
                {
                  name: 'VXLAN Network Identifier (VNI)',
                  bits: '24 bits',
                  offset: 'Bytes 4–6',
                  valueExample: '0x001001 (VNI 4097)',
                  description: 'Identifies the isolated overlay virtual network segment (supports up to `16,777,215` segments vs. `4,094` VLAN IDs in 802.1Q).',
                  colorTone: 'blue',
                },
                {
                  name: 'Reserved',
                  bits: '8 bits',
                  offset: 'Byte 7',
                  valueExample: '0x00',
                  description: 'Final reserved octet set to `0x00` by the ingress VTEP and ignored on receipt.',
                  colorTone: 'zinc',
                },
              ],
            },
          ],
          callout: {
            type: 'exam-trap',
            title: 'Account for 50 Bytes of VXLAN Encapsulation Overhead',
            body: 'Encapsulating a standard 1,500-byte inner IP payload adds 14 bytes of inner Ethernet plus 50 bytes of outer Ethernet/IP/UDP/VXLAN headers (1,564 bytes total, or 1,568 bytes with 802.1Q). Always raise underlay interface MTU (for example to `9100` bytes) across SD-Access switches to prevent fragmentation or silent packet drops.',
          },
          keyTakeaways: [
            'VXLAN encapsulates original Layer 2 frames inside outer UDP port `4789` datagrams across the IP underlay.',
            'The 24-bit VNI scales overlay segmentation to over 16 million virtual networks compared to 4,094 802.1Q VLANs.',
            'SD-Access uses the VXLAN-GPO extension (`G=1`, `I=1`) to embed the 16-bit SGT directly inside Bytes 2–3 of the tunnel header.',
          ],
        },
      ],
      keyTakeaways: [
        'Catalyst Center (formerly DNA Center) streamlines Design, Policy, Provision, and Assurance through a centralized GUI and REST API.',
        'SD-Access splits nodes into Edge, Border, and Control-Plane roles backed by LISP EID-to-RLOC tracking and ISE identity policy.',
        'VXLAN-GPO (UDP `4789`) carries both the 24-bit VNI (macro-segment) and the 16-bit SGT (micro-segment) in an 8-byte header.',
        'Underlay MTU must accommodate at least 50 extra bytes (plus inner Ethernet) to carry full-size frames without drops.',
      ],
    },
    {
      id: 'ccna-sdn-controller-architectures-s4',
      heading: 'AI Ops: Machine Learning, Predictive AI & Generative AI (v1.1)',
      summary:
        'Differentiate dynamic ML baselining and anomaly detection, compare Predictive AI against Generative AI in network operations, and enforce human-in-the-loop safety guardrails.',
      content: [
        'CCNA 200-301 v1.1 explicitly adds artificial intelligence and machine learning concepts to Domain 6.4. Modern controllers ingest millions of telemetry events per hour—far beyond manual threshold rules. This part breaks down ML baselining, contrasts Predictive AI with Generative AI workflows, and details practical validation guardrails.',
      ],
      lessons: [
        {
          id: 'ccna-sdn-controller-architectures-s4-l1',
          heading: 'Machine Learning & Baselining in Network Operations',
          summary: 'See how ML replaces static SNMP thresholds with dynamic peer-group baselines to detect real anomalies and reduce alert fatigue.',
          content: [
            'Traditional monitoring relies on static thresholds—for instance, raising an alert whenever CPU exceeds `80%` or wireless onboarding takes longer than `3 seconds`. Static thresholds flood engineers with false positives during normal peak hours while missing subtle degradations on quiet branch offices whose baseline is much lower.',
            'Machine Learning (ML) solves this by continuously analyzing historical streaming telemetry, Syslog, NetFlow, RF noise, and client onboarding latency to construct dynamic, time-aware baselines. Peer-group comparison clusters similar buildings, AP models, or link speeds so an anomaly is flagged only when behavior statistically deviates from expected norms.',
            'By correlating simultaneous symptoms—such as elevated DHCP latency across twenty APs wired to one distribution switch—ML engines collapse hundreds of noisy alerts into a single prioritized issue with higher confidence.',
          ],
          comparisonTable: {
            headers: ['Capability', 'Static Threshold Monitoring', 'ML Dynamic Baselining'],
            rows: [
              ['Baseline Definition', 'Fixed manual rule (for example, CPU > `80%`)', 'Continuously learned per site, hour, day, and peer group'],
              ['Seasonal / Peak Adaptation', 'Triggers false alarms during Monday morning logins', 'Expects recurring business-hour peaks automatically'],
              ['Subtle Degradation', 'Misses slow creep (for example, 10x jump from 1% to 10%)', 'Flags statistically unusual deviations early'],
              ['Alert Volume', 'High alert fatigue; separate alarm per interface or AP', 'Correlated single incident grouped around shared root cause'],
            ],
          },
          keyTakeaways: [
            'ML learns normal network behavior dynamically over time and across peer groups instead of relying on fixed static thresholds.',
            'Anomaly detection catches subtle degradations early while reducing false-positive alert fatigue.',
            'High-quality telemetry (NetFlow, streaming gRPC, wireless KPIs, Syslog) is essential for accurate ML baselining.',
          ],
        },
        {
          id: 'ccna-sdn-controller-architectures-s4-l2',
          heading: 'Predictive AI vs. Generative AI Workflows',
          summary: 'Contrast Predictive AI forecasting and root-cause analytics with Generative AI natural-language copilots and config drafting.',
          content: [
            'Cisco CCNA v1.1 highlights two distinct AI paradigms used inside platforms like Cisco Catalyst Center, ThousandEyes, and AI-enabled CLI assistants. Predictive AI analyzes historical and real-time numerical/event data using classification, regression, and clustering models to forecast failures, spot anomalies, and recommend proactive root-cause actions.',
            'Typical Predictive AI use cases include forecasting WAN link saturation 30 days ahead, predicting failing optical transceivers from degrading DOM power levels, detecting rogue DHCP delays during roaming, and pinpointing root causes across correlated telemetry events before users open tickets.',
            'Generative AI builds on Large Language Models (LLMs) trained to understand and synthesize human language, structured text, and code. Operators ask natural-language questions (for example, summarizing OSPF flaps from the past hour), draft IOS-XE configs or Python scripts, explain unfamiliar ACL behavior, and generate post-incident documentation.',
          ],
          comparisonTable: {
            headers: ['Dimension', 'Predictive AI', 'Generative AI'],
            rows: [
              ['Core Output', 'Scores, forecasts, anomaly flags, classifications', 'Natural-language answers, config snippets, code, summaries'],
              ['Primary Inputs', 'Time-series telemetry, counters, logs, RF metrics', 'Text prompts, docs, live RAG context, CLI/API schemas'],
              ['CCNA Ops Examples', 'Capacity forecasting, onboarding RCA, optical fault prediction', 'Natural-language assurance chat, YAML/JSON drafting, runbooks'],
              ['Primary Risk', 'Data bias or poor baseline after sudden site changes', 'Hallucinated syntax, outdated commands, plausible wrong IPs'],
            ],
          },
          callout: {
            type: 'architecture',
            title: 'Combining Predictive & Generative AI in Assurance',
            body: 'Leading AI Ops platforms combine both models: Predictive AI detects a rising Wi-Fi authentication failure trend and calculates root cause probabilistically, while Generative AI translates that technical finding into plain-language guidance and a draft remediation checklist for the engineer.',
          },
          keyTakeaways: [
            'Predictive AI forecasts trends, detects anomalies, and performs proactive root-cause analysis from telemetry data.',
            'Generative AI produces human-readable explanations, natural-language queries, draft configs, scripts, and incident summaries.',
            'Both paradigms complement each other: Predictive AI detects and classifies issues; Generative AI accelerates human comprehension and authoring.',
          ],
        },
        {
          id: 'ccna-sdn-controller-architectures-s4-l3',
          heading: 'Human-in-the-Loop Guardrails & Safe AI Operations',
          summary: 'Mitigate LLM hallucinations, data leakage, and unvalidated changes using grounding, staging tests, RBAC gates, and rollback.',
          content: [
            'Generative AI models predict probable tokens rather than executing a live IOS-XE parser. Consequently, an ungrounded LLM can hallucinate non-existent CLI keywords, invent deprecated commands, omit VRFs or subnet masks, or suggest overly permissive firewall rules that look syntactically convincing.',
            'Security and privacy create additional constraints. Pasting raw production running configurations, SNMP communities, pre-shared keys, or internal IP addressing plans into unapproved public AI services risks exposing sensitive topology metadata outside the organization’s trust boundary.',
            'Safe AI Ops adopts human-in-the-loop governance: ground prompts with verified vendor docs and live read-only telemetry (Retrieval-Augmented Generation, RAG), scrub credentials, test every generated snippet inside a lab or dry-run diff (`--check`), enforce RBAC approval before production push, and keep automated rollback plans ready.',
          ],
          sequence: [
            {
              label: '1. Sanitize Inputs & Ground Context',
              detail: 'Strip passwords, keys, and customer PII; ground queries strictly in approved internal RAG docs, YANG schemas, and live read-only device state.',
            },
            {
              label: '2. Generate & Peer-Review Output',
              detail: 'Treat AI-generated CLI, JSON, or Ansible YAML as an untrusted draft reviewed by a qualified engineer against design standards.',
            },
            {
              label: '3. Validate in Sandbox / Dry-Run',
              detail: 'Run syntax checks, schema validation (`jq`/YANG), lab simulation, or controller preview diffs before touching production devices.',
            },
            {
              label: '4. Approve, Stage & Monitor Rollback',
              detail: 'Push through RBAC-gated change pipelines (canary site first), monitor post-change telemetry, and trigger rollback if health scores drop.',
            },
          ],
          keyTakeaways: [
            'Never push unvalidated Generative AI configurations directly to production; LLMs can hallucinate plausible but invalid syntax.',
            'Redact secrets, credentials, and sensitive topology data before querying external AI tools.',
            'Use RAG grounding, syntax/lab validation, RBAC approvals, and canary rollouts with rollback plans for safe AI-assisted operations.',
          ],
        },
      ],
      keyTakeaways: [
        'ML replaces brittle static thresholds with adaptive, peer-grouped baselines that curb alert fatigue.',
        'Predictive AI forecasts capacity and identifies root causes from metrics; Generative AI powers natural-language workflows and config drafting.',
        'Human-in-the-loop review, secret scrubbing, RAG grounding, and dry-run/lab validation protect production from hallucinations.',
      ],
    },
    {
      id: 'ccna-sdn-controller-architectures-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Verify controller reachability, YANG daemons, LISP mappings, VXLAN peers, and SGT policies, and resolve five classic SDN, SD-Access, and AI Ops failure modes.',
      content: [
        'Controller-based fabrics introduce layered abstractions—underlay routing, LISP control tracking, VXLAN-GPO encapsulation, ISE SGT policy, and API daemons—so symptoms often surface at a different layer than the root cause. This final part pairs IOS-XE and API verification commands with a structured triage flow and five common failure scenarios tied to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-sdn-controller-architectures-s5-l1',
          heading: 'Verifying NETCONF/RESTCONF, LISP & Fabric Health',
          summary: 'Inspect daemon state, LISP endpoint registrations, VXLAN tunnel peers, SGT policy matrices, and REST API tokens.',
          content: [
            'When Cisco Catalyst Center reports a device as unreachable or partially managed, check southbound management daemons locally before blaming controller software. Running `show platform software yang-management process` verifies that `confd`, `nesd`, and `syncfd` processes show `Running` rather than `Not Running` or `Failed`.',
            'Inside an SD-Access fabric, verify each plane independently. Use `show lisp site` on the Control-Plane Node to confirm Edge Nodes successfully registered endpoint EIDs, `show nve peers` on Edge/Border switches to verify VXLAN tunnel destinations, and `show cts role-based permissions` to confirm SGACL matrices downloaded cleanly from Cisco ISE.',
            'For northbound controller troubleshooting, confirm token generation via `curl` against `/dna/system/api/v1/auth/token`, verify HTTP `200 OK` responses, and inspect Assurance event timelines for correlated underlay flaps or authentication failures.',
          ],
          comparisonTable: {
            headers: ['Layer / Component', 'Verification Command / Tool', 'Healthy Indicator'],
            rows: [
              ['YANG / API Daemons', '`show platform software yang-management process`', '`confd`, `nesd`, `syncfd`, `nginx` show `Running`'],
              ['LISP Control Plane', '`show lisp site` (on CP Node)', 'Fabric Edge EIDs registered with active RLOC and `yes` state'],
              ['VXLAN Data Plane', '`show nve peers`', 'Remote VTEP loopback IP listed as `UP` via UDP `4789`'],
              ['ISE SGT / SGACL Policy', '`show cts role-based permissions`', 'Expected source-to-destination SGT rows show `Permit`/`Deny`'],
              ['Northbound API', '`curl` `POST /dna/system/api/v1/auth/token`', 'HTTP `200 OK` returning JSON `Token` string'],
            ],
          },
          keyTakeaways: [
            'Verify `netconf-yang` and `restconf` daemon status with `show platform software yang-management process`.',
            'Check `show lisp site` for control-plane EID registrations and `show nve peers` for VXLAN tunnel state.',
            'Inspect `show cts role-based permissions` to validate downloaded ISE SGT-to-SGT enforcement matrices.',
          ],
        },
        {
          id: 'ccna-sdn-controller-architectures-s5-l2',
          heading: 'Separating Underlay, Control-Plane & Policy Failures',
          summary: 'Apply a bottom-up isolation workflow so tunnel MTU drops, missing LISP mappings, and SGACL blocks are diagnosed in order.',
          content: [
            'Because overlay reachability depends on underlay transport, troubleshooting SD-Access top-down wastes time. Always prove basic Layer 3 underlay IP reachability and jumbo MTU between Fabric Edge and Border loopback addresses first before inspecting LISP registrations or ISE tags.',
            'Once the underlay passes large-packet DF-bit pings (for example, `ping 10.255.0.2 size 1550 df-bit source Loopback0`), examine the LISP control plane to confirm both source and destination EIDs resolve to current RLOCs. Only after routing and encapsulation succeed should you blame SGT tagging or SGACL contracts.',
            'Finally, when AI Ops raises an anomaly alert or recommends a configuration snippet, validate the raw telemetry evidence and check change logs before applying fixes. Confirm whether a genuine network event occurred or whether a planned cutover shifted the ML baseline.',
          ],
          sequence: [
            {
              label: '1. Confirm Underlay Routing & MTU',
              detail: 'Verify IS-IS/OSPF neighbors and send DF-bit pings exceeding 1,550 bytes between loopback RLOCs to rule out MTU blackholes.',
            },
            {
              label: '2. Validate Management / API Daemons',
              detail: 'If automation fails, check `show platform software yang-management process`, ACLs permitting TCP `830`/`443`, and valid credentials/tokens.',
            },
            {
              label: '3. Check LISP EID-to-RLOC & VXLAN Peers',
              detail: 'Confirm `show lisp site` shows the destination IP mapped to the right Edge RLOC and `show nve peers` displays the tunnel peer `UP`.',
            },
            {
              label: '4. Audit ISE Classification & SGACL Matrix',
              detail: 'Verify the endpoint authenticated with the intended VN and SGT, then confirm `show cts role-based permissions` permits the flow.',
            },
          ],
          keyTakeaways: [
            'Always troubleshoot bottom-up: underlay routing and MTU, then LISP control plane, then VXLAN data plane, then ISE SGACL policy.',
            'A DF-bit ping larger than 1,550 bytes between loopbacks quickly detects VXLAN underlay MTU mismatches.',
            'Cross-check AI-generated recommendations against live telemetry and device state before making remediation changes.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Underlay MTU Too Low Drops VXLAN-GPO Fabric Traffic',
          triggerCondition: 'Physical links between Fabric Edge and Core switches remain at the default `1500`-byte IP MTU while endpoints transmit full-size 1,500-byte frames.',
          behavior: 'Small pings (`64`–`100` bytes) succeed, but large TCP transfers, TLS handshakes, or file copies fail silently because the 50-byte+ VXLAN-GPO encapsulation (see Part 3) exceeds the underlay MTU and packets with `DF=1` drop.',
          remediation: 'Configure `system mtu 9100` (or routed interface `ip mtu 9100` / `mtu 9100`) consistently across every link inside the SD-Access underlay and test with DF-bit pings above `1568` bytes.',
          relatedProtocol: 'VXLAN-GPO / Underlay (Part 3)',
        },
        {
          title: 'Unreachable LISP Control-Plane Node Blocks New Endpoint Lookups',
          triggerCondition: 'Underlay routing drops or ACLs block UDP port `4342` toward the redundant LISP Control-Plane Nodes.',
          behavior: 'Previously established conversations continue using cached RLOC mappings in Edge switch memory, while newly connected endpoints or first-time flows fail because LISP Map-Register and Map-Request messages time out (see Part 3).',
          remediation: 'Restore underlay connectivity, permit UDP `4342` in transit ACLs/firewalls, deploy redundant Control-Plane Nodes, and verify active registrations with `show lisp site`.',
          relatedProtocol: 'LISP Control Plane (Part 3)',
        },
        {
          title: 'Missing or Stale SGT Classification Blocks SGACL Enforcement',
          triggerCondition: 'Cisco ISE pxGrid/SXP synchronization breaks or an access port fails 802.1X/MAB authentication without a fallback mapping.',
          behavior: 'Packets arrive at the egress Edge Node missing the expected 16-bit Group Policy ID (SGT) inside Bytes 2–3 of VXLAN-GPO (see Part 3), or match an outdated deny-all SGACL contract, dropping legitimate application traffic while pings between loopbacks work.',
          remediation: 'Verify RADIUS/pxGrid/SXP connectivity between ISE, Catalyst Center, and Edge switches; inspect `show cts role-based permissions` and endpoint session tables to confirm SGT assignment.',
          relatedProtocol: 'Cisco ISE / SGT (Part 3)',
        },
        {
          title: 'NETCONF/RESTCONF Daemons Stopped or Ports 830/443 Blocked',
          triggerCondition: 'A router lacks `netconf-yang` or `restconf` configuration, `ip http secure-server` is disabled, or a management ACL blocks TCP `830` or `443`.',
          behavior: 'Southbound controller discovery, provisioning, and compliance checks fail even though SSH CLI (`TCP 22`) and ICMP remain reachable (see Part 2).',
          remediation: 'Enable `netconf-yang`, `ip http secure-server`, and `restconf` with privilege-15 authentication; permit controller IPs on TCP `830`/`443`; confirm `Running` state via `show platform software yang-management process`.',
          relatedProtocol: 'NETCONF / RESTCONF (Part 2)',
        },
        {
          title: 'Ungrounded Generative AI Config Suggestions Cause Drift or Outage',
          triggerCondition: 'An operator copies an unverified LLM-generated IOS-XE configuration snippet or script straight onto production switches without lab validation or peer review.',
          behavior: 'Because Generative AI predicts plausible text rather than running a parser (see Part 4), hallucinated CLI syntax, wrong VRF/VLAN IDs, or overly broad ACLs introduce configuration drift (see Part 1) or sever remote management access.',
          remediation: 'Enforce human-in-the-loop review, scrub credentials from prompts, ground prompts in vendor docs/live telemetry, test in a staging lab or dry-run diff, and require RBAC approval before deployment.',
          relatedProtocol: 'Generative AI / Automation (Parts 1 & 4)',
        },
      ],
      keyTakeaways: [
        'Use `show platform software yang-management process`, `show lisp site`, `show nve peers`, and `show cts role-based permissions` to isolate each fabric layer.',
        'Differentiate MTU drops from LISP control-plane outages by testing DF-bit pings larger than 1,550 bytes across loopbacks.',
        'Protect production networks from drift and AI hallucinations with bottom-up diagnostics, RBAC approvals, and staging validation.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-sdn-enable-netconf-restconf',
      title: 'Enable NETCONF-YANG & RESTCONF Southbound APIs',
      mode: 'Global Config',
      syntax: 'netconf-yang | ip http secure-server | restconf',
      purpose:
        'Activate model-driven NETCONF (SSH TCP 830) and RESTCONF (HTTPS TCP 443) interfaces on a Cisco IOS-XE switch or router so controllers can manage it programmatically.',
      exampleConfig: `ip http secure-server
ip http authentication local
netconf-yang
restconf
username netops privilege 15 secret 9 <hashed-secret>`,
      sampleOutput: `Switch# show running-config | include netconf-yang|restconf|secure-server
ip http secure-server
netconf-yang
restconf`,
      annotations: [
        {
          token: 'ip http secure-server',
          explanation: 'Starts the embedded HTTPS listener on TCP port 443 required for encrypted RESTCONF transport.',
        },
        {
          token: 'netconf-yang',
          explanation: 'Spawns the NETCONF-over-SSH subsystem on TCP port 830 backed by platform YANG models.',
        },
        {
          token: 'restconf',
          explanation: 'Exposes YANG datastores via stateless HTTP CRUD requests encoded in JSON or XML.',
        },
      ],
    },
    {
      id: 'cmd-sdn-show-yang-process',
      title: 'Verify YANG Management Daemon Health',
      mode: 'Privileged EXEC',
      syntax: 'show platform software yang-management process',
      purpose:
        'Confirm that IOS-XE southbound programmability daemons (confd, nesd, syncfd, and nginx) are actively running when controller discovery or API calls fail.',
      exampleConfig: `Switch# show platform software yang-management process`,
      sampleOutput: `confd            : Running
nesd             : Running
syncfd           : Running
ncsshd           : Running
dmiauthd         : Running
nginx            : Running
ndbmand          : Running
pubd             : Running`,
      annotations: [
        {
          token: 'confd',
          explanation: 'Core configuration datastore engine translating NETCONF/RESTCONF edits into IOS-XE state.',
        },
        {
          token: 'ncsshd',
          explanation: 'NETCONF SSH server daemon handling encrypted controller sessions on TCP port 830.',
        },
        {
          token: 'nginx',
          explanation: 'HTTPS web proxy terminating RESTCONF requests on TCP port 443 before forwarding to RESTCONF handlers.',
        },
      ],
    },
    {
      id: 'cmd-sdn-show-lisp-site',
      title: 'Inspect LISP Registered Fabric Endpoints',
      mode: 'Privileged EXEC',
      syntax: 'show lisp site [instance-id <id>]',
      purpose:
        'Verify on an SD-Access Control-Plane Node which Endpoint IDs (EIDs) have registered via LISP Map-Register and confirm active RLOC reachability.',
      exampleConfig: `CP-Node# show lisp site`,
      sampleOutput: `LISP Site Registration Information
* = Some locators are down or unreachable
# = Some registrations are sourced by reliable transport

Site Name      Last      Up     Who Last             Inst     EID Prefix
               Register         Registered           ID
SDA_Site_1     00:00:18  yes#   10.255.0.11:4342     4097     10.10.20.42/32
SDA_Site_1     00:00:09  yes#   10.255.0.12:4342     4097     10.10.20.55/32`,
      annotations: [
        {
          token: 'Up yes#',
          explanation: 'Indicates active EID registration delivered over reliable TCP/UDP control-plane transport.',
        },
        {
          token: 'Who Last Registered',
          explanation: 'Shows the loopback RLOC IP address of the Fabric Edge Node currently hosting that endpoint.',
        },
        {
          token: 'Inst ID 4097',
          explanation: 'Maps directly to the LISP Instance ID / Virtual Network VNI associated with the endpoint subnet.',
        },
      ],
    },
    {
      id: 'cmd-sdn-show-cts-permissions',
      title: 'Verify SD-Access SGT / SGACL Enforcement Matrix',
      mode: 'Privileged EXEC',
      syntax: 'show cts role-based permissions',
      purpose:
        'Inspect Cisco TrustSec Security Group Tag (SGT) permissions downloaded from Cisco ISE and enforced across VXLAN-GPO traffic on a Fabric Edge switch.',
      exampleConfig: `Edge-1# show cts role-based permissions`,
      sampleOutput: `IPv4 Role-based permissions from group 10:Employees to group 20:Servers:
        Permit_Web_HTTPS-20
IPv4 Role-based permissions from group 30:IoT to group 20:Servers:
        Deny_IP-00
RBACL Monitor All for Dynamic Policies : FALSE`,
      annotations: [
        {
          token: 'group 10:Employees',
          explanation: 'Source 16-bit SGT carried inside the VXLAN-GPO Group Policy ID field (Bytes 2–3).',
        },
        {
          token: 'group 20:Servers',
          explanation: 'Destination SGT resolved locally or from ISE bindings at the enforcement switch.',
        },
        {
          token: 'Permit_Web_HTTPS-20',
          explanation: 'SGACL policy contract installed in TCAM to allow or deny traffic regardless of endpoint IP changes.',
        },
      ],
    },
    {
      id: 'cmd-sdn-catc-rest-curl',
      title: 'Query Catalyst Center Northbound REST API (curl)',
      mode: 'Privileged EXEC',
      syntax: 'curl -X POST https://<host>/dna/system/api/v1/auth/token && curl -X GET -H "X-Auth-Token: <token>" https://<host>/dna/intent/api/v1/network-device',
      purpose:
        'Demonstrate the two-step Catalyst Center northbound REST workflow run from an external client workstation: acquire an auth token via Basic auth, then fetch device inventory as JSON.',
      exampleConfig: `# Step 1: Request token (run on automation workstation)
curl -k -X POST https://catc.example.com/dna/system/api/v1/auth/token \\
  -u "netops:LabPass" -H "Content-Type: application/json"

# Step 2: Query managed devices using X-Auth-Token
curl -k -X GET https://catc.example.com/dna/intent/api/v1/network-device \\
  -H "Accept: application/json" \\
  -H "X-Auth-Token: <returned-token>"`,
      sampleOutput: `{
  "response": [
    {
      "hostname": "Edge-1.campus.local",
      "managementIpAddress": "10.255.0.11",
      "platformId": "C9300-48P",
      "reachabilityStatus": "Reachable"
    }
  ],
  "version": "1.0"
}`,
      annotations: [
        {
          token: '/dna/system/api/v1/auth/token',
          explanation: 'Authentication endpoint accepting HTTP Basic credentials and returning a short-lived JSON token.',
        },
        {
          token: 'X-Auth-Token',
          explanation: 'Custom HTTP header carrying the issued session token on subsequent Catalyst Center Intent API calls.',
        },
        {
          token: '/dna/intent/api/v1/network-device',
          explanation: 'Northbound Intent API resource returning managed switch/router inventory in structured JSON.',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-network-architectures',
      targetTitle: 'Network Device Roles & Architectures',
      relationship: 'depends-on',
      explanation:
        'SDN controllers and SD-Access fabrics build directly on core switch, router, WLC, and firewall roles defined in campus architecture design.',
      examScenario:
        'A campus upgrades a traditional three-tier topology to SD-Access by assigning existing Catalyst access switches as Fabric Edge Nodes and core switches as Control-Plane/Border Nodes.',
    },
    {
      targetTopicId: 'ccna-rest-apis-json-automation',
      targetTitle: 'REST APIs, JSON Data Encoding & Ansible/Terraform (v1.1)',
      relationship: 'interacts-with',
      explanation:
        'Catalyst Center exposes northbound intent over REST APIs encoded in JSON, and Ansible/Terraform workflows consume those exact HTTP verbs, auth headers, and status codes.',
      examScenario:
        'An engineer queries `/dna/intent/api/v1/network-device` using `GET` and parses the JSON `response` array to feed an automated inventory audit.',
    },
    {
      targetTopicId: 'ccna-security-threats-aaa-vpn',
      targetTitle: 'Security Threats, AAA & VPNs',
      relationship: 'secures',
      explanation:
        'Cisco ISE integrates AAA/802.1X authentication into SD-Access to assign dynamic Virtual Networks and 16-bit SGT tags, while RBAC protects controller APIs.',
      examScenario:
        'When a contractor plugs into any Fabric Edge port, ISE authenticates them via 802.1X, assigns SGT `40`, and prevents access to internal finance servers regardless of subnet.',
    },
    {
      targetTopicId: 'ccna-snmp-syslog-qos-mgmt',
      targetTitle: 'SNMP, Syslog, QoS & Network Management',
      relationship: 'monitors',
      explanation:
        'Controller Assurance and ML baselining complement traditional SNMP, Syslog, NetFlow, and NTP by correlating telemetry streams into dynamic anomaly alerts.',
      examScenario:
        'Instead of tuning static SNMP CPU traps across 300 switches, Assurance correlates NetFlow, Syslog, and wireless KPIs to flag an emerging onboarding anomaly.',
    },
  ],
  labGuide: {
    title: 'Inspecting IOS-XE Programmability, LISP State & Catalyst Center APIs',
    estimatedMinutes: 30,
    difficulty: 'Intermediate',
    topologyPresetId: 'ccna-sdn-fabric-lab',
    objectives: [
      'Enable NETCONF-YANG and RESTCONF southbound interfaces on an IOS-XE switch and verify daemon health.',
      'Query a Catalyst Center sandbox northbound REST API to obtain a token and inspect device inventory JSON.',
      'Validate SD-Access underlay MTU, LISP EID-to-RLOC registration, and SGT policy enforcement.',
    ],
    devices: [
      {
        name: 'CatC-Ctrl',
        role: 'Cisco Catalyst Center Controller (or Sandbox)',
        platform: 'Catalyst Center Appliance',
        interfaces: ['Mgmt (10.255.100.10/24)'],
      },
      {
        name: 'CP-Border-1',
        role: 'SD-Access Control-Plane & Border Node',
        platform: 'Catalyst 9500 (IOS-XE 17)',
        interfaces: ['Lo0 (10.255.0.1/32)', 'Te1/0/1 (10.0.12.1/30)'],
      },
      {
        name: 'Edge-1',
        role: 'SD-Access Fabric Edge Switch',
        platform: 'Catalyst 9300 (IOS-XE 17)',
        interfaces: ['Lo0 (10.255.0.11/32)', 'Te1/1/1 (10.0.12.2/30)', 'Gi1/0/1 (User Access)'],
      },
      {
        name: 'Admin-PC',
        role: 'Automation Workstation',
        platform: 'Linux / Python / curl',
        interfaces: ['eth0 (10.255.100.50/24)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Southbound Model-Driven APIs',
        instruction:
          'Configure `ip http secure-server`, `netconf-yang`, and `restconf` on Edge-1 and verify all YANG management daemons start cleanly.',
        cliHint: 'conf t -> ip http secure-server -> netconf-yang -> restconf',
        verificationCommand: 'show platform software yang-management process',
        expectedResult:
          'Core processes including `confd`, `nesd`, `syncfd`, `ncsshd`, and `nginx` report `Running`.',
      },
      {
        stepNumber: 2,
        title: 'Test Northbound Catalyst Center Authentication',
        instruction:
          'From Admin-PC, send an HTTPS `POST` request with HTTP Basic credentials to `/dna/system/api/v1/auth/token`, then pass the returned token in `X-Auth-Token` to `GET /dna/intent/api/v1/network-device`.',
        cliHint: 'curl -k -X POST https://10.255.100.10/dna/system/api/v1/auth/token -u netops:LabPass',
        verificationCommand: 'curl -k -i -X GET https://10.255.100.10/dna/intent/api/v1/network-device -H "X-Auth-Token: <token>"',
        expectedResult:
          'HTTP `200 OK` response containing a JSON `response` array listing Edge-1 and CP-Border-1 with `reachabilityStatus: "Reachable"`.',
      },
      {
        stepNumber: 3,
        title: 'Validate Underlay MTU for VXLAN-GPO Overhead',
        instruction:
          'Send a large DF-bit ICMP echo request between Edge-1 and CP-Border-1 loopback RLOCs to confirm jumbo MTU supports 50+ bytes of VXLAN-GPO encapsulation.',
        cliHint: 'ping 10.255.0.1 size 1568 df-bit source Loopback0',
        verificationCommand: 'show interfaces TenGigabitEthernet1/1/1 | include MTU',
        expectedResult:
          'Interface MTU reports `9100` bytes (or higher) and the 1,568-byte DF-bit ping returns `100` percent success.',
      },
      {
        stepNumber: 4,
        title: 'Verify LISP Registration & SGT Policy Table',
        instruction:
          'Inspect registered endpoint prefixes on CP-Border-1 and check active SGACL contracts downloaded from Cisco ISE on Edge-1.',
        cliHint: 'CP-Border-1# show lisp site | Edge-1# show cts role-based permissions',
        verificationCommand: 'show lisp site',
        expectedResult:
          'Client `/32` EIDs appear with `Up yes#` pointing to `10.255.0.11:4342`, and expected SGT-to-SGT entries show `Permit`/`Deny` policies.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          'Edge-1 shows Reachable to ping and SSH from Catalyst Center, yet provisioning jobs fail with connection refused on port 830 and 443.',
        rootCause:
          'Southbound APIs (`netconf-yang`, `ip http secure-server`, `restconf`) are disabled or blocked by a management ACL permitting only TCP 22.',
        fix: 'Enable `netconf-yang`, `ip http secure-server`, and `restconf`, verify `Running` state via `show platform software yang-management process`, and permit TCP 830/443 from the controller.',
      },
      {
        symptom:
          'Endpoints in the same Virtual Network can ping gateways normally, yet large HTTPS downloads hang across remote Fabric Edge switches.',
        rootCause:
          'An intermediate underlay link is configured at `1500`-byte MTU, dropping full-size frames once VXLAN-GPO adds 50+ bytes of encapsulation.',
        fix: 'Align underlay MTU to `9100` bytes across all core and edge routed interfaces and confirm with `ping <rloc> size 1568 df-bit`.',
      },
      {
        symptom:
          'A newly connected endpoint receives an IP address yet cannot reach any server SGT across the fabric while older endpoints continue working.',
        rootCause:
          'Either the endpoint failed ISE classification (receiving no valid SGT) or LISP UDP `4342` Map-Register/Map-Request traffic toward the Control-Plane Node is blocked.',
        fix: 'Verify 802.1X/MAB session status and SGT assignment on Edge-1, inspect `show cts role-based permissions`, and confirm `show lisp site` shows the new `/32` EID registered.',
      },
    ],
  },
};
