import {
  AI_CORS_HEADERS,
  buildTemplateMarkdown,
  createAiJsonResponse,
  createAiTextResponse,
  getRequestOrigin,
  isDownloadRequested,
} from '@/lib/ai-lesson-exporter';
import {
  LESSON_AUTHORING_RULES,
  LESSON_TEMPLATE_JSON_SCHEMA,
  SAMPLE_TOPIC_DRAFT,
  buildLessonAuthoringPrompt,
  createTopicFromTemplate,
  serializeTopicToTypeScript,
} from '@/lib/lesson-template';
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
  const format = (url.searchParams.get('format') || 'json').trim().toLowerCase();

  const promptOptions = {
    topicId: url.searchParams.get('topicId') ?? undefined,
    title: url.searchParams.get('title') ?? undefined,
    certId: url.searchParams.get('certId') ?? undefined,
    domainId: url.searchParams.get('domainId') ?? undefined,
    blueprintCode: url.searchParams.get('blueprintCode') ?? undefined,
    fetchUrlBase: origin,
  };

  if (format === 'prompt') {
    const prompt = buildLessonAuthoringPrompt(promptOptions);
    const filename = promptOptions.topicId
      ? `${promptOptions.topicId}-authoring-prompt.txt`
      : 'certopology-lesson-prompt.txt';
    return createAiTextResponse(prompt, 'plain', 200, download ? filename : null);
  }

  if (format === 'md' || format === 'markdown') {
    const md = buildTemplateMarkdown(origin, promptOptions);
    return createAiTextResponse(
      md,
      'markdown',
      200,
      download ? 'certopology-lesson-template.md' : null
    );
  }

  if (format === 'schema') {
    return createAiJsonResponse(
      LESSON_TEMPLATE_JSON_SCHEMA,
      200,
      download ? 'certopology-lesson-schema.json' : null
    );
  }

  const normalizedSample = createTopicFromTemplate(SAMPLE_TOPIC_DRAFT);

  return createAiJsonResponse(
    {
      rules: LESSON_AUTHORING_RULES,
      prompt: buildLessonAuthoringPrompt(promptOptions),
      schema: LESSON_TEMPLATE_JSON_SCHEMA,
      endpoints: {
        markdownGuide: `${origin}/api/ai/template?format=md`,
        authoringPrompt: `${origin}/api/ai/template?format=prompt`,
        jsonSchema: `${origin}/api/ai/template?format=schema`,
        validatePost: `${origin}/api/ai/validate`,
        studioUi: `${origin}/ai`,
      },
      sampleDraft: SAMPLE_TOPIC_DRAFT,
      sampleNormalizedTopic: normalizedSample,
      sampleTypeScript: serializeTopicToTypeScript(normalizedSample),
    },
    200,
    download ? 'certopology-lesson-template.json' : null
  );
}

export async function OPTIONS(request: Request) {
  if (!isAiInterfaceEnabledForRequest(request)) {
    return createAiDisabledResponse();
  }
  return new Response(null, { status: 204, headers: AI_CORS_HEADERS });
}
