import type { QuizQuestion } from '@/types';
import {
  buildOptions,
  nextDynamicId,
  pick,
  randInt,
  shuffleArray,
  type DynamicTemplate,
} from './dynamic-question-helpers';

// ===========================================================================
// Shared bit-level & formatting helpers for procedural CCNA generators
// ===========================================================================

function ipToInt(ip: string): number {
  const parts = ip.split('.').map(Number);
  return (((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0);
}

function intToIp(num: number): string {
  const u = num >>> 0;
  return `${(u >>> 24) & 255}.${(u >>> 16) & 255}.${(u >>> 8) & 255}.${u & 255}`;
}

function prefixToMaskInt(prefix: number): number {
  if (prefix <= 0) return 0;
  if (prefix >= 32) return 0xffffffff >>> 0;
  return ((0xffffffff << (32 - prefix)) >>> 0);
}

function prefixToMask(prefix: number): string {
  return intToIp(prefixToMaskInt(prefix));
}

function wildcardMatches(ipStr: string, aceIpStr: string, wcStr: string): boolean {
  const mask = (~ipToInt(wcStr)) >>> 0;
  return (((ipToInt(ipStr) & mask) >>> 0) === ((ipToInt(aceIpStr) & mask) >>> 0));
}

/**
 * Compresses an 8-hextet IPv6 address strictly per RFC 5952:
 * lowercase hex, strip leading zeros per hextet, compress the longest run of
 * >= 2 consecutive all-zero hextets (leftmost wins on tie).
 */
function compressIpv6Rfc5952(hextets: string[]): string {
  const norm = hextets.map((h) => h.toLowerCase().replace(/^0+/, '') || '0');
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;

  for (let i = 0; i < norm.length; i += 1) {
    if (norm[i] === '0') {
      if (curStart === -1) curStart = i;
      curLen += 1;
      if (curLen > bestLen) {
        bestLen = curLen;
        bestStart = curStart;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }

  if (bestLen < 2) return norm.join(':');
  const left = norm.slice(0, bestStart).join(':');
  const right = norm.slice(bestStart + bestLen).join(':');
  if (!left && !right) return '::';
  if (!left) return `::${right}`;
  if (!right) return `${left}::`;
  return `${left}::${right}`;
}

function expandHexByte(val: number): string {
  return (val & 0xff).toString(16).padStart(2, '0');
}

function macBytesToColonHex(bytes: number[]): string {
  return `${expandHexByte(bytes[0])}${expandHexByte(bytes[1])}.${expandHexByte(bytes[2])}${expandHexByte(bytes[3])}.${expandHexByte(bytes[4])}${expandHexByte(bytes[5])}`;
}

function bytesToEui64Hextets(bytes: number[], xorMask: number, insertPair: [number, number]): string[] {
  const b0 = (bytes[0] ^ xorMask) & 0xff;
  const full = [b0, bytes[1], bytes[2], insertPair[0], insertPair[1], bytes[3], bytes[4], bytes[5]];
  return [
    `${expandHexByte(full[0])}${expandHexByte(full[1])}`,
    `${expandHexByte(full[2])}${expandHexByte(full[3])}`,
    `${expandHexByte(full[4])}${expandHexByte(full[5])}`,
    `${expandHexByte(full[6])}${expandHexByte(full[7])}`,
  ];
}

function randomUniqueMacs(count: number): string[] {
  const macs = new Set<string>();
  while (macs.size < count) {
    const b0 = pick([0x00, 0x0c, 0x50, 0x64, 0xa0, 0xc8]);
    const b1 = randInt(0x01, 0xfe);
    const b2 = randInt(0x01, 0xfe);
    const b3 = randInt(0x01, 0xee);
    const b4 = randInt(0x01, 0xee);
    const b5 = randInt(0x01, 0xee);
    macs.add(macBytesToColonHex([b0, b1, b2, b3, b4, b5]));
  }
  return [...macs];
}

function pickDistinct<T>(items: readonly T[], count: number): T[] {
  return shuffleArray(items).slice(0, count);
}

// ===========================================================================
// 1. ccna-network-architectures (3 templates)
// ===========================================================================
const networkArchitecturesTemplates: DynamicTemplate[] = [
  {
    variantKey: 'tcp-udp-port-mapping',
    sectionSlots: ['s4'],
    generate: (sectionId) => {
      const entries = [
        { svc: 'SSH remote CLI sessions', proto: 'TCP', port: '22', ref: 'RFC 4253 (SSH)' },
        { svc: 'Telnet remote terminal access', proto: 'TCP', port: '23', ref: 'RFC 854 (Telnet)' },
        { svc: 'SMTP server-to-server mail relay', proto: 'TCP', port: '25', ref: 'RFC 5321 (SMTP)' },
        { svc: 'standard DNS name-resolution queries', proto: 'UDP', port: '53', ref: 'RFC 1035 (DNS)' },
        { svc: 'DNS zone transfers between servers', proto: 'TCP', port: '53', ref: 'RFC 5936 (DNS AXFR)' },
        { svc: 'DHCPv4 server listening requests', proto: 'UDP', port: '67', ref: 'RFC 2131 (DHCPv4)' },
        { svc: 'TFTP image and config transfers', proto: 'UDP', port: '69', ref: 'RFC 1350 (TFTP)' },
        { svc: 'HTTP unencrypted web requests', proto: 'TCP', port: '80', ref: 'RFC 9110 (HTTP)' },
        { svc: 'POP3 client mailbox retrieval', proto: 'TCP', port: '110', ref: 'RFC 1939 (POP3)' },
        { svc: 'NTP clock synchronization packets', proto: 'UDP', port: '123', ref: 'RFC 5905 (NTP)' },
        { svc: 'IMAP client mailbox synchronization', proto: 'TCP', port: '143', ref: 'RFC 9051 (IMAP)' },
        { svc: 'SNMP agent polling requests (GET)', proto: 'UDP', port: '161', ref: 'RFC 3416 (SNMP)' },
        { svc: 'SNMP asynchronous trap notifications', proto: 'UDP', port: '162', ref: 'RFC 3416 (SNMP)' },
        { svc: 'HTTPS TLS-encrypted web traffic', proto: 'TCP', port: '443', ref: 'RFC 9110 (HTTPS)' },
        { svc: 'Syslog event messages to collector', proto: 'UDP', port: '514', ref: 'RFC 5426 (Syslog)' },
        { svc: 'TACACS+ device administration AAA', proto: 'TCP', port: '49', ref: 'RFC 8907 (TACACS+)' },
      ];
      const target = pick(entries);
      const wrongProto = target.proto === 'TCP' ? 'UDP' : 'TCP';
      const altPorts = pickDistinct(
        entries.filter((e) => e.port !== target.port),
        2
      );

      const correctText = `${target.proto} port ${target.port}`;
      const distractors = [
        `${wrongProto} port ${target.port}`,
        `${target.proto} port ${altPorts[0].port}`,
        `${wrongProto} port ${altPorts[1].port}`,
      ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-network-architectures', 'tcp-udp-port-mapping'),
        certId: 'ccna-200-301',
        topicId: 'ccna-network-architectures',
        sectionId,
        conceptTag: 'TCP and UDP Port Mapping',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: `A firewall ACL must permit ${target.svc} to a destination server. Which transport protocol and destination port match this traffic?`,
        options,
        correctOptionIds,
        explanation: `${target.svc} uses ${target.proto} destination port ${target.port} by standard convention. Matching ${wrongProto} or another port silently drops legitimate packets.`,
        commandOrRfcRef: target.ref,
      };
    },
  },
  {
    variantKey: 'osi-tcpip-pdu-layer',
    sectionSlots: ['s3', 's4'],
    generate: (sectionId) => {
      const layers = [
        {
          layer: 'Layer 1 (Physical)',
          pdu: 'Bits',
          clue: 'optical wavelengths and electrical voltage levels on copper pairs',
        },
        {
          layer: 'Layer 2 (Data Link)',
          pdu: 'Frame',
          clue: 'Ethernet II headers carrying source/destination MAC addresses and FCS',
        },
        {
          layer: 'Layer 3 (Network)',
          pdu: 'Packet',
          clue: 'IPv4/IPv6 headers, TTL/Hop Limit fields, and logical routing lookup',
        },
        {
          layer: 'Layer 4 (Transport — TCP)',
          pdu: 'Segment',
          clue: 'TCP sequence numbers, sliding window size, and port multiplexing',
        },
        {
          layer: 'Layer 4 (Transport — UDP)',
          pdu: 'Datagram',
          clue: 'connectionless 8-byte transport headers with source and destination ports',
        },
      ];
      const chosen = pick(layers);
      const correctText = `${chosen.layer} — ${chosen.pdu}`;
      const others = pickDistinct(
        layers.filter((l) => l.layer !== chosen.layer),
        3
      );
      const distractors = others.map((o) => `${o.layer} — ${o.pdu}`);
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-network-architectures', 'osi-tcpip-pdu-layer'),
        certId: 'ccna-200-301',
        topicId: 'ccna-network-architectures',
        sectionId,
        conceptTag: 'OSI Layers and PDU Encapsulation',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: `During packet inspection, an engineer isolates ${chosen.clue}. Which OSI layer and corresponding PDU name match this encapsulation boundary?`,
        options,
        correctOptionIds,
        explanation: `${chosen.clue} operates at ${chosen.layer}, where the Protocol Data Unit is formally termed a ${chosen.pdu}.`,
        commandOrRfcRef: 'ISO/IEC 7498-1 (OSI Model)',
      };
    },
  },
  {
    variantKey: 'arch-spine-leaf-container',
    sectionSlots: ['s1', 's2'],
    generate: (sectionId) => {
      const scenarios = [
        {
          tag: 'Spine-Leaf East-West Design',
          prompt:
            'A data center deploys a two-tier Spine-Leaf fabric to handle heavy east-west virtualization traffic. Which wiring topology rule preserves deterministic two-hop latency?',
          correct: 'Every leaf connects to every spine',
          distractors: [
            'Adjacent leaves form direct horizontal peer links',
            'Spine switches interconnect via high-speed trunks',
            'Servers attach directly to spine aggregation ports',
          ],
          explanation:
            'In a Clos Spine-Leaf fabric, every leaf uplinks to every spine, with zero leaf-to-leaf or spine-to-spine connections. Any server-to-server path across different leaves traverses exactly leaf -> spine -> leaf.',
          ref: 'Cisco Data Center Spine-Leaf Design',
        },
        {
          tag: 'Containers vs Virtual Machines',
          prompt:
            'A platform team runs 40 isolated microservices on a single bare-metal Linux host and prioritizes minimal memory footprint and sub-second startup. Which characteristic differentiates containers from VMs here?',
          correct: 'Containers share the host OS kernel',
          distractors: [
            'Containers deploy separate guest operating systems',
            'Containers emulate physical BIOS and NIC hardware',
            'Containers require a Type 1 bare-metal hypervisor',
          ],
          explanation:
            'Containers isolate processes with namespaces and cgroups while sharing the underlying host OS kernel, avoiding the CPU, RAM, and boot overhead of running a separate guest OS kernel per virtual machine.',
          ref: 'CCNA 200-301 Domain 1.2 (Virtualization)',
        },
        {
          tag: 'IDS vs IPS Deployment',
          prompt:
            'A security architect wants a sensor positioned out-of-band on a SPAN mirror port to log suspicious signatures without introducing forwarding latency or dropping legitimate frames. Which device matches this role?',
          correct: 'Intrusion Detection System (IDS)',
          distractors: [
            'Inline Intrusion Prevention System (IPS)',
            'Perimeter Next-Generation Firewall (NGFW)',
            'Layer 3 Stateful Packet Filter Gateway',
          ],
          explanation:
            'An IDS receives copied traffic passively via SPAN/TAP and generates alerts without blocking packets. An IPS or NGFW sits inline in the forwarding path and can actively drop malicious flows.',
          ref: 'CCNA 200-301 Domain 1.1 (Network Devices)',
        },
      ];
      const sc = pick(scenarios);
      const { options, correctOptionIds } = buildOptions(sc.correct, sc.distractors);

      return {
        id: nextDynamicId('ccna-network-architectures', 'arch-spine-leaf-container'),
        certId: 'ccna-200-301',
        topicId: 'ccna-network-architectures',
        sectionId,
        conceptTag: sc.tag,
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'scenario',
        difficulty: 'Standard',
        prompt: sc.prompt,
        options,
        correctOptionIds,
        explanation: sc.explanation,
        commandOrRfcRef: sc.ref,
      };
    },
  },
];

// ===========================================================================
// 2. ccna-cabling-interfaces-switching (3 templates)
// ===========================================================================
const cablingSwitchingTemplates: DynamicTemplate[] = [
  {
    variantKey: 'poe-budget-math',
    sectionSlots: ['s1', 's2'],
    generate: (sectionId) => {
      const standards = [
        { name: 'IEEE 802.3af (PoE)', pse: 15.4, pd: 12.95, pairs: '2-pair' },
        { name: 'IEEE 802.3at (PoE+)', pse: 30, pd: 25.5, pairs: '2-pair' },
        { name: 'IEEE 802.3bt Type 3', pse: 60, pd: 51, pairs: '4-pair' },
        { name: 'IEEE 802.3bt Type 4', pse: 90, pd: 71.3, pairs: '4-pair' },
      ];
      const std = pick(standards);
      const budget = pick([240, 370, 480, 740, 960]);
      const maxDevices = Math.floor(budget / std.pse);
      const pdWrong = Math.floor(budget / std.pd);
      const wrongCandidates = [
        pdWrong !== maxDevices ? pdWrong : maxDevices + 1,
        maxDevices + 3,
        Math.max(1, maxDevices - 2),
        maxDevices + 5,
      ].filter((v, idx, arr) => v !== maxDevices && arr.indexOf(v) === idx);

      const correctText = `${maxDevices} endpoints`;
      const distractors = wrongCandidates.slice(0, 3).map((v) => `${v} endpoints`);
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-cabling-interfaces-switching', 'poe-budget-math'),
        certId: 'ccna-200-301',
        topicId: 'ccna-cabling-interfaces-switching',
        sectionId,
        conceptTag: 'PoE Power Budget Calculation',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'scenario',
        difficulty: 'Hard',
        prompt: `An access switch provides a ${budget} W total PoE budget. Every connected endpoint negotiates full ${std.name} power (${std.pse} W allocated at the PSE, ${std.pd} W guaranteed at the PD). What is the maximum number of endpoints this switch can simultaneously power?`,
        options,
        correctOptionIds,
        explanation: `The switch budgets power at the Power Sourcing Equipment (PSE) port allocation to account for cable resistance loss over 100 m (${std.pairs}). Dividing ${budget} W by ${std.pse} W per port yields ${(budget / std.pse).toFixed(2)}, so at most ${maxDevices} endpoints fit inside the budget.`,
        commandOrRfcRef: std.name,
      };
    },
  },
  {
    variantKey: 'mac-table-decision',
    sectionSlots: ['s3'],
    generate: (sectionId) => {
      const macs = randomUniqueMacs(4);
      const [srcMac, dstKnownMac, dstUnknownMac] = macs;
      const vlan = pick([10, 20, 30, 40]);
      const pIn = randInt(1, 8);
      const pOther = randInt(9, 16);
      const pExtra = randInt(17, 24);
      const caseType = pick(['known-other', 'unknown-unicast', 'same-port', 'broadcast'] as const);

      let dstMac = dstKnownMac;
      let dstEntryPort = `Gi1/0/${pOther}`;
      let correctText = '';
      let distractors: string[] = [];
      let explanation = '';

      if (caseType === 'known-other') {
        dstMac = dstKnownMac;
        dstEntryPort = `Gi1/0/${pOther}`;
        correctText = `Forward out Gi1/0/${pOther} only`;
        distractors = [
          `Flood out all VLAN ${vlan} ports except Gi1/0/${pIn}`,
          `Drop the frame and remove ${srcMac} from CAM`,
          `Forward out both Gi1/0/${pOther} and Gi1/0/${pExtra}`,
        ];
        explanation = `First the switch learns ${srcMac} on Gi1/0/${pIn}. Because destination ${dstKnownMac} is already mapped to Gi1/0/${pOther} in VLAN ${vlan}, the switch forwards the frame out Gi1/0/${pOther} alone.`;
      } else if (caseType === 'unknown-unicast') {
        dstMac = dstUnknownMac;
        dstEntryPort = `Gi1/0/${pOther}`;
        correctText = `Flood all VLAN ${vlan} ports except Gi1/0/${pIn}`;
        distractors = [
          `Drop the frame silently until an ARP reply arrives`,
          `Forward out Gi1/0/${pOther} as the default egress port`,
          `Flood out every VLAN ${vlan} port including Gi1/0/${pIn}`,
        ];
        explanation = `After learning ${srcMac} on Gi1/0/${pIn}, destination ${dstUnknownMac} is absent from the CAM table (unknown unicast). The switch floods it out all other active ports in VLAN ${vlan}, excluding ingress port Gi1/0/${pIn}.`;
      } else if (caseType === 'same-port') {
        dstMac = dstKnownMac;
        dstEntryPort = `Gi1/0/${pIn}`;
        correctText = `Filter (drop) the frame`;
        distractors = [
          `Forward the frame back out ingress port Gi1/0/${pIn}`,
          `Flood out all remaining access ports in VLAN ${vlan}`,
          `Send an ICMP redirect message back to ${srcMac}`,
        ];
        explanation = `Because the destination ${dstKnownMac} resides on the same ingress port Gi1/0/${pIn} (for example, behind a hub or downstream switch), the switch filters (drops) the frame after updating ${srcMac}.`;
      } else {
        dstMac = 'ffff.ffff.ffff';
        dstEntryPort = `Gi1/0/${pOther}`;
        correctText = `Flood all VLAN ${vlan} ports except Gi1/0/${pIn}`;
        distractors = [
          `Forward the broadcast exclusively out uplink trunks`,
          `Drop the frame after learning ${srcMac} in CAM table`,
          `Flood out all active switch ports across every VLAN`,
        ];
        explanation = `Layer 2 broadcasts (ffff.ffff.ffff) are flooded out every active port belonging to ingress VLAN ${vlan}, excluding ingress port Gi1/0/${pIn}, while learning ${srcMac} on Gi1/0/${pIn}.`;
      }

      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-cabling-interfaces-switching', 'mac-table-decision'),
        certId: 'ccna-200-301',
        topicId: 'ccna-cabling-interfaces-switching',
        sectionId,
        conceptTag: 'CAM Table Forwarding Decision',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'cli-analysis',
        difficulty: 'Standard',
        prompt: `An Ethernet frame arrives on Gi1/0/${pIn} (VLAN ${vlan}) with source MAC ${srcMac} and destination MAC ${dstMac}. How does the switch process the frame after updating its CAM table?`,
        cliSnippet: `Switch# show mac address-table vlan ${vlan}\n  Vlan    Mac Address       Type        Ports\n  ----    -----------       ----        -----\n   ${vlan}     ${dstKnownMac}    DYNAMIC     ${dstEntryPort}`,
        options,
        correctOptionIds,
        explanation,
        commandOrRfcRef: 'show mac address-table',
      };
    },
  },
  {
    variantKey: 'interface-error-diagnosis',
    sectionSlots: ['s4', 's5'],
    generate: (sectionId) => {
      const cases = [
        {
          counters: '0 runts, 0 giants, 412 CRC, 389 late collision',
          status: 'up/up, Half-duplex, 100Mb/s',
          correct: 'Duplex mismatch with a full-duplex peer',
          distractors: [
            'Jumbo frame MTU mismatch on the uplink trunk',
            'Egress queue saturation during burst traffic',
            'Administrative shutdown by Port Security policy',
          ],
          exp: 'A rising late collision count (collisions detected after the first 64 bytes / 512 bits) combined with CRC errors and Half-duplex status strongly indicates a duplex mismatch against a full-duplex neighbor (or cable exceeding 100 m).',
        },
        {
          counters: '2,410 input errors, 1,980 CRC, 1,105 runts, 0 late collision',
          status: 'up/up, Full-duplex, 1000Mb/s',
          correct: 'Damaged cabling, EMI noise, or faulty SFP',
          distractors: [
            'Excessive egress oversubscription on output queue',
            'OSPF Hello timer mismatch on the adjacent router',
            'Mismatched native VLAN tag between peer trunks',
          ],
          exp: 'CRC errors paired with runts (frames shorter than 64 bytes) on a full-duplex fiber/copper link typically signal physical Layer 1 degradation: damaged patch cables, dirty fiber connectors, electromagnetic interference, or a failing transceiver.',
        },
        {
          counters: '0 input errors, 0 CRC, 1,842 giants, 0 output drops',
          status: 'up/up, Full-duplex, 1000Mb/s',
          correct: 'Oversized frames exceeding interface MTU',
          distractors: [
            'Half-duplex contention from legacy hub peering',
            'Severe physical attenuation over single-mode fiber',
            'Buffer depletion inside the egress hardware queue',
          ],
          exp: 'Giants count received frames larger than the maximum allowed Ethernet MTU (1518 bytes untagged, 1522 bytes with an 802.1Q tag) without bad FCS, typically caused by jumbo-frame MTU mismatches.',
        },
        {
          counters: '0 input errors, 0 CRC, 0 runts, 84,320 output drops',
          status: 'up/up, Full-duplex, 1000Mb/s',
          correct: 'Egress congestion exhausting output buffers',
          distractors: [
            'Bad RJ-45 crimping causing late collisions on RX',
            'Incorrect speed setting creating framing errors',
            'Native VLAN mismatch dropping untagged user data',
          ],
          exp: 'Clean input counters paired with high output drops indicate the interface is receiving more aggregated traffic than its egress bandwidth and transmit buffers can drain during microbursts.',
        },
      ];
      const sc = pick(cases);
      const port = `GigabitEthernet0/${randInt(1, 3)}`;
      const { options, correctOptionIds } = buildOptions(sc.correct, sc.distractors);

      return {
        id: nextDynamicId('ccna-cabling-interfaces-switching', 'interface-error-diagnosis'),
        certId: 'ccna-200-301',
        topicId: 'ccna-cabling-interfaces-switching',
        sectionId,
        conceptTag: 'Interface Error Counter Diagnosis',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'cli-analysis',
        difficulty: 'Hard',
        prompt: `Review the excerpt from \`show interfaces ${port}\`. Which root cause best explains the observed counters?`,
        cliSnippet: `${port} is up, line protocol is up (connected)\n  ${sc.status}\n  ${sc.counters}`,
        options,
        correctOptionIds,
        explanation: sc.exp,
        commandOrRfcRef: 'show interfaces <id>',
      };
    },
  },
];

// ===========================================================================
// 3. ccna-ipv4-subnetting-vlsm (3 templates)
// ===========================================================================
const ipv4SubnettingTemplates: DynamicTemplate[] = [
  {
    variantKey: 'cidr-subnet-math',
    sectionSlots: ['s2', 's3'],
    generate: (sectionId) => {
      const prefix = pick([20, 21, 22, 23, 25, 26, 27, 28, 29, 30]);
      const blockTotal = 2 ** (32 - prefix);
      const oct1 = pick([10, 172, 192]);
      const oct2 = oct1 === 10 ? randInt(10, 200) : oct1 === 172 ? randInt(16, 31) : 168;
      const oct3 = randInt(0, 240);
      const oct4 = randInt(1, 254);

      const rawIpInt = ipToInt(`${oct1}.${oct2}.${oct3}.${oct4}`);
      const maskInt = prefixToMaskInt(prefix);
      const netInt = (rawIpInt & maskInt) >>> 0;
      const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
      const ipShown = `${oct1}.${oct2}.${oct3}.${oct4}/${prefix}`;
      const askMode = pick(['network', 'broadcast', 'last-host', 'usable-count'] as const);

      let prompt = '';
      let correctText = '';
      let distractors: string[] = [];
      let explanation = '';

      if (askMode === 'network') {
        correctText = intToIp(netInt);
        const thirdOffset = blockTotal >= 8 ? blockTotal / 2 : blockTotal * 2;
        distractors = [
          intToIp((netInt + blockTotal) >>> 0),
          intToIp((netInt - blockTotal) >>> 0),
          intToIp((netInt + thirdOffset) >>> 0),
        ];
        explanation = `Mask /${prefix} (${prefixToMask(prefix)}) aligns subnets on multiples of ${blockTotal} addresses. Masking ${ipShown} yields network ID ${correctText} (broadcast ${intToIp(bcastInt)}).`;
        prompt = `What is the network ID of the subnet containing host address ${ipShown}?`;
      } else if (askMode === 'broadcast') {
        correctText = intToIp(bcastInt);
        distractors = [
          intToIp((bcastInt - 1) >>> 0),
          intToIp((bcastInt + 1) >>> 0),
          intToIp((bcastInt + blockTotal) >>> 0),
        ];
        explanation = `With /${prefix} (${prefixToMask(prefix)}), the subnet starts at ${intToIp(netInt)} and spans ${blockTotal} addresses. Setting all ${32 - prefix} host bits to 1 gives broadcast ${correctText}.`;
        prompt = `What is the directed broadcast address for the subnet containing ${ipShown}?`;
      } else if (askMode === 'last-host') {
        correctText = intToIp((bcastInt - 1) >>> 0);
        distractors = [
          intToIp(bcastInt),
          intToIp((bcastInt - 2) >>> 0),
          intToIp((netInt + 1) >>> 0),
        ];
        explanation = `Subnet ${intToIp(netInt)}/${prefix} has broadcast ${intToIp(bcastInt)}, so usable host addresses run from ${intToIp((netInt + 1) >>> 0)} through ${correctText}.`;
        prompt = `What is the highest usable host IPv4 address in the subnet containing ${ipShown}?`;
      } else {
        const usable = blockTotal - 2;
        correctText = `${usable} usable hosts`;
        distractors = [
          `${blockTotal} usable hosts`,
          `${usable * 2} usable hosts`,
          `${Math.max(1, blockTotal / 2 - 2)} usable hosts`,
        ];
        explanation = `A /${prefix} prefix leaves 32 - ${prefix} = ${32 - prefix} host bits, giving 2^${32 - prefix} = ${blockTotal} total addresses and ${blockTotal} - 2 = ${usable} usable hosts.`;
        prompt = `How many usable host IPv4 addresses are available inside a /${prefix} (${prefixToMask(prefix)}) subnet?`;
      }

      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-ipv4-subnetting-vlsm', 'cidr-subnet-math'),
        certId: 'ccna-200-301',
        topicId: 'ccna-ipv4-subnetting-vlsm',
        sectionId,
        conceptTag: 'IPv4 CIDR Subnet Calculation',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Hard',
        prompt,
        options,
        correctOptionIds,
        explanation,
        commandOrRfcRef: 'RFC 4632 (CIDR)',
      };
    },
  },
  {
    variantKey: 'vlsm-block-fitting',
    sectionSlots: ['s2', 's3', 's5'],
    generate: (sectionId) => {
      const hostNeeds = [
        { need: 14, p: 28, block: 16 },
        { need: 15, p: 27, block: 32 },
        { need: 29, p: 27, block: 32 },
        { need: 31, p: 26, block: 64 },
        { need: 58, p: 26, block: 64 },
        { need: 63, p: 25, block: 128 },
        { need: 120, p: 25, block: 128 },
        { need: 127, p: 24, block: 256 },
        { need: 250, p: 24, block: 256 },
        { need: 260, p: 23, block: 512 },
        { need: 500, p: 23, block: 512 },
        { need: 520, p: 22, block: 1024 },
      ];
      const chosen = pick(hostNeeds);
      const mask = prefixToMask(chosen.p);
      const pSmaller = chosen.p + 1;
      const pLarger = chosen.p - 1;
      const pTwoLarger = chosen.p - 2;

      const correctText = `/${chosen.p} (${mask})`;
      const distractors = [
        `/${pSmaller} (${prefixToMask(pSmaller)})`,
        `/${pLarger} (${prefixToMask(pLarger)})`,
        `/${pTwoLarger} (${prefixToMask(pTwoLarger)})`,
      ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-ipv4-subnetting-vlsm', 'vlsm-block-fitting'),
        certId: 'ccna-200-301',
        topicId: 'ccna-ipv4-subnetting-vlsm',
        sectionId,
        conceptTag: 'VLSM Prefix Sizing',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'scenario',
        difficulty: 'Hard',
        prompt: `A branch VLAN requires ${chosen.need} usable IPv4 host addresses (including its default gateway). Which smallest VLSM prefix length and mask satisfy this requirement without waste?`,
        options,
        correctOptionIds,
        explanation: `/${pSmaller} provides only ${chosen.block / 2 - 2} usable hosts, which is fewer than ${chosen.need}. /${chosen.p} (${mask}) provides ${chosen.block} - 2 = ${chosen.block - 2} usable hosts, making it the tightest valid VLSM fit.`,
        commandOrRfcRef: 'RFC 4632 (VLSM Design)',
      };
    },
  },
  {
    variantKey: 'ipv4-address-class',
    sectionSlots: ['s4'],
    generate: (sectionId) => {
      const pools = [
        { ip: () => `10.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(1, 254)}`, label: 'RFC 1918 private unicast', ref: 'RFC 1918 (10.0.0.0/8)' },
        { ip: () => `172.${randInt(16, 31)}.${randInt(0, 255)}.${randInt(1, 254)}`, label: 'RFC 1918 private unicast', ref: 'RFC 1918 (172.16.0.0/12)' },
        { ip: () => `192.168.${randInt(0, 255)}.${randInt(1, 254)}`, label: 'RFC 1918 private unicast', ref: 'RFC 1918 (192.168.0.0/16)' },
        { ip: () => `169.254.${randInt(1, 254)}.${randInt(1, 254)}`, label: 'APIPA link-local address', ref: 'RFC 3927 (169.254.0.0/16)' },
        { ip: () => `100.${randInt(64, 127)}.${randInt(0, 255)}.${randInt(1, 254)}`, label: 'CGNAT shared address space', ref: 'RFC 6598 (100.64.0.0/10)' },
        { ip: () => `172.${pick([14, 15, 32, 33])}.${randInt(1, 254)}.${randInt(1, 254)}`, label: 'Public global unicast', ref: 'IANA IPv4 Registry' },
        { ip: () => `100.${pick([62, 63, 128, 129])}.${randInt(1, 254)}.${randInt(1, 254)}`, label: 'Public global unicast', ref: 'IANA IPv4 Registry' },
        { ip: () => `192.${pick([167, 169])}.${randInt(1, 254)}.${randInt(1, 254)}`, label: 'Public global unicast', ref: 'IANA IPv4 Registry' },
      ];
      const chosen = pick(pools);
      const addr = chosen.ip();
      const allLabels = [
        'RFC 1918 private unicast',
        'APIPA link-local address',
        'CGNAT shared address space',
        'Public global unicast',
        'IPv4 multicast group range',
      ];
      const wrongLabels = pickDistinct(
        allLabels.filter((l) => l !== chosen.label),
        3
      );

      const { options, correctOptionIds } = buildOptions(chosen.label, wrongLabels);

      return {
        id: nextDynamicId('ccna-ipv4-subnetting-vlsm', 'ipv4-address-class'),
        certId: 'ccna-200-301',
        topicId: 'ccna-ipv4-subnetting-vlsm',
        sectionId,
        conceptTag: 'IPv4 Address Scope Classification',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: `How is the IPv4 address ${addr} officially classified under IANA and RFC allocations?`,
        options,
        correctOptionIds,
        explanation: `${addr} falls within ${chosen.ref}, classifying it as ${chosen.label}. Boundary traps like 172.32.x.x or 100.63.x.x sit just outside private/CGNAT ranges and are publicly routable.`,
        commandOrRfcRef: chosen.ref,
      };
    },
  },
];

