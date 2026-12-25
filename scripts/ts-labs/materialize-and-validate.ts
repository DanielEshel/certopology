import fs from 'node:fs';
import path from 'node:path';
import { CCNA_TOPICS } from '../../src/data/ccna/index';
import { ENARSI_TOPICS } from '../../src/data/enarsi/index';
import { GOLDEN_TOPOLOGY_BY_ID } from '../../src/data/troubleshooting/golden/index';
import { TROUBLESHOOTING_LABS } from '../../src/data/troubleshooting/labs/index';
import {
  createSimulatorSession,
  executeCommand,
  gradeLabSession,
  materializeLabBrokenConfigs,
} from '../../src/lib/iosSimulator/index';

const shouldMaterialize = process.argv.includes('--materialize');
const outPath = path.join(
  process.cwd(),
  'src',
  'data',
  'troubleshooting',
  'generated-broken-configs.ts'
);

// Strict zero-leakage patterns scanned against title, ticket.scenario, and ticket.reportedSymptoms
const LEAKAGE_PATTERNS: Array<[string, RegExp]> = [
  ['IOS show cmd', /\bshow\s+(?:ip|ipv6|running|run|spanning|vlan|interfaces?|etherchannel|bgp|ospf|eigrp|mpls|dmvpn|standby|access-lists?)\b/i],
  ['no shutdown cmd', /\bno\s+shut(?:down)?\b/i],
  ['passive-interface keyword', /\bpassive-interface\b/i],
  ['mtu-ignore keyword', /\bmtu-ignore\b/i],
  ['next-hop-self keyword', /\bnext-hop-self\b/i],
  ['route-map keyword', /\broute-map\b/i],
  ['switchport keyword', /\bswitchport\b/i],
  ['access-group keyword', /\baccess-group\b/i],
  ['nat inside/outside keyword', /\bnat\s+(?:inside|outside)\b/i],
  ['redistribute keyword', /\bredistribute\b/i],
  ['tunnel protection keyword', /\btunnel\s+protection\b/i],
  ['summary-address keyword', /\bsummary-address\b/i],
  ['ip ospf keyword', /\bip\s+ospf\b/i],
  ['mismatch spoiler', /\bmismatch(?:ed|es)?\b/i],
  ['misconfig spoiler', /\bmisconfig(?:ured|uration)?\b/i],
  ['wrong area/as/mask/vlan', /\bwrong\s+(?:area|as|asn|mask|subnet|vlan|key|password|interface|next-hop|rd|rt|network-type|mtu)\b/i],
  ['missing route/statement/permit', /\bmissing\s+(?:route|statement|permit|entry|command|config|area|network|neighbor|trust|nat)\b/i],
  ['implicit deny spoiler', /\bimplicit\s+deny\b/i],
  ['forgotten spoiler', /\bforgotten\b/i],
  ['typo spoiler', /\btypo\b/i],
  ['reversed spoiler', /\breversed\b/i],
  ['administratively down spoiler', /\badministratively\s+down\b/i],
  ['err-disabled spoiler', /\berr-?disabled?\b/i],
  ['shutdown spoiler', /\bshut\s*down\b/i],
];

const errors: string[] = [];
const warnings: string[] = [];
const materializedByLab: Record<string, Record<string, string>> = {};

console.log(`Validating ${TROUBLESHOOTING_LABS.length} troubleshooting lab(s)...`);

const seenIds = new Set<string>();
const ccnaTopicCoverage = new Set<string>();
const enarsiTopicCoverage = new Set<string>();
const difficultyCounts: Record<string, number> = {
  foundational: 0,
  exam: 0,
  advanced: 0,
};
const certCounts: Record<string, number> = {
  'ccna-200-301': 0,
  'ccnp-enarsi': 0,
};
let crossTopicCcna = 0;
let crossTopicEnarsi = 0;

