'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Layers,
  Network,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  ALL_EXPORT_BLOCKS,
  estimateTokens,
  formatTopicAsMarkdown,
  type AiCertSummary,
  type AiOutputFormat,
  type AiTopicSummary,
  type TopicExportBlock,
} from '@/lib/ai-lesson-formatters';
import {
  LESSON_AUTHORING_RULES,
  SAMPLE_EXPANSION_DRAFT,
  SAMPLE_TOPIC_DRAFT,
  buildExpansionFromTemplate,
  buildLessonAuthoringPrompt,
  createTopicFromTemplate,
  extractJsonFromAiOutput,
  serializeExpansionToTypeScript,
  serializeTopicToTypeScript,
  type CurriculumInsertOrder,
  type ExpansionDraftInput,
  type ExpansionKind,
  type LessonCreationMode,
  type TopicTemplateInput,
} from '@/lib/lesson-template';
import { validateExpansionDraft, validateTopic } from '@/lib/lesson-validator';
import { cn } from '@/lib/utils';
import {
  EquipmentInteractionDiagramCard,
  PacketHeaderDiagramCard,
} from '@/components/subject/ProtocolDiagrams';

export type AiHubTab = 'fetch' | 'template' | 'studio';

interface AiInterfaceHubProps {
  topics: AiTopicSummary[];
  certs: AiCertSummary[];
  initialTopicId?: string;
  initialTab?: AiHubTab;
}

const BLOCK_LABELS: Record<TopicExportBlock, string> = {
  overview: 'Overview',
  lessons: 'Parts & Lessons',
  diagrams: 'Diagrams',
  cli: 'CLI Reference',
  equipment: 'Equipment Matrix',
  interactions: 'Interactions',
  lab: 'Lab Guide',
  docs: 'Official Docs',
};

const DOWNLOAD_PREF_STORAGE_KEY = 'certopology-ai-download-pref';

const DOWNLOAD_FORMAT_OPTIONS: {
  id: AiOutputFormat;
  ext: string;
  shortLabel: string;
  label: string;
  hint: string;
}[] = [
  {
    id: 'markdown',
    ext: '.md',
    shortLabel: 'Markdown (.md)',
    label: 'Markdown (.md)',
    hint: 'Default · Best comprehension/token for RFC tables & CLI',
  },
  {
    id: 'compact',
    ext: '.txt',
    shortLabel: 'Compact (.txt)',
    label: 'Compact Text (.txt)',
    hint: '~30% fewer tokens · Universal file-picker compatibility',
  },
  {
    id: 'json',
    ext: '.json',
    shortLabel: 'JSON (.json)',
    label: 'Structured JSON (.json)',
    hint: 'Strict schema for scripts, APIs & automation',
  },
];