// ===========================================================================
// 4. ccna-ipv6-addressing (3 templates)
// ===========================================================================
const ipv6AddressingTemplates: DynamicTemplate[] = [
  {
    variantKey: 'ipv6-rfc5952-compression',
    sectionSlots: ['s1', 's2'],
    generate: (sectionId) => {
      const a = pick(['2001', '2600', 'fd12', '2003']);
      const b = pick(['0db8', '00a4', '0bc0', '0010']);
      const g = pick(['0001', '00c0', '0a02', '0042']);
      const h = pick(['000f', '0025', '0100', '0001']);
      const pattern = pick(['two-equal-runs', 'longer-second-run', 'single-zero-plus-run'] as const);

      let hextets: string[];
      let wrong1: string;
      let wrong2: string;
      let wrong3: string;

      if (pattern === 'two-equal-runs') {
        hextets = [a, b, '0000', '0000', g, '0000', '0000', h];
        const norm = hextets.map((x) => x.replace(/^0+/, '') || '0');
        wrong1 = `${norm[0]}:${norm[1]}::${norm[4]}::${norm[7]}`;
        wrong2 = `${norm[0]}:${norm[1]}:0:0:${norm[4]}::${norm[7]}`;
        wrong3 = `${a}:${b}::${g}:0:0:${h}`;
      } else if (pattern === 'longer-second-run') {
        hextets = [a, '0000', '0000', g, '0000', '0000', '0000', h];
        const norm = hextets.map((x) => x.replace(/^0+/, '') || '0');
        wrong1 = `${norm[0]}::${norm[3]}:0:0:0:${norm[7]}`;
        wrong2 = `${norm[0]}::${norm[3]}::${norm[7]}`;
        wrong3 = `${a}:0:0:${g}::${h}`;
      } else {
        hextets = [a, b, '0000', g, '0000', '0000', '0000', h];
        const norm = hextets.map((x) => x.replace(/^0+/, '') || '0');
        wrong1 = `${norm[0]}:${norm[1]}::${norm[3]}:0:0:0:${norm[7]}`;
        wrong2 = `${norm[0]}:${norm[1]}::${norm[3]}::${norm[7]}`;
        wrong3 = `${norm[0]}:${norm[1]}:0:${g}::${h}`;
      }

      const full = hextets.join(':').toUpperCase();
      const correct = compressIpv6Rfc5952(hextets);
      const { options, correctOptionIds } = buildOptions(correct, [wrong1, wrong2, wrong3]);

      return {
        id: nextDynamicId('ccna-ipv6-addressing', 'ipv6-rfc5952-compression'),
        certId: 'ccna-200-301',
        topicId: 'ccna-ipv6-addressing',
        sectionId,
        conceptTag: 'RFC 5952 IPv6 Compression',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Hard',
        prompt: `Which representation compresses the IPv6 address ${full} strictly according to RFC 5952 rules?`,
        options,
        correctOptionIds,
        explanation: `RFC 5952 mandates lowercase hex, stripping leading zeros from every hextet, compressing only the single longest run of two or more all-zero hextets, and picking the leftmost run on a tie—producing ${correct}.`,
        commandOrRfcRef: 'RFC 5952 (IPv6 Text Representation)',
      };
    },
  },
  {
    variantKey: 'ipv6-eui64-calculation',
    sectionSlots: ['s3'],
    generate: (sectionId) => {
      const b0 = pick([0x00, 0x02, 0x04, 0x0c, 0x10, 0x52, 0x64, 0xa0, 0xc8]);
      const b1 = randInt(0x10, 0xef);
      const b2 = randInt(0x10, 0xef);
      const b3 = randInt(0x10, 0xef);
      const b4 = randInt(0x10, 0xef);
      const b5 = randInt(0x10, 0xef);
      const macBytes = [b0, b1, b2, b3, b4, b5];
      const macStr = macBytesToColonHex(macBytes);

      const prefix = pick(['fe80', '2001:db8:10']);
      const prefixLabel = prefix === 'fe80' ? 'link-local address' : 'global unicast address';
      const correctIid = compressIpv6Rfc5952(bytesToEui64Hextets(macBytes, 0x02, [0xff, 0xfe]));
      const unflippedIid = compressIpv6Rfc5952(bytesToEui64Hextets(macBytes, 0x00, [0xff, 0xfe]));
      const swappedInsertIid = compressIpv6Rfc5952(bytesToEui64Hextets(macBytes, 0x02, [0xfe, 0xff]));
      const wrongBitIid = compressIpv6Rfc5952(bytesToEui64Hextets(macBytes, 0x04, [0xff, 0xfe]));

      const correctText = `${prefix}::${correctIid}`;
      const distractors = [
        `${prefix}::${unflippedIid}`,
        `${prefix}::${swappedInsertIid}`,
        `${prefix}::${wrongBitIid}`,
      ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-ipv6-addressing', 'ipv6-eui64-calculation'),
        certId: 'ccna-200-301',
        topicId: 'ccna-ipv6-addressing',
        sectionId,
        conceptTag: 'Modified EUI-64 Interface ID',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Hard',
        prompt: `An interface with MAC address ${macStr} derives its IPv6 ${prefixLabel} using Modified EUI-64 under prefix ${prefix}::/64. Which address is generated?`,
        options,
        correctOptionIds,
        explanation: `Modified EUI-64 inserts ff:fe in the middle of the MAC and flips the 7th bit (U/L bit, XOR 0x02) of the first byte: 0x${expandHexByte(b0)} becomes 0x${expandHexByte(b0 ^ 0x02)}. Applying RFC 5952 zero suppression gives ${correctText}.`,
        commandOrRfcRef: 'RFC 4291 (Modified EUI-64)',
      };
    },
  },
  {
    variantKey: 'ipv6-prefix-classification',
    sectionSlots: ['s2', 's4'],
    generate: (sectionId) => {
      const types = [
        { addr: () => `fe80::${randInt(10, 99)}ff:fe${randInt(10, 99)}:${randInt(100, 999)}`, label: 'Link-local unicast (fe80::/10)', ref: 'RFC 4291' },
        { addr: () => `fd${randInt(10, 99)}:${randInt(1000, 9999)}::${randInt(1, 99)}`, label: 'Unique local unicast (fc00::/7)', ref: 'RFC 4193' },
        { addr: () => `2001:db8:${randInt(10, 99)}::${randInt(1, 99)}`, label: 'Documentation prefix (2001:db8::/32)', ref: 'RFC 3849' },
        { addr: () => `2606:4700:${randInt(10, 99)}::${randInt(1, 99)}`, label: 'Global unicast (2000::/3)', ref: 'RFC 4291' },
        { addr: () => pick(['ff02::1', 'ff02::2', 'ff02::5', 'ff02::a']), label: 'Multicast address (ff00::/8)', ref: 'RFC 4291' },
      ];
      const chosen = pick(types);
      const addr = chosen.addr();
      const distractors = pickDistinct(
        types.filter((t) => t.label !== chosen.label).map((t) => t.label),
        3
      );
      const { options, correctOptionIds } = buildOptions(chosen.label, distractors);

      return {
        id: nextDynamicId('ccna-ipv6-addressing', 'ipv6-prefix-classification'),
        certId: 'ccna-200-301',
        topicId: 'ccna-ipv6-addressing',
        sectionId,
        conceptTag: 'IPv6 Address Type Classification',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: `An engineer observes ${addr} in a packet capture. Which IPv6 address type does this prefix represent?`,
        options,
        correctOptionIds,
        explanation: `${addr} matches ${chosen.label} as defined in ${chosen.ref}.`,
        commandOrRfcRef: chosen.ref,
      };
    },
  },
];

