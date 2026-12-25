import {
  AI_CORS_HEADERS,
  buildCatalogEntries,
  createAiJsonResponse,
  createAiTextResponse,
  findTopicEntry,
  formatCatalogAsMarkdown,
  formatTopicAsCompact,
  formatTopicAsMarkdown,
  getRequestOrigin,
  isDownloadRequested,
  parseExportBlocks,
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

  const cert = url.searchParams.get('cert');
  const domain = url.searchParams.get('domain');
  const tag = url.searchParams.get('tag');
  const q = url.searchParams.get('q');
  const include = (url.searchParams.get('include') || 'outline').trim().toLowerCase();
  const blocks = parseExportBlocks(url.searchParams.get('sections'));
  const format = resolveAiFormat(
    url.searchParams.get('format'),
    request.headers.get('accept'),
    'json'
  );

  const includeOutline = include !== 'summary';
  const entries = buildCatalogEntries(origin, {
    cert,
    domain,
    tag,
    q,
    includeOutline,
  });

  if (include === 'full') {
    const matchedTopics = entries
      .map((entry) => findTopicEntry(entry.id, entry.certId)?.topic)
      .filter((t): t is NonNullable<typeof t> => Boolean(t));

    if (format === 'markdown') {
      const md = matchedTopics
        .map((topic) => formatTopicAsMarkdown(topic, { blocks, origin }))
        .join('\n---\n\n');
      return createAiTextResponse(
        md || '# No matching topics found.\n',
        'markdown',
        200,
        download ? 'certopology-lessons-full.md' : null
      );
    }

    if (format === 'compact') {
      const compact = matchedTopics
        .map((topic) => formatTopicAsCompact(topic, { blocks, origin }))
        .join('\n========================================\n\n');
      return createAiTextResponse(
        compact || 'No matching topics found.\n',
        'compact',
        200,
        download ? 'certopology-lessons-full.txt' : null
      );
    }

    return createAiJsonResponse(
      {
        count: matchedTopics.length,
        filters: { cert, domain, tag, q, include: 'full' },
        topics: matchedTopics,
      },
      200,
      download ? 'certopology-lessons-full.json' : null
    );
  }

  if (format === 'markdown' || format === 'compact') {
    const md = formatCatalogAsMarkdown(origin, entries, includeOutline);
    return createAiTextResponse(
      md,
      format,
      200,
      download ? `certopology-lessons-catalog.${format === 'markdown' ? 'md' : 'txt'}` : null
    );
  }

  return createAiJsonResponse(
    {
      count: entries.length,
      filters: { cert, domain, tag, q, include: includeOutline ? 'outline' : 'summary' },
      usage: {
        fetchSingleTopicMarkdown: `${origin}/api/ai/lessons/{topicId}.md`,
        fetchSinglePartMarkdown: `${origin}/api/ai/lessons/{topicId}.md?part=2`,
        fetchSingleLessonMarkdown: `${origin}/api/ai/lessons/{topicId}.md?lesson=2.1`,
        fetchCompactDigest: `${origin}/api/ai/lessons/{topicId}.txt`,
      },
      topics: entries,
    },
    200,
    download ? 'certopology-lessons-catalog.json' : null
  );
}

export async function OPTIONS(request: Request) {
  if (!isAiInterfaceEnabledForRequest(request)) {
    return createAiDisabledResponse();
  }
  return new Response(null, { status: 204, headers: AI_CORS_HEADERS });
}
