# Certopology Instant Exam-Style Troubleshooting Lab Specification (`.orchestrator/TS_LAB_SPEC.md`)

> Compact context contract for Phase 1A, Phase 2, and Phase 3 subagents.
> DO NOT read the full repository; use ONLY this file, your assigned golden topology file(s), and your assigned batch slice from `.orchestrator/COVERAGE_MATRIX.json`.

---

## 1. Repository Audit Summary

### Study Mode Labs (UNTOUCHED — `labType: 'build'`)
- Types: `src/types/lab.ts` (`LabTopologyPlan`, optional `labType?: LabType`)
- Plans: `src/data/ccna/lab-topologies*.ts`, `src/data/enarsi/lab-topologies*.ts`
- UI: `src/components/lab/DynamicLabBuilder.tsx`, `src/components/lab/SubjectLabView.tsx`, `src/components/lab/LabTopologyPlanner.tsx`
- Routes: `/lab`, `/certs/[certId]/lab-builder`, SubjectWorkspace `lab` tab

### Quiz & Exam Simulation (Refactored in Phase 4)
- Runner: `src/components/quiz/ScopedQuizRunner.tsx`
- Setup / Results: `src/components/quiz/FullExamSetupPanel.tsx`, `src/components/quiz/FullExamResultsPanel.tsx`
- Engine / Presets: `src/lib/quiz-engine.ts`, `src/data/exam-simulation.ts`
- Attempt Persistence: `src/lib/store.tsx` (`firestore.rules` `userProgress/{uid}` uses strict top-level key allowlists; NO new top-level fields allowed — store lab summaries inside `QuizAttemptSummary.labResults` and recent lab IDs in `recentQuestionIdsByKey['${certId}:ts-labs']`).

### GNS3 Bridge v4 (Read-Only Compatibility — Do NOT change extension protocol)
- Hook: `src/lib/gns3/useGns3Bridge.ts`
- Protocol: `src/lib/gns3/protocol.ts` (`BRIDGE_PROTOCOL_VERSION = 4`)
- Existing actions usable for pre-warm: `checkConnection`, `listTemplates`, `deployLab`, `probeNodes`, `pushConfig`, `gradeLab`, `openProjectTab`, `teardownLab`, `checkProject`
- Helpers: `src/lib/gns3/labManifest.ts`, `src/lib/gns3/templateClassifier.ts`, `src/lib/gns3/dialectAdapter.ts`, `src/lib/gns3/configAndGrading.ts`

---

## 2. Active Certification Tracks & Complete 40-Topic Inventory

> Inactive tracks (no topics yet): `ccnp-encor` (`preview`), `ccie-ei` (`planned`), `jncis-ent` (`planned`), `aws-ans` (`planned`).

### CCNA (`ccna-200-301`) — 20 Topics
- **D1 Network Fundamentals:**
  - `ccna-network-architectures` (1.1)
  - `ccna-cabling-interfaces-switching` (1.2)
  - `ccna-ipv4-subnetting-vlsm` (1.3)
  - `ccna-ipv6-addressing` (1.4)
  - `ccna-wireless-fundamentals` (1.5)
- **D2 Network Access:**
  - `ccna-vlans-trunking` (2.1)
  - `ccna-cdp-lldp-etherchannel` (2.2)
  - `ccna-rstp-spanning-tree` (2.3)
  - `ccna-cisco-wireless-wlc` (2.4)
- **D3 IP Connectivity:**
  - `ccna-routing-table-static` (3.1)
  - `ccna-ospfv2-single-area` (3.2)
  - `ccna-fhrp-redundancy` (3.3)
- **D4 IP Services:**
  - `ccna-nat-pat` (4.1)
  - `ccna-dhcp-dns-ntp` (4.2)
  - `ccna-snmp-syslog-qos-mgmt` (4.3)
- **D5 Security Fundamentals:**
  - `ccna-security-threats-aaa-vpn` (5.1)
  - `ccna-ipv4-acls` (5.2)
  - `ccna-layer2-wireless-security` (5.3)
- **D6 Automation & Programmability:**
  - `ccna-sdn-controller-architectures` (6.1)
  - `ccna-rest-apis-json-automation` (6.2)

### CCNP ENARSI (`ccnp-enarsi`) — 20 Topics
- **D1 Layer 3 Technologies:**
  - `ad-route-selection` (1.1)
  - `route-maps-pbr` (1.2)
  - `loop-prevention` (1.3)
  - `route-redistribution` (1.4)
  - `route-summarization` (1.5)
  - `eigrp-advanced` (1.6)
  - `ospf-advanced` (1.7)
  - `bgp-advanced` (1.8)
  - `vrf-lite` (1.9)
  - `bfd-operations` (1.10)
- **D2 VPN Technologies:**
  - `mpls-operations` (2.1)
  - `mpls-l3vpn` (2.2)
  - `dmvpn-architecture` (2.3)