// ===========================================================================
// 5. ccna-wireless-fundamentals (3 templates)
// ===========================================================================
const wirelessFundamentalsTemplates: DynamicTemplate[] = [
  {
    variantKey: 'wifi-24ghz-channel-conflict',
    sectionSlots: ['s2'],
    generate: (sectionId) => {
      const scenarios = [
        { c1: 1, c2: 6, state: 'clean' },
        { c1: 6, c2: 11, state: 'clean' },
        { c1: 1, c2: 11, state: 'clean' },
        { c1: 1, c2: 3, state: 'aci' },
        { c1: 2, c2: 6, state: 'aci' },
        { c1: 6, c2: 8, state: 'aci' },
        { c1: 7, c2: 11, state: 'aci' },
        { c1: 3, c2: 7, state: 'aci' },
        { c1: 6, c2: 6, state: 'cci' },
        { c1: 1, c2: 1, state: 'cci' },
        { c1: 11, c2: 11, state: 'cci' },
      ];
      const sc = pick(scenarios);

      let correctText = '';
      let distractors: string[] = [];
      let explanation = '';

      if (sc.state === 'clean') {
        correctText = 'Non-overlapping; zero spectral interference';
        distractors = [
          'Adjacent-channel interference causing CRC corruption',
          'Co-channel interference requiring CSMA/CA backoff',
          'Automatic DFS radar retreat onto channel 36',
        ];
        explanation = `2.4 GHz 802.11 channels are 22 MHz wide on 5 MHz centers, so separation >= 5 (|${sc.c2} - ${sc.c1}| = ${Math.abs(sc.c2 - sc.c1)}) yields non-overlapping channels (1, 6, and 11).`;
      } else if (sc.state === 'aci') {
        correctText = 'Adjacent-channel overlap causing noise';
        distractors = [
          'Non-overlapping reuse with clean RF separation',
          'Co-channel contention using polite CSMA/CA sharing',
          'Mandatory 40 MHz channel bonding across both APs',
        ];
        explanation = `Channels ${sc.c1} and ${sc.c2} differ by only ${Math.abs(sc.c2 - sc.c1)} (< 5). Their 22 MHz spectral masks partially overlap, producing uncoordinated Adjacent-Channel Interference (ACI) that corrupts frames.`;
      } else {
        correctText = 'Co-channel contention via CSMA/CA';
        distractors = [
          'Non-overlapping reuse with full dual throughput',
          'Adjacent-channel noise blocking beacon decode',
          'DFS radar event forcing 5 GHz channel failover',
        ];
        explanation = `Two nearby APs on the same channel (${sc.c1}) experience Co-Channel Interference (CCI). Stations decode each other's preambles and defer politely using CSMA/CA, lowering aggregate airtime.`;
      }

      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-wireless-fundamentals', 'wifi-24ghz-channel-conflict'),
        certId: 'ccna-200-301',
        topicId: 'ccna-wireless-fundamentals',
        sectionId,
        conceptTag: '2.4 GHz Channel Overlap Analysis',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'scenario',
        difficulty: 'Standard',
        prompt: `Two neighboring 2.4 GHz access points with overlapping cell coverage are statically assigned channels ${sc.c1} and ${sc.c2}. What RF interaction results between these two cells?`,
        options,
        correctOptionIds,
        explanation,
        commandOrRfcRef: 'IEEE 802.11 2.4 GHz Channel Plan (1, 6, 11)',
      };
    },
  },
  {
    variantKey: 'rf-dbm-mw-gain',
    sectionSlots: ['s1'],
    generate: (sectionId) => {
      const combos = [
        { startMw: 10, deltaDb: 3, endMw: 20, label: '+3 dB gain' },
        { startMw: 25, deltaDb: 3, endMw: 50, label: '+3 dB gain' },
        { startMw: 50, deltaDb: 3, endMw: 100, label: '+3 dB gain' },
        { startMw: 100, deltaDb: -3, endMw: 50, label: '-3 dB cable loss' },
        { startMw: 40, deltaDb: -3, endMw: 20, label: '-3 dB attenuator' },
        { startMw: 10, deltaDb: 10, endMw: 100, label: '+10 dB antenna gain' },
        { startMw: 20, deltaDb: 10, endMw: 200, label: '+10 dB amplifier' },
        { startMw: 100, deltaDb: -10, endMw: 10, label: '-10 dB path loss' },
        { startMw: 20, deltaDb: 13, endMw: 400, label: '+13 dB net gain' },
        { startMw: 100, deltaDb: 6, endMw: 400, label: '+6 dB antenna gain' },
      ];
      const c = pick(combos);
      const wrongCandidates = [
        Math.max(1, Math.round(c.startMw + c.deltaDb)),
        Math.max(1, Math.round(c.deltaDb > 0 ? c.endMw / 2 : c.endMw * 2)),
        Math.max(1, Math.round(c.startMw * 3)),
        Math.max(1, Math.round(c.endMw * 10)),
        Math.max(1, Math.round(c.endMw + 20)),
      ].filter((v, idx, arr) => v !== c.endMw && arr.indexOf(v) === idx);

      const correctText = `${c.endMw} mW`;
      const distractors = wrongCandidates.slice(0, 3).map((v) => `${v} mW`);
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-wireless-fundamentals', 'rf-dbm-mw-gain'),
        certId: 'ccna-200-301',
        topicId: 'ccna-wireless-fundamentals',
        sectionId,
        conceptTag: 'RF Rule of 10s and 3s',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Hard',
        prompt: `An AP radio transmits at ${c.startMw} mW. Applying the RF Rule of 10s and 3s, what is the resulting power level after a ${c.label}?`,
        options,
        correctOptionIds,
        explanation: `Under the Rule of 10s and 3s, ±3 dB doubles/halves power (×2 / ÷2) and ±10 dB multiplies/divides by 10 (×10 / ÷10). Starting from ${c.startMw} mW, a ${c.deltaDb > 0 ? '+' : ''}${c.deltaDb} dB change yields ${c.endMw} mW.`,
        commandOrRfcRef: 'RF Math — Rule of 10s and 3s',
      };
    },
  },
  {
    variantKey: 'wireless-rssi-snr-bss',
    sectionSlots: ['s1', 's3'],
    generate: (sectionId) => {
      const mode = pick(['snr', 'ess-bss'] as const);
      if (mode === 'snr') {
        const rssi = pick([-62, -65, -67, -70, -72]);
        const noise = pick([-88, -90, -92, -95]);
        const snr = rssi - noise;
        const meetsVoice = rssi >= -67 && snr >= 25;
        const statusOk = 'meets voice target';
        const statusBad = 'below voice target';
        const correctText = `SNR ${snr} dB; ${meetsVoice ? statusOk : statusBad}`;
        const distractors = [
          `SNR ${snr} dB; ${meetsVoice ? statusBad : statusOk}`,
          `SNR ${snr + 5} dB; ${meetsVoice ? statusBad : statusOk}`,
          `SNR ${snr - 5} dB; ${meetsVoice ? statusOk : statusBad}`,
        ];
        const { options, correctOptionIds } = buildOptions(correctText, distractors);

        return {
          id: nextDynamicId('ccna-wireless-fundamentals', 'wireless-rssi-snr-bss'),
          certId: 'ccna-200-301',
          topicId: 'ccna-wireless-fundamentals',
          sectionId,
          conceptTag: 'SNR and Voice Design Floor',
          isDynamic: true,
          scope: 'protocol-mechanics',
          format: 'scenario',
          difficulty: 'Hard',
          prompt: `A wireless client measures an RSSI of ${rssi} dBm while the ambient RF noise floor is ${noise} dBm. Given enterprise voice targets of -67 dBm RSSI and 25 dB SNR, what is the SNR and status?`,
          options,
          correctOptionIds,
          explanation: `SNR = RSSI - Noise Floor = (${rssi}) - (${noise}) = ${snr} dB. Enterprise voice requires at least -67 dBm RSSI and 25 dB SNR, so this link ${meetsVoice ? 'meets' : 'falls short of'} voice requirements.`,
          commandOrRfcRef: 'Cisco Enterprise Wireless RF Design Floors',
        };
      }

      const correctText = 'Extended Service Set (ESS)';
      const distractors = [
        'Basic Service Set (BSS) single-radio cell',
        'Independent Basic Service Set (IBSS) mesh',
        'Basic Service Set Identifier (BSSID) MAC',
      ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-wireless-fundamentals', 'wireless-rssi-snr-bss'),
        certId: 'ccna-200-301',
        topicId: 'ccna-wireless-fundamentals',
        sectionId,
        conceptTag: '802.11 BSS vs ESS Topology',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: `Three APs connected to the same wired Distribution System advertise the identical SSID "Corp-WiFi" so clients roam seamlessly across a floor. What 802.11 construct describes this group of AP cells?`,
        options,
        correctOptionIds,
        explanation: `Multiple Basic Service Sets (BSSs) sharing a common SSID and linked through a wired Distribution System form an Extended Service Set (ESS), enabling seamless Layer 2 roaming.`,
        commandOrRfcRef: 'IEEE 802.11 Architecture (BSS/ESS)',
      };
    },
  },
];

