import type { Topic } from '@/types/curriculum';

export const ccnaRstpSpanningTreeTopic: Topic = {
  id: 'ccna-rstp-spanning-tree',
  certId: 'ccna-200-301',
  domainId: 'ccna-d2',
  blueprintCode: '2.3',
  title: 'Rapid PVST+ (RSTP 802.1w) & STP Protection Toolkit',
  subtitle:
    'Bridge ID & Root Election, Short/Long Path Cost, IEEE 802.1w BPDU Flags, Proposal/Agreement Convergence & PortFast/Guard Mechanisms',
  summary:
    'Master Rapid PVST+ and IEEE 802.1w RSTP operation on Cisco IOS-XE: Bridge ID structure with Extended System ID, root primary/secondary macros, short versus long path cost methods, full bit-by-bit RSTP BPDU header and Flags byte, Root/Designated/Alternate/Backup port roles, Discarding/Learning/Forwarding states, Proposal/Agreement convergence, link types, and PortFast, BPDU Guard, BPDU Filter, Root Guard, and Loop Guard.',
  difficulty: 'Exam-Critical',
  estimatedMinutes: 55,
  protocolTags: ['Switching', 'STP', 'VLANs', 'Troubleshooting'],
  rfcReferences: ['IEEE 802.1D', 'IEEE 802.1w', 'IEEE 802.1t'],
  officialDocs: [
    {
      title: 'Layer 2 Configuration Guide, Cisco IOS XE 17 — Configuring Spanning Tree',
      source: 'Cisco IOS XE 17 Config Guide',
      url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-9/configuration_guide/lyr2/b_179_lyr2_9300_cg/configuring_stp.html',
      note: 'Covers Rapid PVST+ configuration, root primary/secondary macros, pathcost methods, and STP toolkit guards.',
    },
    {
      title: 'Understanding Rapid Spanning Tree Protocol (802.1w)',
      source: 'Cisco TechNote',
      url: 'https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/24062-146.html',
      note: 'Authoritative walkthrough of RSTP port roles, states, Proposal/Agreement handshake, and topology changes.',
    },
    {
      title: 'Spanning Tree Protocol Enhancements: Root Guard, Loop Guard, BPDU Guard, Filter',
      source: 'Cisco TechNote',
      url: 'https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/10588-74.html',
      note: 'Details trigger conditions, inconsistent states, and recovery rules across the STP protection toolkit.',
    },
    {
      title: 'CCNA (200-301) v1.1 Exam Topics Blueprint',
      source: 'Cisco Exam Blueprint',
      url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
      note: 'Exam Topic 2.5 covers Rapid PVST+ root election, port states/roles, and PortFast/BPDU/Root/Loop Guard.',
    },
  ],
  equipmentInteractions: [
    {
      equipmentType: 'Distribution L3 Switch (Catalyst 9300 / 9500)',
      roleInDomain: 'Acts as deterministic Root Bridge (`primary`/`secondary`) per VLAN aligned with active FHRP gateways.',
      protocolExchange: 'Originates Rapid PVST+ BPDUs every `2` seconds, runs P/A handshakes on uplinks, and enforces Root Guard on access-facing trunks.',
      failureImpact: 'Leaving default priority `32768` lets an older access switch with a lower MAC become Root Bridge, hairpining campus traffic across narrow links.',
    },
    {
      equipmentType: 'Access Switch (Catalyst 9200 / 2960-X)',
      roleInDomain: 'Connects endpoints via PortFast edge ports and maintains one Root Port plus Alternate blocking uplink per VLAN.',
      protocolExchange: 'Elects Root/Alternate roles from distribution BPDUs, runs BPDU Guard on edge ports, and enables Loop Guard on redundant fiber uplinks.',
      failureImpact: 'Connecting a rogue switch to an edge port lacking BPDU Guard can trigger Topology Changes, MAC flushes, or Root Bridge hijacking.',
    },
    {
      equipmentType: 'Server / Hypervisor Host (Dual-Homed NICs)',
      roleInDomain: 'Connects to access ports configured with `spanning-tree portfast` (or `portfast trunk`) for instant DHCP/PXE bring-up.',
      protocolExchange: 'Bypasses Listening/Learning delays immediately into Forwarding without generating Topology Change BPDUs on reboot.',
      failureImpact: 'Missing PortFast causes a 30-second forwarding delay under legacy STP fallback, timing out DHCP leases and PXE boot requests.',
    },
  ],
  prerequisites: ['ccna-cabling-interfaces-switching', 'ccna-vlans-trunking'],
  relatedTopicIds: [
    'ccna-cdp-lldp-etherchannel',
    'ccna-fhrp-redundancy',
    'ccna-snmp-syslog-qos-mgmt',
  ],
  sections: [
    {
      id: 'ccna-rstp-spanning-tree-s1',
      heading: 'Layer 2 Loops, Bridge ID & Root Election',
      summary:
        'Understand why redundant Ethernet switches require Spanning Tree, decode the Bridge ID with Extended System ID, and calculate Root Path Cost and tie-breakers.',
      content: [
        'Ethernet frames lack a Layer 3 Time to Live (TTL) header, so any physical Layer 2 loop replicates broadcast frames endlessly until switch CPUs saturate and links collapse. This part explains how Rapid PVST+ eliminates loops deterministically by electing a single Root Bridge per VLAN using Bridge ID priority, Extended System ID, and cumulative path cost.',
      ],
      lessons: [
        {
          id: 'ccna-rstp-spanning-tree-s1-l1',
          heading: 'Broadcast Storms, MAC Instability & Loop Prevention',
          summary: 'Trace how Layer 2 loops cause broadcast storms and unstable MAC address tables without STP.',
          content: [
            'When redundant links connect Layer 2 switches into a ring with no loop-prevention protocol, a single ARP broadcast or unknown-unicast frame circulates indefinitely. Because Ethernet has no TTL decrement mechanism, copies double with every pass through redundant switches, exhausting link bandwidth and spiking switch CPU utilization within seconds.',
            'Simultaneously, duplicate frames carrying the same source MAC address arrive on alternating switchports, overwriting CAM table entries continuously (MAC flapping). Spanning Tree resolves this conflict by logically blocking redundant loop paths into a loop-free tree while keeping backup ports ready for automatic failover (Part 3).',
          ],
          keyTakeaways: [
            'Ethernet frames have no TTL field, so Layer 2 loops amplify broadcasts without self-terminating.',
            'MAC table instability occurs whenever identical source MACs arrive alternately across different ports.',
            'Rapid PVST+ maintains one logical loop-free tree per VLAN, keeping redundant links on standby.',
          ],
        },
        {
          id: 'ccna-rstp-spanning-tree-s1-l2',
          heading: 'Bridge ID, Extended System ID & Root Macros',
          summary: 'Decode the 8-byte Bridge ID format and compute exact priorities produced by `root primary` and `root secondary`.',
          content: [
            'Every switch identifies itself in STP with an 8-byte Bridge Identifier (BID) composed of a 4-bit Bridge Priority (default `32768`, configured in multiples of `4096` from `0` to `61440`), a 12-bit Extended System ID encoding the VLAN ID (`1`–`4094`), and a 48-bit switch base MAC address. Lower numerical BID wins Root Bridge election.',
            'Cisco enables Extended System ID by default so one base MAC address serves up to `4094` independent Rapid PVST+ instances; for example, VLAN 10 with default priority `32768` displays BID priority `32778`. Rather than typing priorities manually, administrators often invoke `root primary` and `root secondary` macros, which compute static priority values at configuration time.',
          ],
          comparisonTable: {
            headers: ['Macro / Setting', 'IOS-XE Command', 'Resulting Base Priority (Before +VLAN ID)', 'Dynamic Behavior?'],
            rows: [
              ['Default Switch', '(none)', '`32768` (e.g., VLAN 10 = `32778`)', 'Default factory setting'],
              ['Root Primary (>24576)', '`spanning-tree vlan 10 root primary`', '`24576` (VLAN 10 = `24586`)', 'No — one-time calculation'],
              ['Root Primary (<=24576)', '`spanning-tree vlan 10 root primary`', 'Current Root minus `4096` (if > `4096`)', 'No — fails if current Root is `0`'],
              ['Root Secondary', '`spanning-tree vlan 10 root secondary`', '`28672` (VLAN 10 = `28682`)', 'No — fixed regardless of Root'],
              ['Explicit Priority', '`spanning-tree vlan 10 priority 4096`', '`4096` (increments of `4096` only)', 'Deterministic best practice'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: '`root primary` Is a One-Time Macro, Not a Sticky Lock',
            body: 'Running `spanning-tree vlan 10 root primary` writes a static `spanning-tree vlan 10 priority <value>` line into running-config. If a new switch later joins with priority `4096` (or `0`), it silently steals the Root Bridge role.',
          },
          keyTakeaways: [
            'Bridge ID = Priority (`0`–`61440` in `4096` steps) + Extended System ID (VLAN ID) + 48-bit MAC.',
            '`root primary` sets `24576` (or current Root minus `4096`); `root secondary` always sets `28672`.',
            'Explicitly setting `priority 4096` / `8192` on distribution switches keeps root placement predictable across reloads.',
          ],
        },
        {
          id: 'ccna-rstp-spanning-tree-s1-l3',
          heading: 'Root Path Cost Methods & Tie-Breaker Hierarchy',
          summary: 'Compare short (16-bit) and long (32-bit) path costs and apply the exact STP selection tie-breakers.',
          content: [
            'Non-root switches calculate Root Path Cost by adding the local receiving interface’s STP cost to the `Root Path Cost` value inside each received BPDU (cost is added strictly inbound toward the Root, never outbound). Switches support two cost scales: `short` (legacy 16-bit IEEE 802.1D) and `long` (32-bit IEEE 802.1t/802.1w).',
            'The `short` scale struggles to distinguish 10 Gbps from 40 Gbps or 100 Gbps links, whereas `long` scales cleanly into millions. Every switch in the VLAN should use the same `spanning-tree pathcost method` to avoid suboptimal Root Port choices. Ties in Root Path Cost break sequentially using sender BID, sender Port ID, and finally local receiver Port ID.',
          ],
          comparisonTable: {
            headers: ['Link Bandwidth', 'Short Cost (`pathcost method short`)', 'Long Cost (`pathcost method long`)'],
            rows: [
              ['10 Mbps', '`100`', '`2,000,000`'],
              ['100 Mbps', '`19`', '`200,000`'],
              ['1 Gbps', '`4`', '`20,000`'],
              ['10 Gbps', '`2`', '`2,000`'],
              ['100 Gbps', '`1` (cannot split 40G/100G reliably)', '`200`'],
            ],
          },
          sequence: [
            {
              label: '1. Lowest Root Bridge ID',
              detail: 'Every switch agrees on the single superior Root Bridge sending the lowest 8-byte BID.',
            },
            {
              label: '2. Lowest Cumulative Root Path Cost',
              detail: 'Non-root switches pick the path with the smallest total cost summed inbound on receiving ports toward the Root.',
            },
            {
              label: '3. Lowest Sender Bridge ID',
              detail: 'If two upstream switches offer equal path cost, the frame from the upstream neighbor with the lower BID wins.',
            },
            {
              label: '4. Lowest Sender Port ID',
              detail: 'With parallel links to the same upstream switch, the neighbor’s lower sending Port ID (priority + port number) wins.',
            },
            {
              label: '5. Lowest Local Port ID',
              detail: 'If connected through a shared hub or loopback where sender Port ID matches, the local receiving port with the lower ID wins.',
            },
          ],
          keyTakeaways: [
            'Short costs (`1G=4`, `10G=2`) differ sharply from IEEE 802.1t long costs (`1G=20,000`, `10G=2,000`).',
            'Always add port cost inbound when receiving a BPDU; remember sender Port ID breaks parallel-link ties.',
            'Modify `spanning-tree vlan <id> port-priority` on the upstream switch—not downstream—to steer parallel-link selection.',
          ],
        },
      ],
      equipmentDiagram: {
        id: 'ccna-rstp-campus-diagram',
        title: 'Rapid PVST+ Triangle Topology & Protection Toolkit Placement',
        caption: 'Dist-SW1 is Root Bridge (Priority 4096) for VLAN 10 with Root Guard facing access; Access-SW1 forwards via Gi1/0/1 (Root) and blocks Gi1/0/2 (Alternate) with Loop Guard.',
        nodes: [
          { id: 'd1', label: 'Dist-SW1 (Root)', role: 'Priority 4096 + Root Guard', x: 185, y: 52, tone: 'emerald' },
          { id: 'd2', label: 'Dist-SW2 (Sec)', role: 'Priority 8192 + Root Guard', x: 495, y: 52, tone: 'blue' },
          { id: 'acc', label: 'Access-SW1', role: 'Root Gi1/0/1 | Alt Gi1/0/2', x: 340, y: 158, tone: 'amber' },
          { id: 'srv', label: 'Server / PC', role: 'PortFast + BPDU Guard', x: 112, y: 210, tone: 'cyan' },
          { id: 'rogue', label: 'Rogue Switch', role: 'Blocked by BPDU Guard', x: 568, y: 210, tone: 'rose' },
        ],
        links: [
          { fromId: 'd1', toId: 'd2', label: 'Desg <-> Root (P2P)', protocol: 'RSTP P/A (2s)', bidirectional: true },
          { fromId: 'd1', toId: 'acc', label: 'Desg -> Root (FWD)', protocol: 'Rapid PVST+ BPDU', bidirectional: true },
          { fromId: 'd2', toId: 'acc', label: 'Desg -> Alt (BLK)', protocol: 'Loop Guard', bidirectional: true },
          { fromId: 'acc', toId: 'srv', label: 'Edge FWD (Immediate)', protocol: 'PortFast' },
          { fromId: 'rogue', toId: 'acc', label: 'BPDU -> Err-Disable', protocol: 'BPDU Guard' },
        ],
      },
      keyTakeaways: [
        'Layer 2 loops create broadcast storms and MAC flapping because Ethernet headers carry no TTL.',
        'Extended System ID embeds the VLAN number inside the 16-bit BID priority field (`32768 + VLAN`).',
        'Use deterministic priorities, matching `pathcost method`, and remember cost adds inbound while sender Port ID breaks parallel ties.',
      ],
    },
    {
      id: 'ccna-rstp-spanning-tree-s2',
      heading: 'IEEE 802.1w RSTP BPDU Format & Flags',
      summary:
        'Dissect every single byte and flag bit inside the 36-byte IEEE 802.1w RSTP BPDU and examine Rapid PVST+ per-VLAN encapsulation and 802.1D fallback.',
      content: [
        'Unlike legacy 802.1D, where only the Root Bridge generated Configuration BPDUs and non-root switches relayed them, every RSTP switch originates its own BPDUs every `2` seconds (`Hello Time`). This part maps all 36 bytes of the IEEE 802.1w RSTP BPDU, including every bit of the Flags byte, and clarifies how Rapid PVST+ carries per-VLAN tags.',
      ],
      lessons: [
        {
          id: 'ccna-rstp-spanning-tree-s2-l1',
          heading: 'IEEE 802.1w RSTP BPDU Header & Flags Byte Bit Map',
          summary: 'Inspect every field from Protocol ID through Version 1 Length including all 7 individual flag functions.',
          content: [
            'The IEEE 802.1w RSTP BPDU totals `36` bytes—one byte longer than a legacy 35-byte 802.1D Configuration BPDU due to the trailing `Version 1 Length` field (`0x00`). It is carried inside IEEE 802.3 + LLC (`DSAP 0x42`, `SSAP 0x42`, `Control 0x03`) addressed to `01:80:c2:00:00:00`.',
            'Setting `Protocol Version Identifier` to `0x02` and `BPDU Type` to `0x02` activates RSTP’s unified Flags byte (`Byte 4`). Previously unused middle bits in 802.1D now carry `Proposal`, `Port Role` (2 bits), `Learning`, `Forwarding`, and `Agreement`, allowing peers to synchronize roles and states in a single exchange.',
          ],
          headerDiagrams: [
            {
              id: 'ccna-rstp-bpdu-header',
              title: 'IEEE 802.1w RSTP BPDU Header (36 Bytes)',
              subtitle: 'Full wire layout including every bit of Byte 4 (Flags) powering Proposal/Agreement fast convergence',
              encapsulationStack: [
                'IEEE 802.3 Length Header (14 B, dst 01:80:c2:00:00:00)',
                'LLC (DSAP 0x42, SSAP 0x42, Control 0x03)',
                'IEEE 802.1w RSTP BPDU (36 B)',
              ],
              totalOverheadBytes: '36 bytes (RSTP BPDU payload; 1 byte longer than legacy 35 B 802.1D BPDU)',
              fields: [
                {
                  name: 'Protocol Identifier',
                  bits: '16 bits',
                  offset: 'Bytes 0–1',
                  valueExample: '0x0000',
                  description: 'Always `0x0000` for IEEE 802.1D, 802.1w (RSTP), and 802.1s (MSTP). Receivers drop frames with unknown Protocol IDs.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Protocol Version ID',
                  bits: '8 bits',
                  offset: 'Byte 2',
                  valueExample: '0x02 (RSTP)',
                  description: '`0x00` = 802.1D STP, `0x02` = 802.1w RSTP, `0x03` = 802.1s MSTP. Receiving `0x00` forces the port into 802.1D compatibility mode.',
                  colorTone: 'blue',
                },
                {
                  name: 'BPDU Type',
                  bits: '8 bits',
                  offset: 'Byte 3',
                  valueExample: '0x02 (RSTP)',
                  description: '`0x00` = 802.1D Config BPDU, `0x80` = 802.1D TCN BPDU, `0x02` = RSTP/MSTP BPDU (replaces separate TCN frame).',
                  colorTone: 'blue',
                },
                {
                  name: 'Flag: TC (Topology Change)',
                  bits: '1 bit',
                  offset: 'Byte 4, bit 0 (0x01)',
                  valueExample: '0',
                  description: 'LSB of Flags byte. Set to `1` while a bridge notifies neighbors to flush learned MACs on non-edge ports after a port enters `Forwarding`.',
                  colorTone: 'rose',
                },
                {
                  name: 'Flag: Proposal',
                  bits: '1 bit',
                  offset: 'Byte 4, bit 1 (0x02)',
                  valueExample: '1 (during P/A)',
                  description: 'Set to `1` by a Designated port requesting immediate rapid transition to `Forwarding` after the downstream neighbor completes Sync.',
                  colorTone: 'amber',
                },
                {
                  name: 'Flag: Port Role',
                  bits: '2 bits',
                  offset: 'Byte 4, bits 2–3 (0x0C)',
                  valueExample: '11 (Designated)',
                  description: 'Encodes sender’s port role: `00` Unknown, `01` Alternate or Backup, `10` Root, `11` Designated.',
                  colorTone: 'violet',
                },
                {
                  name: 'Flag: Learning',
                  bits: '1 bit',
                  offset: 'Byte 4, bit 4 (0x10)',
                  valueExample: '1',
                  description: 'Set to `1` when the sending port is actively learning source MAC addresses into its CAM table.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Flag: Forwarding',
                  bits: '1 bit',
                  offset: 'Byte 4, bit 5 (0x20)',
                  valueExample: '1',
                  description: 'Set to `1` when the sending port is forwarding user data frames. Combined with `Learning=1` and `Designated=11` yields typical byte `0x3C`.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Flag: Agreement',
                  bits: '1 bit',
                  offset: 'Byte 4, bit 6 (0x40)',
                  valueExample: '0 (1 on reply)',
                  description: 'Set to `1` by a downstream Root Port confirming all non-edge Designated ports are synced (`Discarding`), authorizing upstream to forward.',
                  colorTone: 'amber',
                },
                {
                  name: 'Flag: TCA',
                  bits: '1 bit',
                  offset: 'Byte 4, bit 7 (0x80)',
                  valueExample: '0',
                  description: 'MSB of Flags byte (Topology Change Acknowledgment). Unused in RSTP (always `0`); preserved solely for 802.1D interoperability.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Root Identifier',
                  bits: '64 bits (8 B)',
                  offset: 'Bytes 5–12',
                  valueExample: '4106:001a.2b3c.4d00',
                  description: 'Claimed Root Bridge ID: 4-bit Priority + 12-bit Extended System ID (VLAN) + 48-bit MAC. Lowest value wins Root election.',
                  colorTone: 'emerald',
                },
                {
                  name: 'Root Path Cost',
                  bits: '32 bits (4 B)',
                  offset: 'Bytes 13–16',
                  valueExample: '4 (short) / 20000 (long)',
                  description: 'Cumulative path cost from the sending switch to the Root Bridge. Receiver adds its own inbound port cost before comparing paths.',
                  colorTone: 'cyan',
                },
                {
                  name: 'Bridge Identifier',
                  bits: '64 bits (8 B)',
                  offset: 'Bytes 17–24',
                  valueExample: '32778:001a.2b3c.4e00',
                  description: 'BID of the directly connected switch that transmitted this BPDU (used as the third election tie-breaker).',
                  colorTone: 'blue',
                },
                {
                  name: 'Port Identifier',
                  bits: '16 bits (2 B)',
                  offset: 'Bytes 25–26',
                  valueExample: '0x8001 (prio 128, port 1)',
                  description: 'IEEE 802.1w splits this into a 4-bit priority nibble (increments of 16, default `128`) and a 12-bit port number (legacy 802.1D used 8+8 bits).',
                  colorTone: 'violet',
                },
                {
                  name: 'Message Age',
                  bits: '16 bits (2 B)',
                  offset: 'Bytes 27–28',
                  valueExample: '0x0100 (1.0 s)',
                  description: 'Elapsed time/hops since the Root originated the vector, encoded in `1/256`-second increments (`+1` s per hop).',
                  colorTone: 'zinc',
                },
                {
                  name: 'Max Age',
                  bits: '16 bits (2 B)',
                  offset: 'Bytes 29–30',
                  valueExample: '0x1400 (20.0 s)',
                  description: 'Maximum lifetime/hop bound (`20` s default). On RSTP P2P links, direct neighbor failure triggers after `3 × Hello` (`6` s) rather than waiting `20` s.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Hello Time',
                  bits: '16 bits (2 B)',
                  offset: 'Bytes 31–32',
                  valueExample: '0x0200 (2.0 s)',
                  description: 'BPDU transmission interval (`2` s default). Every RSTP bridge emits BPDUs every Hello Time instead of only relaying Root BPDUs.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Forward Delay',
                  bits: '16 bits (2 B)',
                  offset: 'Bytes 33–34',
                  valueExample: '0x0F00 (15.0 s)',
                  description: 'State timer (`15` s default) consulted only when falling back to 802.1D timers on shared half-duplex or legacy segments.',
                  colorTone: 'zinc',
                },
                {
                  name: 'Version 1 Length',
                  bits: '8 bits',
                  offset: 'Byte 35',
                  valueExample: '0x00',
                  description: 'Always `0` in RSTP BPDUs. Allows MSTP (`Version 0x03`) to append Version 3 extension blocks after byte 35.',
                  colorTone: 'zinc',
                },
              ],
            },
          ],
          keyTakeaways: [
            'Flags byte `0x3C` represents a normal Designated Forwarding BPDU (`Port Role 11`, `Learning 1`, `Forwarding 1`).',
            'RSTP sets `BPDU Type = 0x02` and `Version = 0x02`, folding TC, Proposal, Role, and Agreement into Byte 4.',
            'Three missed Hellos (`6` s) declare a directly attached RSTP neighbor down—much faster than 802.1D’s `20` s `Max Age`.',
          ],
        },
        {
          id: 'ccna-rstp-spanning-tree-s2-l2',
          heading: 'Rapid PVST+ Per-VLAN BPDUs & 802.1D Interoperability',
          summary: 'Distinguish native IEEE multicast `01:80:c2:00:00:00` from Cisco SSTP `01:00:0c:cc:cc:cd` and trace legacy fallback.',
          content: [
            'Cisco Rapid PVST+ runs a separate RSTP instance for each active VLAN. For untagged native VLAN traffic and VLAN 1, Catalyst sends standard IEEE BPDUs to `01:80:c2:00:00:00` (LLC `0x42`). For all other VLANs on an 802.1Q trunk (for example, VLAN 10), Rapid PVST+ wraps the BPDU in Cisco Shared Spanning Tree Protocol (SSTP) addressed to `01:00:0c:cc:cc:cd` with an 802.1Q tag, SNAP PID `0x010B`, and a trailing PVID TLV.',
            'Rapid PVST+ remains backward compatible with legacy 802.1D switches on a per-port basis. If an interface receives a version `0x00` BPDU, that single port falls back to slow 802.1D behavior (`30` s transition via Listening/Learning) while neighboring RSTP ports continue running rapid Proposal/Agreement convergence.',
          ],
          callout: {
            type: 'rfc-note',
            title: 'Fast Neighbor Failure Detection Without Max Age Wait',
            body: 'Because every RSTP switch generates its own BPDUs every `2` seconds (acting as a keepalive), missing `3` consecutive BPDUs (`6` seconds) immediately invalidates neighbor information on that port. `Max Age` (`20` s) still caps total hop depth for indirect aging.',
          },
          keyTakeaways: [
            'VLAN 1 / untagged BPDUs use `01:80:c2:00:00:00`; tagged non-VLAN-1 Rapid PVST+ BPDUs use Cisco `01:00:0c:cc:cc:cd`.',
            'Legacy 802.1D fallback occurs per port when a `Version 0x00` BPDU arrives, leaving other ports unaffected.',
            'A single RSTP switch sends keepalive BPDUs every `Hello Time` (`2` s) on all Designated ports.',
          ],
        },
      ],
      keyTakeaways: [
        'The 36-byte IEEE 802.1w BPDU adds `Version 1 Length` and encodes Proposal, Agreement, Port Role, Learning, and Forwarding inside Byte 4.',
        'Rapid PVST+ isolates VLANs using Cisco SSTP (`01:00:0c:cc:cc:cd`) on non-VLAN-1 tagged trunks.',
        'Per-port 802.1D compatibility preserves rapid convergence on the rest of a switch when legacy devices remain.',
      ],
    },
    {
      id: 'ccna-rstp-spanning-tree-s3',
      heading: 'Port Roles, States & Proposal/Agreement Convergence',
      summary:
        'Master the four RSTP port roles, three port states, the step-by-step Proposal/Agreement Sync handshake, link types, and direct TC flooding.',
      content: [
        'IEEE 802.1w slashes convergence from `30`–`50` seconds down to milliseconds by separating port roles from states and replacing passive timers with an explicit peer-to-peer handshake. This part covers Root, Designated, Alternate, and Backup roles, the Proposal/Agreement wave, link-type classification, and RSTP topology change handling.',
      ],
      lessons: [
        {
          id: 'ccna-rstp-spanning-tree-s3-l1',
          heading: 'RSTP Port Roles & Three-State Model',
          summary: 'Contrast Root, Designated, Alternate, and Backup roles and map legacy 802.1D states to RSTP.',
          content: [
            'RSTP defines four primary active/standby port roles: `Root` (the single best uplink toward the Root Bridge per non-root switch), `Designated` (the single best port forwarding traffic onto a segment—every port on the Root Bridge is Designated), `Alternate` (a blocked backup path toward the Root via a different neighbor switch), and `Backup` (a blocked backup path to a segment already served by another Designated port on the same switch, such as via a hub).',
            'Simultaneously, RSTP consolidates legacy 802.1D’s five states into three: `Discarding` (drops data, does not learn MACs, replaces Disabled, Blocking, and Listening), `Learning` (populates CAM table without forwarding user frames), and `Forwarding` (learns MACs and forwards data). Alternate and Backup ports sit in `Discarding`, enabling instant failover when a Root or Designated port drops.',
          ],
          comparisonTable: {
            headers: ['Legacy 802.1D State', 'RSTP 802.1w State', 'Processes BPDUs?', 'Learns MACs?', 'Forwards Data?'],
            rows: [
              ['Disabled / Blocking / Listening', '`Discarding`', 'Yes (except Disabled)', 'No', 'No'],
              ['Learning', '`Learning`', 'Yes', 'Yes', 'No'],
              ['Forwarding', '`Forwarding`', 'Yes', 'Yes', 'Yes'],
            ],
          },
          keyTakeaways: [
            'An `Alternate` port backs up the `Root` port (via another switch); a `Backup` port backs up a `Designated` port (same switch, shared hub).',
            'Three RSTP states (`Discarding`, `Learning`, `Forwarding`) map cleanly from five 802.1D states.',
            'If a `Root` port fails while an `Alternate` port exists, RSTP promotes the `Alternate` port to `Root` `Forwarding` immediately.',
          ],
        },
        {
          id: 'ccna-rstp-spanning-tree-s3-l2',
          heading: 'Proposal/Agreement Handshake & Sync Operation',
          summary: 'Step through how RSTP converges a point-to-point link in milliseconds without risking transient loops.',
          content: [
            'On a full-duplex point-to-point link, RSTP does not wait through 15-second Listening and Learning timers. Instead, it performs a Proposal/Agreement (P/A) handshake that guarantees loop freedom via the `Sync` step before unlocking forwarding on each hop.',
            'When a link initializes, both ends start as Designated `Discarding` and send `Proposal` (`bit 1 = 1`) BPDUs. The downstream switch receiving the superior BPDU blocks all other non-edge Designated ports into `Discarding` (`Sync`), transitions its new Root Port to `Forwarding`, and sends `Agreement` (`bit 6 = 1`) back upstream so the handshake cascades cleanly downward across the campus.',
          ],
          sequence: [
            {
              label: '1. Link Up & Superior Proposal',
              detail: 'Both ports begin as Designated `Discarding`; the upstream switch transmits a BPDU with `Proposal = 1`.',
            },
            {
              label: '2. Downstream Sync',
              detail: 'The downstream switch accepts the superior Root path and temporarily moves all non-edge Designated ports to `Discarding` (`Sync`), leaving PortFast edge ports forwarding.',
            },
            {
              label: '3. Root Port Forwarding & Agreement',
              detail: 'Downstream sets its new Root Port directly to `Forwarding` and replies with `Agreement = 1` (`Role = 10` Root).',
            },
            {
              label: '4. Upstream Forwarding & Wave Propagation',
              detail: 'Upstream receives `Agreement = 1` and moves its Designated port straight to `Forwarding`. Downstream then repeats P/A on its synced ports hop-by-hop.',
            },
          ],
          keyTakeaways: [
            'The `Sync` step blocks non-edge Designated ports briefly so transient loops cannot form while bypassing timers.',
            'PortFast edge ports are excluded from `Sync`, preventing endpoint disconnects during topology changes.',
            'Proposal/Agreement requires full-duplex point-to-point links running RSTP on both ends.',
          ],
        },
        {
          id: 'ccna-rstp-spanning-tree-s3-l3',
          heading: 'Link Types & Topology Change Flooding',
          summary: 'Identify P2P, Shared, and Edge link types and contrast RSTP direct TC flooding against 802.1D TCNs.',
          content: [
            'RSTP classifies every interface into one of three link types derived from duplex mode and configuration: `Point-to-Point` (auto-detected on full-duplex links, eligible for P/A; override via `spanning-tree link-type point-to-point`), `Shared` (half-duplex links, falls back to 802.1D timer-based convergence), and `Edge` (PortFast interfaces connected to single hosts, skipped during P/A Sync).',
            'Topology Change (TC) handling is equally streamlined. Only a non-edge port transitioning into `Forwarding` generates a TC (a link failing down does not). The detecting switch immediately flushes non-edge CAM entries except on the port receiving the TC, starts a `TC While` timer (`2 × Hello = 4` s), and floods `TC = 1` BPDUs directly out all non-edge ports—no multi-hop TCN relay to the Root Bridge is needed.',
          ],
          callout: {
            type: 'best-practice',
            title: 'Why PortFast Is Essential for Stable CAM Tables',
            body: 'Without PortFast (`Edge` link type), every desktop reboot or laptop sleep triggers a non-edge port transition to `Forwarding`, flooding `TC = 1` BPDUs across the entire VLAN and forcing every switch to flush learned MAC addresses.',
          },
          keyTakeaways: [
            'Full-duplex links default to `Point-to-Point` (fast P/A); half-duplex links default to `Shared` (legacy `30` s timers).',
            'In RSTP, only non-edge ports moving to `Forwarding` trigger a `TC = 1` flood—link-down alone does not.',
            'Direct TC flooding eliminates 802.1D’s round-trip TCN-to-Root-to-all delay.',
          ],
        },
      ],
      keyTakeaways: [
        'Root, Designated, Alternate, and Backup roles operate across three states: `Discarding`, `Learning`, and `Forwarding`.',
        'Proposal/Agreement + `Sync` achieves sub-second loop-free convergence across full-duplex point-to-point links.',
        'PortFast (`Edge`) keeps user ports out of `Sync` and suppresses `TC = 1` MAC-table flushing.',
      ],
    },
    {
      id: 'ccna-rstp-spanning-tree-s4',
      heading: 'STP Protection Toolkit',
      summary:
        'Deploy PortFast, BPDU Guard, BPDU Filter (global vs. interface), Root Guard, and Loop Guard cleanly without creating blind spots or loops.',
      content: [
        'Rapid PVST+ calculates a loop-free topology under normal conditions, but rogue switches, cabling mistakes, and unidirectional fiber failures can still disrupt convergence or steal the Root role. This part explains each IOS-XE STP protection mechanism, exact scope rules, and how each guard reacts when violated.',
      ],
      lessons: [
        {
          id: 'ccna-rstp-spanning-tree-s4-l1',
          heading: 'PortFast & Edge Port Behavior',
          summary: 'Configure access and trunk PortFast safely so endpoints acquire IP addresses immediately without flooding TCs.',
          content: [
            'PortFast configures an interface as an RSTP `Edge` port so it skips `Discarding`/`Learning` delays and enters `Forwarding` immediately upon link up. It also suppresses `TC` BPDU generation when endpoints power-cycle, protecting the VLAN’s MAC address table from unnecessary flushes.',
            'Enable PortFast globally for all non-trunk access ports with `spanning-tree portfast default` (or per interface with `spanning-tree portfast`). For hypervisors, IP phones with trunked voice traffic, or APs that require trunking and immediate bring-up, use `spanning-tree portfast trunk` carefully—and always pair PortFast with BPDU Guard.',
          ],
          keyTakeaways: [
            'PortFast does NOT disable STP; the port continues checking for incoming BPDUs and reverts to normal STP if one arrives.',
            'Use `spanning-tree portfast edge` / `spanning-tree portfast` on host ports and `portfast trunk` strictly on trusted server/AP ports.',
            'Pair PortFast with BPDU Guard to prevent accidental switch loops on edge jacks.',
          ],
        },
        {
          id: 'ccna-rstp-spanning-tree-s4-l2',
          heading: 'BPDU Guard vs. BPDU Filter (Global & Interface)',
          summary: 'Differentiate BPDU Guard `err-disabled` protection from the critical behavioral split between global and interface BPDU Filter.',
          content: [
            '`BPDU Guard` (`spanning-tree bpduguard enable` per interface or `spanning-tree portfast bpduguard default` globally) protects edge ports against rogue switches. Receiving any BPDU—superior or inferior—immediately places the port into `err-disabled` state until an administrator bounces it (`shutdown`/`no shutdown`) or automatic `errdisable recovery cause bpduguard` expires.',
            '`BPDU Filter` behaves completely differently depending on scope. Applied globally (`spanning-tree portfast bpdufilter default`), it stops sending BPDUs on PortFast ports—but if a BPDU arrives, the port silently loses PortFast status and reverts to normal STP. Applied on an interface (`spanning-tree bpdufilter enable`), it ignores both inbound and outbound BPDUs unconditionally, effectively disabling STP on that link and inviting permanent Layer 2 loops.',
          ],
          comparisonTable: {
            headers: ['Feature / Scope', 'Sends BPDUs?', 'On Receiving a BPDU', 'Loop Safety'],
            rows: [
              ['BPDU Guard (interface or global)', 'Yes', 'Moves port to `err-disabled` immediately', 'Safe — shuts down rogue loop'],
              ['BPDU Filter (global on PortFast)', 'No (until peer heard)', 'Drops PortFast status, processes BPDU normally', 'Safe — falls back to STP'],
              ['BPDU Filter (interface level)', 'No', 'Silently drops incoming BPDU (ignores STP)', 'Dangerous — creates L2 loops'],
            ],
          },
          callout: {
            type: 'exam-trap',
            title: 'Interface `bpdufilter enable` Overrides `bpduguard enable`',
            body: 'If both `spanning-tree bpdufilter enable` and `spanning-tree bpduguard enable` are placed on the same interface, BPDU Filter silently drops incoming BPDUs before BPDU Guard inspects them—leaving the port vulnerable to loops.',
          },
          keyTakeaways: [
            'BPDU Guard reacts to any incoming BPDU by moving the port to `err-disabled` (`shutdown`/`no shutdown` or timer recovery).',
            'Global BPDU Filter stays safe by dropping PortFast on receipt; interface BPDU Filter disables STP entirely.',
            'Never apply interface-level BPDU Filter on ordinary user access ports.',
          ],
        },
        {
          id: 'ccna-rstp-spanning-tree-s4-l3',
          heading: 'Root Guard vs. Loop Guard',
          summary: 'Place Root Guard on downstream Designated ports and Loop Guard on non-Designated uplinks to block hijacks and one-way failures.',
          content: [
            '`Root Guard` (`spanning-tree guard root`) belongs on distribution or aggregation ports facing downstream access switches where no Root Bridge should ever appear. If a superior BPDU arrives on that port, Root Guard moves it to `root-inconsistent` (`Discarding`) state, preserving the intended Root Bridge. Once superior BPDUs stop, the port recovers automatically.',
            '`Loop Guard` (`spanning-tree guard loop` or global `spanning-tree loopguard default`) protects `Root` and `Alternate` ports against unidirectional link failures or remote CPU stalls where BPDUs vanish silently. Instead of aging out into `Designated` `Forwarding` and forming a loop, Loop Guard holds the port in `loop-inconsistent` (`Discarding`) state and auto-recovers once BPDUs resume.',
          ],
          comparisonTable: {
            headers: ['Guard Feature', 'Where to Place', 'Trigger Event', 'Blocked State', 'Recovery Mode'],
            rows: [
              ['Root Guard', 'Downstream Designated ports (Dist -> Access)', 'Superior BPDU received', '`root-inconsistent` (`Discarding`)', 'Automatic when superior BPDUs stop'],
              ['Loop Guard', 'Non-Designated ports (Access Root / Alt)', 'BPDUs stop arriving (max-age / 3 Hellos)', '`loop-inconsistent` (`Discarding`)', 'Automatic when BPDUs resume'],
              ['BPDU Guard', 'PortFast edge ports (Access -> Host)', 'Any BPDU received', '`err-disabled`', 'Manual bounce or `errdisable recovery`'],
            ],
          },
          keyTakeaways: [
            'Root Guard stops rogue Root Bridge election (`root-inconsistent`); Loop Guard stops unidirectional loops (`loop-inconsistent`).',
            'Both Root Guard and Loop Guard self-recover automatically when the fault clears—unlike BPDU Guard (`err-disabled`).',
            'Root Guard and Loop Guard are mutually exclusive on the same interface.',
          ],
        },
      ],
      keyTakeaways: [
        'PortFast (`Edge`) bypasses P/A Sync and TC flooding; combine it with BPDU Guard on all host jacks.',
        'Global BPDU Filter falls back safely to STP; interface BPDU Filter drops BPDUs and defeats BPDU Guard.',
        'Deploy Root Guard facing downstream switches and Loop Guard on redundant non-Designated uplinks.',
      ],
    },
    {
      id: 'ccna-rstp-spanning-tree-s5',
      heading: 'Troubleshooting & Failure Modes',
      summary:
        'Verify Rapid PVST+ topology state via `show spanning-tree`, diagnose inconsistent and `err-disabled` ports, and remediate five common STP failures.',
      content: [
        'Most campus STP outages boil down to unintended Root placement, mismatched pathcost scales, misplaced interface-level BPDU Filter, or confused Root/Loop Guard states. This final part covers IOS-XE verification output and five realistic failure scenarios linked back to Parts 1 through 4.',
      ],
      lessons: [
        {
          id: 'ccna-rstp-spanning-tree-s5-l1',
          heading: 'Verifying Root Placement, Roles & Convergence',
          summary: 'Read `show spanning-tree` sections to confirm Root ID, Bridge ID, interface roles, states, and P2P link types.',
          content: [
            'Run `show spanning-tree vlan <id>` (or `show spanning-tree root`) first to compare the `Root ID` block against the local `Bridge ID` block. The phrase `This bridge is the root` confirms the local switch owns the lowest BID for that VLAN. Verify `rstp` appears next to `Spanning tree enabled protocol` (IOS-XE displays `rstp` for Rapid PVST+).',
            'Below the summary headers, inspect every interface row for `Role` (`Root`, `Desg`, `Altn`, `Back`), `Sts` (`FWD`, `LRN`, `BLK`—IOS-XE prints `BLK` even when RSTP calls the state `Discarding`), `Cost`, `Prio.Nbr`, and `Type` (`P2p Edge`, `P2p`, `Shr`, or `P2p Peer(STP)` indicating fallback to legacy 802.1D).',
          ],
          keyTakeaways: [
            '`show spanning-tree` displays `rstp` for Rapid PVST+, and uses `BLK` in the `Sts` column for RSTP `Discarding`.',
            '`Type` column suffix `Peer(STP)` flags a neighbor still transmitting legacy Version `0x00` 802.1D BPDUs.',
            'Always confirm Root ID priority matches the distribution switch running the active FHRP gateway.',
          ],
        },
        {
          id: 'ccna-rstp-spanning-tree-s5-l2',
          heading: 'Diagnosing Inconsistent & Err-Disabled Ports',
          summary: 'Identify why an STP port stopped forwarding and restore it cleanly using targeted IOS-XE checks.',
          content: [
            'Use `show spanning-tree inconsistentports` whenever a link shows `BLK` with `*ROOT_Inc` or `*LOOP_Inc` in `show spanning-tree`. Inconsistent ports never require `shutdown` / `no shutdown` after fixing the root cause—clearing the rogue priority (`root-inconsistent`) or restoring the broken fiber strand (`loop-inconsistent`) releases the port automatically.',
            'By contrast, BPDU Guard places a tripped port into `err-disabled`. Run `show interfaces status err-disabled` to verify the `bpduguard` reason, locate and remove the unauthorized switch or patch-panel loopback, and recover either manually (`shutdown` / `no shutdown`) or automatically via `errdisable recovery cause bpduguard` and `errdisable recovery interval <seconds>`.',
          ],
          keyTakeaways: [
            'Run `show spanning-tree inconsistentports` to separate `*ROOT_Inc` and `*LOOP_Inc` blocks immediately.',
            'Run `show interfaces status err-disabled` to detect tripped BPDU Guard ports and verify physical cabling first.',
            'Check `show spanning-tree detail` when debugging unexpected `TC` counters and CAM table flushes.',
          ],
        },
      ],
      edgeCases: [
        {
          title: 'Old Access Switch Becomes Root Bridge & Hairpins Traffic',
          triggerCondition: 'Leaving default priority `32768` on all switches when an older access switch owns a lower base MAC address.',
          behavior: 'Because `32768 + VLAN` ties across every switch, the lowest MAC wins Root Bridge (see Part 1), pulling all inter-VLAN and uplink traffic across low-capacity access links instead of the distribution core.',
          remediation: 'Configure explicit `spanning-tree vlan <list> priority 4096` on the primary distribution switch (aligned with FHRP Active) and `8192` on the secondary distribution switch, and enable `guard root` facing access.',
          relatedProtocol: 'Rapid PVST+ Election (Part 1)',
        },
        {
          title: 'Interface `bpdufilter enable` Silently Causes a Layer 2 Loop',
          triggerCondition: 'Placing `spanning-tree bpdufilter enable` on a PortFast port where a user plugs in a looped patch cable or unmanaged switch.',
          behavior: 'Interface-level BPDU Filter drops incoming BPDUs before STP or BPDU Guard sees them (see Part 4), leaving the port `Forwarding` and allowing an immediate broadcast storm that locks up the switch CPU.',
          remediation: 'Remove interface-level `spanning-tree bpdufilter enable`; use `spanning-tree portfast bpduguard default` globally (or global `portfast bpdufilter default` only when explicitly required).',
          relatedProtocol: 'BPDU Filter / Guard (Part 4)',
        },
        {
          title: 'Root Guard Holds Valid Distribution Link in `*ROOT_Inc`',
          triggerCondition: 'Enabling `spanning-tree guard root` on a trunk connecting the primary distribution switch to a peer distribution switch that has `priority 4096` for another VLAN.',
          behavior: 'When the peer becomes Root for a VLAN (or takes over after failover), its superior BPDU triggers Root Guard on that uplink (see Part 4), dropping the link into `root-inconsistent` (`Discarding`) and severing connectivity for that VLAN.',
          remediation: 'Place `spanning-tree guard root` strictly on downstream access-facing ports, never on redundant uplinks between peer Root/Secondary distribution switches.',
          relatedProtocol: 'Root Guard (Part 4)',
        },
        {
          title: 'Unidirectional Fiber Fault Creates Loop Without Loop Guard',
          triggerCondition: 'One strand of a dual-fiber uplink fails (Rx dead, Tx live) on an `Alternate` blocking port lacking Loop Guard.',
          behavior: 'The switch stops hearing BPDUs for `3 × Hello` (`6` s), ages out the `Alternate` role, and transitions the port to `Designated` `Forwarding` (see Parts 2 and 4), forwarding traffic one way into a permanent loop.',
          remediation: 'Enable `spanning-tree loopguard default` globally (or `spanning-tree guard loop` on non-Designated fiber uplinks) and pair with UDLD for physical-layer detection.',
          relatedProtocol: 'Loop Guard / RSTP Keepalives (Parts 2 & 4)',
        },
        {
          title: 'Half-Duplex Link or Legacy Neighbor Disables P/A Fast Convergence',
          triggerCondition: 'An uplink auto-negotiates to half-duplex (`Shared` link type) or connects to a switch running legacy 802.1D (`Version 0x00`).',
          behavior: 'RSTP refuses to run Proposal/Agreement on `Shared` or `Peer(STP)` links (see Parts 2 and 3), reverting that port to slow `2 × Forward Delay` (`30` s) transitions on topology changes.',
          remediation: 'Verify full-duplex speed/duplex negotiation (`show interfaces status`), upgrade peer switches to `spanning-tree mode rapid-pvst`, and confirm `P2p` in `show spanning-tree`.',
          relatedProtocol: 'RSTP Proposal/Agreement (Parts 2 & 3)',
        },
      ],
      keyTakeaways: [
        'Use `show spanning-tree`, `show spanning-tree inconsistentports`, and `show interfaces status err-disabled` together for rapid triage.',
        'Keep `root` priorities deterministic and place `Root Guard` only facing access switches—never between peer distribution switches.',
        'Eliminate `Shared` half-duplex links, `Peer(STP)` legacy neighbors, and interface-level BPDU Filter to keep convergence fast and safe.',
      ],
    },
  ],
  cliCommands: [
    {
      id: 'cmd-ccna-stp-rapid-pvst',
      title: 'Enable Rapid PVST+ Mode',
      mode: 'Global Config',
      syntax: 'spanning-tree mode {pvst | rapid-pvst | mst}',
      purpose:
        'Activate IEEE 802.1w per-VLAN rapid convergence on every Cisco IOS-XE switch in the Layer 2 domain.',
      exampleConfig: `Dist-SW1(config)# spanning-tree mode rapid-pvst
Dist-SW1(config)# spanning-tree extend system-id`,
      sampleOutput: `Dist-SW1# show spanning-tree summary
Switch is in rapid-pvst mode
Root bridge for: VLAN0010, VLAN0020
Extended system ID           is enabled`,
      annotations: [
        {
          token: 'rapid-pvst',
          explanation: 'Selects Rapid PVST+ (IEEE 802.1w per VLAN) rather than legacy 802.1D `pvst`.',
        },
        {
          token: 'extend system-id',
          explanation: 'Embeds the 12-bit VLAN ID inside the 16-bit Bridge ID priority field (enabled by default).',
        },
      ],
    },
    {
      id: 'cmd-ccna-stp-root-primary',
      title: 'Configure Root Bridge Placement',
      mode: 'Global Config',
      syntax: 'spanning-tree vlan <vlan-id> {root {primary | secondary} | priority <0-61440>}',
      purpose:
        'Deterministically elect primary and backup Root Bridges aligned with FHRP active/standby distribution switches.',
      exampleConfig: `Dist-SW1(config)# spanning-tree vlan 10 root primary
Dist-SW2(config)# spanning-tree vlan 10 root secondary
! Explicit deterministic alternative:
Dist-SW1(config)# spanning-tree vlan 20 priority 4096
Dist-SW2(config)# spanning-tree vlan 20 priority 8192`,
      sampleOutput: `Dist-SW1# show run | include spanning-tree vlan
spanning-tree vlan 10 priority 24576
spanning-tree vlan 20 priority 4096`,
      annotations: [
        {
          token: 'root primary',
          explanation: 'One-time macro writing `priority 24576` (or `current Root - 4096`) into running-config.',
        },
        {
          token: 'root secondary',
          explanation: 'One-time macro writing static `priority 28672` regardless of current Root priority.',
        },
        {
          token: 'priority 4096',
          explanation: 'Explicit value in multiples of `4096` (displayed as `4106` for VLAN 10 with Extended System ID).',
        },
      ],
    },
    {
      id: 'cmd-ccna-stp-portfast',
      title: 'Configure PortFast Edge Ports',
      mode: 'Interface Config',
      syntax: 'spanning-tree portfast [trunk | disable]',
      purpose:
        'Classify endpoint-facing ports as RSTP Edge ports for immediate forwarding and suppression of TC floods.',
      exampleConfig: `Access-SW1(config)# spanning-tree portfast default
! Or per interface:
Access-SW1(config)# interface GigabitEthernet1/0/10
Access-SW1(config-if)# switchport mode access
Access-SW1(config-if)# spanning-tree portfast`,
      sampleOutput: `%Warning: portfast should only be enabled on ports connected to a single host.
Access-SW1# show spanning-tree interface Gi1/0/10 portfast
VLAN0010            enabled`,
      annotations: [
        {
          token: 'portfast default',
          explanation: 'Applies PortFast automatically to all operational access ports globally.',
        },
        {
          token: 'portfast trunk',
          explanation: 'Optional keyword required when hypervisors, APs, or VoIP trunks connect directly to an edge switchport.',
        },
      ],
    },
    {
      id: 'cmd-ccna-stp-guards',
      title: 'Enable BPDU Guard, Root Guard & Loop Guard',
      mode: 'Interface Config',
      syntax: 'spanning-tree {bpduguard enable | guard {root | loop | none}}',
      purpose:
        'Harden edge ports against rogue switches and protect distribution/uplink boundaries from hijacks and unidirectional failures.',
      exampleConfig: `! Edge port protection on Access-SW1
Access-SW1(config)# spanning-tree portfast bpduguard default
Access-SW1(config)# interface GigabitEthernet1/0/10
Access-SW1(config-if)# spanning-tree bpduguard enable

! Root Guard facing access switches on Dist-SW1
Dist-SW1(config)# interface GigabitEthernet1/0/1
Dist-SW1(config-if)# spanning-tree guard root

! Loop Guard on non-Designated uplink
Access-SW1(config)# interface GigabitEthernet1/0/24
Access-SW1(config-if)# spanning-tree guard loop`,
      sampleOutput: `Dist-SW1# show spanning-tree inconsistentports
Name                 Interface                Inconsistency
-------------------- ------------------------ ------------------
VLAN0010             GigabitEthernet1/0/1     Root Inconsistent`,
      annotations: [
        {
          token: 'bpduguard enable',
          explanation: 'Transitions the interface to `err-disabled` upon receiving any BPDU.',
        },
        {
          token: 'guard root',
          explanation: 'Moves the port to `root-inconsistent` (`Discarding`) if a superior BPDU arrives; auto-recovers.',
        },
        {
          token: 'guard loop',
          explanation: 'Moves the port to `loop-inconsistent` (`Discarding`) if BPDUs cease arriving; cannot combine with `guard root`.',
        },
      ],
    },
    {
      id: 'cmd-ccna-show-spanning-tree',
      title: 'Verify Rapid PVST+ State & Roles',
      mode: 'Privileged EXEC',
      syntax: 'show spanning-tree [vlan <id> | root | inconsistentports]',
      purpose:
        'Inspect active STP protocol, Root/Bridge IDs, interface roles, states, costs, and P2P/Edge link types.',
      exampleConfig: `Access-SW1# show spanning-tree vlan 10`,
      sampleOutput: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    4106
             Address     001a.2b3c.4d00
             Cost        4
             Port        23 (GigabitEthernet1/0/23)
  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     001a.2b3c.9900
Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/10            Desg FWD 19        128.10   P2p Edge
Gi1/0/23            Root FWD 4         128.23   P2p
Gi1/0/24            Altn BLK 4         128.24   P2p`,
      annotations: [
        {
          token: 'protocol rstp',
          explanation: 'Confirms Rapid PVST+ (IEEE 802.1w) is active for VLAN 10.',
        },
        {
          token: 'Priority 4106',
          explanation: 'Configured base priority `4096` plus Extended System ID `10` (VLAN 10).',
        },
        {
          token: 'Altn BLK',
          explanation: 'Alternate backup port held in RSTP `Discarding` state (displayed as `BLK` on IOS-XE).',
        },
        {
          token: 'P2p Edge',
          explanation: 'Full-duplex PortFast edge port skipped during Proposal/Agreement `Sync`.',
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
        'Rapid PVST+ maintains one STP instance per VLAN and carries non-VLAN-1 BPDUs across 802.1Q trunks via Cisco SSTP (`01:00:0c:cc:cc:cd`).',
      examScenario:
        'Pruning VLAN 10 from a redundant trunk link removes that VLAN from `show spanning-tree vlan 10` on that interface and forces reconvergence.',
    },
    {
      targetTopicId: 'ccna-cdp-lldp-etherchannel',
      targetTitle: 'CDP/LLDP Neighbor Discovery & L2/L3 EtherChannel',
      relationship: 'interacts-with',
      explanation:
        'EtherChannel combines parallel physical links into a single logical Port-channel interface, preventing STP from blocking extra uplink bandwidth.',
      examScenario:
        'Bundling two 1 Gbps trunks into `Po1` changes STP from one `FWD` / one `BLK` link into a single forwarding `Po1` with reduced cost.',
    },
    {
      targetTopicId: 'ccna-fhrp-redundancy',
      targetTitle: 'First Hop Redundancy Protocols (HSRP v1/v2, VRRP, GLBP)',
      relationship: 'interacts-with',
      explanation:
        'Aligning the Active FHRP gateway with the Rapid PVST+ Root Bridge per VLAN keeps Layer 2 forwarding and Layer 3 egress on the same optimal distribution switch.',
      examScenario:
        'If Dist-SW1 is HSRP Active while Dist-SW2 is VLAN 10 Root Bridge, access traffic crosses Dist-SW2 before traversing the inter-distribution link to Dist-SW1.',
    },
    {
      targetTopicId: 'ccna-snmp-syslog-qos-mgmt',
      targetTitle: 'SNMP, Syslog, NetFlow, NTP & QoS Fundamentals',
      relationship: 'monitors',
      explanation:
        'Syslog and SNMP traps alert operators immediately when BPDU Guard err-disables a port or Root Guard/Loop Guard blocks an uplink.',
      examScenario:
        'Monitoring `%SPANTREE-2-BLOCK_BPDUGUARD` or `%SPANTREE-2-ROOTGUARD_BLOCK` messages isolates rogue switches before helpdesk tickets escalate.',
    },
  ],
  labGuide: {
    title: 'Rapid PVST+ Root Alignment, P/A Failover & Guard Hardening',
    estimatedMinutes: 35,
    difficulty: 'Intermediate',
    topologyPresetId: 'ccna-campus-l2',
    objectives: [
      'Enable Rapid PVST+ and align Root Bridge primary/secondary roles across VLANs 10 and 20.',
      'Observe Root, Designated, and Alternate roles along with `short` vs `long` cost impacts.',
      'Harden access ports with PortFast and BPDU Guard, plus Root Guard and Loop Guard on uplinks.',
    ],
    devices: [
      {
        name: 'Dist-SW1',
        role: 'Primary Root (VLAN 10) / Secondary (VLAN 20)',
        platform: 'Cisco Catalyst 9300 / IOSvL2',
        interfaces: ['Gi1/0/1 (to Access-SW1)', 'Gi1/0/23 (to Dist-SW2)'],
      },
      {
        name: 'Dist-SW2',
        role: 'Primary Root (VLAN 20) / Secondary (VLAN 10)',
        platform: 'Cisco Catalyst 9300 / IOSvL2',
        interfaces: ['Gi1/0/1 (to Access-SW1)', 'Gi1/0/23 (to Dist-SW1)'],
      },
      {
        name: 'Access-SW1',
        role: 'Access Layer Switch',
        platform: 'Cisco Catalyst 9200 / IOSvL2',
        interfaces: ['Gi1/0/10 (PC/Host)', 'Gi1/0/23 (to Dist-SW1)', 'Gi1/0/24 (to Dist-SW2)'],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Rapid PVST+ & Load-Share Roots',
        instruction:
          'Configure `spanning-tree mode rapid-pvst` on all three switches; make Dist-SW1 `root primary` for VLAN 10 and `root secondary` for VLAN 20, reversing roles on Dist-SW2.',
        cliHint: 'Dist-SW1: spanning-tree vlan 10 root primary; spanning-tree vlan 20 root secondary',
        verificationCommand: 'show spanning-tree root',
        expectedResult:
          'Dist-SW1 is Root (`24586`) for VLAN 10; Dist-SW2 is Root (`24596`) for VLAN 20.',
      },
      {
        stepNumber: 2,
        title: 'Inspect Access-SW1 Roles & Alternate Failover',
        instruction:
          'Verify Access-SW1 picks `Gi1/0/23` as `Root FWD` for VLAN 10 and `Gi1/0/24` as `Altn BLK`; shut down `Gi1/0/23` briefly and observe failover speed.',
        cliHint: 'show spanning-tree vlan 10; int Gi1/0/23 -> shutdown',
        verificationCommand: 'show spanning-tree vlan 10',
        expectedResult:
          'Immediately upon link loss, `Gi1/0/24` transitions straight from `Altn BLK` to `Root FWD` without waiting 30 seconds.',
      },
      {
        stepNumber: 3,
        title: 'Deploy PortFast, BPDU Guard & Root Guard',
        instruction:
          'Enable `portfast` and `bpduguard enable` on Access-SW1 `Gi1/0/10`, `guard root` on Dist-SW1/SW2 `Gi1/0/1`, and `guard loop` on Access-SW1 `Gi1/0/23–24`.',
        cliHint: 'Access-SW1: portfast + bpduguard enable; Dist-SW1/SW2: guard root on access-facing ports',
        verificationCommand: 'show spanning-tree interface Gi1/0/10 detail',
        expectedResult:
          'Output confirms `The port is in the portfast edge mode` and `Bpdu guard is enabled`.',
      },
      {
        stepNumber: 4,
        title: 'Test Rogue BPDU Protection',
        instruction:
          'Connect a test switch (or loopback cable) to Access-SW1 `Gi1/0/10` and verify `err-disabled` shutdown; remove the rogue cable and bounce the port.',
        cliHint: 'show interfaces status err-disabled',
        verificationCommand: 'show interfaces status err-disabled',
        expectedResult:
          '`Gi1/0/10` appears with reason `bpduguard` until disconnected and reset via `shutdown` / `no shutdown`.',
      },
    ],
    troubleshootingChallenges: [
      {
        symptom:
          'Access-SW1 `Gi1/0/10` remains in `err-disabled` after unplugging a rogue switch.',
        rootCause:
          'BPDU Guard does not auto-recover by default unless `errdisable recovery cause bpduguard` is enabled.',
        fix: 'Execute `shutdown` and `no shutdown` on `Gi1/0/10` (or enable global `errdisable recovery cause bpduguard`).',
      },
      {
        symptom:
          'VLAN 20 traffic drops on Dist-SW1’s port facing Access-SW1 showing `*ROOT_Inc`.',
        rootCause:
          'Access-SW1 was accidentally configured with a lower priority than Dist-SW1 (or Dist-SW1 mistakenly placed `guard root` on the inter-distribution trunk to Dist-SW2).',
        fix: 'Inspect `show spanning-tree inconsistentports`, remove `guard root` from inter-distribution trunks, and verify VLAN 20 priority values.',
      },
      {
        symptom:
          'Access-SW1 takes 30 seconds to reconverge on `Gi1/0/24` during uplink failover tests.',
        rootCause:
          'One switch remained in legacy `pvst` mode or the link negotiated half-duplex (`Shr` / `Peer(STP)` in `show spanning-tree`).',
        fix: 'Set `spanning-tree mode rapid-pvst` on all switches and force full-duplex `P2p` links across trunk uplinks.',
      },
    ],
  },
};
