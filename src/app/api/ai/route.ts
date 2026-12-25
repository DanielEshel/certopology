import { CERTIFICATIONS } from '@/data';
import {
  AI_CORS_HEADERS,
  buildCatalogEntries,
  buildLlmsTxt,
  createAiJsonResponse,
  createAiTextResponse,
  getRequestOrigin,
  isDownloadRequested,
  resolveAiFormat,
} from '@/lib/ai-lesson-exporter';
import {
  createAiDisabledResponse,
  isAiInterfaceEnabledForRequest,
} from '@/lib/app-env';

export async function GET(request: Request) {
  if (!isAiInterfaceEnabledForRequest(request)) {
    return createAiDisabledResponse();
  }
  const url = new URL(request.url);
  const origin = getRequestOrigin(request);
  const download = isDownloadRequested(url);
  const format = resolveAiFormat(
    url.searchParams.get('format'),
    request.headers.get('accept'),
    'json'
  );

  if (format === 'markdown' || format === 'compact') {
    return createAiTextResponse(
      buildLlmsTxt(origin),
      format,
      200,
      download ? `certopology-ai-index.${format === 'markdown' ? 'md' : 'txt'}` : null
    );
  }

  const topics = buildCatalogEntries(origin, { includeOutline: false });
  const totals = topics.reduce(
    (acc, item) => ({
      topics: acc.topics + 1,
      parts: acc.parts + item.counts.parts,
      lessons: acc.lessons + item.counts.lessons,
      headerDiagrams: acc.headerDiagrams + item.counts.headerDiagrams,
      equipmentDiagrams: acc.equipmentDiagrams + item.counts.equipmentDiagrams,
      cliCommands: acc.cliCommands + item.counts.cliCommands,
    }),
    {
      topics: 0,
      parts: 0,
      lessons: 0,
      headerDiagrams: 0,
      equipmentDiagrams: 0,
      cliCommands: 0,
    }
  );

  return createAiJsonResponse({
    name: 'Certopology AI Lesson Interface',
    version: '1.0',
    description:
      'Token-efficient, CORS-enabled HTTP interface for non-local AI models (web Gemini, ChatGPT, Claude, automation agents) to fetch Certopology lessons, packet header diagrams, and the generic lesson authoring template.',
    endpoints: {
      llmsIndex: `${origin}/llms.txt`,
      llmsFullDump: `${origin}/llms-full.txt`,
      lessonsCatalog: `${origin}/api/ai/lessons`,
      lessonsCatalogMarkdown: `${origin}/api/ai/lessons?format=md`,
      singleTopicMarkdown: `${origin}/api/ai/lessons/{topicId}.md`,
      singleTopicCompact: `${origin}/api/ai/lessons/{topicId}.txt`,
      singleTopicJson: `${origin}/api/ai/lessons/{topicId}.json`,
      lessonTemplateMarkdown: `${origin}/api/ai/template?format=md`,
      lessonAuthoringPrompt: `${origin}/api/ai/template?format=prompt`,
      lessonTemplateSchema: `${origin}/api/ai/template?format=schema`,
      lessonValidatorPost: `${origin}/api/ai/validate`,
      interactiveStudio: `${origin}/ai`,
    },
    queryParameters: {
      catalog: ['cert', 'domain', 'tag', 'q', 'include=outline|summary|full', 'format=json|md|compact'],
      singleTopic: [
        'cert',
        'part (e.g. 2, s2, ospf-advanced-s2)',
        'lesson (e.g. 2.1, s2-l1, ospf-advanced-s2-l1)',
        'sections (comma-separated: overview,lessons,diagrams,cli,interactions,equipment,lab,docs,all)',
        'format (md, compact, json — or use .md / .txt / .json path extension)',
      ],
    },
    totals,
    certifications: CERTIFICATIONS.map((c) => ({
      id: c.id,
      code: c.code,
      name: c.name,
      status: c.status,
      domains: c.domains.map((d) => ({
        id: d.id,
        number: d.number,
        title: d.title,
        topicCount: d.topicIds.length,
      })),
    })),
    topics,
  }, 200, download ? 'certopology-ai-index.json' : null);
}

export async function OPTIONS(request: Request) {
  if (!isAiInterfaceEnabledForRequest(request)) {
    return createAiDisabledResponse();
  }
  return new Response(null, { status: 204, headers: AI_CORS_HEADERS });
}