// ===========================================================================
// 6. ccna-vlans-trunking (3 templates)
// ===========================================================================
const vlansTrunkingTemplates: DynamicTemplate[] = [
  {
    variantKey: 'dtp-negotiation-matrix',
    sectionSlots: ['s3'],
    generate: (sectionId) => {
      type DtpMode = 'access' | 'dynamic auto' | 'dynamic desirable' | 'trunk' | 'trunk + nonegotiate';
      const modes: DtpMode[] = ['access', 'dynamic auto', 'dynamic desirable', 'trunk', 'trunk + nonegotiate'];
      const m1 = pick(modes);
      const m2 = pick(modes);

      const resolveDtp = (a: DtpMode, b: DtpMode): { outcome: string; exp: string } => {
        const pair = [a, b].sort().join('|');
        const map: Record<string, { outcome: string; exp: string }> = {
          'access|access': {
            outcome: 'Operational Access (untagged)',
            exp: 'Both sides are statically forced to access mode, so only a single access VLAN passes untagged.',
          },
          'access|dynamic auto': {
            outcome: 'Operational Access (untagged)',
            exp: 'An access port does not form a trunk, and dynamic auto passively stays in access mode.',
          },
          'access|dynamic desirable': {
            outcome: 'Operational Access (untagged)',
            exp: 'Although dynamic desirable solicits a trunk, the static access peer declines, keeping the link in access mode.',
          },
          'access|trunk': {
            outcome: 'Mode mismatch (broken link)',
            exp: 'One end expects 802.1Q-tagged trunk frames while the other runs untagged access mode, causing traffic failure.',
          },
          'access|trunk + nonegotiate': {
            outcome: 'Mode mismatch (broken link)',
            exp: 'Static trunk with nonegotiate paired with static access creates a permanent tagged/untagged mismatch.',
          },
          'dynamic auto|dynamic auto': {
            outcome: 'Operational Access (untagged)',
            exp: 'Neither dynamic auto side initiates DTP negotiation to form a trunk, so both settle in access mode.',
          },
          'dynamic auto|dynamic desirable': {
            outcome: 'Operational 802.1Q Trunk',
            exp: 'Dynamic desirable actively sends DTP frames and dynamic auto responds, negotiating an 802.1Q trunk.',
          },
          'dynamic auto|trunk': {
            outcome: 'Operational 802.1Q Trunk',
            exp: 'A static trunk without nonegotiate continues transmitting DTP frames, bringing the dynamic auto peer up as a trunk.',
          },
          'dynamic auto|trunk + nonegotiate': {
            outcome: 'Mismatch (auto stays Access)',
            exp: 'Because nonegotiate suppresses DTP frames, dynamic auto times out to access mode while the peer stays trunk.',
          },
          'dynamic desirable|dynamic desirable': {
            outcome: 'Operational 802.1Q Trunk',
            exp: 'Both peers actively solicit a trunk via DTP, forming an 802.1Q trunk.',
          },
          'dynamic desirable|trunk': {
            outcome: 'Operational 802.1Q Trunk',
            exp: 'Static trunk sends DTP frames (without nonegotiate) and agrees with dynamic desirable to trunk.',
          },
          'dynamic desirable|trunk + nonegotiate': {
            outcome: 'Mismatch (desirable stays Access)',
            exp: 'With nonegotiate disabling DTP responses, dynamic desirable falls back to access while the peer remains trunk.',
          },
          'trunk|trunk': {
            outcome: 'Operational 802.1Q Trunk',
            exp: 'Both switches are statically configured as trunks and exchange 802.1Q-tagged frames.',
          },
          'trunk|trunk + nonegotiate': {
            outcome: 'Operational 802.1Q Trunk',
            exp: 'Static trunking does not rely on DTP negotiation; both ends forward 802.1Q-tagged frames normally.',
          },
          'trunk + nonegotiate|trunk + nonegotiate': {
            outcome: 'Operational 802.1Q Trunk',
            exp: 'Cisco best practice: both peers are statically trunked with DTP disabled, cleanly forming an 802.1Q trunk.',
          },
        };
        return map[pair];
      };

      const res = resolveDtp(m1, m2);
      const pool = [
        'Operational 802.1Q Trunk',
        'Operational Access (untagged)',
        'Mismatch (auto stays Access)',
        'Mismatch (desirable stays Access)',
        'Mode mismatch (broken link)',
        'Err-disabled by DTP guard',
      ];
      const distractors = pickDistinct(
        pool.filter((p) => p !== res.outcome),
        3
      );
      const { options, correctOptionIds } = buildOptions(res.outcome, distractors);

      return {
        id: nextDynamicId('ccna-vlans-trunking', 'dtp-negotiation-matrix'),
        certId: 'ccna-200-301',
        topicId: 'ccna-vlans-trunking',
        sectionId,
        conceptTag: 'DTP Trunk Negotiation Matrix',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'cli-analysis',
        difficulty: 'Hard',
        prompt: `Two Catalyst switches connect directly via Gi0/1. Switch A is configured for \`${m1}\` and Switch B for \`${m2}\`. What operational link state results?`,
        cliSnippet: `SW-A(config-if)# switchport mode ${m1 === 'trunk + nonegotiate' ? 'trunk\nSW-A(config-if)# switchport nonegotiate' : m1}\n!\nSW-B(config-if)# switchport mode ${m2 === 'trunk + nonegotiate' ? 'trunk\nSW-B(config-if)# switchport nonegotiate' : m2}`,
        options,
        correctOptionIds,
        explanation: res.exp,
        commandOrRfcRef: 'switchport mode / switchport nonegotiate',
      };
    },
  },
  {
    variantKey: 'native-vlan-mismatch',
    sectionSlots: ['s5'],
    generate: (sectionId) => {
      const vlanA = pick([1, 10, 99]);
      const vlanB = pick([20, 99, 199].filter((v) => v !== vlanA));
      const correctText = `Land untagged in SW-B VLAN ${vlanB}`;
      const distractors = [
        `Be tagged automatically into SW-B VLAN ${vlanA}`,
        `Shut down the trunk link via DTP error state`,
        `Trigger automatic VLAN ${vlanA} pruning on SW-B`,
      ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-vlans-trunking', 'native-vlan-mismatch'),
        certId: 'ccna-200-301',
        topicId: 'ccna-vlans-trunking',
        sectionId,
        conceptTag: '802.1Q Native VLAN Mismatch',
        isDynamic: true,
        scope: 'cross-topic-interactions',
        format: 'scenario',
        difficulty: 'Standard',
        prompt: `An 802.1Q trunk links SW-A (native VLAN ${vlanA}) to SW-B (native VLAN ${vlanB}). When a host in SW-A VLAN ${vlanA} sends a frame across the trunk, how does SW-B classify it upon arrival?`,
        options,
        correctOptionIds,
        explanation: `SW-A transmits VLAN ${vlanA} frames untagged. Receiving an untagged frame, SW-B assigns it to its own configured native VLAN (${vlanB}), creating a cross-VLAN leak while CDP and PVST+ log mismatch alerts.`,
        commandOrRfcRef: 'switchport trunk native vlan <id>',
      };
    },
  },
  {
    variantKey: 'voice-data-vlan-tagging',
    sectionSlots: ['s1', 's2'],
    generate: (sectionId) => {
      const dataVlan = pick([10, 20, 30, 50]);
      const voiceVlan = pick([100, 110, 120, 150]);
      const correctText = `Data untagged (${dataVlan}); Voice tagged (${voiceVlan})`;
      const distractors = [
        `Data tagged (${dataVlan}); Voice untagged (${voiceVlan})`,
        `Both frames transmitted untagged on VLAN ${dataVlan}`,
        `Both frames 802.1Q-tagged inside VLAN ${voiceVlan}`,
      ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-vlans-trunking', 'voice-data-vlan-tagging'),
        certId: 'ccna-200-301',
        topicId: 'ccna-vlans-trunking',
        sectionId,
        conceptTag: 'Voice and Data VLAN Tagging',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'cli-analysis',
        difficulty: 'Standard',
        prompt: `A PC connects behind a Cisco IP phone wired to a switch port configured below. How are Ethernet frames tagged on the link between the IP phone and the switch?`,
        cliSnippet: `interface GigabitEthernet1/0/12\n switchport mode access\n switchport access vlan ${dataVlan}\n switchport voice vlan ${voiceVlan}`,
        options,
        correctOptionIds,
        explanation: `The IP phone learns voice VLAN ${voiceVlan} via CDP/LLDP-MED and sends voice frames with an 802.1Q tag (VLAN ${voiceVlan}, CoS 5), while PC data traffic passes untagged into access VLAN ${dataVlan}.`,
        commandOrRfcRef: 'switchport voice vlan <id>',
      };
    },
  },
];

// ===========================================================================
// 7. ccna-cdp-lldp-etherchannel (2 templates)
// ===========================================================================
const cdpLldpEtherchannelTemplates: DynamicTemplate[] = [
  {
    variantKey: 'etherchannel-bundling-matrix',
    sectionSlots: ['s3', 's5'],
    generate: (sectionId) => {
      const combos: Array<{ a: string; b: string; forms: boolean; exp: string }> = [
        { a: 'active', b: 'active', forms: true, exp: 'Both sides run LACP active and actively negotiate an 802.3ad/802.1AX bundle.' },
        { a: 'active', b: 'passive', forms: true, exp: 'LACP active initiates LACPDU negotiation, and LACP passive responds to form the bundle.' },
        { a: 'passive', b: 'passive', forms: false, exp: 'Neither LACP passive peer initiates LACPDUs, so the EtherChannel fails to form.' },
        { a: 'desirable', b: 'desirable', forms: true, exp: 'Both sides run PAgP desirable and actively negotiate a Cisco EtherChannel.' },
        { a: 'desirable', b: 'auto', forms: true, exp: 'PAgP desirable initiates negotiation and PAgP auto responds, bundling the links.' },
        { a: 'auto', b: 'auto', forms: false, exp: 'Neither PAgP auto peer initiates negotiation, so the links remain independent.' },
        { a: 'on', b: 'on', forms: true, exp: 'Static mode on unconditionally forces both peers into a bundle without any control protocol.' },
        { a: 'on', b: 'active', forms: false, exp: 'Static on sends no LACPDUs while active expects LACP; bundling fails and risks err-disable or loops.' },
        { a: 'active', b: 'desirable', forms: false, exp: 'LACP (active) and PAgP (desirable) are incompatible protocols and cannot bundle together.' },
        { a: 'on', b: 'desirable', forms: false, exp: 'Static on ignores PAgP frames, leaving the dynamic desirable peer unable to form the channel.' },
      ];
      const sc = pick(combos);
      const correctText = sc.forms
        ? 'Forms an active EtherChannel bundle'
        : 'Does not form an EtherChannel';
      const distractors = sc.forms
        ? [
            'Remains standalone ports (mismatch)',
            'Moves immediately to err-disabled',
            'Enters passive standby link state',
          ]
        : [
            'Forms an active EtherChannel bundle',
            'Falls back to static mode on bundle',
            'Load-shares across one active link',
          ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-cdp-lldp-etherchannel', 'etherchannel-bundling-matrix'),
        certId: 'ccna-200-301',
        topicId: 'ccna-cdp-lldp-etherchannel',
        sectionId,
        conceptTag: 'EtherChannel Mode Negotiation',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'cli-analysis',
        difficulty: 'Standard',
        prompt: `Matching speed, duplex, and VLAN trunks exist on Gi1/0/1-2 between SW-A and SW-B. Given the \`channel-group\` modes below, what happens to Port-channel 1?`,
        cliSnippet: `SW-A(config-if-range)# channel-group 1 mode ${sc.a}\n!\nSW-B(config-if-range)# channel-group 1 mode ${sc.b}`,
        options,
        correctOptionIds,
        explanation: sc.exp,
        commandOrRfcRef: 'channel-group <num> mode <mode>',
      };
    },
  },
  {
    variantKey: 'cdp-lldp-multicast-timers',
    sectionSlots: ['s1', 's2'],
    generate: (sectionId) => {
      const facts = [
        {
          tag: 'CDP Multicast and Timers',
          prompt: 'Which destination multicast MAC address, default hello timer, and holdtime apply to Cisco Discovery Protocol (CDP)?',
          correct: '01:00:0c:cc:cc:cc; 60 s / 180 s',
          distractors: [
            '01:80:c2:00:00:0e; 30 s / 120 s',
            '01:00:0c:cc:cc:cd; 30 s / 120 s',
            '01:80:c2:00:00:00; 60 s / 180 s',
          ],
          exp: 'CDP sends Layer 2 frames to 01:00:0c:cc:cc:cc every 60 seconds with a 180-second holdtime. LLDP uses 01:80:c2:00:00:0e with 30 s / 120 s defaults.',
          ref: 'CDP Timers / show cdp',
        },
        {
          tag: 'LLDP Multicast and Timers',
          prompt: 'Which destination multicast MAC address, default transmit interval, and holdtime apply to IEEE 802.1AB LLDP?',
          correct: '01:80:c2:00:00:0e; 30 s / 120 s',
          distractors: [
            '01:00:0c:cc:cc:cc; 60 s / 180 s',
            '01:80:c2:00:00:0e; 60 s / 180 s',
            '01:00:0c:cc:cc:cd; 15 s / 45 s',
          ],
          exp: 'IEEE 802.1AB LLDP transmits neighbor discovery TLVs to multicast MAC 01:80:c2:00:00:0e every 30 seconds with a 120-second TTL/holdtime.',
          ref: 'IEEE 802.1AB (LLDP)',
        },
        {
          tag: 'LLDP CLI Activation',
          prompt: 'A switch connects to a multi-vendor VoIP phone that ignores CDP. Which global command enables LLDP on Cisco IOS-XE?',
          correct: 'lldp run',
          distractors: [
            'lldp enable all',
            'cdp lldp-mode on',
            'lldp neighbor run',
          ],
          exp: 'LLDP is disabled by default on Cisco IOS-XE. Enable it globally with `lldp run` and control direction per interface with `lldp transmit` and `lldp receive`.',
          ref: 'lldp run / show lldp neighbors',
        },
      ];
      const f = pick(facts);
      const { options, correctOptionIds } = buildOptions(f.correct, f.distractors);

      return {
        id: nextDynamicId('ccna-cdp-lldp-etherchannel', 'cdp-lldp-multicast-timers'),
        certId: 'ccna-200-301',
        topicId: 'ccna-cdp-lldp-etherchannel',
        sectionId,
        conceptTag: f.tag,
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: f.prompt,
        options,
        correctOptionIds,
        explanation: f.exp,
        commandOrRfcRef: f.ref,
      };
    },
  },
];

