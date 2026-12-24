import { CERTIFICATIONS, getTopicsForCert } from '@/data';
import {
  ALL_EXPORT_BLOCKS,
  estimateTokens,
  filterTopicForExport,
  formatTopicAsCompact,
  formatTopicAsMarkdown,
  type AiCertSummary,
  type AiOutputFormat,
  type AiTopicSummary,
  type TopicExportBlock,
  type TopicExportOptions,
} from '@/lib/ai-lesson-formatters';
import {
  LESSON_AUTHORING_RULES,
  SAMPLE_TOPIC_DRAFT,
  buildLessonAuthoringPrompt,
} from '@/lib/lesson-template';
import type { CertificationMeta } from '@/types/certification';
import type { Topic } from '@/types/curriculum';

export {
  ALL_EXPORT_BLOCKS,
  estimateTokens,
  filterTopicForExport,
  formatTopicAsCompact,
  formatTopicAsMarkdown,
  type AiCertSummary,
  type AiOutputFormat,
  type AiTopicSummary,
  type TopicExportBlock,
  type TopicExportOptions,
};

export interface TopicCatalogEntry {
  id: string;
  certId: string;
  certCode: string;
  domainId: string;
  blueprintCode: string;
  title: string;
  subtitle: string;
  summary: string;
  difficulty: Topic['difficulty'];
  estimatedMinutes: number;
  protocolTags: Topic['protocolTags'];
  rfcReferences: string[];
  counts: {
    parts: number;
    lessons: number;
    headerDiagrams: number;
    equipmentDiagrams: number;
    cliCommands: number;
  };
  urls: {
    markdown: string;
    compact: string;
    json: string;
    web: string;
  };
  parts?: {
    number: number;
    id: string;
    heading: string;
    summary: string;
    hasEquipmentDiagram: boolean;
    edgeCaseCount: number;
    urls: {
      markdown: string;
      json: string;
    };
    lessons: {
      code: string;
      id: string;
      heading: string;
      headerDiagrams: string[];
      urls: {
        markdown: string;
        json: string;
      };
    }[];
  }[];
}

export const AI_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
  'Access-Control-Expose-Headers': 'X-Estimated-Tokens, X-Certopology-Format',
};

export function getRequestOrigin(request: Request): string {
  const fwdHost = request.headers.get('x-forwarded-host');
  const fwdProto = request.headers.get('x-forwarded-proto');
  if (fwdHost) {
    return `${fwdProto || 'https'}://${fwdHost}`;
  }
  try {
    return new URL(request.url).origin;
  } catch {
    return 'http://localhost:3000';
  }
}

export function resolveAiFormat(
  formatParam: string | null,
  acceptHeader: string | null,
  defaultFormat: AiOutputFormat = 'json'
): AiOutputFormat {
  const normalized = (formatParam || '').trim().toLowerCase();
  if (normalized === 'md' || normalized === 'markdown') return 'markdown';
  if (normalized === 'txt' || normalized === 'compact' || normalized === 'text') {
    return 'compact';
  }
  if (normalized === 'json') return 'json';

  if (acceptHeader) {
    const lowerAccept = acceptHeader.toLowerCase();
    if (
      lowerAccept.includes('text/markdown') ||
      (lowerAccept.includes('text/plain') && !lowerAccept.includes('application/json'))
    ) {
      return 'markdown';
    }
  }

  return defaultFormat;
}

export function parseExportBlocks(rawParam: string | null): Set<TopicExportBlock> {
  if (!rawParam || !rawParam.trim() || rawParam.trim().toLowerCase() === 'all') {
    return new Set(ALL_EXPORT_BLOCKS);
  }
  const validSet = new Set<string>(ALL_EXPORT_BLOCKS);
  const selected = new Set<TopicExportBlock>();
  for (const token of rawParam.split(',')) {
    const clean = token.trim().toLowerCase();
    if (clean === 'all') return new Set(ALL_EXPORT_BLOCKS);
    if (validSet.has(clean)) {
      selected.add(clean as TopicExportBlock);
    }
  }
  return selected.size > 0 ? selected : new Set(ALL_EXPORT_BLOCKS);
}

