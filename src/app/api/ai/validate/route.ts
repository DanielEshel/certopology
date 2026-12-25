import {
  AI_CORS_HEADERS,
  createAiJsonResponse,
  estimateTokens,
  formatTopicAsMarkdown,
  getRequestOrigin,
} from '@/lib/ai-lesson-exporter';
import {
  buildExpansionFromTemplate,
  createTopicFromTemplate,
  serializeExpansionToTypeScript,
  serializeTopicToTypeScript,
  type ExpansionDraftInput,
  type TopicTemplateInput,
} from '@/lib/lesson-template';
import { validateExpansionDraft, validateTopic } from '@/lib/lesson-validator';
import {
  createAiDisabledResponse,
  isAiInterfaceEnabledForRequest,
} from '@/lib/app-env';

export async function POST(request: Request) {
  if (!isAiInterfaceEnabledForRequest(request)) {
    return createAiDisabledResponse();
  }
  const origin = getRequestOrigin(request);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return createAiJsonResponse(
      {
        valid: false,
        error: 'Invalid JSON body. Send a CertopologyTopicDraft or CertopologyExpansionDraft JSON object.',
        schemaUrl: `${origin}/api/ai/template?format=schema`,
      },
      400
    );
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return createAiJsonResponse(
      {
        valid: false,
        error: 'Request payload must be a JSON object.',
      },
      400
    );
  }

  const record = body as Record<string, unknown>;

  // Handle Subject Expansion drafts (`mode: 'expand-topic'` or standalone `lesson`/`part` payload)
  if (
    record.mode === 'expand-topic' ||
    ((record.lesson || record.part) && !Array.isArray(record.sections))
  ) {
    try {
      const expansionInput: ExpansionDraftInput = {
        mode: 'expand-topic',
        expansionKind:
          record.expansionKind === 'add-part' || (!record.lesson && Boolean(record.part))
            ? 'add-part'
            : 'add-lesson',
        targetTopicId:
          typeof record.targetTopicId === 'string' && record.targetTopicId.trim()
            ? record.targetTopicId
            : 'target-topic',
        certId: typeof record.certId === 'string' ? record.certId : 'ccnp-enarsi',
        targetPartNumber:
          typeof record.targetPartNumber === 'number' ? record.targetPartNumber : 1,
        targetPartId:
          typeof record.targetPartId === 'string' ? record.targetPartId : undefined,
        insertOrder:
          record.insertOrder === 'before' || record.insertOrder === 'after'
            ? record.insertOrder
            : 'end',
        anchorId: typeof record.anchorId === 'string' ? record.anchorId : undefined,
        lesson: record.lesson as ExpansionDraftInput['lesson'],
        part: record.part as ExpansionDraftInput['part'],
      };

      const built = buildExpansionFromTemplate(expansionInput);
      const validation = validateExpansionDraft(built);
      const typescriptCode = serializeExpansionToTypeScript(built);

      return createAiJsonResponse({
        mode: 'expand-topic',
        valid: validation.valid,
        stats: {
          parts: validation.parts,
          lessons: validation.lessons,
          headerDiagrams: validation.headerDiagrams,
          equipmentDiagrams: validation.equipmentDiagrams,
        },
        errors: validation.errors,
        warnings: validation.warnings,
        normalizedExpansion: built,
        typescriptCode,
      });
    } catch (err) {
      return createAiJsonResponse(
        {
          valid: false,
          error:
            err instanceof Error
              ? `Failed to build expansion from template: ${err.message}`
              : 'Failed to build expansion from template.',
        },
        400
      );
    }
  }

  const draft = body as Partial<TopicTemplateInput>;
  if (!draft.id || !Array.isArray(draft.sections)) {
    return createAiJsonResponse(
      {
        valid: false,
        error: 'Missing required fields: `id` (string) and `sections` (array of Parts), or `mode: "expand-topic"` with `lesson`/`part`.',
        schemaUrl: `${origin}/api/ai/template?format=schema`,
      },
      400
    );
  }

  try {
    const normalizedTopic = createTopicFromTemplate({
      id: draft.id,
      certId: draft.certId ?? 'ccnp-enarsi',
      domainId: draft.domainId ?? 'enarsi-d1',
      blueprintCode: draft.blueprintCode ?? '1.0',
      title: draft.title ?? '',
      subtitle: draft.subtitle ?? '',
      summary: draft.summary ?? '',
      difficulty: draft.difficulty ?? 'Intermediate',
      estimatedMinutes: draft.estimatedMinutes ?? 45,
      protocolTags:
        Array.isArray(draft.protocolTags) && draft.protocolTags.length > 0
          ? draft.protocolTags
          : ['Routing'],
      rfcReferences: draft.rfcReferences,
      officialDocs: draft.officialDocs,
      equipmentInteractions: draft.equipmentInteractions,
      prerequisites: draft.prerequisites,
      relatedTopicIds: draft.relatedTopicIds,
      sections: draft.sections,
      troubleshootingPart: draft.troubleshootingPart,
      cliCommands: draft.cliCommands,
      interactions: draft.interactions,
      labGuide: draft.labGuide,
    });

    const validation = validateTopic(normalizedTopic);
    const markdownPreview = formatTopicAsMarkdown(normalizedTopic, { origin });
    const typescriptCode = serializeTopicToTypeScript(normalizedTopic);

    return createAiJsonResponse({
      mode: 'new-topic',
      valid: validation.valid,
      stats: {
        parts: validation.parts,
        lessons: validation.lessons,
        headerDiagrams: validation.headerDiagrams,
        equipmentDiagrams: validation.equipmentDiagrams,
        estimatedMarkdownTokens: estimateTokens(markdownPreview),
      },
      errors: validation.errors,
      warnings: validation.warnings,
      normalizedTopic,
      markdownPreview,
      typescriptCode,
    });
  } catch (err) {
    return createAiJsonResponse(
      {
        valid: false,
        error:
          err instanceof Error
            ? `Failed to build topic from template: ${err.message}`
            : 'Failed to build topic from template.',
      },
      400
    );
  }
}

export async function OPTIONS(request: Request) {
  if (!isAiInterfaceEnabledForRequest(request)) {
    return createAiDisabledResponse();
  }
  return new Response(null, { status: 204, headers: AI_CORS_HEADERS });
}