// ===========================================================================
// 8. ccna-rstp-spanning-tree (2 templates)
// ===========================================================================
const rstpTemplates: DynamicTemplate[] = [
  {
    variantKey: 'rstp-root-bridge-election',
    sectionSlots: ['s1', 's2'],
    generate: (sectionId) => {
      const vlan = pick([1, 10, 20, 30, 50]);
      const tieMode = Math.random() > 0.45;
      const macs = randomUniqueMacs(3).sort();
      const shuffledMacs = shuffleArray(macs);
      const baseChoices = [8192, 12288, 16384, 24576, 28672, 32768];
      const pSet = tieMode
        ? [pick([24576, 32768]), 0, 0]
        : pickDistinct(baseChoices, 3);
      if (tieMode) {
        pSet[1] = pSet[0];
        pSet[2] = pSet[0];
      }

      const switches = [
        { name: 'SW1', basePrio: pSet[0], mac: shuffledMacs[0] },
        { name: 'SW2', basePrio: pSet[1], mac: shuffledMacs[1] },
        { name: 'SW3', basePrio: pSet[2], mac: shuffledMacs[2] },
      ].map((s) => ({ ...s, bidPrio: s.basePrio + vlan }));

      const winner = [...switches].sort((a, b) => {
        if (a.bidPrio !== b.bidPrio) return a.bidPrio - b.bidPrio;
        return a.mac.localeCompare(b.mac);
      })[0];

      const losers = switches.filter((s) => s.name !== winner.name);
      const correctText = `${winner.name} (BID priority ${winner.bidPrio})`;
      const distractors = [
        `${losers[0].name} (BID priority ${losers[0].bidPrio})`,
        `${losers[1].name} (BID priority ${losers[1].bidPrio})`,
        `Election halts until priorities differ`,
      ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      const cliLines = switches
        .map((s) => `${s.name}: cfg-priority=${s.basePrio}, sys-id-ext=${vlan}, MAC=${s.mac}`)
        .join('\n');

      return {
        id: nextDynamicId('ccna-rstp-spanning-tree', 'rstp-root-bridge-election'),
        certId: 'ccna-200-301',
        topicId: 'ccna-rstp-spanning-tree',
        sectionId,
        conceptTag: 'RSTP Root Bridge Election',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'cli-analysis',
        difficulty: 'Hard',
        prompt: `Three switches participate in Rapid PVST+ for VLAN ${vlan} with equal link speeds. Which switch wins the Root Bridge election, and what is its Bridge ID priority value?`,
        cliSnippet: cliLines,
        options,
        correctOptionIds,
        explanation: `Bridge ID priority equals configured priority plus Extended System ID (VLAN ${vlan}). Comparing lowest BID priority first and then lowest MAC address selects ${winner.name} (${winner.bidPrio}, MAC ${winner.mac}).`,
        commandOrRfcRef: 'IEEE 802.1w / Extended System ID',
      };
    },
  },
  {
    variantKey: 'rstp-port-role-protection',
    sectionSlots: ['s3', 's4'],
    generate: (sectionId) => {
      const cases = [
        {
          tag: 'RSTP BPDU Guard Action',
          prompt: 'An access port configured with PortFast and BPDU Guard suddenly receives a BPDU from a rogue switch plugged into a wall jack. How does the switch respond?',
          correct: 'Moves the port to err-disabled',
          distractors: [
            'Places the port in root-inconsistent blocking',
            'Transitions the port into Alternate Discarding',
            'Silently discards BPDUs and keeps forwarding',
          ],
          exp: 'BPDU Guard protects PortFast edge ports by immediately putting the interface into `err-disabled` upon receiving any BPDU.',
          ref: 'spanning-tree bpduguard enable',
        },
        {
          tag: 'RSTP Root Guard Action',
          prompt: 'A distribution downlink facing a downstream switch has Root Guard enabled. A superior BPDU arrives on that port. What state does the port enter?',
          correct: 'root-inconsistent (blocking)',
          distractors: [
            'err-disabled needing manual reset',
            'loop-inconsistent forwarding state',
            'Backup port Discarding until aging',
          ],
          exp: 'Root Guard prevents unexpected switches from becoming Root Bridge by moving the port into `root-inconsistent` (blocking). It recovers automatically once superior BPDUs cease.',
          ref: 'spanning-tree guard root',
        },
        {
          tag: 'RSTP Backup Port Role',
          prompt: 'A technician accidentally loops a patch cable between two ports (Gi0/3 and Gi0/4) on the same non-root switch. What RSTP port role is assigned to the higher-numbered port?',
          correct: 'Backup port (Discarding)',
          distractors: [
            'Alternate port (Discarding)',
            'Root port toward the core link',
            'Edge port in Forwarding mode',
          ],
          exp: 'When a port receives a superior BPDU from the same switch on a shared segment or self-loop, RSTP assigns it the Backup role (Discarding). Alternate protects paths to another switch.',
          ref: 'IEEE 802.1w Port Roles',
        },
      ];
      const sc = pick(cases);
      const { options, correctOptionIds } = buildOptions(sc.correct, sc.distractors);

      return {
        id: nextDynamicId('ccna-rstp-spanning-tree', 'rstp-port-role-protection'),
        certId: 'ccna-200-301',
        topicId: 'ccna-rstp-spanning-tree',
        sectionId,
        conceptTag: sc.tag,
        isDynamic: true,
        scope: 'cli-commands',
        format: 'scenario',
        difficulty: 'Standard',
        prompt: sc.prompt,
        options,
        correctOptionIds,
        explanation: sc.exp,
        commandOrRfcRef: sc.ref,
      };
    },
  },
];

// ===========================================================================
// 9. ccna-cisco-wireless-wlc (2 templates)
// ===========================================================================
const ciscoWirelessWlcTemplates: DynamicTemplate[] = [
  {
    variantKey: 'wlc-ap-mode-selection',
    sectionSlots: ['s1', 's3'],
    generate: (sectionId) => {
      const modes = [
        {
          mode: 'FlexConnect mode',
          need: 'keep branch clients authenticating and switching locally if the WAN link to the central WLC fails',
          exp: 'FlexConnect supports local switching and standalone survivability for remote branch offices when CAPWAP connectivity to the WLC drops.',
        },
        {
          mode: 'Monitor mode',
          need: 'dedicate AP radios solely to wIDS/wIPS intrusion scanning and rogue RF detection without serving clients',
          exp: 'Monitor mode disables client serving so the AP continuously scans RF channels for rogues, interference, and wireless attacks.',
        },
        {
          mode: 'Rogue Detector mode',
          need: 'disable wireless radios and sit on a wired trunk to correlate detected rogue MAC addresses via ARP tables',
          exp: 'Rogue Detector disables both radios and listens on a wired trunk port to identify whether suspect MACs are plugged into the corporate LAN.',
        },
        {
          mode: 'Sniffer mode',
          need: 'capture raw 802.11 wireless frames on a target channel and forward them to Wireshark for analysis',
          exp: 'Sniffer mode streams captured 802.11 frames from the air to a remote packet analyzer (such as Wireshark or Omnipeek) without serving clients.',
        },
        {
          mode: 'Local mode',
          need: 'serve campus wireless clients normally while tunneling all client data through CAPWAP back to the WLC',
          exp: 'Local mode is the default lightweight AP mode for campus deployments, centrally tunneling user data via CAPWAP UDP 5247.',
        },
      ];
      const target = pick(modes);
      const distractors = pickDistinct(
        modes.filter((m) => m.mode !== target.mode).map((m) => m.mode),
        3
      );
      const { options, correctOptionIds } = buildOptions(target.mode, distractors);

      return {
        id: nextDynamicId('ccna-cisco-wireless-wlc', 'wlc-ap-mode-selection'),
        certId: 'ccna-200-301',
        topicId: 'ccna-cisco-wireless-wlc',
        sectionId,
        conceptTag: 'Lightweight AP Deployment Modes',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'scenario',
        difficulty: 'Standard',
        prompt: `A wireless engineer must configure a lightweight Cisco AP to ${target.need}. Which AP mode should be assigned?`,
        options,
        correctOptionIds,
        explanation: target.exp,
        commandOrRfcRef: 'Cisco WLC Lightweight AP Modes',
      };
    },
  },
  {
    variantKey: 'capwap-ports-qos-profiles',
    sectionSlots: ['s2', 's4', 's5'],
    generate: (sectionId) => {
      const mode = pick(['capwap', 'qos'] as const);
      if (mode === 'capwap') {
        const sub = pick(['control', 'data'] as const);
        const correctText = sub === 'control' ? 'UDP port 5246' : 'UDP port 5247';
        const distractors =
          sub === 'control'
            ? ['UDP port 5247', 'TCP port 5246', 'UDP port 1812']
            : ['UDP port 5246', 'TCP port 5247', 'UDP port 1813'];
        const { options, correctOptionIds } = buildOptions(correctText, distractors);

        return {
          id: nextDynamicId('ccna-cisco-wireless-wlc', 'capwap-ports-qos-profiles'),
          certId: 'ccna-200-301',
          topicId: 'ccna-cisco-wireless-wlc',
          sectionId,
          conceptTag: 'CAPWAP Tunnel Port Numbers',
          isDynamic: true,
          scope: 'cross-topic-interactions',
          format: 'scenario',
          difficulty: 'Standard',
          prompt:
            sub === 'control'
              ? 'Branch APs fail to register with a central WLC across a firewall. Which CAPWAP control-plane protocol and port must be permitted?'
              : 'APs successfully join the WLC, but centrally switched wireless clients pass no user traffic across the firewall. Which CAPWAP data-plane protocol and port are likely blocked?',
          options,
          correctOptionIds,
          explanation:
            'CAPWAP separates control (UDP 5246, DTLS-encrypted by default) from user data (UDP 5247, plaintext by default unless DTLS data encryption is enabled).',
          commandOrRfcRef: 'RFC 5415 (CAPWAP)',
        };
      }

      const profiles = [
        { name: 'Platinum profile', traffic: 'real-time VoIP voice (DSCP EF)', mark: 'CoS 5 / DSCP 46' },
        { name: 'Gold profile', traffic: 'interactive video conferencing (AF41)', mark: 'CoS 4 / DSCP 34' },
        { name: 'Silver profile', traffic: 'standard best-effort enterprise data', mark: 'CoS 0 / DSCP 0' },
        { name: 'Bronze profile', traffic: 'low-priority guest and bulk downloads', mark: 'CoS 1 / DSCP 8' },
      ];
      const p = pick(profiles);
      const distractors = pickDistinct(
        profiles.filter((x) => x.name !== p.name).map((x) => x.name),
        3
      );
      const { options, correctOptionIds } = buildOptions(p.name, distractors);

      return {
        id: nextDynamicId('ccna-cisco-wireless-wlc', 'capwap-ports-qos-profiles'),
        certId: 'ccna-200-301',
        topicId: 'ccna-cisco-wireless-wlc',
        sectionId,
        conceptTag: 'WLC QoS Profile Ceiling',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: `Which Cisco WLC WLAN QoS profile acts as the marking ceiling for ${p.traffic}?`,
        options,
        correctOptionIds,
        explanation: `Cisco WLC QoS profiles cap markings at: Platinum (Voice, ${profiles[0].mark}), Gold (Video, ${profiles[1].mark}), Silver (Best Effort, ${profiles[2].mark}), and Bronze (Background, ${profiles[3].mark}).`,
        commandOrRfcRef: 'Cisco Catalyst 9800 WLC QoS Profiles',
      };
    },
  },
];

// ===========================================================================
// 10. ccna-routing-table-static (3 templates)
// ===========================================================================
const routingTableStaticTemplates: DynamicTemplate[] = [
  {
    variantKey: 'routing-lpm-vs-ad',
    sectionSlots: ['s2'],
    generate: (sectionId) => {
      const oct2 = randInt(10, 99);
      const oct3 = randInt(16, 48);
      const protocols = shuffleArray([
        { name: 'eBGP', ad: 20 },
        { name: 'EIGRP Internal', ad: 90 },
        { name: 'OSPF', ad: 110 },
        { name: 'RIP', ad: 120 },
        { name: 'iBGP', ad: 200 },
      ]);
      const chosen = protocols.slice(0, 3).sort((a, b) => a.ad - b.ad);
      const [pShort, pMid, pLong] = chosen;
      const use26 = Math.random() > 0.5;
      const longMask = use26 ? 26 : 25;
      const longStart = use26 ? 192 : 128;
      const targetOct4 = longStart + randInt(4, 48);
      const targetIp = `10.${oct2}.${oct3}.${targetOct4}`;

      const shortPfx = `10.${oct2}.0.0/16`;
      const midPfx = `10.${oct2}.${oct3}.0/24`;
      const longPfx = `10.${oct2}.${oct3}.${longStart}/${longMask}`;

      const correctText = `${pLong.name} next hop (${longPfx})`;
      const distractors = [
        `${pShort.name} next hop (${shortPfx})`,
        `${pMid.name} next hop (${midPfx})`,
        `ECMP across ${pShort.name} and ${pMid.name}`,
      ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-routing-table-static', 'routing-lpm-vs-ad'),
        certId: 'ccna-200-301',
        topicId: 'ccna-routing-table-static',
        sectionId,
        conceptTag: 'Longest Prefix Match vs AD',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Exam-Level',
        prompt: `A router installs ${shortPfx} via ${pShort.name} (AD ${pShort.ad}), ${midPfx} via ${pMid.name} (AD ${pMid.ad}), and ${longPfx} via ${pLong.name} (AD ${pLong.ad}). Which route forwards a packet destined to ${targetIp}?`,
        options,
        correctOptionIds,
        explanation: `AD only breaks ties for identical prefix lengths. All three prefixes enter the RIB, and during forwarding Longest Prefix Match selects /${longMask} (${longPfx}) via ${pLong.name} even though its AD (${pLong.ad}) is highest.`,
        commandOrRfcRef: 'Cisco RIB Lookup / Longest Prefix Match',
      };
    },
  },
  {
    variantKey: 'floating-static-failover',
    sectionSlots: ['s2', 's3'],
    generate: (sectionId) => {
      const oct3 = randInt(10, 90);
      const pfx = `172.16.${oct3}.0 255.255.255.0`;
      const proto = pick([
        { name: 'OSPF', ad: 110 },
        { name: 'EIGRP Internal', ad: 90 },
        { name: 'RIP', ad: 120 },
      ]);
      const staticIsBackup = Math.random() > 0.4;
      const staticAd = staticIsBackup ? proto.ad + pick([10, 20, 40]) : proto.ad - pick([10, 20, 30]);

      const correctText = staticIsBackup
        ? `${proto.name} route (AD ${proto.ad})`
        : `Static route (AD ${staticAd})`;
      const distractors = staticIsBackup
        ? [
            `Static route (AD ${staticAd})`,
            `Equal-cost load share (both)`,
            `Neither route enters the RIB`,
          ]
        : [
            `${proto.name} route (AD ${proto.ad})`,
            `Equal-cost load share (both)`,
            `Neither route enters the RIB`,
          ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-routing-table-static', 'floating-static-failover'),
        certId: 'ccna-200-301',
        topicId: 'ccna-routing-table-static',
        sectionId,
        conceptTag: 'Floating Static Route Failover',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'cli-analysis',
        difficulty: 'Standard',
        prompt: `Both ${proto.name} (default AD ${proto.ad}) and the reachable static route below advertise the exact same prefix 172.16.${oct3}.0/24. Which route enters the active routing table?`,
        cliSnippet: `ip route ${pfx} 192.0.2.2 ${staticAd}`,
        options,
        correctOptionIds,
        explanation: `For identical prefix lengths, lowest AD wins (${Math.min(proto.ad, staticAd)} < ${Math.max(proto.ad, staticAd)}). Therefore ${correctText} enters the RIB, while the higher-AD route stays dormant as backup.`,
        commandOrRfcRef: 'ip route <prefix> <mask> <nh> <ad>',
      };
    },
  },
  {
    variantKey: 'ipv4-ipv6-static-syntax',
    sectionSlots: ['s3', 's4', 's5'],
    generate: (sectionId) => {
      const sub = randInt(10, 60);
      const cases = [
        {
          tag: 'IPv6 Link-Local Next-Hop',
          prompt: `An engineer needs an IPv6 static route to 2001:db8:${sub}::/64 via peer link-local address fe80::2 out GigabitEthernet0/1. Which command is valid on IOS-XE?`,
          correct: `ipv6 route 2001:db8:${sub}::/64 Gi0/1 fe80::2`,
          distractors: [
            `ipv6 route 2001:db8:${sub}::/64 fe80::2 next-hop`,
            `ip route 2001:db8:${sub}::/64 Gi0/1 fe80::2`,
            `ipv6 route 2001:db8:${sub}::/64 64 fe80::2`,
          ],
          exp: 'Link-local addresses (fe80::/10) are meaningful only within a single link segment, so an IPv6 static route using a link-local next hop must specify the egress interface.',
          ref: 'ipv6 route <prefix> <exit-if> <ll-nh>',
        },
        {
          tag: 'IPv6 Default Static Route',
          prompt: `Which command installs an IPv6 default static route pointing toward ISP global unicast next hop 2001:db8:ffff::1?`,
          correct: `ipv6 route ::/0 2001:db8:ffff::1`,
          distractors: [
            `ipv6 route 0.0.0.0/0 2001:db8:ffff::1`,
            `ipv6 default-gateway 2001:db8:ffff::1`,
            `ipv6 route ::/128 2001:db8:ffff::1`,
          ],
          exp: 'The IPv6 default prefix representing all destinations is `::/0`. Note `::/128` matches only the unspecified address.',
          ref: 'ipv6 route ::/0 <next-hop>',
        },
        {
          tag: 'IPv4 Exit-Interface AD Value',
          prompt: `An engineer configures \`ip route 10.50.${sub}.0 255.255.255.0 GigabitEthernet0/0\`. What administrative distance appears in the RIB for this static route?`,
          correct: 'AD 1 (static route)',
          distractors: [
            'AD 0 (directly connected)',
            'AD 90 (internal default)',
            'AD 110 (dynamic learned)',
          ],
          exp: 'Although `show ip route` prints exit-interface static routes as "directly connected", Cisco IOS-XE assigns them AD 1—not AD 0. On Ethernet, exit-interface-only routes also risk Proxy ARP overhead.',
          ref: 'Cisco IOS-XE Static Route AD',
        },
      ];
      const sc = pick(cases);
      const { options, correctOptionIds } = buildOptions(sc.correct, sc.distractors);

      return {
        id: nextDynamicId('ccna-routing-table-static', 'ipv4-ipv6-static-syntax'),
        certId: 'ccna-200-301',
        topicId: 'ccna-routing-table-static',
        sectionId,
        conceptTag: sc.tag,
        isDynamic: true,
        scope: 'cli-commands',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: sc.prompt,
        options,
        correctOptionIds,
        explanation: sc.exp,
        commandOrRfcRef: sc.ref,
      };
    },
  },
];

// ===========================================================================
// 11. ccna-ospfv2-single-area (3 templates)
// ===========================================================================
const ospfv2Templates: DynamicTemplate[] = [
  {
    variantKey: 'ospf-cost-calculation',
    sectionSlots: ['s2'],
    generate: (sectionId) => {
      const refChoices = [100, 1000, 10000, 100000];
      const linkChoices = [
        { name: 'Ethernet (10 Mbps)', bw: 10 },
        { name: 'FastEthernet (100 Mbps)', bw: 100 },
        { name: 'GigabitEthernet (1 Gbps)', bw: 1000 },
        { name: 'TenGigabitEthernet (10 Gbps)', bw: 10000 },
        { name: '40GE (40 Gbps)', bw: 40000 },
        { name: '100GE (100 Gbps)', bw: 100000 },
      ];
      const refBw = pick(refChoices);
      const link = pick(linkChoices);
      const cost = Math.max(1, Math.floor(refBw / link.bw));
      const floatVal = refBw / link.bw;

      const wrongSet = new Set<number>();
      if (cost === 1 && floatVal < 1) {
        wrongSet.add(0);
        wrongSet.add(10);
        wrongSet.add(100);
      } else {
        wrongSet.add(cost * 10);
        wrongSet.add(Math.max(1, Math.floor(cost / 10)));
        wrongSet.add(cost + (cost >= 10 ? 1 : 2));
      }
      wrongSet.delete(cost);
      const wrongs = [...wrongSet].slice(0, 3);
      while (wrongs.length < 3) wrongs.push(cost + wrongs.length + 5);

      const correctText = `Cost ${cost}`;
      const distractors = wrongs.map((w) => `Cost ${w}`);
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-ospfv2-single-area', 'ospf-cost-calculation'),
        certId: 'ccna-200-301',
        topicId: 'ccna-ospfv2-single-area',
        sectionId,
        conceptTag: 'OSPF Reference Bandwidth Cost',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'cli-analysis',
        difficulty: 'Hard',
        prompt: `Given the OSPFv2 configuration below, what interface cost is assigned to a ${link.name} link?`,
        cliSnippet: `router ospf 1\n auto-cost reference-bandwidth ${refBw}`,
        options,
        correctOptionIds,
        explanation: `OSPF computes interface cost as floor(reference_bandwidth / interface_bandwidth) in Mbps, with a minimum value of 1. Here ${refBw} / ${link.bw} = ${floatVal.toFixed(4)}, resulting in integer cost ${cost}.`,
        commandOrRfcRef: 'auto-cost reference-bandwidth <Mbps>',
      };
    },
  },
  {
    variantKey: 'ospf-rid-election',
    sectionSlots: ['s2', 's3'],
    generate: (sectionId) => {
      const explicitRid = Math.random() > 0.65;
      const ridIp = `1.1.1.${randInt(1, 20)}`;
      const lo0 = { name: 'Loopback0', ip: `10.10.0.${randInt(2, 20)}`, up: true };
      const lo1 = { name: 'Loopback1', ip: `10.10.0.${randInt(100, 200)}`, up: Math.random() > 0.4 };
      const g00 = { name: 'GigabitEthernet0/0', ip: `192.168.100.${randInt(10, 40)}`, up: true };
      const g01 = { name: 'GigabitEthernet0/1', ip: `203.0.113.${randInt(10, 40)}`, up: true };

      const winnerIp = explicitRid
        ? ridIp
        : lo1.up && ipToInt(lo1.ip) > ipToInt(lo0.ip)
          ? lo1.ip
          : lo0.ip;

      const candidateIps = explicitRid
        ? [ridIp, lo0.ip, lo1.ip, g00.ip, g01.ip]
        : [lo0.ip, lo1.ip, g00.ip, g01.ip];
      const distractors = pickDistinct(
        candidateIps.filter((ip) => ip !== winnerIp),
        3
      );
      const { options, correctOptionIds } = buildOptions(winnerIp, distractors);

      const snippet = [
        explicitRid ? `router ospf 1\n router-id ${ridIp}` : `router ospf 1\n ! no explicit router-id`,
        `!`,
        `Loopback0: ${lo0.ip} (up/up)`,
        `Loopback1: ${lo1.ip} (${lo1.up ? 'up/up' : 'administratively down/down'})`,
        `GigabitEthernet0/0: ${g00.ip} (up/up)`,
        `GigabitEthernet0/1: ${g01.ip} (up/up)`,
      ].join('\n');

      return {
        id: nextDynamicId('ccna-ospfv2-single-area', 'ospf-rid-election'),
        certId: 'ccna-200-301',
        topicId: 'ccna-ospfv2-single-area',
        sectionId,
        conceptTag: 'OSPFv2 Router ID Election',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'cli-analysis',
        difficulty: 'Standard',
        prompt: `The OSPFv2 process starts with the configuration and interface states shown below. Which Router ID is selected?`,
        cliSnippet: snippet,
        options,
        correctOptionIds,
        explanation: `OSPF selects its Router ID in strict precedence: (1) explicit \`router-id\`, (2) highest active (up/up) Loopback IP, (3) highest active physical IP. Shut-down loopbacks are ignored, yielding ${winnerIp}.`,
        commandOrRfcRef: 'RFC 2328 / router-id <ip>',
      };
    },
  },
  {
    variantKey: 'ospf-neighbor-mismatch',
    sectionSlots: ['s4', 's5'],
    generate: (sectionId) => {
      const faults = [
        {
          symptom: 'Two neighbors stick permanently in EXSTART/EXCHANGE and never reach FULL',
          cause: 'Interface IP MTU mismatch',
          distractors: [
            'Mismatched OSPF Area ID value',
            'Passive interface suppressing Hellos',
            'Mismatched Hello/Dead timer pair',
          ],
          exp: 'Hellos pass through 2-WAY even when MTUs differ, then Database Description (DBD) packets fail MTU checks during EXSTART/EXCHANGE.',
        },
        {
          symptom: 'Neighbors never appear in `show ip ospf neighbor` despite IP ping succeeding between interfaces',
          cause: 'Hello/Dead timer or Area ID mismatch',
          distractors: [
            'Interface IP MTU size mismatch',
            'Suboptimal reference bandwidth cost',
            'Missing `default-information originate`',
          ],
          exp: 'Hello packets are dropped before forming INIT/2-WAY if Area ID, Hello/Dead timers, subnet mask (broadcast links), or authentication disagree.',
        },
        {
          symptom: 'Console logs repeatedly emit `%OSPF-4-DUP_RTRID_NBR` and adjacency flaps continuously',
          cause: 'Duplicate OSPF Router ID on peers',
          distractors: [
            'Interface IP MTU mismatch on trunk',
            'Passive interface enabled on Gi0/1',
            'Wrong wildcard mask in network command',
          ],
          exp: 'Every OSPFv2 router must have a unique 32-bit Router ID; duplicated Router IDs prevent stable neighbor relationships.',
        },
      ];
      const sc = pick(faults);
      const { options, correctOptionIds } = buildOptions(sc.cause, sc.distractors);

      return {
        id: nextDynamicId('ccna-ospfv2-single-area', 'ospf-neighbor-mismatch'),
        certId: 'ccna-200-301',
        topicId: 'ccna-ospfv2-single-area',
        sectionId,
        conceptTag: 'OSPFv2 Adjacency Failure Diagnosis',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'scenario',
        difficulty: 'Hard',
        prompt: `${sc.symptom}. Which root cause most directly explains this behavior?`,
        options,
        correctOptionIds,
        explanation: sc.exp,
        commandOrRfcRef: 'show ip ospf neighbor / RFC 2328',
      };
    },
  },
];