for (const lab of TROUBLESHOOTING_LABS) {
  if (seenIds.has(lab.id)) {
    errors.push(`[${lab.id}] Duplicate lab ID.`);
    continue;
  }
  seenIds.add(lab.id);

  if (lab.labType !== 'troubleshoot') {
    errors.push(`[${lab.id}] labType must be 'troubleshoot', got '${String(lab.labType)}'.`);
  }

  const topology = GOLDEN_TOPOLOGY_BY_ID[lab.baseTopologyId];
  if (!topology) {
    errors.push(`[${lab.id}] Unknown baseTopologyId '${lab.baseTopologyId}'.`);
    continue;
  }

  difficultyCounts[lab.difficulty] = (difficultyCounts[lab.difficulty] ?? 0) + 1;
  certCounts[lab.certId] = (certCounts[lab.certId] ?? 0) + 1;

  if (lab.isCrossTopic) {
    if (lab.topicIds.length < 2) {
      errors.push(`[${lab.id}] isCrossTopic is true but topicIds has < 2 entries.`);
    }
    if (lab.certId === 'ccna-200-301') crossTopicCcna += 1;
    if (lab.certId === 'ccnp-enarsi') crossTopicEnarsi += 1;
  }

  for (const tid of lab.topicIds) {
    if (lab.certId === 'ccna-200-301') ccnaTopicCoverage.add(tid);
    if (lab.certId === 'ccnp-enarsi') enarsiTopicCoverage.add(tid);
  }

  // 1. Solution Leakage Check
  const ticketText = [
    lab.title,
    lab.ticket.scenario,
    ...lab.ticket.reportedSymptoms,
  ].join('\n');
  for (const [label, re] of LEAKAGE_PATTERNS) {
    const m = ticketText.match(re);
    if (m) {
      errors.push(`[${lab.id}] Ticket solution leakage (${label}): matched "${m[0]}"`);
    }
  }

  // 2. Materialize broken configs from golden + faultDeltas
  let brokenConfigs: Record<string, string>;
  try {
    brokenConfigs = materializeLabBrokenConfigs(topology, lab);
    materializedByLab[lab.id] = brokenConfigs;
  } catch (err) {
    errors.push(`[${lab.id}] Config merge failed: ${err instanceof Error ? err.message : String(err)}`);
    continue;
  }

  // 3. Automated Playthrough Test
  const session = createSimulatorSession(topology, lab, brokenConfigs);
  const initialGrade = gradeLabSession(session);
  if (initialGrade.resolvedFaultCount !== 0) {
    errors.push(
      `[${lab.id}] Initial broken state already has ${initialGrade.resolvedFaultCount}/${initialGrade.totalFaultCount} faults resolved!`
    );
  }
  if (initialGrade.violatedConstraints !== 0) {
    errors.push(
      `[${lab.id}] Initial broken state starts with ${initialGrade.violatedConstraints} violated constraint(s)!`
    );
  }

  // Verify at least one broken override per fault alters output relative to golden baseline
  for (const fault of lab.faults) {
    let anySymptomVisible = false;
    for (const ov of fault.activeOutputOverrides) {
      const testCmd = fault.verificationDeviceId === ov.deviceId
        ? fault.verificationCommand
        : null;
      const sampleCmd =
        testCmd && new RegExp(ov.commandPattern, 'i').test(testCmd.toLowerCase())
          ? testCmd
          : Object.keys(topology.baselineOutputs[ov.deviceId] ?? {}).find((k) =>
              new RegExp(ov.commandPattern, 'i').test(k.toLowerCase())
            ) ?? fault.verificationCommand;

      const execRes = executeCommand(session, ov.deviceId, sampleCmd);
      if (execRes.isError) {
        warnings.push(
          `[${lab.id}/${fault.id}] Verification/override command "${sampleCmd}" on ${ov.deviceId} returned error: ${execRes.output}`
        );
        continue;
      }
      const goldenOut =
        topology.baselineOutputs[ov.deviceId]?.[sampleCmd.toLowerCase()] ?? '';
      if (execRes.output.trim() !== goldenOut.trim() || ov.mode === 'replace') {
        anySymptomVisible = true;
      }
    }
    if (!anySymptomVisible) {
      errors.push(
        `[${lab.id}/${fault.id}] Fault produced no observable symptom change on baseline show/ping commands.`
      );
    }
  }

  // Play every fault's fixCommands through the simulator CLI
  for (const fault of lab.faults) {
    for (const [devId, cmds] of Object.entries(fault.fixCommands)) {
      if (!session.devices[devId]) {
        errors.push(`[${lab.id}/${fault.id}] fixCommands targets unknown device '${devId}'.`);
        continue;
      }
      for (const cmd of cmds) {
        const res = executeCommand(session, devId, cmd);
        if (res.isError) {
          errors.push(
            `[${lab.id}/${fault.id}] CLI error on ${devId} for "${cmd}": ${res.output}`
          );
        }
      }
    }
  }

  // Assert 100% resolved, 0 constraints violated, passed === true
  const finalGrade = gradeLabSession(session);
  if (
    !finalGrade.passed ||
    finalGrade.resolvedFaultCount !== lab.faults.length ||
    finalGrade.violatedConstraints !== 0 ||
    finalGrade.scorePercent !== 100
  ) {
    const unresolved = finalGrade.faultResults
      .filter((f) => !f.resolved)
      .map((f) => f.faultId);
    const violated = finalGrade.constraintResults
      .filter((c) => c.violated)
      .map((c) => c.constraintId);
    errors.push(
      `[${lab.id}] Playthrough failed: score=${finalGrade.scorePercent}%, resolved=${finalGrade.resolvedFaultCount}/${lab.faults.length}, unresolved=[${unresolved.join(', ')}], violated=[${violated.join(', ')}].`
    );
  }

  // Verify post-fix verification commands show clean golden output (no active override lingering)
  for (const fault of lab.faults) {
    const res = executeCommand(session, fault.verificationDeviceId, fault.verificationCommand);
    if (res.isError) {
      errors.push(
        `[${lab.id}/${fault.id}] Post-fix verification "${fault.verificationCommand}" on ${fault.verificationDeviceId} failed: ${res.output}`
      );
    } else {
      const golden =
        topology.baselineOutputs[fault.verificationDeviceId]?.[
          fault.verificationCommand.toLowerCase()
        ];
      if (golden !== undefined && res.output.trim() !== golden.trim()) {
        errors.push(
          `[${lab.id}/${fault.id}] Post-fix verification output for "${fault.verificationCommand}" on ${fault.verificationDeviceId} did not return to golden baseline.`
        );
      }
    }
  }
}

