import {
  AI_CORS_HEADERS,
  createAiTextResponse,
  formatTopicAsCompact,
  formatTopicAsMarkdown,
  getAllTopicEntries,
  getRequestOrigin,
  isDownloadRequested,
  parseExportBlocks,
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
  const certFilter = url.searchParams.get('cert')?.trim().toLowerCase() || null;
  const formatParam = url.searchParams.get('format')?.trim().toLowerCase() || 'compact';
  const blocks = parseExportBlocks(url.searchParams.get('sections'));
  const download = isDownloadRequested(url);

  const entries = getAllTopicEntries().filter(
    ({ cert }) => !certFilter || cert.id.toLowerCase() === certFilter
  );

  const isMarkdown = formatParam === 'md' || formatParam === 'markdown';
  const header = [
    '# Certopology Full Curriculum Export',
    `> Topics: ${entries.length} | Format: ${isMarkdown ? 'markdown' : 'compact'} | Index: ${origin}/llms.txt`,
    '',
  ].join('\n');

  const chunks = entries.map(({ topic }) =>
    isMarkdown
      ? formatTopicAsMarkdown(topic, { blocks, origin })
      : formatTopicAsCompact(topic, { blocks, origin })
  );

  const separator = isMarkdown ? '\n---\n\n' : '\n========================================\n\n';
  const body = `${header}\n${chunks.join(separator)}`;
  const downloadFilename = download
    ? `certopology-llms-full${certFilter ? `-${certFilter}` : ''}.${isMarkdown ? 'md' : 'txt'}`
    : null;

  return createAiTextResponse(body, isMarkdown ? 'markdown' : 'compact', 200, downloadFilename);
}

export async function OPTIONS(request: Request) {
  if (!isAiInterfaceEnabledForRequest(request)) {
    return createAiDisabledResponse();
  }
  return new Response(null, { status: 204, headers: AI_CORS_HEADERS });
}
