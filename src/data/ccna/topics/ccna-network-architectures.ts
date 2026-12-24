import type { Topic } from '@/types/curriculum';

export const ccnaNetworkArchitecturesTopic: Topic = {
  id: 'ccna-network-architectures',
  certId: 'ccna-200-301',
  domainId: 'ccna-d1',
  blueprintCode: '1.1',
  title: 'Network Devices, Topologies, Models & TCP/UDP',
  subtitle:
    'Enterprise Hardware Roles, Campus & Spine-Leaf Designs, OSI/TCP-IP Encapsulation, Ethernet II, ARP, TCP/UDP & Virtualization',
  summary:
    'Master core CCNA 200-301 v1.1 network fundamentals: router, switch, NGFW/IPS, wireless, server, and PoE device roles; two-tier, three-tier, Spine-Leaf, WAN, SOHO, and cloud topologies; OSI vs. TCP/IP encapsulation with Ethernet II and ARP wire formats; TCP/UDP transport behavior; and hypervisors, containers, and VRFs.',
  difficulty: 'Foundational',
  estimatedMinutes: 65,
  protocolTags: ['Fundamentals', 'Routing', 'Switching', 'Wireless', 'Security', 'VRF'],
  rfcReferences: ['RFC 826', 'RFC 768', 'RFC 791', 'RFC 1122', 'RFC 9293'],
  officialDocs: [
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Covers Domain 1.1 device roles, 1.2 topology architectures, 1.5 TCP/UDP comparison, and 1.12 virtualization.',
    },
    {
      title: 'Enterprise Campus Architecture: Design Overview',
      source: 'Cisco Design Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/solutions/Enterprise/Campus/campover.html',
      note: 'Reference design for two-tier collapsed core and three-tier access, distribution, and core layers.',
    },
    {
      title: 'RFC 9293 — Transmission Control Protocol (TCP)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc9293',
      note: 'Current specification (obsoleting RFC 793) for the 20-byte TCP header, flags, three-way handshake, and flow control.',
    },
    {
      title: 'RFC 768 — User Datagram Protocol (UDP)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc768',
      note: 'Defines the fixed 8-byte connectionless UDP header used by DNS, DHCP, TFTP, SNMP, and real-time media.',
    },
    {
      title: 'RFC 826 — An Ethernet Address Resolution Protocol (ARP)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc826',
      note: 'Defines the 28-byte IPv4-to-MAC resolution message carried inside Ethernet II EtherType 0x0806.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Enterprise Router (Catalyst 8200 / ISR 4000)',
      roleInDomain: 'Terminates WAN circuits, separates Layer 3 broadcast domains, and forwards packets using the IP routing table.',
      protocolExchange: 'Processes ARP locally per subnet, routes IPv4/IPv6 via OSPF or static routes, and tracks NAT/TCP states when enabled.',
      failureImpact: 'A router interface failure isolates every downstream subnet unless a redundant gateway or dynamic routing path exists.',
    },
    {
      equipmentType: 'Campus Access & Core Switches (Catalyst 9200 / 9300 / 9500)',
      roleInDomain: 'Access switches deliver high-density copper/PoE ports; distribution/core L3 switches aggregate VLAN SVIs and high-speed uplinks.',
      protocolExchange: 'Switches Ethernet II frames by MAC address at Layer 2 and routes inter-VLAN IP packets in ASIC hardware at Layer 3.',
      failureImpact: 'Loss of a collapsed core/distribution switch disrupts both inter-VLAN routing and access-to-WAN transit unless stacked or redundant.',
    },
    {
      equipmentType: 'Next-Generation Firewall & IPS (Cisco Secure Firewall)',
      roleInDomain: 'Inspects traffic across Layer 3 through Layer 7 between trust zones (inside, DMZ, outside) and blocks exploits.',
      protocolExchange: 'Tracks TCP three-way handshakes, UDP pseudo-flows, application signatures, and TLS metadata along the perimeter.',
      failureImpact: 'Asymmetric routing around a stateful firewall causes mid-flow TCP drops when the firewall never sees the initial SYN/SYN-ACK.',
    },
    {
      equipmentType: 'Wireless Controller & APs (Catalyst 9800 WLC / Catalyst 9100 APs)',
      roleInDomain: 'APs terminate 802.11 client radios while the WLC centralizes RF policy, roaming, SSID security, and controller tunnels.',
      protocolExchange: 'Lightweight APs build encrypted CAPWAP control and optional data tunnels over UDP ports 5246 and 5247 to the WLC.',
      failureImpact: 'Blocking UDP 5246/5247 prevents AP discovery and joining; local-switching (FlexConnect) APs keep local SSIDs up briefly if WLC fails.',
    },
  ],
  prerequisites: [],
  relatedTopicIds: [
    'ccna-cabling-interfaces-switching',
    'ccna-ipv4-subnetting-vlsm',
    'ccna-vlans-trunking',
    'ccna-routing-table-static',
    'ccna-sdn-controller-architectures',
  ],
  sections: [
    {
      id: 'ccna-network-architectures-s1',
      heading: 'Network Device Roles & Functions',
      summary:
        'Differentiate routers, Layer 2 and Layer 3 switches, NGFW/IPS appliances, wireless controllers, endpoints, servers, and PoE roles inside an enterprise campus.',
      content: [
        'Every campus network combines specialized hardware devices, each operating primarily at specific layers of the network stack to move frames, route packets, enforce security, and connect users. This part maps each CCNA blueprint device role to its forwarding plane function and highlights how those devices interact across a typical enterprise site.',
      ],
      equipmentDiagram: {
        id: 'ccna-arch-campus-diagram',
        title: 'Enterprise Campus Device Roles & Protocol Boundaries',
        caption: 'Routers and NGFWs guard the WAN perimeter, L3 distribution switches aggregate VLANs, access switches deliver PoE, and WLC manages lightweight APs.',
        nodes: [
          { id: 'wan', label: 'WAN / Edge Router', role: 'L3 Routing & WAN Termination', x: 90, y: 65, tone: 'amber' },
          { id: 'ngfw', label: 'NGFW / IPS', role: 'Stateful L3-L7 Inspection', x: 90, y: 195, tone: 'rose' },
          { id: 'core', label: 'L3 Core / Dist', role: 'SVIs, Routing & Aggregation', x: 265, y: 130, tone: 'blue' },
          { id: 'access', label: 'L2 Access Switch', role: 'PoE & Endpoint Connectivity', x: 440, y: 65, tone: 'emerald' },
          { id: 'wlc', label: 'Catalyst 9800 WLC', role: 'Central AP & RF Control', x: 440, y: 195, tone: 'violet' },
          { id: 'ep', label: 'AP & Endpoints', role: 'Wi-Fi, PC, IP Phone, Server', x: 595, y: 130, tone: 'cyan' },
        ],
        links: [
          { fromId: 'wan', toId: 'ngfw', label: 'Untrusted Perimeter Link', protocol: 'IPv4/IPv6', bidirectional: true },
          { fromId: 'ngfw', toId: 'core', label: 'Inspected Inside Transit', protocol: 'TCP/UDP', bidirectional: true },
          { fromId: 'core', toId: 'access', label: '802.1Q Trunk Uplinks', protocol: 'Ethernet II', bidirectional: true },
          { fromId: 'core', toId: 'wlc', label: 'Management & Data VLANs', protocol: 'CAPWAP', bidirectional: true },
          { fromId: 'access', toId: 'ep', label: 'Access Ports & PoE Power', protocol: '802.3af/at', bidirectional: true },
          { fromId: 'wlc', toId: 'ep', label: 'UDP 5246/5247 Control', protocol: 'CAPWAP', bidirectional: true },
        ],
      },
      lessons: [
        {
          id: 'ccna-network-architectures-s1-l1',
          heading: 'Routers, Layer 2 Switches & Layer 3 Switches',
          summary: 'Contrast broadcast-domain separation in routers with MAC-based frame switching and hardware inter-VLAN routing in switches.',
          content: [
            'A router operates at Layer 3 (Network) to interconnect separate IP subnets and terminate Layer 2 broadcast domains. It examines the destination IP address of each incoming packet, matches the longest prefix in its Routing Information Base (RIB) or CEF table, rewrites the Layer 2 header for the next hop, and decrements the IP TTL. Routers also terminate diverse WAN interfaces and provide NAT, VPNs, and granular edge filtering.',
            'A Layer 2 switch operates within a broadcast domain (or multiple isolated VLANs) using application-specific integrated circuits (ASICs) to forward Ethernet frames based on destination MAC addresses. Because forwarding occurs in hardware, switches offer high port density and low latency. They learn source MAC addresses dynamically and flood unknown unicast, multicast, and broadcast frames inside the ingress VLAN.',
            'A Layer 3 (multilayer) switch combines high-speed Layer 2 switching with ASIC-accelerated Layer 3 routing via Switched Virtual Interfaces (SVIs) or routed physical ports (`no switchport`). Enterprises deploy L3 switches at the distribution and core layers to route inter-VLAN campus traffic at wire speed, reserving dedicated routers for WAN edge features, deep buffers, and complex crypto.',
          ],
          comparisonTable: {
            headers: ['Attribute', 'Layer 2 Switch', 'Layer 3 (Multilayer) Switch', 'Router'],
            rows: [
              ['Primary Lookup Key', 'Destination MAC address', 'Dst MAC (L2) and Dst IP (L3 in ASIC)', 'Destination IP address'],
              ['Broadcast Domains', '1 default; split via VLANs', 'Separates VLANs via SVIs / routed ports', 'Every routed interface is separate'],
              ['Port Density & Buffering', 'High density, shallow buffers', 'High density, 10G/40G/100G uplinks', 'Lower density, deep WAN buffers'],
              ['Typical Role', 'Campus access layer', 'Distribution, core, collapsed core', 'Branch, WAN edge, Internet gateway'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Place Routers Where WAN Features Are Needed',
            body: 'Use L3 switches for high-throughput campus inter-VLAN routing inside a building, and use routers at the WAN edge where queueing, IPsec VPNs, cellular/WAN framing, and ISP BGP peering require specialized hardware.',
          },
          keyTakeaways: [
            'Routers break up Layer 2 broadcast domains and forward packets across subnets using IP routing tables.',
            'Layer 2 switches forward Ethernet frames by destination MAC in hardware; VLANs segment broadcasts logically.',
            'Layer 3 switches deliver hardware-accelerated inter-VLAN routing via SVIs and routed (`no switchport`) interfaces.',
          ],
        },
        {
          id: 'ccna-network-architectures-s1-l2',
          heading: 'Security Appliances: NGFW & IPS',
          summary: 'Understand stateful packet inspection, Layer 7 application visibility, and inline intrusion prevention roles.',
          content: [
            'Unlike a stateless router access control list (ACL) that evaluates each packet in isolation, a Next-Generation Firewall (`NGFW`) maintains a stateful connection table tracking source/destination IPs, ports, TCP sequence states, and Layer 7 application identities. When an internal host initiates an outbound session, the `NGFW` dynamically permits matching return packets without requiring wide-open inbound rules.',
            'An Intrusion Prevention System (IPS) sits inline in the traffic path to inspect packet payloads against known exploit signatures, protocol anomaly rules, and threat intelligence feeds. When a malicious payload is detected, an IPS actively drops the packets, resets the TCP connection, or alerts a central SIEM—whereas a passive Intrusion Detection System (IDS) only copies traffic via a switch `SPAN` port and alerts without blocking.',
            'Modern platforms such as Cisco Secure Firewall merge `NGFW` policy, integrated IPS, URL filtering, malware inspection, and TLS decryption into a single appliance placed between security zones like Inside, DMZ, and Outside. Because stateful inspection depends on observing both directions of a session, perimeter topologies must guarantee symmetric routing through the active firewall.',
          ],
          comparisonTable: {
            headers: ['Feature', 'Stateless Router ACL', 'NGFW', 'IPS vs. IDS'],
            rows: [
              ['Inspection Depth', 'L3/L4 headers only', 'L3–L7 app, user, and URL identity', 'Deep payload & signature analysis'],
              ['Connection State', 'None (packet-by-packet)', 'Full stateful flow table', 'Tracks reassembled streams'],
              ['Action on Threat', 'Permit / Deny packet', 'Allow, block, rate-limit, decrypt', 'IPS drops inline; IDS only alerts'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'IDS Cannot Drop Malicious Traffic',
            body: 'On the CCNA exam, remember that an IDS receives a mirrored copy of traffic (`SPAN` / tap) and is passive (detect and alert only), while an IPS sits inline and can drop packets or reset malicious flows.',
          },
          keyTakeaways: [
            'An `NGFW` combines stateful L3/L4 tracking with Layer 7 application, user, and threat visibility.',
            'Inline IPS actively blocks malicious payloads; passive IDS monitors mirrored copies and only generates alerts.',
            'Stateful firewalls drop return packets if routing asymmetry prevents the appliance from seeing the opening handshake.',
          ],
        },
        {
          id: 'ccna-network-architectures-s1-l3',
          heading: 'Wireless Access Points, WLC & Catalyst Center',
          summary: 'Distinguish autonomous vs. lightweight APs, Wireless LAN Controllers, and SDN campus controllers like Catalyst Center.',
          content: [
            'Wireless Access Points (APs) bridge IEEE 802.11 radio frames onto wired Ethernet uplinks. In small deployments, autonomous or embedded-controller APs store SSID, VLAN, and security settings locally on each unit. In medium-to-large enterprises, lightweight APs (LAPs) offload management, radio frequency (RF) tuning, authentication policy, and roaming coordination to a Wireless LAN Controller (`WLC`) such as the Cisco Catalyst 9800.',
            'Lightweight APs communicate with the `WLC` over the Control and Provisioning of Wireless Access Points (`CAPWAP`) protocol using UDP port `5246` for control messages and UDP port `5247` for tunneled wireless client data. In central switching mode, client frames traverse the `CAPWAP` tunnel back to the `WLC` before entering wired VLANs; in local switching (FlexConnect) mode, frames drop directly into the access switch VLAN.',
            'Cisco Catalyst Center (formerly Cisco DNA Center) sits above routers, switches, and `WLC`s as a software-defined networking (SDN) controller and assurance platform. Instead of configuring CLI boxes one by one, operators define business intent through templates, automated Software-Defined Access (`SD-Access`) fabric policies, software image management, and telemetry health dashboards.',
          ],
          sequence: [
            {
              label: 'AP Boots & Acquires IP',
              detail: 'The lightweight AP powers up via PoE, requests an IPv4 address via DHCP, and discovers candidate `WLC`s via DHCP Option `43`, DNS (`CISCO-CAPWAP-CONTROLLER`), or local broadcast.',
            },
            {
              label: 'CAPWAP Control Tunnel Setup',
              detail: 'The AP establishes a DTLS-encrypted `CAPWAP` control tunnel to the `WLC` on UDP port `5246` to download firmware and RF/SSID configuration.',
            },
            {
              label: 'Client Data Forwarding',
              detail: 'Wireless client frames are either tunneled back to the `WLC` on UDP port `5247` (central switching) or switched directly onto local branch VLANs (FlexConnect).',
            },
          ],
          keyTakeaways: [
            'Lightweight APs rely on a `WLC` via `CAPWAP` (UDP `5246` control, UDP `5247` data) for centralized RF and roaming control.',
            'Catalyst Center automates campus provisioning, `SD-Access` fabric policy, and assurance telemetry across wired and wireless gear.',
            'A `WLC` handles real-time 802.11 control, whereas Catalyst Center provides broader multi-device SDN orchestration.',
          ],
        },
        {
          id: 'ccna-network-architectures-s1-l4',
          heading: 'Endpoints, Servers & PoE Delivery Roles',
          summary: 'Recognize endpoint traffic patterns, server infrastructure roles, and how PoE eliminates separate power cabling.',
          content: [
            'Endpoints are the end-user devices where network conversations originate and terminate—laptops, desktops, IP phones, printers, IoT sensors, security cameras, and wireless clients. They run client operating systems, depend on access switches or APs for Layer 2 connectivity, and consume DHCP, DNS, and gateway services rather than forwarding transit packets for other hosts.',
            'Servers provide shared resources and centralized services such as DHCP, DNS, authentication (`AAA`), file shares, web applications, databases, and hypervisor hosts. Unlike user endpoints connected to 1 Gbps access ports, physical servers connect via redundant high-speed NICs (10G/25G/40G) into dedicated server-farm or data center Leaf switches using dual uplinks for availability.',
            'Power over Ethernet (`PoE`) allows an access switch—called Power Sourcing Equipment (`PSE`)—to deliver direct-current electrical power alongside Ethernet data over standard twisted-pair copper cabling to a Powered Device (`PD`) such as an IP phone, AP, or camera. Removing wall adapters simplifies ceiling AP placement and allows central switch UPS units to keep critical phones and APs online during power outages.',
          ],
          keyTakeaways: [
            'Endpoints originate/terminate user traffic; servers host shared services on redundant higher-bandwidth switch ports.',
            'PoE turns an access switch (`PSE`) into a centralized DC power source for APs, IP phones, and IoT devices (`PD`).',
            'Detailed PoE wattage classes (`802.3af`/`at`/`bt`) and power budgeting are covered in the Physical Media module.',
          ],
        },
      ],
      keyTakeaways: [
        'Routers separate L3 broadcast domains and run WAN services; L2 switches forward frames by MAC; L3 switches route VLANs in ASIC hardware.',
        'An `NGFW` tracks stateful L3–L7 sessions and an inline IPS actively drops exploit payloads; a passive IDS only alerts.',
        'Lightweight APs join a `WLC` over `CAPWAP` (UDP `5246`/`5247`), while Catalyst Center orchestrates wired and wireless intent.',
        'Endpoints consume access connectivity and PoE power from switches (`PSE`), while servers rely on redundant data center uplinks.',
      ],
    },
    {
      id: 'ccna-network-architectures-s2',
      heading: 'Enterprise & Cloud Network Topologies',
      summary:
        'Compare two-tier collapsed core, three-tier hierarchical, Spine-Leaf data center, WAN, SOHO, and on-premises vs. cloud architectures.',
      content: [
        'Selecting the right topology determines scalability, fault isolation, latency consistency, and operational cost. This part contrasts traditional north-south campus hierarchical designs with east-west Spine-Leaf data center fabrics, WAN interconnects, SOHO sites, and cloud deployment models.',
      ],
      lessons: [
        {
          id: 'ccna-network-architectures-s2-l1',
          heading: 'Two-Tier Collapsed Core & Three-Tier Hierarchical Campus',
          summary: 'Choose between collapsed-core simplicity and three-tier core scalability for enterprise campuses.',
          content: [
            'The classic Cisco three-tier hierarchical campus separates functions into Access, Distribution, and Core layers. The Access layer connects endpoints, enforces port security and VLAN membership, and delivers PoE. The Distribution layer aggregates access switches, provides Layer 3 routing boundaries (SVIs and first-hop redundancy), summarizes routes, and applies ACL policies. The Core layer acts purely as a high-speed Layer 3 backbone switching packets rapidly between buildings without slow packet filtering.',
            'For small-to-medium campuses or single buildings where maintaining dedicated Core switches adds unnecessary cost and hops, Cisco recommends a two-tier (collapsed core) design. Here, a single pair of high-capacity Layer 3 switches performs both Distribution and Core functions, aggregating all Access switches directly while preserving dual-homed redundancy.',
            'Both designs optimize north-south traffic (user endpoints moving upward to servers or the Internet) and keep failure domains bounded. Upgrading from two-tier to three-tier typically becomes worthwhile when connecting three or more separate buildings or dozens of distribution pairs that would otherwise create an unmanageable full mesh of fiber uplinks.',
          ],
          comparisonTable: {
            headers: ['Design Criteria', 'Two-Tier (Collapsed Core)', 'Three-Tier (Access / Dist / Core)'],
            rows: [
              ['Layer Combination', 'Access + Collapsed Distribution/Core', 'Separate Access, Distribution, and Core'],
              ['Best Fit', 'Single building / small-to-medium campus', 'Large multi-building enterprise campus'],
              ['Inter-Block Cabling', 'Full mesh manageable with 2 core switches', 'Core avoids O(n^2) links across many blocks'],
              ['Cost & Latency', 'Lower hardware cost; fewer L3 hops', 'Higher cost; predictable multi-block scaling'],
            ],
          },
          keyTakeaways: [
            'Three-tier designs isolate the Core for pure high-speed forwarding while Distribution handles routing policy and aggregation.',
            'Two-tier collapsed core merges Distribution and Core into one redundant switch pair for smaller campuses.',
            'Move to three-tier when inter-building fiber links and distribution block count outgrow a collapsed pair.',
          ],
        },
        {
          id: 'ccna-network-architectures-s2-l2',
          heading: 'Data Center Spine-Leaf (Clos) Architecture',
          summary: 'Understand why modern data centers replace STP-blocked trees with routed ECMP Spine-Leaf fabrics.',
          content: [
            'Traditional campus trees suit north-south user traffic, but modern virtualized applications generate heavy east-west traffic between web tiers, microservices, storage clusters, and hypervisors. Running Spanning Tree Protocol (STP) across a three-tier data center blocks redundant uplinks, wasting up to half of installed bandwidth and producing variable hop counts between racks.',
            'A two-tier Spine-Leaf (`Clos`) architecture solves both issues. Every Leaf switch (top-of-rack access switch connecting servers and edge gateways) connects to every Spine switch via routed Layer 3 links, creating a non-blocking full bipartite mesh. Crucially, Spine switches never connect directly to each other, and Leaf switches do not connect directly to each other (except specialized vPC/MLAG peer links when used for dual-homed servers).',
            'Because links use Layer 3 routing with Equal-Cost Multi-Path (ECMP) forwarding, every parallel uplink carries active traffic simultaneously with no STP blocking. Every server-to-server path across different racks traverses exactly two hops—Leaf to Spine to Leaf—delivering predictable low latency and linear horizontal scaling simply by adding Spine switches for bandwidth or Leaf switches for server ports.',
          ],
          comparisonTable: {
            headers: ['Property', 'Campus Three-Tier', 'Data Center Spine-Leaf'],
            rows: [
              ['Dominant Traffic Flow', 'North-South (users to DC/WAN)', 'East-West (server-to-server)'],
              ['Redundancy Mechanism', 'STP / EtherChannel (may block links)', 'Routed ECMP across all uplinks'],
              ['Direct Peer Connections', 'Distribution switches link to each other', 'No Spine-Spine or Leaf-Leaf transit links'],
              ['Server Hop Consistency', 'Variable depending on STP root path', 'Deterministic 2 hops (Leaf-Spine-Leaf)'],
            ],
          },
          callout: {
            type: 'architecture',
            title: 'Two Fundamental Spine-Leaf Wiring Rules',
            body: 'In a pure Spine-Leaf fabric, every Leaf connects to every Spine, no Spine connects to another Spine, and traffic never transits Leaf-to-Leaf. External routers, firewalls, and WAN edges attach to dedicated border Leaf switches.',
          },
          keyTakeaways: [
            'Spine-Leaf fabrics optimize east-west server traffic using non-blocking Layer 3 ECMP across all uplinks.',
            'Every Leaf connects to every Spine; Spines never link to Spines and Leafs do not transit Leaf-to-Leaf.',
            'To add port capacity, add Leaf switches; to add fabric bisection bandwidth, add Spine switches.',
          ],
        },
        {
          id: 'ccna-network-architectures-s2-l3',
          heading: 'WAN, SOHO & On-Premises vs. Cloud Models',
          summary: 'Contrast private/Internet WAN links, integrated SOHO appliances, and on-premises vs. public/hybrid cloud hosting.',
          content: [
            'A Wide Area Network (WAN) connects geographically dispersed campuses, branches, and data centers across service-provider infrastructure. Enterprises combine private WAN options (MPLS Layer 3 VPN, Metro Ethernet, leased lines) for predictable SLA performance with broadband Internet or cellular links secured by IPsec VPN tunnels and SD-WAN overlays to lower circuit costs.',
            'A Small Office / Home Office (SOHO) site typically collapses multiple enterprise roles into a single multifunction router. That single box combines a broadband WAN uplink, NAT/PAT, a basic stateful firewall, a 4-port Ethernet switch, a DHCP/DNS forwarder, and an integrated 802.11 wireless AP.',
            'Applications and compute run either on-premises inside customer-owned server rooms or in cloud data centers accessed over WAN/Internet circuits. On-premises gives full physical hardware control but requires upfront capital expenditure (CapEx), cooling, and power. Public cloud (`IaaS`, `PaaS`, `SaaS`) converts investment to elastic operational expenditure (OpEx) with provider-managed physical infrastructure, while hybrid cloud links on-premises racks to public cloud `VPC`s over encrypted VPNs or dedicated circuits.',
          ],
          comparisonTable: {
            headers: ['Model', 'Infrastructure Ownership', 'Scalability & Cost', 'Typical Connectivity'],
            rows: [
              ['On-Premises', 'Customer owns hardware, power, cabling', 'Fixed capacity; high upfront CapEx', 'Local LAN / campus core'],
              ['Public Cloud (IaaS/PaaS/SaaS)', 'Cloud provider owns physical stack', 'Elastic on-demand; pay-as-you-go OpEx', 'Internet + IPsec / direct interconnect'],
              ['Hybrid Cloud', 'Shared between private DC and cloud', 'Keeps sensitive workloads local, bursts to cloud', 'Dedicated fiber (e.g., Direct Connect) or VPN'],
              ['SOHO', 'Single all-in-one router/AP/switch/FW', 'Minimal footprint; limited redundancy', 'Broadband cable/fiber/5G ISP handoff'],
            ],
          },
          keyTakeaways: [
            'WAN topologies balance private MPLS/Ethernet SLAs against cost-effective broadband Internet secured with IPsec or SD-WAN.',
            'SOHO routers combine modem/WAN, NAT, firewall, switch, DHCP, and wireless AP functions in one chassis.',
            'On-premises prioritizes physical control (CapEx), public cloud shifts to elastic shared infrastructure (OpEx), and hybrid joins both.',
          ],
        },
      ],
      keyTakeaways: [
        'Two-tier collapsed core fits smaller single-site campuses; three-tier isolates a dedicated Core for large multi-building sites.',
        'Spine-Leaf eliminates STP-blocked links by interconnecting every Leaf to every Spine with Layer 3 ECMP forwarding.',
        'WAN links interconnect sites over private circuits or encrypted Internet overlays; SOHO collapses all campus roles into one device.',
        'On-premises, public cloud, and hybrid models differ in hardware ownership, elasticity, and WAN security boundaries.',
      ],
    },
    {
      id: 'ccna-network-architectures-s3',
      heading: 'Layered Models, Encapsulation & ARP',
      summary:
        'Follow data encapsulation down the OSI and TCP/IP stacks, decode Ethernet II headers, and trace IPv4-to-MAC resolution using ARP.',
      content: [
        'Layered networking models divide complex end-to-end delivery into independent protocols that wrap payloads with headers as data moves downward. This part aligns the 7-layer OSI and 4-layer TCP/IP models, inspects the 18-byte Ethernet II framing overhead on the wire, and dissects the 28-byte ARP packet that bridges Layer 3 IP addresses to Layer 2 MAC addresses.',
      ],
      lessons: [
        {
          id: 'ccna-network-architectures-s3-l1',
          heading: 'OSI & TCP/IP Reference Models and PDU Encapsulation',
          summary: 'Map OSI layers to TCP/IP equivalents and track PDU names from Data down to Bits.',
          content: [
            'The 7-layer OSI reference model separates networking into Physical (1), Data Link (2), Network (3), Transport (4), Session (5), Presentation (6), and Application (7). The practical TCP/IP model (RFC 1122 / modern 5-layer textbook variant) consolidates OSI Layers 5–7 into a single Application layer and groups Physical and Data Link as Link (or Network Access), keeping Internet (Layer 3) and Transport (Layer 4) cleanly aligned.',
            'When a host sends data, each layer performs encapsulation by prepending its own protocol header (and at Layer 2, appending a trailing Frame Check Sequence). The resulting unit changes name at each layer—called a Protocol Data Unit (PDU): Data at Application, Segment (TCP) or Datagram (UDP) at Transport, Packet at Network, Frame at Data Link, and Bits on the Physical wire. On receipt, the destination strips headers in reverse order (de-encapsulation).',
            'Layer separation lets lower layers change without breaking applications. An HTTP web page operates identically whether the underlying Packet rides over wired Ethernet II, Wi-Fi 802.11, or a fiber WAN link, because routers inspect only Layer 3 and rewrite only Layer 2 headers hop by hop while keeping original source and destination IP addresses intact (unless NAT applies).',
          ],
          comparisonTable: {
            headers: ['OSI Layer', 'TCP/IP Model (RFC 1122)', 'PDU Name', 'Key Protocols / Addressing'],
            rows: [
              ['7 Application / 6 Presentation / 5 Session', 'Application', 'Data', 'HTTP, HTTPS, DNS, DHCP, SSH, SNMP'],
              ['4 Transport', 'Transport', 'Segment (TCP) / Datagram (UDP)', 'TCP/UDP port numbers (0–65535)'],
              ['3 Network', 'Internet', 'Packet', 'IPv4, IPv6, ICMP, OSPF; logical IP addresses'],
              ['2 Data Link', 'Link (Network Access)', 'Frame', 'Ethernet II, 802.1Q, 802.11; 48-bit MAC addresses'],
              ['1 Physical', 'Link (Network Access)', 'Bits', 'Copper voltage pulses, fiber light, RF waves'],
            ],
          },
          keyTakeaways: [
            'OSI uses 7 layers; TCP/IP merges Layers 5–7 into Application and Layers 1–2 into Link (Network Access).',
            'Encapsulation adds headers moving down the stack: Data, Segment/Datagram, Packet, Frame, and Bits.',
            'Routers rewrite Layer 2 headers at every hop while preserving Layer 3 source and destination IPs end to end (absent NAT).',
          ],
        },
        {
          id: 'ccna-network-architectures-s3-l2',
          heading: 'Ethernet II Frame Structure & EtherType Demultiplexing',
          summary: 'Inspect every field of an Ethernet II frame (14-byte header plus 4-byte FCS) and how EtherType directs payloads upward.',
          content: [
            'Modern LANs overwhelmingly use Ethernet II framing (DIX standard) rather than legacy IEEE 802.3 Length-plus-LLC framing to carry IPv4, IPv6, and ARP. An untagged Ethernet II frame adds `18` bytes of Layer 2 framing around the payload: a `14`-byte header (Destination MAC, Source MAC, and EtherType) plus a `4`-byte trailing Frame Check Sequence (`FCS`).',
            'When a NIC or switch receives a frame, it validates the `FCS` checksum first, discards corrupted frames silently, and checks whether the Destination MAC matches its own unicast address, a subscribed multicast address, or the broadcast address (`FF:FF:FF:FF:FF:FF`). It then reads the 2-byte EtherType field (`0x0800` for IPv4, `0x0806` for ARP, `0x86DD` for IPv6, or `0x8100` for an 802.1Q VLAN tag) to hand the payload to the correct Layer 3 handler.',
            'Ethernet II mandates a minimum frame size of `64` bytes (meaning at least `46` bytes of payload; shorter packets like 28-byte ARP messages are zero-padded to `46` bytes) and a standard untagged maximum of `1518` bytes (`1500`-byte MTU payload plus `18`-byte overhead). The `8`-byte Layer 1 Preamble and Start Frame Delimiter (`SFD`) precede the Destination MAC on the wire and are detailed in the Physical Media module.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-arch-ethernet-ii-frame',
              title: 'Ethernet II Frame Format (14-Byte Header + 4-Byte FCS)',
              subtitle: 'Standard LAN Layer 2 framing carrying IPv4, IPv6, and ARP payloads; excludes the 8-byte Layer 1 Preamble/SFD',
              encapsulationStack: [
                'Layer 1 Framing (7B Preamble + 1B SFD)',
                'Ethernet II Header (14 B) + Payload + FCS (4 B)',
              ],
              totalOverheadBytes: '18 bytes (14-byte header + 4-byte FCS; excludes 8-byte L1 Preamble/SFD)',
              fields: [
                {
                  name: 'Destination MAC',
                  bits: '48 bits',
                  offset: 'Bytes 0–5',
                  valueExample: '00:1C:0E:87:78:00',
                  description: '6-byte Layer 2 address of the target host or next-hop router on the local LAN segment (unicast, multicast, or `FF:FF:FF:FF:FF:FF` broadcast).',
                  colorTone: 'blue',
                },
                {
                  name: 'Source MAC',
                  bits: '48 bits',
                  offset: 'Bytes 6–11',
                  valueExample: '00:50:56:9A:3C:11',
                  description: '6-byte Layer 2 address of the sending interface on this segment. Switches learn this address into their CAM table on frame ingress.',
                  colorTone: 'emerald',
                },
                {
                  name: 'EtherType',
                  bits: '16 bits',
                  offset: 'Bytes 12–13',
                  valueExample: '0x0800 (IPv4)',
                  description: 'Values `>= 0x0600` (`1536`) identify the encapsulated protocol: `0x0800` IPv4, `0x0806` ARP, `0x86DD` IPv6, `0x8100` 802.1Q VLAN tag.',
                  colorTone: 'violet',
                },
                {
                  name: 'Payload (Data + Pad)',
                  bits: '368–12000 bits',
                  offset: 'Bytes 14–1513 (var)',
                  valueExample: '46–1500 bytes',
                  description: 'Encapsulated Layer 3 packet (such as IPv4 or ARP). Zero-padded to `46` bytes minimum so the total frame reaches `64` bytes.',
                  colorTone: 'zinc',
                },
                {
                  name: 'FCS (CRC-32)',
                  bits: '32 bits',
                  offset: 'Trailing 4 bytes',
                  valueExample: '0x7A4E21B9',
                  description: 'Cyclic Redundancy Check covering Destination MAC through Payload. Receivers recompute CRC-32 and silently drop frames on mismatch.',
                  colorTone: 'rose',
                },
              ],
            },
          ],
          keyTakeaways: [
            'Ethernet II carries `18` bytes of Layer 2 overhead (`14`-byte header + `4`-byte `FCS`), excluding the `8`-byte L1 Preamble/`SFD`.',
            'EtherType `>= 0x0600` identifies the next protocol upward (`0x0800` IPv4, `0x0806` ARP, `0x86DD` IPv6, `0x8100` 802.1Q).',
            'Untagged Ethernet II frames range from `64` bytes (`46`-byte min payload with padding) to `1518` bytes (`1500`-byte MTU).',
          ],
        },
        {
          id: 'ccna-network-architectures-s3-l3',
          heading: 'Address Resolution Protocol (ARP) Mechanics',
          summary: 'Trace how ARP maps an on-link IPv4 address to a 48-bit MAC address using broadcast requests and unicast replies.',
          content: [
            'When Host A wants to send an IPv4 packet, it compares the destination IP against its own subnet mask. If the destination is on the same subnet, Host A needs that host’s MAC address; if the destination is remote, Host A needs the MAC address of its default gateway. Per RFC 826, the Address Resolution Protocol (ARP) resolves that target IPv4 address dynamically into a 48-bit MAC address and caches the mapping locally.',
            'An ARP Request is carried directly inside an Ethernet II frame (`EtherType 0x0806`) with Destination MAC `FF:FF:FF:FF:FF:FF` (broadcast), so every device in the VLAN receives it. Only the device owning the Target Protocol Address (`TPA`) processes the request, adds the sender’s IP/MAC to its own ARP table, and sends back a unicast ARP Reply (`OPER 2`) directly to the requester’s MAC.',
            'Because the fixed ARP packet for IPv4-over-Ethernet is only `28` bytes long, Ethernet II appends `18` bytes of zero padding to satisfy the `46`-byte minimum payload requirement. On Cisco IOS-XE, learned dynamic ARP entries default to a 4-hour (`14400`-second) timeout, viewable with `show arp` or `show ip arp`.',
          ],
          sequence: [
            {
              label: 'ARP Cache Check',
              detail: 'Host A checks its local ARP table for the next-hop IPv4 address (either local peer or default gateway). On cache miss, it queues the IP packet.',
            },
            {
              label: 'Broadcast ARP Request',
              detail: 'Host A sends a 28-byte ARP Request (`OPER 1`) with `THA 00:00:00:00:00:00` inside an Ethernet II broadcast (`FF:FF:FF:FF:FF:FF`, EtherType `0x0806`).',
            },
            {
              label: 'Unicast ARP Reply',
              detail: 'Only the matching owner responds with a unicast ARP Reply (`OPER 2`) containing its MAC in `SHA` and IP in `SPA`, sent straight to Host A’s MAC.',
            },
            {
              label: 'Cache Population & Forwarding',
              detail: 'Host A caches the IP-to-MAC binding, builds the Ethernet II header using that MAC, and transmits the queued IPv4 packet.',
            },
          ],
          headerDiagrams: [
            {
              id: 'ccna-arch-arp-packet',
              title: 'ARP Packet Format (28 Bytes, RFC 826 — IPv4 over Ethernet)',
              subtitle: 'Carried directly inside Ethernet II (EtherType 0x0806) with no IP header; zero-padded by 18 bytes to meet Ethernet’s 46-byte minimum payload',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0806, dst FF:FF:FF:FF:FF:FF for Request)',
                'ARP Message (28 B, RFC 826)',
              ],
              totalOverheadBytes: '28 bytes (padded to 46 bytes on Ethernet II)',
              fields: [
                {
                  name: 'Hardware Type (HTYPE)',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '0x0001 (Ethernet)',
                  description: 'Link-layer medium code assigned by IANA; `1` indicates IEEE 802 / Ethernet.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Protocol Type (PTYPE)',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '0x0800 (IPv4)',
                  description: 'Network-layer protocol being resolved using EtherType numbering (`0x0800` for IPv4).',
                  colorTone: 'violet',
                },
                {
                  name: 'Hardware Length (HLEN)',
                  bits: '8 bits',
                  offset: 'Byte 4',
                  valueExample: '6',
                  description: 'Length in octets of each hardware address (`6` bytes for 48-bit MAC addresses).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Protocol Length (PLEN)',
                  bits: '8 bits',
                  offset: 'Byte 5',
                  valueExample: '4',
                  description: 'Length in octets of each protocol address (`4` bytes for 32-bit IPv4 addresses).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Operation (OPER)',
                  bits: '16 bits',
                  offset: 'Bytes 6–7',
                  valueExample: '1 (Request) / 2 (Reply)',
                  description: 'Distinguishes an ARP Request (`1`) from an ARP Reply (`2`).',
                  colorTone: 'amber',
                },
                {
                  name: 'Sender Hardware Addr (SHA)',
                  bits: '48 bits',
                  offset: 'Bytes 8–13',
                  valueExample: '00:50:56:9A:3C:11',
                  description: 'MAC address of the host transmitting this ARP message.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Sender Protocol Addr (SPA)',
                  bits: '32 bits',
                  offset: 'Bytes 14–17',
                  valueExample: '10.10.20.10',
                  description: 'IPv4 address of the host transmitting this ARP message.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Target Hardware Addr (THA)',
                  bits: '48 bits',
                  offset: 'Bytes 18–23',
                  valueExample: '00:00:00:00:00:00',
                  description: 'All zeros in a standard ARP Request (unknown target); filled with the requester’s MAC in a unicast ARP Reply.',
                  colorTone: 'blue',
                },
                {
                  name: 'Target Protocol Addr (TPA)',
                  bits: '32 bits',
                  offset: 'Bytes 24–27',
                  valueExample: '10.10.20.1',
                  description: 'IPv4 address being resolved. Only the owner of this IP answers the broadcast Request.',
                  colorTone: 'blue',
                },
              ],
            },
          ],
          callout: {
            type: 'rfc-note',
            title: 'ARP Uses Only the Local Link — Never IP',
            body: 'ARP does not have an IP header and never crosses a router. When sending to a remote subnet, the host still issues ARP for its default gateway’s IPv4 address, not the final remote destination IP. IPv6 replaces ARP with ICMPv6 Neighbor Discovery (NDP).',
          },
          keyTakeaways: [
            'ARP Requests are Layer 2 broadcasts (`FF:FF:FF:FF:FF:FF`); ARP Replies are unicast frames directly to the requester.',
            'For remote IPv4 destinations, hosts ARP for the default gateway IP rather than the distant target IP.',
            'ARP packets are `28` bytes long with `EtherType 0x0806` and require `18` bytes of padding on Ethernet II.',
          ],
        },
      ],
      keyTakeaways: [
        'OSI defines 7 layers while TCP/IP consolidates into 4; PDU names track Data, Segment/Datagram, Packet, Frame, and Bits.',
        'Ethernet II uses `14` header bytes plus `4` `FCS` bytes and relies on EtherType to demultiplex IPv4, IPv6, and ARP.',
        'ARP resolves on-link IPv4 addresses to MAC addresses using broadcast requests (`OPER 1`) and unicast replies (`OPER 2`).',
      ],
    },
    {
      id: 'ccna-network-architectures-s4',
      heading: 'Transport Layer (TCP/UDP) & Virtualization',
      summary:
        'Master the TCP header, three-way handshake, windowing, flow control, UDP header, common port numbers, hypervisors, containers, and VRFs.',
      content: [
        'Layer 4 protocols multiplex multiple concurrent applications on a single IP address using 16-bit port numbers while letting applications choose between reliable stream delivery (TCP) and minimal-overhead datagrams (UDP). This part closes with CCNA Domain 1.12 virtualization concepts—Type 1/2 hypervisors, VMs, containers, and Layer 3 VRFs.',
      ],
      lessons: [
        {
          id: 'ccna-network-architectures-s4-l1',
          heading: 'TCP Header, Three-Way Handshake & Connection Teardown',
          summary: 'Read the 20-byte RFC 9293 TCP header, control flags, and connection establishment/teardown sequences.',
          content: [
            'Transmission Control Protocol (TCP, IP Protocol `6`, RFC 9293) provides connection-oriented, reliable, ordered byte-stream delivery. Before sending application data, client and server synchronize Initial Sequence Numbers (ISNs) and negotiate options (such as Maximum Segment Size, `MSS`, and window scaling) using a three-way handshake (`SYN`, `SYN-ACK`, `ACK`).',
            'Each TCP header spans `20` bytes without options (up to `60` bytes with options indicated by the 4-bit Data Offset field). Sequence numbers count transmitted payload bytes (with `SYN` and `FIN` flags each consuming one virtual sequence number), while Acknowledgment numbers specify the next contiguous byte the receiver expects.',
            'Graceful teardown uses a four-way exchange (`FIN`/`ACK` in each direction) so either endpoint can finish sending pending data independently (`half-close`). An abrupt failure or rejected port immediately sends a Reset (`RST`) flag to tear down the socket without waiting for buffered replies.',
          ],
          sequence: [
            {
              label: '1. Client Sends SYN',
              detail: 'Client picks random `ISN = x`, sets `SYN=1, ACK=0`, sets `Seq = x`, and sends from an ephemeral port (e.g., `51422`) to server port `443`.',
            },
            {
              label: '2. Server Replies SYN-ACK',
              detail: 'Server picks its own `ISN = y`, sets `SYN=1, ACK=1`, sets `Seq = y`, and acknowledges with `Ack = x + 1`.',
            },
            {
              label: '3. Client Completes ACK',
              detail: 'Client sets `SYN=0, ACK=1`, `Seq = x + 1`, `Ack = y + 1`. Both hosts enter `ESTABLISHED` and can exchange payload bytes.',
            },
            {
              label: '4. Graceful Teardown (FIN/ACK)',
              detail: 'One side sends `FIN=1, ACK=1`; the peer replies `ACK`, then sends its own `FIN=1` once done, receiving a final `ACK`.',
            },
          ],
          headerDiagrams: [
            {
              id: 'ccna-arch-tcp-header',
              title: 'TCP Header Format (20 Bytes Base, RFC 9293)',
              subtitle: 'IPv4 Protocol 6 header providing connection setup, byte ordering, reliability, and sliding-window flow control',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (Protocol 6, 20 B)',
                'TCP Header (20 B base, RFC 9293)',
              ],
              totalOverheadBytes: '20 bytes (without options; up to 60 bytes with options)',
              fields: [
                {
                  name: 'Source Port',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '51422',
                  description: 'Sending application port (`0`–`65535`); clients typically use ephemeral ports (`49152`–`65535` per IANA).',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination Port',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '443 (HTTPS)',
                  description: 'Target service port identifying which upper-layer daemon receives the segment.',
                  colorTone: 'blue',
                },
                {
                  name: 'Sequence Number',
                  bits: '32 bits',
                  offset: 'Bytes 4–7',
                  valueExample: '0x10203040',
                  description: 'If `SYN=1`, holds the Initial Sequence Number (ISN); otherwise holds the byte offset of the first data octet in this segment.',
                  colorTone: 'violet',
                },
                {
                  name: 'Acknowledgment Number',
                  bits: '32 bits',
                  offset: 'Bytes 8–11',
                  valueExample: '0x708090A1',
                  description: 'Valid when `ACK=1`; specifies the next sequence number the sender expects to receive (cumulative acknowledgment).',
                  colorTone: 'violet',
                },
                {
                  name: 'Data Offset',
                  bits: '4 bits',
                  offset: 'Byte 12, bits 0–3',
                  valueExample: '5 (20 bytes)',
                  description: 'TCP header length in 32-bit words (`5` = 20 bytes minimum, up to `15` = 60 bytes with options such as MSS or Window Scale).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Reserved',
                  bits: '4 bits',
                  offset: 'Byte 12, bits 4–7',
                  valueExample: '0000',
                  description: 'Reserved for future use per RFC 9293; must be set to zero on transmit.',
                  colorTone: 'zinc',
                },
                {
                  name: 'CWR',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 0',
                  valueExample: '0',
                  description: 'Congestion Window Reduced; signals that the sender reacted to an `ECE` congestion notification.',
                  colorTone: 'zinc',
                },
                {
                  name: 'ECE',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 1',
                  valueExample: '0',
                  description: 'Explicit Congestion Notification Echo; informs the sender of network congestion encountered along the path.',
                  colorTone: 'zinc',
                },
                {
                  name: 'URG',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 2',
                  valueExample: '0',
                  description: 'Indicates the Urgent Pointer field carries significant data (rarely used in modern applications).',
                  colorTone: 'zinc',
                },
                {
                  name: 'ACK',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 3',
                  valueExample: '1',
                  description: 'Marks the Acknowledgment Number field as valid; set on every segment after the initial client `SYN`.',
                  colorTone: 'amber',
                },
                {
                  name: 'PSH',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 4',
                  valueExample: '0',
                  description: 'Push function; asks the receiver to deliver buffered bytes to the application immediately.',
                  colorTone: 'zinc',
                },
                {
                  name: 'RST',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 5',
                  valueExample: '0',
                  description: 'Resets the connection abruptly (e.g., closed port or unexpected state mismatch).',
                  colorTone: 'rose',
                },
                {
                  name: 'SYN',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 6',
                  valueExample: '1',
                  description: 'Synchronizes sequence numbers during the initial three-way handshake (`SYN` and `SYN-ACK`).',
                  colorTone: 'amber',
                },
                {
                  name: 'FIN',
                  bits: '1 bit',
                  offset: 'Byte 13, bit 7',
                  valueExample: '0',
                  description: 'Signals the sender has finished transmitting data and requests graceful half-close teardown.',
                  colorTone: 'rose',
                },
                {
                  name: 'Window Size',
                  bits: '16 bits',
                  offset: 'Bytes 14–15',
                  valueExample: '65535',
                  description: 'Receive buffer space available in bytes (scaled by Window Scale option negotiated during `SYN`) driving flow control.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 16–17',
                  valueExample: '0x4A9F',
                  description: 'Mandatory one’s-complement checksum covering the TCP header, payload, and IP pseudo-header.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Urgent Pointer',
                  bits: '16 bits',
                  offset: 'Bytes 18–19',
                  valueExample: '0',
                  description: 'Offset from Sequence Number to urgent data when `URG=1`; ignored otherwise.',
                  colorTone: 'zinc',
                },
              ],
            },
          ],
          keyTakeaways: [
            'TCP uses a `20`-byte base header (`Data Offset = 5`) and Protocol `6` inside IPv4.',
            'Connections open with `SYN`, `SYN-ACK`, `ACK` to agree on random ISNs, and close gracefully via `FIN`/`ACK` or abruptly via `RST`.',
            '`SYN` and `FIN` each increment the expected acknowledgment number by `1`.',
          ],
        },
        {
          id: 'ccna-network-architectures-s4-l2',
          heading: 'TCP Windowing, Flow Control & Retransmission',
          summary: 'Explain sliding windows, receive-buffer throttling, forward error recovery, and dynamic window scaling.',
          content: [
            'Waiting for an acknowledgment after every single segment would cripple throughput on high-latency WAN links. TCP uses a sliding window so the sender can keep multiple unacknowledged bytes in flight simultaneously. The receiver continuously advertises how much free buffer space remains inside the `Window Size` header field (Bytes `14`–`15`), giving TCP built-in flow control.',
            'Because the header field is only `16` bits wide (maximum `65,535` bytes), modern endpoints negotiate a TCP Window Scale option during the `SYN` handshake to multiply advertised windows into megabytes. If an application reads slowly and its buffer fills, the receiver advertises a Zero Window (`Window = 0`), pausing the sender until a window update restores capacity.',
            'TCP combines flow control with reliability through positive acknowledgment and retransmission. If segment `2` is lost while segments `1` and `3` arrive, the receiver sends duplicate `ACK`s asking for segment `2` (triggering fast retransmit after three duplicates) or waits for the retransmission timer to expire. Out-of-order segments are buffered and reassembled in byte order before delivery to the application.',
          ],
          callout: {
            type: 'best-practice',
            title: 'Distinguish Flow Control from Congestion Control',
            body: 'Flow control protects the receiver’s buffer via the advertised `Window Size` field. Congestion control protects intermediate routers from queue overload using congestion-window ramp-up, slow start, and loss/ECN backoff.',
          },
          keyTakeaways: [
            'Sliding windows permit multiple unacknowledged bytes in flight, boosting WAN throughput.',
            'The receiver enforces flow control using the `Window Size` field (plus Window Scale negotiated during `SYN`).',
            'Missing segments trigger cumulative duplicate `ACK`s, retransmission, and ordered reassembly at the destination.',
          ],
        },
        {
          id: 'ccna-network-architectures-s4-l3',
          heading: 'UDP Header, Well-Known Ports & Application Fit',
          summary: 'Contrast the fixed 8-byte UDP header against TCP and map essential CCNA protocols to their Layer 4 ports.',
          content: [
            'User Datagram Protocol (UDP, IP Protocol `17`, RFC 768) is a connectionless, best-effort transport protocol with no handshake, no sequence numbers, no acknowledgments, and no sliding window. Its fixed `8`-byte header adds far less overhead than TCP’s `20`-byte minimum header, allowing applications to transmit datagrams immediately without connection setup latency.',
            'Real-time voice and video streams prefer UDP because waiting to retransmit a dropped packet creates unacceptable jitter and delay—a slightly degraded audio millisecond is preferable to halting the call. Lightweight query-response protocols such as DNS, DHCP, TFTP, SNMP, and NTP also prefer UDP, leaving retry timeouts to the application itself when a reply fails to arrive.',
            'Both TCP and UDP divide the `16`-bit port space into IANA well-known ports (`0`–`1023`), registered ports (`1024`–`49151`), and dynamic/ephemeral client ports (`49152`–`65535`). A single socket pair—combining protocol, source IP, source port, destination IP, and destination port (the 5-tuple)—uniquely identifies each concurrent flow.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-arch-udp-header',
              title: 'UDP Header Format (8 Bytes Fixed, RFC 768)',
              subtitle: 'IPv4 Protocol 17 minimal connectionless header with port multiplexing and zero sequencing or flow-control fields',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (Protocol 17, 20 B)',
                'UDP Header (8 B fixed, RFC 768)',
              ],
              totalOverheadBytes: '8 bytes (fixed length, no options)',
              fields: [
                {
                  name: 'Source Port',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '53014',
                  description: 'Optional sending port (`0` if unused); replies return to this port for query-response exchanges.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Destination Port',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '53 (DNS)',
                  description: 'Target well-known or registered service port directing the datagram to the right local process.',
                  colorTone: 'blue',
                },
                {
                  name: 'Length',
                  bits: '16 bits',
                  offset: 'Bytes 4–5',
                  valueExample: '42',
                  description: 'Total length in bytes of the UDP header (`8` bytes) plus encapsulated payload.',
                  colorTone: 'amber',
                },
                {
                  name: 'Checksum',
                  bits: '16 bits',
                  offset: 'Bytes 6–7',
                  valueExample: '0x9C12',
                  description: 'Covers UDP header, payload, and IP pseudo-header. Optional (`0x0000`) in IPv4, mandatory in IPv6.',
                  colorTone: 'zinc',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['Protocol / Port', 'Transport', 'Key Behavior / Use Case'],
            rows: [
              ['FTP (`20`/`21`), SSH (`22`), Telnet (`23`)', 'TCP', 'File transfer and remote CLI requiring reliable ordered bytes'],
              ['HTTP (`80`), HTTPS (`443`), BGP (`179`)', 'TCP', 'Web traffic and inter-AS routing peering'],
              ['DNS (`53`)', 'UDP (queries) / TCP (zone xfer)', 'Name lookups use UDP; payloads > 512 B / zone transfers use TCP'],
              ['DHCP (`67`/`68`), TFTP (`69`), NTP (`123`)', 'UDP', 'Lightweight request/reply infrastructure services'],
              ['SNMP (`161`/`162`), Syslog (`514`), CAPWAP (`5246`/`5247`)', 'UDP', 'Monitoring polls/traps, logs, and WLC tunnels'],
            ],
          },
          keyTakeaways: [
            'UDP has a fixed `8`-byte header with no handshake, ordering, flow control, or retransmission.',
            'Use TCP for reliability (SSH, HTTPS, FTP, BGP) and UDP for low-latency media or simple query/reply (VoIP, DHCP, TFTP, SNMP, NTP).',
            'DNS uses UDP port `53` for standard queries and TCP port `53` for zone transfers or truncated large responses.',
          ],
        },
        {
          id: 'ccna-network-architectures-s4-l4',
          heading: 'Server Virtualization, Hypervisors, Containers & VRFs',
          summary: 'Contrast Type 1 and Type 2 hypervisors, virtual machines vs. containers, and network-layer isolation using VRFs.',
          content: [
            'Server virtualization abstracts physical CPU, memory, storage, and NIC hardware so one physical server can host dozens of isolated workloads simultaneously, improving utilization and mobility. A hypervisor manages resource allocation and connects virtual NICs (`vNIC`s) to an internal virtual switch (`vSwitch`), which tags or bridges frames onto the physical server’s uplink switch trunk.',
            'A Type 1 (bare-metal) hypervisor—such as VMware `ESXi`, Microsoft Hyper-V, or Linux `KVM`—installs directly on the server hardware with no underlying general-purpose OS, delivering enterprise performance and low overhead. A Type 2 (hosted) hypervisor—such as VirtualBox or VMware Workstation—runs as an application on top of Windows, macOS, or Linux, suited for labs and desktop testing.',
            'Each Virtual Machine (VM) packages a full guest OS kernel alongside its application binaries, consuming gigabytes of RAM and taking seconds to boot. Containers (such as Docker orchestrated by Kubernetes) share the host OS kernel while isolating processes, filesystems, and network namespaces—yielding megabyte-sized images that start in milliseconds. At the network layer, Virtual Routing and Forwarding (VRF) creates multiple independent routing tables inside one physical router, letting overlapping subnets (like tenant networks) stay completely isolated.',
          ],
          comparisonTable: {
            headers: ['Technology', 'Abstraction Level', 'Kernel / OS Footprint', 'Primary Use Case'],
            rows: [
              ['Type 1 Hypervisor (`ESXi`, `KVM`)', 'Bare-metal hardware', 'Direct hypervisor; hosts full VM OSes', 'Production data centers & cloud hosts'],
              ['Type 2 Hypervisor (VirtualBox)', 'Runs on host OS', 'Extra host OS layer adds overhead', 'Desktop labs, training, sandboxing'],
              ['Virtual Machine (VM)', 'Virtualizes hardware', 'Dedicated guest OS kernel per VM', 'Strong isolation, mixed OS types'],
              ['Container (Docker)', 'Virtualizes OS user space', 'Shares host Linux/Windows kernel', 'Fast, dense microservices & CI/CD'],
              ['VRF (VRF-Lite)', 'Virtualizes L3 RIB/CEF', 'Separate IP table per tenant/domain', 'Multi-tenancy & overlapping IP isolation'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'VLANs Isolate Layer 2; VRFs Isolate Layer 3',
            body: 'Just as VLANs divide one physical switch into separate Layer 2 broadcast domains, VRFs divide one physical router into separate Layer 3 routing tables so identical prefixes like `10.1.1.0/24` can coexist safely on separate interfaces.',
          },
          keyTakeaways: [
            'Type 1 bare-metal hypervisors run directly on hardware for production; Type 2 hosted hypervisors run atop a desktop OS.',
            'VMs isolate full guest OS kernels; containers share the host OS kernel for lighter weight and faster startup.',
            'A `vSwitch` bridges VM `vNIC`s to physical trunk ports, while VRFs isolate separate Layer 3 routing tables inside one router.',
          ],
        },
      ],
      keyTakeaways: [
        'TCP (`20`-byte base header, Protocol `6`) adds three-way handshakes, sequence/ACK reliability, and sliding-window flow control.',
        'UDP (`8`-byte fixed header, Protocol `17`) skips session overhead for real-time media and lightweight request/reply services.',
        'Memorize essential well-known ports (`20`/`21`, `22`, `23`, `53`, `67`/`68`, `69`, `80`, `123`, `161`/`162`, `443`, `514`, `5246`/`5247`).',
        'Type 1 hypervisors host production VMs, containers share the host kernel, and VRFs virtualize Layer 3 routing tables.',
      ],
    },
    {
      id: 'ccna-network-architectures-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Apply structured OSI layer isolation and recognize real-world failures spanning ARP, stateful firewalls, TCP handshakes, Spine-Leaf cabling, and virtualization.',
      content: [
        'Structured troubleshooting prevents guesswork by testing one layer at a time rather than restarting devices blindly. This part summarizes bottom-up versus divide-and-conquer OSI triage and maps five frequent architectural, encapsulation, transport, and virtualization failure modes back to the mechanisms covered in Parts 1 through 4.',
      ],
      lessons: [
        {
          id: 'ccna-network-architectures-s5-l1',
          heading: 'Isolating Failures Across OSI Layers',
          summary: 'Choose bottom-up, top-down, or divide-and-conquer OSI triage to pinpoint broken layers rapidly.',
          content: [
            'Bottom-up troubleshooting starts at Layer 1 (cabling, link LEDs, `show ip interface brief`), progresses to Layer 2 (VLAN, MAC learning, `show arp`), Layer 3 (`ping` default gateway and remote IPs, routing table), and finally Layer 4–7 (`telnet`/port test, firewall policy, DNS, browser). It excels when a local access link or new rack installation fails.',
            'Divide-and-conquer starts in the middle—typically Layer 3 with a `ping` to a known gateway or remote server—to split the problem space in half instantly. If `ping` succeeds yet HTTPS (`443`) fails, Layers 1–3 are healthy and investigation jumps straight to TCP ports, stateful firewalls, TLS, or application servers. If `ping` fails, focus drops to ARP, Layer 2 switching, cabling, or routing.',
          ],
          sequence: [
            {
              label: 'Layer 1–2 Check',
              detail: 'Verify `up/up` status via `show ip interface brief` and check local neighbor MAC resolution via `show arp`.',
            },
            {
              label: 'Layer 3 Check',
              detail: 'Ping the default gateway, then ping the remote destination IP, verifying longest-match routes and return paths.',
            },
            {
              label: 'Layer 4–7 Check',
              detail: 'Confirm TCP socket establishment (`show tcp brief` or client timeout vs. immediate `RST`), ACL/NGFW rules, and DNS resolution.',
            },
          ],
          keyTakeaways: [
            'Divide-and-conquer uses a quick Layer 3 `ping` to split physical/L2 failures from L4–L7 policy or service issues.',
            'An ICMP reply confirms bidirectional Layer 1–3 reachability, isolating remaining failures to ports, firewalls, or apps.',
            'Always confirm both `up/up` status and hardware inventory (`show inventory`) before suspecting subtle protocol bugs.',
          ],
        },
        {
          id: 'ccna-network-architectures-s5-l2',
          heading: 'Control-Plane vs. Data-Plane Symptom Triage',
          summary: 'Separate control-plane session failures (ARP, CAPWAP, TCP SYN) from forwarding-plane drops.',
          content: [
            'A host with an incomplete ARP entry (`Incomplete` in `show arp`) cannot emit an Ethernet II frame at all because Layer 2 encapsulation lacks a Destination MAC. By contrast, a TCP timeout with no reply while `ping` works points to silent packet dropping at an `NGFW` or ACL, whereas an immediate `Connection refused` indicates a Layer 4 TCP `RST` returned by the destination host because no service is listening on that port.',
            'Similarly, on campus wireless networks, healthy wired switching paired with offline APs narrows the fault to `CAPWAP` control-plane discovery (DHCP Option `43`, DNS, or blocked UDP `5246`/`5247`). Separating device-role planes clarifies which CLI verification output reveals the root cause immediately.',
          ],
          keyTakeaways: [
            '`Incomplete` ARP entries block Layer 2 encapsulation before any packet leaves the host.',
            'Silent TCP timeouts imply firewall/ACL drops or lost return paths; immediate TCP `RST` proves host reachability with a closed port.',
            'Check UDP `5246`/`5247` reachability first when PoE-powered APs boot on the LAN but fail to join a `WLC`.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Incomplete ARP Entry Blocks Local & Remote Traffic',
          triggerCondition: 'Host targets a wrong default gateway IP, wrong subnet mask, or VLAN mismatch on the switch access port (see Part 3).',
          behavior: 'ARP Request broadcasts (`OPER 1`, `FF:FF:FF:FF:FF:FF`) never receive a matching unicast ARP Reply (`OPER 2`). IOS-XE displays `Incomplete` in `show arp` and drops queued packets because no Destination MAC exists for Ethernet II.',
          remediation: 'Verify host IP/mask/gateway, confirm switch port VLAN matches the SVI gateway, and verify `up/up` status on the router interface.',
          relatedProtocol: 'ARP / Ethernet II (Part 3)',
        },
        {
          title: 'Asymmetric Routing Breaks Stateful NGFW TCP Sessions',
          triggerCondition: 'Outbound client `SYN` traverses the `NGFW`, while the server’s `SYN-ACK` returns via an alternate core/router bypass link (see Parts 1 & 2).',
          behavior: 'The `NGFW` never sees the complete three-way handshake (or sees unsolicited `ACK` packets), drops the flow silently as out-of-state, and causes TCP timeouts even when stateless ICMP pings appear inconsistent or pass elsewhere.',
          remediation: 'Adjust routing or topology boundaries so both forward and reverse traffic between security zones traverse the same active stateful firewall cluster.',
          relatedProtocol: 'NGFW / TCP State (Parts 1 & 4)',
        },
        {
          title: 'TCP SYN Flood Exhausts Half-Open Backlog',
          triggerCondition: 'An attacker sends spoofed TCP `SYN` segments (no final `ACK`) toward an exposed server port without `NGFW`/IPS rate limiting (see Part 4).',
          behavior: 'The server replies with `SYN-ACK` and allocates state entries awaiting the third handshake packet, filling its half-open connection queue and starving legitimate clients.',
          remediation: 'Enable SYN-cookie protection or rate limiting on the perimeter `NGFW`/IPS and verify spoof-filtering controls at the WAN edge.',
          relatedProtocol: 'TCP Handshake / IPS (Parts 1 & 4)',
        },
        {
          title: 'Spine-Leaf Interconnect Miswired Leaf-to-Leaf',
          triggerCondition: 'Cablers accidentally link two Leaf switches directly as transit links in a Spine-Leaf fabric instead of terminating every uplink on a Spine (see Part 2).',
          behavior: 'East-west traffic violates the deterministic two-hop Leaf-Spine-Leaf guarantee, creating unpredictable latency, asymmetric ECMP saturation, or accidental Layer 2 loops if run unrouted.',
          remediation: 'Remove non-standard Leaf-to-Leaf links (leaving only validated dual-homing peer links if required) and confirm every Leaf uplinks uniformly to every Spine.',
          relatedProtocol: 'Spine-Leaf ECMP (Part 2)',
        },
        {
          title: 'Hypervisor vSwitch VLAN or VRF Isolation Blackhole',
          triggerCondition: 'A VM `vNIC` is attached to the wrong `vSwitch` port-group VLAN, or a router interface sits inside a separate VRF from the global routing table (see Part 4).',
          behavior: 'The VM or host shows healthy link state and local traffic works, yet frames vanish at the uplink trunk (missing VLAN allow) or fail Layer 3 lookup because the global RIB does not contain VRF routes.',
          remediation: 'Verify `vSwitch` port-group VLAN IDs match physical switch trunk allowed VLANs, and check VRF-scoped tables (`show ip route vrf <name>`).',
          relatedProtocol: 'Virtualization / VRF (Part 4)',
        },
      ],
      keyTakeaways: [
        'Combine bottom-up Layer 1–4 verification with divide-and-conquer pings to isolate network faults quickly.',
        'Distinguish `Incomplete` ARP failures, silent `NGFW` drops, and host-generated TCP `RST` rejections.',
        'Keep stateful firewall paths symmetric, Spine-Leaf uplinks uniform, and `vSwitch` VLANs aligned with physical trunks.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-arch-show-version',
      title: 'Inspect Platform, IOS-XE Version & Hardware Resources',
      mode: 'Privileged EXEC',
      syntax: 'show version',
      purpose:
        'Confirm device model, IOS-XE release, uptime, configuration register, memory, and interface inventory during initial discovery or triage.',
      exampleConfig: 'CORE-SW1# show version',
      sampleOutput: `Cisco IOS XE Software, Version 17.09.04a
Cisco IOS Software [Cupertino], Catalyst L3 Switch Software (CAT9K_IOSXE)
CORE-SW1 uptime is 4 weeks, 2 days, 11 hours, 18 minutes
cisco C9300-48P (X86) processor with 1326451K/6147K bytes of memory.
48 Gigabit Ethernet interfaces
4 Ten Gigabit Ethernet interfaces
Configuration register is 0x102`,
      annotations: [
        { token: 'Version 17.09.04a', explanation: 'Exact Cisco IOS-XE train running on the platform.' },
        { token: 'C9300-48P', explanation: 'Hardware model; `P` denotes PoE+ capable 48-port Catalyst 9300 access/dist switch.' },
        { token: '0x102', explanation: 'Standard configuration register directing normal boot from flash and startup-config.' },
      ],
    },
    {
      id: 'cmd-ccna-arch-show-inventory',
      title: 'View Chassis, Modules & Pluggable Optics Serial Numbers',
      mode: 'Privileged EXEC',
      syntax: 'show inventory',
      purpose:
        'Display Product IDs (PIDs), hardware descriptions, and serial numbers for chassis, power supplies, stack modules, and SFP transceivers.',
      exampleConfig: 'CORE-SW1# show inventory',
      sampleOutput: `NAME: "Switch 1", DESCR: "Catalyst 9300 48-port PoE+"
PID: C9300-48P        , VID: V04  , SN: FCW2341G0AB

NAME: "Switch 1 - Power Supply A", DESCR: "715W AC Config 1 Power Supply"
PID: PWR-C1-715WAC-P  , VID: V01  , SN: DCC2339A12Z

NAME: "Te1/1/1", DESCR: "SFP-10Gbase-SR"
PID: SFP-10G-SR       , VID: V03  , SN: AVD2322G44Q`,
      annotations: [
        { token: 'PID: C9300-48P', explanation: 'Orderable Cisco Product ID confirming exact switch SKU.' },
        { token: 'PWR-C1-715WAC-P', explanation: 'Installed PoE power supply wattage determining available budget for PDs.' },
        { token: 'SFP-10G-SR', explanation: 'Confirms a 10G multimode short-reach optical transceiver is seated in `Te1/1/1`.' },
      ],
    },
    {
      id: 'cmd-ccna-arch-show-ip-int-brief',
      title: 'Summarize Layer 3 Interfaces & Status Codes',
      mode: 'Privileged EXEC',
      syntax: 'show ip interface brief',
      purpose:
        'Get a compact table of every routed interface and SVI with its IPv4 address, Layer 1 Status, and Layer 2 Protocol state.',
      exampleConfig: 'R1# show ip interface brief',
      sampleOutput: `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   203.0.113.2     YES NVRAM  up                    up
GigabitEthernet0/0/1   10.10.20.1      YES manual up                    up
GigabitEthernet0/0/2   unassigned      YES unset  administratively down down
Loopback0              10.255.0.1      YES manual up                    up`,
      annotations: [
        { token: 'Status', explanation: 'Layer 1 physical state (`up`, `down`, or `administratively down`).' },
        { token: 'Protocol', explanation: 'Layer 2 data-link framing state (must be `up` alongside Status to forward packets).' },
        { token: 'Loopback0', explanation: 'Virtual software interface remaining `up/up` independent of physical cables.' },
      ],
    },
    {
      id: 'cmd-ccna-arch-show-arp',
      title: 'Verify IPv4-to-MAC Resolution Table',
      mode: 'Privileged EXEC',
      syntax: 'show arp [interface <int> | <ip-address>]',
      purpose:
        'Inspect resolved local-link IPv4-to-MAC mappings, aging timers, and `Incomplete` entries blocking Layer 2 encapsulation.',
      exampleConfig: 'R1# show arp',
      sampleOutput: `Protocol  Address          Age (min)  Hardware Addr   Type   Interface
Internet  10.10.20.1              -   001c.0e87.7800  ARPA   GigabitEthernet0/0/1
Internet  10.10.20.10            14   0050.569a.3c11  ARPA   GigabitEthernet0/0/1
Internet  10.10.20.55             0   Incomplete      ARPA`,
      annotations: [
        { token: 'Age (min) -', explanation: 'Dash indicates the router’s own local interface IP/MAC entry (never ages out).' },
        { token: 'ARPA', explanation: 'Standard Ethernet II ARP encapsulation matching EtherType `0x0806`.' },
        { token: 'Incomplete', explanation: 'ARP Request sent with no Reply yet; check VLAN, host firewall, or IP typo.' },
      ],
    },
    {
      id: 'cmd-ccna-arch-show-tcp-brief',
      title: 'Inspect Active TCP Control-Plane Sessions',
      mode: 'Privileged EXEC',
      syntax: 'show tcp brief [all]',
      purpose:
        'List active or listening TCP sockets (such as SSH, BGP, or HTTP management) terminated directly on the IOS-XE device.',
      exampleConfig: 'R1# show tcp brief',
      sampleOutput: `TCB       Local Address               Foreign Address             (state)
67B4A210  10.10.20.1.22               10.10.20.10.51422           ESTAB
67B4D908  203.0.113.2.179             203.0.113.1.48210           ESTAB`,
      annotations: [
        { token: 'TCB', explanation: 'Transmission Control Block memory pointer identifying the socket in IOS-XE.' },
        { token: '10.10.20.1.22', explanation: 'Local IP and TCP destination port (`22` = SSH).' },
        { token: 'ESTAB', explanation: 'TCP three-way handshake completed; active bidirectional byte stream open.' },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-cabling-interfaces-switching',
      targetTitle: 'Physical Media, Cabling, PoE, Interface Diagnostics & Ethernet Switching',
      relationship: 'depends-on',
      explanation:
        'Ethernet II frames, PoE power delivery, and ARP broadcasts rely directly on healthy copper/fiber cabling, negotiated duplex, and switch MAC learning.',
      examScenario:
        'A router shows an `Incomplete` ARP entry and unreachable gateway until a fiber polarity swap or duplex mismatch on the access link is resolved.',
    },
    {
      targetTopicId: 'ccna-vlans-trunking',
      targetTitle: 'VLANs, 802.1Q Trunking & Inter-VLAN Routing',
      relationship: 'interacts-with',
      explanation:
        'Campus Layer 2 and Layer 3 switches segment Ethernet II broadcast domains into VLANs and route between them using SVIs with EtherType `0x8100` trunks.',
      examScenario:
        'Placing an endpoint in the wrong VLAN prevents its broadcast ARP Request from reaching the intended distribution-switch SVI gateway.',
    },
    {
      targetTopicId: 'ccna-routing-table-static',
      targetTitle: 'IP Routing Table & Static Routing',
      relationship: 'transports',
      explanation:
        'Routers and Layer 3 switches preserve end-to-end IPv4/IPv6 headers while rewriting Ethernet II MAC addresses hop by hop using longest-match routing lookups.',
      examScenario:
        'When sending to a remote subnet, the client ARPs only for its default gateway IP; each downstream router then ARPs for the next hop along the route.',
    },
    {
      targetTopicId: 'ccna-sdn-controller-architectures',
      targetTitle: 'SDN & Controller-Based Architectures',
      relationship: 'monitors',
      explanation:
        'Cisco Catalyst Center and `WLC` controllers separate centralized control/management planes from device data planes across wired and wireless campus gear.',
      examScenario:
        'Choosing between autonomous CLI management and controller-based orchestration determines how APs join over `CAPWAP` and how campus policies scale.',
    },
  ],
  labGuide: {
    title: 'Validating Campus Roles, Encapsulation, ARP & TCP/UDP Reachability',
    estimatedMinutes: 30,
    difficulty: 'Foundational',
    topologyPresetId: 'ccna-campus-core',
    objectives: [
      'Inspect hardware inventory, IOS-XE version, and interface `up/up` state across router and switch roles.',
      'Observe Ethernet II encapsulation and ARP broadcast/unicast resolution between a client and default gateway.',
      'Verify TCP port `22` (SSH) three-way handshake state and distinguish ICMP reachability from closed TCP ports.',
    ],
    devices: [
      {
        name: 'EDGE-R1',
        role: 'WAN Edge Router & Gateway',
        platform: 'Cisco IOS-XE C8000v',
        interfaces: ['Gi1 (203.0.113.2/30)', 'Gi2 (10.10.20.1/24)'],
      },
      {
        name: 'ACCESS-SW1',
        role: 'Layer 2 PoE Access Switch',
        platform: 'Cisco IOS-XE Catalyst 9300',
        interfaces: ['Gi1/0/1 (to PC1)', 'Gi1/0/24 (uplink to EDGE-R1)'],
      },
      {
        name: 'PC1',
        role: 'User Endpoint',
        platform: 'Linux Client',
        interfaces: ['eth0 (10.10.20.10/24, gw 10.10.20.1)'],
      },
      {
        name: 'SRV1',
        role: 'Management / DNS Server',
        platform: 'Linux Server',
        interfaces: ['eth0 (203.0.113.1/30)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inventory & Interface Baseline',
        instruction:
          'Verify model, IOS-XE software, installed SFPs, and Layer 1/Layer 2 states on EDGE-R1 and ACCESS-SW1.',
        cliHint: 'show version / show inventory / show ip interface brief',
        verificationCommand: 'show ip interface brief',
        expectedResult:
          'EDGE-R1 Gi1 and Gi2 show `up / up` with assigned IPv4 addresses matching the subnet design.',
      },
      {
        stepNumber: 2,
        title: 'Trigger & Inspect ARP Resolution',
        instruction:
          'Clear ARP cache on EDGE-R1, ping 10.10.20.10 from EDGE-R1 (or ping 10.10.20.1 from PC1), and capture Ethernet II + ARP frames.',
        cliHint: 'clear arp-cache',
        verificationCommand: 'show arp',
        expectedResult:
          'Packet capture displays a 28-byte ARP Request (`OPER 1`, dst `FF:FF:FF:FF:FF:FF`, padded to 64B frame) followed by a unicast ARP Reply (`OPER 2`).',
      },
      {
        stepNumber: 3,
        title: 'Verify TCP Session vs. UDP Service',
        instruction:
          'Initiate an SSH session from PC1 to EDGE-R1 (`10.10.20.1`, TCP port `22`) and verify the active socket state.',
        cliHint: 'ssh admin@10.10.20.1',
        verificationCommand: 'show tcp brief',
        expectedResult:
          'EDGE-R1 lists `10.10.20.1.22` paired with PC1’s ephemeral port in `ESTAB` state after `SYN`/`SYN-ACK`/`ACK`.',
      },
      {
        stepNumber: 4,
        title: 'Test Remote Gateway ARP Behavior',
        instruction:
          'From PC1, ping SRV1 (`203.0.113.1`) while examining the Ethernet II Destination MAC leaving PC1.',
        cliHint: 'ping 203.0.113.1',
        verificationCommand: 'arp -n (on PC1)',
        expectedResult:
          'PC1 uses EDGE-R1’s MAC address (`001c.0e87.7800`) as the Ethernet II destination even though the IP packet destination is `203.0.113.1`.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom: 'PC1 cannot reach SRV1 (`203.0.113.1`), and `show arp` on EDGE-R1 shows `Incomplete` for `10.10.20.10`.',
        rootCause: 'PC1’s switch port is assigned to the wrong VLAN or PC1 has a mistyped subnet mask/IP outside `10.10.20.0/24`.',
        fix: 'Correct the access-port VLAN assignment and confirm PC1’s IPv4 address, mask, and gateway.',
      },
      {
        symptom: 'ICMP ping from PC1 to `10.10.20.1` succeeds, but SSH returns `Connection refused` immediately.',
        rootCause: 'EDGE-R1 is reachable at Layer 1–3, but SSH is disabled or VTY `transport input` excludes SSH, sending a TCP `RST`.',
        fix: 'Enable SSHv2 with crypto keys and apply `transport input ssh` under `line vty 0 4`.',
      },
      {
        symptom: 'A newly mounted lightweight AP powers on via PoE but never joins the Catalyst 9800 WLC.',
        rootCause: 'An ACL or firewall between the access VLAN and WLC blocks `CAPWAP` UDP ports `5246`/`5247` or Option `43` discovery is missing.',
        fix: 'Permit UDP `5246` and `5247` bidirectionally and configure DHCP Option `43` or DNS `CISCO-CAPWAP-CONTROLLER`.',
      },
    ],
  },
};