// 4. Curriculum Coverage Verification
const missingCcna = CCNA_TOPICS.filter((t) => !ccnaTopicCoverage.has(t.id)).map((t) => t.id);
const missingEnarsi = ENARSI_TOPICS.filter((t) => !enarsiTopicCoverage.has(t.id)).map((t) => t.id);

if (missingCcna.length > 0) {
  errors.push(`Missing CCNA topic coverage (${missingCcna.length}): ${missingCcna.join(', ')}`);
}
if (missingEnarsi.length > 0) {
  errors.push(`Missing ENARSI topic coverage (${missingEnarsi.length}): ${missingEnarsi.join(', ')}`);
}
if (crossTopicCcna === 0) {
  errors.push('No CCNA cross-topic labs found.');
}
if (crossTopicEnarsi === 0) {
  errors.push('No ENARSI cross-topic labs found.');
}

// Optionally write generated-broken-configs.ts
if (shouldMaterialize && errors.length === 0) {
  const fileContent = `// AUTO-GENERATED by scripts/ts-labs/materialize-and-validate.ts --materialize\n// Do not edit manually. Run \`npm run ts-labs:build\` after modifying golden topologies or lab deltas.\n\nexport const GENERATED_BROKEN_CONFIGS: Record<string, Record<string, string>> = ${JSON.stringify(
    materializedByLab,
    null,
    2
  )};\n`;
  fs.writeFileSync(outPath, fileContent, 'utf8');
  console.log(`Materialized ${Object.keys(materializedByLab).length} labs -> ${path.relative(process.cwd(), outPath)}`);
}

console.log('\n=== Troubleshooting Lab Validation Summary ===');
console.log(`Total labs:     ${TROUBLESHOOTING_LABS.length}`);
console.log(`By cert:        CCNA=${certCounts['ccna-200-301']} (${crossTopicCcna} cross-topic), ENARSI=${certCounts['ccnp-enarsi']} (${crossTopicEnarsi} cross-topic)`);
console.log(`By difficulty:  foundational=${difficultyCounts.foundational}, exam=${difficultyCounts.exam}, advanced=${difficultyCounts.advanced}`);
console.log(`Topic coverage: CCNA=${ccnaTopicCoverage.size}/${CCNA_TOPICS.length}, ENARSI=${enarsiTopicCoverage.size}/${ENARSI_TOPICS.length}`);
if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  WARN: ${w}`);
}
if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  ERROR: ${e}`);
  process.exit(1);
}
console.log('\nALL PLAYTHROUGH, COVERAGE, AND LEAKAGE CHECKS PASSED (100%).');
