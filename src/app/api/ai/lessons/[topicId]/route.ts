import {
  AI_CORS_HEADERS,
  createAiJsonResponse,
  createAiTextResponse,
  estimateTokens,
  filterTopicForExport,
  findTopicEntry,
  formatTopicAsCompact,
  formatTopicAsMarkdown,
  getRequestOrigin,
  isDownloadRequested,
  parseExportBlocks,
  resolveAiFormat,
  type AiOutputFormat,
} from '@/lib/ai-lesson-exporter';
import {
  createAiDisabledResponse,
  isAiInterfaceEnabledForRequest,
} from '@/lib/app-env';

interface RouteContext {
  params: Promise<{ topicId: string }>;
}

function parseTopicIdAndExtension(rawParam: string): {
  topicId: string;
  extensionFormat: AiOutputFormat | null;
} {
  const lower = rawParam.toLowerCase();
  if (lower.endsWith('.md') || lower.endsWith('.markdown')) {
    return {
      topicId: rawParam.replace(/\.(md|markdown)$/i, ''),
      extensionFormat: 'markdown',
    };
  }
  if (lower.endsWith('.txt') || lower.endsWith('.compact')) {
    return {
      topicId: rawParam.replace(/\.(txt|compact)$/i, ''),
      extensionFormat: 'compact',
    };
  }
  if (lower.endsWith('.json')) {
    return {
      topicId: rawParam.replace(/\.json$/i, ''),
      extensionFormat: 'json',
    };
  }
  return { topicId: rawParam, extensionFormat: null };
}

export async function GET(request: Request, context: RouteContext) {
  if (!isAiInterfaceEnabledForRequest(request)) {
    return createAiDisabledResponse();
  }
  const { topicId: rawTopicId } = await context.params;
  const { topicId, extensionFormat } = parseTopicIdAndExtension(rawTopicId);

  const url = new URL(request.url);
  const origin = getRequestOrigin(request);
  const download = isDownloadRequested(url);
  const cert = url.searchParams.get('cert');
  const part = url.searchParams.get('part');
  const lesson = url.searchParams.get('lesson');
  const blocks = parseExportBlocks(url.searchParams.get('sections') ?? url.searchParams.get('include'));

  const format =
    extensionFormat ??
    resolveAiFormat(
      url.searchParams.get('format'),
      request.headers.get('accept'),
      'json'
    );

  const entry = findTopicEntry(topicId, cert);
  if (!entry) {
    return createAiJsonResponse(
      {
        error: `Topic "${topicId}" not found.`,
        catalogUrl: `${origin}/api/ai/lessons`,
        llmsIndexUrl: `${origin}/llms.txt`,
      },
      404
    );
  }

  const { topic: projected, notFoundReason } = filterTopicForExport(entry.topic, {
    part,
    lesson,
    blocks,
    origin,
  });

  if (notFoundReason) {
    return createAiJsonResponse(
      {
        error: notFoundReason,
        topicId: entry.topic.id,
        availableParts: entry.topic.sections.map((s, i) => ({
          number: i + 1,
          id: s.id,
          heading: s.heading,
          lessonIds: (s.lessons ?? []).map((l) => l.id),
        })),
      },
      404
    );
  }

  const scopeSuffix = lesson
    ? `-lesson-${lesson.replace(/\./g, '-')}`
    : part
      ? `-part-${part}`
      : '';

  if (format === 'markdown') {
    const markdown = formatTopicAsMarkdown(entry.topic, {
      part,
      lesson,
      blocks,
      origin,
    });
    return createAiTextResponse(
      markdown,
      'markdown',
      200,
      download ? `${entry.topic.id}${scopeSuffix}.md` : null
    );
  }

  if (format === 'compact') {
    const compact = formatTopicAsCompact(entry.topic, {
      part,
      lesson,
      blocks,
      origin,
    });
    return createAiTextResponse(
      compact,
      'compact',
      200,
      download ? `${entry.topic.id}${scopeSuffix}.txt` : null
    );
  }

  const markdownPreview = formatTopicAsMarkdown(entry.topic, {
    part,
    lesson,
    blocks,
    origin,
  });

  return createAiJsonResponse(
    {
      meta: {
        certId: entry.cert.id,
        certCode: entry.cert.code,
        topicId: entry.topic.id,
        scopedPart: part ?? null,
        scopedLesson: lesson ?? null,
        blocks: Array.from(blocks),
        estimatedMarkdownTokens: estimateTokens(markdownPreview),
        urls: {
          markdown: `${origin}/api/ai/lessons/${entry.topic.id}.md`,
          compact: `${origin}/api/ai/lessons/${entry.topic.id}.txt`,
          json: `${origin}/api/ai/lessons/${entry.topic.id}.json`,
          web: `${origin}/certs/${entry.cert.id}/topics/${entry.topic.id}`,
        },
      },
      topic: projected,
    },
    200,
    download ? `${entry.topic.id}${scopeSuffix}.json` : null
  );
}

export async function OPTIONS(request: Request) {
  if (!isAiInterfaceEnabledForRequest(request)) {
    return createAiDisabledResponse();
  }
  return new Response(null, { status: 204, headers: AI_CORS_HEADERS });
}
