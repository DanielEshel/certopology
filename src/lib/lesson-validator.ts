import type {
  EquipmentInteractionDiagram,
  PacketHeaderDiagram,
  StudyLesson,
  StudySection,
  Topic,
} from '@/types/curriculum';

export interface LessonValidationIssue {
  severity: 'error' | 'warning';
  topicId: string;
  location: string;
  rule: string;
  message: string;
}

export interface TopicValidationSummary {
  topicId: string;
  blueprintCode: string;
  parts: number;
  lessons: number;
  headerDiagrams: number;
  equipmentDiagrams: number;
  errors: LessonValidationIssue[];
  warnings: LessonValidationIssue[];
  valid: boolean;
}

export interface BatchValidationResult {
  valid: boolean;
  topics: TopicValidationSummary[];
  errors: LessonValidationIssue[];
  warnings: LessonValidationIssue[];
}

export const KNOWN_ACRONYMS = new Set([
  'OSPF', 'OSPFV2', 'OSPFV3', 'EIGRP', 'DUAL', 'DMVPN', 'NHRP', 'FVRF', 'IVRF',
  'MPLS', 'MPBGP', 'VPNV4', 'VPNV6', 'L3VPN', 'L2VPN', 'EVPN', 'VPLS', 'IGRP',
  'ISIS', 'RIPV1', 'RIPV2', 'RIPNG', 'LSDB', 'ASBR', 'DROTHER', 'LSA', 'LSAS',
  'LSACK', 'LSR', 'LSU', 'DBD', 'NBMA', 'P2MP', 'NSSA', 'VLSM', 'CIDR', 'ECMP',
  'LPM', 'CEF', 'FIB', 'RIB', 'LIB', 'LFIB', 'TCAM', 'ASIC', 'DRAM', 'NVRAM',
  'VLAN', 'SVI', 'VTP', 'STP', 'RSTP', 'MSTP', 'LACP', 'PAGP', 'UDLD', 'HSRP',
  'VRRP', 'GLBP', 'DHCP', 'DHCPV4', 'DHCPV6', 'SLAAC', 'DORA', 'ICMP', 'ICMPV6',
  'IGMP', 'MLD', 'PIM', 'MSDP', 'GRE', 'MGRE', 'IPSEC', 'ISAKMP', 'IKEV1',
  'IKEV2', 'HMAC', 'SHA1', 'SHA2', 'SHA256', 'SHA384', 'SHA512', 'AES', 'DES',
  '3DES', 'RSA', 'ECDSA', 'ECDH', 'PKCS', 'X509', 'TACACS', 'RADIUS', 'LDAP',
  'SAML', 'OAUTH', 'RBAC', 'EXEC', 'PRIV', 'LINE', 'VTY', 'AUX', 'HTTP', 'HTTPS',
  'TFTP', 'SFTP', 'FTPS', 'SCP', 'SSHV1', 'SSHV2', 'SNMP', 'SNMPV1', 'SNMPV2C',
  'SNMPV3', 'VACM', 'OID', 'MIB', 'SYSLOG', 'NTPV3', 'NTPV4', 'IPFIX', 'SPAN',
  'RSPAN', 'ERSPAN', 'EPC', 'IP SLA', 'IPSLA', 'MQC', 'COPP', 'URPF', 'GTSM',
  'TTLS', 'SEND', 'CGA', 'DAD', 'ND', 'NDP', 'FHS', 'RAGUARD', 'SAVI', 'IEEE',
  'IETF', 'RFC', 'RFCS', 'ANSI', 'ASCII', 'IANA', 'ARIN', 'RIPE', 'APNIC',
  'CISCO', 'IOSXE', 'NXOS', 'ENARSI', 'ENCOR', 'CCNP', 'CCNA', 'CCIE', 'JSON',
  'YAML', 'XML', 'HTML', 'REST', 'GRPC', 'NETCONF', 'RESTCONF', 'YANG', 'IPV4',
  'IPV6', 'IP', 'TCP', 'UDP', 'SCTP', 'ARP', 'RARP', 'NAT', 'PAT', 'CGNAT',
  'DNS', 'MDNS', 'SMTP', 'IMAP', 'POP3', 'BGP4', 'IBGP', 'EBGP', 'NLRI', 'AFI',
  'SAFI', 'RD', 'RT', 'SOO', 'AS_PATH', 'LOCAL_PREF', 'NEXT_HOP', 'ATOMIC_AGGREGATE',
  'AGGREGATOR', 'ORIGINATOR_ID', 'CLUSTER_LIST', 'MP_REACH_NLRI', 'MP_UNREACH_NLRI',
  'AS_TRANS', 'AS_SET', 'AS_SEQUENCE', 'MED', 'IGP', 'EGP', 'INCOMPLETE',
  'EXSTART', 'EXCHANGE', 'LOADING', 'FULL', 'INIT', '2WAY', 'DOWN', 'ATTEMPT',
  'IDLE', 'CONNECT', 'ACTIVE', 'OPENSENT', 'OPENCONFIRM', 'ESTABLISHED',
  'OPEN', 'KEEPALIVE', 'UPDATE', 'NOTIFICATION', 'REFRESH', 'HELLO',
  'NULL', 'NULL0', 'LOOPBACK', 'BPSK', 'QPSK', 'TPID', 'DEI', 'PCP', 'VID',
  'DSCP', 'TOS', 'ECN', 'DF', 'MF', 'TTL', 'MTU', 'MSS', 'PMTU', 'PMTUD',
  'HDLC', 'PPP', 'PPPOE', 'L2TP', 'L2TPV3', 'VXLAN', 'GENEVE', 'TRILL',
  'MAC', 'OUI', 'EUI', 'EUI64', 'DUID', 'IAID', 'IA_NA', 'IA_TA', 'IA_PD',
  'GIADDR', 'CIADDR', 'YIADDR', 'SIADDR', 'CHADDR', 'BOOTP', 'T1', 'T2',
  'TLV', 'TLVS', 'AVP', 'AVPS', 'VSA', 'VSAS', 'CHAP', 'PAP', 'MSCHAP',
  'USM', 'PDU', 'PDUS', 'STRATUM', 'UTC', 'TAI', 'UUID', 'GUID',
  'ACL', 'ACLS', 'PBR', 'SIA', 'RTP', 'FD', 'AD', 'FA', 'DR', 'BDR',
  'ABR', 'LSR', 'LER', 'PHP', 'LDP', 'TDP', 'RSVP', 'FEC', 'LSP', 'LSPS',
  'VRF', 'VRFS', 'PE', 'CE', 'P', 'RR', 'RRS', 'AS', 'ASN', 'ASNS', 'RID',
  'CPU', 'RAM', 'WAN', 'LAN', 'MAN', 'SOHO', 'VPN', 'VPNS', 'GRE', 'DMZ',
  'AAA', 'SSH', 'NTP', 'EEM', 'PCAP', 'BFD', 'CIR', 'PIR', 'QOS', 'PHB',
  'SDWAN', 'SDA', 'LISP', 'SGT', 'CTS', 'ISE', 'DNAC', 'WLC', 'CAPWAP',
  // CCNA 200-301 v1.1 domain acronyms
  'DTLS', 'WLAN', 'WLANS', 'SSID', 'BSSID', 'ESSID', 'UPOE', 'LLDP',
  'LLDPDU', 'LACPDU', 'APIPA', 'SIEM', 'MLAG', 'NGFW', 'BPDU', 'BPDUS', 'PVST',
  'ROAS', 'CDPV2', 'VLANs', 'VLANS', 'SVIS', 'FHRP', 'HSRPV1', 'HSRPV2', 'VRRPV2',
  'VRRPV3', 'GLBP', 'CSMA', 'OFDMA', 'MIMO', 'RSSI', 'EIRP', 'UNII',
  'WLCS', 'LWAPP', 'SGTS', 'RLOC', 'CRUD', 'HCL',
  'API', 'APIS', 'RESTFUL', 'URIS', 'HTTP1', 'TLS1', 'DDOS', 'MITM',
  'MFA', 'SSO', 'WPA', 'WPA2', 'WPA3', 'TKIP', 'CCMP', 'GCMP', 'SAE', 'PMF',
  'EAP', 'EAPOL', 'DAI', 'CS', 'AF', 'EF', 'LLQ', 'CBWFQ', 'WRED',
  'PRI', 'CRC', 'FCS', 'SFD', 'MDIX', 'SMF', 'MMF', 'SFP', 'QSFP', 'CAM',
  'CWR', 'ECE', 'URG', 'ACK', 'PSH', 'RST', 'SYN', 'FIN', 'GUA', 'ULA', 'LLA',
  'SLLAO', 'TLLAO', 'SDN', 'NBI', 'SBI', 'VNI', 'VNIS', 'GPO', 'RAG', 'LLM',
  'ML', 'AI', 'OPS', 'NETOPS', 'AIOPS', 'IAC',
  'FSPL', 'ETSI', 'DSSS', 'OFDM', 'IBSS', 'FDDI', 'SNAP', 'TPMR', 'SSTP',
  'PVID', 'SPOF', 'GARP', 'CGMP', 'MHSRP', 'NAPT', 'DNSSEC', 'EDNS0', 'FIFO',
  'CCTV', 'HVAC', 'PBKDF2', 'FIDO2', 'TOTP', 'CNSA', 'NIST', 'HTDB', 'SGACL',
  'CRLF', 'HATEOAS', 'IDEMPOTENT', 'SOAP', 'HTTPAPI',
]);

