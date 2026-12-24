import type { Topic } from '@/types/curriculum';

export const ccnaSnmpSyslogQosMgmtTopic: Topic = {
  id: 'ccna-snmp-syslog-qos-mgmt',
  certId: 'ccna-200-301',
  domainId: 'ccna-d4',
  blueprintCode: '4.3',
  title: 'SNMP, Syslog, QoS PHB, SSHv2 & TFTP/FTP',
  subtitle:
    'SNMPv2c/v3 Architecture, Syslog Severities & RFC 5424 Format, DiffServ QoS Marking/Queuing/Policing/Shaping, SSHv2 Hardening & IOS File Transfers',
  summary:
    'Master CCNA Domain 4 network management and quality-of-service mechanisms on Cisco IOS-XE: SNMP manager/agent polling, MIB/OID trees, and SNMPv3 USM security; Syslog destinations, facilities, severities 0–7, and RFC 5424 PRI encoding; QoS trust boundaries, 802.1Q CoS and IPv4 DSCP/ECN marking, CBWFQ/LLQ queuing, WRED, and policing versus shaping; SSHv2 remote access hardening; and TFTP, FTP, and SCP IOS/configuration transfers.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 65,
  protocolTags: ['Services', 'QoS', 'Security', 'Troubleshooting'],
  rfcReferences: [
    'RFC 3412',
    'RFC 3414',
    'RFC 5424',
    'RFC 3164',
    'RFC 2474',
    'RFC 2597',
    'RFC 3168',
    'RFC 3246',
    'RFC 4251',
    'RFC 1350',
    'RFC 959',
  ],
  officialDocs: [
    {
      title: 'Network Management Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/netmgmt/configuration/xe-17/nm-xe-17-book.html',
      note: 'Reference for SNMPv2c/v3, Syslog destinations, timestamps, and SCP/FTP/TFTP file management.',
    },
    {
      title: 'Quality of Service Solutions Configuration Guide, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/qos/configuration/xe-17/qos-xe-17-book.html',
      note: 'Covers MQC classification, DSCP/CoS marking, CBWFQ, LLQ, WRED, policing, and shaping.',
    },
    {
      title: 'RFC 5424 — The Syslog Protocol',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc5424',
      note: 'Defines the PRI calculation, VERSION, ISO 8601 timestamp, structured data, and UTF-8 MSG format.',
    },
    {
      title: 'RFC 3412 — Message Processing and Dispatching for SNMP',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc3412',
      note: 'Defines the SNMPv3 message header, msgFlags bits, and USM security model dispatch.',
    },
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Domain 4.4 (SNMP), 4.5 (Syslog), 4.7 (QoS PHB), 4.8 (SSH), and 4.9 (TFTP/FTP).',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Campus Access Switch (Catalyst 9200/9300)',
      roleInDomain: 'Enforces the QoS trust boundary for IP phones and PCs, serves as an SNMPv3 agent, and streams Syslog alerts.',
      protocolExchange: 'Receives 802.1Q CoS frames from phones, sends SNMPv3 traps (`UDP 162`) and Syslog (`UDP 514`), and accepts SSHv2 (`TCP 22`).',
      failureImpact: 'A missing `mls qos` or MQC trust policy clears voice CoS/DSCP to `0`, causing voice packets to contend with bulk data under congestion.',
    },
    {
      equipmentType: 'WAN Edge Router (Catalyst 8000 / ISR 4000)',
      roleInDomain: 'Applies outbound LLQ/CBWFQ queuing and traffic shaping on sub-rate circuits while supporting remote SSHv2 and SCP maintenance.',
      protocolExchange: 'Matches DSCP `EF` (`46`) and `AF` markings for egress scheduling, polices excess traffic, and transfers IOS images over `TCP 22`/`21`/`UDP 69`.',
      failureImpact: 'Unshaped bursts toward a lower-rate provider CIR trigger tail drops inside the ISP, degrading voice and video despite local queuing.',
    },
    {
      equipmentType: 'Network Management Station (NMS / Syslog Collector)',
      roleInDomain: 'Polls interface counters, CPU, and health metrics via SNMP and centralizes timestamped device logs for correlation and auditing.',
      protocolExchange: 'Sends SNMP Get/GetBulk requests (`UDP 161`), acknowledges SNMPv3 Informs (`UDP 162`), and listens for Syslog datagrams (`UDP 514`).',
      failureImpact: 'Unreachable collectors or unsynchronized NTP clocks produce missing failure timelines and rejected SNMPv3 packets outside the 150-second replay window.',
    },
    {
      equipmentType: 'File Server (TFTP / FTP / SCP)',
      roleInDomain: 'Stores golden startup configurations and signed Cisco IOS-XE binary images for backup, staging, and disaster recovery.',
      protocolExchange: 'Transfers images and configs using TFTP (`UDP 69`), FTP (`TCP 20/21`), or encrypted SCP over SSHv2 (`TCP 22`).',
      failureImpact: 'Interrupted TFTP or FTP copies leave partial flash images or expose plaintext credentials when FTP is used across untrusted segments.',
    },
  ],
  prerequisites: ['ccna-dhcp-dns-ntp', 'ccna-vlans-trunking'],
  relatedTopicIds: [
    'ccna-dhcp-dns-ntp',
    'ccna-security-threats-aaa-vpn',
    'ccna-ipv4-acls',
    'ccna-rest-apis-json-automation',
  ],
  sections: [
    {
      id: 'ccna-snmp-syslog-qos-mgmt-s1',
      heading: 'SNMP Architecture, Versions & v3 Security',
      summary:
        'Understand SNMP manager and agent roles, MIB/OID hierarchy, UDP 161 versus 162 transport, version differences, and the SNMPv3 USM message header.',
      content: [
        'Simple Network Management Protocol (SNMP) lets a centralized monitoring platform collect health counters, change operational parameters, and receive asynchronous fault alerts from routers and switches. This part traces SNMP polling and trap flows, contrasts plaintext v1/v2c community strings with SNMPv3 User-based Security Model (USM) protection, and walks through every field of the SNMPv3 message header.',
      ],
      equipmentDiagram: {
        id: 'ccna-mgmt-services-diagram',
        title: 'Campus Management Plane, File Transfers & QoS Path',
        caption: 'Switches and routers send SNMPv3/Syslog telemetry to central collectors, enforce QoS markings across trunks and WAN links, and accept SSHv2/SCP sessions.',
        nodes: [
          { id: 'acc', label: 'Access Switch', role: 'Trust Boundary / Agent', x: 78, y: 130, tone: 'blue' },
          { id: 'wan', label: 'WAN Edge Router', role: 'LLQ / Shaping / SCP', x: 265, y: 130, tone: 'emerald' },
          { id: 'nms', label: 'NMS / SNMPv3', role: 'Poller & Trap Receiver', x: 475, y: 48, tone: 'violet' },
          { id: 'sys', label: 'Syslog Server', role: 'Central Log Collector', x: 602, y: 130, tone: 'amber' },
          { id: 'fs', label: 'TFTP / FTP / SCP', role: 'IOS & Config Repo', x: 475, y: 212, tone: 'cyan' },
        ],
        links: [
          { fromId: 'acc', toId: 'wan', label: 'DSCP EF / AF', protocol: '802.1Q / IPv4' },
          { fromId: 'wan', toId: 'nms', label: 'Poll / Traps', protocol: 'UDP 161 / 162', bidirectional: true },
          { fromId: 'wan', toId: 'sys', label: 'Event Logs', protocol: 'UDP 514' },
          { fromId: 'wan', toId: 'fs', label: 'SSHv2 / Image', protocol: 'TCP 22 / 21 / UDP 69', bidirectional: true },
        ],
      },
      lessons: [
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s1-l1',
          heading: 'SNMP Roles, MIB Hierarchy & OID Tree',
          summary: 'Define SNMP managers, agents, MIB databases, dot-notation OIDs, and the UDP 161 and 162 message flows.',
          content: [
            'SNMP splits network monitoring into two software roles: the SNMP manager runs on the Network Management Station (NMS) to poll statistics and display alerts, while the SNMP agent runs locally on each managed router, switch, or firewall. The agent exposes operational variables such as CPU load, interface octet counters, and link state inside a structured Management Information Base (MIB).',
            'Every object inside a MIB is uniquely addressed by an Object Identifier (OID), written as a dot-separated tree path starting at the ISO root. For example, `1.3.6.1.2.1` identifies the standard MIB-2 branch (`iso.org.dod.internet.mgmt.mib-2`), and `1.3.6.1.2.1.1.5.0` refers to the scalar `sysName` object holding the device hostname. Polling messages travel to agent port `UDP 161`, while asynchronous alerts travel to manager port `UDP 162`.',
          ],
          comparisonTable: {
            headers: ['SNMP Operation (PDU)', 'Direction', 'Dest Port', 'Acknowledged?', 'Purpose'],
            rows: [
              ['`GetRequest`', 'Manager → Agent', '`UDP 161`', 'Yes (`Response`)', 'Retrieve the exact value of one or more specific OIDs'],
              ['`GetNextRequest`', 'Manager → Agent', '`UDP 161`', 'Yes (`Response`)', 'Walk sequentially to the next OID in a MIB table'],
              ['`GetBulkRequest` (v2c/v3)', 'Manager → Agent', '`UDP 161`', 'Yes (`Response`)', 'Fetch large contiguous MIB tables efficiently in fewer round trips'],
              ['`SetRequest`', 'Manager → Agent', '`UDP 161`', 'Yes (`Response`)', 'Modify a writable MIB object (read-write permission required)'],
              ['`Trap` (`SNMPv2-Trap`)', 'Agent → Manager', '`UDP 162`', 'No (fire-and-forget)', 'Push an immediate event alert without waiting for confirmation'],
              ['`InformRequest` (v2c/v3)', 'Agent → Manager', '`UDP 162`', 'Yes (`Response`)', 'Push a reliable event alert that retries until the manager confirms'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'UDP 161 vs. UDP 162 Directionality',
            body: 'Managers send polling and `SetRequest` messages to destination `UDP 161` on the agent. Agents send `Trap` and `InformRequest` notifications to destination `UDP 162` on the manager—reversing these ports in an ACL breaks monitoring silently.',
          },
          keyTakeaways: [
            'The SNMP manager polls agents over `UDP 161`; agents push traps and informs to the manager over `UDP 162`.',
            'A MIB defines managed variables, and each variable carries a hierarchical dot-notation OID (such as `1.3.6.1.2.1` for MIB-2).',
            '`InformRequest` (v2c/v3) adds manager acknowledgement and retries, whereas `Trap` messages are unacknowledged.',
          ],
        },
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s1-l2',
          heading: 'SNMPv1/v2c Communities vs. SNMPv3 Security Levels',
          summary: 'Compare legacy plaintext community strings with SNMPv3 USM authentication, encryption, and VACM access control.',
          content: [
            'SNMPv1 and SNMPv2c authorize requests using shared text labels called community strings, configured as read-only (`RO`) for monitoring or read-write (`RW`) for configuration changes. Because community strings travel in cleartext inside every UDP packet, any on-path eavesdropper can capture an `RW` string and alter device state. SNMPv2c improves performance over v1 by adding `GetBulkRequest`, `InformRequest`, and 64-bit counters for high-speed interfaces.',
            'SNMPv3 replaces shared community strings with the User-based Security Model (USM, RFC 3414) for message protection and the View-based Access Control Model (VACM) for granular group-to-OID permissions. Administrators bind each user to one of three security levels: `noAuthNoPriv`, `authNoPriv`, or `authPriv`. Production networks mandate `authPriv` with SHA-2 authentication (`sha-2 256` on IOS-XE 17) and AES encryption (`aes 128` or `256`).',
          ],
          comparisonTable: {
            headers: ['Version / Level', 'Auth Mechanism', 'Confidentiality', 'Key Capability / Status'],
            rows: [
              ['SNMPv1', 'Plaintext community string', 'None (cleartext)', '32-bit counters only; no `GetBulk` or `Inform`; legacy'],
              ['SNMPv2c', 'Plaintext community string', 'None (cleartext)', 'Adds `GetBulk`, `Inform`, and 64-bit counters; weak security'],
              ['SNMPv3 `noAuthNoPriv`', 'Username match only', 'None (cleartext)', 'Matches user ID without integrity check; lab/testing only'],
              ['SNMPv3 `authNoPriv`', 'HMAC-MD5 / SHA-1 / SHA-2', 'None (cleartext)', 'Detects tampering and spoofing; payload still readable'],
              ['SNMPv3 `authPriv`', 'HMAC-SHA-1 / SHA-2 (rec.)', 'DES / 3DES / AES-128/256', 'Provides integrity, authentication, and payload encryption'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Avoid MD5, DES, and Default Communities',
            body: 'Remove default `public` and `private` community strings completely. When deploying SNMPv3 on Cisco IOS-XE 17, pair `authPriv` with SHA-2 (`sha-2 256`) and `aes 128` (or `256`), and restrict SNMP access with a named ACL.',
          },
          keyTakeaways: [
            'SNMPv2c adds `GetBulkRequest`, `InformRequest`, and 64-bit counters over v1, yet still sends community strings in cleartext.',
            'SNMPv3 `authPriv` combines HMAC integrity/authentication with AES encryption to protect both credentials and MIB payloads.',
            'VACM groups map SNMPv3 users to read, write, and notify MIB views rather than exposing the entire OID tree.',
          ],
        },
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s1-l3',
          heading: 'SNMPv3 Message Header & USM Anti-Replay',
          summary: 'Inspect the RFC 3412/3414 BER-encoded wire fields inside an SNMPv3 packet, including msgFlags and EngineTime checks.',
          content: [
            'Unlike fixed-width binary headers such as IPv4, SNMPv3 encodes its message fields using ASN.1 Basic Encoding Rules (BER) Tag-Length-Value sequences defined in RFC 3412 and RFC 3414. Every packet carries unencrypted global dispatch fields so the receiver knows which security model and flags apply before attempting decryption or HMAC validation.',
            'To defeat replay attacks without maintaining per-session TCP state, USM embeds the authoritative engine’s `EngineID`, `EngineBoots` counter, and `EngineTime` clock inside `msgSecurityParameters`. The receiver discards authenticated packets whose `EngineTime` differs from the authoritative engine clock by more than `150` seconds, returning a `Report` PDU so a valid manager can re-synchronize.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-snmpv3-msg-header',
              title: 'SNMPv3 Message Header & USM Envelope (RFC 3412 / 3414)',
              subtitle: 'ASN.1 BER-encoded message order carrying global flags, USM anti-replay parameters, and the ScopedPDU (encrypted under authPriv)',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 (Protocol 17, UDP)',
                'UDP Header (8 B, dst 161 or 162)',
                'SNMPv3 Message (RFC 3412 / 3414)',
              ],
              totalOverheadBytes: 'Variable (BER-encoded; typically 60–140 bytes before PDU variable bindings)',
              fields: [
                {
                  name: 'msgVersion',
                  bits: '24 bits (3 B BER)',
                  offset: 'Field 1 (BER TLV)',
                  valueExample: '3 (SNMPv3)',
                  description: 'Protocol version integer: `0` for SNMPv1, `1` for SNMPv2c, and `3` for SNMPv3. Receivers drop unsupported version numbers.',
                  colorTone: 'zinc',
                },
                {
                  name: 'msgID',
                  bits: '16–48 bits (BER)',
                  offset: 'Field 2 (msgGlobalData)',
                  valueExample: '482190',
                  description: 'Unique request identifier (`0`–`2147483647`) used by the manager and agent to correlate asynchronous responses with pending requests.',
                  colorTone: 'cyan',
                },
                {
                  name: 'msgMaxSize',
                  bits: '16–48 bits (BER)',
                  offset: 'Field 3 (msgGlobalData)',
                  valueExample: '1472',
                  description: 'Maximum SNMP message size in octets (`484`–`2147483647`) that the sender can accept in a reply without exceeding path MTU.',
                  colorTone: 'zinc',
                },
                {
                  name: 'msgFlags',
                  bits: '8 bits (1 B value)',
                  offset: 'Field 4 (msgGlobalData)',
                  valueExample: '0x07 (authPriv+rep)',
                  description: 'Bitmask encoded in the least significant bits: `0x01` is `authFlag` (HMAC present), `0x02` is `privFlag` (encrypted; invalid unless `authFlag=1`), and `0x04` is `reportableFlag` (`Report` PDU allowed). Upper 5 bits are `0`.',
                  colorTone: 'amber',
                },
                {
                  name: 'msgSecurityModel',
                  bits: '24 bits (3 B BER)',
                  offset: 'Field 5 (msgGlobalData)',
                  valueExample: '3 (USM)',
                  description: 'Identifies the security subsystem parsing `msgSecurityParameters`; value `3` specifies the User-based Security Model (RFC 3414).',
                  colorTone: 'violet',
                },
                {
                  name: 'msgSecurityParameters (USM)',
                  bits: 'Variable (BER)',
                  offset: 'Field 6 (OCTET STRING)',
                  valueExample: 'EngineID, Boots, Time, User, HMAC, Salt',
                  description: 'Contains `msgAuthoritativeEngineID`, `msgAuthoritativeEngineBoots`, `msgAuthoritativeEngineTime` (150-second anti-replay window), `msgUserName`, truncated HMAC digest (`msgAuthenticationParameters`), and AES/DES IV salt (`msgPrivacyParameters`).',
                  colorTone: 'rose',
                },
                {
                  name: 'msgData (ScopedPDU / Ciphertext)',
                  bits: 'Variable (BER)',
                  offset: 'Field 7 (End of msg)',
                  valueExample: 'contextEngineID + contextName + PDU',
                  description: 'When `privFlag=0`, holds plaintext `contextEngineID`, `contextName`, and the SNMP PDU plus OID varbinds. When `privFlag=1`, holds the encrypted `OCTET STRING` covering those elements.',
                  colorTone: 'emerald',
                },
              ],
            },
          ],
          keyTakeaways: [
            '`msgFlags` uses `0x01` (`authFlag`), `0x02` (`privFlag`), and `0x04` (`reportableFlag`); setting `privFlag` without `authFlag` is rejected.',
            'SNMPv3 validates `msgAuthoritativeEngineID`, `EngineBoots`, and `EngineTime` within a `150`-second window to block replay attacks.',
            'Under `authPriv`, `msgGlobalData` stays readable for routing/dispatch while `msgData` (`ScopedPDU`) is encrypted.',
          ],
        },
      ],
      keyTakeaways: [
        'Use `UDP 161` for manager-to-agent polling and `UDP 162` for agent-to-manager traps and acknowledged informs.',
        'MIB objects are addressed by hierarchical dot-notation OIDs such as `1.3.6.1.2.1` (MIB-2).',
        'Prefer SNMPv3 `authPriv` (SHA-2 plus AES) with VACM views over plaintext v1/v2c community strings.',
        'USM `EngineBoots` and `EngineTime` enforce a `150`-second anti-replay window, preventing captured packets from being re-injected.',
      ],
    },
    {
      id: 'ccna-snmp-syslog-qos-mgmt-s2',
      heading: 'Syslog Architecture, Severities & Message Format',
      summary:
        'Configure Syslog destinations, facilities, accurate timestamps, severity levels 0–7, and decode the RFC 5424/3164 PRI header.',
      content: [
        'Syslog provides lightweight, event-driven logging so Cisco IOS-XE devices immediately report interface transitions, routing neighbor flaps, security violations, and hardware faults. This part covers local and remote logging destinations, the eight severity levels, and the exact wire format used in RFC 5424 and legacy RFC 3164 datagrams.',
      ],
      lessons: [
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s2-l1',
          heading: 'Syslog Logging Destinations, Facilities & Timestamps',
          summary: 'Route IOS-XE event messages to console, VTY monitor, RAM buffer, or remote UDP 514 collectors with accurate timestamps.',
          content: [
            'Cisco IOS-XE generates structured event messages (such as `%LINEPROTO-5-UPDOWN`) and delivers them independently to multiple destinations: the serial console, active SSH/Telnet monitor sessions, an internal RAM buffer (`show logging`), and remote Syslog servers over `UDP 514` (by default; TCP/TLS is optional on supported platforms).',
            'Each remote message is tagged with a numeric facility code identifying the message category—commonly `local0` (`16`) through `local7` (`23`), with `local7` as the Cisco IOS-XE default so collectors can separate network gear logs from Linux system logs. Always enable `service timestamps log datetime msec localtime show-timezone` alongside NTP so correlation timelines align across devices.',
          ],
          comparisonTable: {
            headers: ['Destination', 'IOS-XE Command', 'Default Level', 'Persistence & Notes'],
            rows: [
              ['Console', '`logging console <level>`', '`debugging` (`7`)', 'Shown only on physical console; can exhaust CPU under heavy debug'],
              ['Terminal Monitor', '`logging monitor <level>`', '`debugging` (`7`)', 'Requires per-session `terminal monitor` on VTY/SSH lines'],
              ['Buffered (RAM)', '`logging buffered <size> <level>`', '`debugging` (`7`)', 'Circular RAM buffer; erased on reload; view with `show logging`'],
              ['Trap (Remote Host)', '`logging host <ip>` / `logging trap <level>`', '`informational` (`6`)', 'Sent over `UDP 514` (unacknowledged); persists off-box after reload'],
              ['Flash / Disk', '`logging persistent`', 'Optional (off)', 'Writes log files to flash storage across reboots on supported platforms'],
            ],
          },
          callout: {
            type: 'best-practice',
            title: 'Prevent Split Commands & Missing Timezones',
            body: 'Apply `logging synchronous` under `line con 0` and `line vty 0 4` so incoming Syslog alerts redraw your CLI prompt cleanly instead of splitting a command mid-keystroke. Combine with NTP and `service timestamps log datetime msec localtime show-timezone`.',
          },
          keyTakeaways: [
            'IOS-XE defaults to `local7` (facility `23`) and `UDP 514` for remote Syslog collectors.',
            'RAM buffers (`logging buffered`) vanish on reboot, making a remote `logging host` essential for post-crash forensics.',
            'A leading `*` before a log timestamp means the clock is not authoritative; a leading `.` indicates NTP sync was lost.',
          ],
        },
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s2-l2',
          heading: 'Syslog Severity Levels (0–7) & Trap Filtering',
          summary: 'Memorize all eight Syslog severity values and apply cumulative threshold filtering cleanly.',
          content: [
            'Every Syslog message carries a severity integer from `0` (most urgent) to `7` (most verbose). Configuring a threshold level on any IOS-XE destination is cumulative: setting `logging trap warnings` (`4`) transmits level `4` and every more severe level (`0`, `1`, `2`, `3`, and `4`), while suppressing levels `5`, `6`, and `7`.',
            'Notice that IOS-XE embeds the severity digit directly inside the console mnemonic `%FACILITY-SEVERITY-MNEMONIC`. For example, `%LINK-3-UPDOWN` represents an interface physical state transition at severity `3` (`Errors`), whereas `%LINEPROTO-5-UPDOWN` marks a line-protocol change at severity `5` (`Notifications`).',
          ],
          comparisonTable: {
            headers: ['Code', 'Keyword', 'Meaning', 'Typical Cisco IOS-XE Example'],
            rows: [
              ['`0`', '`emergencies`', 'System is unusable', 'Kernel panic or complete platform halt'],
              ['`1`', '`alerts`', 'Immediate action needed', 'Critical thermal shutdown imminent'],
              ['`2`', '`critical`', 'Critical conditions', 'Power supply failure or fan tray fault'],
              ['`3`', '`errors`', 'Error conditions', '`%LINK-3-UPDOWN` interface went down'],
              ['`4`', '`warnings`', 'Warning conditions', '`%SPANTREE-4-LOOPGUARD` or config warning'],
              ['`5`', '`notifications`', 'Normal but significant condition', '`%LINEPROTO-5-UPDOWN`, `%SYS-5-CONFIG_I`'],
              ['`6`', '`informational`', 'Informational messages', '`%SEC-6-IPACCESSLOGP` ACL permit/deny log'],
              ['`7`', '`debugging`', 'Debug-level messages', 'Output from `debug ip ospf adj` or packet traces'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Lower Number Equals Higher Urgency',
            body: 'Level `0` (`emergencies`) is the highest urgency and level `7` (`debugging`) is the lowest. Setting `logging trap notifications` (`5`) includes `0`–`5` and drops ACL informational (`6`) and debug (`7`) logs.',
          },
          keyTakeaways: [
            'Memorize levels `0`–`7`: Emergencies, Alerts, Critical, Errors, Warnings, Notifications, Informational, Debugging.',
            'Threshold filtering captures the configured number and all lower numbers (`0` through `N`).',
            'By default, remote Syslog traps export levels `0`–`6` (`informational`), excluding `debugging` (`7`).',
          ],
        },
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s2-l3',
          heading: 'Syslog PRI Calculation & RFC 5424 / 3164 Format',
          summary: 'Calculate the decimal PRI prefix and inspect every ordered field in an RFC 5424 Syslog UDP payload.',
          content: [
            'Before writing a human-readable message string, a Syslog sender packs both Facility and Severity into a single ASCII decimal header value enclosed in angle brackets: `<PRI>`. The formula is `PRI = (Facility × 8) + Severity`. For example, default Cisco `local7` (`23`) with `Notifications` (`5`) produces `(23 × 8) + 5 = 189`, transmitted on the wire as `<189>`.',
            'RFC 5424 standardizes the modern Syslog payload using space-delimited ASCII header fields followed by optional structured data and UTF-8 `MSG` text, replacing the ambiguous timestamps and missing year values of legacy BSD Syslog (RFC 3164, which places `Mmm dd hh:mm:ss HOSTNAME TAG: MSG` directly after `<PRI>`). Receivers reverse the formula via integer division (`PRI / 8` = Facility) and modulo (`PRI mod 8` = Severity).',
          ],
          sequence: [
            {
              label: 'Event Raised by IOS-XE Subsystem',
              detail: 'An interface transition triggers `%LINEPROTO-5-UPDOWN` with severity `5` and configured facility `local7` (`23`).',
            },
            {
              label: 'PRI Prefix Encoding',
              detail: 'IOS-XE computes `(23 × 8) + 5 = 189` and formats the opening bytes as `<189>`.',
            },
            {
              label: 'Header & Timestamp Assembly',
              detail: 'RFC 5424 appends `VERSION` (`1`), ISO 8601 `TIMESTAMP`, `HOSTNAME`, `APP-NAME`, `PROCID`, `MSGID`, and `STRUCTURED-DATA` (or `-`).',
            },
            {
              label: 'UDP 514 Delivery & Collector Parsing',
              detail: 'The router sends one unacknowledged `UDP 514` datagram. The collector divides `PRI` by `8` to recover facility `23` and remainder `5`.',
            },
          ],
          headerDiagrams: [
            {
              id: 'ccna-syslog-pri-rfc5424',
              title: 'Syslog PRI & Message Format (RFC 5424)',
              subtitle: 'Space-delimited ASCII/UTF-8 header (RFC 3164 omits VERSION/PROCID/MSGID/SD and uses Mmm dd hh:mm:ss timestamps)',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 (Protocol 17, UDP)',
                'UDP Header (8 B, dst port 514)',
                'Syslog Message (RFC 5424)',
              ],
              totalOverheadBytes: 'Variable ASCII/UTF-8 header (typically 40–100 bytes before MSG body)',
              fields: [
                {
                  name: 'PRI (<Facility × 8 + Severity>)',
                  bits: '24–40 bits (3–5 B ASCII)',
                  offset: 'Byte 0 (starts `<`)',
                  valueExample: '<189> (local7, notice)',
                  description: 'Decimal value `0`–`191` in angle brackets packing Facility (`PRI / 8`, `0`–`23`) and Severity (`PRI mod 8`, `0`–`7`). Identical in both RFC 3164 and RFC 5424.',
                  colorTone: 'amber',
                },
                {
                  name: 'VERSION',
                  bits: '8 bits (1 B ASCII)',
                  offset: 'Immediately after `>`',
                  valueExample: '1 (followed by SP)',
                  description: 'RFC 5424 protocol version (`1`). Present only in RFC 5424; legacy RFC 3164 begins the BSD timestamp directly after `>`.',
                  colorTone: 'cyan',
                },
                {
                  name: 'TIMESTAMP',
                  bits: 'Variable (ISO 8601 ASCII)',
                  offset: 'Field 2 (SP-delimited)',
                  valueExample: '2026-12-24T14:05:12.412Z',
                  description: 'RFC 3339 / ISO 8601 timestamp including year, optional milliseconds, and UTC `Z` or offset (or `-` NILVALUE). RFC 3164 uses `Dec 24 14:05:12` without year or timezone.',
                  colorTone: 'blue',
                },
                {
                  name: 'HOSTNAME',
                  bits: 'Variable (1–255 B ASCII)',
                  offset: 'Field 3 (SP-delimited)',
                  valueExample: 'R1-EDGE.corp.local',
                  description: 'FQDN, static IP, or hostname identifying the originating network device (or `-` if unavailable).',
                  colorTone: 'emerald',
                },
                {
                  name: 'APP-NAME',
                  bits: 'Variable (1–48 B ASCII)',
                  offset: 'Field 4 (SP-delimited)',
                  valueExample: 'LINEPROTO (or `-`)',
                  description: 'Device process or IOS-XE subsystem generating the event (RFC 5424).',
                  colorTone: 'violet',
                },
                {
                  name: 'PROCID',
                  bits: 'Variable (1–128 B ASCII)',
                  offset: 'Field 5 (SP-delimited)',
                  valueExample: '412 (or `-`)',
                  description: 'Process identifier or discontinuity marker used by collectors to detect restarts of the logging daemon.',
                  colorTone: 'zinc',
                },
                {
                  name: 'MSGID',
                  bits: 'Variable (1–32 B ASCII)',
                  offset: 'Field 6 (SP-delimited)',
                  valueExample: 'UPDOWN (or `-`)',
                  description: 'Event type identifier enabling collector correlation rules without regex parsing of free-form text.',
                  colorTone: 'zinc',
                },
                {
                  name: 'STRUCTURED-DATA',
                  bits: 'Variable (UTF-8)',
                  offset: 'Field 7 (SP-delimited)',
                  valueExample: '[meta sequenceId="42"] or `-`',
                  description: 'Zero or more bracketed key-value elements carrying machine-readable metadata, or `-` when omitted.',
                  colorTone: 'violet',
                },
                {
                  name: 'MSG',
                  bits: 'Variable (UTF-8)',
                  offset: 'Field 8 (Remainder)',
                  valueExample: 'Interface GigabitEthernet0/1, changed state to up',
                  description: 'Free-form human-readable event text describing what occurred on the device.',
                  colorTone: 'emerald',
                },
              ],
            },
          ],
          keyTakeaways: [
            'Compute `PRI = (Facility × 8) + Severity`; default `local7` (`23`) plus `Errors` (`3`) equals `<187>`.',
            'RFC 5424 adds `VERSION`, year-aware ISO 8601 timestamps, `APP-NAME`/`PROCID`/`MSGID`, and `STRUCTURED-DATA`.',
            'Cisco IOS-XE defaults to legacy RFC 3164 formatting unless configured for RFC 5424 (`logging origin-id` / `service timestamps`).',
          ],
        },
      ],
      keyTakeaways: [
        'Use remote Syslog (`UDP 514`) because RAM buffers clear on reload and console debugging can overwhelm CPU.',
        'Syslog severities run from `0` (Emergencies) to `7` (Debugging), and IOS-XE filters cumulatively from `0` up to the configured threshold.',
        'Decode any `<PRI>` tag by dividing by `8` for Facility and taking the remainder for Severity.',
        'Synchronize device clocks with NTP so Syslog timestamps remain comparable across switches and routers.',
      ],
    },
    {
      id: 'ccna-snmp-syslog-qos-mgmt-s3',
      heading: 'QoS Per-Hop Behaviors (PHB), Marking & Traffic Conditioning',
      summary:
        'Apply DiffServ classification, 802.1Q CoS and IPv4 DSCP/ECN marking, CBWFQ/LLQ queuing, WRED congestion avoidance, and policing versus shaping.',
      content: [
        'Voice, interactive video, and critical business traffic share the same Ethernet trunks and WAN uplinks as bulk file transfers. Quality of Service (QoS) manages bandwidth, delay, jitter, and packet loss during congestion through Differentiated Services (DiffServ) Per-Hop Behaviors (PHB). This part follows a packet from edge classification and marking through egress queuing, WRED drop avoidance, and token-bucket policing or shaping.',
      ],
      lessons: [
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s3-l1',
          heading: 'QoS Overview, Trust Boundaries & Classification',
          summary: 'Contrast Best Effort, IntServ, and DiffServ models, establish trust boundaries, and introduce MQC classification.',
          content: [
            'Four measurable impairments define network quality: bandwidth (link capacity), delay (one-way latency, target `150 ms` or less for VoIP), jitter (variation in packet arrival delay, target `30 ms` or less for VoIP), and packet loss (target `1%` or less for VoIP). QoS cannot manufacture bandwidth, so its primary job is to protect delay-sensitive flows whenever an interface queue fills.',
            'Modern enterprises implement DiffServ rather than Best Effort (no differentiation) or IntServ (per-flow RSVP reservations that do not scale). Under DiffServ, edge switches define a trust boundary—typically trusting markings from managed IP phones while resetting untrusted PC markings to `0`—and apply policies using Cisco Modular QoS CLI (MQC): `class-map` (classify), `policy-map` (mark/queue/police/shape), and `service-policy` (attach to interface).',
          ],
          comparisonTable: {
            headers: ['QoS Model', 'State / Signaling', 'Scalability', 'Typical Role'],
            rows: [
              ['Best Effort', 'None (FIFO only)', 'Unlimited', 'Home links and uncontended LAN access'],
              ['IntServ (RSVP)', 'Per-flow end-to-end reservation', 'Low (core router state grows per flow)', 'Specialized WAN call-admission setups'],
              ['DiffServ (PHB)', 'Class markings (`DSCP` / `CoS`) inside packet header', 'High (stateless per-hop forwarding)', 'Enterprise campus, data center, and WAN QoS'],
            ],
          },
          keyTakeaways: [
            'VoIP design targets: one-way delay `<= 150 ms`, jitter `<= 30 ms`, and packet loss `<= 1%`.',
            'Enforce the trust boundary as close to the endpoint as possible so untrusted hosts cannot self-mark traffic as voice (`EF`).',
            'MQC separates traffic selection (`class-map`), actions (`policy-map`), and interface direction (`service-policy input|output`).',
          ],
        },
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s3-l2',
          heading: 'Layer 2 CoS (PCP) & Layer 3 DSCP Marking',
          summary: 'Inspect the 4-byte IEEE 802.1Q PCP/CoS field and the IPv4 DSCP/ECN byte, plus CS, AF, and EF codepoint mappings.',
          content: [
            'Layer 2 Ethernet switches mark priority using the 3-bit Priority Code Point (PCP)—widely called Class of Service (CoS)—inside the 4-byte IEEE 802.1Q tag (`0`–`7`). Because untagged access frames lack an 802.1Q tag, CoS exists only on trunk links or voice-VLAN-tagged phone frames; once a packet crosses a Layer 3 router boundary, the Ethernet header is rewritten and only the Layer 3 header persists.',
            'Layer 3 IPv4 (Byte 1) and IPv6 (Traffic Class Byte 1) preserve QoS end-to-end using the 6-bit Differentiated Services Code Point (DSCP, `0`–`63`, RFC 2474) plus 2-bit Explicit Congestion Notification (ECN, RFC 3168). DSCP defines Class Selector (`CS0`–`CS7`, backward-compatible with IP Precedence), Assured Forwarding (`AFxy`, 4 classes × 3 drop precedences where `AFx3` drops first), and Expedited Forwarding (`EF = 46`, voice bearer).',
          ],
          headerDiagrams: [
            {
              id: 'ccna-dot1q-pcp-cos-tag',
              title: 'IEEE 802.1Q Tag & PCP/CoS Field (4 Bytes)',
              subtitle: 'Layer 2 Priority Code Point (CoS) inserted between Source MAC and EtherType on trunk and voice-VLAN frames',
              encapsulationStack: [
                'Ethernet II Header (Dst/Src MAC)',
                'IEEE 802.1Q Tag (4 B, TPID 0x8100)',
              ],
              totalOverheadBytes: '4 bytes added to standard 14-byte Ethernet II header',
              fields: [
                {
                  name: 'TPID (Tag Protocol Identifier)',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '0x8100',
                  description: 'Identifies the following 2 bytes as an IEEE 802.1Q VLAN tag instead of a payload EtherType.',
                  colorTone: 'zinc',
                },
                {
                  name: 'PCP (CoS — Priority Code Point)',
                  bits: '3 bits',
                  offset: 'Byte 2, bits 0–2',
                  valueExample: '101 (CoS 5, Voice)',
                  description: 'Values `0`–`7` indicating Layer 2 frame priority (`5` for voice bearer, `4` for video, `3` for signaling, `0` default best effort). Present only when 802.1Q tagged.',
                  colorTone: 'amber',
                },
                {
                  name: 'DEI (Drop Eligible Indicator)',
                  bits: '1 bit',
                  offset: 'Byte 2, bit 3',
                  valueExample: '0',
                  description: 'Formerly CFI. When set to `1`, marks the frame as eligible to be dropped first during Layer 2 congestion.',
                  colorTone: 'cyan',
                },
                {
                  name: 'VID (VLAN Identifier)',
                  bits: '12 bits',
                  offset: 'Bytes 2–3 (low 12 bits)',
                  valueExample: '100 (Voice VLAN)',
                  description: 'Identifies the IEEE 802.1Q VLAN (`1`–`4094`; `0` denotes a priority-tagged frame carrying CoS with no VLAN ID, and `4095` is reserved).',
                  colorTone: 'blue',
                },
              ],
            },
            {
              id: 'ccna-ipv4-dscp-ecn-byte',
              title: 'IPv4 DSCP / ECN Byte (RFC 2474 / RFC 3168)',
              subtitle: 'IPv4 Header Byte 1 (and IPv6 Traffic Class Byte 1) carrying 6-bit DSCP PHB and 2-bit ECN signals end-to-end across routers',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0800)',
                'IPv4 Header (Byte 1: DSCP / ECN)',
              ],
              totalOverheadBytes: '1 byte (replaces legacy 8-bit ToS byte inside the 20-byte IPv4 header)',
              fields: [
                {
                  name: 'DSCP Class / Precedence Bits',
                  bits: '3 bits',
                  offset: 'Byte 1, bits 0–2',
                  valueExample: '101 (Class 5 / EF)',
                  description: 'Most significant 3 bits of DSCP. Aligns with legacy IP Precedence (`CS0`–`CS7`) and maps directly to 802.1Q CoS (`0`–`7`) at L2/L3 boundaries.',
                  colorTone: 'blue',
                },
                {
                  name: 'DSCP Sub-Class / Drop Precedence',
                  bits: '3 bits',
                  offset: 'Byte 1, bits 3–5',
                  valueExample: '110 (completes EF=46)',
                  description: 'In Assured Forwarding (`AFxy`), bits 3–4 encode drop precedence (`01`=low `AFx1`, `10`=med `AFx2`, `11`=high `AFx3`) and bit 5 is `0`. Together with bits 0–2 forms `0`–`63`.',
                  colorTone: 'emerald',
                },
                {
                  name: 'ECN (Explicit Congestion Notification)',
                  bits: '2 bits',
                  offset: 'Byte 1, bits 6–7',
                  valueExample: '10 (ECT(0)) / 11 (CE)',
                  description: 'Signals congestion without dropping packets (RFC 3168): `00`=Non-ECT, `10`=ECT(0), `01`=ECT(1), and `11`=CE (Congestion Experienced, set by congested routers).',
                  colorTone: 'amber',
                },
              ],
            },
          ],
          comparisonTable: {
            headers: ['PHB Name', 'Binary (6-bit)', 'DSCP Decimal', 'CoS / IPP', 'Typical Traffic Class'],
            rows: [
              ['`CS0` (Default)', '`000000`', '`0`', '`0`', 'Best-effort general data'],
              ['`AF11` / `AF12` / `AF13`', '`001010`–`001110`', '`10` / `12` / `14`', '`1`', 'Bulk / lower-priority data (`AF13` drops first)'],
              ['`AF21` / `AF22` / `AF23`', '`010010`–`010110`', '`18` / `20` / `22`', '`2`', 'Transactional business applications'],
              ['`AF31` / `AF32` / `AF33`', '`011010`–`011110`', '`26` / `28` / `30`', '`3`', 'Mission-critical data or call signaling'],
              ['`CS3`', '`011000`', '`24`', '`3`', 'Voice call signaling (SIP / SCCP)'],
              ['`AF41` / `AF42` / `AF43`', '`100010`–`100110`', '`34` / `36` / `38`', '`4`', 'Interactive video conferencing'],
              ['`EF` (Expedited)', '`101110`', '`46`', '`5`', 'Voice bearer (RTP) — strict priority LLQ'],
              ['`CS6`', '`110000`', '`48`', '`6`', 'Routing protocol control (OSPF / BGP / EIGRP)'],
            ],
          },
          keyTakeaways: [
            '802.1Q CoS (PCP) is a 3-bit Layer 2 field (`0`–`7`) lost on untagged access links and L3 hops unless mapped to DSCP.',
            'DSCP uses 6 bits (`0`–`63`) in IPv4 Byte 1 (and IPv6 Traffic Class); `AFxy` computes as `8x + 2y` with higher `y` dropped first.',
            'Remember core PHBs: `EF` (`46`, voice), `AF41` (`34`, video), `CS3` (`24`, signaling), `CS6` (`48`, routing), `CS0` (`0`, default).',
          ],
        },
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s3-l3',
          heading: 'Queuing (CBWFQ, LLQ) & Congestion Avoidance (WRED)',
          summary: 'Protect real-time audio with LLQ strict priority, guarantee class bandwidth via CBWFQ, and avoid tail drop using WRED.',
          content: [
            'Classification and marking accomplish nothing until an egress interface experiences congestion and invokes its scheduler. Simple First-In First-Out (FIFO) queues transmit packets in arrival order, allowing large file downloads to delay voice packets. Class-Based Weighted Fair Queuing (CBWFQ) creates separate queues per MQC class with guaranteed minimum bandwidth shares (`bandwidth` or `bandwidth percent`).',
            'Because CBWFQ still allows queued data packets to precede voice packets between turns, Low Latency Queuing (LLQ) adds one or more strict-priority queues (`priority <kbps>` or `priority percent`) serviced ahead of all CBWFQ queues. During congestion, IOS-XE automatically polices the LLQ priority class to its configured rate so voice cannot starve routing protocols or data. To prevent tail-drop TCP global synchronization across bulk queues, Weighted Random Early Detection (WRED, `random-detect dscp-based`) selectively drops higher drop-precedence TCP packets (such as `AFx3` before `AFx1`) before the queue overflows.',
          ],
          comparisonTable: {
            headers: ['Mechanism', 'Category', 'How It Handles Congestion', 'Best Fit'],
            rows: [
              ['FIFO', 'Queuing', 'Single queue; transmits in arrival order', 'Uncongested links only'],
              ['CBWFQ', 'Queuing', 'Per-class queues with guaranteed minimum bandwidth share', 'Critical data, video, bulk classes'],
              ['LLQ', 'Queuing', 'CBWFQ plus strict-priority queue with built-in congestion policer', 'VoIP (`EF`) and low-latency media'],
              ['Tail Drop', 'Queue full behavior', 'Drops all new arrivals once buffer hits 100%, triggering TCP global sync', 'Default when WRED is disabled'],
              ['WRED', 'Congestion avoidance', 'Probabilistically drops lower-priority TCP flows early (or sets ECN CE)', 'Data classes (`AFxy`); ineffective on UDP'],
            ],
          },
          callout: {
            type: 'rfc-note',
            title: 'WRED Targets TCP, Not Voice UDP',
            body: 'TCP responds to a single dropped packet by backing off its congestion window, making WRED ideal for `AF` data queues. Voice RTP runs over UDP and has no window backoff, so never apply WRED inside the LLQ voice priority queue.',
          },
          keyTakeaways: [
            'CBWFQ guarantees minimum bandwidth per class; LLQ adds a strict-priority queue serviced before all CBWFQ queues.',
            'During congestion, an LLQ `priority` queue enforces an implicit policer to prevent starving control and data queues.',
            'WRED avoids tail-drop TCP global synchronization by dropping higher drop-precedence packets (`AFx3` before `AFx1`) progressively.',
          ],
        },
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s3-l4',
          heading: 'Traffic Policing vs. Traffic Shaping',
          summary: 'Distinguish token-bucket policing (drop or re-mark, inbound/outbound) from traffic shaping (buffer and smooth, outbound only).',
          content: [
            'Both policing and shaping meter packet rates against a token bucket defined by Committed Information Rate (`CIR`), Committed Burst (`Bc`), and interval `Tc = Bc / CIR` (`Be` covers excess burst). Their difference lies in how each handles packets that exceed the configured rate.',
            'Traffic policing (`police`) acts immediately without buffering: conforming packets transmit, while exceeding or violating packets are dropped or re-marked to a lower DSCP (such as `CS0`). Policing works both inbound and outbound—ideal for ISP edge enforcement or limiting untrusted inputs. Traffic shaping (`shape average`) operates strictly outbound, delaying excess packets inside a buffer so they transmit smoothly at the target rate without sudden drops, trading lower packet loss for added delay and jitter.',
          ],
          comparisonTable: {
            headers: ['Attribute', 'Traffic Policing (`police`)', 'Traffic Shaping (`shape average`)'],
            rows: [
              ['Direction', 'Inbound or outbound', 'Outbound only'],
              ['Excess Packet Action', 'Drop immediately or re-mark DSCP/CoS down', 'Buffer in queue and release steadily later'],
              ['Added Latency / Jitter', 'None (no queuing delay)', 'Increases delay and jitter when buffer fills'],
              ['TCP Behavior', 'Sawtooth retransmissions on sudden drops', 'Smoother throughput with fewer retransmissions'],
              ['Typical Use Case', 'ISP ingress caps, LLQ priority protection, DoS rate-limiting', 'Matching a router’s egress rate to a sub-rate WAN CIR'],
            ],
          },
          keyTakeaways: [
            'Policing drops or re-marks excess traffic immediately and applies inbound or outbound.',
            'Shaping buffers excess packets outbound to smooth bursts and match a downstream sub-rate WAN circuit.',
            'When shaping on a WAN edge, nest a child CBWFQ/LLQ policy inside the parent shaper so voice stays prioritized during buffering.',
          ],
        },
      ],
      keyTakeaways: [
        'Use DiffServ PHB markings—CoS (`0`–`7`) at Layer 2 and DSCP (`0`–`63`) at Layer 3—established at a defined trust boundary.',
        'Pair LLQ for real-time voice (`EF 46`) with CBWFQ for business applications and WRED for TCP congestion avoidance.',
        'Policing drops or re-marks excess packets (inbound or outbound); shaping buffers them outbound to eliminate burst drops.',
        'Token-bucket rates derive from `CIR` and `Bc` over time interval `Tc = Bc / CIR`.',
      ],
    },
    {
      id: 'ccna-snmp-syslog-qos-mgmt-s4',
      heading: 'Secure Remote Management (SSHv2) & File Transfers (TFTP/FTP/SCP)',
      summary:
        'Harden VTY remote administration with SSHv2 and RSA keys, and select between TFTP, FTP, and SCP for IOS image and configuration transfers.',
      content: [
        'Device administration and software maintenance both move sensitive data—usernames, passwords, running configurations, and IOS-XE binaries—across the network. This part replaces plaintext Telnet with encrypted SSHv2 and compares TFTP, FTP, and SCP transfer mechanics for backups and upgrades.',
      ],
      lessons: [
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s4-l1',
          heading: 'SSHv2 Prerequisites, RSA Keys & VTY Hardening',
          summary: 'Contrast Telnet (TCP 23) with SSHv2 (TCP 22) and trace every IOS-XE prerequisite required before enabling SSHv2.',
          content: [
            'Telnet (`TCP 23`) transmits every keystroke—including enable passwords and running configurations—in plaintext, making it unsuitable for production networks. Secure Shell version 2 (SSHv2, `TCP 22`, RFC 4251) establishes an encrypted, integrity-protected management session using asymmetric host keys for identity and symmetric encryption (such as AES) for session traffic.',
            'Cisco IOS-XE refuses to generate RSA keys or accept SSHv2 logins until specific prerequisites are met in order: a non-default `hostname`, an `ip domain name`, an RSA modulus of at least `2048` bits (modern CCNA best practice; SSHv2 requires a minimum `768`-bit modulus on older IOS), a local user or AAA method, `ip ssh version 2`, and `transport input ssh` plus `login local` under `line vty`. Default IOS-XE SSH timers are `120` seconds idle negotiation timeout and `3` authentication retries.',
          ],
          sequence: [
            {
              label: 'Set Identity Parameters',
              detail: 'Configure a non-default `hostname` and `ip domain name` because IOS-XE builds the RSA key label as `<hostname>.<domain>`.',
            },
            {
              label: 'Generate RSA Key Pair',
              detail: 'Run `crypto key generate rsa modulus 2048` to generate the server host key pair (keys below `768` bits block SSHv2).',
            },
            {
              label: 'Enforce SSHv2 & Local Credentials',
              detail: 'Create `username <user> privilege 15 algorithm-type scrypt secret <pass>` and issue `ip ssh version 2` to disable fallback to SSHv1.',
            },
            {
              label: 'Restrict VTY Lines',
              detail: 'Under `line vty 0 15`, configure `transport input ssh`, `login local`, and an `exec-timeout` (plus `access-class` ACL to limit source management subnets).',
            },
          ],
          keyTakeaways: [
            'SSHv2 operates on `TCP 22` with encrypted authentication and sessions, replacing plaintext Telnet (`TCP 23`).',
            'IOS-XE requires a non-default hostname, domain name, RSA key pair (`>= 2048` bits recommended), and `ip ssh version 2`.',
            'Always set `transport input ssh` on `line vty` so Telnet connections are explicitly rejected.',
          ],
        },
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s4-l2',
          heading: 'TFTP, FTP & SCP for IOS Images & Config Transfers',
          summary: 'Compare UDP 69 TFTP, TCP 20/21 FTP, and TCP 22 SCP for backing up configs and staging Cisco IOS-XE images.',
          content: [
            'Backing up startup configurations and deploying Cisco IOS-XE software images rely on three primary transfer protocols. Trivial File Transfer Protocol (TFTP, `UDP 69`, RFC 1350) performs unauthenticated, unencrypted stop-and-wait transfers using small 512-byte default blocks, making it simple for isolated recovery yet slow and risky for large multi-hundred-megabyte IOS-XE images.',
            'File Transfer Protocol (FTP, RFC 959) runs over reliable TCP using port `21` for control commands and port `20` (active mode) or a negotiated ephemeral port (passive mode) for data. FTP scales far better than TFTP for large images, though usernames, passwords, and file contents travel in cleartext. Secure Copy (SCP) layers file transfers directly over SSHv2 (`TCP 22`), encrypting both authentication and image payloads (requiring `ip scp server enable` if the router serves files). Always run `verify /sha512 flash:<image>` or `verify /md5` before reloading into a new binary.',
          ],
          comparisonTable: {
            headers: ['Protocol', 'Transport & Port', 'Authentication', 'Encryption', 'Best Operational Use'],
            rows: [
              ['TFTP (RFC 1350)', '`UDP 69`', 'None', 'None', 'Small configs or isolated lab/ROMMON recovery'],
              ['FTP (RFC 959)', '`TCP 21` ctrl / `20` active data', 'Username & password (plaintext)', 'None', 'Fast bulk IOS staging on isolated management LANs'],
              ['SCP (over SSHv2)', '`TCP 22`', 'SSHv2 local / AAA credentials', 'Full session encryption', 'Production backups and image uploads over shared networks'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Active vs. Passive FTP Firewall Ports',
            body: 'In active FTP, the server initiates a data connection from source port `TCP 20` back to the client’s ephemeral port—often blocked by NAT or stateful firewalls. In passive FTP (`ip ftp passive`, IOS-XE default), the client initiates both control (`TCP 21`) and data connections to server-assigned ephemeral ports.',
          },
          keyTakeaways: [
            'TFTP uses `UDP 69` with no auth or encryption; FTP uses `TCP 21` (control) and `TCP 20` (active data) with plaintext credentials.',
            'SCP encrypts both credentials and payloads inside SSHv2 (`TCP 22`), making it the preferred production transfer method.',
            'Confirm sufficient flash capacity (`dir flash:`) and validate image checksums (`verify /sha512`) before changing `boot system`.',
          ],
        },
      ],
      keyTakeaways: [
        'Harden remote access by enforcing `ip ssh version 2`, `2048`-bit RSA keys, `login local`, and `transport input ssh`.',
        'Choose SCP (`TCP 22`) over plaintext FTP (`TCP 20/21`) and unauthenticated TFTP (`UDP 69`) across production networks.',
        'Always verify copied IOS-XE binaries with `verify /sha512` (or `verify /md5`) prior to scheduling a reboot.',
      ],
    },
    {
      id: 'ccna-snmp-syslog-qos-mgmt-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Verify SNMPv3, Syslog, QoS policy-maps, SSHv2 sessions, and file transfers, and resolve common management-plane outages.',
      content: [
        'Management-plane and QoS faults often go unnoticed until an incident occurs—when missing Syslog events, rejected SNMPv3 polls, failed SSH logins, or unprioritized voice queues delay recovery. This final part consolidates IOS-XE verification commands and examines five failure modes tied directly to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s5-l1',
          heading: 'Verification Commands for SNMP, Syslog, QoS & SSH',
          summary: 'Map each management service and QoS stage to the IOS-XE show command that proves packet counters and security state.',
          content: [
            'Confirming that a configuration line exists in `running-config` does not prove traffic is passing or matching policies. Operators pair status commands (`show ip ssh`, `show snmp user`) with packet-counter commands (`show snmp`, `show logging`, `show policy-map interface`) to verify active sessions, dropped packets, and matched class bytes.',
          ],
          comparisonTable: {
            headers: ['Service / Area', 'IOS-XE Command', 'Key Output Fields to Inspect'],
            rows: [
              ['SNMPv3 Agents', '`show snmp` / `show snmp user` / `show snmp group`', 'Packet counters, bad version/auth drops, `authPriv` algorithm, EngineID'],
              ['Syslog Events', '`show logging`', 'Trap host reachability, severity level, buffer drops, timestamp prefix'],
              ['QoS Policies', '`show policy-map interface <int>`', 'Per-class `offered rate`, `drop rate`, `police` conformed/exceeded, LLQ queue depth'],
              ['SSHv2 Access', '`show ip ssh` / `show ssh`', 'SSH version (`2.0`), timeout, retries, cipher suites, active user sessions'],
              ['Flash & Transfer', '`dir flash:` / `show file systems` / `verify /sha512`', 'Free flash bytes, boot image name, cryptographic hash match'],
            ],
          },
          keyTakeaways: [
            '`show policy-map interface` proves whether QoS classes actually match packets and whether policing or shaping drops occur.',
            '`show snmp` counters separate ACL drops from SNMPv3 authentication or EngineID mismatches.',
            '`show ip ssh` confirms active SSH version, authentication retries, and timeout values.',
          ],
        },
        {
          id: 'ccna-snmp-syslog-qos-mgmt-s5-l2',
          heading: 'Diagnosing Management Plane & Transfer Failures',
          summary: 'Follow a structured four-step triage order from Layer 3 reachability through protocol ports, credentials, and local resources.',
          content: [
            'When an NMS cannot poll a switch, Syslog goes dark, or an SCP copy stalls, isolate the fault layer by layer before modifying crypto or ACL settings. Start with source-interface routing, verify permitted TCP/UDP ports, inspect authentication/time alignment, and finally check device buffers or flash space.',
          ],
          sequence: [
            {
              label: 'Verify L3 Reachability & Source Interface',
              detail: 'Ping the NMS/Syslog/file server from the configured management loopback or SVI (`ip tftp source-interface`, `logging source-interface`, `snmp-server trap-source`).',
            },
            {
              label: 'Audit Ports & ACL Directionality',
              detail: 'Confirm `UDP 161` inbound to the agent, `UDP 162` and `UDP 514` outbound to collectors, and `TCP 22` (SSH/SCP) or `TCP 20/21` (FTP) are permitted.',
            },
            {
              label: 'Check Crypto, Credentials & NTP Sync',
              detail: 'Compare SNMPv3 `authPriv` hashes/ciphers, EngineIDs, and NTP clock drift (`show clock`, `show ntp status`); confirm SSHv2 RSA key modulus and `login local`.',
            },
            {
              label: 'Inspect Counters, Buffers & Flash Space',
              detail: 'Check `show logging` dropped-message counters, `show policy-map interface` queue drops, and `dir flash:` free bytes before retrying file copies.',
            },
          ],
          keyTakeaways: [
            'Mismatched source interfaces frequently cause return-path ACL or firewall drops for SNMP, Syslog, and TFTP.',
            'Checking packet counters (`show snmp`, `show logging`, `show policy-map interface`) shortens fault isolation.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'SNMPv3 authPriv Polling Fails After EngineID Change or Clock Jump',
          triggerCondition: 'An SNMPv3 user is configured with the wrong remote EngineID for Informs, or device clocks jump beyond `150` seconds without NTP sync.',
          behavior: 'The agent or manager rejects packets during USM verification (see Part 1) and increments `usmStatsNotInTimeWindows` or `usmStatsWrongDigests`, leaving the NMS with blank graphs.',
          remediation: 'Synchronize NTP on both devices, confirm identical SHA-2/AES algorithms and passwords, and configure matching EngineIDs for SNMPv3 informs (`show snmp engineID`).',
          relatedProtocol: 'SNMPv3 / USM (Part 1)',
        },
        {
          title: 'Syslog Server Misses Events or Displays Unsorted Timestamps',
          triggerCondition: '`logging trap` is left at a lower numeric threshold such as `warnings` (`4`) while waiting for `notifications` (`5`) or ACL logs (`6`), or `service timestamps` is missing.',
          behavior: 'Events above the configured threshold never leave the router (see Part 2), and missing or unsynchronized timestamps obscure the chronological sequence across devices.',
          remediation: 'Set `logging trap informational` (`6`) or `notifications` (`5`) as needed, enable `service timestamps log datetime msec localtime show-timezone`, and point all devices at the same NTP servers.',
          relatedProtocol: 'Syslog (Part 2)',
        },
        {
          title: 'Voice Jitter Persists Because Access Port Strips CoS Marking',
          triggerCondition: 'An access switch port connected to an IP phone lacks a QoS trust policy (or the phone shares the port with an untrusted PC that overwrites DSCP).',
          behavior: 'Incoming `CoS 5` / `DSCP EF` markings are re-marked to `0` (`CS0`) at the access edge (see Part 3), placing voice packets into the default CBWFQ queue behind bulk TCP transfers.',
          remediation: 'Apply an edge MQC trust policy (or `auto qos voip cisco-phone`) that trusts the IP phone’s voice VLAN while resetting untrusted PC frames to `DSCP 0`, and verify hits in `show policy-map interface`.',
          relatedProtocol: 'QoS Marking / LLQ (Part 3)',
        },
        {
          title: 'SSHv2 Refuses Connections After RSA Key Generation or VTY Change',
          triggerCondition: 'An engineer configures `transport input ssh` on `line vty 0 15` before setting `ip domain name`, generating a `>= 2048`-bit RSA key, or creating a `login local` user.',
          behavior: 'New TCP `22` connections receive connection refused or immediate authentication failure, locking out remote administrators (see Part 4) while Telnet (`TCP 23`) is disabled.',
          remediation: 'Connect via the console port, configure `hostname`, `ip domain name`, `crypto key generate rsa modulus 2048`, `ip ssh version 2`, and `username ... secret`, then verify via `show ip ssh`.',
          relatedProtocol: 'SSHv2 (Part 4)',
        },
        {
          title: 'IOS Image Copy Fails Over TFTP/FTP or Exhausts Flash',
          triggerCondition: 'A large IOS-XE image is copied via TFTP over a lossy WAN link, FTP hits a firewall blocking active data port `TCP 20`, or `flash:` lacks free space.',
          behavior: 'Transfers stall, time out, or write a truncated binary (see Part 4) that fails integrity verification and leaves the device unable to boot the new image.',
          remediation: 'Use passive FTP or SCP (`TCP 22`), set the correct source interface, delete obsolete images only after confirming free space with `dir flash:`, and run `verify /sha512 flash:<image>`.',
          relatedProtocol: 'TFTP / FTP / SCP (Part 4)',
        },
      ],
      keyTakeaways: [
        'Use `show snmp`, `show logging`, `show policy-map interface`, `show ip ssh`, and `verify /sha512` to confirm live behavior.',
        'Always verify NTP synchronization when troubleshooting SNMPv3 replay drops or skewed Syslog timelines.',
        'Confirm free flash space and hash integrity before altering `boot system` statements after any file transfer.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-snmpv3-authpriv',
      title: 'SNMPv3 Group, View & authPriv User Configuration',
      mode: 'Global Config',
      syntax:
        'snmp-server group <name> v3 priv [read <view>] [access <acl>] / snmp-server user <user> <group> v3 auth sha <pw> priv aes 128 <pw>',
      purpose:
        'Restrict SNMP polling and traps to an authenticated, AES-encrypted SNMPv3 USM user bound to a read-only MIB view and ACL.',
      exampleConfig: `ip access-list standard ACL-NMS
 permit 10.10.99.50
snmp-server view VIEW-RO iso included
snmp-server group GRP-NETOPS v3 priv read VIEW-RO access ACL-NMS
snmp-server user NMS-USER GRP-NETOPS v3 auth sha AuthStr0ng2026 priv aes 128 PrivStr0ng2026
snmp-server host 10.10.99.50 version 3 priv NMS-USER
snmp-server enable traps snmp linkdown linkup`,
      sampleOutput: `SW1# show snmp user
User name: NMS-USER
Engine ID: 800000090300AABBCC001100
storage-type: nonvolatile   active
Authentication Protocol: SHA
Privacy Protocol: AES128
Group-name: GRP-NETOPS`,
      annotations: [
        {
          token: 'v3 priv',
          explanation: 'Enforces SNMPv3 `authPriv` (both HMAC authentication and symmetric encryption). On IOS-XE 17, `auth sha-2 256` can also replace legacy `sha`.',
        },
        {
          token: 'access ACL-NMS',
          explanation: 'Limits SNMP polling strictly to authorized NMS host `10.10.99.50`.',
        },
        {
          token: 'storage-type: nonvolatile',
          explanation: 'Confirms the user persists across reloads once saved (`write memory`).',
        },
      ],
    },
    {
      id: 'cmd-ccna-syslog-config',
      title: 'Syslog Host, Severity Trap & Timestamps',
      mode: 'Global Config',
      syntax:
        'logging host <ip> / logging trap <level> / logging facility <facility> / service timestamps log datetime msec localtime show-timezone',
      purpose:
        'Send millisecond-timestamped Syslog events up to a chosen severity threshold to a central UDP 514 collector and keep an enlarged RAM buffer.',
      exampleConfig: `service timestamps log datetime msec localtime show-timezone
logging buffered 65536 informational
logging console warnings
logging facility local7
logging trap notifications
logging source-interface Loopback0
logging host 10.10.99.60`,
      sampleOutput: `R1# show logging | include logging|Trap
Trap logging: level notifications, 184 message lines logged
    Logging to 10.10.99.60  (udp port 514, audit disabled,
      link up), 184 message lines logged`,
      annotations: [
        {
          token: 'datetime msec localtime show-timezone',
          explanation: 'Embeds date, millisecond precision, local timezone name, and offset for accurate cross-device event correlation.',
        },
        {
          token: 'logging trap notifications',
          explanation: 'Exports levels `0`–`5` (`emergencies` through `notifications`) to the collector while filtering `6` and `7`.',
        },
        {
          token: 'logging source-interface Loopback0',
          explanation: 'Ensures every Syslog datagram originates from the stable loopback management IP.',
        },
      ],
    },
    {
      id: 'cmd-ccna-sshv2-hardening',
      title: 'SSHv2 RSA Key Generation & VTY Line Hardening',
      mode: 'Global Config',
      syntax:
        'ip domain name <domain> / crypto key generate rsa modulus 2048 / ip ssh version 2 / line vty 0 15 -> transport input ssh',
      purpose:
        'Enable encrypted SSHv2 remote management on TCP 22, disable plaintext Telnet, and enforce local scrypt-hashed authentication.',
      exampleConfig: `hostname R1-EDGE
ip domain name corp.local
username netadmin privilege 15 algorithm-type scrypt secret Str0ngAdm1n2026
crypto key generate rsa modulus 2048
ip ssh version 2
ip ssh time-out 60
ip ssh authentication-retries 3
line vty 0 15
 login local
 transport input ssh
 logging synchronous
 exec-timeout 10 0`,
      sampleOutput: `R1-EDGE# show ip ssh
SSH Enabled - version 2.0
Authentication methods:publickey,keyboard-interactive,password
Authentication timeout: 60 secs; Authentication retries: 3
Minimum expected Diffie Hellman key size : 2048 bits`,
      annotations: [
        {
          token: 'modulus 2048',
          explanation: 'Generates a `2048`-bit RSA host key pair (required by modern security baselines; never use `512`-bit keys).',
        },
        {
          token: 'ip ssh version 2',
          explanation: 'Blocks downgrade attempts to vulnerable SSHv1.',
        },
        {
          token: 'transport input ssh',
          explanation: 'Permits only SSH on VTY lines, rejecting plaintext Telnet (`TCP 23`).',
        },
      ],
    },
    {
      id: 'cmd-ccna-file-transfer',
      title: 'IOS & Config Backup via TFTP, FTP & SCP',
      mode: 'Privileged EXEC',
      syntax:
        'copy {running-config | flash:<file>} {tftp: | ftp: | scp:} / verify /sha512 flash:<image>',
      purpose:
        'Back up running configurations or stage Cisco IOS-XE images securely and validate checksum integrity before reloading.',
      exampleConfig: `R1-EDGE# copy running-config tftp://10.10.99.70/R1-EDGE-bak.cfg
R1-EDGE# copy ftp://netops:LabPass@10.10.99.70/c8000-image.bin flash:
R1-EDGE# copy scp://netadmin@10.10.99.70/c8000-image.bin flash:
R1-EDGE# verify /sha512 flash:c8000-image.bin`,
      sampleOutput: `R1-EDGE# copy scp://netadmin@10.10.99.70/c8000-image.bin flash:
Destination filename [c8000-image.bin]?
Password:
Sending file modes: C0644 412891024 c8000-image.bin
!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
412891024 bytes copied in 38.412 secs (10748907 bytes/sec)`,
      annotations: [
        {
          token: 'tftp://',
          explanation: 'Unauthenticated `UDP 69` copy; reserve for small backups on isolated management segments.',
        },
        {
          token: 'scp://',
          explanation: 'Encrypted `TCP 22` transfer over SSHv2; enable `ip scp server enable` on the router when pushing files to it.',
        },
        {
          token: 'verify /sha512',
          explanation: 'Compares the on-flash cryptographic digest against Cisco’s published hash to detect truncated or tampered binaries.',
        },
      ],
    },
    {
      id: 'cmd-ccna-mgmt-qos-verify',
      title: 'Verify SSH, Syslog & QoS Policy-Map Counters',
      mode: 'Privileged EXEC',
      syntax: 'show ssh / show logging / show policy-map interface <interface>',
      purpose:
        'Confirm active SSHv2 administrator sessions, inspect buffered Syslog history, and validate live QoS classification, LLQ, and drop counters.',
      exampleConfig: `R1-EDGE# show ssh
R1-EDGE# show logging last 20
R1-EDGE# show policy-map interface GigabitEthernet0/0/1`,
      sampleOutput: `R1-EDGE# show policy-map interface GigabitEthernet0/0/1
 GigabitEthernet0/0/1
  Service-policy output: PM-WAN-EDGE
    Class-map: CM-VOICE (match-all)
      48210 packets, 10220520 bytes
      5 minute offered rate 128000 bps, drop rate 0000 bps
      Match: dscp ef (46)
      Priority: 20% (20000 kbps), burst bytes 500000
      Queueing: queue depth 0, output drops 0
    Class-map: class-default (match-any)
      910442 packets, 892233160 bytes
      5 minute offered rate 4120000 bps, drop rate 12000 bps`,
      annotations: [
        {
          token: 'show ssh',
          explanation: 'Lists active inbound SSHv2 sessions, encryption cipher, HMAC algorithm, and authenticated username.',
        },
        {
          token: 'show logging',
          explanation: 'Displays Syslog server status, trap threshold, dropped message count, and RAM-buffered event lines.',
        },
        {
          token: 'offered rate ... drop rate',
          explanation: 'Verifies whether packets match each DSCP class and whether LLQ priority queuing or policing is dropping traffic.',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-dhcp-dns-ntp',
      targetTitle: 'DHCP, DNS & NTP Services',
      relationship: 'depends-on',
      explanation:
        'Syslog timestamps and SNMPv3 EngineTime anti-replay validation (150-second window) rely directly on accurate NTP clock synchronization and DNS name resolution.',
      examScenario:
        'A router loses NTP sync and drifts ahead by 5 minutes; SNMPv3 authPriv alerts begin failing anti-replay checks while Syslog timelines diverge from peer switches.',
    },
    {
      targetTopicId: 'ccna-security-threats-aaa-vpn',
      targetTitle: 'Security Concepts, Hardening, MFA, AAA & IPsec VPNs',
      relationship: 'secures',
      explanation:
        'SSHv2 VTY hardening and SCP file transfers pair with Type 9 scrypt local secrets or AAA (TACACS+/RADIUS) authentication to protect device administration.',
      examScenario:
        'Securing remote CLI access combines `ip ssh version 2` and `transport input ssh` with `aaa authentication login` backed by TACACS+ and local scrypt fallback.',
    },
    {
      targetTopicId: 'ccna-ipv4-acls',
      targetTitle: 'IPv4 Access Control Lists',
      relationship: 'interacts-with',
      explanation:
        'Management ACLs filter who may reach SSHv2 (`TCP 22`) and SNMP (`UDP 161`), and ACL `log` keywords generate severity-6 Syslog entries.',
      examScenario:
        'Applying a `vty access-class` ACL permits only the jump host subnet on `TCP 22` while denying unauthorized remote SSH and Telnet scans.',
    },
    {
      targetTopicId: 'ccna-rest-apis-json-automation',
      targetTitle: 'REST APIs, JSON & Automation Tools',
      relationship: 'monitors',
      explanation:
        'Modern network automation supplements legacy SNMP polling (`UDP 161`) and Syslog (`UDP 514`) with structured REST/NETCONF APIs and model-driven telemetry.',
      examScenario:
        'An operator compares SNMPv3 MIB polling against RESTCONF/JSON payloads for pulling structured interface operational state into an automation pipeline.',
    },
  ],
  labGuide: {
    title: 'Deploying SNMPv3, Syslog, DiffServ QoS & SSHv2 on a Campus Edge',
    estimatedMinutes: 40,
    difficulty: 'Intermediate',
    topologyPresetId: 'enarsi-sec-services',
    objectives: [
      'Configure SNMPv3 `authPriv` with SHA and AES-128 restricted by a named standard ACL.',
      'Enable timestamped Syslog traps (`notifications`) to a remote collector with `logging synchronous`.',
      'Build an MQC policy classifying `DSCP EF` into LLQ and shaping outbound WAN bandwidth.',
      'Harden VTY access with `2048`-bit RSA keys, SSHv2, and verify config backup via SCP.',
    ],
    devices: [
      {
        name: 'SW1',
        role: 'Access Switch / SNMPv3 Agent',
        platform: 'Cisco IOS-XE Catalyst 9300',
        interfaces: ['Gi1/0/1 (Phone/PC)', 'Gi1/0/24 (Trunk to R1)', 'Vlan99 (10.10.99.2/24)'],
      },
      {
        name: 'R1',
        role: 'WAN Edge Router / QoS & SSHv2',
        platform: 'Cisco IOS-XE Catalyst 8000v',
        interfaces: ['Gi0/0/0 (10.10.99.1/24)', 'Gi0/0/1 (WAN 198.51.100.1/30)', 'Lo0 (10.255.0.1/32)'],
      },
      {
        name: 'SRV1',
        role: 'NMS / Syslog / SCP Server',
        platform: 'Linux Management Host',
        interfaces: ['eth0 (10.10.99.50/24)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Harden SSHv2 & Local Scrypt Admin on R1 and SW1',
        instruction:
          'Configure `hostname`, `ip domain name corp.local`, a local `privilege 15` scrypt account, `2048`-bit RSA keys, `ip ssh version 2`, and `transport input ssh` on `line vty 0 15`.',
        cliHint: 'crypto key generate rsa modulus 2048 -> ip ssh version 2 -> line vty 0 15',
        verificationCommand: 'show ip ssh',
        expectedResult:
          'Output confirms `SSH Enabled - version 2.0`, minimum DH key size `2048 bits`, and Telnet connections are refused.',
      },
      {
        stepNumber: 2,
        title: 'Configure SNMPv3 authPriv & Syslog Export',
        instruction:
          'Create standard ACL `ACL-NMS` permitting `10.10.99.50`, define an SNMPv3 `priv` group and `authPriv` user, then point Syslog (`notifications`, `local7`) with millisecond timestamps at `10.10.99.50`.',
        cliHint: 'snmp-server group GRP-NETOPS v3 priv read VIEW-RO access ACL-NMS -> logging host 10.10.99.50',
        verificationCommand: 'show snmp user && show logging',
        expectedResult:
          '`show snmp user` displays SHA and AES128 active in `GRP-NETOPS`, and `show logging` confirms UDP 514 trap delivery to `10.10.99.50`.',
      },
      {
        stepNumber: 3,
        title: 'Apply MQC Voice LLQ & Egress WAN Shaping',
        instruction:
          'Match `dscp ef` in `CM-VOICE`, assign `priority percent 20` inside child policy `PM-WAN-EDGE`, nest it under a `shape average 50000000` parent policy, and attach outbound to `Gi0/0/1`.',
        cliHint: 'policy-map PM-SHAPE-50M -> class class-default -> shape average 50000000 -> service-policy PM-WAN-EDGE',
        verificationCommand: 'show policy-map interface GigabitEthernet0/0/1',
        expectedResult:
          'Parent shaper shows `50000000 bps` target rate and child `CM-VOICE` class shows `Match: dscp ef (46)` with LLQ priority enabled.',
      },
      {
        stepNumber: 4,
        title: 'Back Up Configuration via SCP & Check File Integrity',
        instruction:
          'Enable `ip scp server enable` on R1, copy `running-config` to `scp://netadmin@10.10.99.50/R1-bak.cfg`, and run `dir flash:` to inspect available space for image upgrades.',
        cliHint: 'copy running-config scp://netadmin@10.10.99.50/R1-bak.cfg',
        verificationCommand: 'dir flash:',
        expectedResult:
          'SCP transfer completes cleanly over TCP `22` without plaintext credentials, and `dir flash:` lists ample free bytes.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          'SRV1 receives ICMP ping replies from R1, yet SNMPv3 `authPriv` polls time out with zero MIB results.',
        rootCause:
          'ACL `ACL-NMS` or an interface ACL blocks `UDP 161`, or the AES/SHA credentials or EngineTime (`> 150 s` drift) do not match.',
        fix: 'Verify `UDP 161` hits, inspect `show snmp` error counters, match SHA/AES parameters, and restore NTP sync.',
      },
      {
        symptom:
          'Syslog collector shows `%LINK-3-UPDOWN` alerts during interface flaps, but never records `%SYS-5-CONFIG_I` configuration changes.',
        rootCause:
          '`logging trap` is configured at `errors` (`3`) or `warnings` (`4`), filtering out severity `5` (`notifications`).',
        fix: 'Raise the threshold to `logging trap notifications` (`5`) or `informational` (`6`) and confirm in `show logging`.',
      },
      {
        symptom:
          'Voice calls sound choppy during FTP image staging across `Gi0/0/1` despite `CM-VOICE` existing in the running configuration.',
        rootCause:
          'The service policy was not attached outbound on `Gi0/0/1`, or access switch `SW1` reset `DSCP EF` (`46`) down to `CS0` (`0`) at the untrusted port.',
        fix: 'Trust the phone marking on `SW1`, attach the parent shaper plus child LLQ outbound on `Gi0/0/1`, and verify packet counters increment under `CM-VOICE`.',
      },
    ],
  },
};