export function isDownloadRequested(url: URL): boolean {
  const val = (url.searchParams.get('download') || '').trim().toLowerCase();
  return val === '1' || val === 'true' || val === 'yes';
}

function sanitizeFilename(filename: string): string {
  return filename.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'certopology-export.txt';
}

export function createAiTextResponse(
  body: string,
  format: 'markdown' | 'compact' | 'plain' = 'markdown',
  status = 200,
  downloadFilename?: string | null
): Response {
  const tokens = estimateTokens(body);
  const headers: Record<string, string> = {
    ...AI_CORS_HEADERS,
    // Use text/plain; charset=utf-8 so both browsers and web-based AI fetchers
    // display and read Markdown/text inline without triggering file downloads
    // unless `download=1` is explicitly requested.
    'Content-Type':
      downloadFilename && format === 'markdown'
        ? 'text/markdown; charset=utf-8'
        : 'text/plain; charset=utf-8',
    'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    'X-Certopology-Format': format,
    'X-Estimated-Tokens': String(tokens),
  };
  if (downloadFilename) {
    headers['Content-Disposition'] = `attachment; filename="${sanitizeFilename(downloadFilename)}"`;
  }
  return new Response(body, { status, headers });
}

export function createAiJsonResponse(
  data: unknown,
  status = 200,
  downloadFilename?: string | null
): Response {
  const body = JSON.stringify(data, null, 2);
  const tokens = estimateTokens(body);
  const headers: Record<string, string> = {
    ...AI_CORS_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    'X-Certopology-Format': 'json',
    'X-Estimated-Tokens': String(tokens),
  };
  if (downloadFilename) {
    headers['Content-Disposition'] = `attachment; filename="${sanitizeFilename(downloadFilename)}"`;
  }
  return new Response(body, { status, headers });
}

// ---------------------------------------------------------------------------
// Curriculum Discovery & Topic Filtering
// ---------------------------------------------------------------------------

export function getAllTopicEntries(): { cert: CertificationMeta; topic: Topic }[] {
  const entries: { cert: CertificationMeta; topic: Topic }[] = [];
  for (const cert of CERTIFICATIONS) {
    const topics = getTopicsForCert(cert.id);
    for (const topic of topics) {
      entries.push({ cert, topic });
    }
  }
  return entries;
}

export function findTopicEntry(
  rawTopicId: string,
  certId?: string | null
): { cert: CertificationMeta; topic: Topic } | undefined {
  const cleanId = rawTopicId.trim().toLowerCase();
  const entries = getAllTopicEntries();
  return entries.find(
    (entry) =>
      entry.topic.id.toLowerCase() === cleanId &&
      (!certId || entry.cert.id.toLowerCase() === certId.trim().toLowerCase())
  );
}

export function getAllTopicSummaries(): AiTopicSummary[] {
  return getAllTopicEntries().map(({ cert, topic }) => ({
    id: topic.id,
    certId: cert.id,
    domainId: topic.domainId,
    blueprintCode: topic.blueprintCode,
    title: topic.title,
    subtitle: topic.subtitle,
    parts: topic.sections.map((section, pIdx) => ({
      number: pIdx + 1,
      id: section.id,
      heading: section.heading,
      lessons: (section.lessons ?? []).map((lesson, lIdx) => ({
        code: `${pIdx + 1}.${lIdx + 1}`,
        id: lesson.id,
        heading: lesson.heading,
      })),
    })),
  }));
}

export function getAllCertSummaries(): AiCertSummary[] {
  return CERTIFICATIONS.map((c) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    status: c.status,
    domains: c.domains.map((d) => ({
      id: d.id,
      number: d.number,
      title: d.title,
      topicIds: d.topicIds,
    })),
  }));
}

// ---------------------------------------------------------------------------
// Catalog, Search & llms.txt Builders
// ---------------------------------------------------------------------------

