import type { Topic } from '@/types/curriculum';

export const ccnaSecurityThreatsAaaVpnTopic: Topic = {
  id: 'ccna-security-threats-aaa-vpn',
  certId: 'ccna-200-301',
  domainId: 'ccna-d5',
  blueprintCode: '5.1',
  title: 'Security Concepts, Hardening, MFA, AAA & IPsec VPNs',
  subtitle:
    'CIA Triad, Network Attack Taxonomy, Physical & User Awareness Programs, Type 8/9 Scrypt Hardening, MFA, TACACS+/RADIUS AAA & IPsec ESP VPNs',
  summary:
    'Master CCNA Domain 5 foundational security concepts on Cisco IOS-XE: threats, vulnerabilities, exploits, and mitigations; security awareness training and physical access controls; local device hardening with Type 8/9 scrypt hashes, banners, and exec timeouts; password policies and MFA alternatives; AAA operations comparing TACACS+ (TCP 49) versus RADIUS (UDP 1812/1813) down to wire headers; and Site-to-Site IPsec ESP (Protocol 50) versus Remote Access SSL/TLS VPNs.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 65,
  protocolTags: ['Security', 'AAA', 'Troubleshooting', 'Fundamentals'],
  rfcReferences: [
    'RFC 8907',
    'RFC 2865',
    'RFC 2866',
    'RFC 4301',
    'RFC 4303',
    'RFC 7296',
    'RFC 7914',
    'RFC 8446',
  ],
  officialDocs: [
    {
      title: 'Security Configuration Guide: Access Control & AAA, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/sec_usr_aaa/configuration/xe-17/sec-usr-aaa-xe-17-book.html',
      note: 'Covers `aaa new-model`, TACACS+/RADIUS server definitions, method lists, and local fallback behavior.',
    },
    {
      title: 'Security Configuration Guide: Secure Connectivity (IPsec), Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/sec_conn_ikevpn/configuration/xe-17/sec-ike-for-ipsec-vpns-xe-17-book.html',
      note: 'Reference for Site-to-Site IPsec VPNs, IKEv1/IKEv2 security associations, and ESP transform sets.',
    },
    {
      title: 'RFC 4303 — IP Encapsulating Security Payload (ESP)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc4303',
      note: 'Defines SPI, Sequence Number, encrypted payload, padding, Next Header, and ICV fields for IP Protocol 50.',
    },
    {
      title: 'RFC 8907 — The Terminal Access Controller Access-Control System Plus (TACACS+)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc8907',
      note: 'Specifies the 12-byte TACACS+ TCP 49 header, flags, and full-body encryption.',
    },
    {
      title: 'RFC 2865 — Remote Authentication Dial In User Service (RADIUS)',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc2865',
      note: 'Defines the 20-byte RADIUS UDP 1812 header, Authenticator, and Attribute-Value Pairs.',
    },
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Domain 5.1 (threats), 5.2 (security programs), 5.3 (device access), 5.4 (password policies/MFA), 5.5 (VPNs), and 5.8 (AAA).',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Branch / WAN Edge Router (Catalyst 8000 / ISR 4000)',
      roleInDomain: 'Terminates Site-to-Site IPsec ESP tunnels toward headquarters and enforces hardened local console/VTY login policies.',
      protocolExchange: 'Negotiates IKE (`UDP 500`/`4500`), encrypts LAN-to-LAN traffic via ESP (`IP 50`), and sends TACACS+ (`TCP 49`) admin requests.',
      failureImpact: 'A Phase 1/2 mismatch or blocked `UDP 500`/`IP 50` drops branch-to-HQ VPN traffic while missing local fallback locks out admins.',
    },
    {
      equipmentType: 'HQ Firewall / VPN Headend (Cisco Secure Firewall)',
      roleInDomain: 'Acts as the central aggregator for both Site-to-Site IPsec tunnels and Remote Access SSL/TLS or IPsec VPN clients.',
      protocolExchange: 'Terminates remote user TLS (`TCP 443`) and IPsec (`UDP 4500`) sessions and checks user credentials/MFA against AAA.',
      failureImpact: 'Exhausting VPN pool addresses or misconfiguring split-tunnel ACLs blocks remote employees from reaching internal servers.',
    },
    {
      equipmentType: 'Identity Services Engine (ISE / AAA Server)',
      roleInDomain: 'Centralizes authentication, authorization, and accounting for both CLI device administrators and endpoint network access.',
      protocolExchange: 'Serves TACACS+ (`TCP 49`) for router/switch CLI administration and RADIUS (`UDP 1812`/`1813`) for 802.1X, Wi-Fi, and VPN logins.',
      failureImpact: 'Shared secret mismatch or server outage triggers authentication failures unless local fallback accounts and reachable backup servers exist.',
    },
    {
      equipmentType: 'Hardened Campus Switch (Catalyst 9200/9300)',
      roleInDomain: 'Enforces Type 9 scrypt secrets, legal banners, exec timeouts, and locked wiring-closet physical access controls.',
      protocolExchange: 'Authenticates admins via TACACS+ (`TCP 49`) over SSHv2 and forwards RADIUS (`UDP 1812`/`1813`) endpoint sessions to ISE.',
      failureImpact: 'Leaving console ports unlocked, `enable password` Type 7 exposed, or `exec-timeout 0 0` open allows unauthorized privilege escalation.',
    },
  ],
  prerequisites: ['ccna-network-architectures', 'ccna-snmp-syslog-qos-mgmt'],
  relatedTopicIds: [
    'ccna-snmp-syslog-qos-mgmt',
    'ccna-ipv4-acls',
    'ccna-layer2-wireless-security',
    'ccna-nat-pat',
  ],
  sections: [
    {
      id: 'ccna-security-threats-aaa-vpn-s1',
      heading: 'Threats, Vulnerabilities & Security Program Elements',
      summary:
        'Apply the CIA triad to classify threats, vulnerabilities, exploits, network attacks, user awareness training, and physical security controls.',
      content: [
        'Effective network defense starts with understanding what you are protecting and how adversaries attack it. This part establishes the Confidentiality-Integrity-Availability (CIA) triad, defines core risk terminology, maps common network attacks to technical mitigations, and explains why human awareness and physical access controls matter as much as cryptographic controls.',
      ],
      equipmentDiagram: {
        id: 'ccna-sec-aaa-vpn-diagram',
        title: 'Enterprise Security Edge, AAA & VPN Architecture',
        caption: 'Site-to-Site IPsec connects branch routers to HQ, remote users authenticate over SSL/TLS or IPsec with MFA, and ISE handles TACACS+ and RADIUS.',
        nodes: [
          { id: 'remote', label: 'Remote User', role: 'Secure Client + MFA', x: 78, y: 48, tone: 'cyan' },
          { id: 'branch', label: 'Branch Router', role: 'Site-to-Site IPsec Peer', x: 78, y: 212, tone: 'blue' },
          { id: 'fw', label: 'HQ Firewall / VPN', role: 'IPsec & TLS Headend', x: 285, y: 130, tone: 'rose' },
          { id: 'core', label: 'Core Switch', role: 'Hardened AAA Client', x: 465, y: 130, tone: 'emerald' },
          { id: 'ise', label: 'ISE / AAA Server', role: 'TACACS+ & RADIUS', x: 602, y: 48, tone: 'amber' },
          { id: 'lan', label: 'Internal Servers', role: 'Protected Assets', x: 602, y: 212, tone: 'violet' },
        ],
        links: [
          { fromId: 'remote', toId: 'fw', label: 'TLS / IPsec', protocol: 'TCP 443 / UDP 4500', bidirectional: true },
          { fromId: 'branch', toId: 'fw', label: 'ESP Tunnel', protocol: 'IP 50 / UDP 500', bidirectional: true },
          { fromId: 'fw', toId: 'core', label: 'Decrypted LAN', protocol: 'IPv4 / VLAN', bidirectional: true },
          { fromId: 'core', toId: 'ise', label: 'Admin / 802.1X', protocol: 'TCP 49 / UDP 1812', bidirectional: true },
          { fromId: 'core', toId: 'lan', label: 'Authorized Data', protocol: 'TCP / UDP', bidirectional: true },
        ],
      },
      lessons: [
        {
          id: 'ccna-security-threats-aaa-vpn-s1-l1',
          heading: 'CIA Triad, Threats, Vulnerabilities & Exploits',
          summary: 'Define Confidentiality, Integrity, and Availability alongside threat, vulnerability, exploit, risk, and defense in depth.',
          content: [
            'Information security programs protect three foundational goals known as the CIA triad. Confidentiality keeps data private so only authorized parties can read it (via encryption and access control). Integrity guarantees data has not been altered in transit or at rest (via hashing and HMAC digests). Availability ensures systems and links remain accessible to legitimate users (via redundancy, QoS, and DDoS protection).',
            'Risk assessment separates four distinct terms. A vulnerability is a weakness in software, configuration, or process (such as plaintext Telnet or an unpatched OS). A threat is any potential danger capable of harming an asset (an attacker, ransomware, or power failure). An exploit is the specific technique or code that leverages a vulnerability to realize a threat. A mitigation reduces likelihood or impact through layered defense in depth.',
          ],
          comparisonTable: {
            headers: ['Term', 'Definition', 'Concrete Network Example'],
            rows: [
              ['Confidentiality', 'Preventing unauthorized disclosure of data', 'Encrypting CLI traffic with SSHv2 and payloads with IPsec AES'],
              ['Integrity', 'Preventing undetected modification of data', 'Validating packet authenticity with HMAC-SHA-256'],
              ['Availability', 'Ensuring timely, reliable access to resources', 'Redundant uplinks, FHRP failover, and DDoS rate limiting'],
              ['Vulnerability', 'A flaw or weakness in design, code, or config', 'Default SNMP `public` string or unpatched IOS-XE service'],
              ['Threat', 'Potential source of unauthorized harm', 'External botnet operator or malicious insider'],
              ['Exploit', 'Method or tool abusing a specific vulnerability', 'Sending crafted packets to crash a vulnerable daemon'],
              ['Mitigation', 'Countermeasure lowering risk or blast radius', 'Disabling unused ports, patching firmware, and least privilege'],
            ],
          },
          keyTakeaways: [
            'CIA stands for Confidentiality (privacy), Integrity (tamper detection), and Availability (uptime).',
            'A threat leverages an exploit against a vulnerability; mitigations reduce exposure using layered defense in depth.',
          ],
        },
        {
          id: 'ccna-security-threats-aaa-vpn-s1-l2',
          heading: 'Common Network Attacks & Mitigations',
          summary: 'Identify reconnaissance, phishing, social engineering, DoS/DDoS, MitM, spoofing, and malware categories with concrete defenses.',
          content: [
            'Most breaches follow recognizable attack phases beginning with reconnaissance (port scans, DNS queries, ping sweeps) or human manipulation through social engineering and phishing (mass emails, targeted spear-phishing, voice vishing, or SMS smishing). Attackers also deploy malware such as viruses (attach to files, need user action), worms (self-propagate across networks), Trojans (disguised malicious apps), ransomware (encrypts data for extortion), and spyware.',
            'Active network attacks target protocol trust directly. Denial-of-Service (DoS) and Distributed DoS (DDoS) flood links or CPU queues to exhaust availability. Man-in-the-Middle (MitM, or on-path) and spoofing attacks impersonate legitimate IP addresses, MAC addresses, ARP replies, or rogue DHCP servers to intercept or manipulate traffic. Layer 2 mitigations such as Dynamic ARP Inspection, DHCP Snooping, and ACLs neutralize spoofing inside the campus.',
          ],
          comparisonTable: {
            headers: ['Attack Category', 'Primary CIA Target', 'Mechanism', 'Key Mitigation'],
            rows: [
              ['Reconnaissance', 'Confidentiality', 'Port scanning, CDP/SNMP probing, banner grabbing', 'Firewalls, ACLs, disable unused services/CDP on edge'],
              ['Phishing / Social Eng.', 'Confidentiality / Integrity', 'Tricking users into revealing passwords or opening malware', 'User awareness training, email filtering, MFA'],
              ['DoS / DDoS', 'Availability', 'Volumetric or protocol floods exhausting bandwidth/CPU', 'Rate limiting, policing, upstream scrubbing, redundancy'],
              ['MitM / On-Path', 'Confidentiality / Integrity', 'Intercepting and relaying traffic between two peers', 'TLS/SSHv2/IPsec encryption, DAI, certificate validation'],
              ['IP / ARP / DHCP Spoofing', 'Integrity / Availability', 'Forging source IP, ARP replies, or DHCP leases', 'DHCP Snooping, DAI, IPSG, ingress anti-spoof ACLs'],
              ['Malware (Virus/Worm/Ransomware)', 'All three', 'Host infection, lateral worm spread, or data encryption', 'Patching, EDR/antivirus, segmentation, offline backups'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Worms vs. Viruses vs. Trojans',
            body: 'A virus attaches to a legitimate file and requires human execution to spread. A worm self-replicates over the network without user interaction. A Trojan masquerades as harmless software to hide malicious payloads inside.',
          },
          keyTakeaways: [
            'Social engineering and phishing exploit human behavior, making MFA and ongoing training essential even with strong firewalls.',
            'DoS/DDoS targets Availability; encryption defeats passive eavesdropping and exposes active MitM tampering.',
            'Network segmentation, patching, and offline immutable backups limit worm propagation and ransomware blast radius.',
          ],
        },
        {
          id: 'ccna-security-threats-aaa-vpn-s1-l3',
          heading: 'Security Program Elements & Physical Access Controls',
          summary: 'Combine user awareness, security training, written policies, and physical access barriers to protect wiring closets and data centers.',
          content: [
            'Technical controls fail quickly if employees click phishing links, reuse corporate passwords, or hold doors open for strangers. A formal security program pairs written policies (acceptable use, password standards, change management, incident response) with recurring user awareness training and simulated phishing exercises so staff know how to verify requests and report anomalies immediately.',
            'Physical access controls protect hardware directly because an attacker holding a console cable can bypass remote ACLs and trigger password recovery. Layered physical defenses start at the facility perimeter (fences, CCTV, security guards), control entry via badge readers, biometrics, and mantraps (preventing tailgating), and lock wiring closets and server racks with cable locks, door-contact alarms, and fire/HVAC environmental sensors.',
          ],
          comparisonTable: {
            headers: ['Program Pillar', 'Examples', 'Risk Addressed'],
            rows: [
              ['User Awareness & Training', 'Onboarding briefings, simulated phishing tests, clean-desk drills', 'Phishing, USB drops, weak passwords, tailgating'],
              ['Administrative Policies', 'Acceptable Use, Least Privilege, Incident Response, Change Control', 'Inconsistent configs, slow breach containment'],
              ['Physical Access Controls', 'Mantraps, badge readers, biometrics, CCTV, locked racks, cable locks', 'Hardware theft, rogue taps, physical console resets'],
              ['Environmental Controls', 'UPS/generators, precision HVAC, water-leak and fire suppression', 'Downtime from power outages, heat, or fire'],
            ],
          },
          keyTakeaways: [
            'Security programs unite people (awareness training), process (policies and incident response), and technology.',
            'Mantraps prevent tailgating; locked wiring closets and racks block unauthorized console-cable password recovery.',
          ],
        },
      ],
      keyTakeaways: [
        'Classify every control and attack by Confidentiality, Integrity, or Availability impact.',
        'Distinguish vulnerabilities (weaknesses), threats (potential dangers), exploits (attack methods), and mitigations (defenses).',
        'Pair technical encryption and filtering with recurring user awareness training and locked physical access controls.',
      ],
    },
    {
      id: 'ccna-security-threats-aaa-vpn-s2',
      heading: 'Device Hardening, Password Types & Authentication Alternatives',
      summary:
        'Secure Cisco IOS-XE local access with Type 8/9 scrypt hashes, legal banners, exec timeouts, lockout policies, and MFA alternatives.',
      content: [
        'Every router and switch needs hardened local credentials and line restrictions—both as a primary defense in small networks and as a resilient fallback if central AAA servers fail. This part compares IOS-XE password encoding types, explains console/VTY timeouts and banners, and surveys modern password policies plus multi-factor authentication (MFA) alternatives.',
      ],
      lessons: [
        {
          id: 'ccna-security-threats-aaa-vpn-s2-l1',
          heading: 'Local Passwords, Type 8/9 Hashes & Password Encryption',
          summary: 'Choose Type 9 scrypt or Type 8 PBKDF2-SHA-256 secrets and avoid treating reversible Type 7 obfuscation as real encryption.',
          content: [
            'Cisco IOS-XE stores privileged EXEC access passwords using either legacy `enable password` (plaintext Type `0` or weak Vigenère Type `7`) or `enable secret` (salted one-way cryptographic hash). Whenever both commands exist in a configuration, `enable secret` always takes precedence and ignores `enable password`.',
            'Issuing `service password-encryption` converts plaintext Type `0` passwords (such as `line` passwords or `username ... password`) into Type `7` strings, which anyone can reverse instantaneously with free decoders. It does not touch already-hashed secrets. Modern IOS-XE deployments mandate `enable algorithm-type scrypt secret <pass>` (Type `9`, memory-hard KDF) or `sha256` (Type `8`, PBKDF2-SHA-256) for both `enable` and local `username` accounts.',
          ],
          comparisonTable: {
            headers: ['Type Code', 'Algorithm', 'Command Example', 'Security Strength'],
            rows: [
              ['`0`', 'Cleartext (unencrypted)', '`enable password ...` / `username ... password 0`', 'None — readable directly in running-config'],
              ['`7`', 'Reversible Vigenère cipher', '`service password-encryption`', 'Obscurity only — trivially decoded in milliseconds'],
              ['`4`', 'SHA-256 (deprecated)', 'Legacy IOS 15.3(1)T', 'Deprecated due to implementation weakness'],
              ['`5`', 'Salted MD5 hash', 'Legacy `enable secret <pass>`', 'Weak against modern GPU cracking; upgrade to `8` or `9`'],
              ['`8`', 'PBKDF2-SHA-256 (salted)', '`enable algorithm-type sha256 secret <pass>`', 'Strong iterated cryptographic hash'],
              ['`9`', 'scrypt (salted, memory-hard)', '`enable algorithm-type scrypt secret <pass>`', 'Strongest IOS-XE standard; resists GPU/ASIC cracking'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Type 7 Is Not Strong Encryption',
            body: '`service password-encryption` hides shoulder-surfing plaintext by producing Type `7` strings, which are trivially reversible. Always use `secret` with `algorithm-type scrypt` (Type `9`) or `sha256` (Type `8`).',
          },
          keyTakeaways: [
            '`enable secret` overrides `enable password` whenever both are configured.',
            'Type `9` (`scrypt`) is the strongest IOS-XE hash; Type `8` (`PBKDF2-SHA-256`) is also strong; Type `7` is reversible obfuscation.',
            'Apply `algorithm-type scrypt secret` to both `enable` and local `username` entries.',
          ],
        },
        {
          id: 'ccna-security-threats-aaa-vpn-s2-l2',
          heading: 'Line Hardening, Banners & Session Timeouts',
          summary: 'Protect console, auxiliary, and VTY lines with exec timeouts, local or AAA login, legal banners, and minimal attack surface.',
          content: [
            'Leaving an authenticated console or SSH session open invites unauthorized changes from anyone walking past a terminal. The `exec-timeout <minutes> <seconds>` command disconnects idle lines automatically (IOS-XE defaults to `10 0`, ten minutes; setting `0 0` disables timeout and creates a security risk). Always apply `login local` (or AAA in Part 3) on `line con 0` and `line vty 0 15`, and disable unused auxiliary ports (`no exec` / `transport input none`).',
            'Cisco IOS-XE supports three legal warning banners: `banner motd` (shown first before login), `banner login` (shown before credentials prompt), and `banner exec` (shown after login succeeds). For legal enforceability against intruders, state clearly that unauthorized access is prohibited and sessions are monitored—never print welcoming language, hostnames, or OS version numbers that aid reconnaissance.',
          ],
          comparisonTable: {
            headers: ['Banner Type', 'When Displayed', 'Recommended Content'],
            rows: [
              ['`banner motd`', 'First, before login prompt on console/VTY', 'Brief legal warning and scheduled maintenance notice'],
              ['`banner login`', 'After MOTD, immediately before authentication', 'Authorized-use-only statement (no Welcome text)'],
              ['`banner exec`', 'After successful login, entering EXEC mode', 'Operational policy reminder or change-ticket notice'],
            ],
          },
          keyTakeaways: [
            'Keep `exec-timeout` enabled (e.g., `10 0` or `5 0`) on console and VTY lines; avoid `exec-timeout 0 0` in production.',
            'Use legal warning banners without welcoming text or device model/IOS clues.',
            'Disable unnecessary services (`no ip http server`, `no cdp run` on untrusted WAN ports) to shrink the attack surface.',
          ],
        },
        {
          id: 'ccna-security-threats-aaa-vpn-s2-l3',
          heading: 'Password Policies, Complexity & Password Alternatives (MFA)',
          summary: 'Enforce minimum length, brute-force lockouts, and modern passwordless or multi-factor authentication methods.',
          content: [
            'Strong password policies combine length (typically 12–16+ characters), complexity (avoiding dictionary words or reused strings), timely rotation upon compromise, and brute-force lockout protection. On Cisco IOS-XE, `security passwords min-length 12` rejects short passwords globally, while `login block-for 120 attempts 3 within 60` places the device in quiet mode for 120 seconds after three failed logins within one minute (always pair with `login quiet-mode access-class` so admins can still recover).',
            'Because passwords remain vulnerable to phishing and credential stuffing, enterprises increasingly deploy Multi-Factor Authentication (MFA) and password alternatives. True MFA combines two or more distinct factor categories—never two passwords. Stronger alternatives replace or supplement static passwords using X.509 digital certificates, hardware FIDO2/U2F keys, smart cards, time-based one-time passcodes (TOTP), biometrics, and federated Single Sign-On (SSO).',
          ],
          comparisonTable: {
            headers: ['MFA Factor Category', 'Meaning', 'Common Examples'],
            rows: [
              ['Knowledge', 'Something you know', 'Passphrase, PIN, security answer (alone = single-factor)'],
              ['Possession', 'Something you have', 'FIDO2 hardware key, smart card, phone TOTP app, push token'],
              ['Inherence', 'Something you are', 'Fingerprint, iris scan, facial geometry, voiceprint'],
              ['Certificate / Passwordless', 'Asymmetric cryptographic proof', 'Device/user X.509 client certificate (EAP-TLS), WebAuthn'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Quiet Mode Needs an Exception ACL',
            body: 'Before deploying `login block-for`, define `login quiet-mode access-class <acl>` permitting your trusted jump host subnet—otherwise an attacker guessing wrong usernames can lock out legitimate administrators during an outage.',
          },
          keyTakeaways: [
            'Enforce `security passwords min-length` and `login block-for` (with a quiet-mode admin ACL) to slow brute-force attacks.',
            'True MFA requires at least two different factor categories: knowledge, possession, and inherence.',
            'X.509 certificates, FIDO2 keys, biometrics, and SSO eliminate static password reuse and phishing risks.',
          ],
        },
      ],
      keyTakeaways: [
        'Prefer `algorithm-type scrypt` (Type `9`) over PBKDF2 (Type `8`), MD5 (Type `5`), and trivially reversible Type `7`.',
        'Harden console/VTY lines with `exec-timeout`, legal banners, `login local` or AAA, and brute-force lockout controls.',
        'Adopt MFA combining distinct factor categories plus X.509 certificates and biometrics where supported.',
      ],
    },
    {
      id: 'ccna-security-threats-aaa-vpn-s3',
      heading: 'AAA Architecture, TACACS+ & RADIUS',
      summary:
        'Design scalable Authentication, Authorization, and Accounting with Cisco IOS-XE method lists, compare TACACS+ versus RADIUS, and decode both wire headers.',
      content: [
        'Managing separate local usernames on hundreds of switches and routers does not scale and leaves no centralized audit trail. Authentication, Authorization, and Accounting (AAA) offloads identity decisions to central servers such as Cisco Identity Services Engine (ISE). This part covers IOS-XE AAA concepts, contrasts TACACS+ (`TCP 49`) with RADIUS (`UDP 1812/1813`), and inspects both RFC packet headers.',
      ],
      lessons: [
        {
          id: 'ccna-security-threats-aaa-vpn-s3-l1',
          heading: 'Authentication, Authorization & Accounting (AAA) Concepts',
          summary: 'Separate the three AAA functions, enable `aaa new-model`, and configure ordered fallback method lists.',
          content: [
            'AAA decomposes access control into three distinct questions. Authentication verifies identity (who are you?). Authorization determines permitted actions and privileges once authenticated (what can you execute or access, such as `privilege 15` versus show-only commands?). Accounting records session start, stop, executed CLI commands, and byte counters for compliance and forensics (what did you do and when?).',
            'On Cisco IOS-XE, `aaa new-model` enables the AAA framework globally and changes default line authentication behavior immediately. Administrators define method lists (either `default` applied automatically, or named lists applied per line) listing ordered methods left-to-right, such as `group tacacs+ local`. IOS-XE queries the next method in the list only when the prior server is unreachable—never when a user submits an invalid password.',
          ],
          sequence: [
            {
              label: 'Administrator Initiates SSHv2 or Console Login',
              detail: 'The network access device (NAD, e.g., switch or router) intercepts the connection and checks the bound AAA method list.',
            },
            {
              label: 'Authentication Query Sent to Primary Server Group',
              detail: 'IOS-XE prompts for credentials and forwards them to the configured TACACS+ or RADIUS server group.',
            },
            {
              label: 'Fallback Evaluation (Unreachable Only)',
              detail: 'If the server times out as unreachable, IOS-XE tries `local` (the router’s Type 9 database). An explicit `REJECT` stops evaluation immediately.',
            },
            {
              label: 'Authorization & Accounting Tracking',
              detail: 'After login succeeds, authorization enforces privilege levels or per-command rules while accounting logs session and command records.',
            },
          ],
          keyTakeaways: [
            'Authentication proves identity; Authorization enforces allowed commands/access; Accounting audits actions and timestamps.',
            'Fallback to `local` occurs only when the remote AAA server fails to respond, never on a wrong password.',
            'Always keep a tested `local` Type 9 account before activating `aaa new-model` to avoid remote or console lockouts.',
          ],
        },
        {
          id: 'ccna-security-threats-aaa-vpn-s3-l2',
          heading: 'TACACS+ (TCP 49) vs. RADIUS (UDP 1812/1813)',
          summary: 'Compare transport ports, encryption coverage, AAA separation, and ideal enterprise roles for TACACS+ and RADIUS.',
          content: [
            'Cisco devices support two dominant AAA protocols with fundamentally different designs. TACACS+ (RFC 8907) uses reliable `TCP 49`, encrypts the entire message body beyond its 12-byte header, and separates Authentication, Authorization, and Accounting into independent packet types. That separation enables granular per-command CLI authorization (for instance, letting Helpdesk run `show` commands while blocking `configure terminal`), making TACACS+ the standard for device administration.',
            'RADIUS (RFC 2865 and RFC 2866) uses connectionless `UDP 1812` (authentication/authorization) and `UDP 1813` (accounting; legacy systems used `UDP 1645`/`1646`). Classic RADIUS encrypts only the password attribute (`User-Password`) while leaving other Attribute-Value Pairs (AVPs) in cleartext, and combines authentication with authorization in one `Access-Accept` exchange. Because RADIUS scales efficiently and integrates natively with EAP/802.1X, it dominates network access control for Wi-Fi, wired switchports, and VPN users.',
          ],
          comparisonTable: {
            headers: ['Feature', 'TACACS+ (RFC 8907)', 'RADIUS (RFC 2865 / 2866)'],
            rows: [
              ['Transport & Ports', '`TCP 49` (connection-oriented)', '`UDP 1812` auth/authz, `UDP 1813` acct (legacy `1645`/`1646`)'],
              ['Encryption Scope', 'Entire packet body after 12-byte header', 'Password attribute only (unless wrapped in TLS / RadSec)'],
              ['AAA Separation', 'Separate Auth, Authz, and Acct exchanges', 'Combines Auth and Authz in one `Access-Accept` reply'],
              ['Per-Command CLI Authz', 'Yes (full IOS-XE command-level control)', 'No (attribute/privilege-level oriented)'],
              ['Primary Enterprise Role', 'Router/switch/firewall device administration', '802.1X wired/wireless access, VPN user authentication'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'TACACS+ for Device Admin, RADIUS for Network Access',
            body: 'If a scenario asks for encrypted per-command auditing of network engineers running CLI commands on Catalyst switches, pick TACACS+ (`TCP 49`). For WPA2/WPA3-Enterprise Wi-Fi, 802.1X, or VPN endpoints, pick RADIUS (`UDP 1812`/`1813`).',
          },
          keyTakeaways: [
            'TACACS+ uses `TCP 49`, encrypts the entire body, separates AAA, and supports per-command CLI authorization.',
            'RADIUS uses `UDP 1812`/`1813` (legacy `1645`/`1646`), encrypts only the password AVP, and combines auth with authz.',
          ],
        },
        {
          id: 'ccna-security-threats-aaa-vpn-s3-l3',
          heading: 'TACACS+ Header (12 B) & RADIUS Header (20 B)',
          summary: 'Contrast every fixed-offset wire field in the 12-byte TACACS+ header and the 20-byte RADIUS header.',
          content: [
            'Inspecting wire headers explains why TACACS+ and RADIUS behave differently on the network. TACACS+ rides inside TCP port `49` and starts with a compact 12-byte unencrypted header containing `Version`, `Type` (1 Auth / 2 Authz / 3 Acct), `seq_no`, `flags`, `session_id`, and payload `length`. Only the bytes after offset `11` are obfuscated using the shared secret.',
            'RADIUS rides inside UDP port `1812` or `1813` and starts with a 20-byte fixed header: `Code`, `Identifier` (needed to match UDP replies without TCP session tracking), total packet `Length`, and a 16-byte `Authenticator`. Attribute-Value Pairs (`AVPs`) follow Byte `19` in Type-Length-Value format and carry VLAN assignments, session timeouts, and masked password bytes.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-tacacs-plus-header',
              title: 'TACACS+ Header (12 Bytes, RFC 8907)',
              subtitle: 'Fixed 12-byte plaintext header carried inside TCP port 49; full-body encrypted AAA payload follows Byte 11',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 (Protocol 6, TCP)',
                'TCP Header (20 B, dst port 49)',
                'TACACS+ Header (12 B, RFC 8907)',
              ],
              totalOverheadBytes: '12 bytes (fixed header; encrypted body follows)',
              fields: [
                {
                  name: 'Major Version',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 0–3',
                  valueExample: '0xC (12)',
                  description: 'Major protocol version (`0xC` decimal `12` identifies TACACS+).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Minor Version',
                  bits: '4 bits',
                  offset: 'Byte 0, bits 4–7',
                  valueExample: '0x0 (default)',
                  description: 'Minor version (`0x0` standard, `0x1` for CHAP/ARAP/extended authentication methods).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Type',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '1 (Auth) / 2 (Authz) / 3 (Acct)',
                  description: 'Independently separates AAA operations: `1`=Authentication, `2`=Authorization, and `3`=Accounting.',
                  colorTone: 'blue',
                },
                {
                  name: 'seq_no (Sequence Number)',
                  bits: '8 bits',
                  offset: 'Byte 2',
                  valueExample: '1 (client), 2 (server)',
                  description: 'Starts at `1` for each session and increments per message: client sends odd numbers, server sends even numbers.',
                  colorTone: 'cyan',
                },
                {
                  name: 'flags',
                  bits: '8 bits',
                  offset: 'Byte 3',
                  valueExample: '0x04 (encrypted, single-connect)',
                  description: 'Bitmask flags: `0x01` `TAC_PLUS_UNENCRYPTED_FLAG` (`0`=encrypted body, `1`=debug plaintext) and `0x04` `TAC_PLUS_SINGLE_CONNECT_FLAG` (multiplex multiple sessions on one TCP connection).',
                  colorTone: 'amber',
                },
                {
                  name: 'session_id',
                  bits: '32 bits',
                  offset: 'Bytes 4–7',
                  valueExample: '0x71A29F40',
                  description: 'Pseudo-random identifier that remains constant across all packets belonging to one AAA session.',
                  colorTone: 'violet',
                },
                {
                  name: 'length',
                  bits: '32 bits',
                  offset: 'Bytes 8–11',
                  valueExample: '48',
                  description: 'Length in octets of the encrypted TACACS+ body immediately following this 12-byte header (excludes header itself).',
                  colorTone: 'emerald',
                },
              ],
            },
            {
              id: 'ccna-radius-header',
              title: 'RADIUS Packet Header (20 Bytes, RFC 2865)',
              subtitle: 'Fixed 20-byte header over UDP 1812/1813; variable Attribute-Value Pairs (AVPs) follow Byte 19 (only password AVP obscured)',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 (Protocol 17, UDP)',
                'UDP Header (8 B, dst 1812 or 1813)',
                'RADIUS Header (20 B, RFC 2865)',
              ],
              totalOverheadBytes: '20 bytes (fixed header; Type-Length-Value AVPs follow)',
              fields: [
                {
                  name: 'Code',
                  bits: '8 bits',
                  offset: 'Byte 0',
                  valueExample: '1 (Access-Request)',
                  description: 'Packet type: `1`=Access-Request, `2`=Access-Accept, `3`=Access-Reject, `4`=Accounting-Request, `5`=Accounting-Response, `11`=Access-Challenge.',
                  colorTone: 'blue',
                },
                {
                  name: 'Identifier',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '0x2B (43)',
                  description: 'One-byte tag copied from request to reply so the NAD matches asynchronous UDP responses to pending requests.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Length',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '116',
                  description: 'Total packet length in octets (`20`–`4096`), covering both this 20-byte header and all trailing Attribute-Value Pairs (AVPs).',
                  colorTone: 'emerald',
                },
                {
                  name: 'Authenticator',
                  bits: '128 bits (16 B)',
                  offset: 'Bytes 4–19',
                  valueExample: '16-byte random / MD5 digest',
                  description: 'Random 16-byte Request Authenticator used with the shared secret to hide `User-Password` AVP only, or MD5 Response Authenticator covering Code, Id, Length, Request Authenticator, AVPs, and secret.',
                  colorTone: 'amber',
                },
              ],
            },
          ],
          keyTakeaways: [
            'TACACS+ header (`12 B`) carries `Type` (`1`/`2`/`3`), odd/even `seq_no`, `flags`, `session_id`, and body-only `length`.',
            'RADIUS header (`20 B`) carries `Code`, UDP `Identifier`, total `Length`, and 16-byte `Authenticator` before plaintext AVPs.',
          ],
        },
      ],
      keyTakeaways: [
        'Use `aaa new-model` with ordered method lists and maintain a verified `local` Type 9 fallback account.',
        'Select TACACS+ (`TCP 49`) for encrypted CLI admin with per-command authorization; select RADIUS (`UDP 1812`/`1813`) for 802.1X/Wi-Fi/VPN access.',
        'TACACS+ uses a 12-byte header with body-only `length`; RADIUS uses a 20-byte header with total `Length` and a 16-byte `Authenticator`.',
      ],
    },
    {
      id: 'ccna-security-threats-aaa-vpn-s4',
      heading: 'IPsec & Remote Access VPN Architectures',
      summary:
        'Differentiate Site-to-Site IPsec VPNs from Remote Access SSL/TLS VPNs, trace IKE Phase 1 and Phase 2, and decode the IPsec ESP packet header and trailer.',
      content: [
        'Virtual Private Networks (VPNs) construct encrypted tunnels across untrusted public infrastructure such as the internet, restoring confidentiality, integrity, and peer authentication without costly private leased lines. This part compares Site-to-Site and Remote Access deployments, explains IKE negotiation and AH versus ESP, and breaks down every field of the IPsec ESP packet.',
      ],
      lessons: [
        {
          id: 'ccna-security-threats-aaa-vpn-s4-l1',
          heading: 'Site-to-Site IPsec VPNs vs. Remote Access VPNs',
          summary: 'Choose between gateway-to-gateway Site-to-Site IPsec and client-based Remote Access SSL/TLS or IPsec VPNs.',
          content: [
            'A Site-to-Site (LAN-to-LAN) IPsec VPN terminates on stationary network gateways—such as branch routers and headquarters firewalls—linking entire remote subnets transparently so end-user PCs require zero VPN software. It suits permanent branch offices, data center interconnects, and B2B extranets over broadband or MPLS circuits.',
            'A Remote Access VPN links roaming individual laptops or mobile devices back to an enterprise VPN headend using client software (such as Cisco Secure Client) or a browser portal. Modern remote access favors SSL/TLS (`TCP 443`, traverses restrictive hotel/public Wi-Fi firewalls cleanly) or IPsec with IKEv2 (`UDP 500`/`4500`). Administrators also choose between full tunneling (all internet and corporate traffic passes through HQ for inspection) and split tunneling (only corporate prefixes traverse the tunnel).',
          ],
          comparisonTable: {
            headers: ['Attribute', 'Site-to-Site IPsec VPN', 'Remote Access VPN (SSL/TLS or IPsec)'],
            rows: [
              ['Endpoints', 'Network gateway to network gateway (static)', 'Individual client software / browser to VPN headend'],
              ['Client Software Needed?', 'No (transparent to LAN hosts)', 'Yes (VPN client or clientless HTTPS portal)'],
              ['Primary Protocol / Ports', 'IPsec ESP (`IP 50`), IKE (`UDP 500`/`4500`)', 'TLS (`TCP 443`) or IKEv2/IPsec (`UDP 500`/`4500`)'],
              ['Typical Use Case', 'Branch-to-HQ, cloud VPC peering, partner links', 'Work-from-home employees, traveling admins'],
            ],
          },
          keyTakeaways: [
            'Site-to-Site IPsec connects entire LAN subnets gateway-to-gateway with zero software on endpoint PCs.',
            'Remote Access SSL/TLS VPNs use `TCP 443` to traverse restrictive firewalls and typically enforce MFA.',
            'Full tunneling inspects all user internet traffic centrally; split tunneling reduces HQ WAN load by routing internet traffic directly.',
          ],
        },
        {
          id: 'ccna-security-threats-aaa-vpn-s4-l2',
          heading: 'IKE Phases, AH vs. ESP & Tunnel vs. Transport Mode',
          summary: 'Step through IKE Phase 1 and Phase 2 SA negotiation and compare AH (IP 51), ESP (IP 50), Transport, and Tunnel modes.',
          content: [
            'IPsec relies on Internet Key Exchange (IKEv1 or modern IKEv2, RFC 7296) over `UDP 500` (switching to `UDP 4500` NAT-Traversal when NAT lies along the path) to authenticate peers and derive symmetric keys automatically. Phase 1 establishes a bidirectional encrypted management channel (IKE/ISAKMP SA) matching hash, authentication (PSK or X.509 certificate), Diffie-Hellman group, lifetime, and encryption algorithm. Phase 2 negotiates two unidirectional IPsec Security Associations (SAs)—one inbound, one outbound—that protect interesting user traffic.',
            'Two IPsec data-plane protocols exist: Authentication Header (AH, `IP Protocol 51`) provides integrity and authentication without encryption and fails across NAT because it hashes outer IP header fields. Encapsulating Security Payload (ESP, `IP Protocol 50`, RFC 4303) provides encryption (e.g., AES-256), authentication/integrity (HMAC-SHA-2), and anti-replay protection, and works across NAT via `UDP 4500`. Tunnel Mode wraps and encrypts the entire original IP packet behind a new outer IP header (used in Site-to-Site VPNs), whereas Transport Mode encrypts only the payload while keeping the original IP header.',
          ],
          sequence: [
            {
              label: 'Interesting Traffic Triggers Negotiation',
              detail: 'A LAN packet matches the router’s crypto ACL (for example, `10.1.0.0/16` to `10.2.0.0/16`), triggering IKE on `UDP 500`.',
            },
            {
              label: 'Phase 1 — Build IKE SA (Control Plane)',
              detail: 'Peers agree on matching encryption, hash, DH group, lifetime, and authenticate via pre-shared key or X.509 certificates (IKEv1 Main Mode 6 msgs; IKEv2 4 msgs).',
            },
            {
              label: 'Phase 2 — Build Unidirectional IPsec SAs',
              detail: 'Inside the protected Phase 1 tunnel, peers negotiate matching transform-set algorithms (ESP AES + HMAC-SHA-2) and create inbound/outbound SPIs.',
            },
            {
              label: 'Encrypted Data-Plane Forwarding',
              detail: 'Transit packets are encapsulated in IPsec ESP (`IP Protocol 50`, or `UDP 4500` under NAT-T) and forwarded between gateway IPs.',
            },
          ],
          comparisonTable: {
            headers: ['IPsec Option', 'IP Protocol', 'Encrypts Data?', 'Auth / Integrity?', 'NAT Compatible?'],
            rows: [
              ['AH (Authentication Header)', '`51`', 'No (plaintext payload)', 'Yes (covers outer IP header too)', 'No (NAT breaks outer IP ICV)'],
              ['ESP (Encapsulating Security Payload)', '`50`', 'Yes (e.g., AES-128/256)', 'Yes (ESP header through trailer)', 'Yes (via NAT-T `UDP 4500`)'],
              ['Transport Mode', 'Uses `50`/`51`', 'L4 payload only', 'Original IP header unchanged', 'Host-to-host / inside GRE'],
              ['Tunnel Mode', 'Uses `50`/`51`', 'Entire inner IP packet', 'Adds new outer gateway IP header', 'Standard for Site-to-Site VPNs'],
            ],
          },
          keyTakeaways: [
            'IKE control plane uses `UDP 500` (`UDP 4500` for NAT-T); Phase 1 builds one bidirectional SA, Phase 2 builds two unidirectional IPsec SAs.',
            'Use ESP (`IP 50`) in Tunnel Mode for Site-to-Site VPNs because AH (`IP 51`) provides no encryption and breaks across NAT.',
          ],
        },
        {
          id: 'ccna-security-threats-aaa-vpn-s4-l3',
          heading: 'IPsec ESP Packet Header, Trailer & ICV (IP Protocol 50)',
          summary: 'Examine every wire field of an RFC 4303 ESP Tunnel Mode packet, separating authenticated plaintext from encrypted bytes.',
          content: [
            'In Site-to-Site Tunnel Mode, an IPsec router inserts a new outer IPv4 header with `Protocol = 50` (ESP) ahead of the 8-byte ESP header, encrypts the original inner IP packet together with the ESP trailer, and appends an unencrypted Integrity Check Value (ICV) at the end.',
            'Separating the encrypted region from the authenticated region is essential for hardware validation. The SPI and Sequence Number sit in plaintext so the receiver immediately locates the correct inbound SA and checks the anti-replay window before decrypting. The trailing ICV authenticates everything from the ESP header through `Next Header`—never the outer IP header—so NAT-T can rewrite outer IP addresses cleanly.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-ipsec-esp-header',
              title: 'IPsec ESP Packet Header, Trailer & ICV (IP Protocol 50, RFC 4303)',
              subtitle: 'Tunnel Mode wire layout showing plaintext SPI/Sequence Number, encrypted inner IP packet + trailer, and trailing unencrypted ICV',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'New Outer IPv4 Header (Protocol 50 ESP)',
                'ESP Header (8 B)',
                'Encrypted Inner IP Packet + ESP Trailer',
                'ESP ICV / Auth Data',
              ],
              totalOverheadBytes: 'Typically 50–74 bytes in Tunnel Mode (20 B outer IP + 8 B ESP hdr + 8–16 B IV + 2–17 B trailer/pad + 12–32 B ICV)',
              fields: [
                {
                  name: 'SPI (Security Parameters Index)',
                  bits: '32 bits',
                  offset: 'Bytes 0–3 (unencrypted, auth)',
                  valueExample: '0xA4C19F02',
                  description: 'Uniquely identifies the receiver’s inbound IPsec SA alongside destination IP and IP protocol `50`. Sent in cleartext and covered by ICV.',
                  colorTone: 'blue',
                },
                {
                  name: 'Sequence Number',
                  bits: '32 bits',
                  offset: 'Bytes 4–7 (unencrypted, auth)',
                  valueExample: '0x0000004B (75)',
                  description: 'Monotonically increasing anti-replay counter incremented per packet under this SA. Receivers drop duplicates outside the sliding replay window.',
                  colorTone: 'cyan',
                },
                {
                  name: 'IV (Initialization Vector)',
                  bits: '128 bits (16 B, AES-CBC)',
                  offset: 'Bytes 8–23 (unencrypted)',
                  valueExample: '0x3F8A...91C0',
                  description: 'Per-packet random value ensuring identical plaintext blocks produce distinct ciphertext. Length depends on cipher mode (16 B for AES-CBC).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Payload Data (Inner IP Packet)',
                  bits: 'Variable (encrypted)',
                  offset: 'Follows IV',
                  valueExample: 'Encrypted inner IPv4 + TCP data',
                  description: 'In Tunnel Mode, carries the entire original IPv4/IPv6 packet encrypted by AES (or only upper-layer L4 payload in Transport Mode).',
                  colorTone: 'emerald',
                },
                {
                  name: 'Padding',
                  bits: '0–2040 bits (0–255 B, encrypted)',
                  offset: 'Trailer (encrypted)',
                  valueExample: '0x01 0x02 ... (block align)',
                  description: 'Appends bytes to satisfy cipher block size (e.g., 16-byte AES-CBC blocks) and align `Pad Length` plus `Next Header` on a 4-byte boundary.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Pad Length',
                  bits: '8 bits (1 B, encrypted)',
                  offset: 'Second-to-last encrypted byte',
                  valueExample: '10',
                  description: 'Indicates exact number of preceding padding bytes (`0`–`255`) so the receiver strips padding cleanly after decryption.',
                  colorTone: 'violet',
                },
                {
                  name: 'Next Header',
                  bits: '8 bits (1 B, encrypted)',
                  offset: 'Last encrypted byte',
                  valueExample: '4 (IPv4) / 41 (IPv6) / 6 (TCP)',
                  description: 'Identifies the encapsulated protocol: `4` (IP-in-IP IPv4) or `41` (IPv6) in Tunnel Mode; `6` (TCP) or `17` (UDP) in Transport Mode.',
                  colorTone: 'amber',
                },
                {
                  name: 'ICV (Integrity Check Value / Auth Data)',
                  bits: 'Variable (96–256 bits)',
                  offset: 'End of packet (unencrypted)',
                  valueExample: '128-bit HMAC-SHA-256 tag',
                  description: 'Trailing message authentication code computed from `SPI` through `Next Header` (excluding outer IP header). Receivers drop tampered packets immediately.',
                  colorTone: 'rose',
                },
              ],
            },
          ],
          callout: {
            type: 'rfc-note',
            title: 'ESP Overhead & Path MTU Impact',
            body: 'Because Tunnel Mode adds roughly `50`–`74` bytes of outer IP, ESP header, IV, padding, and ICV overhead (plus `8` bytes if NAT-T wraps ESP in `UDP 4500`), inner 1500-byte packets risk fragmentation unless TCP MSS clamping (`ip tcp adjust-mss 1360`) is tuned.',
          },
          keyTakeaways: [
            '`SPI` and `Sequence Number` remain plaintext for SA lookup and anti-replay checks, while Payload, Padding, `Pad Length`, and `Next Header` are encrypted.',
            'The `ICV` authenticates from `SPI` through `Next Header`, excluding the outer IP header so NAT-T remains viable.',
            'Lower TCP MSS (`ip tcp adjust-mss 1360`) across IPsec tunnels to prevent outer packet fragmentation.',
          ],
        },
      ],
      keyTakeaways: [
        'Use Site-to-Site IPsec Tunnel Mode for LAN-to-LAN links and SSL/TLS (`TCP 443`) or IKEv2 for Remote Access clients.',
        'Phase 1 authenticates peers and secures control messages (`UDP 500`/`4500`); Phase 2 builds unidirectional ESP (`IP 50`) SAs.',
        'Account for ~`50`–`74` bytes of ESP Tunnel Mode overhead when sizing MTU and TCP MSS clamping.',
      ],
    },
    {
      id: 'ccna-security-threats-aaa-vpn-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Verify hardened passwords, AAA sessions, and IPsec Phase 1/Phase 2 SAs, and remediate five high-frequency domain security failures.',
      content: [
        'Security misconfigurations fail in stark ways—either locking administrators out during AAA cutovers or quietly dropping encrypted VPN tunnels while plaintext pings succeed. This final part maps IOS-XE verification commands to each control and examines five failure modes linked to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-security-threats-aaa-vpn-s5-l1',
          heading: 'Verifying Passwords, AAA Sessions & IPsec SAs',
          summary: 'Inspect secret hash types, active AAA bindings, and Phase 1/Phase 2 IPsec encryption counters.',
          content: [
            'Always validate security controls using live operational output rather than assuming running-config lines succeeded. Testing AAA servers via `test aaa group` before assigning method lists prevents remote lockouts, while `show crypto isakmp sa` and `show crypto ipsec sa` pinpoint whether a Site-to-Site VPN stalled in Phase 1 or Phase 2.',
          ],
          comparisonTable: {
            headers: ['Control Area', 'IOS-XE Command', 'What to Confirm'],
            rows: [
              ['Password Hashing', '`show running-config | include enable|username`', 'Type `9` (`scrypt`) or `8` (`sha256`), no Type `0`/`7` secrets'],
              ['AAA Server Test', '`test aaa group tacacs+ <user> <pass> new-code`', '`User was successfully authenticated` before binding VTY'],
              ['Active AAA Sessions', '`show aaa sessions`', 'Active session IDs, usernames, source IPs, and authen method'],
              ['IKE Phase 1 SA', '`show crypto isakmp sa` / `show crypto ikev2 sa`', '`QM_IDLE` (IKEv1) or `READY` (IKEv2) status `ACTIVE`'],
              ['IPsec Phase 2 SA', '`show crypto ipsec sa`', 'Incrementing `#pkts encaps` and `#pkts decaps`, matching SPIs'],
            ],
          },
          keyTakeaways: [
            '`QM_IDLE` in `show crypto isakmp sa` proves Phase 1 succeeded; incrementing `encaps`/`decaps` in `show crypto ipsec sa` proves data flow.',
            'Test AAA reachability with `test aaa group` before replacing `login local` on production VTY lines.',
          ],
        },
        {
          id: 'ccna-security-threats-aaa-vpn-s5-l2',
          heading: 'Systematic Triage for Admin Lockouts & VPN Drops',
          summary: 'Isolate AAA fallback faults and IPsec Phase 1 versus Phase 2 failures in deterministic order.',
          content: [
            'Structured troubleshooting avoids random policy edits under pressure. For AAA issues, isolate reachability (`TCP 49` / `UDP 1812`), shared secret parity, and fallback order. For IPsec outages, confirm interesting traffic triggers the crypto ACL, check Phase 1 (`QM_IDLE`), verify Phase 2 transform-sets and mirrored ACLs, and confirm MTU or NAT-T traversal.',
          ],
          sequence: [
            {
              label: 'Confirm Reachability & Permitted Ports',
              detail: 'Verify `TCP 49` (TACACS+), `UDP 1812`/`1813` (RADIUS), or `UDP 500`/`4500` and `IP Protocol 50` (IPsec ESP) pass every intervening firewall.',
            },
            {
              label: 'Validate Phase 1 Policy & Shared Secret',
              detail: 'Check `show crypto isakmp sa`: stuck `MM_NO_STATE` indicates blocked `UDP 500` or Phase 1 policy/PSK mismatch; check AAA keys separately for mismatches.',
            },
            {
              label: 'Validate Phase 2 Mirror ACL & Transform-Set',
              detail: 'Ensure remote and local crypto ACLs are exact mirror images, transform-set ciphers match, and `show crypto ipsec sa` increments both `encaps` and `decaps`.',
            },
            {
              label: 'Audit NAT Exemption & MTU Clamping',
              detail: 'Confirm interesting LAN-to-LAN traffic is excluded from outbound PAT/NAT rules and check `ip tcp adjust-mss 1360` if pings work while large HTTPS transfers stall.',
            },
          ],
          keyTakeaways: [
            'If `encaps` increments while `decaps` stays `0`, check return routing, mirrored crypto ACLs, or upstream `IP 50` / `UDP 4500` blocking.',
            'Always exclude Site-to-Site interesting traffic from outbound NAT/PAT before entering the crypto map.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Enabling aaa new-model Locks Out Console or VTY Admins',
          triggerCondition: 'An engineer enables `aaa new-model` without defining a working `local` Type 9 user or keeping an open backup console session.',
          behavior: 'IOS-XE activates default AAA authentication lists immediately (see Part 3), rejecting blank or unconfigured logins across VTY and console lines until recovery.',
          remediation: 'Create a Type 9 local user first, open a second SSH session to test `test aaa group` and `aaa authentication login default group tacacs+ local`, and keep an untouched console session open during cutover.',
          relatedProtocol: 'AAA / TACACS+ (Part 3)',
        },
        {
          title: 'TACACS+ / RADIUS Shared Secret Mismatch Breaks Auth Silently',
          triggerCondition: 'The pre-shared key under `tacacs server` or `radius server` differs by one character or trailing space from the ISE/AAA server policy.',
          behavior: 'TACACS+ fails to decrypt the body (see Part 3) and RADIUS fails `Authenticator` MD5 checks, causing access-reject or timeout errors with no clear plaintext hint on the client.',
          remediation: 'Compare keys carefully on both NAD and AAA server, inspect `show aaa servers` failure counters, and verify the source IP matches the NAS entry registered on the server.',
          relatedProtocol: 'TACACS+ / RADIUS (Part 3)',
        },
        {
          title: 'Weak Type 7 Obfuscation Mistaken for Secure Hashing',
          triggerCondition: 'An administrator configures `enable password` and `username ... password` alongside `service password-encryption` instead of `secret`.',
          behavior: 'IOS-XE stores reversible Type `7` strings (see Part 2) that anyone with read access to backups or `show running-config` can decode in seconds.',
          remediation: 'Remove legacy `enable password`, replace with `enable algorithm-type scrypt secret` (Type `9`) and `username ... algorithm-type scrypt secret`, and audit backups for Type `0`/`7` entries.',
          relatedProtocol: 'Device Hardening (Part 2)',
        },
        {
          title: 'Site-to-Site IPsec Stalls in Phase 1 or Phase 2',
          triggerCondition: 'Mismatched Phase 1 encryption/hash/DH group/PSK, non-mirrored crypto ACLs, or mismatched Phase 2 transform-sets between VPN peers.',
          behavior: 'Stalled `MM_NO_STATE` drops Phase 1 before keys form (see Part 4), whereas `QM_IDLE` with `0` `decaps` counters signals a Phase 2 transform-set, NAT exemption, or return-path fault.',
          remediation: 'Align all five Phase 1 attributes and PSK/certificates, mirror source/destination subnets in each peer’s crypto ACL, exempt VPN traffic from NAT, and confirm `encaps`/`decaps` increment.',
          relatedProtocol: 'IPsec / IKE (Part 4)',
        },
        {
          title: 'ESP Packets Dropped by NAT or Tunnel Fragmentation',
          triggerCondition: 'An upstream router performs NAT without NAT-T (`UDP 4500`) open on firewalls, or large TCP payloads exceed reduced tunnel MTU after adding ~`50`–`74` bytes of ESP overhead.',
          behavior: 'Small ICMP pings succeed across the VPN while HTTPS, RDP, or file downloads stall (see Part 4), or Phase 2 SAs form with zero return traffic through NAT.',
          remediation: 'Permit `UDP 4500` alongside `UDP 500` and `IP 50`, ensure NAT-T is active on both peers, and configure `ip tcp adjust-mss 1360` on the tunnel-facing interface.',
          relatedProtocol: 'IPsec ESP / NAT-T (Part 4)',
        },
      ],
      keyTakeaways: [
        'Use `test aaa group`, `show aaa sessions`, `show crypto isakmp sa`, and `show crypto ipsec sa` before editing security policy.',
        'Always verify Type 9 `scrypt` secrets, exact AAA shared keys, mirrored VPN ACLs, and TCP MSS clamping on IPsec edges.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-scrypt-hardening',
      title: 'Hardened Secrets, Password Policy & Login Banners',
      mode: 'Global Config',
      syntax:
        'enable algorithm-type scrypt secret <pw> / security passwords min-length <n> / login block-for <s> attempts <n> within <t>',
      purpose:
        'Enforce Type 9 memory-hard scrypt hashes for privileged and local admin accounts, minimum password length, brute-force quiet mode, and legal warning banners.',
      exampleConfig: `security passwords min-length 12
enable algorithm-type scrypt secret Adv3rs@ryProof2026
username netadmin privilege 15 algorithm-type scrypt secret Str0ngAdm1n2026
ip access-list standard ACL-MGMT
 permit 10.10.99.0 0.0.0.255
login quiet-mode access-class ACL-MGMT
login block-for 120 attempts 3 within 60
banner motd ^C
Authorized personnel only. Unauthorized access is prohibited and monitored.
^C
line con 0
 exec-timeout 5 0
 logging synchronous`,
      sampleOutput: `R1# show running-config | include enable|username
enable secret 9 $9$x8kQ2pLmN0rT$vP4aB7cD9eF1gH2iJ3kL4mN5oP6qR7sT8uV
username netadmin privilege 15 secret 9 $9$z1yX9wVuT8sR$aB2cD3eF4gH5iJ6kL7m`,
      annotations: [
        {
          token: 'secret 9',
          explanation: 'Confirms Type `9` scrypt hashing is stored instead of reversible Type `7` or legacy MD5 Type `5`.',
        },
        {
          token: 'login block-for 120 attempts 3 within 60',
          explanation: 'Blocks logins for `120` seconds if `3` failed attempts occur within `60` seconds, exempting `ACL-MGMT` during quiet mode.',
        },
        {
          token: 'exec-timeout 5 0',
          explanation: 'Automatically disconnects idle console sessions after `5` minutes and `0` seconds.',
        },
      ],
    },
    {
      id: 'cmd-ccna-aaa-tacacs-server',
      title: 'Enable AAA New-Model & Define TACACS+ Server',
      mode: 'Global Config',
      syntax:
        'aaa new-model / tacacs server <name> -> address ipv4 <ip> -> key <secret> / aaa group server tacacs+ <grp>',
      purpose:
        'Activate the global AAA subsystem and define a central TACACS+ server (TCP 49) grouped for redundant device administration.',
      exampleConfig: `aaa new-model
tacacs server ISE-PRIMARY
 address ipv4 10.10.99.10
 key 0 TacacsKey2026
 timeout 5
aaa group server tacacs+ GRP-ISE-TACACS
 server name ISE-PRIMARY
 ip tacacs source-interface Loopback0`,
      sampleOutput: `R1# test aaa group GRP-ISE-TACACS netops LabPass2026 new-code
Attempting authentication test to server-group GRP-ISE-TACACS using tacacs+
User was successfully authenticated.`,
      annotations: [
        {
          token: 'aaa new-model',
          explanation: 'Globally enables AAA authentication, authorization, and accounting across console and VTY lines.',
        },
        {
          token: 'tacacs server ISE-PRIMARY',
          explanation: 'Modern IOS-XE 17 server definition replacing deprecated `tacacs-server host` syntax (uses `TCP 49` by default).',
        },
        {
          token: 'ip tacacs source-interface Loopback0',
          explanation: 'Pins the TACACS+ client source IP to `Loopback0` so ISE matches the configured NAD identity.',
        },
      ],
    },
    {
      id: 'cmd-ccna-aaa-method-list',
      title: 'AAA Authentication, Authorization & Accounting Lists',
      mode: 'Global Config',
      syntax:
        'aaa authentication login default group <grp> local / aaa authorization exec default group <grp> local / aaa accounting commands 15 default start-stop group <grp>',
      purpose:
        'Enforce centralized TACACS+ login with local fallback only on server outage, authorize privilege levels and commands, and record CLI audit trails.',
      exampleConfig: `aaa authentication login default group GRP-ISE-TACACS local
aaa authorization exec default group GRP-ISE-TACACS local if-authenticated
aaa authorization commands 15 default group GRP-ISE-TACACS local if-authenticated
aaa accounting exec default start-stop group GRP-ISE-TACACS
aaa accounting commands 15 default start-stop group GRP-ISE-TACACS`,
      sampleOutput: `R1# show aaa method-lists all | include default
Authen queue=AAA_ML_AUTHEN_LOGIN
  name=default valid=TRUE id=90000001 : state=ALIVE : SERVER_GROUP GRP-ISE-TACACS -> LOCAL`,
      annotations: [
        {
          token: 'group GRP-ISE-TACACS local',
          explanation: 'Queries ISE first and falls back to the local Type 9 database only if the TACACS+ server is unreachable.',
        },
        {
          token: 'authorization commands 15',
          explanation: 'Performs per-command authorization for privileged EXEC commands—a core advantage of TACACS+ over RADIUS.',
        },
        {
          token: 'start-stop',
          explanation: 'Logs both session start and stop events plus executed commands to the TACACS+ accounting server.',
        },
      ],
    },
    {
      id: 'cmd-ccna-ipsec-s2s',
      title: 'Site-to-Site IPsec VPN (ISAKMP, Transform-Set & Crypto Map)',
      mode: 'Global Config',
      syntax:
        'crypto isakmp policy <n> / crypto ipsec transform-set <name> esp-aes 256 esp-sha256-hmac / crypto map <name> <seq> ipsec-isakmp',
      purpose:
        'Configure a classic IOS-XE Site-to-Site IPsec ESP Tunnel Mode VPN encrypting branch-to-HQ LAN subnets (IKEv2 recommended for new deployments).',
      exampleConfig: `crypto isakmp policy 10
 encryption aes 256
 hash sha256
 authentication pre-share
 group 14
 lifetime 86400
crypto isakmp key VPNKey2026 address 203.0.113.2
crypto ipsec transform-set TS-AES256-SHA256 esp-aes 256 esp-sha256-hmac
 mode tunnel
ip access-list extended ACL-VPN-INTERESTING
 permit ip 10.1.0.0 0.0.255.255 10.2.0.0 0.0.255.255
crypto map CMAP-HQ 10 ipsec-isakmp
 set peer 203.0.113.2
 set transform-set TS-AES256-SHA256
 match address ACL-VPN-INTERESTING
interface GigabitEthernet0/0/1
 ip tcp adjust-mss 1360
 crypto map CMAP-HQ`,
      sampleOutput: `R1# show crypto isakmp sa
IPv4 Crypto ISAKMP SA
dst             src             state          conn-id status
203.0.113.2     198.51.100.1    QM_IDLE           1001 ACTIVE`,
      annotations: [
        {
          token: 'group 14',
          explanation: 'Selects 2048-bit Diffie-Hellman key exchange for strong Phase 1 forward secrecy.',
        },
        {
          token: 'mode tunnel',
          explanation: 'Encapsulates and encrypts the full original inner IP packet inside a new outer gateway IP header (ESP Protocol `50`).',
        },
        {
          token: 'ip tcp adjust-mss 1360',
          explanation: 'Lowers TCP MSS to prevent outer ESP packet fragmentation across standard 1500-byte WAN links.',
        },
      ],
    },
    {
      id: 'cmd-ccna-aaa-ipsec-verify',
      title: 'Verify AAA Sessions & IPsec Security Associations',
      mode: 'Privileged EXEC',
      syntax: 'show aaa sessions / show crypto ipsec sa',
      purpose:
        'Confirm active AAA-authenticated administrators and verify live inbound/outbound IPsec ESP SPIs and encryption/decryption packet counters.',
      exampleConfig: `R1# show aaa sessions
R1# show crypto ipsec sa`,
      sampleOutput: `R1# show crypto ipsec sa | include interface|local ident|remote ident|encaps|decaps|spi
interface: GigabitEthernet0/0/1
   local  ident (addr/mask/prot/port): (10.1.0.0/255.255.0.0/0/0)
   remote ident (addr/mask/prot/port): (10.2.0.0/255.255.0.0/0/0)
   #pkts encaps: 4128, #pkts encrypt: 4128, #pkts digest: 4128
   #pkts decaps: 4109, #pkts decrypt: 4109, #pkts verify: 4109
   inbound esp sas:
    spi: 0xA4C19F02(2764152578)
   outbound esp sas:
    spi: 0x1F9B4401(530269185)`,
      annotations: [
        {
          token: '#pkts encaps / #pkts decaps',
          explanation: 'Both counters incrementing proves bidirectional LAN-to-LAN traffic matches the crypto ACL and decrypts cleanly.',
        },
        {
          token: 'inbound / outbound esp sas',
          explanation: 'Shows the two separate unidirectional Phase 2 Security Associations and their active 32-bit ESP SPI values.',
        },
        {
          token: 'show aaa sessions',
          explanation: 'Lists active authenticated users, session IDs, source IP addresses, and active AAA authorization state.',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-snmp-syslog-qos-mgmt',
      targetTitle: 'SNMP, Syslog, QoS PHB, SSHv2 & TFTP/FTP',
      relationship: 'secures',
      explanation:
        'SSHv2 VTY hardening pairs directly with Type 9 scrypt local secrets, AAA TACACS+ method lists, and legal banners to protect remote CLI access.',
      examScenario:
        'Engineers replace Telnet with SSHv2, export login-failure alerts via Syslog, and enforce per-command CLI accounting via TACACS+ (`TCP 49`).',
    },
    {
      targetTopicId: 'ccna-nat-pat',
      targetTitle: 'NAT & PAT Configuration',
      relationship: 'interacts-with',
      explanation:
        'Site-to-Site IPsec interesting traffic must be excluded from outbound NAT/PAT rules, and NAT-T (`UDP 4500`) allows ESP packets to cross NAT devices.',
      examScenario:
        'A branch router stops passing VPN packets after adding PAT overload until an ACL `deny` entry exempts `10.1.0.0/16` to `10.2.0.0/16` from NAT.',
    },
    {
      targetTopicId: 'ccna-layer2-wireless-security',
      targetTitle: 'Layer 2 & Wireless Security',
      relationship: 'interacts-with',
      explanation:
        'RADIUS (`UDP 1812`/`1813`) backs 802.1X wired switchports and WPA2/WPA3-Enterprise Wi-Fi, while DAI and DHCP Snooping defeat campus spoofing and MitM.',
      examScenario:
        'Deploying WPA3-Enterprise on a campus WLC authenticates wireless clients against ISE over RADIUS rather than a static pre-shared key.',
    },
    {
      targetTopicId: 'ccna-ipv4-acls',
      targetTitle: 'IPv4 Access Control Lists',
      relationship: 'depends-on',
      explanation:
        'IPsec crypto maps use extended ACLs to classify interesting traffic, and quiet-mode or VTY access-class ACLs restrict management login sources.',
      examScenario:
        'Mismatched extended ACL subnets between two IPsec peers block Phase 2 SA establishment even though Phase 1 shows `QM_IDLE`.',
    },
  ],
  labGuide: {
    title: 'Hardening IOS-XE Access, TACACS+ AAA & Site-to-Site IPsec VPN',
    estimatedMinutes: 45,
    difficulty: 'Intermediate',
    topologyPresetId: 'enarsi-sec-services',
    objectives: [
      'Harden R1 and R2 with Type 9 scrypt secrets, minimum password length, legal banners, and quiet-mode protection.',
      'Enable `aaa new-model` with TACACS+ (`TCP 49`) authentication, per-command authorization, accounting, and local fallback.',
      'Deploy a Site-to-Site IPsec ESP Tunnel Mode VPN encrypting `10.1.0.0/24` to `10.2.0.0/24` and validate bidirectional counters.',
    ],
    devices: [
      {
        name: 'R1',
        role: 'HQ Edge / VPN Peer 1',
        platform: 'Cisco IOS-XE Catalyst 8000v',
        interfaces: ['Gi0/0/0 (10.1.0.1/24)', 'Gi0/0/1 (WAN 198.51.100.1/30)', 'Lo0 (10.255.0.1/32)'],
      },
      {
        name: 'R2',
        role: 'Branch Edge / VPN Peer 2',
        platform: 'Cisco IOS-XE Catalyst 8000v',
        interfaces: ['Gi0/0/0 (10.2.0.1/24)', 'Gi0/0/1 (WAN 203.0.113.2/30)', 'Lo0 (10.255.0.2/32)'],
      },
      {
        name: 'ISE1',
        role: 'TACACS+ / RADIUS Server',
        platform: 'AAA Identity Appliance',
        interfaces: ['eth0 (10.10.99.10/24)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Apply Type 9 Scrypt Secrets, Banners & Lockout Controls',
        instruction:
          'Configure `security passwords min-length 12`, Type 9 `enable` and local `netadmin` secrets, a legal `banner motd`, `login block-for`, and `exec-timeout 5 0` on console/VTY lines.',
        cliHint: 'enable algorithm-type scrypt secret <pw> -> login block-for 120 attempts 3 within 60',
        verificationCommand: 'show running-config | include enable|username',
        expectedResult:
          'Both `enable` and `netadmin` entries display `secret 9` with no Type `0` or Type `7` strings remaining.',
      },
      {
        stepNumber: 2,
        title: 'Enable AAA New-Model & Verify TACACS+ Before Binding',
        instruction:
          'Enable `aaa new-model`, define `tacacs server ISE-PRIMARY` (`10.10.99.10`), test credentials via `test aaa group`, then apply `default` auth/authz/acct lists with `local` fallback.',
        cliHint: 'test aaa group GRP-ISE-TACACS netops <pw> new-code',
        verificationCommand: 'show aaa sessions',
        expectedResult:
          'AAA test returns `User was successfully authenticated`, and SSH logins appear in `show aaa sessions`.',
      },
      {
        stepNumber: 3,
        title: 'Build Site-to-Site IPsec ESP Tunnel Mode VPN',
        instruction:
          'Configure matching IKE Phase 1 policies (AES-256, SHA-256, DH group 14, PSK), `TS-AES256-SHA256` transform-set (`mode tunnel`), mirrored extended ACLs (`10.1.0.0/24` to `10.2.0.0/24`), and apply `crypto map CMAP-HQ` plus `ip tcp adjust-mss 1360` on `Gi0/0/1`.',
        cliHint: 'crypto isakmp policy 10 -> crypto ipsec transform-set -> crypto map CMAP-HQ',
        verificationCommand: 'show crypto isakmp sa && show crypto ipsec sa',
        expectedResult:
          'After pinging `10.2.0.1` from `10.1.0.1`, Phase 1 displays `QM_IDLE ACTIVE` and Phase 2 shows incrementing `#pkts encaps` and `#pkts decaps`.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          'SSH login to R1 returns `% Authentication failed` even when the operator enters the local `netadmin` password after ISE1 goes offline.',
        rootCause:
          'Method list omitted `local` fallback, or ISE1 is reachable and actively rejecting an incorrect password rather than timing out.',
        fix: 'Verify `aaa authentication login default group GRP-ISE-TACACS local`, test ISE1 secret alignment, and inspect `show aaa servers`.',
      },
      {
        symptom:
          '`show crypto isakmp sa` displays `QM_IDLE ACTIVE`, yet pings between `10.1.0.1` and `10.2.0.1` time out with `#pkts encaps: 0`.',
        rootCause:
          'Crypto ACL `ACL-VPN-INTERESTING` does not match the ping source/destination subnets, or interesting traffic hits a PAT/NAT rule first.',
        fix: 'Mirror source and destination subnets in each peer’s extended ACL and place a `deny` NAT-exemption rule ahead of outbound PAT.',
      },
      {
        symptom:
          'Small ICMP pings cross the VPN cleanly, while HTTPS file transfers between `10.1.0.1` and `10.2.0.1` stall after the TCP handshake.',
        rootCause:
          'Adding ~`50`–`74` bytes of ESP Tunnel Mode overhead causes full 1500-byte TCP segments to fragment or hit Path MTU blackholes.',
        fix: 'Configure `ip tcp adjust-mss 1360` on the tunnel-facing WAN interface and verify DF-bit pings (`size 1380 df-bit`).',
      },
    ],
  },
};