// ===========================================================================
// 12. ccna-fhrp-redundancy (2 templates)
// ===========================================================================
const fhrpTemplates: DynamicTemplate[] = [
  {
    variantKey: 'hsrp-active-standby-election',
    sectionSlots: ['s2', 's3'],
    generate: (sectionId) => {
      const p1Init = pick([110, 115, 120, 130]);
      const dec = pick([15, 20, 25, 30]);
      const p1New = p1Init - dec;
      const p2 = pick([100, 105, 110]);
      const ip1 = `10.10.10.${randInt(2, 10)}`;
      const ip2 = `10.10.10.${randInt(20, 40)}`;
      const r2Preempt = Math.random() > 0.4;

      const r2TakesOver =
        r2Preempt && (p2 > p1New || (p2 === p1New && ipToInt(ip2) > ipToInt(ip1)));

      const correctText = r2TakesOver
        ? `R2 Active (R1 drops to ${p1New})`
        : `R1 stays Active (priority ${p1New})`;
      const distractors = r2TakesOver
        ? [
            `R1 remains Active despite priority ${p1New}`,
            `Both routers enter Active split-brain mode`,
            `R1 shuts down Gi0/0 to stop flapping`,
          ]
        : [
            `R2 takes over Active with priority ${p2}`,
            `Both routers enter Active split-brain mode`,
            `R1 shuts down Gi0/0 to trigger failover`,
          ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      const tieNote = p2 === p1New ? ` Priorities tie at ${p2}, and higher IP ${ip2} > ${ip1} breaks the tie.` : '';

      return {
        id: nextDynamicId('ccna-fhrp-redundancy', 'hsrp-active-standby-election'),
        certId: 'ccna-200-301',
        topicId: 'ccna-fhrp-redundancy',
        sectionId,
        conceptTag: 'HSRP Tracking and Preemption',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'cli-analysis',
        difficulty: 'Exam-Level',
        prompt: `R1 is initially Active in HSRP group 10 and R2 is Standby. Track object 1 goes DOWN, triggering R1's decrement. Which router is Active after convergence?`,
        cliSnippet: `R1 (Gi0/0 ${ip1}): priority ${p1Init}, track 1 decrement ${dec}, preempt\nR2 (Gi0/0 ${ip2}): priority ${p2}, ${r2Preempt ? 'preempt ENABLED' : 'preempt DISABLED'}`,
        options,
        correctOptionIds,
        explanation: `When track 1 fails, R1's priority drops from ${p1Init} to ${p1New}. ${
          r2TakesOver
            ? `Because R2 has preempt enabled and outranks R1 (${p2} vs ${p1New}), R2 preempts to become Active.${tieNote}`
            : !r2Preempt
              ? `HSRP preemption is disabled on R2, so R1 remains Active even at priority ${p1New} until it fails.`
              : `R1's reduced priority (${p1New}) still beats R2 (${p2}), so R1 retains the Active role.`
        }`,
        commandOrRfcRef: 'standby <grp> track <obj> decrement <n>',
      };
    },
  },
  {
    variantKey: 'fhrp-vmac-protocol-lookup',
    sectionSlots: ['s1', 's4'],
    generate: (sectionId) => {
      const proto = pick(['hsrpv1', 'hsrpv2', 'vrrp'] as const);
      const group = proto === 'hsrpv2' ? pick([10, 16, 42, 100, 255, 300, 409]) : pick([10, 16, 20, 32, 42, 100, 150]);
      const h2 = group.toString(16).padStart(2, '0');
      const h3 = group.toString(16).padStart(3, '0');
      const paddedForMismatch = group > 255 ? h3.slice(-2) : h2;

      let label = '';
      let vmac = '';
      let mcast = '';
      let distractors: string[] = [];

      if (proto === 'hsrpv1') {
        label = 'HSRPv1';
        vmac = `0000.0c07.ac${h2}`;
        mcast = '224.0.0.2 (UDP 1985)';
        distractors = [
          `0000.0c9f.f${h3}`,
          `0000.5e00.01${h2}`,
          `0007.b400.01${h2}`,
        ];
      } else if (proto === 'hsrpv2') {
        label = 'HSRPv2';
        vmac = `0000.0c9f.f${h3}`;
        mcast = '224.0.0.102 (UDP 1985)';
        distractors = [
          `0000.0c07.ac${paddedForMismatch}`,
          `0000.5e00.01${paddedForMismatch}`,
          `0007.b400.01${paddedForMismatch}`,
        ];
      } else {
        label = 'VRRP (IPv4)';
        vmac = `0000.5e00.01${h2}`;
        mcast = '224.0.0.18 (IP 112)';
        distractors = [
          `0000.0c07.ac${h2}`,
          `0000.0c9f.f${h3}`,
          `0007.b400.01${h2}`,
        ];
      }

      const { options, correctOptionIds } = buildOptions(vmac, distractors);

      return {
        id: nextDynamicId('ccna-fhrp-redundancy', 'fhrp-vmac-protocol-lookup'),
        certId: 'ccna-200-301',
        topicId: 'ccna-fhrp-redundancy',
        sectionId,
        conceptTag: 'FHRP Virtual MAC Format',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Hard',
        prompt: `An enterprise gateway runs ${label} using decimal group number ${group} (hex 0x${group.toString(16)}). Which virtual MAC address answers client ARP requests?`,
        options,
        correctOptionIds,
        explanation: `${label} group ${group} encodes the group ID in hexadecimal inside its reserved virtual MAC: ${vmac}. Control hellos use multicast ${mcast}.`,
        commandOrRfcRef: `${label} Virtual MAC Standard`,
      };
    },
  },
];

// ===========================================================================
// 13. ccna-nat-pat (2 templates)
// ===========================================================================
const natPatTemplates: DynamicTemplate[] = [
  {
    variantKey: 'nat-address-taxonomy',
    sectionSlots: ['s1', 's2'],
    generate: (sectionId) => {
      const host = randInt(11, 89);
      const inLocal = `10.10.20.${host}`;
      const inGlobal = `203.0.113.${randInt(10, 50)}`;
      const outLocal = `10.250.1.${randInt(10, 50)}`;
      const outGlobal = `198.51.100.${randInt(10, 90)}`;

      const ask = pick([
        { role: 'Inside Local', ip: inLocal, desc: 'real private IP assigned to the internal host on the LAN' },
        { role: 'Inside Global', ip: inGlobal, desc: 'public IP representing the internal host on the Internet' },
        { role: 'Outside Local', ip: outLocal, desc: 'address of the remote server as seen from the inside network' },
        { role: 'Outside Global', ip: outGlobal, desc: 'real public IP assigned to the remote server on the Internet' },
      ]);
      const allIps = [inLocal, inGlobal, outLocal, outGlobal];
      const distractors = allIps.filter((ip) => ip !== ask.ip);
      const { options, correctOptionIds } = buildOptions(ask.ip, distractors);

      return {
        id: nextDynamicId('ccna-nat-pat', 'nat-address-taxonomy'),
        certId: 'ccna-200-301',
        topicId: 'ccna-nat-pat',
        sectionId,
        conceptTag: 'NAT Address Role Taxonomy',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'cli-analysis',
        difficulty: 'Standard',
        prompt: `Inspect the \`show ip nat translations\` entry below. Which IP address serves as the ${ask.role} (${ask.desc})?`,
        cliSnippet: `Pro  Inside global       Inside local        Outside local       Outside global\ntcp  ${inGlobal}:41204   ${inLocal}:41204   ${outLocal}:443     ${outGlobal}:443`,
        options,
        correctOptionIds,
        explanation: `Reading left-to-right across the IOS translation table maps Inside Global (${inGlobal}), Inside Local (${inLocal}), Outside Local (${outLocal}), and Outside Global (${outGlobal}). Therefore ${ask.role} is ${ask.ip}.`,
        commandOrRfcRef: 'show ip nat translations',
      };
    },
  },
  {
    variantKey: 'nat-mode-selection',
    sectionSlots: ['s3', 's4', 's5'],
    generate: (sectionId) => {
      const cases = [
        {
          tag: 'PAT Overload Selection',
          prompt: 'An office with 180 internal employees receives only a single public IPv4 address from its ISP. Which NAT mode allows all employees to browse the web simultaneously?',
          correct: 'PAT (NAT Overload) with L4 ports',
          distractors: [
            'Static 1-to-1 bidirectional mapping',
            'Dynamic NAT pool without overload key',
            'Proxy ARP translation on Gi0/0 uplink',
          ],
          exp: 'PAT (configured with the `overload` keyword) tracks unique Layer 4 TCP/UDP source ports (or ICMP IDs) so hundreds of internal hosts multiplex onto one public IP.',
          ref: 'ip nat inside source list ... overload',
        },
        {
          tag: 'Static NAT Server Publishing',
          prompt: 'An internal web server (10.10.5.10) must be permanently reachable from the Internet via public address 203.0.113.10 for inbound HTTPS connections. Which NAT type fits?',
          correct: 'Static 1-to-1 NAT mapping',
          distractors: [
            'Dynamic NAT pool without overload key',
            'PAT using ephemeral dynamic mappings',
            'Default route redistribution into OSPF',
          ],
          exp: 'Static NAT creates a permanent one-to-one mapping between an Inside Local server and an Inside Global public IP, permitting unsolicited inbound connections.',
          ref: 'ip nat inside source static',
        },
        {
          tag: 'Missing Overload Keyword Trap',
          prompt: 'A router configures `ip nat inside source list 1 interface GigabitEthernet0/1` without `overload`. Only the first PC reaches the Internet, while all other PCs fail. What is missing?',
          correct: 'The overload keyword at the end',
          distractors: [
            'An extended ACL matching UDP ports',
            'A static route to 169.254.0.0/16',
            'Disabling CEF on the WAN interface',
          ],
          exp: 'Without `overload`, IOS performs 1-to-1 dynamic NAT and exhausts the single interface public IP on the very first internal host.',
          ref: 'ip nat inside source list 1 int Gi0/1 overload',
        },
      ];
      const sc = pick(cases);
      const { options, correctOptionIds } = buildOptions(sc.correct, sc.distractors);

      return {
        id: nextDynamicId('ccna-nat-pat', 'nat-mode-selection'),
        certId: 'ccna-200-301',
        topicId: 'ccna-nat-pat',
        sectionId,
        conceptTag: sc.tag,
        isDynamic: true,
        scope: 'cli-commands',
        format: 'scenario',
        difficulty: 'Standard',
        prompt: sc.prompt,
        options,
        correctOptionIds,
        explanation: sc.exp,
        commandOrRfcRef: sc.ref,
      };
    },
  },
];

// ===========================================================================
// 14. ccna-dhcp-dns-ntp (2 templates)
// ===========================================================================
const dhcpDnsNtpTemplates: DynamicTemplate[] = [
  {
    variantKey: 'ntp-stratum-calculation',
    sectionSlots: ['s3', 's4'],
    generate: (sectionId) => {
      const upstream = pick([0, 1, 2, 3, 13, 14]);
      const hops = upstream >= 13 ? pick([1, 2, 3]) : randInt(1, 3);
      const rawStratum = upstream + hops;
      const unsync = rawStratum >= 16;

      const correctText = unsync ? 'Stratum 16 (unsynchronized)' : `Stratum ${rawStratum}`;
      const distractorPool: string[] = [];
      if (unsync) {
        distractorPool.push('Stratum 15 (synchronized)', 'Stratum 1 (primary sync)', 'Stratum 0 (hardware clock)');
      } else {
        const candidates = [
          rawStratum - 1,
          rawStratum + 1,
          upstream,
          rawStratum + 2,
          Math.max(1, rawStratum - 2),
        ].filter((v, idx, arr) => v >= 0 && v <= 15 && v !== rawStratum && arr.indexOf(v) === idx);
        for (const c of candidates) distractorPool.push(`Stratum ${c}`);
        if (distractorPool.length < 3) distractorPool.push('Stratum 16 (unsynchronized)');
      }
      const distractors = distractorPool.slice(0, 3);
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      const desc =
        upstream === 0
          ? 'an atomic reference clock (stratum 0)'
          : `an NTP server operating at stratum ${upstream}`;

      return {
        id: nextDynamicId('ccna-dhcp-dns-ntp', 'ntp-stratum-calculation'),
        certId: 'ccna-200-301',
        topicId: 'ccna-dhcp-dns-ntp',
        sectionId,
        conceptTag: 'NTP Stratum Hop Calculation',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: `A downstream switch synchronizes ${hops} NTP hop${hops > 1 ? 's' : ''} away from ${desc}. What stratum value does the switch advertise?`,
        options,
        correctOptionIds,
        explanation: `Each NTP synchronization hop increments stratum by +1. Valid synchronized clocks span strata 1-15; stratum ${unsync ? '16 (or higher) marks the clock unsynchronized' : `${rawStratum} indicates valid sync at ${rawStratum} hop(s) from stratum 0`}.`,
        commandOrRfcRef: 'RFC 5905 (NTP Stratum)',
      };
    },
  },
  {
    variantKey: 'dhcp-dora-relay-dns',
    sectionSlots: ['s1', 's2', 's5'],
    generate: (sectionId) => {
      const mode = pick(['relay', 'dns'] as const);
      if (mode === 'relay') {
        const sub = randInt(10, 60);
        const gw = `10.10.${sub}.1`;
        const srv = `10.99.99.${randInt(10, 50)}`;
        const correctText = `Sets giaddr to ${gw} (unicast UDP 67)`;
        const distractors = [
          `Forwards L2 broadcast unchanged to ${srv}`,
          `Sets giaddr to ${srv} (broadcast UDP 68)`,
          `Drops DHCP Discover and sends ICMP error`,
        ];
        const { options, correctOptionIds } = buildOptions(correctText, distractors);

        return {
          id: nextDynamicId('ccna-dhcp-dns-ntp', 'dhcp-dora-relay-dns'),
          certId: 'ccna-200-301',
          topicId: 'ccna-dhcp-dns-ntp',
          sectionId,
          conceptTag: 'DHCP Relay Agent giaddr',
          isDynamic: true,
          scope: 'cli-commands',
          format: 'cli-analysis',
          difficulty: 'Hard',
          prompt: `A client on VLAN ${sub} broadcasts a DHCPDISCOVER to the router interface below. How does the relay agent forward the packet to DHCP server ${srv}?`,
          cliSnippet: `interface GigabitEthernet0/1.${sub}\n encapsulation dot1Q ${sub}\n ip address ${gw} 255.255.255.0\n ip helper-address ${srv}`,
          options,
          correctOptionIds,
          explanation: `\`ip helper-address ${srv}\` converts the broadcast UDP 67 packet into a unicast frame toward ${srv} and populates the \`giaddr\` field with ${gw} so the server allocates an IP from the matching subnet pool.`,
          commandOrRfcRef: 'ip helper-address / RFC 2131',
        };
      }

      const records = [
        { type: 'AAAA', desc: 'maps a hostname directly to a 128-bit IPv6 address' },
        { type: 'A', desc: 'maps a hostname directly to a 32-bit IPv4 address' },
        { type: 'CNAME', desc: 'creates an alias pointing one domain name to another canonical name' },
        { type: 'PTR', desc: 'performs reverse DNS lookup mapping an IP address back to a hostname' },
        { type: 'MX', desc: 'identifies mail exchanger servers responsible for receiving domain email' },
      ];
      const rec = pick(records);
      const distractors = pickDistinct(
        records.filter((r) => r.type !== rec.type).map((r) => `${r.type} record`),
        3
      );
      const { options, correctOptionIds } = buildOptions(`${rec.type} record`, distractors);

      return {
        id: nextDynamicId('ccna-dhcp-dns-ntp', 'dhcp-dora-relay-dns'),
        certId: 'ccna-200-301',
        topicId: 'ccna-dhcp-dns-ntp',
        sectionId,
        conceptTag: 'DNS Resource Record Types',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: `Which DNS resource record type ${rec.desc}?`,
        options,
        correctOptionIds,
        explanation: `A DNS ${rec.type} record ${rec.desc}.`,
        commandOrRfcRef: 'RFC 1035 / RFC 3596 (DNS)',
      };
    },
  },
];

