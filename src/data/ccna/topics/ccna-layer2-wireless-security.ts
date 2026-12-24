import type { Topic } from '@/types/curriculum';

export const ccnaLayer2WirelessSecurityTopic: Topic = {
  id: 'ccna-layer2-wireless-security',
  certId: 'ccna-200-301',
  domainId: 'ccna-d5',
  blueprintCode: '5.3',
  title: 'Layer 2 Security (Port Security, DHCP Snooping, DAI) & Wireless Security',
  subtitle:
    'Port Security & Err-Disable Recovery, DHCP Snooping & Option 82, Dynamic ARP Inspection, WPA/WPA2/WPA3 (SAE & 802.1X), and WLC GUI WLAN Setup',
  summary:
    'Master Cisco access-layer and wireless security for CCNA 200-301 v1.1 (5.7, 5.9, 5.10): static, dynamic, and sticky Port Security with violation modes and err-disable recovery; DHCP Snooping trusted/untrusted roles, binding database, rate limiting, and Option 82; Dynamic ARP Inspection against the binding table; WPA/WPA2/WPA3 ciphers, 4-way handshake, SAE Dragonfly, and PMF; plus WLC GUI WPA2-PSK WLAN provisioning.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 65,
  protocolTags: ['Security', 'Switching', 'DHCP', 'Wireless', 'Troubleshooting'],
  rfcReferences: ['RFC 826', 'RFC 2131', 'RFC 3046', 'RFC 7664', 'IEEE 802.11i', 'IEEE 802.11w'],
  officialDocs: [
    {
      title: 'Security Configuration Guide: Configuring Port Security, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/sec/b_179_sec_9300_cg/configuring_port_security.html',
      note: 'Covers static/dynamic/sticky MAC learning, maximum limits, violation actions, and err-disable recovery.',
    },
    {
      title: 'Security Configuration Guide: Configuring DHCP Snooping & DAI, Cisco IOS XE 17',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/sec/b_179_sec_9300_cg/configuring_dhcp_snooping.html',
      note: 'Documents trusted/untrusted ports, binding database, Option 82 insertion, and Dynamic ARP Inspection.',
    },
    {
      title: 'RFC 826 — An Ethernet Address Resolution Protocol',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc826',
      note: 'Defines the 28-byte ARP payload fields (SHA, SPA, THA, TPA) validated by Dynamic ARP Inspection.',
    },
    {
      title: 'RFC 7664 — Dragonfly Key Exchange',
      source: 'IETF RFC',
      url: 'https://datatracker.ietf.org/doc/html/rfc7664',
      note: 'Defines the password-authenticated zero-knowledge exchange standardized in WPA3-SAE.',
    },
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Covers Domain 5.7 (L2 security), 5.9 (WPA/WPA2/WPA3), and 5.10 (WLC GUI WPA2-PSK WLAN config).',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Access L2 Switch (Catalyst 9200 / 2960-X)',
      roleInDomain: 'Enforces Port Security, DHCP Snooping, and DAI directly on untrusted user ports before traffic reaches the distribution layer.',
      protocolExchange: 'Learns endpoint MACs, builds the DHCP Snooping binding table from trusted uplinks, and inspects ARP frames against that table.',
      failureImpact: 'Forgetting `trust` on the uplink drops every DHCP lease and breaks ARP resolution across the VLAN.',
    },
    {
      equipmentType: 'Distribution L3 Switch / DHCP Relay',
      roleInDomain: 'Acts as default gateway SVI and forwards client DHCP broadcasts via `ip helper-address` to the central DHCP server.',
      protocolExchange: 'Receives trusted trunked frames; handles Option 82 `giaddr 0.0.0.0` packets when `ip dhcp relay information trust-all` is enabled.',
      failureImpact: 'Without Option 82 alignment between L2 access switches and L3 relays, legitimate client DHCP Requests are silently discarded.',
    },
    {
      equipmentType: 'Wireless LAN Controller (AireOS / Catalyst 9800)',
      roleInDomain: 'Terminates centralized WLAN security policies (WPA2-PSK, WPA3-SAE, 802.1X) and coordinates EAPOL 4-way handshakes.',
      protocolExchange: 'Pushes SSID, VLAN mapping, AES cipher, and PMF settings to lightweight APs over CAPWAP Control tunnels.',
      failureImpact: 'A mismatch between client capabilities and mandatory PMF or cipher selection prevents Wi-Fi association.',
    },
    {
      equipmentType: 'RADIUS / AAA Server (Cisco ISE)',
      roleInDomain: 'Authenticates wireless users and devices individually under WPA2/WPA3-Enterprise (`802.1X`) and derives unique per-session keys.',
      protocolExchange: 'Exchanges EAP messages inside RADIUS packets (`UDP 1812`) with the WLC and returns the Master Session Key (MSK).',
      failureImpact: 'Unreachable AAA servers halt new Enterprise wireless logins while Personal PSK/SAE SSIDs continue independently.',
    },
  ],
  prerequisites: ['ccna-vlans-trunking', 'ccna-cisco-wireless-wlc'],
  relatedTopicIds: [
    'ccna-vlans-trunking',
    'ccna-dhcp-dns-ntp',
    'ccna-cisco-wireless-wlc',
    'ccna-security-threats-aaa-vpn',
  ],
  sections: [
    {
      id: 'ccna-layer2-wireless-security-s1',
      heading: 'Switch Port Security & Access-Layer Defense',
      summary:
        'Map the access-layer Layer 2 defense pipeline and configure Port Security MAC learning, maximum limits, violation actions, and err-disable recovery.',
      content: [
        'Enterprise Ethernet access ports sit directly in wall jacks where unauthorized devices can plug in freely. This part frames the three-layer Cisco switch defense pipeline—Port Security, DHCP Snooping, and Dynamic ARP Inspection—and then drills into Port Security MAC learning methods, violation modes, and automatic `err-disabled` recovery.',
      ],
      equipmentDiagram: {
        id: 'ccna-l2-fhs-pipeline-diagram',
        title: 'Access-Layer L2 Security Pipeline & Wireless Security Boundary',
        caption: 'Untrusted user ports pass through Port Security, DHCP Snooping, and DAI while trusted uplinks carry authorized DHCP/ARP traffic and AP CAPWAP tunnels to the WLC and AAA servers.',
        nodes: [
          { id: 'pc', label: 'Wired Endpoint', role: 'Untrusted Access Port', x: 75, y: 65, tone: 'emerald' },
          { id: 'wifi', label: 'Wi-Fi Client + AP', role: 'WPA2/WPA3 + PMF', x: 75, y: 195, tone: 'cyan' },
          { id: 'sw', label: 'Access Switch', role: 'Port Sec / Snooping / DAI', x: 260, y: 130, tone: 'blue' },
          { id: 'dist', label: 'Dist L3 Switch', role: 'Trusted Uplink / Relay', x: 440, y: 65, tone: 'amber' },
          { id: 'wlc', label: 'WLC (GUI WLAN)', role: '802.11i / SAE Control', x: 440, y: 195, tone: 'violet' },
          { id: 'svc', label: 'DHCP & RADIUS', role: 'Leases / 802.1X ISE', x: 600, y: 130, tone: 'rose' },
        ],
        links: [
          { fromId: 'pc', toId: 'sw', label: 'Untrusted Edge', protocol: 'Ethernet / ARP / DHCP' },
          { fromId: 'wifi', toId: 'sw', label: 'WPA2/WPA3 Over Air', protocol: '802.11 + CAPWAP' },
          { fromId: 'sw', toId: 'dist', label: 'Snooping + DAI Trust', protocol: '802.1Q Trunk' },
          { fromId: 'sw', toId: 'wlc', label: 'CAPWAP Control/Data', protocol: 'UDP 5246/5247' },
          { fromId: 'dist', toId: 'svc', label: 'Opt 82 / Helper', protocol: 'DHCP Relay' },
          { fromId: 'wlc', toId: 'svc', label: 'EAP / MSK Auth', protocol: 'RADIUS 1812' },
        ],
      },
      lessons: [
        {
          id: 'ccna-layer2-wireless-security-s1-l1',
          heading: 'Layer 2 Threat Landscape & Defense-in-Depth Pipeline',
          summary: 'Connect CAM overflow, rogue DHCP, and ARP spoofing directly to Port Security, DHCP Snooping, and DAI.',
          content: [
            'Default Ethernet switching assumes every connected device is honest: a switch learns any source MAC it sees, forwards any DHCP reply, and lets endpoints answer ARP requests for any IP address. Without access-layer controls, three classic LAN threats disrupt availability and confidentiality: MAC flooding (overflowing the CAM table so switches flood unicast traffic), rogue DHCP servers (handing out fake gateways), and ARP cache poisoning (redirecting host-to-gateway traffic for interception).',
            'Cisco switches defeat these three threats sequentially using complementary mechanisms. Port Security caps and validates Layer 2 source MAC addresses entering an access port. DHCP Snooping separates untrusted access ports from trusted uplinks to block rogue DHCP replies while recording valid `MAC + IP + VLAN + Port` leases. Dynamic ARP Inspection (DAI) then consults that snooping binding database to validate every ARP Request and Reply on untrusted ports.',
          ],
          keyTakeaways: [
            'Port Security mitigates MAC flooding and unauthorized switch-port swaps.',
            'DHCP Snooping blocks rogue DHCP servers and builds the binding table required by DAI (Part 2).',
            'DAI uses the DHCP Snooping binding table to drop spoofed ARP packets (Part 3).',
          ],
        },
        {
          id: 'ccna-layer2-wireless-security-s1-l2',
          heading: 'Port Security MAC Learning: Static, Dynamic & Sticky',
          summary: 'Configure access/trunk prerequisites, default maximum MAC limits, and static vs dynamic vs sticky persistence.',
          content: [
            'Before enabling `switchport port-security`, the interface must be explicitly placed in static `access` or `trunk` mode (`switchport mode access` or `switchport mode trunk`). IOS-XE rejects Port Security on ports left in `dynamic auto` or `dynamic desirable` negotiation mode.',
            'Once enabled, Port Security enforces a default maximum of `1` secure MAC address per port (`switchport port-security maximum <count>`). For an access port supporting an IP phone daisy-chained to a PC, raise the maximum to `2` (or `3` if voice VLAN uses a separate learned MAC). Remember that `switchport port-security` does not turn on by default—you must enter it on each target port.',
            'Secure MAC addresses populate in three ways: static entries typed manually (`mac-address <mac>`) that persist in `running-config`, dynamic entries learned on the fly that disappear after reload or port flap, and `sticky` entries (`mac-address sticky`) that learn dynamically like dynamic MACs but automatically write themselves into `running-config` as `sticky <mac>` lines. Sticky MACs survive a reload only after you copy `running-config` to `startup-config`.',
          ],
          comparisonTable: {
            headers: ['Learning Method', 'CLI Command', 'Stored in Running-Config', 'Survives Reload'],
            rows: [
              ['Dynamic (Default)', '(default when enabled)', 'No (RAM only)', 'No'],
              ['Static', '`switchport port-security mac-address <mac>`', 'Yes', 'Yes (once saved)'],
              ['Sticky', '`switchport port-security mac-address sticky`', 'Yes (auto-converted)', 'Yes (after `copy run start`)'],
            ],
          },
          keyTakeaways: [
            'Port Security requires static `switchport mode access` or `switchport mode trunk` before activation.',
            'The default maximum secure MAC limit is `1`; raise it when an IP phone shares a port with a PC.',
            'Sticky MAC addresses write into `running-config` automatically, but must be saved to `startup-config` to persist across reboots.',
          ],
        },
        {
          id: 'ccna-layer2-wireless-security-s1-l3',
          heading: 'Violation Modes (Protect, Restrict, Shutdown) & Err-Disable Recovery',
          summary: 'Compare protect, restrict, and shutdown violation actions and automate err-disabled port recovery.',
          content: [
            'A security violation triggers either when an unknown MAC attempts to exceed `maximum` addresses on a port, or when a MAC already secured on one port appears on another port in the same VLAN. Cisco IOS-XE supports three violation actions, with `shutdown` as the default.',
            'In `protect` mode, unauthorized frames are silently dropped while permitted MACs keep working—no syslog message, no SNMP trap, and the security violation counter does not increment. In `restrict` mode, unauthorized frames are likewise dropped while valid traffic continues, but the switch sends a syslog/SNMP notification and increments the violation counter. In `shutdown` mode, the switch logs the event, increments the counter, and immediately disables the interface into the `err-disabled` state.',
            'A port placed into `err-disabled` remains unusable until an administrator runs `shutdown` followed by `no shutdown`. To automate recovery after a cooling-off period, enable `errdisable recovery cause psecure-violation` globally; the default recovery timer (`errdisable recovery interval`) is `300` seconds.',
          ],
          comparisonTable: {
            headers: ['Violation Mode', 'Drops Bad Traffic', 'Increments Counter', 'Syslog / SNMP Trap', 'Port State'],
            rows: [
              ['`protect`', 'Yes', 'No', 'No', 'Stays `up/up` (`Secure-up`)'],
              ['`restrict`', 'Yes', 'Yes', 'Yes', 'Stays `up/up` (`Secure-up`)'],
              ['`shutdown` (Default)', 'Yes (all traffic)', 'Yes', 'Yes', '`err-disabled` (`Secure-shutdown`)'],
            ],
          },
          keyTakeaways: [
            'Default violation mode is `shutdown`, transitioning the interface into `err-disabled`.',
            '`protect` drops silently without counting; `restrict` drops, logs, and increments the violation counter.',
            'Global `errdisable recovery cause psecure-violation` auto-restores ports after `300` seconds by default.',
          ],
        },
      ],
      keyTakeaways: [
        'Port Security validates static, dynamic, or sticky MAC addresses on explicitly configured access or trunk ports.',
        'Know the exact behavioral differences across `protect`, `restrict`, and `shutdown` violation modes.',
        'Save `running-config` to retain sticky MAC addresses across switch reloads.',
      ],
    },
    {
      id: 'ccna-layer2-wireless-security-s2',
      heading: 'DHCP Snooping & Binding Database Construction',
      summary:
        'Separate untrusted access ports from trusted uplinks, construct the DHCP Snooping binding table, rate-limit bursts, and prevent Option 82 drops.',
      content: [
        'DHCP Snooping acts as a Layer 2 DHCP firewall on Catalyst switches, blocking unauthorized DHCP server replies from user ports while building the trusted `MAC-to-IP` database required by DAI (Part 3). This part traces trusted versus untrusted message filtering, binding table maintenance, rate limiting, and the default Option 82 pitfall.',
      ],
      lessons: [
        {
          id: 'ccna-layer2-wireless-security-s2-l1',
          heading: 'Trusted vs Untrusted Ports & DHCP Message Filtering',
          summary: 'Apply global and per-VLAN snooping and mark only uplinks toward legitimate DHCP servers as trusted.',
          content: [
            'When you enable DHCP Snooping globally (`ip dhcp snooping`) and per VLAN (`ip dhcp snooping vlan <id>`), every switch port in those VLANs defaults to `untrusted`. You must explicitly mark ports facing an authorized DHCP server, upstream L3 relay router, or trunk carrying valid server replies with `ip dhcp snooping trust`.',
            'On untrusted access ports, the switch permits outbound client DHCP messages (`DHCPDISCOVER`, `DHCPREQUEST`, `DHCPRELEASE`, `DHCPDECLINE`, `DHCPINFORM`) and discards incoming server messages (`DHCPOFFER`, `DHCPACK`, `DHCPNAK`). It also checks that the Layer 2 Ethernet source MAC matches the DHCP client hardware address (`chaddr`) field by default (MAC verification), stopping clients from sending spoofed `DHCPRELEASE` messages on behalf of neighbors.',
            'On trusted ports, all DHCP message types pass freely without `chaddr` blocking, and the switch snoops returning `DHCPACK` packets to record confirmed IP leases inside its binding table.',
          ],
          comparisonTable: {
            headers: ['DHCP Message Type', 'Direction / Sender', 'Untrusted Port Action', 'Trusted Port Action'],
            rows: [
              ['`DISCOVER` / `REQUEST`', 'Client -> Server', 'Permitted (if `chaddr` matches Src MAC)', 'Permitted'],
              ['`RELEASE` / `DECLINE`', 'Client -> Server', 'Permitted (must match binding + MAC)', 'Permitted'],
              ['`OFFER` / `ACK` / `NAK`', 'Server -> Client', 'Dropped immediately', 'Permitted (`ACK` populates binding DB)'],
            ],
          },
          keyTakeaways: [
            'Enabling `ip dhcp snooping` requires both global activation and `ip dhcp snooping vlan <id>`.',
            'All ports default to untrusted; mark uplinks toward authorized DHCP servers or relays with `ip dhcp snooping trust`.',
            'Untrusted ports drop server replies (`OFFER`, `ACK`, `NAK`) and verify Ethernet source MAC against DHCP `chaddr`.',
          ],
        },
        {
          id: 'ccna-layer2-wireless-security-s2-l2',
          heading: 'Binding Database, Rate Limiting & Option 82 Behavior',
          summary: 'Inspect binding entries, throttle DHCP floods with limit rate, and resolve the giaddr 0.0.0.0 Option 82 trap.',
          content: [
            'Every successful lease observed on a trusted port inserts a row into the DHCP Snooping binding database containing five key values: client `MAC Address`, assigned `IP Address`, remaining `Lease` duration (in seconds), `Type` (`dhcp-snooping`), `VLAN`, and ingress `Interface`. Because the binding table resides in RAM by default, a switch reload clears all entries unless you configure a persistent binding agent database file (for example, to flash or TFTP).',
            'To prevent DHCP starvation floods on untrusted user ports, configure `ip dhcp snooping limit rate <pps>` (for example, `10` packets per second). If an untrusted port exceeds that threshold, the switch drops the excess DHCP traffic and transitions the port to `err-disabled`, recoverable manually or via `errdisable recovery cause dhcp-rate-limit`.',
            'By default on Cisco IOS-XE switches, DHCP Snooping also enables Option 82 (DHCP Relay Agent Information, RFC 3046) insertion globally. When an L2 switch inserts Option 82 into a client `DISCOVER`, the packet still carries `giaddr = 0.0.0.0` because the switch is not routing. An upstream IOS-XE L3 router running `ip helper-address` drops packets containing Option 82 with `giaddr = 0.0.0.0` by default—so either disable Option 82 insertion with `no ip dhcp snooping information option` on the L2 switch or enable `ip dhcp relay information trust-all` on the upstream relay router.',
          ],
          callout: {
            type: 'exam-trap',
            title: 'Option 82 Enabled by Default Breaks Helper Relays',
            body: 'If clients suddenly stop getting leases right after enabling `ip dhcp snooping`—even with trusted uplinks configured—check Option 82. Disabling insertion with `no ip dhcp snooping information option` on the Layer 2 switch fixes the `giaddr 0.0.0.0` drop immediately.',
          },
          keyTakeaways: [
            'The binding database records `MAC`, `IP`, `Lease`, `Type`, `VLAN`, and `Interface` from snooped `DHCPACK` packets.',
            '`ip dhcp snooping limit rate <pps>` puts flooding untrusted ports into `err-disabled`.',
            'Option 82 is enabled by default on IOS-XE; disable it with `no ip dhcp snooping information option` on L2 switches unless the upstream relay trusts `giaddr 0.0.0.0`.',
          ],
        },
      ],
      keyTakeaways: [
        'Enable DHCP Snooping globally and per VLAN, then trust only uplinks toward valid DHCP servers.',
        'Rate-limit untrusted ports to mitigate DHCP starvation floods.',
        'Account for default Option 82 insertion (`giaddr 0.0.0.0`) whenever an L3 router relays DHCP.',
      ],
    },
    {
      id: 'ccna-layer2-wireless-security-s3',
      heading: 'Dynamic ARP Inspection (DAI)',
      summary:
        'Trace the RFC 826 ARP fields DAI inspects, differentiate trusted ports from static ARP ACL exceptions, and configure rate limits and optional checks.',
      content: [
        'Once DHCP Snooping builds an authoritative record of who owns every IPv4 address in a VLAN, Dynamic ARP Inspection (DAI) enforces that truth against Address Resolution Protocol traffic. This part walks through the 28-byte ARP payload, DAI trust logic, static ARP ACLs for servers, rate limiting, and optional header cross-checks.',
      ],
      lessons: [
        {
          id: 'ccna-layer2-wireless-security-s3-l1',
          heading: 'ARP Packet Structure & DAI Inspection Fields',
          summary: 'Inspect the 28-byte RFC 826 ARP payload and see exactly how DAI verifies Sender MAC and IP claims.',
          content: [
            'Address Resolution Protocol (RFC 826) resolves an IPv4 address to a 48-bit Ethernet MAC address with zero built-in authentication. Any host on a broadcast domain can emit a forged gratuitous ARP Reply claiming to own the default gateway’s IP address (`SPA = 10.10.20.1`), poisoning neighbors’ ARP caches.',
            'When enabled via `ip arp inspection vlan <id>`, the switch intercepts every ARP Request and ARP Reply entering an untrusted port and forwards it to the CPU for validation. DAI extracts `Sender Hardware Address` (`SHA`, Bytes 8–13) and `Sender Protocol Address` (`SPA`, Bytes 14–17) and looks for an exact matching entry on that VLAN and port inside the DHCP Snooping binding database (or a configured static ARP ACL). Mismatched packets are dropped and logged.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-dai-arp-packet',
              title: 'Ethernet II ARP Packet — DAI Inspection Fields (RFC 826)',
              subtitle: 'DAI compares SHA (Bytes 8–13) and SPA (Bytes 14–17) against the DHCP Snooping Binding DB; optional validate flags cross-check Ethernet Src/Dst MAC and IP sanity',
              encapsulationStack: [
                'Ethernet II (EtherType 0x0806, Src/Dst MAC)',
                'ARP Payload (28 B, RFC 826)',
              ],
              totalOverheadBytes: '28 bytes (for IPv4 over Ethernet II)',
              fields: [
                {
                  name: 'Hardware Type (HTYPE)',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '0x0001 (Ethernet)',
                  description: 'Data-link technology identifier; `1` specifies Ethernet.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Protocol Type (PTYPE)',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '0x0800 (IPv4)',
                  description: 'Network-layer protocol being resolved; `0x0800` specifies IPv4.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Hardware Length (HLEN)',
                  bits: '8 bits',
                  offset: 'Byte 4',
                  valueExample: '6',
                  description: 'Byte length of each hardware address (`6` octets for Ethernet MACs).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Protocol Length (PLEN)',
                  bits: '8 bits',
                  offset: 'Byte 5',
                  valueExample: '4',
                  description: 'Byte length of each protocol address (`4` octets for IPv4).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Operation (OPER)',
                  bits: '16 bits',
                  offset: 'Bytes 6–7',
                  valueExample: '1 (Request) / 2 (Reply)',
                  description: 'ARP opcode: `1` for Request, `2` for Reply. DAI checks both Requests and Replies on untrusted ports.',
                  colorTone: 'violet',
                },
                {
                  name: 'Sender Hardware Address (SHA)',
                  bits: '48 bits',
                  offset: 'Bytes 8–13',
                  valueExample: '00:50:79:66:68:01',
                  description: 'Claimed sender MAC address. DAI matches `SHA + SPA` against the DHCP Snooping binding table; `validate src-mac` also verifies `SHA` equals the outer Ethernet Source MAC.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Sender Protocol Address (SPA)',
                  bits: '32 bits',
                  offset: 'Bytes 14–17',
                  valueExample: '10.10.20.15',
                  description: 'Claimed sender IPv4 address. Primary key cross-checked by DAI against the binding DB; `validate ip` drops illegal values such as `0.0.0.0` or multicast.',
                  colorTone: 'blue',
                },
                {
                  name: 'Target Hardware Address (THA)',
                  bits: '48 bits',
                  offset: 'Bytes 18–23',
                  valueExample: '00:00:00:00:00:00',
                  description: 'Receiver MAC address (zeroed in Requests). With `validate dst-mac`, DAI compares `THA` against the outer Ethernet Destination MAC on ARP Replies.',
                  colorTone: 'amber',
                },
                {
                  name: 'Target Protocol Address (TPA)',
                  bits: '32 bits',
                  offset: 'Bytes 24–27',
                  valueExample: '10.10.20.1',
                  description: 'Target IPv4 address being resolved. Checked for invalid/unexpected addresses (such as multicast or `255.255.255.255`) when `validate ip` is enabled.',
                  colorTone: 'cyan',
                },
              ],
            },
          ],
          keyTakeaways: [
            'DAI intercepts both ARP Requests and Replies on untrusted ports inside enabled VLANs.',
            'Primary validation confirms ARP `SHA` (Bytes 8–13) and `SPA` (Bytes 14–17) match the DHCP Snooping binding table.',
            'DAI depends on DHCP Snooping running accurately for dynamic hosts.',
          ],
        },
        {
          id: 'ccna-layer2-wireless-security-s3-l2',
          heading: 'Trusted Ports, Static ARP ACLs, Rate Limiting & Validation Checks',
          summary: 'Allow valid uplinks and static servers cleanly while tuning DAI rate limits and header checks.',
          content: [
            'When DAI is enabled on a VLAN, every port defaults to `untrusted`. Configure `ip arp inspection trust` on inter-switch trunks and uplinks facing routers so DAI skips inspection on those high-volume links. Never leave an access switch’s router-facing uplink untrusted, because the router’s static gateway IP never enters the DHCP Snooping binding database.',
            'Devices assigned static IP addresses—such as local printers or servers—also lack DHCP Snooping bindings. Define an `arp access-list <name>` containing `permit ip host <ip> mac host <mac>` entries and apply it with `ip arp inspection filter <name> vlan <id>`. Note the optional `static` keyword: omitting `static` tells DAI to fall back to the DHCP Snooping binding table when the ARP ACL does not match; adding `static` drops any ARP packet not explicitly permitted by the ARP ACL.',
            'Because DAI punts untrusted ARP packets to the switch CPU, IOS-XE enforces a default rate limit of `15` ARP packets per second (`15 pps`, burst `1` second) on untrusted ports; exceeding it places the port into `err-disabled` (trusted ports default to unlimited). Administrators can also enable extra header sanity checks using `ip arp inspection validate {[src-mac] [dst-mac] [ip]}`.',
          ],
          comparisonTable: {
            headers: ['Optional Validate Flag', 'Fields Compared / Checked', 'Attack Pattern Mitigated'],
            rows: [
              ['`src-mac`', 'Ethernet II Source MAC vs ARP `SHA`', 'Spoofed ARP claiming a different sender MAC inside the payload'],
              ['`dst-mac`', 'Ethernet II Destination MAC vs ARP `THA` (Replies)', 'Mismatched Layer 2 and ARP target addresses on forged Replies'],
              ['`ip`', 'ARP `SPA` (and `TPA` in Replies) sanity checks', 'Illegal `0.0.0.0`, `255.255.255.255`, or multicast IPv4 claims in ARP'],
            ],
          },
          keyTakeaways: [
            'Default DAI untrusted rate limit is `15 pps` (exceeding puts the port into `err-disabled`); trusted ports are unlimited.',
            'Use `arp access-list` + `ip arp inspection filter <name> vlan <id>` for static-IP devices; omit `static` to keep checking DHCP bindings too.',
            'Remember to trust uplinks facing routers and peer switches (`ip arp inspection trust`).',
          ],
        },
      ],
      keyTakeaways: [
        'DAI validates `SHA` and `SPA` in every untrusted ARP packet against the DHCP Snooping binding table.',
        'Protect static-IP servers with ARP ACLs and always trust router/inter-switch uplinks.',
        'Default untrusted ARP rate limit is `15 pps`; optional `src-mac`, `dst-mac`, and `ip` checks harden header consistency.',
      ],
    },
    {
      id: 'ccna-layer2-wireless-security-s4',
      heading: 'Wireless Security Protocols (WPA/WPA2/WPA3) & WLC WLAN Config',
      summary:
        'Compare WPA, WPA2, and WPA3 encryption and authentication suites, trace the 4-way handshake and SAE Dragonfly flow, and configure a WPA2-PSK WLAN in the WLC GUI.',
      content: [
        'Unlike wired Ethernet ports guarded physically behind wall jacks and switches, IEEE 802.11 radio frames travel openly through the air. This part covers the evolution from WEP and WPA to WPA2 and WPA3, diagrams both the 802.11i EAPOL-Key 4-way handshake and the WPA3-SAE Dragonfly commit frame, and walks step by step through configuring and verifying a WPA2-PSK WLAN on a Cisco WLC.',
      ],
      lessons: [
        {
          id: 'ccna-layer2-wireless-security-s4-l1',
          heading: 'WPA, WPA2 & WPA3 Evolution: Encryption, Authentication & PMF',
          summary: 'Contrast TKIP vs AES-CCMP/GCMP, Personal PSK/SAE vs 802.1X Enterprise, and Protected Management Frames.',
          content: [
            'Wireless LAN security rests on three pillars: confidentiality (data encryption), integrity (tamper detection), and authentication (proving client identity). Legacy WEP used RC4 with a 24-bit IV and weak CRC-32 checksum, and original WPA replaced it briefly with TKIP (still based on RC4 with a Michael MIC). Both WEP and WPA-TKIP are cryptographically obsolete and should be disabled.',
            'WPA2 (IEEE 802.11i) introduced AES-CCMP (128-bit AES with CBC-MAC integrity), which remains widely deployed across enterprise hardware. WPA2 supports Personal mode (`PSK` shared passphrase, `8`–`63` ASCII characters) for small sites and Enterprise mode (`IEEE 802.1X / EAP` backed by a RADIUS server such as Cisco ISE) for unique per-user credentials. Protected Management Frames (`PMF`, IEEE 802.11w), which defend deauthentication and disassociation frames against spoofing, are optional in WPA2.',
            'WPA3 hardens both modes: WPA3-Personal replaces the vulnerable PSK exchange with SAE (Dragonfly) to stop offline dictionary attacks and provide forward secrecy, while making `PMF (802.11w)` mandatory. WPA3-Enterprise mandates `PMF` and optionally offers a 192-bit CNSA security suite using AES-GCMP-256 and HMAC-SHA384. For open guest hotspots without passwords, Opportunistic Wireless Encryption (`OWE` / Enhanced Open, RFC 8110) adds unauthenticated over-the-air encryption.',
          ],
          comparisonTable: {
            headers: ['Standard', 'Primary Cipher', 'Integrity Check', 'Personal Auth', 'Enterprise Auth', 'PMF (802.11w)'],
            rows: [
              ['WEP (Legacy)', 'RC4 (40/104-bit)', 'CRC-32 (weak)', 'Static Key', 'None', 'None'],
              ['WPA (Legacy)', 'TKIP (RC4 wrapper)', 'Michael MIC', 'PSK', '802.1X / EAP', 'None'],
              ['WPA2 (802.11i)', 'AES-CCMP (128-bit)', 'CBC-MAC', 'PSK (offline attack risk)', '802.1X / EAP (RADIUS)', 'Optional'],
              ['WPA3', 'AES-CCMP-128 / GCMP-256', 'CBC-MAC / GMAC', 'SAE (Dragonfly)', '802.1X (optional 192-bit)', 'Mandatory'],
            ],
          },
          keyTakeaways: [
            'Avoid WEP and WPA-TKIP; deploy AES-CCMP (WPA2/WPA3) or AES-GCMP-256 (WPA3 192-bit mode).',
            'Personal modes use a shared secret (`PSK` or `SAE`); Enterprise modes use `802.1X` with a RADIUS server.',
            'Protected Management Frames (`PMF`, IEEE 802.11w) are optional in WPA2 and mandatory in WPA3.',
          ],
        },
        {
          id: 'ccna-layer2-wireless-security-s4-l2',
          heading: '802.11i WPA2 4-Way Handshake & EAPOL-Key Frame',
          summary: 'Trace Messages 1–4 deriving the PTK and delivering the GTK inside the 99-byte EAPOL-Key header.',
          content: [
            'In WPA2, neither the shared passphrase (`PSK`) nor the 802.1X Master Session Key (`MSK`) encrypts user frames directly over the air. Both sides first hold an identical 256-bit Pairwise Master Key (`PMK`), then execute the IEEE 802.11i 4-way handshake using `EAPOL-Key` frames (EtherType `0x888E`) to prove they possess the `PMK` without transmitting it, derive fresh per-session unicast keys (`PTK`), and deliver the broadcast Group Temporal Key (`GTK`).',
            'Because the AP sends `ANonce` and the client sends `SNonce` in cleartext while Message 2 carries a `MIC` signed by the derived `PTK`, anyone capturing the handshake off the air can test candidate passphrases offline against the captured `MIC` (offline dictionary attack). That exact limitation drove WPA3’s transition to SAE (next lesson).',
          ],
          sequence: [
            {
              label: 'Message 1 (AP -> Client): ANonce',
              detail: 'The AP generates a random 32-byte `ANonce` and sends it unauthenticated (`ACK=1, MIC=0`) so the client can derive the fresh Pairwise Transient Key (`PTK`).',
            },
            {
              label: 'Message 2 (Client -> AP): SNonce + MIC',
              detail: 'The client generates `SNonce`, calculates `PTK` from `PMK + ANonce + SNonce + AP MAC + Client MAC`, and sends `SNonce` plus a `Key MIC` and its RSN IE (`MIC=1`).',
            },
            {
              label: 'Message 3 (AP -> Client): GTK + Install',
              detail: 'The AP derives the same `PTK`, verifies Message 2’s `MIC`, then sends the encrypted broadcast Group Temporal Key (`GTK`), `Install=1`, and a `MIC`.',
            },
            {
              label: 'Message 4 (Client -> AP): Confirmation',
              detail: 'The client installs `PTK` and `GTK` and replies with an empty `EAPOL-Key` carrying a valid `MIC` and `Secure=1`; encrypted data traffic now begins.',
            },
          ],
          headerDiagrams: [
            {
              id: 'ccna-wpa2-eapol-key-frame',
              title: 'IEEE 802.11i EAPOL-Key Frame (WPA2 4-Way Handshake)',
              subtitle: 'Fixed 4-byte EAPOL header plus 95-byte EAPOL-Key descriptor (99 bytes before variable Key Data carrying RSN IE or encrypted GTK)',
              encapsulationStack: [
                'IEEE 802.11 Data Header + LLC/SNAP (EtherType 0x888E)',
                'EAPOL Header (4 B, IEEE 802.1X)',
                'EAPOL-Key Descriptor (95 B fixed + Key Data)',
              ],
              totalOverheadBytes: '99 bytes (minimum fixed header + descriptor)',
              fields: [
                {
                  name: 'Protocol Version',
                  bits: '8 bits',
                  offset: 'Byte 0',
                  valueExample: '0x02 (802.1X-2004)',
                  description: 'EAPOL version number (`0x01` or `0x02` for IEEE 802.11i / WPA2).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Packet Type',
                  bits: '8 bits',
                  offset: 'Byte 1',
                  valueExample: '0x03 (EAPOL-Key)',
                  description: 'Identifies the payload as an `EAPOL-Key` frame (`0x03`) rather than `EAP-Packet` (`0x00`).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Packet Body Length',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '95 (or 117 w/ Key Data)',
                  description: 'Length in octets of the EAPOL-Key descriptor plus variable Key Data.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Descriptor Type',
                  bits: '8 bits',
                  offset: 'Byte 4',
                  valueExample: '0x02 (IEEE 802.11 RSN)',
                  description: 'Value `0x02` identifies an RSN/WPA2/WPA3 key descriptor (`254` was legacy WPA-TKIP).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Key Information',
                  bits: '16 bits',
                  offset: 'Bytes 5–6',
                  valueExample: '0x008A (Msg 1) / 0x010A (Msg 2)',
                  description: 'Bit flags controlling handshake state: Descriptor Version (`AES`/`HMAC-SHA1`), Pairwise Key Type, `Install`, `Key ACK`, `Key MIC`, `Secure`, `Error`, `Request`, and `Encrypted Key Data`.',
                  colorTone: 'violet',
                },
                {
                  name: 'Key Length',
                  bits: '16 bits',
                  offset: 'Bytes 7–8',
                  valueExample: '16 (128-bit AES-CCMP)',
                  description: 'Length in bytes of the temporal encryption key (`16` bytes for AES-CCMP-128).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Key Replay Counter',
                  bits: '64 bits',
                  offset: 'Bytes 9–16',
                  valueExample: '1',
                  description: 'Monotonic counter incremented per handshake round so receivers discard replayed key frames.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Key Nonce (ANonce / SNonce)',
                  bits: '256 bits',
                  offset: 'Bytes 17–48',
                  valueExample: '32-byte random nonce',
                  description: 'AP sends `ANonce` (Msg 1 and 3); client sends `SNonce` (Msg 2). Combined with `PMK` and both MACs to derive `PTK`.',
                  colorTone: 'emerald',
                },
                {
                  name: 'EAPOL-Key IV',
                  bits: '128 bits',
                  offset: 'Bytes 49–64',
                  valueExample: '0x00...00',
                  description: 'Initialization vector used with older key-wrap suites; typically zero in standard AES Key Wrap.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Key RSC',
                  bits: '64 bits',
                  offset: 'Bytes 65–72',
                  valueExample: '0',
                  description: 'Receive Sequence Counter synchronizing initial packet number for the encrypted `GTK` in Message 3.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Reserved (Key ID)',
                  bits: '64 bits',
                  offset: 'Bytes 73–80',
                  valueExample: '0',
                  description: 'Reserved field (`0`) in IEEE 802.11i RSN descriptors.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Key MIC',
                  bits: '128 bits',
                  offset: 'Bytes 81–96',
                  valueExample: 'HMAC-SHA1-128 / AES-CMAC',
                  description: 'Message Integrity Code computed over the EAPOL frame using the `KCK` subkey inside `PTK` (zeroed in Msg 1; verified in Msg 2, 3, and 4).',
                  colorTone: 'amber',
                },
                {
                  name: 'Key Data Length',
                  bits: '16 bits',
                  offset: 'Bytes 97–98',
                  valueExample: '22 (RSN IE or GTK)',
                  description: 'Byte length of the variable `Key Data` block following Byte 98 (carries RSN IE in Msg 2/3 and encrypted `GTK` in Msg 3).',
                  colorTone: 'blue',
                },
              ],
            },
          ],
          keyTakeaways: [
            'The 4-way handshake derives a unique `PTK` per session without sending the `PMK` over the air.',
            '`ANonce`, `SNonce`, `Key Info`, and `Key MIC` reside inside the 99-byte `EAPOL-Key` frame (`0x888E`).',
            'Because `ANonce`/`SNonce` travel in cleartext and Msg 2 carries the `MIC`, WPA2-PSK is vulnerable to offline dictionary cracking if the passphrase is weak.',
          ],
        },
        {
          id: 'ccna-layer2-wireless-security-s4-l3',
          heading: 'WPA3-SAE Dragonfly Handshake & Forward Secrecy',
          summary: 'Understand how WPA3 Simultaneous Authentication of Equals replaces Open-System PSK auth with zero-knowledge ECC exchanges.',
          content: [
            'In WPA2-Personal, 802.11 Authentication used a trivial Open-System exchange, deferring password proof to the 4-way handshake. WPA3-Personal replaces that step with Simultaneous Authentication of Equals (`SAE`), based on the Dragonfly key exchange (RFC 7664). Both client and AP prove knowledge of the password during 802.11 Authentication using elliptic-curve cryptography (`Group 19`, NIST P-256) to compute a fresh, unique 256-bit `PMK` for every connection.',
            'Because every session yields an independent `PMK` that never derives from the raw passphrase alone, WPA3-SAE achieves forward secrecy (capturing today’s encrypted traffic does not let an attacker decrypt it later even if the password leaks) and limits password guessing to online attempts directly against the AP. After SAE Commit and Confirm succeed, a short 4-way handshake installs `PTK`/`GTK` with mandatory `PMF (802.11w)`.',
          ],
          sequence: [
            {
              label: 'SAE Commit (Client <-> AP)',
              detail: 'Each peer mixes the shared password, both MAC addresses, and random secrets into a masked `Scalar` and elliptic-curve `Element` (`Group 19`), transmitting them simultaneously in Auth Transaction `1`.',
            },
            {
              label: 'Shared PMK Derivation',
              detail: 'Each peer combines its private secret with the peer’s `Scalar` and `Element` to calculate the exact same unique `PMK`—no password hash ever crosses the air.',
            },
            {
              label: 'SAE Confirm (Client <-> AP)',
              detail: 'Auth Transaction `2` exchanges a 2-byte send-confirm counter and a 32-byte HMAC hash proving both sides derived the identical `PMK`.',
            },
            {
              label: '4-Way Handshake with Mandatory PMF',
              detail: 'Using the fresh SAE `PMK`, both sides run the standard `EAPOL-Key` 4-way handshake and enforce encrypted management frames (`802.11w`).',
            },
          ],
          headerDiagrams: [
            {
              id: 'ccna-wpa3-sae-auth-frame',
              title: 'IEEE 802.11 Authentication Frame — WPA3-SAE Commit (Group 19)',
              subtitle: 'Management frame body (Auth Algorithm 3) performing zero-knowledge Dragonfly exchange before the 4-way handshake; Confirm (Seq 2) carries a 2-byte counter + 32-byte hash',
              encapsulationStack: [
                'IEEE 802.11 Management Header (Subtype 0x0B Authentication)',
                'SAE Authentication Frame Body (104 B fixed for Group 19 Commit)',
              ],
              totalOverheadBytes: '104 bytes (Group 19 Commit without optional token/TLVs)',
              fields: [
                {
                  name: 'Auth Algorithm Number',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '3 (SAE)',
                  description: 'Identifies Simultaneous Authentication of Equals (`3`), replacing `0` (Open System) used by WPA2-PSK.',
                  colorTone: 'violet',
                },
                {
                  name: 'Auth Transaction Seq',
                  bits: '16 bits',
                  offset: 'Bytes 2–3',
                  valueExample: '1 (Commit)',
                  description: 'Transaction step: `1` for SAE Commit (shown here) or `2` for SAE Confirm.',
                  colorTone: 'blue',
                },
                {
                  name: 'Status Code',
                  bits: '16 bits',
                  offset: 'Bytes 4–5',
                  valueExample: '0 (Success)',
                  description: 'Result code (`0` indicates success; non-zero codes signal unsupported group or retry conditions).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Finite Cyclic Group',
                  bits: '16 bits',
                  offset: 'Bytes 6–7',
                  valueExample: '19 (NIST P-256 ECC)',
                  description: 'IANA elliptic-curve group identifier negotiated by both peers; Group `19` (256-bit ECP) is mandatory for WPA3.',
                  colorTone: 'amber',
                },
                {
                  name: 'Scalar',
                  bits: '256 bits',
                  offset: 'Bytes 8–39',
                  valueExample: '32-byte masked scalar',
                  description: 'Randomly masked 256-bit value derived per connection so every SAE exchange produces a distinct `PMK` (forward secrecy).',
                  colorTone: 'emerald',
                },
                {
                  name: 'Finite Field Element',
                  bits: '512 bits',
                  offset: 'Bytes 40–103',
                  valueExample: '64-byte ECC (x, y) point',
                  description: 'Two 32-byte coordinates representing the elliptic-curve point derived from the password-element and ephemeral random secret.',
                  colorTone: 'cyan',
                },
              ],
            },
          ],
          keyTakeaways: [
            'WPA3-SAE (`Auth Algorithm 3`) runs a Dragonfly Commit/Confirm exchange prior to the 4-way handshake.',
            'Every connection derives a unique `PMK`, delivering forward secrecy and defeating offline dictionary attacks.',
            'WPA2/WPA3 Transition Mode allows older WPA2 clients to join with `PMF Optional`, which keeps legacy devices online but weakens strict WPA3 guarantees.',
          ],
        },
        {
          id: 'ccna-layer2-wireless-security-s4-l4',
          heading: 'Configuring & Verifying a WPA2-PSK WLAN in the WLC GUI',
          summary: 'Follow the exact Cisco WLC GUI workflow to provision, secure, enable, and verify a WPA2-PSK wireless LAN.',
          content: [
            'Domain 5.10 expects step-by-step fluency configuring a WLAN using WPA2-PSK inside the Cisco WLC GUI (classic AireOS layout commonly tested, plus knowing the Catalyst 9800 equivalent). Never leave the WLAN disabled (`Enabled` checkbox unchecked) or mapped to the wrong dynamic interface/VLAN, because both mistakes prevent clients from connecting or pulling an IP lease.',
            'On newer Catalyst 9800 IOS-XE controllers, the same logical settings split cleanly into two reusable GUI objects under `Configuration -> Tags & Profiles`: the `WLAN Profile` holds the SSID, status, and `Security -> Layer 2` settings (`WPA2`, `AES`, `PSK`), while the `Policy Profile` binds the client VLAN and QoS/FlexConnect rules, linked to APs via a `Policy Tag`.',
          ],
          sequence: [
            {
              label: '1. Create the WLAN Entry',
              detail: 'In the WLC GUI, navigate to `WLANs`, choose `Create New` from the drop-down, click `Go`, enter the `Profile Name`, exact `SSID`, and numeric `ID`, then click `Apply`.',
            },
            {
              label: '2. Enable Status & Map Interface (VLAN)',
              detail: 'Under the `General` tab, check `Status: Enabled` and pick the target client dynamic `Interface/Interface Group` mapped to the intended subnet VLAN (do not leave it on `management`).',
            },
            {
              label: '3. Configure WPA2 + AES + PSK',
              detail: 'Open `Security -> Layer 2`. Select `WPA+WPA2` from the drop-down, check `WPA2 Policy`, check `WPA2 Encryption: AES` (leave `TKIP` unchecked), choose `Authentication Key Management: PSK`, pick `ASCII`, and enter the passphrase (`8`–`63` characters).',
            },
            {
              label: '4. Confirm QoS/Advanced, Apply & Verify',
              detail: 'Verify `AAA Servers` (none needed for PSK), optional `QoS` profile (`Silver` default), and `Advanced` settings (such as `FlexConnect Local Switching` if branch APs run FlexConnect). Click `Apply`, save config, then inspect `Monitor -> Clients` to confirm associated MAC, IP, WLAN ID, and `WPA2` security status.',
            },
          ],
          keyTakeaways: [
            'Check all three required fields on `Security -> Layer 2`: `WPA2 Policy`, `AES`, and `PSK` (`ASCII` format + `8`–`63` char passphrase).',
            'Always map the WLAN to the client data VLAN interface and verify `Status: Enabled` before clicking `Apply`.',
            'Verify live associations under `Monitor -> Clients` (AireOS) or `Monitoring -> Wireless -> Clients` (Catalyst 9800).',
          ],
        },
      ],
      keyTakeaways: [
        'WPA2 pairs AES-CCMP with PSK or 802.1X; WPA3 upgrades Personal to SAE Dragonfly with mandatory PMF (`802.11w`).',
        'Trace the 4-way handshake (`ANonce`, `SNonce`, `GTK`, `MIC`) inside `EAPOL-Key` (`0x888E`) and Dragonfly Commit/Confirm (`Auth Algorithm 3`).',
        'Follow the exact WLC GUI tabs (`WLANs`, `General`, `Security -> Layer 2`, `Apply`, `Monitor -> Clients`) to deploy WPA2-PSK cleanly.',
      ],
    },
    {
      id: 'ccna-layer2-wireless-security-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Verify Port Security, DHCP Snooping, DAI, and WLC security state using CLI and GUI tools, and resolve the five classic access-layer failure modes.',
      content: [
        'Most Layer 2 and wireless security outages are self-inflicted configuration mismatches—an untrusted uplink, an active Option 82 default, a missing static ARP ACL, or incompatible PMF flags. This final part covers IOS-XE verification commands and five concrete failure modes linked directly to Parts 1–4.',
      ],
      lessons: [
        {
          id: 'ccna-layer2-wireless-security-s5-l1',
          heading: 'Verifying Port Security, DHCP Snooping, DAI & Wireless Clients',
          summary: 'Inspect port states, binding tables, DAI drop counters, and WLC client authentication status.',
          content: [
            'Run `show port-security interface <intf>` to see `Port Status` (`Secure-up` or `Secure-shutdown`), `Violation Mode`, `Maximum MAC Addresses`, `Sticky MAC Addresses`, `Last Source Address:Vlan`, and `Security Violation Count`. Pair it with `show interfaces status err-disabled` whenever multiple ports drop offline at once.',
            'For DHCP Snooping and DAI, run `show ip dhcp snooping` to confirm global enablement, active VLANs, Option 82 status (`Insertion of opt-82 is enabled/disabled`), and which ports are `trusted` along with rate limits. Run `show ip dhcp snooping binding` to verify populated client rows, and check `show ip arp inspection vlan <id>` plus `show ip arp inspection statistics` to spot `Forwarded` versus `Dropped` ARP counters immediately. On the WLC, inspect `Monitor -> Clients` (or Catalyst 9800 `show wlan summary` and `show wireless client summary`).',
          ],
          keyTakeaways: [
            '`show port-security interface` distinguishes `Secure-up` from `Secure-shutdown` and reveals the violating MAC.',
            '`show ip dhcp snooping` reveals trusted ports, Option 82 state, and rate limits; `binding` displays live leases.',
            '`show ip arp inspection statistics` immediately proves whether DAI is dropping valid ARP traffic.',
          ],
        },
        {
          id: 'ccna-layer2-wireless-security-s5-l2',
          heading: 'Step-by-Step Layer 2 & WLAN Security Isolation',
          summary: 'Isolate endpoint connectivity outages in order from Layer 1/2 port status up to DHCP, ARP, and wireless auth.',
          content: [
            'Work bottom-up so an `err-disabled` port or missing DHCP lease does not send you chasing ARP or WLAN settings needlessly. Checking each security layer in the exact order frames travel reveals the blocking policy rapidly.',
          ],
          sequence: [
            {
              label: 'Check Link & Err-Disable State',
              detail: 'Run `show interfaces status err-disabled` and `show port-security interface` to rule out `psecure-violation`, `dhcp-rate-limit`, or `arp-inspection` shutdowns (Parts 1–3).',
            },
            {
              label: 'Verify DHCP Snooping Trust & Option 82',
              detail: 'Run `show ip dhcp snooping` to confirm the server/relay uplink is `trusted` and check whether default Option 82 insertion conflicts with the upstream L3 relay (Part 2).',
            },
            {
              label: 'Confirm Binding Database Population',
              detail: 'Run `show ip dhcp snooping binding` to verify the failing client holds a valid `MAC + IP + VLAN + Interface` entry.',
            },
            {
              label: 'Audit DAI Drops & Static ARP ACLs',
              detail: 'Run `show ip arp inspection statistics vlan <id>` and confirm router uplinks are `trusted` and static-IP servers match an ARP ACL (Part 3).',
            },
            {
              label: 'Inspect WLC WLAN Cipher, PSK & PMF',
              detail: 'For Wi-Fi failures, confirm `Status: Enabled`, client VLAN interface mapping, `AES` (not TKIP), matching `PSK`/`SAE` passphrase, and `PMF` compatibility in the WLC GUI (Part 4).',
            },
          ],
          keyTakeaways: [
            'Always isolate bottom-up: Port Security -> DHCP Snooping -> DAI -> WLAN Layer 2 Security.',
            'Remember that an `err-disabled` state can be triggered by Port Security, DHCP Snooping rate limits, or DAI rate limits.',
            'Confirm zero unexpected increments in `show ip arp inspection statistics` before closing a ticket.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Port Security err-disabled on IP Phone + PC or Dynamic Access Port',
          triggerCondition: 'Enabling `switchport port-security` with default `maximum 1` on a port connected to both a Cisco IP phone and a PC, or attempting activation on a `dynamic auto` port.',
          behavior: 'IOS-XE rejects activation on `dynamic` negotiation ports; on access ports with `maximum 1`, the second device’s MAC triggers `shutdown` mode (see Part 1), moving the interface into `err-disabled`.',
          remediation: 'Configure `switchport mode access`, set `switchport port-security maximum 2` (or `3` if voice VLAN MAC learning requires it), optionally enable `errdisable recovery cause psecure-violation`, and bounce the port (`shut`/`no shut`).',
          relatedProtocol: 'Port Security (Part 1)',
        },
        {
          title: 'DHCP Snooping Option 82 Drops Legitimate Leases (giaddr 0.0.0.0)',
          triggerCondition: 'Enabling `ip dhcp snooping` on a Layer 2 access switch connected to an upstream IOS-XE router running `ip helper-address`, leaving Option 82 insertion at its default enabled state.',
          behavior: 'The L2 switch inserts Option 82 while leaving `giaddr = 0.0.0.0` (see Part 2). The upstream relay router treats Option 82 with a zero `giaddr` as invalid/spoofed and drops every `DHCPDISCOVER`.',
          remediation: 'Disable Option 82 insertion on the L2 access switch using `no ip dhcp snooping information option` (or configure `ip dhcp relay information trust-all` on the upstream L3 relay router).',
          relatedProtocol: 'DHCP Snooping Option 82 (Part 2)',
        },
        {
          title: 'DHCP Snooping Enabled Without Trusting the Uplink',
          triggerCondition: 'Running `ip dhcp snooping` and `ip dhcp snooping vlan 20` without configuring `ip dhcp snooping trust` on the trunk/uplink leading toward the DHCP server.',
          behavior: 'Because every port defaults to `untrusted` (see Part 2), the switch silently discards every returning `DHCPOFFER` and `DHCPACK`, preventing all dynamic clients in VLAN `20` from obtaining IP addresses.',
          remediation: 'Verify port trust states with `show ip dhcp snooping` and add `ip dhcp snooping trust` exclusively on uplinks facing authorized DHCP servers or relays.',
          relatedProtocol: 'DHCP Snooping Trust (Part 2)',
        },
        {
          title: 'DAI Drops Static-IP Servers & Unbound Hosts After Switch Reload',
          triggerCondition: 'Enabling `ip arp inspection vlan 20` while servers use static IPs, router uplinks stay untrusted, or a switch reloads with its snooping binding table only in RAM.',
          behavior: 'DAI inspects `SHA` and `SPA` against an empty or missing binding entry (see Part 3), drops valid ARP Requests/Replies, and cuts off traffic until leases renew or static exceptions are added.',
          remediation: 'Mark router/trunk uplinks with `ip arp inspection trust`, configure an `arp access-list` + `ip arp inspection filter` for static-IP hosts, and persist snooping bindings to flash/TFTP if rapid post-reload recovery is required.',
          relatedProtocol: 'Dynamic ARP Inspection (Part 3)',
        },
        {
          title: 'WPA3 Mandatory PMF or Cipher Mismatch Disconnects Legacy Clients',
          triggerCondition: 'Enabling strict WPA3-SAE (`PMF Required`) on a WLAN serving older WPA2-only printers, scanners, or laptops, or accidentally selecting `TKIP` instead of `AES`.',
          behavior: 'Clients lacking IEEE 802.11w (`PMF`) or `SAE` support fail during 802.11 Authentication and never reach the 4-way handshake (see Part 4), reporting generic wrong-password or unable-to-join errors.',
          remediation: 'Verify `AES` is enabled on the WLAN, isolate legacy IoT/WPA2-only devices onto a dedicated segmented WPA2-PSK (`AES`, `PMF Optional`) SSID, or temporarily use WPA2/WPA3 Transition Mode while retiring legacy hardware.',
          relatedProtocol: 'WPA2 / WPA3 / PMF (Part 4)',
        },
      ],
      keyTakeaways: [
        'Check `show interfaces status err-disabled` first whenever access ports suddenly go dark.',
        'DHCP Snooping trust, Option 82 alignment, and DAI static ARP ACLs account for most L2 security outages.',
        'Match WLAN cipher (`AES`), authentication (`PSK` vs `SAE` vs `802.1X`), and `PMF` capabilities to client hardware.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-l2sec-portsec',
      title: 'Port Security with Sticky MAC, Restrict/Shutdown & Recovery',
      mode: 'Interface Config',
      syntax: 'switchport port-security [maximum <n> | mac-address sticky | violation {protect | restrict | shutdown}]',
      purpose:
        'Limit authorized MAC addresses per access port, persist learned MACs in running-config, and automate err-disable recovery.',
      exampleConfig: `SW1(config)# errdisable recovery cause psecure-violation
SW1(config)# errdisable recovery interval 300
SW1(config)# interface GigabitEthernet1/0/5
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 20
SW1(config-if)# switchport port-security
SW1(config-if)# switchport port-security maximum 2
SW1(config-if)# switchport port-security mac-address sticky
SW1(config-if)# switchport port-security violation restrict`,
      sampleOutput: `SW1# show running-config interface GigabitEthernet1/0/5
interface GigabitEthernet1/0/5
 switchport access vlan 20
 switchport mode access
 switchport port-security maximum 2
 switchport port-security violation restrict
 switchport port-security mac-address sticky
 switchport port-security mac-address sticky 0050.7966.6801
 switchport port-security`,
      annotations: [
        {
          token: 'switchport mode access',
          explanation: 'Mandatory prerequisite; Port Security is rejected on `dynamic auto`/`desirable` ports.',
        },
        {
          token: 'mac-address sticky',
          explanation: 'Automatically saves dynamically learned MAC addresses into `running-config` (copy to `startup-config` to survive reloads).',
        },
        {
          token: 'violation restrict',
          explanation: 'Drops unauthorized frames, logs syslog/SNMP trap, and increments violation count while keeping the port `up/up`.',
        },
      ],
    },
    {
      id: 'cmd-ccna-l2sec-dhcp-snoop',
      title: 'DHCP Snooping with Trusted Uplink, Rate Limit & Option 82',
      mode: 'Global Config',
      syntax: 'ip dhcp snooping [vlan <list> | information option] | interface: ip dhcp snooping {trust | limit rate <pps>}',
      purpose:
        'Block rogue DHCP servers on untrusted ports, build the binding database for DAI, rate-limit bursts, and prevent Option 82 relay drops.',
      exampleConfig: `SW1(config)# ip dhcp snooping
SW1(config)# ip dhcp snooping vlan 10,20
SW1(config)# no ip dhcp snooping information option
SW1(config)# interface GigabitEthernet1/0/24
SW1(config-if)# description Uplink to Dist Switch / DHCP Server
SW1(config-if)# ip dhcp snooping trust
SW1(config-if)# exit
SW1(config)# interface GigabitEthernet1/0/5
SW1(config-if)# ip dhcp snooping limit rate 10`,
      sampleOutput: `SW1# show ip dhcp snooping
Switch DHCP snooping is enabled
DHCP snooping is configured on following VLANs:
10,20
Insertion of option 82 is disabled
Interface                  Trusted    Allow option    Rate limit (pps)
-----------------------    -------    ------------    ----------------
GigabitEthernet1/0/5       no         no              10
GigabitEthernet1/0/24      yes        yes             unlimited`,
      annotations: [
        {
          token: 'no ip dhcp snooping information option',
          explanation: 'Disables default Option 82 insertion so upstream L3 relay routers do not drop `giaddr 0.0.0.0` requests.',
        },
        {
          token: 'ip dhcp snooping trust',
          explanation: 'Permits DHCP server `OFFER`/`ACK`/`NAK` replies on the uplink and populates the binding DB.',
        },
        {
          token: 'limit rate 10',
          explanation: 'Caps untrusted port DHCP ingress at 10 packets per second to thwart starvation floods.',
        },
      ],
    },
    {
      id: 'cmd-ccna-l2sec-dai',
      title: 'Dynamic ARP Inspection (DAI) with Trust, Validate & Static ACL',
      mode: 'Global Config',
      syntax: 'ip arp inspection vlan <list> [validate {[src-mac] [dst-mac] [ip]}] | interface: ip arp inspection trust',
      purpose:
        'Validate ARP Requests and Replies on untrusted ports against the DHCP Snooping binding table and static ARP ACLs.',
      exampleConfig: `SW1(config)# arp access-list STATIC-SERVERS
SW1(config-arp-nacl)# permit ip host 10.10.20.50 mac host 0011.2233.4455
SW1(config-arp-nacl)# exit
SW1(config)# ip arp inspection vlan 20
SW1(config)# ip arp inspection filter STATIC-SERVERS vlan 20
SW1(config)# ip arp inspection validate src-mac dst-mac ip
SW1(config)# interface GigabitEthernet1/0/24
SW1(config-if)# ip arp inspection trust`,
      sampleOutput: `SW1# show ip arp inspection vlan 20
Source Mac Validation      : Enabled
Destination Mac Validation : Enabled
IP Address Validation      : Enabled

 Vlan     Configuration    Operation   ACL Match          Static ACL
 ----     -------------    ---------   ---------          ----------
   20     Enabled          Active      STATIC-SERVERS     Not Enabled`,
      annotations: [
        {
          token: 'ip arp inspection vlan 20',
          explanation: 'Activates ARP inspection on VLAN 20; all ports default to untrusted at 15 pps burst limit.',
        },
        {
          token: 'filter STATIC-SERVERS vlan 20',
          explanation: 'Permits listed static-IP servers; omitting `static` keeps checking DHCP Snooping bindings for all other hosts.',
        },
        {
          token: 'validate src-mac dst-mac ip',
          explanation: 'Cross-checks Ethernet headers against ARP `SHA`/`THA` and drops illegal IPv4 claims in `SPA`/`TPA`.',
        },
      ],
    },
    {
      id: 'cmd-ccna-l2sec-show-portsec',
      title: 'Verify Port Security Interface Status & Violations',
      mode: 'Privileged EXEC',
      syntax: 'show port-security interface <interface-id>',
      purpose:
        'Confirm Port Security state, violation mode, configured vs learned MAC counts, sticky totals, and the last violating source MAC.',
      exampleConfig: `SW1# show port-security interface GigabitEthernet1/0/5`,
      sampleOutput: `Port Security              : Enabled
Port Status                : Secure-up
Violation Mode             : Restrict
Aging Time                 : 0 mins
Aging Type                 : Absolute
Maximum MAC Addresses      : 2
Total MAC Addresses        : 1
Configured MAC Addresses   : 0
Sticky MAC Addresses       : 1
Last Source Address:Vlan   : 0050.7966.6801:20
Security Violation Count   : 0`,
      annotations: [
        {
          token: 'Secure-up',
          explanation: 'Port is active and authorized (`Secure-shutdown` means a `shutdown` violation put it into `err-disabled`).',
        },
        {
          token: 'Sticky MAC Addresses : 1',
          explanation: 'Confirms one dynamically learned MAC was converted to sticky config.',
        },
        {
          token: 'Security Violation Count',
          explanation: 'Increments under `restrict` and `shutdown` modes only (stays `0` under `protect`).',
        },
      ],
    },
    {
      id: 'cmd-ccna-l2sec-show-binding',
      title: 'Verify DHCP Snooping Binding DB & DAI Statistics',
      mode: 'Privileged EXEC',
      syntax: 'show ip dhcp snooping binding',
      purpose:
        'Inspect authoritative MAC-to-IP leases powering DAI and check DAI Forwarded vs Dropped ARP counters (`show ip arp inspection`).',
      exampleConfig: `SW1# show ip dhcp snooping binding
SW1# show ip arp inspection statistics vlan 20`,
      sampleOutput: `MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface
------------------  ---------------  ----------  -------------  ----  --------------------
00:50:79:66:68:01   10.10.20.15      86342       dhcp-snooping  20    GigabitEthernet1/0/5
Total number of bindings: 1

 Vlan      Forwarded        Dropped     DHCP Drops      ACL Drops
 ----      ---------        -------     ----------      ---------
   20            142              3              3              0`,
      annotations: [
        {
          token: 'dhcp-snooping',
          explanation: 'Confirms the lease was learned dynamically from a snooped `DHCPACK` on a trusted port.',
        },
        {
          token: 'DHCP Drops : 3',
          explanation: 'ARP packets dropped because `SHA + SPA` failed to match the DHCP Snooping binding table.',
        },
        {
          token: 'ACL Drops : 0',
          explanation: 'Non-zero values indicate ARP packets denied by a static `arp access-list` (`static` keyword drops).',
        },
      ],
    },
  ],
  interactions: [
    {
      targetTopicId: 'ccna-vlans-trunking',
      targetTitle: 'VLANs, 802.1Q Trunking & Inter-VLAN Routing',
      relationship: 'depends-on',
      explanation:
        'Port Security requires static `access` or `trunk` mode, while DHCP Snooping and DAI are activated per VLAN and require `trust` on 802.1Q uplinks.',
      examScenario:
        'A trunk carrying VLANs `10` and `20` to the distribution switch must carry both `ip dhcp snooping trust` and `ip arp inspection trust` to avoid dropping leases and ARPs.',
    },
    {
      targetTopicId: 'ccna-dhcp-dns-ntp',
      targetTitle: 'IP Services: DHCP, DNS & NTP',
      relationship: 'secures',
      explanation:
        'DHCP Snooping inspects the DORA exchange to block rogue servers and interacts directly with `ip helper-address` relays via Option 82.',
      examScenario:
        'Enabling `ip dhcp snooping` upstream of an L3 router with `ip helper-address` breaks DORA unless Option 82 (`giaddr 0.0.0.0`) is disabled or trusted.',
    },
    {
      targetTopicId: 'ccna-cisco-wireless-wlc',
      targetTitle: 'Cisco Wireless Architectures & WLC Operations',
      relationship: 'interacts-with',
      explanation:
        'The WLC GUI distributes WPA2-PSK, WPA3-SAE, AES cipher, and PMF policies to lightweight APs over CAPWAP Control tunnels.',
      examScenario:
        'During CCNA WLAN provisioning, you select the client dynamic interface/VLAN created on the WLC and enable `WPA2 Policy` + `AES` + `PSK`.',
    },
    {
      targetTopicId: 'ccna-security-threats-aaa-vpn',
      targetTitle: 'Security Threats, AAA & VPN Fundamentals',
      relationship: 'interacts-with',
      explanation:
        'WPA2/WPA3-Enterprise delegates per-user authentication to AAA RADIUS servers (`802.1X`), while Port Security, Snooping, and DAI counter LAN spoofing threats.',
      examScenario:
        'An enterprise replacing a shared WPA2-PSK key configures `802.1X` on the WLC pointing to Cisco ISE (`UDP 1812`) for unique per-user authentication.',
    },
  ],
  labGuide: {
    title: 'Hardening Access Switch Ports (Port Security, DHCP Snooping, DAI) & WLC WPA2-PSK',
    estimatedMinutes: 35,
    difficulty: 'Intermediate',
    topologyPresetId: 'enarsi-sec-services',
    objectives: [
      'Configure static access Port Security with `sticky` MACs, `maximum 2`, and `violation restrict`.',
      'Enable DHCP Snooping on VLAN `20` with a trusted uplink, Option 82 disabled, and verify the binding table.',
      'Enable DAI with `validate src-mac dst-mac ip`, a static ARP ACL, and a trusted uplink; verify zero false drops.',
      'Provision and verify a WPA2-PSK (`AES`) WLAN mapped to VLAN `20` in the WLC GUI.',
    ],
    devices: [
      {
        name: 'SW1',
        role: 'Access L2 Switch',
        platform: 'Catalyst 9200 / IOSvL2',
        interfaces: ['Gi1/0/5 (Access VLAN 20)', 'Gi1/0/24 (Trunk Uplink)'],
      },
      {
        name: 'R1',
        role: 'DHCP Relay / Gateway Router',
        platform: 'Cisco IOS-XE CSR1000v',
        interfaces: ['Gi0/0.20 (10.10.20.1/24, ip helper-address)'],
      },
      {
        name: 'WLC1',
        role: 'Wireless LAN Controller',
        platform: 'AireOS / Catalyst 9800',
        interfaces: ['Management (10.10.100.10)', 'WLAN-20 Interface (10.10.20.10)'],
      },
      {
        name: 'PC1 / SRV1',
        role: 'Dynamic Client & Static Server',
        platform: 'Linux Hosts',
        interfaces: ['PC1 (DHCP, Gi1/0/5)', 'SRV1 (Static 10.10.20.50, Gi1/0/6)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Port Security with Sticky MACs on Gi1/0/5',
        instruction:
          'Configure `Gi1/0/5` on `SW1` as static access VLAN `20`, enable Port Security (`maximum 2`, `sticky`, `violation restrict`), and trigger traffic from `PC1`.',
        cliHint: 'switchport mode access -> switchport port-security mac-address sticky',
        verificationCommand: 'show port-security interface GigabitEthernet1/0/5',
        expectedResult:
          'Port Status displays `Secure-up`, `Violation Mode: Restrict`, and `Sticky MAC Addresses: 1`.',
      },
      {
        stepNumber: 2,
        title: 'Deploy DHCP Snooping & Populate Binding Table',
        instruction:
          'Enable `ip dhcp snooping` globally and for VLAN `20`, disable Option 82 insertion, mark `Gi1/0/24` as `trust`, set `limit rate 10` on `Gi1/0/5`, and renew `PC1`’s lease.',
        cliHint: 'ip dhcp snooping vlan 20 -> no ip dhcp snooping information option -> int Gi1/0/24 -> ip dhcp snooping trust',
        verificationCommand: 'show ip dhcp snooping binding',
        expectedResult:
          '`PC1` appears with its MAC, leased `10.10.20.x` IP, `dhcp-snooping` type, VLAN `20`, and `Gi1/0/5`.',
      },
      {
        stepNumber: 3,
        title: 'Activate Dynamic ARP Inspection with Static Server ACL',
        instruction:
          'Create `arp access-list STATIC-SRV` permitting `10.10.20.50` on `SRV1`’s MAC, enable `ip arp inspection vlan 20`, attach the filter, enable `validate src-mac dst-mac ip`, and mark `Gi1/0/24` as `ip arp inspection trust`.',
        cliHint: 'ip arp inspection vlan 20 -> ip arp inspection filter STATIC-SRV vlan 20 -> int Gi1/0/24 -> ip arp inspection trust',
        verificationCommand: 'show ip arp inspection statistics vlan 20',
        expectedResult:
          '`PC1` and `SRV1` ping `10.10.20.1` cleanly; `Forwarded` increments and `DHCP Drops` stays `0` for valid hosts.',
      },
      {
        stepNumber: 4,
        title: 'Provision WPA2-PSK WLAN in the WLC GUI',
        instruction:
          'Under `WLANs -> Create New`, build SSID `CORP-WIFI`, enable status, map to the VLAN `20` interface, open `Security -> Layer 2`, select `WPA+WPA2`, check `WPA2 Policy` and `AES`, choose `PSK` (`ASCII`), set an `8`+ character passphrase, and click `Apply`.',
        cliHint: 'WLANs -> Create New -> General (Enable + VLAN 20) -> Security > Layer 2 (WPA2 + AES + PSK)',
        verificationCommand: 'Monitor -> Clients (or show wireless client summary)',
        expectedResult:
          'Wireless client associates successfully on `CORP-WIFI`, pulls a VLAN `20` lease, and shows `WPA2-AES` encryption.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          'Immediately after enabling `ip dhcp snooping vlan 20`, `PC1` stops receiving DHCP leases even though `Gi1/0/24` is marked `ip dhcp snooping trust`.',
        rootCause:
          'Default Option 82 insertion tagged the client `DISCOVER` with `giaddr 0.0.0.0`, causing `R1`’s `ip helper-address` relay to drop the packet.',
        fix: 'Run `no ip dhcp snooping information option` on `SW1` (or `ip dhcp relay information trust-all` on `R1`).',
      },
      {
        symptom:
          'After enabling DAI on VLAN `20`, `PC1` (DHCP) keeps working for minutes until its ARP cache expires, and `SRV1` (static IP) loses gateway reachability immediately.',
        rootCause:
          '`Gi1/0/24` (toward `R1`) lacked `ip arp inspection trust`, and `SRV1` had no matching entry in an `arp access-list` filter.',
        fix: 'Configure `ip arp inspection trust` on `Gi1/0/24` and bind an `arp access-list` permitting `SRV1`’s static IP/MAC.',
      },
      {
        symptom:
          'A legacy wireless barcode scanner refuses to join the new `CORP-WIFI` SSID while modern laptops connect normally.',
        rootCause:
          'The SSID enforces `WPA3-SAE` with mandatory `PMF (802.11w)`, which the legacy WPA2-only scanner cannot negotiate.',
        fix: 'Move legacy devices to a segmented WPA2-PSK (`AES`, `PMF Optional`) SSID or temporarily enable WPA2/WPA3 Transition Mode.',
      },
    ],
  },
};
