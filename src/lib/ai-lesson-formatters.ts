import type {
  EquipmentInteractionDiagram,
  PacketHeaderDiagram,
  StudyLesson,
  StudySection,
  Topic,
} from '@/types/curriculum';

export type AiOutputFormat = 'markdown' | 'compact' | 'json';

export type TopicExportBlock =
  | 'overview'
  | 'lessons'
  | 'diagrams'
  | 'cli'
  | 'interactions'
  | 'equipment'
  | 'lab'
  | 'docs';

export const ALL_EXPORT_BLOCKS: TopicExportBlock[] = [
  'overview',
  'lessons',
  'diagrams',
  'cli',
  'interactions',
  'equipment',
  'lab',
  'docs',
];

export interface TopicExportOptions {
  part?: string | null;
  lesson?: string | null;
  blocks?: Set<TopicExportBlock>;
  origin?: string;
}

export interface AiTopicSummary {
  id: string;
  certId: string;
  domainId: string;
  blueprintCode: string;
  title: string;
  subtitle: string;
  parts: {
    number: number;
    id: string;
    heading: string;
    lessons: {
      code: string;
      id: string;
      heading: string;
    }[];
  }[];
}

export interface AiCertSummary {
  id: string;
  code: string;
  name: string;
  status: 'active' | 'preview' | 'planned';
  domains: {
    id: string;
    number: string;
    title: string;
    topicIds: string[];
  }[];
}

export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
}

function matchPartSelector(
  topic: Topic,
  section: StudySection,
  partIdx: number,
  selector: string
): boolean {
  const s = selector.trim().toLowerCase();
  const num = String(partIdx + 1);
  return (
    section.id.toLowerCase() === s ||
    s === num ||
    s === `s${num}` ||
    s === `p${num}` ||
    s === `${topic.id.toLowerCase()}-s${num}`
  );
}

function matchLessonSelector(
  section: StudySection,
  lesson: StudyLesson,
  partIdx: number,
  lessonIdx: number,
  selector: string
): boolean {
  const s = selector.trim().toLowerCase();
  const pNum = partIdx + 1;
  const lNum = lessonIdx + 1;
  return (
    lesson.id.toLowerCase() === s ||
    s === `${pNum}.${lNum}` ||
    s === `s${pNum}-l${lNum}` ||
    s === `l${lNum}` ||
    s === `${section.id.toLowerCase()}-l${lNum}`
  );
}

/**
 * Filters a Topic down to a requested `part`, `lesson`, and/or subset of `blocks`.
 */