export function buildCatalogEntries(
  origin: string,
  filters?: {
    cert?: string | null;
    domain?: string | null;
    tag?: string | null;
    q?: string | null;
    includeOutline?: boolean;
  }
): TopicCatalogEntry[] {
  const certFilter = filters?.cert?.trim().toLowerCase() || null;
  const domainFilter = filters?.domain?.trim().toLowerCase() || null;
  const tagFilter = filters?.tag?.trim().toLowerCase() || null;
  const qFilter = filters?.q?.trim().toLowerCase() || null;
  const includeOutline = filters?.includeOutline ?? true;

  const results: TopicCatalogEntry[] = [];

  for (const { cert, topic } of getAllTopicEntries()) {
    if (certFilter && cert.id.toLowerCase() !== certFilter) continue;
    if (domainFilter && topic.domainId.toLowerCase() !== domainFilter) continue;
    if (
      tagFilter &&
      !topic.protocolTags.some((t) => t.toLowerCase() === tagFilter)
    ) {
      continue;
    }

    if (qFilter) {
      const haystackParts = [
        topic.id,
        topic.blueprintCode,
        topic.title,
        topic.subtitle,
        topic.summary,
        ...(topic.rfcReferences ?? []),
        ...topic.protocolTags,
        ...topic.sections.flatMap((s) => [
          s.heading,
          s.summary,
          ...(s.lessons ?? []).flatMap((l) => [
            l.heading,
            l.summary ?? '',
            ...(l.headerDiagrams ?? []).map((d) => d.title),
          ]),
        ]),
        ...topic.cliCommands.map((c) => `${c.title} ${c.syntax}`),
      ];
      if (!haystackParts.join(' ').toLowerCase().includes(qFilter)) {
        continue;
      }
    }

    let lessonCount = 0;
    let headerDiagramCount = 0;
    let equipmentDiagramCount = 0;

    const partsOutline = topic.sections.map((section, pIdx) => {
      const partNum = pIdx + 1;
      if (section.headerDiagram) headerDiagramCount += 1;
      if (section.equipmentDiagram) equipmentDiagramCount += 1;
      const lessonsOutline = (section.lessons ?? []).map((lesson, lIdx) => {
        lessonCount += 1;
        const diagTitles = (lesson.headerDiagrams ?? []).map((d) => d.title);
        headerDiagramCount += diagTitles.length;
        return {
          code: `${partNum}.${lIdx + 1}`,
          id: lesson.id,
          heading: lesson.heading,
          headerDiagrams: diagTitles,
          urls: {
            markdown: `${origin}/api/ai/lessons/${topic.id}.md?lesson=${partNum}.${lIdx + 1}`,
            json: `${origin}/api/ai/lessons/${topic.id}.json?lesson=${partNum}.${lIdx + 1}`,
          },
        };
      });

      return {
        number: partNum,
        id: section.id,
        heading: section.heading,
        summary: section.summary,
        hasEquipmentDiagram: Boolean(section.equipmentDiagram),
        edgeCaseCount: section.edgeCases?.length ?? 0,
        urls: {
          markdown: `${origin}/api/ai/lessons/${topic.id}.md?part=${partNum}`,
          json: `${origin}/api/ai/lessons/${topic.id}.json?part=${partNum}`,
        },
        lessons: lessonsOutline,
      };
    });

    results.push({
      id: topic.id,
      certId: cert.id,
      certCode: cert.code,
      domainId: topic.domainId,
      blueprintCode: topic.blueprintCode,
      title: topic.title,
      subtitle: topic.subtitle,
      summary: topic.summary,
      difficulty: topic.difficulty,
      estimatedMinutes: topic.estimatedMinutes,
      protocolTags: topic.protocolTags,
      rfcReferences: topic.rfcReferences ?? [],
      counts: {
        parts: topic.sections.length,
        lessons: lessonCount,
        headerDiagrams: headerDiagramCount,
        equipmentDiagrams: equipmentDiagramCount,
        cliCommands: topic.cliCommands.length,
      },
      urls: {
        markdown: `${origin}/api/ai/lessons/${topic.id}.md`,
        compact: `${origin}/api/ai/lessons/${topic.id}.txt`,
        json: `${origin}/api/ai/lessons/${topic.id}.json`,
        web: `${origin}/certs/${cert.id}/topics/${topic.id}`,
      },
      ...(includeOutline ? { parts: partsOutline } : {}),
    });
  }

  return results;
}

