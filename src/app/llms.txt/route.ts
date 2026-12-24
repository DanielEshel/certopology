import {
  AI_CORS_HEADERS,
  buildLlmsTxt,
  createAiTextResponse,
  getRequestOrigin,
  isDownloadRequested,
} from '@/lib/ai-lesson-exporter';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = getRequestOrigin(request);
  const body = buildLlmsTxt(origin);
  const downloadFilename = isDownloadRequested(url) ? 'certopology-llms.txt' : null;
  return createAiTextResponse(body, 'plain', 200, downloadFilename);
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: AI_CORS_HEADERS });
}