export function filterTopicForExport(
  topic: Topic,
  options: TopicExportOptions
): {
  topic: Topic;
  matchedParts: { section: StudySection; partNumber: number }[];
  notFoundReason?: string;
} {
  let matchedParts: { section: StudySection; partNumber: number }[] =
    topic.sections.map((section, idx) => ({ section, partNumber: idx + 1 }));

  if (options.part) {
    matchedParts = matchedParts.filter(({ section, partNumber }) =>
      matchPartSelector(topic, section, partNumber - 1, options.part!)
    );
    if (matchedParts.length === 0) {
      return {
        topic,
        matchedParts: [],
        notFoundReason: `Part "${options.part}" not found in topic "${topic.id}". Available parts: 1..${topic.sections.length}.`,
      };
    }
  }

  if (options.lesson) {
    const narrowed: { section: StudySection; partNumber: number }[] = [];
    for (const item of matchedParts) {
      const matchingLessons = (item.section.lessons ?? []).filter(
        (lesson, lIdx) =>
          matchLessonSelector(
            item.section,
            lesson,
            item.partNumber - 1,
            lIdx,
            options.lesson!
          )
      );
      if (matchingLessons.length > 0) {
        narrowed.push({
          partNumber: item.partNumber,
          section: {
            ...item.section,
            lessons: matchingLessons,
          },
        });
      }
    }
    if (narrowed.length === 0) {
      return {
        topic,
        matchedParts: [],
        notFoundReason: `Lesson "${options.lesson}" not found in topic "${topic.id}". Use formats like "2.1", "s2-l1", or "${topic.id}-s2-l1".`,
      };
    }
    matchedParts = narrowed;
  }

  const blocks = options.blocks ?? new Set(ALL_EXPORT_BLOCKS);
  const includeDiagrams = blocks.has('diagrams');

  const projectedSections: StudySection[] = matchedParts.map(({ section }) => ({
    ...section,
    headerDiagram: includeDiagrams ? section.headerDiagram : undefined,
    equipmentDiagram: includeDiagrams ? section.equipmentDiagram : undefined,
    lessons: (section.lessons ?? []).map((lesson) => ({
      ...lesson,
      headerDiagrams: includeDiagrams ? lesson.headerDiagrams : undefined,
    })),
  }));

  const projectedTopic: Topic = {
    ...topic,
    sections: blocks.has('lessons') || includeDiagrams ? projectedSections : [],
    cliCommands: blocks.has('cli') ? topic.cliCommands : [],
    interactions: blocks.has('interactions') ? topic.interactions : [],
    equipmentInteractions: blocks.has('equipment')
      ? topic.equipmentInteractions
      : undefined,
    officialDocs: blocks.has('docs') ? topic.officialDocs : undefined,
    labGuide: blocks.has('lab')
      ? topic.labGuide
      : {
          title: topic.labGuide.title,
          estimatedMinutes: topic.labGuide.estimatedMinutes,
          difficulty: topic.labGuide.difficulty,
          topologyPresetId: topic.labGuide.topologyPresetId,
          objectives: [],
          devices: [],
          steps: [],
          troubleshootingChallenges: [],
        },
  };

  return { topic: projectedTopic, matchedParts };
}

function escapeTableCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function renderHeaderDiagramMarkdown(diagram: PacketHeaderDiagram): string {
  const lines: string[] = [];
  lines.push(`#### Packet Header Diagram: ${diagram.title}`);
  if (diagram.subtitle) {
    lines.push(`_${diagram.subtitle}_`);
  }
  if (diagram.encapsulationStack.length > 0) {
    lines.push(`- **Wire Stack:** ${diagram.encapsulationStack.join(' -> ')}`);
  }
  if (diagram.totalOverheadBytes) {
    lines.push(`- **Overhead:** ${diagram.totalOverheadBytes}`);
  }
  lines.push('');
  lines.push('| Field | Offset | Bits | Example | Meaning |');
  lines.push('| --- | --- | --- | --- | --- |');
  for (const field of diagram.fields) {
    lines.push(
      `| ${escapeTableCell(field.name)} | ${escapeTableCell(field.offset ?? '—')} | ${escapeTableCell(field.bits)} | ${escapeTableCell(field.valueExample ?? '—')} | ${escapeTableCell(field.description)} |`
    );
  }
  return lines.join('\n');
}

function renderHeaderDiagramCompact(diagram: PacketHeaderDiagram): string {
  const stack = diagram.encapsulationStack.join(' > ');
  const fields = diagram.fields
    .map(
      (f) =>
        `${f.name}[${f.bits}${f.offset ? `@${f.offset}` : ''}${f.valueExample ? `=${f.valueExample}` : ''}]: ${f.description}`
    )
    .join(' ; ');
  return `[Header: ${diagram.title} | Stack: ${stack}${diagram.totalOverheadBytes ? ` | Size: ${diagram.totalOverheadBytes}` : ''}] ${fields}`;
}

function renderEquipmentDiagramMarkdown(
  diagram: EquipmentInteractionDiagram
): string {
  const lines: string[] = [];
  lines.push(`#### Equipment Topology Diagram: ${diagram.title}`);
  lines.push(`_${diagram.caption}_`);
  lines.push('- **Nodes:**');
  for (const node of diagram.nodes) {
    lines.push(`  - \`${node.id}\` **${node.label}** — ${node.role}`);
  }
  lines.push('- **Protocol Flows:**');
  for (const link of diagram.links) {
    const arrow = link.bidirectional === false ? '->' : '<->';
    lines.push(
      `  - \`${link.fromId}\` ${arrow} \`${link.toId}\` **[${link.protocol}]**: ${link.label}`
    );
  }
  return lines.join('\n');
}