// ===========================================================================
// 15. ccna-snmp-syslog-qos-mgmt (2 templates)
// ===========================================================================
const snmpSyslogQosTemplates: DynamicTemplate[] = [
  {
    variantKey: 'syslog-severity-filter',
    sectionSlots: ['s2'],
    generate: (sectionId) => {
      const levels = [
        { num: 0, name: 'emergencies' },
        { num: 1, name: 'alerts' },
        { num: 2, name: 'critical' },
        { num: 3, name: 'errors' },
        { num: 4, name: 'warnings' },
        { num: 5, name: 'notifications' },
        { num: 6, name: 'informational' },
        { num: 7, name: 'debugging' },
      ];
      const chosen = pick(levels.slice(1, 7));
      const useKeyword = Math.random() > 0.5;
      const arg = useKeyword ? chosen.name : String(chosen.num);
      const nextName = levels[chosen.num + 1].name;

      const correctText = `Severities 0 through ${chosen.num} (${chosen.name})`;
      const distractors = [
        `Severities ${chosen.num} through 7 (${chosen.name}-debugging)`,
        `Only severity level ${chosen.num} (${chosen.name} events)`,
        `Severities 0 through ${chosen.num + 1} (including ${nextName})`,
      ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-snmp-syslog-qos-mgmt', 'syslog-severity-filter'),
        certId: 'ccna-200-301',
        topicId: 'ccna-snmp-syslog-qos-mgmt',
        sectionId,
        conceptTag: 'Syslog Severity Threshold Filter',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'cli-analysis',
        difficulty: 'Standard',
        prompt: `An engineer enters \`logging trap ${arg}\` on an IOS-XE router. Which Syslog message severities are forwarded to the remote Syslog server?`,
        options,
        correctOptionIds,
        explanation: `Syslog severity numbers decrease with urgency (0 = emergencies, 7 = debugging). \`logging trap ${arg}\` forwards severity ${chosen.num} (${chosen.name}) and all more severe levels (0-${chosen.num}), excluding ${chosen.num + 1} (${nextName}) and above.`,
        commandOrRfcRef: 'logging trap <0-7|keyword> / RFC 5424',
      };
    },
  },
  {
    variantKey: 'snmpv3-qos-dscp',
    sectionSlots: ['s1', 's3', 's4'],
    generate: (sectionId) => {
      const mode = pick(['snmpv3', 'qos'] as const);
      if (mode === 'snmpv3') {
        const levels = [
          {
            lvl: 'authPriv',
            req: 'both SHA-256 packet authentication and AES-128 payload encryption',
            exp: '`authPriv` enforces both message authentication (integrity/identity) and symmetric encryption (confidentiality).',
          },
          {
            lvl: 'authNoPriv',
            req: 'SHA message authentication without encrypting SNMP payload contents',
            exp: '`authNoPriv` authenticates the sender and integrity via HMAC-SHA/MD5 while transmitting SNMP payloads in plaintext.',
          },
          {
            lvl: 'noAuthNoPriv',
            req: 'username matching only with no integrity hash and no encryption',
            exp: '`noAuthNoPriv` validates only the SNMPv3 username without authentication or encryption—unsuitable over untrusted paths.',
          },
        ];
        const chosen = pick(levels);
        const distractors = [
          ...levels.filter((l) => l.lvl !== chosen.lvl).map((l) => l.lvl),
          'SNMPv2c community',
        ];
        const { options, correctOptionIds } = buildOptions(chosen.lvl, distractors);

        return {
          id: nextDynamicId('ccna-snmp-syslog-qos-mgmt', 'snmpv3-qos-dscp'),
          certId: 'ccna-200-301',
          topicId: 'ccna-snmp-syslog-qos-mgmt',
          sectionId,
          conceptTag: 'SNMPv3 Security Levels',
          isDynamic: true,
          scope: 'protocol-mechanics',
          format: 'single-choice',
          difficulty: 'Standard',
          prompt: `A security policy requires SNMPv3 polling that enforces ${chosen.req}. Which security level satisfies this policy?`,
          options,
          correctOptionIds,
          explanation: chosen.exp,
          commandOrRfcRef: 'RFC 3414 (SNMPv3 USM)',
        };
      }

      const phbs = [
        { className: 'EF PHB — DSCP 46', traffic: 'VoIP bearer voice packets requiring LLQ strict priority' },
        { className: 'AF41 PHB — DSCP 34', traffic: 'interactive video conferencing streams' },
        { className: 'CS1 PHB — DSCP 08', traffic: 'scavenger or low-priority bulk backup traffic' },
        { className: 'CS0/DF — DSCP 00', traffic: 'default best-effort unmarked user traffic' },
      ];
      const chosen = pick(phbs);
      const distractors = pickDistinct(
        phbs.filter((p) => p.className !== chosen.className).map((p) => p.className),
        3
      );
      const { options, correctOptionIds } = buildOptions(chosen.className, distractors);

      return {
        id: nextDynamicId('ccna-snmp-syslog-qos-mgmt', 'snmpv3-qos-dscp'),
        certId: 'ccna-200-301',
        topicId: 'ccna-snmp-syslog-qos-mgmt',
        sectionId,
        conceptTag: 'QoS DSCP PHB Classification',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: `Which QoS DSCP Per-Hop Behavior marking is standard for ${chosen.traffic}?`,
        options,
        correctOptionIds,
        explanation: `Enterprise QoS models map ${chosen.traffic} to ${chosen.className}. Voice/video target <=150 ms one-way latency, <=30 ms jitter, and <=1% packet loss.`,
        commandOrRfcRef: 'RFC 2474 / RFC 3246 / RFC 4594',
      };
    },
  },
];