export function formatCatalogAsMarkdown(
  origin: string,
  entries: TopicCatalogEntry[],
  includeOutline = true
): string {
  const lines: string[] = [];
  lines.push('# Certopology Lesson Catalog (AI-Optimized Index)');
  lines.push(
    `> Matched ${entries.length} topic(s). Fetch any topic in Markdown (\`.md\`), compact digest (\`.txt\`), or structured JSON (\`.json\`). Narrow requests with \`?part=N\`, \`?lesson=N.M\`, or \`?sections=lessons,diagrams,cli\`.`
  );
  lines.push('');

  for (const entry of entries) {
    lines.push(
      `## ${entry.blueprintCode} ${entry.title} (\`${entry.id}\`)`
    );
    lines.push(
      `- **Cert:** ${entry.certCode} | **Parts:** ${entry.counts.parts} | **Lessons:** ${entry.counts.lessons} | **Header Diagrams:** ${entry.counts.headerDiagrams} | **CLI:** ${entry.counts.cliCommands}`
    );
    lines.push(
      `- **Fetch:** [Markdown](${entry.urls.markdown}) | [Compact](${entry.urls.compact}) | [JSON](${entry.urls.json})`
    );
    lines.push(`- **Summary:** ${entry.summary}`);
    if (includeOutline && entry.parts?.length) {
      for (const part of entry.parts) {
        lines.push(
          `  - **Part ${part.number}: ${part.heading}** ([md](${part.urls.markdown}))`
        );
        for (const lesson of part.lessons) {
          const hdTag =
            lesson.headerDiagrams.length > 0
              ? ` _[HD: ${lesson.headerDiagrams.join(', ')}]_`
              : '';
          lines.push(
            `    - ${lesson.code} ${lesson.heading}${hdTag} ([md](${lesson.urls.markdown}))`
          );
        }
      }
    }
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}

export function buildLlmsTxt(origin: string): string {
  const entries = buildCatalogEntries(origin, { includeOutline: false });
  const totalLessons = entries.reduce((sum, e) => sum + e.counts.lessons, 0);
  const totalDiagrams = entries.reduce((sum, e) => sum + e.counts.headerDiagrams, 0);
  const activeCerts = CERTIFICATIONS.filter((c) => c.status === 'active');
  const activeTrackSummary = activeCerts
    .map((c) => `${c.vendorLabel} ${c.shortName} ${c.code}${c.examVersion ? ` ${c.examVersion}` : ''}`)
    .join(' and ');

  const lines: string[] = [
    '# Certopology',
    '',
    `> Enterprise networking study platform (${activeTrackSummary}) with packet-driven Parts -> Lessons, RFC bit-level packet header diagrams, inter-equipment protocol topologies, CLI references, and lab guides. Currently serving ${entries.length} topics, ${totalLessons} focused lessons, and ${totalDiagrams} packet header diagrams.`,
    '',
    '## How Non-Local AI Models Can Fetch Data Efficiently',
    '',
    '- Prefer `.md` (Markdown) or `.txt` (compact token-saving digest) endpoints over HTML pages to eliminate React/CSS overhead.',
    '- Scope large requests with `?part=2` (single part), `?lesson=2.1` (single lesson), or `?sections=lessons,diagrams` (subset of blocks: `overview,lessons,diagrams,cli,interactions,equipment,lab,docs`).',
    `- Search or list all lesson outlines first: ${origin}/api/ai/lessons?format=md`,
    `- Full compact curriculum dump: ${origin}/llms-full.txt`,
    `- Machine-readable API catalog (JSON): ${origin}/api/ai`,
    '',
    '## Generic Lesson Authoring Template & Auto-Diagram Spec',
    '',
    `- [Lesson Authoring Rules & Template (Markdown)](${origin}/api/ai/template?format=md): Complete Certopology lesson rules, RFC header diagram auto-offset rules, and auto-layout equipment diagram rules.`,
    `- [Ready-to-Use AI Authoring Prompt](${origin}/api/ai/template?format=prompt): Copy/fetch prompt instructing an AI model to output valid Certopology topic JSON.`,
    `- [Topic JSON Schema](${origin}/api/ai/template?format=schema): JSON Schema 2020-12 for CertopologyTopicDraft.`,
    `- [Lesson Validator & Auto-Diagram API (POST)](${origin}/api/ai/validate): POST a draft JSON object to validate all QA rules, auto-generate visual diagrams, and receive clean TypeScript output.`,
    '',
  ];

  for (const cert of activeCerts) {
    const certEntries = entries.filter((e) => e.certId === cert.id);
    if (certEntries.length === 0) continue;
    lines.push(`## Topics (${cert.code} ${cert.shortName})`);
    lines.push('');
    for (const entry of certEntries) {
      lines.push(
        `- [${entry.blueprintCode} ${entry.title}](${entry.urls.markdown}) ([compact](${entry.urls.compact}), [json](${entry.urls.json})): ${entry.counts.parts} parts, ${entry.counts.lessons} lessons, ${entry.counts.headerDiagrams} header diagrams — ${entry.subtitle}`
      );
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function buildTemplateMarkdown(
  origin: string,
  promptOptions?: {
    topicId?: string;
    title?: string;
    certId?: string;
    domainId?: string;
    blueprintCode?: string;
  }
): string {
  const lines: string[] = [
    '# Certopology Generic Lesson Authoring Template & Visual Diagram Spec',
    '',
    `> ${LESSON_AUTHORING_RULES.goal}`,
    '',
    '## 1. Structural Rules',
    `- **Parts per Topic:** ${LESSON_AUTHORING_RULES.structure.partsCount.min}–${LESSON_AUTHORING_RULES.structure.partsCount.max} (\`${LESSON_AUTHORING_RULES.structure.partIdPattern}\`)`,
    `- **Lessons per Part:** ${LESSON_AUTHORING_RULES.structure.lessonsPerPart.min}–${LESSON_AUTHORING_RULES.structure.lessonsPerPart.max} (\`${LESSON_AUTHORING_RULES.structure.lessonIdPattern}\`)`,
    ...LESSON_AUTHORING_RULES.structure.partOrder.map((rule) => `- ${rule}`),
    `- **Equipment Diagram:** ${LESSON_AUTHORING_RULES.structure.equipmentDiagramCount}`,
    '',
    '## 2. Lesson Anatomy (Strict Order)',
    ...LESSON_AUTHORING_RULES.lessonAnatomy.map((step) => `- ${step}`),
    '',
    '## 3. Automatic Visual Diagram Creation',
    '### Packet Header Diagrams (`headerDiagrams`)',
    `- Renderer: ${LESSON_AUTHORING_RULES.automaticVisualDiagrams.packetHeaderDiagrams.renderer}`,
    '- Automatically computed when omitted:',
    ...LESSON_AUTHORING_RULES.automaticVisualDiagrams.packetHeaderDiagrams.autoComputed.map(
      (item) => `  - ${item}`
    ),
    '',
    '### Inter-Equipment Topology Diagrams (`equipmentDiagram`)',
    `- Renderer: ${LESSON_AUTHORING_RULES.automaticVisualDiagrams.equipmentDiagrams.renderer}`,
    `- Supported \`layout\` presets: \`${LESSON_AUTHORING_RULES.automaticVisualDiagrams.equipmentDiagrams.layoutPresets.join('` | `')}\``,
    '- Automatically computed when omitted:',
    ...LESSON_AUTHORING_RULES.automaticVisualDiagrams.equipmentDiagrams.autoComputed.map(
      (item) => `  - ${item}`
    ),
    '',
    '## 4. Prose & Accuracy Rules',
    ...LESSON_AUTHORING_RULES.styleRules.map((r) => `- ${r}`),
    '',
    '## 5. Ready-to-Use Web AI Authoring Prompt',
    '```text',
    buildLessonAuthoringPrompt({ ...promptOptions, fetchUrlBase: origin }),
    '```',
    '',
    '## 6. Minimal Valid JSON Example (with Automatic Diagrams)',
    '```json',
    JSON.stringify(SAMPLE_TOPIC_DRAFT, null, 2),
    '```',
    '',
    '## 7. Validation & Conversion',
    `- Interactive Visual Studio & Validator: ${origin}/ai`,
    `- HTTP Validation Endpoint: \`POST ${origin}/api/ai/validate\` (accepts JSON draft, runs all QA rules, auto-computes diagram offsets/coordinates/tones, and returns normalized JSON + TypeScript module).`,
    '',
  ];

  return lines.join('\n');
}