function renderEquipmentDiagramCompact(
  diagram: EquipmentInteractionDiagram
): string {
  const nodes = diagram.nodes.map((n) => `${n.label}(${n.role})`).join(', ');
  const links = diagram.links
    .map(
      (l) =>
        `${l.fromId}${l.bidirectional === false ? '->' : '<->'}${l.toId}[${l.protocol}:${l.label}]`
    )
    .join(' ; ');
  return `[Topology: ${diagram.title}] Nodes: ${nodes} | Flows: ${links}`;
}

function renderComparisonTableMarkdown(table: {
  headers: string[];
  rows: string[][];
}): string {
  const lines: string[] = [];
  lines.push(`| ${table.headers.map(escapeTableCell).join(' | ')} |`);
  lines.push(`| ${table.headers.map(() => '---').join(' | ')} |`);
  for (const row of table.rows) {
    lines.push(`| ${row.map(escapeTableCell).join(' | ')} |`);
  }
  return lines.join('\n');
}

export function formatTopicAsMarkdown(
  topic: Topic,
  options: TopicExportOptions = {}
): string {
  const blocks = options.blocks ?? new Set(ALL_EXPORT_BLOCKS);
  const { topic: filtered, matchedParts } = filterTopicForExport(topic, options);
  const lines: string[] = [];
  const isScoped = Boolean(options.part || options.lesson);

  lines.push(`# ${filtered.blueprintCode} ${filtered.title}`);
  if (filtered.subtitle) {
    lines.push(`> ${filtered.subtitle}`);
  }
  lines.push('');

  if (blocks.has('overview')) {
    lines.push(
      `- **Topic ID:** \`${filtered.id}\` | **Cert:** \`${filtered.certId}\` | **Domain:** \`${filtered.domainId}\` | **Difficulty:** ${filtered.difficulty} | **Est. Time:** ${filtered.estimatedMinutes} min`
    );
    lines.push(`- **Tags:** ${filtered.protocolTags.join(', ')}`);
    if (filtered.rfcReferences?.length) {
      lines.push(`- **RFCs:** ${filtered.rfcReferences.join(', ')}`);
    }
    if (filtered.prerequisites.length) {
      lines.push(`- **Prerequisites:** ${filtered.prerequisites.join(', ')}`);
    }
    if (options.origin) {
      lines.push(
        `- **Source:** ${options.origin}/certs/${filtered.certId}/topics/${filtered.id}`
      );
    }
    lines.push('');
    lines.push(filtered.summary);
    lines.push('');
  }

  if (blocks.has('lessons') || blocks.has('diagrams')) {
    const includeProse = blocks.has('lessons');
    const includeDiagrams = blocks.has('diagrams');

    for (const { section, partNumber } of matchedParts) {
      lines.push(`## Part ${partNumber}: ${section.heading} (\`${section.id}\`)`);
      if (includeProse) {
        lines.push(`_${section.summary}_`);
        lines.push('');
        for (const p of section.content) {
          lines.push(p);
          lines.push('');
        }
      }

      if (includeDiagrams && section.equipmentDiagram) {
        lines.push(renderEquipmentDiagramMarkdown(section.equipmentDiagram));
        lines.push('');
      }

      if (includeDiagrams && section.headerDiagram) {
        lines.push(renderHeaderDiagramMarkdown(section.headerDiagram));
        lines.push('');
      }

      for (let lIdx = 0; lIdx < (section.lessons ?? []).length; lIdx++) {
        const lesson = section.lessons![lIdx];
        lines.push(
          `### ${partNumber}.${lIdx + 1} ${lesson.heading} (\`${lesson.id}\`)`
        );
        if (includeProse) {
          if (lesson.summary) {
            lines.push(`_${lesson.summary}_`);
            lines.push('');
          }
          for (const p of lesson.content) {
            lines.push(p);
            lines.push('');
          }
          if (lesson.sequence?.length) {
            lines.push('**Sequence:**');
            lesson.sequence.forEach((step, sIdx) => {
              lines.push(`${sIdx + 1}. **${step.label}:** ${step.detail}`);
            });
            lines.push('');
          }
        }

        if (includeDiagrams && lesson.headerDiagrams?.length) {
          for (const diag of lesson.headerDiagrams) {
            lines.push(renderHeaderDiagramMarkdown(diag));
            lines.push('');
          }
        }

        if (includeProse && lesson.comparisonTable) {
          lines.push(renderComparisonTableMarkdown(lesson.comparisonTable));
          lines.push('');
        }

        if (includeProse && lesson.callout) {
          lines.push(
            `> **[${lesson.callout.type.toUpperCase()}] ${lesson.callout.title}:** ${lesson.callout.body}`
          );
          lines.push('');
        }

        if (includeProse && lesson.keyTakeaways?.length) {
          lines.push('**Key Points:**');
          for (const tk of lesson.keyTakeaways) {
            lines.push(`- ${tk}`);
          }
          lines.push('');
        }
      }

      if (includeProse && section.comparisonTable) {
        lines.push(renderComparisonTableMarkdown(section.comparisonTable));
        lines.push('');
      }

      if (includeProse && section.callout) {
        lines.push(
          `> **[${section.callout.type.toUpperCase()}] ${section.callout.title}:** ${section.callout.body}`
        );
        lines.push('');
      }

      if (includeProse && section.edgeCases?.length) {
        lines.push('### Edge Cases & Failure Modes');
        for (const edge of section.edgeCases) {
          lines.push(
            `- **${edge.title}**${edge.relatedProtocol ? ` (${edge.relatedProtocol})` : ''}`
          );
          lines.push(`  - **Trigger:** ${edge.triggerCondition}`);
          lines.push(`  - **Behavior:** ${edge.behavior}`);
          lines.push(`  - **Remediation:** ${edge.remediation}`);
        }
        lines.push('');
      }

      if (includeProse && section.keyTakeaways.length && !options.lesson) {
        lines.push(`**Part ${partNumber} Key Takeaways:**`);
        for (const tk of section.keyTakeaways) {
          lines.push(`- ${tk}`);
        }
        lines.push('');
      }
    }
  }

  if (!isScoped && blocks.has('equipment') && filtered.equipmentInteractions?.length) {
    lines.push('## Equipment-to-Equipment Interaction Matrix');
    lines.push('| Equipment Type | Role | Protocol Exchange | Failure Impact |');
    lines.push('| --- | --- | --- | --- |');
    for (const eq of filtered.equipmentInteractions) {
      lines.push(
        `| ${escapeTableCell(eq.equipmentType)} | ${escapeTableCell(eq.roleInDomain)} | ${escapeTableCell(eq.protocolExchange)} | ${escapeTableCell(eq.failureImpact)} |`
      );
    }
    lines.push('');
  }

  if (!isScoped && blocks.has('cli') && filtered.cliCommands.length) {
    lines.push('## CLI Command Reference');
    for (const cmd of filtered.cliCommands) {
      lines.push(`### ${cmd.title} (${cmd.mode})`);
      lines.push(`- **Purpose:** ${cmd.purpose}`);
      lines.push(`- **Syntax:** \`${cmd.syntax}\``);
      lines.push('```text');
      lines.push(cmd.exampleConfig);
      lines.push('```');
      if (cmd.sampleOutput) {
        lines.push('Sample verification output:');
        lines.push('```text');
        lines.push(cmd.sampleOutput);
        lines.push('```');
      }
      if (cmd.annotations.length) {
        for (const ann of cmd.annotations) {
          lines.push(`- \`${ann.token}\`: ${ann.explanation}`);
        }
      }
      lines.push('');
    }
  }

  if (!isScoped && blocks.has('interactions') && filtered.interactions.length) {
    lines.push('## Cross-Subject Interactions');
    for (const inter of filtered.interactions) {
      lines.push(
        `- **${inter.relationship} -> ${inter.targetTitle} (\`${inter.targetTopicId}\`):** ${inter.explanation} _Exam scenario:_ ${inter.examScenario}`
      );
    }
    lines.push('');
  }

  if (!isScoped && blocks.has('lab') && filtered.labGuide.steps.length) {
    lines.push(`## Lab Guide: ${filtered.labGuide.title}`);
    lines.push(
      `- **Estimated Time:** ${filtered.labGuide.estimatedMinutes} min | **Difficulty:** ${filtered.labGuide.difficulty}`
    );
    if (filtered.labGuide.objectives.length) {
      lines.push('- **Objectives:** ' + filtered.labGuide.objectives.join(' ; '));
    }
    for (const step of filtered.labGuide.steps) {
      lines.push(
        `${step.stepNumber}. **${step.title}:** ${step.instruction} (Verify: \`${step.verificationCommand}\` -> ${step.expectedResult})`
      );
    }
    lines.push('');
  }

  if (!isScoped && blocks.has('docs') && filtered.officialDocs?.length) {
    lines.push('## Official References');
    for (const doc of filtered.officialDocs) {
      lines.push(
        `- [${doc.title}](${doc.url}) (${doc.source})${doc.note ? ` — ${doc.note}` : ''}`
      );
    }
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}

/**
 * Ultra-token-efficient plain-text digest for fetching many lessons at once
 * or minimizing prompt context usage in web-based LLMs.
 */
export function formatTopicAsCompact(
  topic: Topic,
  options: TopicExportOptions = {}
): string {
  const blocks = options.blocks ?? new Set(ALL_EXPORT_BLOCKS);
  const { matchedParts } = filterTopicForExport(topic, options);
  const lines: string[] = [];

  lines.push(
    `TOPIC ${topic.blueprintCode} ${topic.id} | ${topic.title} | ${topic.difficulty} | RFCs: ${(topic.rfcReferences ?? []).join(', ') || 'none'}`
  );
  if (blocks.has('overview')) {
    lines.push(`SUMMARY: ${topic.summary}`);
  }

  for (const { section, partNumber } of matchedParts) {
    lines.push(`\nPART ${partNumber} (${section.id}): ${section.heading} — ${section.summary}`);
    if (blocks.has('diagrams') && section.equipmentDiagram) {
      lines.push(renderEquipmentDiagramCompact(section.equipmentDiagram));
    }
    if (blocks.has('diagrams') && section.headerDiagram) {
      lines.push(renderHeaderDiagramCompact(section.headerDiagram));
    }
    for (let lIdx = 0; lIdx < (section.lessons ?? []).length; lIdx++) {
      const lesson = section.lessons![lIdx];
      lines.push(`  L${partNumber}.${lIdx + 1} (${lesson.id}) ${lesson.heading}`);
      if (blocks.has('lessons')) {
        for (const p of lesson.content) {
          lines.push(`    ${p}`);
        }
        if (lesson.sequence?.length) {
          lines.push(
            `    SEQ: ${lesson.sequence.map((s, i) => `${i + 1}.${s.label}: ${s.detail}`).join(' | ')}`
          );
        }
        if (lesson.callout) {
          lines.push(`    NOTE(${lesson.callout.type}): ${lesson.callout.title} — ${lesson.callout.body}`);
        }
        if (lesson.keyTakeaways?.length) {
          lines.push(`    KEYS: ${lesson.keyTakeaways.join(' ; ')}`);
        }
      }
      if (blocks.has('diagrams') && lesson.headerDiagrams?.length) {
        for (const d of lesson.headerDiagrams) {
          lines.push(`    ${renderHeaderDiagramCompact(d)}`);
        }
      }
    }
    if (blocks.has('lessons') && section.edgeCases?.length) {
      for (const e of section.edgeCases) {
        lines.push(
          `  EDGE[${e.title}]: Trigger=${e.triggerCondition} | Behavior=${e.behavior} | Fix=${e.remediation}`
        );
      }
    }
  }

  if (!options.part && !options.lesson && blocks.has('cli') && topic.cliCommands.length) {
    lines.push('\nCLI:');
    for (const cmd of topic.cliCommands) {
      lines.push(`  - ${cmd.title} [${cmd.mode}]: \`${cmd.syntax}\` — ${cmd.purpose}`);
    }
  }

  return lines.join('\n').trim() + '\n';
}