const HYPE_PATTERN = /\b(crucially|game-?changer|super important|must-know trap|exam-critical trap)\b/i;

function stripBackticks(text: string): string {
  return text.replace(/`[^`]*`/g, ' ');
}

function checkProseText(
  text: string,
  topicId: string,
  location: string,
  errors: LessonValidationIssue[],
  warnings: LessonValidationIssue[]
) {
  if (text.length > 900) {
    errors.push({
      severity: 'error',
      topicId,
      location,
      rule: 'paragraph-length',
      message: `${location}: paragraph/text exceeds 900 chars (${text.length} chars)`,
    });
  }

  if (text.includes('${')) {
    errors.push({
      severity: 'error',
      topicId,
      location,
      rule: 'template-literal-syntax',
      message: `${location}: contains "\${" interpolation syntax`,
    });
  }

  const plain = stripBackticks(text);

  if (/(?:^|[^!])!(?:\s|$)/.test(plain) || /[a-zA-Z0-9)\]"']!/.test(plain)) {
    errors.push({
      severity: 'error',
      topicId,
      location,
      rule: 'no-exclamation',
      message: `${location}: contains '!' outside code spans`,
    });
  }

  const hypeMatch = plain.match(HYPE_PATTERN);
  if (hypeMatch) {
    warnings.push({
      severity: 'warning',
      topicId,
      location,
      rule: 'plain-technical-tone',
      message: `${location}: contains hype phrase "${hypeMatch[0]}"`,
    });
  }

  const words = plain.match(/\b[A-Z][A-Z0-9_]{3,}\b/g) ?? [];
  for (const w of words) {
    if (/^0X[0-9A-F]+$/.test(w)) continue;
    if (!KNOWN_ACRONYMS.has(w)) {
      warnings.push({
        severity: 'warning',
        topicId,
        location,
        rule: 'no-all-caps-emphasis',
        message: `${location}: ALL-CAPS word "${w}"`,
      });
    }
  }
}

function checkHeaderDiagram(
  diagram: PacketHeaderDiagram,
  location: string,
  topicId: string,
  seenDiagramIds: Map<string, string>,
  errors: LessonValidationIssue[],
  warnings: LessonValidationIssue[]
) {
  if (!diagram.id || !diagram.id.trim()) {
    errors.push({
      severity: 'error',
      topicId,
      location,
      rule: 'diagram-id',
      message: `${location}: headerDiagram missing id`,
    });
  } else {
    const prev = seenDiagramIds.get(diagram.id);
    if (prev) {
      errors.push({
        severity: 'error',
        topicId,
        location,
        rule: 'unique-diagram-id',
        message: `${location}: duplicate diagram id "${diagram.id}" (already in ${prev})`,
      });
    } else {
      seenDiagramIds.set(diagram.id, `${topicId} (${location})`);
    }
  }

  if (!diagram.encapsulationStack || diagram.encapsulationStack.length === 0) {
    warnings.push({
      severity: 'warning',
      topicId,
      location,
      rule: 'header-encap-stack',
      message: `${location} (${diagram.id}): headerDiagram has empty encapsulationStack`,
    });
  }

  if (!diagram.fields || diagram.fields.length < 2) {
    errors.push({
      severity: 'error',
      topicId,
      location,
      rule: 'header-fields-min',
      message: `${location} (${diagram.id}): headerDiagram has <2 fields`,
    });
    return;
  }

  diagram.fields.forEach((field, idx) => {
    if (!field.bits || !field.bits.trim()) {
      errors.push({
        severity: 'error',
        topicId,
        location: `${location}.fields[${idx}]`,
        rule: 'header-field-bits',
        message: `${location} (${diagram.id}) field[${idx}] "${field.name}": missing bits`,
      });
    }
    if (!field.description || !field.description.trim()) {
      errors.push({
        severity: 'error',
        topicId,
        location: `${location}.fields[${idx}]`,
        rule: 'header-field-description',
        message: `${location} (${diagram.id}) field[${idx}] "${field.name}": missing description`,
      });
    }
    if (!field.offset || !field.offset.trim()) {
      warnings.push({
        severity: 'warning',
        topicId,
        location: `${location}.fields[${idx}]`,
        rule: 'header-field-offset',
        message: `${location} (${diagram.id}) field[${idx}] "${field.name}": missing offset`,
      });
    }
  });
}

function checkEquipmentDiagram(
  diagram: EquipmentInteractionDiagram,
  location: string,
  topicId: string,
  seenDiagramIds: Map<string, string>,
  errors: LessonValidationIssue[],
  warnings: LessonValidationIssue[]
) {
  if (!diagram.id || !diagram.id.trim()) {
    errors.push({
      severity: 'error',
      topicId,
      location,
      rule: 'diagram-id',
      message: `${location}: equipmentDiagram missing id`,
    });
  } else {
    const prev = seenDiagramIds.get(diagram.id);
    if (prev) {
      errors.push({
        severity: 'error',
        topicId,
        location,
        rule: 'unique-diagram-id',
        message: `${location}: duplicate diagram id "${diagram.id}" (already in ${prev})`,
      });
    } else {
      seenDiagramIds.set(diagram.id, `${topicId} (${location})`);
    }
  }

  if (!diagram.nodes || diagram.nodes.length < 2) {
    errors.push({
      severity: 'error',
      topicId,
      location,
      rule: 'equipment-nodes-min',
      message: `${location} (${diagram.id}): equipmentDiagram has <2 nodes`,
    });
    return;
  }

  const nodeIds = new Set<string>();
  for (const node of diagram.nodes) {
    if (nodeIds.has(node.id)) {
      errors.push({
        severity: 'error',
        topicId,
        location,
        rule: 'equipment-unique-node-id',
        message: `${location} (${diagram.id}): duplicate equipment node id "${node.id}"`,
      });
    }
    nodeIds.add(node.id);
  }

  diagram.links.forEach((link, idx) => {
    if (!nodeIds.has(link.fromId)) {
      errors.push({
        severity: 'error',
        topicId,
        location: `${location}.links[${idx}]`,
        rule: 'equipment-link-ref',
        message: `${location} (${diagram.id}): link[${idx}] references unknown fromId "${link.fromId}"`,
      });
    }
    if (!nodeIds.has(link.toId)) {
      errors.push({
        severity: 'error',
        topicId,
        location: `${location}.links[${idx}]`,
        rule: 'equipment-link-ref',
        message: `${location} (${diagram.id}): link[${idx}] references unknown toId "${link.toId}"`,
      });
    }
  });

  // Check pairwise overlap in ProtocolDiagrams.tsx SVG viewport (680x260, box 132x54)
  const SVG_W = 680;
  const SVG_H = 260;
  const BOX_W = 132;
  const BOX_H = 54;
  const isPercentSpace = diagram.nodes.every(
    (n) => n.x >= 0 && n.x <= 100 && n.y >= 0 && n.y <= 100
  );
  const pts = diagram.nodes.map((n) => ({
    id: n.id,
    cx: Math.max(BOX_W / 2 + 8, Math.min(SVG_W - BOX_W / 2 - 8, isPercentSpace ? (n.x / 100) * SVG_W : n.x)),
    cy: Math.max(BOX_H / 2 + 10, Math.min(SVG_H - BOX_H / 2 - 10, isPercentSpace ? (n.y / 100) * SVG_H : n.y)),
  }));

  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      if (
        Math.abs(pts[i].cx - pts[j].cx) < BOX_W - 2 &&
        Math.abs(pts[i].cy - pts[j].cy) < BOX_H - 2
      ) {
        warnings.push({
          severity: 'warning',
          topicId,
          location,
          rule: 'equipment-node-overlap',
          message: `${location} (${diagram.id}): equipment nodes "${pts[i].id}" and "${pts[j].id}" overlap in SVG canvas`,
        });
      }
    }
  }
}

export function validateTopics(topics: Topic[]): BatchValidationResult {
  const seenLessonIds = new Map<string, string>();
  const seenDiagramIds = new Map<string, string>();
  const allErrors: LessonValidationIssue[] = [];
  const allWarnings: LessonValidationIssue[] = [];
  const summaries: TopicValidationSummary[] = [];

  for (const topic of topics) {
    const topicErrors: LessonValidationIssue[] = [];
    const topicWarnings: LessonValidationIssue[] = [];
    let lessonCount = 0;
    let headerDiagramCount = 0;
    let equipmentDiagramCount = 0;

    if (!topic.id || !topic.id.trim()) {
      topicErrors.push({
        severity: 'error',
        topicId: topic.id || '(missing)',
        location: 'topic.id',
        rule: 'topic-id',
        message: 'Topic is missing required `id`.',
      });
    }

    if (!topic.title || !topic.title.trim()) {
      topicErrors.push({
        severity: 'error',
        topicId: topic.id,
        location: 'topic.title',
        rule: 'topic-title',
        message: `${topic.id}: missing required title`,
      });
    }

    if (!topic.sections || topic.sections.length === 0) {
      topicErrors.push({
        severity: 'error',
        topicId: topic.id,
        location: 'topic.sections',
        rule: 'parts-non-empty',
        message: `${topic.id}: has 0 parts`,
      });
    } else {
      if (topic.sections.length < 4 || topic.sections.length > 8) {
        topicWarnings.push({
          severity: 'warning',
          topicId: topic.id,
          location: 'topic.sections',
          rule: 'parts-count-range',
          message: `${topic.id}: has ${topic.sections.length} parts (recommended 4–8)`,
        });
      }

      const lastIdx = topic.sections.length - 1;
      const lastPart = topic.sections[lastIdx];
      if (!/troubleshoot|failure/i.test(lastPart.heading)) {
        topicWarnings.push({
          severity: 'warning',
          topicId: topic.id,
          location: lastPart.id || `sections[${lastIdx}]`,
          rule: 'troubleshooting-last',
          message: `${topic.id}: final part "${lastPart.heading}" should be "Troubleshooting & Failure Modes"`,
        });
      }

      topic.sections.forEach((part, partIdx) => {
        const expectedPartId = `${topic.id}-s${partIdx + 1}`;
        const partIdRegex = new RegExp(`^${topic.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-s\\d+$`);
        if (!partIdRegex.test(part.id) || part.id !== expectedPartId) {
          topicErrors.push({
            severity: 'error',
            topicId: topic.id,
            location: `sections[${partIdx}].id`,
            rule: 'sequential-part-id',
            message: `${topic.id} part[${partIdx}]: id "${part.id}" does not match sequential "${expectedPartId}"`,
          });
        }

        if (part.edgeCases && part.edgeCases.length > 0 && partIdx !== lastIdx) {
          topicErrors.push({
            severity: 'error',
            topicId: topic.id,
            location: `${part.id}.edgeCases`,
            rule: 'edge-cases-final-part-only',
            message: `${part.id}: edgeCases are only allowed in the final Troubleshooting part`,
          });
        }

        if (partIdx === lastIdx) {
          const edgeCount = part.edgeCases?.length ?? 0;
          if (edgeCount > 0 && (edgeCount < 3 || edgeCount > 8)) {
            topicWarnings.push({
              severity: 'warning',
              topicId: topic.id,
              location: `${part.id}.edgeCases`,
              rule: 'edge-cases-range',
              message: `${part.id}: has ${edgeCount} edgeCases (recommended 3–8)`,
            });
          }
        }

        (part.content ?? []).forEach((p, pIdx) => {
          checkProseText(p, topic.id, `${part.id}.content[${pIdx}]`, topicErrors, topicWarnings);
        });

        if (part.headerDiagram) {
          headerDiagramCount += 1;
          checkHeaderDiagram(
            part.headerDiagram,
            `${part.id}.headerDiagram`,
            topic.id,
            seenDiagramIds,
            topicErrors,
            topicWarnings
          );
        }

        if (part.equipmentDiagram) {
          equipmentDiagramCount += 1;
          checkEquipmentDiagram(
            part.equipmentDiagram,
            `${part.id}.equipmentDiagram`,
            topic.id,
            seenDiagramIds,
            topicErrors,
            topicWarnings
          );
        }

        const lessons = part.lessons ?? [];
        if (lessons.length < 2) {
          topicErrors.push({
            severity: 'error',
            topicId: topic.id,
            location: `${part.id}.lessons`,
            rule: 'lessons-per-part-min',
            message: `${part.id} ("${part.heading}"): has ${lessons.length} lessons (requires >=2)`,
          });
        } else if (lessons.length > 8) {
          topicWarnings.push({
            severity: 'warning',
            topicId: topic.id,
            location: `${part.id}.lessons`,
            rule: 'lessons-per-part-max',
            message: `${part.id} ("${part.heading}"): has ${lessons.length} lessons (recommended 2–8)`,
          });
        }

        lessons.forEach((lesson, lIdx) => {
          lessonCount += 1;
          if (!lesson.id.startsWith(`${part.id}-`)) {
            topicErrors.push({
              severity: 'error',
              topicId: topic.id,
              location: `${part.id}.lessons[${lIdx}].id`,
              rule: 'lesson-id-prefix',
              message: `${part.id} lesson[${lIdx}]: id "${lesson.id}" is not prefixed by "${part.id}-"`,
            });
          }
          const prevLesson = seenLessonIds.get(lesson.id);
          if (prevLesson) {
            topicErrors.push({
              severity: 'error',
              topicId: topic.id,
              location: `${part.id}.lessons[${lIdx}].id`,
              rule: 'unique-lesson-id',
              message: `${part.id}: duplicate lesson id "${lesson.id}" (already in ${prevLesson})`,
            });
          } else {
            seenLessonIds.set(lesson.id, topic.id);
          }

          if (!lesson.content || lesson.content.length === 0) {
            topicErrors.push({
              severity: 'error',
              topicId: topic.id,
              location: `${lesson.id}.content`,
              rule: 'lesson-content-non-empty',
              message: `${lesson.id}: empty content`,
            });
          } else {
            lesson.content.forEach((p, pIdx) => {
              if (!p.trim()) {
                topicErrors.push({
                  severity: 'error',
                  topicId: topic.id,
                  location: `${lesson.id}.content[${pIdx}]`,
                  rule: 'lesson-blank-paragraph',
                  message: `${lesson.id}.content[${pIdx}]: blank paragraph`,
                });
              } else {
                checkProseText(p, topic.id, `${lesson.id}.content[${pIdx}]`, topicErrors, topicWarnings);
              }
            });
          }

          lesson.sequence?.forEach((step, sIdx) => {
            checkProseText(
              step.detail,
              topic.id,
              `${lesson.id}.sequence[${sIdx}]`,
              topicErrors,
              topicWarnings
            );
          });

          lesson.headerDiagrams?.forEach((diag, dIdx) => {
            headerDiagramCount += 1;
            checkHeaderDiagram(
              diag,
              `${lesson.id}.headerDiagrams[${dIdx}]`,
              topic.id,
              seenDiagramIds,
              topicErrors,
              topicWarnings
            );
          });
        });
      });

      if (equipmentDiagramCount === 0) {
        topicWarnings.push({
          severity: 'warning',
          topicId: topic.id,
          location: 'topic.sections',
          rule: 'equipment-diagram-recommended',
          message: `${topic.id}: no equipmentDiagram found (1 per topic recommended)`,
        });
      }
    }

    summaries.push({
      topicId: topic.id,
      blueprintCode: topic.blueprintCode,
      parts: topic.sections?.length ?? 0,
      lessons: lessonCount,
      headerDiagrams: headerDiagramCount,
      equipmentDiagrams: equipmentDiagramCount,
      errors: topicErrors,
      warnings: topicWarnings,
      valid: topicErrors.length === 0,
    });
    allErrors.push(...topicErrors);
    allWarnings.push(...topicWarnings);
  }

  return {
    valid: allErrors.length === 0,
    topics: summaries,
    errors: allErrors,
    warnings: allWarnings,
  };
}

export function validateTopic(topic: Topic): TopicValidationSummary {
  const result = validateTopics([topic]);
  return result.topics[0];
}

/**
 * Validates a standalone Lesson or Part expansion draft using the same QA rules
 * applied to full Topics.
 */
export function validateExpansionDraft(input: {
  targetTopicId: string;
  targetPartId: string;
  expansionKind: 'add-lesson' | 'add-part';
  lesson?: StudyLesson;
  part?: StudySection;
}): TopicValidationSummary {
  const errors: LessonValidationIssue[] = [];
  const warnings: LessonValidationIssue[] = [];
  const seenDiagramIds = new Map<string, string>();
  const topicId = input.targetTopicId || '(missing-topic)';
  let parts = 0;
  let lessons = 0;
  let headerDiagrams = 0;
  let equipmentDiagrams = 0;

  const validateSingleLesson = (lesson: StudyLesson, partId: string) => {
    lessons += 1;
    if (!lesson.heading || !lesson.heading.trim()) {
      errors.push({
        severity: 'error',
        topicId,
        location: `${lesson.id}.heading`,
        rule: 'lesson-heading',
        message: `${lesson.id}: missing required lesson heading`,
      });
    }
    if (!lesson.id.startsWith(`${partId}-`)) {
      warnings.push({
        severity: 'warning',
        topicId,
        location: `${lesson.id}.id`,
        rule: 'lesson-id-prefix',
        message: `${lesson.id}: recommended to start with "${partId}-"`,
      });
    }
    if (!lesson.content || lesson.content.length === 0) {
      errors.push({
        severity: 'error',
        topicId,
        location: `${lesson.id}.content`,
        rule: 'lesson-content-non-empty',
        message: `${lesson.id}: empty content`,
      });
    } else {
      lesson.content.forEach((p, idx) => {
        if (!p.trim()) {
          errors.push({
            severity: 'error',
            topicId,
            location: `${lesson.id}.content[${idx}]`,
            rule: 'lesson-blank-paragraph',
            message: `${lesson.id}.content[${idx}]: blank paragraph`,
          });
        } else {
          checkProseText(p, topicId, `${lesson.id}.content[${idx}]`, errors, warnings);
        }
      });
    }
    lesson.sequence?.forEach((step, sIdx) => {
      checkProseText(step.detail, topicId, `${lesson.id}.sequence[${sIdx}]`, errors, warnings);
    });
    lesson.headerDiagrams?.forEach((diag, dIdx) => {
      headerDiagrams += 1;
      checkHeaderDiagram(
        diag,
        `${lesson.id}.headerDiagrams[${dIdx}]`,
        topicId,
        seenDiagramIds,
        errors,
        warnings
      );
    });
  };

  if (input.expansionKind === 'add-part' && input.part) {
    const part = input.part;
    parts = 1;
    if (!part.heading || !part.heading.trim()) {
      errors.push({
        severity: 'error',
        topicId,
        location: `${part.id}.heading`,
        rule: 'part-heading',
        message: `${part.id}: missing required part heading`,
      });
    }
    if (part.edgeCases && part.edgeCases.length > 0 && !/troubleshoot|failure/i.test(part.heading)) {
      errors.push({
        severity: 'error',
        topicId,
        location: `${part.id}.edgeCases`,
        rule: 'edge-cases-final-part-only',
        message: `${part.id}: edgeCases are only allowed in the final Troubleshooting part`,
      });
    }
    (part.content ?? []).forEach((p, idx) => {
      checkProseText(p, topicId, `${part.id}.content[${idx}]`, errors, warnings);
    });
    if (part.headerDiagram) {
      headerDiagrams += 1;
      checkHeaderDiagram(
        part.headerDiagram,
        `${part.id}.headerDiagram`,
        topicId,
        seenDiagramIds,
        errors,
        warnings
      );
    }
    if (part.equipmentDiagram) {
      equipmentDiagrams += 1;
      checkEquipmentDiagram(
        part.equipmentDiagram,
        `${part.id}.equipmentDiagram`,
        topicId,
        seenDiagramIds,
        errors,
        warnings
      );
    }
    const partLessons = part.lessons ?? [];
    if (partLessons.length < 2) {
      errors.push({
        severity: 'error',
        topicId,
        location: `${part.id}.lessons`,
        rule: 'lessons-per-part-min',
        message: `${part.id} ("${part.heading}"): has ${partLessons.length} lessons (requires >=2)`,
      });
    }
    for (const l of partLessons) {
      validateSingleLesson(l, part.id);
    }
  } else if (input.lesson) {
    validateSingleLesson(input.lesson, input.targetPartId);
  } else {
    errors.push({
      severity: 'error',
      topicId,
      location: 'expansion',
      rule: 'expansion-payload',
      message: 'Expansion draft is missing both `lesson` and `part` payloads.',
    });
  }

  return {
    topicId,
    blueprintCode: input.expansionKind === 'add-part' ? 'PART+' : 'LESSON+',
    parts,
    lessons,
    headerDiagrams,
    equipmentDiagrams,
    errors,
    warnings,
    valid: errors.length === 0,
  };
}