- **D3 Infrastructure Security:**
  - `device-access-aaa` (3.1)
  - `router-security-copp-urpf` (3.2)
  - `ipv6-first-hop-security` (3.3)
- **D4 Infrastructure Services:**
  - `device-management` (4.1)
  - `dhcp-ipv4-ipv6` (4.2)
  - `network-assurance-troubleshooting` (4.3)
  - `catalyst-center-assurance` (4.4)

---

## 3. Canonical 8 Golden Base Topologies (Exact IDs & Devices)

All Golden Topologies live in `src/data/troubleshooting/golden/<id>.ts` and use relative imports (`../../../types/troubleshooting-lab`).

1. **`golden-campus-l2`** — Devices: `DSW1`, `DSW2`, `ASW1`, `WLC1`, `R1`
   - Covers: VLANs 10/20/30/99, 802.1Q trunks, LACP Port-channel1/2, Rapid-PVST+, HSRP VIPs, Port-Security, DHCP Snooping, DAI, IPv6 RA/DHCPv6 Guard, PoE/AP uplink, WLC WLAN/CAPWAP.
2. **`golden-branch-services`** — Devices: `R1`, `R2`, `ISP1`, `SW1`
   - Covers: VLSM addressing, static/floating static routes, NAT/PAT overload, DHCP server & relay, DNS/NTP, standard/extended IPv4 ACLs, SNMPv3/Syslog/SSH/QoS.
3. **`golden-ospf-enterprise`** — Devices: `R1`, `R2`, `R3`, `R4`
   - Covers: Multi-area OSPFv2 (Areas 0, 10, 20), OSPFv3 IPv6, point-to-point/broadcast network types, BFD, authentication, stub/NSSA, ABR summarization.
4. **`golden-eigrp-redist`** — Devices: `R1`, `R2`, `R3`, `R4`, `R5`
   - Covers: OSPF Area 0 + EIGRP Named Mode AS 100 + EIGRP Classic/Stub, dual-ASBR mutual tag-based redistribution with loop prevention, summarization, AD tuning, PBR route-map.
5. **`golden-bgp-dualhomed`** — Devices: `R1`, `R2`, `R3`, `ISP1`, `ISP2`
   - Covers: Enterprise AS 65100 dual-homed to ISP1 (AS 65001) & ISP2 (AS 65002), iBGP Loopback0 peering via RR `R3`, `next-hop-self`, `local-preference`, MED, AS-path prepend, prefix-list/route-map filtering.
6. **`golden-mpls-vrf`** — Devices: `CE1`, `PE1`, `P1`, `PE2`, `CE2`
   - Covers: MPLS LDP core, MP-BGP VPNv4 between PE1/PE2, VRFs `CUST-A` & `CUST-B` with RD/RT import/export, OSPF/eBGP PE-CE, VRF-Lite leaking.
7. **`golden-dmvpn-sec`** — Devices: `HUB1`, `SPOKE1`, `SPOKE2`, `INET`
   - Covers: DMVPN Phase 2/3 mGRE `Tunnel0`, NHRP, EIGRP/OSPF over Tunnel0, IKEv2/IPsec protection profile, TACACS+/RADIUS AAA, CoPP control-plane policy, uRPF, ACLs.
8. **`golden-assurance-auto`** — Devices: `R1`, `R2`, `SW1`, `NMS1`
   - Covers: SSHv2, SNMPv3, Syslog, NTP, DHCPv4/v6 & SLAAC, IP SLA + Object Tracking, Flexible NetFlow, Model-Driven Telemetry to Catalyst Center `NMS1`, RESTCONF & NETCONF-YANG.

---

## 4. Schema Contract (`src/types/troubleshooting-lab.ts`)