function DownloadSplitButton({
  selectedFormat,
  onSelectFormat,
  onDownload,
  labelPrefix = 'Download',
  align = 'right',
}: {
  selectedFormat: AiOutputFormat;
  onSelectFormat: (fmt: AiOutputFormat) => void;
  onDownload: (fmt: AiOutputFormat) => void;
  labelPrefix?: string;
  align?: 'left' | 'right';
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const activeMeta =
    DOWNLOAD_FORMAT_OPTIONS.find((opt) => opt.id === selectedFormat) ??
    DOWNLOAD_FORMAT_OPTIONS[0];

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => onDownload(selectedFormat)}
        className="inline-flex items-center gap-1.5 rounded-l-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
        title={`${labelPrefix} as ${activeMeta.label}`}
      >
        <Download className="h-3.5 w-3.5" />
        <span>
          {labelPrefix} {activeMeta.ext}
        </span>
      </button>
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label="Choose download file type"
        title="Choose download file type preference (.md, .txt, .json)"
        className="inline-flex items-center rounded-r-lg border-l border-blue-500/70 bg-blue-600 px-2 py-1.5 text-white transition-colors hover:bg-blue-700"
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className={cn(
            'absolute top-full z-30 mt-1.5 w-64 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg dark:border-zinc-700 dark:bg-zinc-900',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Download File Type Preference
          </div>
          {DOWNLOAD_FORMAT_OPTIONS.map((opt) => {
            const isSelected = opt.id === selectedFormat;
            return (
              <button
                key={opt.id}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  onSelectFormat(opt.id);
                  setMenuOpen(false);
                  onDownload(opt.id);
                }}
                className={cn(
                  'flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                  isSelected
                    ? 'bg-blue-50 text-blue-900 dark:bg-blue-950/50 dark:text-blue-200'
                    : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800'
                )}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <span>{opt.label}</span>
                    {opt.id === 'markdown' && (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-zinc-500 dark:text-zinc-400">
                    {opt.hint}
                  </p>
                </div>
                {isSelected && (
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CopyButton({
  text,
  label = 'Copy',
  copiedLabel = 'Copied',
  className,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
        copied
          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800',
        className
      )}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}

export function AiInterfaceHub({
  topics,
  certs,
  initialTopicId,
  initialTab = 'fetch',
}: AiInterfaceHubProps) {
  const [origin, setOrigin] = useState('https://your-certopology-domain.com');
  const [activeTab, setActiveTab] = useState<AiHubTab>(initialTab);

  // Tab 1: Fetch state
  const [selectedTopicId, setSelectedTopicId] = useState<string>(() => {
    if (initialTopicId && topics.some((t) => t.id === initialTopicId)) {
      return initialTopicId;
    }
    return topics[0]?.id ?? '';
  });
  const [selectedPart, setSelectedPart] = useState<string>('');
  const [selectedLesson, setSelectedLesson] = useState<string>('');
  // Default to Markdown (.md): highest AI comprehension per token for RFC tables & CLI
  const [format, setFormat] = useState<AiOutputFormat>('markdown');
  const [downloadPref, setDownloadPref] = useState<AiOutputFormat>('markdown');
  const [selectedBlocks, setSelectedBlocks] = useState<Set<TopicExportBlock>>(
    () => new Set(ALL_EXPORT_BLOCKS)
  );

  // Tab 2: Template & Curriculum Placement state
  const [creationMode, setCreationMode] = useState<LessonCreationMode>('new-topic');
  const [newTopicId, setNewTopicId] = useState('bfd-operations');
  const [newTitle, setNewTitle] = useState('Bidirectional Forwarding Detection (BFD)');
  const [newCertId, setNewCertId] = useState(certs[0]?.id ?? 'ccnp-enarsi');
  const [newDomainId, setNewDomainId] = useState(certs[0]?.domains[0]?.id ?? 'enarsi-d1');
  const [newBlueprintCode, setNewBlueprintCode] = useState('1.10');
  const [insertOrder, setInsertOrder] = useState<CurriculumInsertOrder>('end');
  const [anchorTopicId, setAnchorTopicId] = useState<string>('');
  const [expansionKind, setExpansionKind] = useState<ExpansionKind>('add-lesson');
  const [expandTargetTopicId, setExpandTargetTopicId] = useState<string>(
    initialTopicId && topics.some((t) => t.id === initialTopicId)
      ? initialTopicId
      : topics.find((t) => t.id === 'ospf-advanced')?.id ?? topics[0]?.id ?? ''
  );
  const [expandPartNumber, setExpandPartNumber] = useState<number>(2);
  const [anchorLessonCode, setAnchorLessonCode] = useState<string>('');
  const [focusNotes, setFocusNotes] = useState<string>('');
  const [quickPasteInput, setQuickPasteInput] = useState<string>('');

  // Tab 3: Studio / Validator state
  const [draftJson, setDraftJson] = useState<string>(() =>
    JSON.stringify(SAMPLE_TOPIC_DRAFT, null, 2)
  );
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [studioOutputView, setStudioOutputView] = useState<'diagrams' | 'typescript' | 'markdown'>(
    'diagrams'
  );
  const tab2FileInputRef = useRef<HTMLInputElement>(null);
  const tab3FileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      setOrigin(window.location.origin);
    }
    try {
      const saved = window.localStorage.getItem(DOWNLOAD_PREF_STORAGE_KEY);
      if (saved === 'markdown' || saved === 'compact' || saved === 'json') {
        setDownloadPref(saved);
        setFormat(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const updateDownloadPref = (next: AiOutputFormat) => {
    setDownloadPref(next);
    setFormat(next);
    try {
      window.localStorage.setItem(DOWNLOAD_PREF_STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  };

  const selectedTopic = useMemo(
    () => topics.find((t) => t.id === selectedTopicId) ?? topics[0],
    [topics, selectedTopicId]
  );

  const selectedPartObj = useMemo(() => {
    if (!selectedTopic || !selectedPart) return undefined;
    return selectedTopic.parts.find((p) => String(p.number) === selectedPart);
  }, [selectedTopic, selectedPart]);

  const handleTopicChange = (nextId: string) => {
    setSelectedTopicId(nextId);
    setSelectedPart('');
    setSelectedLesson('');
  };

  const handlePartChange = (nextPart: string) => {
    setSelectedPart(nextPart);
    setSelectedLesson('');
  };

  const toggleBlock = (block: TopicExportBlock) => {
    setSelectedBlocks((prev) => {
      const next = new Set(prev);
      if (next.has(block)) {
        if (next.size > 1) next.delete(block);
      } else {
        next.add(block);
      }
      return next;
    });
  };

  const fetchEndpointPath = useMemo(() => {
    if (!selectedTopic) return '/llms.txt';
    const ext = format === 'markdown' ? '.md' : format === 'compact' ? '.txt' : '.json';
    const params = new URLSearchParams();
    if (selectedPart) params.set('part', selectedPart);
    if (selectedLesson) params.set('lesson', selectedLesson);
    if (selectedBlocks.size < ALL_EXPORT_BLOCKS.length) {
      params.set('sections', Array.from(selectedBlocks).join(','));
    }
    const qs = params.toString();
    return `/api/ai/lessons/${selectedTopic.id}${ext}${qs ? `?${qs}` : ''}`;
  }, [selectedTopic, format, selectedPart, selectedLesson, selectedBlocks]);

  const fetchEndpointUrl = useMemo(
    () => `${origin}${fetchEndpointPath}`,
    [origin, fetchEndpointPath]
  );

  const [livePreviewContent, setLivePreviewContent] = useState<string>('');
  const [previewLoading, setPreviewLoading] = useState<boolean>(true);
  const [previewError, setPreviewError] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab !== 'fetch') return;
    const controller = new AbortController();
    setPreviewLoading(true);
    setPreviewError(null);

    fetch(fetchEndpointPath, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.text();
      })
      .then((text) => {
        setLivePreviewContent(text);
        setPreviewLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setPreviewError(err instanceof Error ? err.message : 'Failed to load preview');
        setPreviewLoading(false);
      });

    return () => controller.abort();
  }, [fetchEndpointPath, activeTab]);

  const previewTokens = useMemo(
    () => estimateTokens(livePreviewContent),
    [livePreviewContent]
  );

  const geminiFetchPrompt = useMemo(() => {
    if (!selectedTopic) return '';
    return `Fetch and read this Certopology study lesson cleanly from ${fetchEndpointUrl}\n\nUse the RFC packet header fields, IOS-XE defaults, and edge cases in that document to explain the topic or quiz me on it.`;
  }, [selectedTopic, fetchEndpointUrl]);

  const selectedCertMeta = useMemo(
    () => certs.find((c) => c.id === newCertId) ?? certs[0],
    [certs, newCertId]
  );

  const selectedDomainMeta = useMemo(
    () =>
      selectedCertMeta?.domains.find((d) => d.id === newDomainId) ??
      selectedCertMeta?.domains[0],
    [selectedCertMeta, newDomainId]
  );

  const domainTopicsForPlacement = useMemo(
    () =>
      topics.filter(
        (t) =>
          t.certId === (selectedCertMeta?.id ?? newCertId) &&
          t.domainId === (selectedDomainMeta?.id ?? newDomainId)
      ),
    [topics, selectedCertMeta, selectedDomainMeta, newCertId, newDomainId]
  );

  const expandTargetTopic = useMemo(
    () => topics.find((t) => t.id === expandTargetTopicId) ?? topics[0],
    [topics, expandTargetTopicId]
  );

  const expandTargetPart = useMemo(() => {
    if (!expandTargetTopic) return undefined;
    return (
      expandTargetTopic.parts.find((p) => p.number === expandPartNumber) ??
      expandTargetTopic.parts[0]
    );
  }, [expandTargetTopic, expandPartNumber]);

  const handleCreationCertChange = (nextCertId: string) => {
    setNewCertId(nextCertId);
    const cert = certs.find((c) => c.id === nextCertId);
    const firstDomain = cert?.domains[0];
    if (firstDomain) {
      setNewDomainId(firstDomain.id);
    }
    setAnchorTopicId('');
  };

  const handleExpandTargetTopicChange = (nextTopicId: string) => {
    setExpandTargetTopicId(nextTopicId);
    setExpandPartNumber(1);
    setAnchorLessonCode('');
  };

  const importAiResultIntoStudio = (
    rawText: string,
    fileName?: string | null
  ) => {
    const cleaned = extractJsonFromAiOutput(rawText);
    setDraftJson(cleaned || rawText);
    setUploadedFileName(fileName ?? null);
    setActiveTab('studio');
  };

  const handleUploadedFile = (file: File | null | undefined, switchToStudio = false) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const cleaned = extractJsonFromAiOutput(text);
      setDraftJson(cleaned || text);
      setUploadedFileName(file.name);
      if (switchToStudio) {
        setActiveTab('studio');
      }
    };
    reader.readAsText(file);
  };

  const customAuthoringPrompt = useMemo(() => {
    const anchorTopic = domainTopicsForPlacement.find(
      (t) => t.id === anchorTopicId
    );
    const anchorLesson = expandTargetPart?.lessons.find(
      (l) => l.code === anchorLessonCode
    );
    const targetCertForExpand = certs.find(
      (c) => c.id === expandTargetTopic?.certId
    );

    return buildLessonAuthoringPrompt({
      mode: creationMode,
      topicId: newTopicId,
      title: newTitle,
      certId:
        creationMode === 'expand-topic'
          ? expandTargetTopic?.certId ?? newCertId
          : selectedCertMeta?.id ?? newCertId,
      certLabel:
        creationMode === 'expand-topic'
          ? targetCertForExpand?.code ?? expandTargetTopic?.certId
          : selectedCertMeta?.code ?? newCertId,
      domainId: selectedDomainMeta?.id ?? newDomainId,
      domainLabel: selectedDomainMeta
        ? `${selectedDomainMeta.number} ${selectedDomainMeta.title}`
        : newDomainId,
      blueprintCode: newBlueprintCode,
      insertOrder,
      anchorTopicId: anchorTopic?.id,
      anchorTopicTitle: anchorTopic?.title,
      existingDomainTopics: domainTopicsForPlacement.map((t) => ({
        blueprintCode: t.blueprintCode,
        id: t.id,
        title: t.title,
      })),
      expansionKind,
      targetTopicId: expandTargetTopic?.id,
      targetTopicTitle: expandTargetTopic?.title,
      targetPartNumber: expandTargetPart?.number ?? expandPartNumber,
      targetPartId: expandTargetPart?.id,
      targetPartHeading: expandTargetPart?.heading,
      anchorLessonCode: anchorLesson?.code,
      anchorLessonHeading: anchorLesson?.heading,
      existingPartsOutline: expandTargetTopic?.parts,
      focusNotes,
      fetchUrlBase: origin,
    });
  }, [
    creationMode,
    newTopicId,
    newTitle,
    newCertId,
    newDomainId,
    newBlueprintCode,
    insertOrder,
    anchorTopicId,
    domainTopicsForPlacement,
    selectedCertMeta,
    selectedDomainMeta,
    expansionKind,
    expandTargetTopic,
    expandTargetPart,
    expandPartNumber,
    anchorLessonCode,
    focusNotes,
    certs,
    origin,
  ]);

  const studioEvaluation = useMemo(() => {
    try {
      const cleaned = extractJsonFromAiOutput(draftJson);
      if (!cleaned) {
        return { parseError: 'Paste Gemini’s JSON output or upload a .json / .md / .txt file.' };
      }
      const parsed = JSON.parse(cleaned) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { parseError: 'Input must be a JSON object.' };
      }

      // Detect Subject Expansion draft (`expand-topic` or standalone `lesson`/`part`)
      if (
        parsed.mode === 'expand-topic' ||
        ((parsed.lesson || parsed.part) && !Array.isArray(parsed.sections))
      ) {
        const expInput: ExpansionDraftInput = {
          mode: 'expand-topic',
          expansionKind:
            parsed.expansionKind === 'add-part' ||
            (!parsed.lesson && Boolean(parsed.part))
              ? 'add-part'
              : 'add-lesson',
          targetTopicId:
            typeof parsed.targetTopicId === 'string' && parsed.targetTopicId.trim()
              ? parsed.targetTopicId
              : expandTargetTopicId || 'target-topic',
          certId:
            typeof parsed.certId === 'string' ? parsed.certId : 'ccnp-enarsi',
          targetPartNumber:
            typeof parsed.targetPartNumber === 'number'
              ? parsed.targetPartNumber
              : expandPartNumber,
          targetPartId:
            typeof parsed.targetPartId === 'string'
              ? parsed.targetPartId
              : undefined,
          insertOrder:
            parsed.insertOrder === 'before' || parsed.insertOrder === 'after'
              ? parsed.insertOrder
              : 'end',
          anchorId:
            typeof parsed.anchorId === 'string' ? parsed.anchorId : undefined,
          lesson: parsed.lesson as ExpansionDraftInput['lesson'],
          part: parsed.part as ExpansionDraftInput['part'],
        };

        const expansion = buildExpansionFromTemplate(expInput);
        const validation = validateExpansionDraft(expansion);
        const typescript = serializeExpansionToTypeScript(expansion);

        const allHeaderDiagrams =
          expansion.expansionKind === 'add-part' && expansion.part
            ? [
                ...(expansion.part.headerDiagram ? [expansion.part.headerDiagram] : []),
                ...(expansion.part.lessons ?? []).flatMap(
                  (l) => l.headerDiagrams ?? []
                ),
              ]
            : expansion.lesson?.headerDiagrams ?? [];
        const allEquipmentDiagrams =
          expansion.expansionKind === 'add-part' && expansion.part?.equipmentDiagram
            ? [expansion.part.equipmentDiagram]
            : [];

        const mdLines =
          expansion.expansionKind === 'add-part' && expansion.part
            ? [
                `# Expansion Part for \`${expansion.targetTopicId}\` (Part ${expansion.targetPartNumber})`,
                `## ${expansion.part.heading} (\`${expansion.part.id}\`)`,
                `_${expansion.part.summary}_`,
                '',
                ...expansion.part.content,
                '',
                ...(expansion.part.lessons ?? []).flatMap((l, idx) => [
                  `### ${expansion.targetPartNumber}.${idx + 1} ${l.heading} (\`${l.id}\`)`,
                  ...l.content,
                  '',
                ]),
              ]
            : expansion.lesson
              ? [
                  `# Expansion Lesson for \`${expansion.targetTopicId}\` (Part ${expansion.targetPartNumber})`,
                  `### ${expansion.lesson.heading} (\`${expansion.lesson.id}\`)`,
                  ...(expansion.lesson.summary ? [`_${expansion.lesson.summary}_`, ''] : []),
                  ...expansion.lesson.content,
                  '',
                ]
              : [];

        return {
          parseError: null as string | null,
          kind: 'expansion' as const,
          fileStem: `${expansion.targetTopicId}-${expansion.expansionKind}`,
          placementSummary: `Expansion (${expansion.expansionKind === 'add-lesson' ? 'New Lesson' : 'New Part'}) for \`${expansion.targetTopicId}\` · Part ${expansion.targetPartNumber} (${expansion.insertOrder}${expansion.anchorId ? ` ${expansion.anchorId}` : ''}) -> src/data/${expansion.certId === 'ccnp-enarsi' ? 'enarsi' : expansion.certId === 'ccna-200-301' ? 'ccna' : expansion.certId}/topics/${expansion.targetTopicId}.ts`,
          normalizedData: expansion,
          validation,
          typescript,
          markdown: mdLines.join('\n').trim() + '\n',
          allHeaderDiagrams,
          allEquipmentDiagrams,
        };
      }

      const topicDraft = parsed as Partial<TopicTemplateInput>;
      if (!topicDraft.id || !Array.isArray(topicDraft.sections)) {
        return {
          parseError:
            'Missing required fields: provide a New Topic (`id` + `sections[]`) OR a Subject Expansion (`mode: "expand-topic"` + `lesson` or `part`).',
        };
      }
      const topic = createTopicFromTemplate({
        id: topicDraft.id,
        certId: topicDraft.certId ?? 'ccnp-enarsi',
        domainId: topicDraft.domainId ?? 'enarsi-d1',
        blueprintCode: topicDraft.blueprintCode ?? '1.0',
        title: topicDraft.title ?? '',
        subtitle: topicDraft.subtitle ?? '',
        summary: topicDraft.summary ?? '',
        difficulty: topicDraft.difficulty ?? 'Intermediate',
        estimatedMinutes: topicDraft.estimatedMinutes ?? 45,
        protocolTags:
          Array.isArray(topicDraft.protocolTags) && topicDraft.protocolTags.length > 0
            ? topicDraft.protocolTags
            : ['Routing'],
        rfcReferences: topicDraft.rfcReferences,
        officialDocs: topicDraft.officialDocs,
        equipmentInteractions: topicDraft.equipmentInteractions,
        prerequisites: topicDraft.prerequisites,
        relatedTopicIds: topicDraft.relatedTopicIds,
        sections: topicDraft.sections,
        troubleshootingPart: topicDraft.troubleshootingPart,
        cliCommands: topicDraft.cliCommands,
        interactions: topicDraft.interactions,
        labGuide: topicDraft.labGuide,
      });

      const validation = validateTopic(topic);
      const typescript = serializeTopicToTypeScript(topic);
      const markdown = formatTopicAsMarkdown(topic, { origin });

      const allHeaderDiagrams = topic.sections.flatMap((part) => [
        ...(part.headerDiagram ? [part.headerDiagram] : []),
        ...(part.lessons ?? []).flatMap((l) => l.headerDiagrams ?? []),
      ]);
      const allEquipmentDiagrams = topic.sections
        .map((part) => part.equipmentDiagram)
        .filter((d): d is NonNullable<typeof d> => Boolean(d));

      return {
        parseError: null as string | null,
        kind: 'topic' as const,
        fileStem: topic.id,
        placementSummary: `New Subject \`${topic.id}\` (${topic.blueprintCode}) in \`${topic.certId}\` / \`${topic.domainId}\` -> src/data/${topic.certId === 'ccnp-enarsi' ? 'enarsi' : topic.certId === 'ccna-200-301' ? 'ccna' : topic.certId}/topics/${topic.id}.ts`,
        normalizedData: topic,
        validation,
        typescript,
        markdown,
        allHeaderDiagrams,
        allEquipmentDiagrams,
      };
    } catch (err) {
      return {
        parseError:
          err instanceof Error ? err.message : 'Unable to parse JSON input.',
      };
    }
  }, [draftJson, origin, expandTargetTopicId, expandPartNumber]);

  const triggerFileDownload = (
    content: string,
    filename: string,
    mimeType = 'text/plain;charset=utf-8'
  ) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const triggerUrlDownload = (href: string, filename: string) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const buildScopedEndpointPath = (
    targetFormat: AiOutputFormat,
    withDownload = false
  ) => {
    if (!selectedTopic) {
      return targetFormat === 'markdown'
        ? `/api/ai?format=md${withDownload ? '&download=1' : ''}`
        : targetFormat === 'compact'
          ? `/llms.txt${withDownload ? '?download=1' : ''}`
          : `/api/ai${withDownload ? '?download=1' : ''}`;
    }
    const ext =
      targetFormat === 'markdown'
        ? '.md'
        : targetFormat === 'compact'
          ? '.txt'
          : '.json';
    const params = new URLSearchParams();
    if (selectedPart) params.set('part', selectedPart);
    if (selectedLesson) params.set('lesson', selectedLesson);
    if (selectedBlocks.size < ALL_EXPORT_BLOCKS.length) {
      params.set('sections', Array.from(selectedBlocks).join(','));
    }
    if (withDownload) params.set('download', '1');
    const qs = params.toString();
    return `/api/ai/lessons/${selectedTopic.id}${ext}${qs ? `?${qs}` : ''}`;
  };

  const getScopedDownloadFilename = (targetFormat: AiOutputFormat) => {
    if (!selectedTopic) return `certopology-llms.${targetFormat === 'markdown' ? 'md' : targetFormat === 'compact' ? 'txt' : 'json'}`;
    const ext =
      targetFormat === 'markdown'
        ? 'md'
        : targetFormat === 'compact'
          ? 'txt'
          : 'json';
    const scopeSuffix = selectedLesson
      ? `-lesson-${selectedLesson.replace(/\./g, '-')}`
      : selectedPart
        ? `-part-${selectedPart}`
        : '';
    return `${selectedTopic.id}${scopeSuffix}.${ext}`;
  };

  const handleDownloadPreview = (targetFormat: AiOutputFormat = downloadPref) => {
    if (targetFormat === format && livePreviewContent && !previewLoading && !previewError) {
      const mime =
        targetFormat === 'json'
          ? 'application/json;charset=utf-8'
          : targetFormat === 'markdown'
            ? 'text/markdown;charset=utf-8'
            : 'text/plain;charset=utf-8';
      triggerFileDownload(
        livePreviewContent,
        getScopedDownloadFilename(targetFormat),
        mime
      );
      return;
    }
    triggerUrlDownload(
      buildScopedEndpointPath(targetFormat, true),
      getScopedDownloadFilename(targetFormat)
    );
  };

  const starterTsCode = useMemo(
    () => `import { createTopicFromTemplate } from '@/lib/lesson-template';

export const myNewTopic = createTopicFromTemplate({
  id: '${newTopicId}',
  certId: '${newCertId}',
  domainId: '${newDomainId}',
  blueprintCode: '${newBlueprintCode}',
  title: '${newTitle}',
  subtitle: 'Concise mechanism & packet framing summary',
  summary: 'One-paragraph executive briefing.',
  difficulty: 'Intermediate',
  estimatedMinutes: 45,
  protocolTags: ['Routing', 'Troubleshooting'],
  sections: [
    {
      heading: 'Fundamentals & Wire Framing',
      summary: 'One-sentence overview of Part 1.',
      content: ['Introductory paragraph explaining scope and purpose.'],
      // Node x/y coordinates and tones are auto-computed!
      equipmentDiagram: {
        title: 'Protocol Equipment Interaction',
        caption: 'Automatic collision-free SVG topology.',
        layout: 'auto',
        nodes: [
          { id: 'r1', label: 'Edge-R1', role: 'Primary Speaker' },
          { id: 'r2', label: 'Core-R2', role: 'Peer Router' },
        ],
        links: [
          { fromId: 'r1', toId: 'r2', label: 'Control Packets', protocol: 'UDP 3784', bidirectional: true },
        ],
      },
      lessons: [
        {
          heading: 'Core Mechanism & Header Layout',
          content: ['Paragraph 1: what it is and why it exists.'],
          // Offsets, totalOverheadBytes, and colorTones are auto-computed!
          headerDiagrams: [
            {
              title: 'Protocol Header',
              subtitle: 'RFC field layout',
              encapsulationStack: ['Ethernet II', 'IPv4', 'UDP', 'Protocol Header'],
              fields: [
                { name: 'Version', bits: '8 bits', valueExample: '1', description: 'Protocol version.' },
                { name: 'Type', bits: '8 bits', valueExample: '1', description: 'Message type.' },
                { name: 'Length', bits: '16 bits', valueExample: '24', description: 'Header length in bytes.' },
              ],
            },
          ],
        },
        // ... >= 2 lessons per part
      ],
      keyTakeaways: ['Takeaway 1.', 'Takeaway 2.', 'Takeaway 3.'],
    },
    // ... Parts 2..N-1
  ],
  // Dedicated final part guarantees edgeCases only appear in Troubleshooting
  troubleshootingPart: {
    summary: 'Diagnose common misconfigurations and failure modes.',
    content: ['Systematic verification workflow.'],
    lessons: [ /* >= 2 lessons */ ],
    edgeCases: [ /* 3–8 edge cases */ ],
    keyTakeaways: ['Takeaway 1.', 'Takeaway 2.', 'Takeaway 3.'],
  },
});`,
    [newTopicId, newCertId, newDomainId, newBlueprintCode, newTitle]
  );

  const handleDownloadTs = () => {
    if (!('typescript' in studioEvaluation) || !studioEvaluation.fileStem) return;
    triggerFileDownload(
      studioEvaluation.typescript,
      `${studioEvaluation.fileStem}.ts`,
      'text/typescript;charset=utf-8'
    );
  };

  const handleDownloadStudioMarkdown = () => {
    if (!('markdown' in studioEvaluation) || !studioEvaluation.fileStem) return;
    triggerFileDownload(
      studioEvaluation.markdown,
      `${studioEvaluation.fileStem}.md`,
      'text/markdown;charset=utf-8'
    );
  };

  const handleDownloadStudioJson = () => {
    if (!('normalizedData' in studioEvaluation) || !studioEvaluation.fileStem) return;
    triggerFileDownload(
      JSON.stringify(studioEvaluation.normalizedData, null, 2),
      `${studioEvaluation.fileStem}.json`,
      'application/json;charset=utf-8'
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
            <Bot className="h-3.5 w-3.5" />
            <span>Web AI Fetch API & Generic Lesson Authoring Studio</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-3xl">
            AI Lesson Interface & Template Studio
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Give non-local AI models (such as web-based Gemini, ChatGPT, or Claude) fast, zero-HTML Markdown/JSON endpoints to read any Certopology lesson — and author new rule-compliant lessons with automatic RFC packet header diagrams and auto-laid-out equipment topologies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Global Download File Type Preference */}
          <div
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900"
            title="Default download file type across all AI exports"
          >
            <span className="px-2 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              Download as:
            </span>
            {DOWNLOAD_FORMAT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateDownloadPref(opt.id)}
                className={cn(
                  'rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors',
                  downloadPref === opt.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                )}
                title={opt.hint}
              >
                {opt.ext}
              </button>
            ))}
          </div>

          <div className="inline-flex overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <a
              href="/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <span>/llms.txt</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={
                downloadPref === 'markdown'
                  ? '/api/ai?format=md&download=1'
                  : downloadPref === 'compact'
                    ? '/llms.txt?download=1'
                    : '/api/ai?download=1'
              }
              download={
                downloadPref === 'markdown'
                  ? 'certopology-ai-index.md'
                  : downloadPref === 'compact'
                    ? 'certopology-llms.txt'
                    : 'certopology-ai-index.json'
              }
              title={`Download AI index as ${downloadPref === 'markdown' ? '.md' : downloadPref === 'compact' ? '.txt' : '.json'}`}
              className="inline-flex items-center border-l border-zinc-200 px-2.5 py-2 text-zinc-600 hover:bg-zinc-50 hover:text-blue-600 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-blue-400"
            >
              <Download className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="inline-flex overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <a
              href="/api/ai"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <span>/api/ai</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="/api/ai?download=1"
              download="certopology-ai-index.json"
              title="Download certopology-ai-index.json"
              className="inline-flex items-center border-l border-zinc-200 px-2.5 py-2 text-zinc-600 hover:bg-zinc-50 hover:text-blue-600 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-blue-400"
            >
              <Download className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Primary Tab Bar */}
      <div className="mb-6 flex flex-wrap gap-2 rounded-xl border border-zinc-200 bg-zinc-100/80 p-1.5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <button
          type="button"
          onClick={() => setActiveTab('fetch')}
          className={cn(
            'inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm',
            activeTab === 'fetch'
              ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
              : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
          )}
        >
          <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <span>1. Fetch Lessons (Web AI Endpoints)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('template')}
          className={cn(
            'inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm',
            activeTab === 'template'
              ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
              : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
          )}
        >
          <Sparkles className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          <span>2. Generic Lesson Template & Rules</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('studio')}
          className={cn(
            'inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm',
            activeTab === 'studio'
              ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
              : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
          )}
        >
          <Wand2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>3. Live Validator & Visual Diagram Studio</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: WEB AI LESSON FETCHER                                        */}
      {/* =================================================================== */}
      {activeTab === 'fetch' && (
        <div className="space-y-6">
          {/* Standard Discovery Endpoints */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'AI Discovery Index',
                path: '/llms.txt',
                desc: 'Standard llms.txt directory of all topics, endpoints & template links.',
                downloads: {
                  markdown: {
                    href: '/api/ai?format=md&download=1',
                    name: 'certopology-ai-index.md',
                  },
                  compact: {
                    href: '/llms.txt?download=1',
                    name: 'certopology-llms.txt',
                  },
                  json: {
                    href: '/api/ai?download=1',
                    name: 'certopology-ai-index.json',
                  },
                },
              },
              {
                title: 'Full Curriculum Export',
                path:
                  downloadPref === 'markdown'
                    ? '/llms-full.txt?format=md'
                    : downloadPref === 'compact'
                      ? '/llms-full.txt'
                      : '/api/ai/lessons?include=full&format=json',
                desc: 'Entire active curriculum in one download (.md for rich tables, .txt for ~30% fewer tokens).',
                downloads: {
                  markdown: {
                    href: '/llms-full.txt?format=md&download=1',
                    name: 'certopology-llms-full.md',
                  },
                  compact: {
                    href: '/llms-full.txt?format=compact&download=1',
                    name: 'certopology-llms-full.txt',
                  },
                  json: {
                    href: '/api/ai/lessons?include=full&format=json&download=1',
                    name: 'certopology-lessons-full.json',
                  },
                },
              },
              {
                title: 'Searchable Outline Catalog',
                path: '/api/ai/lessons?format=md',
                desc: 'Every Part, Lesson, and Header Diagram title with direct links.',
                downloads: {
                  markdown: {
                    href: '/api/ai/lessons?format=md&download=1',
                    name: 'certopology-lessons-catalog.md',
                  },
                  compact: {
                    href: '/api/ai/lessons?format=compact&download=1',
                    name: 'certopology-lessons-catalog.txt',
                  },
                  json: {
                    href: '/api/ai/lessons?format=json&download=1',
                    name: 'certopology-lessons-catalog.json',
                  },
                },
              },
              {
                title: 'Lesson Authoring Template',
                path: '/api/ai/template?format=md',
                desc: 'Full Certopology lesson rules, auto-diagram spec & JSON example.',
                downloads: {
                  markdown: {
                    href: '/api/ai/template?format=md&download=1',
                    name: 'certopology-lesson-template.md',
                  },
                  compact: {
                    href: '/api/ai/template?format=prompt&download=1',
                    name: 'certopology-lesson-prompt.txt',
                  },
                  json: {
                    href: '/api/ai/template?format=json&download=1',
                    name: 'certopology-lesson-template.json',
                  },
                },
              },
            ].map((item) => {
              const fullUrl = `${origin}${item.path}`;
              return (
                <div
                  key={item.title}
                  className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        {item.title}
                      </h3>
                      <a
                        href={item.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline dark:text-blue-400"
                        title={`Open ${item.path} in new tab`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                    <p className="mt-1.5 truncate font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.path}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {item.desc}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 pt-2">
                    <CopyButton
                      text={fullUrl}
                      label="Copy URL"
                      className="flex-1 justify-center"
                    />
                    <DownloadSplitButton
                      selectedFormat={downloadPref}
                      onSelectFormat={updateDownloadPref}
                      onDownload={(fmt) => {
                        const target = item.downloads[fmt];
                        triggerUrlDownload(target.href, target.name);
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Scoped Endpoint Builder */}
          <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
            {/* Controls Column */}
            <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Build Scoped Fetch URL
              </h2>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Topic
                </label>
                <select
                  value={selectedTopicId}
                  onChange={(e) => handleTopicChange(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  {certs
                    .filter((cert) => topics.some((t) => t.certId === cert.id))
                    .map((cert) => (
                      <optgroup key={cert.id} label={`${cert.code} — ${cert.name}`}>
                        {topics
                          .filter((topic) => topic.certId === cert.id)
                          .map((topic) => (
                            <option key={topic.id} value={topic.id}>
                              {topic.blueprintCode} — {topic.title}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                </select>
              </div>

              {selectedTopic && (
                <>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Scope to Part (optional — saves 70–85% tokens)
                    </label>
                    <select
                      value={selectedPart}
                      onChange={(e) => handlePartChange(e.target.value)}
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    >
                      <option value="">All Parts ({selectedTopic.parts.length})</option>
                      {selectedTopic.parts.map((sec) => (
                        <option key={sec.id} value={String(sec.number)}>
                          Part {sec.number}: {sec.heading}
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedPartObj && selectedPartObj.lessons.length > 0 && (
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Scope to Single Lesson (optional)
                      </label>
                      <select
                        value={selectedLesson}
                        onChange={(e) => setSelectedLesson(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      >
                        <option value="">
                          All Lessons in Part {selectedPart} ({selectedPartObj.lessons.length})
                        </option>
                        {selectedPartObj.lessons.map((lesson) => (
                          <option key={lesson.id} value={lesson.code}>
                            {lesson.code} {lesson.heading}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Response Format
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'markdown', label: 'Markdown (.md)' },
                      { id: 'compact', label: 'Compact (.txt)' },
                      { id: 'json', label: 'JSON (.json)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateDownloadPref(opt.id)}
                      className={cn(
                        'rounded-lg border px-2 py-2 text-[11px] font-semibold transition-colors',
                        format === opt.id
                          ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Included Blocks
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_EXPORT_BLOCKS.map((block) => {
                    const active = selectedBlocks.has(block);
                    return (
                      <button
                        key={block}
                        type="button"
                        onClick={() => toggleBlock(block)}
                        className={cn(
                          'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                          active
                            ? 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                            : 'border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                        )}
                      >
                        {BLOCK_LABELS[block]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedTopic && (
                <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800">
                  <Link
                    href={`/certs/${selectedTopic.certId}/topics/${selectedTopic.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <span>Open visual lesson page</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Output & Copy Column */}
            <div className="flex min-w-0 flex-col space-y-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Live AI Endpoint & Payload Preview
                  </h2>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    ~{previewTokens.toLocaleString()} tokens
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton text={fetchEndpointUrl} label="Copy URL" />
                  <CopyButton
                    text={geminiFetchPrompt}
                    label="Copy Gemini Prompt"
                    copiedLabel="Prompt Copied"
                  />
                  <CopyButton
                    text={livePreviewContent}
                    label="Copy Raw Content"
                    copiedLabel="Content Copied"
                  />
                  <DownloadSplitButton
                    selectedFormat={downloadPref}
                    onSelectFormat={updateDownloadPref}
                    onDownload={(fmt) => handleDownloadPreview(fmt)}
                  />
                  <a
                    href={fetchEndpointUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-500/20 dark:text-blue-300"
                  >
                    <span>Open</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                GET {fetchEndpointUrl}
              </div>

              <pre className="max-h-[540px] flex-1 overflow-auto rounded-lg border border-zinc-200 bg-zinc-950 p-4 font-mono text-[12px] leading-relaxed text-zinc-100 dark:border-zinc-800">
                {previewLoading
                  ? 'Loading live endpoint preview...'
                  : previewError
                    ? `Preview error: ${previewError}`
                    : livePreviewContent}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: GENERIC LESSON TEMPLATE & AUTHORING RULES                    */}
      {/* =================================================================== */}
      {activeTab === 'template' && (
        <div className="space-y-6">
          {/* Clear 3-Step Guide for Prompting Web AI Models */}
          <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-4 dark:border-blue-900/50 dark:bg-blue-950/20">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              How to Create or Expand a Lesson with a Web AI (Gemini / ChatGPT / Claude)
            </h2>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <div className="rounded-lg border border-blue-200/60 bg-white/90 p-3 dark:border-zinc-800 dark:bg-zinc-900/80">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 font-mono text-[11px] font-bold text-white">
                  1
                </span>
                <p className="mt-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Choose Curriculum Placement
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Pick either a <strong>New Subject</strong> in a domain’s course order, or an <strong>Expansion</strong> (add a Lesson to a Part, or a new Part to an existing subject).
                </p>
              </div>
              <div className="rounded-lg border border-blue-200/60 bg-white/90 p-3 dark:border-zinc-800 dark:bg-zinc-900/80">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 font-mono text-[11px] font-bold text-white">
                  2
                </span>
                <p className="mt-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Send Prompt (+ Optional .md File)
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Copy or download the tailored prompt below and send it to Gemini. If expanding a subject while running locally, also attach that subject’s <code>.md</code> file from Tab 1.
                </p>
              </div>
              <div className="rounded-lg border border-blue-200/60 bg-white/90 p-3 dark:border-zinc-800 dark:bg-zinc-900/80">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 font-mono text-[11px] font-bold text-white">
                  3
                </span>
                <p className="mt-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Upload or Paste the Output
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Drop Gemini’s output file or paste its JSON reply into <strong>Step 3 below</strong> (or Tab 3) to validate QA rules, auto-render visual diagrams, and export ready-to-use TypeScript.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="min-w-0 space-y-6">
              {/* Step 1 & 2: Curriculum Placement + Prompt Builder */}
              <div className="min-w-0 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      Step 1 & 2 · Configure Placement & Copy Web AI Prompt
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      The prompt automatically embeds your course curriculum order, Certopology QA rules, and automatic RFC/SVG diagram specs.
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <CopyButton
                      text={customAuthoringPrompt}
                      label="Copy Prompt"
                      copiedLabel="Prompt Copied"
                    />
                    <DownloadSplitButton
                      selectedFormat={downloadPref === 'json' ? 'markdown' : downloadPref}
                      onSelectFormat={updateDownloadPref}
                      labelPrefix="Download"
                      onDownload={(fmt) => {
                        const base =
                          creationMode === 'expand-topic'
                            ? `${expandTargetTopic?.id || 'topic'}-expansion`
                            : newTopicId.trim() || 'certopology';
                        if (fmt === 'json') {
                          triggerFileDownload(
                            JSON.stringify(
                              {
                                mode: creationMode,
                                topicId: creationMode === 'expand-topic' ? expandTargetTopic?.id : newTopicId,
                                title: newTitle,
                                certId: newCertId,
                                domainId: newDomainId,
                                blueprintCode: newBlueprintCode,
                                insertOrder,
                                prompt: customAuthoringPrompt,
                              },
                              null,
                              2
                            ),
                            `${base}-authoring-prompt.json`,
                            'application/json;charset=utf-8'
                          );
                        } else if (fmt === 'compact') {
                          triggerFileDownload(
                            customAuthoringPrompt,
                            `${base}-authoring-prompt.txt`,
                            'text/plain;charset=utf-8'
                          );
                        } else {
                          triggerFileDownload(
                            `# Certopology Lesson Authoring Prompt (${base})\n\n${customAuthoringPrompt}\n`,
                            `${base}-authoring-prompt.md`,
                            'text/markdown;charset=utf-8'
                          );
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Creation Mode Switcher */}
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCreationMode('new-topic');
                      setInsertOrder('end');
                    }}
                    className={cn(
                      'rounded-lg border p-3 text-left transition-all',
                      creationMode === 'new-topic'
                        ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-500/30 dark:border-blue-500 dark:bg-blue-950/35'
                        : 'border-zinc-200 bg-zinc-50/60 hover:bg-zinc-100/70 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:bg-zinc-800/60'
                    )}
                  >
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      New Subject in Curriculum Order
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      Create a full standalone topic (4–8 Parts + Troubleshooting) placed before, after, or at the end of a domain.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreationMode('expand-topic');
                      setInsertOrder('end');
                    }}
                    className={cn(
                      'rounded-lg border p-3 text-left transition-all',
                      creationMode === 'expand-topic'
                        ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-500/30 dark:border-blue-500 dark:bg-blue-950/35'
                        : 'border-zinc-200 bg-zinc-50/60 hover:bg-zinc-100/70 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:bg-zinc-800/60'
                    )}
                  >
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Expansion to an Existing Subject
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      Add a new Lesson into an existing Part, or insert a new Part into an existing subject without duplicating content.
                    </p>
                  </button>
                </div>

                {/* Placement Form Fields */}
                {creationMode === 'new-topic' ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        Course / Certification
                      </label>
                      <select
                        value={newCertId}
                        onChange={(e) => handleCreationCertChange(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      >
                        {certs.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.code}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        Domain
                      </label>
                      <select
                        value={newDomainId}
                        onChange={(e) => {
                          setNewDomainId(e.target.value);
                          setAnchorTopicId('');
                        }}
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      >
                        {(selectedCertMeta?.domains ?? []).map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.number} {d.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        Order in Domain
                      </label>
                      <select
                        value={insertOrder}
                        onChange={(e) => {
                          const next = e.target.value as CurriculumInsertOrder;
                          setInsertOrder(next);
                          if (next !== 'end' && !anchorTopicId && domainTopicsForPlacement[0]) {
                            setAnchorTopicId(domainTopicsForPlacement[0].id);
                          }
                        }}
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      >
                        <option value="end">At end of domain</option>
                        {domainTopicsForPlacement.length > 0 && (
                          <>
                            <option value="before">Insert before topic...</option>
                            <option value="after">Insert after topic...</option>
                          </>
                        )}
                      </select>
                    </div>

                    {insertOrder !== 'end' && domainTopicsForPlacement.length > 0 && (
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                          Reference Topic ({insertOrder === 'before' ? 'Insert Before' : 'Insert After'})
                        </label>
                        <select
                          value={anchorTopicId || domainTopicsForPlacement[0]?.id || ''}
                          onChange={(e) => setAnchorTopicId(e.target.value)}
                          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        >
                          {domainTopicsForPlacement.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.blueprintCode} — {t.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        New Topic ID (kebab-case)
                      </label>
                      <input
                        type="text"
                        value={newTopicId}
                        onChange={(e) => setNewTopicId(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        Blueprint Code
                      </label>
                      <input
                        type="text"
                        value={newBlueprintCode}
                        onChange={(e) => setNewBlueprintCode(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        New Subject Title
                      </label>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        Target Existing Subject
                      </label>
                      <select
                        value={expandTargetTopic?.id ?? ''}
                        onChange={(e) => handleExpandTargetTopicChange(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      >
                        {certs
                          .filter((cert) => topics.some((t) => t.certId === cert.id))
                          .map((cert) => (
                            <optgroup key={cert.id} label={`${cert.code} — ${cert.name}`}>
                              {topics
                                .filter((t) => t.certId === cert.id)
                                .map((t) => (
                                  <option key={t.id} value={t.id}>
                                    {t.blueprintCode} — {t.title}
                                  </option>
                                ))}
                            </optgroup>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        Expansion Type
                      </label>
                      <select
                        value={expansionKind}
                        onChange={(e) => {
                          setExpansionKind(e.target.value as ExpansionKind);
                          setAnchorLessonCode('');
                        }}
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      >
                        <option value="add-lesson">Add Lesson to Existing Part</option>
                        <option value="add-part">Add New Part to Subject</option>
                      </select>
                    </div>

                    {expandTargetTopic && (
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                          {expansionKind === 'add-lesson' ? 'Target Part' : 'Anchor Part'}
                        </label>
                        <select
                          value={expandTargetPart?.number ?? 1}
                          onChange={(e) => {
                            setExpandPartNumber(Number(e.target.value));
                            setAnchorLessonCode('');
                          }}
                          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        >
                          {expandTargetTopic.parts.map((p) => (
                            <option key={p.id} value={p.number}>
                              Part {p.number}: {p.heading} ({p.lessons.length} lessons)
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        Insert Position
                      </label>
                      <select
                        value={insertOrder}
                        onChange={(e) => {
                          const next = e.target.value as CurriculumInsertOrder;
                          setInsertOrder(next);
                          if (
                            expansionKind === 'add-lesson' &&
                            next !== 'end' &&
                            !anchorLessonCode &&
                            expandTargetPart?.lessons[0]
                          ) {
                            setAnchorLessonCode(expandTargetPart.lessons[0].code);
                          }
                        }}
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      >
                        <option value="end">
                          {expansionKind === 'add-lesson'
                            ? 'At end of Part'
                            : 'Before Troubleshooting Part'}
                        </option>
                        <option value="before">
                          {expansionKind === 'add-lesson' ? 'Before lesson...' : 'Before selected Part'}
                        </option>
                        <option value="after">
                          {expansionKind === 'add-lesson' ? 'After lesson...' : 'After selected Part'}
                        </option>
                      </select>
                    </div>

                    {expansionKind === 'add-lesson' &&
                      insertOrder !== 'end' &&
                      expandTargetPart &&
                      expandTargetPart.lessons.length > 0 && (
                        <div className="sm:col-span-2 lg:col-span-3">
                          <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                            Reference Lesson ({insertOrder === 'before' ? 'Insert Before' : 'Insert After'})
                          </label>
                          <select
                            value={anchorLessonCode || expandTargetPart.lessons[0]?.code || ''}
                            onChange={(e) => setAnchorLessonCode(e.target.value)}
                            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          >
                            {expandTargetPart.lessons.map((l) => (
                              <option key={l.id} value={l.code}>
                                {l.code} — {l.heading}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        New {expansionKind === 'add-lesson' ? 'Lesson' : 'Part'} Heading
                      </label>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. OSPF Link-Local Signaling (LLS, RFC 5613)"
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      />
                    </div>
                  </div>
                )}

                {/* Optional Focus Notes */}
                <div className="mt-3">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                    Optional Focus / RFCs / Specific Concepts to Cover
                  </label>
                  <input
                    type="text"
                    value={focusNotes}
                    onChange={(e) => setFocusNotes(e.target.value)}
                    placeholder="e.g. Cover RFC 5880 Echo mode, IOS-XE bfd interval defaults, and strict uRPF interaction"
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                </div>

                {/* Scrollable, non-overflowing Prompt Box */}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                    <span className="font-semibold">Generated Web AI Prompt</span>
                    <span className="font-mono">
                      ~{estimateTokens(customAuthoringPrompt).toLocaleString()} tokens
                    </span>
                  </div>
                  <pre className="max-h-[360px] w-full max-w-full overflow-auto whitespace-pre-wrap break-words rounded-lg border border-zinc-200 bg-zinc-950 p-4 font-mono text-[12px] leading-relaxed text-zinc-100 dark:border-zinc-800">
                    {customAuthoringPrompt}
                  </pre>
                </div>
              </div>

              {/* Step 3: Upload or Paste AI Result directly from Tab 2 */}
              <div className="min-w-0 overflow-hidden rounded-xl border border-emerald-200/90 bg-emerald-50/35 p-5 shadow-sm dark:border-emerald-900/50 dark:bg-emerald-950/15">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      <Upload className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Step 3 · Upload or Paste Your Web AI’s Output</span>
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                      Upload a <code>.json</code>, <code>.md</code>, or <code>.txt</code> file or paste Gemini’s reply directly (Markdown code fences are stripped automatically). Certopology validates all rules, builds visual diagrams, and outputs clean TypeScript.
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
                  {/* File Upload Dropzone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingFile(true);
                    }}
                    onDragLeave={() => setIsDraggingFile(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingFile(false);
                      handleUploadedFile(e.dataTransfer.files?.[0], true);
                    }}
                    className={cn(
                      'flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors',
                      isDraggingFile
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900/80'
                    )}
                  >
                    <input
                      ref={tab2FileInputRef}
                      type="file"
                      accept=".json,.txt,.md,application/json,text/plain,text/markdown"
                      className="hidden"
                      onChange={(e) => {
                        handleUploadedFile(e.target.files?.[0], true);
                        e.target.value = '';
                      }}
                    />
                    <Upload className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                    <p className="mt-2 text-xs font-semibold text-zinc-800 dark:text-zinc-100">
                      Drop AI output file here
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      .json, .md, or .txt
                    </p>
                    <button
                      type="button"
                      onClick={() => tab2FileInputRef.current?.click()}
                      className="mt-3 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Choose File
                    </button>
                  </div>

                  {/* Quick Paste Box */}
                  <div className="flex min-w-0 flex-col gap-2">
                    <textarea
                      value={quickPasteInput}
                      onChange={(e) => setQuickPasteInput(e.target.value)}
                      rows={5}
                      spellCheck={false}
                      placeholder='Or paste Gemini’s JSON response here (```json ... ``` fences are handled automatically)...'
                      className="w-full rounded-lg border border-zinc-200 bg-white p-3 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('studio')}
                        className="text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-200"
                      >
                        Or open Validator Studio directly →
                      </button>
                      <button
                        type="button"
                        disabled={!quickPasteInput.trim()}
                        onClick={() => importAiResultIntoStudio(quickPasteInput)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span>Validate &amp; Build Visual Diagrams</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* TypeScript Template Helper Reference */}
              <div className="min-w-0 overflow-hidden rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    <Code2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span>TypeScript Template Helper (`src/lib/lesson-template.ts`)</span>
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <CopyButton text={starterTsCode} label="Copy .ts" />
                    <button
                      type="button"
                      onClick={() =>
                        triggerFileDownload(
                          starterTsCode,
                          `${newTopicId.trim() || 'new-topic'}.template.ts`,
                          'text/typescript;charset=utf-8'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download .ts</span>
                    </button>
                    <a
                      href="/api/ai/template?format=schema&download=1"
                      download="certopology-lesson-schema.json"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Schema .json</span>
                    </a>
                    <a
                      href="/api/ai/template?format=schema"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-500/30 bg-blue-500/10 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-500/20 dark:text-blue-300"
                    >
                      <span>Open Schema</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  Author new topics directly in TypeScript with automatic part/lesson numbering, automatic RFC bit/byte header offsets, semantic field coloring, and collision-free SVG equipment layout:
                </p>
                <pre className="mt-3 max-h-[380px] w-full max-w-full overflow-auto rounded-lg border border-zinc-200 bg-zinc-950 p-4 font-mono text-[12px] leading-relaxed text-zinc-100 dark:border-zinc-800">
                  {starterTsCode}
                </pre>
              </div>
            </div>

            {/* Rules Reference Sidebar */}
            <div className="min-w-0 space-y-4">
              <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>Automatic Visual Diagram Creation</span>
                </h3>
                <div className="mt-3 space-y-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  <div className="rounded-lg border border-blue-200/80 bg-blue-50/50 p-3 dark:border-blue-900/50 dark:bg-blue-950/20">
                    <p className="font-semibold text-blue-900 dark:text-blue-200">
                      Packet Header Diagrams (`PacketHeaderDiagramCard`)
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4">
                      {LESSON_AUTHORING_RULES.automaticVisualDiagrams.packetHeaderDiagrams.autoComputed.map(
                        (item) => (
                          <li key={item}>{item}</li>
                        )
                      )}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-violet-200/80 bg-violet-50/50 p-3 dark:border-violet-900/50 dark:bg-violet-950/20">
                    <p className="font-semibold text-violet-900 dark:text-violet-200">
                      Equipment Diagrams (`EquipmentInteractionDiagramCard`)
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4">
                      {LESSON_AUTHORING_RULES.automaticVisualDiagrams.equipmentDiagrams.autoComputed.map(
                        (item) => (
                          <li key={item}>{item}</li>
                        )
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Enforced Lesson Rules
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {LESSON_AUTHORING_RULES.structure.partOrder.map((rule) => (
                    <li key={rule} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{rule}</span>
                    </li>
                  ))}
                  {LESSON_AUTHORING_RULES.styleRules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: LIVE VALIDATOR & VISUAL DIAGRAM STUDIO                       */}
      {/* =================================================================== */}
      {activeTab === 'studio' && (
        <div className="grid gap-6 lg:grid-cols-[440px_minmax(0,1fr)]">
          {/* Left: File Upload + JSON Draft Editor + QA Summary */}
          <div className="min-w-0 space-y-4">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Upload or Paste AI Output
                  </h2>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Accepts a full New Topic JSON or a Subject Expansion JSON (```json fences auto-stripped).
                  </p>
                </div>
                {uploadedFileName && (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                    Loaded: {uploadedFileName}
                  </span>
                )}
              </div>

              {/* Drag & Drop / File Upload Bar */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(true);
                }}
                onDragLeave={() => setIsDraggingFile(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(false);
                  handleUploadedFile(e.dataTransfer.files?.[0], false);
                }}
                className={cn(
                  'mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-dashed px-3 py-2.5 transition-colors',
                  isDraggingFile
                    ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
                    : 'border-zinc-300 bg-zinc-50/80 dark:border-zinc-700 dark:bg-zinc-950/50'
                )}
              >
                <input
                  ref={tab3FileInputRef}
                  type="file"
                  accept=".json,.txt,.md,application/json,text/plain,text/markdown"
                  className="hidden"
                  onChange={(e) => {
                    handleUploadedFile(e.target.files?.[0], false);
                    e.target.value = '';
                  }}
                />
                <span className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                  <Upload className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>Drop a .json / .md / .txt file or browse</span>
                </span>
                <button
                  type="button"
                  onClick={() => tab3FileInputRef.current?.click()}
                  className="rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                >
                  Upload File
                </button>
              </div>

              {/* Sample & Clear Buttons */}
              <div className="mb-2 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDraftJson(JSON.stringify(SAMPLE_TOPIC_DRAFT, null, 2));
                    setUploadedFileName(null);
                  }}
                  className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  Sample: New Topic (BFD)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftJson(JSON.stringify(SAMPLE_EXPANSION_DRAFT, null, 2));
                    setUploadedFileName(null);
                  }}
                  className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  Sample: Expansion (OSPF LLS)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftJson('');
                    setUploadedFileName(null);
                  }}
                  className="ml-auto inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Clear</span>
                </button>
              </div>

              <textarea
                value={draftJson}
                onChange={(e) => {
                  setDraftJson(e.target.value);
                  setUploadedFileName(null);
                }}
                spellCheck={false}
                rows={16}
                placeholder='Paste Gemini’s JSON output here (New Topic or Subject Expansion)...'
                className="w-full rounded-lg border border-zinc-200 bg-zinc-950 p-3 font-mono text-[11.5px] leading-relaxed text-zinc-100 focus:border-blue-500 focus:outline-none dark:border-zinc-800"
              />
            </div>

            {/* Live QA Report */}
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                QA Validation Report
              </h3>

              {studioEvaluation.parseError ? (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{studioEvaluation.parseError}</span>
                </div>
              ) : (
                studioEvaluation.validation && (
                  <div className="mt-3 space-y-3">
                    {studioEvaluation.placementSummary && (
                      <div className="break-words rounded-lg border border-blue-200/80 bg-blue-50/50 px-3 py-2 font-mono text-[11px] text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/25 dark:text-blue-200">
                        {studioEvaluation.placementSummary}
                      </div>
                    )}

                    <div
                      className={cn(
                        'flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-semibold',
                        studioEvaluation.validation.valid
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/35 dark:text-emerald-300'
                          : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/35 dark:text-rose-300'
                      )}
                    >
                      <span className="flex items-center gap-1.5">
                        {studioEvaluation.validation.valid ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <AlertCircle className="h-4 w-4" />
                        )}
                        {studioEvaluation.validation.valid
                          ? 'PASS — Ready for Certopology'
                          : `FAIL — ${studioEvaluation.validation.errors.length} error(s)`}
                      </span>
                      <span className="font-mono text-[11px]">
                        {studioEvaluation.validation.parts} parts ·{' '}
                        {studioEvaluation.validation.lessons} lessons ·{' '}
                        {studioEvaluation.validation.headerDiagrams} HD ·{' '}
                        {studioEvaluation.validation.equipmentDiagrams} EQ
                      </span>
                    </div>

                    {studioEvaluation.validation.errors.length > 0 && (
                      <ul className="space-y-1.5 text-xs text-rose-700 dark:text-rose-300">
                        {studioEvaluation.validation.errors.map((err, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-1.5 rounded bg-rose-50/70 px-2.5 py-1.5 dark:bg-rose-950/25"
                          >
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span className="break-words">{err.message}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {studioEvaluation.validation.warnings.length > 0 && (
                      <ul className="space-y-1.5 text-xs text-amber-700 dark:text-amber-300">
                        {studioEvaluation.validation.warnings.map((warn, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-1.5 rounded bg-amber-50/70 px-2.5 py-1.5 dark:bg-amber-950/25"
                          >
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span className="break-words">{warn.message}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              )}
            </div>
          </div>

          {/* Right: Live Auto-Generated Visual Diagrams & Code Export */}
          <div className="min-w-0 overflow-hidden space-y-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'diagrams', label: 'Auto Visual Diagrams', Icon: Network },
                    { id: 'typescript', label: 'TypeScript Output', Icon: FileCode2 },
                    { id: 'markdown', label: 'AI Markdown Preview', Icon: FileText },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStudioOutputView(tab.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                      studioOutputView === tab.id
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300'
                    )}
                  >
                    <tab.Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {!studioEvaluation.parseError && studioEvaluation.typescript && (
                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton
                    text={
                      studioOutputView === 'markdown'
                        ? studioEvaluation.markdown
                        : studioEvaluation.typescript
                    }
                    label={studioOutputView === 'markdown' ? 'Copy .md' : 'Copy .ts'}
                  />
                  <button
                    type="button"
                    onClick={handleDownloadTs}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download .ts</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadStudioMarkdown}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>.md</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadStudioJson}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>.json</span>
                  </button>
                </div>
              )}
            </div>

            {studioEvaluation.parseError ? (
              <p className="py-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Upload a file or paste valid JSON on the left to preview automatic visual diagrams and generated TypeScript.
              </p>
            ) : studioOutputView === 'diagrams' ? (
              <div className="space-y-6">
                {studioEvaluation.allEquipmentDiagrams &&
                  studioEvaluation.allEquipmentDiagrams.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                        Auto-Laid-Out Inter-Equipment Diagrams ({studioEvaluation.allEquipmentDiagrams.length})
                      </p>
                      {studioEvaluation.allEquipmentDiagrams.map((diag) => (
                        <EquipmentInteractionDiagramCard key={diag.id} diagram={diag} />
                      ))}
                    </div>
                  )}

                {studioEvaluation.allHeaderDiagrams &&
                  studioEvaluation.allHeaderDiagrams.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        Auto-Offset Packet Header Diagrams ({studioEvaluation.allHeaderDiagrams.length})
                      </p>
                      {studioEvaluation.allHeaderDiagrams.map((diag) => (
                        <PacketHeaderDiagramCard key={diag.id} diagram={diag} />
                      ))}
                    </div>
                  )}

                {(!studioEvaluation.allEquipmentDiagrams?.length &&
                  !studioEvaluation.allHeaderDiagrams?.length) && (
                  <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                    Add `equipmentDiagram` to a Part or `headerDiagrams` to a Lesson to preview automatic visual diagrams here.
                  </p>
                )}
              </div>
            ) : studioOutputView === 'typescript' ? (
              <pre className="max-h-[680px] w-full max-w-full overflow-auto rounded-lg border border-zinc-200 bg-zinc-950 p-4 font-mono text-[12px] leading-relaxed text-zinc-100 dark:border-zinc-800">
                {studioEvaluation.typescript}
              </pre>
            ) : (
              <pre className="max-h-[680px] w-full max-w-full overflow-auto rounded-lg border border-zinc-200 bg-zinc-950 p-4 font-mono text-[12px] leading-relaxed text-zinc-100 dark:border-zinc-800">
                {studioEvaluation.markdown}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