// ===========================================================================
// 16. ccna-security-threats-aaa-vpn (2 templates)
// ===========================================================================
const securityAaaVpnTemplates: DynamicTemplate[] = [
  {
    variantKey: 'aaa-tacacs-vs-radius',
    sectionSlots: ['s3', 's4'],
    generate: (sectionId) => {
      const targetTacacs = Math.random() > 0.45;
      const correctText = targetTacacs
        ? 'TACACS+ (TCP 49, full body)'
        : 'RADIUS (UDP 1812/1813, pwd)';
      const distractors = targetTacacs
        ? [
            'RADIUS (UDP 1812/1813, password only)',
            'DIAMETER (TCP 3868, combined AAA)',
            'Syslog (UDP 514, plaintext transport)',
          ]
        : [
            'TACACS+ (TCP 49, entire body encrypted)',
            'SSHv2 (TCP 22, device admin session)',
            'SNMPv3 (UDP 161, authPriv polling)',
          ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      const prompt = targetTacacs
        ? 'A campus team wants per-command authorization and full packet-body encryption between IOS-XE routers and Cisco ISE for CLI administration. Which AAA protocol fits best?'
        : 'An enterprise deploys 802.1X wireless and wired network access control requiring an open standard that combines authentication and authorization over UDP. Which AAA protocol matches?';

      return {
        id: nextDynamicId('ccna-security-threats-aaa-vpn', 'aaa-tacacs-vs-radius'),
        certId: 'ccna-200-301',
        topicId: 'ccna-security-threats-aaa-vpn',
        sectionId,
        conceptTag: 'TACACS+ vs RADIUS Architecture',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'scenario',
        difficulty: 'Standard',
        prompt,
        options,
        correctOptionIds,
        explanation:
          'TACACS+ uses TCP 49, separates AuthN/AuthZ/Acct for per-command device admin, and encrypts the full packet body. RADIUS uses UDP 1812/1813, combines AuthN+AuthZ for network access, and encrypts only the password field.',
        commandOrRfcRef: 'RFC 8907 (TACACS+) / RFC 2865 (RADIUS)',
      };
    },
  },
  {
    variantKey: 'ios-password-types-threats',
    sectionSlots: ['s1', 's2', 's5'],
    generate: (sectionId) => {
      const types = [
        { type: 'Type 9 (scrypt)', desc: 'the strongest modern memory-hard password hash on Cisco IOS-XE' },
        { type: 'Type 8 (PBKDF2-SHA256)', desc: 'a salted SHA-256 iterative hash replacing legacy MD5 secrets' },
        { type: 'Type 5 (MD5)', desc: 'a legacy one-way MD5 hash produced by older `enable secret` configs' },
        { type: 'Type 7 (Vigenère)', desc: 'weak reversible obfuscation created by `service password-encryption`' },
      ];
      const chosen = pick(types);
      const distractors = pickDistinct(
        types.filter((t) => t.type !== chosen.type).map((t) => t.type),
        3
      );
      const { options, correctOptionIds } = buildOptions(chosen.type, distractors);

      return {
        id: nextDynamicId('ccna-security-threats-aaa-vpn', 'ios-password-types-threats'),
        certId: 'ccna-200-301',
        topicId: 'ccna-security-threats-aaa-vpn',
        sectionId,
        conceptTag: 'Cisco IOS Password Types',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: `Which Cisco IOS password encoding type corresponds to ${chosen.desc}?`,
        options,
        correctOptionIds,
        explanation: `Cisco IOS classifies stored credentials as Type 0 (plaintext), Type 7 (weak reversible Vigenère), Type 5 (MD5), Type 8 (PBKDF2-SHA256), and Type 9 (scrypt — strongest recommended).`,
        commandOrRfcRef: 'username ... algorithm-type scrypt',
      };
    },
  },
];

// ===========================================================================
// 17. ccna-ipv4-acls (2 templates)
// ===========================================================================
const ipv4AclsTemplates: DynamicTemplate[] = [
  {
    variantKey: 'acl-wildcard-evaluation',
    sectionSlots: ['s2', 's3'],
    generate: (sectionId) => {
      const oct3 = randInt(10, 80);
      const aceTemplates = [
        { aceIp: `10.20.${oct3}.0`, wc: '0.0.0.31', desc: '.0-.31' },
        { aceIp: `10.20.${oct3}.32`, wc: '0.0.0.31', desc: '.32-.63' },
        { aceIp: `10.20.${oct3}.64`, wc: '0.0.0.63', desc: '.64-.127' },
        { aceIp: `10.20.${oct3}.128`, wc: '0.0.0.15', desc: '.128-.143' },
        { aceIp: `10.20.${oct3}.0`, wc: '0.0.0.254', desc: 'even fourth octet' },
        { aceIp: `10.20.${oct3}.1`, wc: '0.0.0.254', desc: 'odd fourth octet' },
      ];
      const ace = pick(aceTemplates);
      const action = pick(['permit', 'deny'] as const);
      const altAction = action === 'permit' ? 'deny' : 'permit';
      const candidateOct4 = pick([1, 2, 14, 15, 31, 32, 33, 60, 64, 95, 127, 128, 130, 143, 144, 200]);
      const candidateIp = `10.20.${oct3}.${candidateOct4}`;
      const matched = wildcardMatches(candidateIp, ace.aceIp, ace.wc);

      const finalPermit = matched ? action === 'permit' : altAction === 'permit';
      const hitLine = matched ? `line 10 (${action})` : `line 20 (${altAction} any)`;

      const correctText = `${finalPermit ? 'Permitted' : 'Denied'} by ${hitLine}`;
      const distractors = [
        `${finalPermit ? 'Denied' : 'Permitted'} by line 10 (${action})`,
        `${finalPermit ? 'Denied' : 'Permitted'} by line 20 (${altAction} any)`,
        `Dropped due to inverted wildcard mask syntax`,
      ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-ipv4-acls', 'acl-wildcard-evaluation'),
        certId: 'ccna-200-301',
        topicId: 'ccna-ipv4-acls',
        sectionId,
        conceptTag: 'IPv4 ACL Wildcard Mask Match',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'cli-analysis',
        difficulty: 'Exam-Level',
        prompt: `A packet sourced from ${candidateIp} hits the inbound standard ACL below. What action is taken and which entry matches?`,
        cliSnippet: `ip access-list standard EDGE_IN\n 10 ${action} ${ace.aceIp} ${ace.wc}\n 20 ${altAction} any`,
        options,
        correctOptionIds,
        explanation: `Wildcard \`${ace.wc}\` matches ${ace.desc} relative to ${ace.aceIp}. Candidate ${candidateIp} ${matched ? 'matches' : 'does not match'} line 10, so it is ${finalPermit ? 'permitted' : 'denied'} by ${hitLine}.`,
        commandOrRfcRef: 'ip access-list standard / wildcard bits',
      };
    },
  },
  {
    variantKey: 'acl-placement-implicit-deny',
    sectionSlots: ['s1', 's4', 's5'],
    generate: (sectionId) => {
      const isStd = Math.random() > 0.5;
      const aclNum = isStd ? randInt(1, 99) : randInt(100, 199);
      const correctText = isStd
        ? 'Close to the destination network'
        : 'Close to the traffic source';
      const distractors = isStd
        ? [
            'Close to the traffic source interface',
            'On every WAN core aggregation link',
            'Applied outbound on the loopback port',
          ]
        : [
            'Close to the destination LAN interface',
            'On the remote DNS server gateway only',
            'Applied inbound on the management VTY',
          ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      return {
        id: nextDynamicId('ccna-ipv4-acls', 'acl-placement-implicit-deny'),
        certId: 'ccna-200-301',
        topicId: 'ccna-ipv4-acls',
        sectionId,
        conceptTag: 'Standard vs Extended ACL Placement',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'scenario',
        difficulty: 'Standard',
        prompt: `An engineer creates ${isStd ? 'standard' : 'extended'} numbered IPv4 ACL ${aclNum} to block unwanted traffic from a campus subnet. Following Cisco placement guidelines, where should it be applied?`,
        options,
        correctOptionIds,
        explanation: isStd
          ? `Standard ACLs (1-99, 1300-1999) match source IP only, so place them closest to the destination to avoid unintentionally dropping traffic headed to other subnets.`
          : `Extended ACLs (100-199, 2000-2699) match source, destination, protocol, and L4 port, allowing placement closest to the source to drop denied packets before consuming core bandwidth.`,
        commandOrRfcRef: 'access-list <1-99|100-199> / Placement',
      };
    },
  },
];

// ===========================================================================
// 18. ccna-layer2-wireless-security (2 templates)
// ===========================================================================
const l2WirelessSecurityTemplates: DynamicTemplate[] = [
  {
    variantKey: 'port-security-violation-modes',
    sectionSlots: ['s2', 's3'],
    generate: (sectionId) => {
      const modes = [
        {
          mode: 'protect',
          correct: 'Drops frames; no log or counter',
          distractors: [
            'Drops frames; logs and counts',
            'Err-disables port and logs trap',
            'Forwards after aging oldest MAC',
          ],
          exp: 'Port Security `protect` silently drops unauthorized frames from excess MACs without logging a syslog/SNMP trap, incrementing the violation counter, or shutting down the port.',
        },
        {
          mode: 'restrict',
          correct: 'Drops, logs, increments counter',
          distractors: [
            'Drops frames; no log or counter',
            'Err-disables port and logs trap',
            'Forwards with minor SNMP alert',
          ],
          exp: 'Port Security `restrict` drops unauthorized frames, sends syslog/SNMP notifications, and increments the security violation counter while keeping the interface up.',
        },
        {
          mode: 'shutdown',
          correct: 'Err-disables port with log alert',
          distractors: [
            'Drops frames; no log or counter',
            'Drops frames; keeps port active',
            'Converts port to trunk standby',
          ],
          exp: 'Port Security `shutdown` (the default mode) logs a trap, increments the violation counter, and places the interface into `err-disabled` until bounced or recovered.',
        },
      ];
      const sc = pick(modes);
      const maxMacs = pick([1, 2, 3]);
      const { options, correctOptionIds } = buildOptions(sc.correct, sc.distractors);

      return {
        id: nextDynamicId('ccna-layer2-wireless-security', 'port-security-violation-modes'),
        certId: 'ccna-200-301',
        topicId: 'ccna-layer2-wireless-security',
        sectionId,
        conceptTag: 'Port Security Violation Modes',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'cli-analysis',
        difficulty: 'Standard',
        prompt: `An access port has already learned ${maxMacs} permitted MAC address(es). When a new unauthorized MAC transmits a frame, what exact behavior occurs under violation mode \`${sc.mode}\`?`,
        cliSnippet: `interface GigabitEthernet1/0/5\n switchport port-security\n switchport port-security maximum ${maxMacs}\n switchport port-security violation ${sc.mode}`,
        options,
        correctOptionIds,
        explanation: sc.exp,
        commandOrRfcRef: `switchport port-security violation ${sc.mode}`,
      };
    },
  },
  {
    variantKey: 'l2-snooping-dai-wpa3',
    sectionSlots: ['s1', 's4', 's5'],
    generate: (sectionId) => {
      const cases = [
        {
          tag: 'DHCP Snooping Trusted Ports',
          prompt: 'DHCP Snooping is enabled for VLAN 10. All host ports remain untrusted, while Gi1/0/48 uplinks to the authorized DHCP server. What happens if a rogue DHCP server on Gi1/0/6 sends a DHCPOFFER?',
          correct: 'Dropped on untrusted port Gi1/0/6',
          distractors: [
            'Forwarded and added to the binding database',
            'Relayed solely to the trusted uplink Gi1/0/48',
            'Accepted while logging a non-blocking alert',
          ],
          exp: 'DHCP Snooping drops server-originated DHCP messages (OFFER, ACK, NAK) arriving on untrusted ports, while permitting them on trusted ports and populating the binding table.',
          ref: 'ip dhcp snooping trust',
        },
        {
          tag: 'Dynamic ARP Inspection Dependency',
          prompt: 'Dynamic ARP Inspection (DAI) protects hosts against man-in-the-middle ARP spoofing on untrusted access ports. Which table does DAI consult by default to validate incoming ARP packets?',
          correct: 'DHCP Snooping binding database',
          distractors: [
            'Switch dynamic CAM MAC address table',
            'Cisco Express Forwarding adjacency table',
            'Local router ARP static neighbor table',
          ],
          exp: 'DAI inspects IP-to-MAC bindings inside ARP packets arriving on untrusted ports against entries recorded in the DHCP Snooping binding database (or configured ARP ACLs for static hosts).',
          ref: 'ip arp inspection vlan <id>',
        },
        {
          tag: 'WPA3-Personal SAE Protection',
          prompt: 'Which WPA3-Personal authentication improvement eliminates offline dictionary attacks against weak wireless passphrases compared to WPA2-Personal PSK?',
          correct: 'SAE (Dragonfly) handshake',
          distractors: [
            'TKIP per-packet RC4 mixing key',
            'Legacy open-system WEP IV keying',
            'Optional PMF management encryption',
          ],
          exp: 'WPA3-Personal replaces WPA2 PSK with Simultaneous Authentication of Equals (SAE / Dragonfly), providing forward secrecy and blocking offline dictionary cracking. WPA3 also mandates Protected Management Frames (802.11w).',
          ref: 'Wi-Fi Alliance WPA3 (SAE / 802.11w)',
        },
      ];
      const sc = pick(cases);
      const { options, correctOptionIds } = buildOptions(sc.correct, sc.distractors);

      return {
        id: nextDynamicId('ccna-layer2-wireless-security', 'l2-snooping-dai-wpa3'),
        certId: 'ccna-200-301',
        topicId: 'ccna-layer2-wireless-security',
        sectionId,
        conceptTag: sc.tag,
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'scenario',
        difficulty: 'Standard',
        prompt: sc.prompt,
        options,
        correctOptionIds,
        explanation: sc.exp,
        commandOrRfcRef: sc.ref,
      };
    },
  },
];

// ===========================================================================
// 19. ccna-sdn-controller-architectures (2 templates)
// ===========================================================================
const sdnControllerTemplates: DynamicTemplate[] = [
  {
    variantKey: 'sdn-api-planes-sdaccess',
    sectionSlots: ['s1', 's2', 's3'],
    generate: (sectionId) => {
      const cases = [
        {
          tag: 'SDN Southbound vs Northbound APIs',
          prompt: 'An SDN controller pushes interface and routing configuration down to campus switches using NETCONF and RESTCONF. Which controller interface category do these protocols occupy?',
          correct: 'Southbound Interface (SBI)',
          distractors: [
            'Northbound Interface (NBI)',
            'Data-plane ASIC forwarding bus',
            'Overlay VXLAN encapsulation tier',
          ],
          exp: 'Southbound APIs (NETCONF, RESTCONF, OpenFlow, OpFlex, SSH, SNMP) connect the controller down to network devices. Northbound APIs (REST/JSON) face upward toward business apps and orchestrators.',
          ref: 'SDN Controller Architecture (SBI/NBI)',
        },
        {
          tag: 'Cisco SD-Access Fabric Planes',
          prompt: 'In a Cisco SD-Access campus fabric managed by Catalyst Center, which overlay protocol encapsulates user Ethernet frames across the routed Layer 3 underlay?',
          correct: 'VXLAN data-plane encapsulation',
          distractors: [
            'LISP endpoint identity registry',
            'IS-IS underlay routing protocol',
            'SNMPv3 telemetry polling agent',
          ],
          exp: 'SD-Access uses IS-IS as the routed underlay, LISP as the overlay control plane (EID-to-RLOC mapping), VXLAN as the overlay data plane encapsulation, and TrustSec/SGT for policy.',
          ref: 'Cisco SD-Access Underlay/Overlay',
        },
        {
          tag: 'Forwarding vs Control Plane',
          prompt: 'Which plane is responsible for hardware ASIC lookups using FIB/CEF tables to forward incoming transit packets line-rate across switch ports?',
          correct: 'Data plane (forwarding plane)',
          distractors: [
            'Control plane (routing protocol)',
            'Management plane (SSH/SNMP CLI)',
            'Northbound business API gateway',
          ],
          exp: 'The data plane executes per-packet forwarding lookups in ASICs/CEF. The control plane builds routing/MAC tables, and the management plane handles device administration (SSH, NETCONF, SNMP).',
          ref: 'Control / Data / Management Planes',
        },
      ];
      const sc = pick(cases);
      const { options, correctOptionIds } = buildOptions(sc.correct, sc.distractors);

      return {
        id: nextDynamicId('ccna-sdn-controller-architectures', 'sdn-api-planes-sdaccess'),
        certId: 'ccna-200-301',
        topicId: 'ccna-sdn-controller-architectures',
        sectionId,
        conceptTag: sc.tag,
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'single-choice',
        difficulty: 'Standard',
        prompt: sc.prompt,
        options,
        correctOptionIds,
        explanation: sc.exp,
        commandOrRfcRef: sc.ref,
      };
    },
  },
  {
    variantKey: 'aiops-predictive-vs-generative',
    sectionSlots: ['s4', 's5'],
    generate: (sectionId) => {
      const isPredictive = Math.random() > 0.5;
      const correctText = isPredictive
        ? 'Predictive AI baseline analytics'
        : 'Generative AI operations assistant';
      const distractors = isPredictive
        ? [
            'Generative AI large language model drafting',
            'Deterministic static SNMP polling threshold',
            'Manual packet capture signature inspection',
          ]
        : [
            'Predictive AI time-series capacity forecast',
            'Deterministic cron-based backup scheduling',
            'Legacy threshold-based Syslog trap filter',
          ];
      const { options, correctOptionIds } = buildOptions(correctText, distractors);

      const prompt = isPredictive
        ? 'A campus assurance platform models six months of streaming RF and uplink telemetry to forecast port exhaustion and flag subtle anomalies before outages occur. Which AI capability is applied?'
        : 'An operator types a plain-English query asking for a draft IOS-XE QoS policy snippet and a plain-language summary of recent BGP flap logs. Which AI capability produces this output?';

      return {
        id: nextDynamicId('ccna-sdn-controller-architectures', 'aiops-predictive-vs-generative'),
        certId: 'ccna-200-301',
        topicId: 'ccna-sdn-controller-architectures',
        sectionId,
        conceptTag: 'Predictive vs Generative AI Ops',
        isDynamic: true,
        scope: 'protocol-mechanics',
        format: 'scenario',
        difficulty: 'Standard',
        prompt,
        options,
        correctOptionIds,
        explanation: isPredictive
          ? 'Predictive AI applies machine-learning models to historical/streaming telemetry to forecast trends, detect baseline anomalies, and anticipate failures.'
          : 'Generative AI synthesizes new natural-language explanations, summaries, or draft CLI/YAML configs; operators must validate outputs before production deployment.',
        commandOrRfcRef: 'CCNA 200-301 v1.1 Domain 6.4 (AI)',
      };
    },
  },
];

// ===========================================================================
// 20. ccna-rest-apis-json-automation (2 templates)
// ===========================================================================
const restApisJsonTemplates: DynamicTemplate[] = [
  {
    variantKey: 'rest-crud-http-status',
    sectionSlots: ['s1', 's2'],
    generate: (sectionId) => {
      const mode = pick(['crud', 'status'] as const);
      if (mode === 'crud') {
        const ops = [
          { crud: 'Create a new VLAN resource', verb: 'POST', status: '201 Created' },
          { crud: 'Read interface operational status', verb: 'GET', status: '200 Success' },
          { crud: 'Replace an entire ACL definition', verb: 'PUT', status: '200 Updated' },
          { crud: 'Partially modify an interface description', verb: 'PATCH', status: '200 Merged' },
          { crud: 'Delete an unused loopback interface', verb: 'DELETE', status: '204 Empty' },
        ];
        const op = pick(ops);
        const others = pickDistinct(
          ops.filter((x) => x.verb !== op.verb),
          3
        ).map((x) => `${x.verb} — ${x.status}`);
        const { options, correctOptionIds } = buildOptions(`${op.verb} — ${op.status}`, others);

        return {
          id: nextDynamicId('ccna-rest-apis-json-automation', 'rest-crud-http-status'),
          certId: 'ccna-200-301',
          topicId: 'ccna-rest-apis-json-automation',
          sectionId,
          conceptTag: 'REST CRUD HTTP Verbs',
          isDynamic: true,
          scope: 'protocol-mechanics',
          format: 'single-choice',
          difficulty: 'Standard',
          prompt: `A RESTCONF automation script needs to "${op.crud}". Which HTTP method and typical success status code align with this CRUD operation?`,
          options,
          correctOptionIds,
          explanation: `REST APIs map Create -> POST (201 Created), Read -> GET (200 OK), full Replace -> PUT (200 OK / 204 No Content), partial Update -> PATCH (200 OK), and Delete -> DELETE (200 OK / 204 No Content).`,
          commandOrRfcRef: 'RFC 9110 / RFC 8040 (RESTCONF)',
        };
      }

      const codes = [
        { code: 'Status Code 401 — Unauthorized', rfcName: '401 Unauthorized', desc: 'API token is expired or authentication credentials are missing' },
        { code: 'Status Code 403 — Forbidden', rfcName: '403 Forbidden', desc: 'credentials are valid, but the account lacks RBAC permission to edit VLANs' },
        { code: 'Status Code 404 — Not Found', rfcName: '404 Not Found', desc: 'the requested URI endpoint path does not exist on the controller' },
        { code: 'Status Code 400 — Bad Request', rfcName: '400 Bad Request', desc: 'the JSON payload contains malformed syntax rejected by the parser' },
        { code: 'Status Code 500 — Internal Error', rfcName: '500 Internal Server Error', desc: 'an unexpected application failure occurred inside the API server' },
      ];
      const sc = pick(codes);
      const distractors = pickDistinct(
        codes.filter((c) => c.code !== sc.code).map((c) => c.code),
        3
      );
      const { options, correctOptionIds } = buildOptions(sc.code, distractors);

      return {
        id: nextDynamicId('ccna-rest-apis-json-automation', 'rest-crud-http-status'),
        certId: 'ccna-200-301',
        topicId: 'ccna-rest-apis-json-automation',
        sectionId,
        conceptTag: 'REST API HTTP Status Codes',
        isDynamic: true,
        scope: 'cli-commands',
        format: 'scenario',
        difficulty: 'Standard',
        prompt: `An automation request fails because ${sc.desc}. Which HTTP status code should the controller return?`,
        options,
        correctOptionIds,
        explanation: `HTTP ${sc.rfcName} specifically signals that ${sc.desc}.`,
        commandOrRfcRef: 'RFC 9110 (HTTP Status Codes)',
      };
    },
  },
  {
    variantKey: 'automation-ansible-terraform-json',
    sectionSlots: ['s3', 's4', 's5'],
    generate: (sectionId) => {
      const cases = [
        {
          tag: 'Ansible vs Puppet vs Chef',
          prompt: 'A network team wants an agentless, push-based configuration management tool using human-readable YAML playbooks over SSH/NETCONF without installing software on switches. Which tool fits?',
          correct: 'Ansible (YAML playbooks)',
          distractors: [
            'Puppet (agent-based pull DSL)',
            'Chef (Ruby cookbook pull agent)',
            'Terraform (stateful HCL IaC)',
          ],
          exp: 'Ansible is agentless, pushes YAML playbooks over SSH/NETCONF/RESTCONF, and runs idempotent tasks. Puppet and Chef traditionally rely on agents and Ruby-based pull models, while Terraform focuses on stateful infrastructure provisioning using HCL.',
          ref: 'CCNA 200-301 v1.1 Domain 6.6',
        },
        {
          tag: 'Terraform IaC Characteristics',
          prompt: 'Which Infrastructure-as-Code tool uses declarative HCL files and tracks deployed cloud resources inside a state file to compute incremental plan/apply changes?',
          correct: 'Terraform (declarative HCL)',
          distractors: [
            'Ansible (agentless YAML push)',
            'Chef (Ruby recipe pull model)',
            'Postman (interactive API client)',
          ],
          exp: 'Terraform defines desired infrastructure declaratively in HashiCorp Configuration Language (HCL) and maintains resource state (`terraform.tfstate`) to preview changes before applying.',
          ref: 'HashiCorp Terraform / CCNA v1.1',
        },
        {
          tag: 'JSON Syntax Error Detection',
          prompt: 'A REST API rejects the JSON payload below with HTTP 400 Bad Request. Which syntax violation causes parsing to fail?',
          cliSnippet: `{\n  "hostname": "edge-sw1",\n  "vlans": [10, 20, 30],\n  "enabled": true,\n}`,
          correct: 'Trailing comma after true',
          distractors: [
            'Boolean true requires double quotes',
            'Integer arrays must wrap strings',
            'Object keys cannot use lowercase',
          ],
          exp: 'RFC 8259 strict JSON prohibits trailing commas after the last key/value pair in an object or array. Unquoted booleans (`true`) and numeric arrays (`[10, 20, 30]`) are completely valid.',
          ref: 'RFC 8259 (JSON Syntax)',
        },
      ];
      const sc = pick(cases);
      const { options, correctOptionIds } = buildOptions(sc.correct, sc.distractors);

      return {
        id: nextDynamicId('ccna-rest-apis-json-automation', 'automation-ansible-terraform-json'),
        certId: 'ccna-200-301',
        topicId: 'ccna-rest-apis-json-automation',
        sectionId,
        conceptTag: sc.tag,
        isDynamic: true,
        scope: 'cli-commands',
        format: sc.cliSnippet ? 'cli-analysis' : 'scenario',
        difficulty: 'Standard',
        prompt: sc.prompt,
        ...(sc.cliSnippet ? { cliSnippet: sc.cliSnippet } : {}),
        options,
        correctOptionIds,
        explanation: sc.exp,
        commandOrRfcRef: sc.ref,
      };
    },
  },
];

// ===========================================================================
// Exported CCNA 200-301 (v1.1) Dynamic Template Registry — all 20 topics
// ===========================================================================
export const CCNA_TOPIC_TEMPLATE_REGISTRY: Record<string, DynamicTemplate[]> = {
  'ccna-network-architectures': networkArchitecturesTemplates,
  'ccna-cabling-interfaces-switching': cablingSwitchingTemplates,
  'ccna-ipv4-subnetting-vlsm': ipv4SubnettingTemplates,
  'ccna-ipv6-addressing': ipv6AddressingTemplates,
  'ccna-wireless-fundamentals': wirelessFundamentalsTemplates,
  'ccna-vlans-trunking': vlansTrunkingTemplates,
  'ccna-cdp-lldp-etherchannel': cdpLldpEtherchannelTemplates,
  'ccna-rstp-spanning-tree': rstpTemplates,
  'ccna-cisco-wireless-wlc': ciscoWirelessWlcTemplates,
  'ccna-routing-table-static': routingTableStaticTemplates,
  'ccna-ospfv2-single-area': ospfv2Templates,
  'ccna-fhrp-redundancy': fhrpTemplates,
  'ccna-nat-pat': natPatTemplates,
  'ccna-dhcp-dns-ntp': dhcpDnsNtpTemplates,
  'ccna-snmp-syslog-qos-mgmt': snmpSyslogQosTemplates,
  'ccna-security-threats-aaa-vpn': securityAaaVpnTemplates,
  'ccna-ipv4-acls': ipv4AclsTemplates,
  'ccna-layer2-wireless-security': l2WirelessSecurityTemplates,
  'ccna-sdn-controller-architectures': sdnControllerTemplates,
  'ccna-rest-apis-json-automation': restApisJsonTemplates,
};