- **MANDATORY:** Use **relative imports** ONLY (`../../../types/troubleshooting-lab`) in all files under `src/data/troubleshooting/`, `src/lib/iosSimulator/`, and `scripts/ts-labs/` so `jiti` works without `@/` path aliases.
- `TroubleshootingLabDefinition`:
  - `id`: kebab-case unique ID (e.g., `ts-ccna-ospfv2-area-l1`, `ts-enarsi-cross-l3-bgp-l3`)
  - `labType: 'troubleshoot'` (literal!)
  - `certId: 'ccna-200-301' | 'ccnp-enarsi'`
  - `topicIds: string[]` (MUST match exact IDs in Section 2)
  - `isCrossTopic: boolean` (`true` iff `topicIds.length >= 2` and cross-topic lab)
  - `difficulty: 'foundational' | 'exam' | 'advanced'`
    - `foundational` (L1): 1 isolated fault, clear single-domain symptom
    - `exam` (L2): 2 interacting or subtle faults
    - `advanced` (L3): 2–3 cascading cross-topic faults + plausible red herring + strict fix constraints
  - `baseTopologyId`: one of the 8 canonical IDs in Section 3
  - `title`: symptom-focused ticket title (NO root cause or IOS commands!)
  - `ticket`: `{ scenario, reportedSymptoms[], constraints[], successCriteria[], primaryDeviceIds? }`
  - `faults[]`: compact fault deltas ONLY — never duplicate full golden configs!
    - `configPatches: ConfigPatchOp[]` — applied to golden config; `match` and `section` MUST match an exact existing line/block in the golden config (fail-fast merger throws on zero matches).
    - `resolutionChecks: ConfigAssertion` — use `any` to accept valid equivalent Cisco fixes (e.g., matching MTU on either side OR `ip ospf mtu-ignore` unless forbidden; wildcard vs prefix alternatives where valid; interface-level vs router-level OSPF network statement if allowed).
    - `activeOutputOverrides: OutputOverride[]` — active ONLY while fault (or `dependsOnFaultIds`) is unresolved. Keep `commandPattern` regex accurate against canonicalized lowercase commands (e.g. `'^show ip ospf neighbor$'`, `'^ping 10\\.40\\.1\\.1(?:\\s|$)'`). Use `mode: 'patch-lines'` when modifying 1–3 lines of healthy baseline output, or `mode: 'replace'` when output changes substantially.
    - `syslogOnResolve?: { deviceId, message }` — authentic IOS syslog (e.g. `%OSPF-5-ADJCHG: Process 1, Nbr 10.255.1.2 on GigabitEthernet0/0 from EXSTART to FULL, Loading Done`).
    - `fixCommands: Record<string, string[]>` — exact commands executed from Privileged EXEC (`#`) starting with `configure terminal` and ending with `end` (no `enable` needed — simulator starts in `#` mode). Every single command MUST be accepted cleanly by `src/lib/iosSimulator/` without `% Invalid input`!
    - `rootCause`, `verificationCommand`, `verificationDeviceId`, `debriefExplanation`.
  - `constraintChecks?: TroubleshootingConstraint[]` — `violationCheck` evaluates `true` when the user breaks a constraint (e.g., deleting a required ACL, adding a forbidden static default route `ip route 0.0.0.0 0.0.0.0`).
  - `progressiveHints: string[]` — 3 graduated hints (1: where to look, 2: which `show` command reveals the anomaly, 3: targeted remediation direction without raw copy-paste).

---

## 5. Strict Quality & Zero-Leakage Rules

1. **Zero Solution Leakage in `title`, `ticket.scenario`, `ticket.reportedSymptoms`:**
   - Describe ONLY observable symptoms (packet loss, unreachable subnet, flapping/missing neighbor, wrong next hop, failed auth prompt, portal timeout, blocked traffic).
   - **BANNED WORDS/PATTERNS** in `title`, `ticket.scenario`, `ticket.reportedSymptoms`:
     - Any IOS config keyword or command (`show `, `no shut`, `ip ospf`, `passive-interface`, `mtu-ignore`, `next-hop-self`, `route-map`, `switchport`, `access-group`, `nat inside`, `nat outside`, `redistribute`, `tunnel protection`, `summary-address`, `network `, `area `, `stub `, `nssa`)
     - Diagnostic spoilers: `mismatch`, `misconfig`, `wrong area`, `wrong as`, `wrong mask`, `wrong vlan`, `missing route`, `missing statement`, `implicit deny`, `forgotten`, `typo`, `reversed`, `disabled on`, `administratively down`, `err-disabled`, `shutdown`, `acl block`, `missing permit`, `bad key`, `wrong key`, `wrong password`, `duplicate`, `incorrect`, `broken config`.
2. **Exact IOS Fidelity:** Use canonical full interface names in golden configs & patches (`GigabitEthernet0/0`, `FastEthernet0/1`, `Port-channel1`, `Tunnel0`, `Loopback0`, `Vlan10`).
3. **Every Fault Must Change State:** Every `configPatches` array must produce a config diff vs the golden config, start with `0%` resolved, produce at least one observable `activeOutputOverrides` change from baseline output, and resolve to `100%` when `fixCommands` are played through `iosSimulator`.
4. **Golden Config & Baseline Hygiene:**
   - Keep `goldenConfig` realistic, concise (35–90 lines per device), and strictly indented with 1 space per nesting level (`interface ...`, ` ip address ...`, `router eigrp NAMED`, ` address-family ...`, `  af-interface ...`, `   passive-interface`). Separate top-level blocks with `!`.
   - Every `baselineOutputs` key must be lowercase canonical command form without extra spaces (e.g., `'show ip interface brief'`, `'show ip route'`, `'ping 10.255.1.4'`, `'traceroute 10.40.1.1'`).
   - All SVG node coordinates: `x` in `90..750`, `y` in `80..340`, with at least `140px` horizontal or `100px` vertical separation so node cards never overlap!
