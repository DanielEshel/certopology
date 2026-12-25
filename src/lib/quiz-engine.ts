import type {
  ExamDomainMeta,
  QuestionCoreScope,
  QuestionScope,
  QuizQuestion,
  Topic,
} from '@/types';
import { ENARSI_TOPICS } from '@/data/enarsi';
import { ENARSI_QUESTIONS } from '@/data/enarsi/questions';
import { CCNA_TOPICS } from '@/data/ccna';
import { CCNA_QUESTIONS } from '@/data/ccna/questions';
import { generateDynamicPool, generateDynamicQuestionsForTopic } from './dynamic-questions';

const ALL_TOPICS: Topic[] = [...ENARSI_TOPICS, ...CCNA_TOPICS];
const ALL_QUESTIONS: QuizQuestion[] = [...ENARSI_QUESTIONS, ...CCNA_QUESTIONS];
const DYNAMIC_ENABLED_CERTS = new Set(['ccnp-enarsi', 'ccna-200-301']);

export interface BuildQuizOptions {
  certId: string;
  topicId?: string;
  topicIds?: string[];
  scope: QuestionScope;
  count?: number;
  shuffle?: boolean;
  excludeIds?: string[];
  includeDynamic?: boolean;
}

export interface BuildSectionQuizOptions {
  certId: string;
  topicId: string;
  sectionId: string;
  targetCount?: number;
  excludeIds?: string[];
}

const CORE_SCOPES: ReadonlySet<QuestionCoreScope> = new Set([
  'protocol-mechanics',
  'cli-commands',
  'cross-topic-interactions',
]);

const OPTION_LETTERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function isCoreScope(scope: QuestionScope): scope is QuestionCoreScope {
  return CORE_SCOPES.has(scope as QuestionCoreScope);
}

function getQuestionsByCert(certId: string): QuizQuestion[] {
  return ALL_QUESTIONS.filter((question) => question.certId === certId);
}

function getTopicsByCert(certId: string): Topic[] {
  return ALL_TOPICS.filter((topic) => topic.certId === certId);
}

function getRelatedTopicQuestions(
  certQuestions: QuizQuestion[],
  certTopics: Topic[],
  topicId: string
): QuizQuestion[] {
  const topic = certTopics.find((item) => item.id === topicId);
  const includedTopicIds = new Set<string>([topicId]);

  if (topic) {
    for (const relatedId of topic.relatedTopicIds) {
      includedTopicIds.add(relatedId);
    }
    for (const prereqId of topic.prerequisites) {
      includedTopicIds.add(prereqId);
    }
  }

  const seen = new Set<string>();
  const matched: QuizQuestion[] = [];

  for (const question of certQuestions) {
    const matchesTopic =
      includedTopicIds.has(question.topicId) ||
      Boolean(question.relatedTopicIds?.includes(topicId));

    if (matchesTopic && !seen.has(question.id)) {
      seen.add(question.id);
      matched.push(question);
    }
  }

  return matched;
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Prioritizes unseen questions (not in excludeIds) while retaining seen questions as fallback.
 */
function prioritizeUnseen(
  pool: QuizQuestion[],
  excludeIds?: string[],
  shouldShuffle = true
): QuizQuestion[] {
  if (!excludeIds || excludeIds.length === 0) {
    return shouldShuffle ? shuffleArray(pool) : [...pool];
  }
  const excluded = new Set(excludeIds);
  const unseen = pool.filter((q) => !excluded.has(q.id));
  const seen = pool.filter((q) => excluded.has(q.id));
  return [
    ...(shouldShuffle ? shuffleArray(unseen) : unseen),
    ...(shouldShuffle ? shuffleArray(seen) : seen),
  ];
}

/**
 * Returns a copy of a QuizQuestion with randomized option order while keeping
 * sequential option IDs (a, b, c, d), correctOptionIds, and optionBreakdown accurate.
 */
export function shuffleOptions(question: QuizQuestion): QuizQuestion {
  if (question.options.length <= 1) {
    return { ...question };
  }

  const shuffledRaw = shuffleArray(question.options);
  const oldToNewId = new Map<string, string>();
  const remappedOptions = shuffledRaw.map((opt, index) => {
    const newId = OPTION_LETTERS[index] ?? opt.id;
    oldToNewId.set(opt.id, newId);
    return {
      id: newId,
      text: opt.text,
    };
  });

  const remappedCorrectIds = question.correctOptionIds.map(
    (oldId) => oldToNewId.get(oldId) ?? oldId
  );

  let remappedBreakdown: Record<string, string> | undefined;
  if (question.optionBreakdown) {
    remappedBreakdown = {};
    for (const [oldId, text] of Object.entries(question.optionBreakdown)) {
      const newId = oldToNewId.get(oldId) ?? oldId;
      remappedBreakdown[newId] = text;
    }
  }

  return {
    ...question,
    options: remappedOptions,
    correctOptionIds: remappedCorrectIds,
    ...(remappedBreakdown ? { optionBreakdown: remappedBreakdown } : {}),
  };
}

/**
 * Returns question counts per QuestionScope for a specific certification and topic.
 */
export function getScopeQuestionCounts(
  certId: string,
  topicId: string
): Record<QuestionScope, number> {
  const certQuestions = getQuestionsByCert(certId);
  const certTopics = getTopicsByCert(certId);
  const topicQuestions = certQuestions.filter((question) => question.topicId === topicId);

  return {
    'protocol-mechanics': topicQuestions.filter((q) => q.scope === 'protocol-mechanics').length,
    'cli-commands': topicQuestions.filter((q) => q.scope === 'cli-commands').length,
    'cross-topic-interactions': topicQuestions.filter(
      (q) => q.scope === 'cross-topic-interactions'
    ).length,
    'related-topics': getRelatedTopicQuestions(certQuestions, certTopics, topicId).length,
    all: topicQuestions.length,
  };
}

/**
 * Builds a scoped quiz from the question bank according to topic, scope, shuffle,
 * pool rotation (excludeIds), and dynamic procedural question injection.
 */
export function buildQuiz(options: BuildQuizOptions): QuizQuestion[] {
  const certQuestions = getQuestionsByCert(options.certId);
  const certTopics = getTopicsByCert(options.certId);
  let pool: QuizQuestion[];

  if (options.topicId) {
    if (options.scope === 'related-topics') {
      pool = getRelatedTopicQuestions(certQuestions, certTopics, options.topicId);
    } else if (options.scope === 'all') {
      pool = certQuestions.filter((q) => q.topicId === options.topicId);
    } else {
      pool = certQuestions.filter(
        (q) => q.topicId === options.topicId && q.scope === options.scope
      );
    }
  } else if (options.topicIds?.length) {
    const targetTopicIds = new Set(options.topicIds);

    if (options.scope === 'related-topics') {
      const seen = new Set<string>();
      pool = [];
      for (const id of targetTopicIds) {
        for (const question of getRelatedTopicQuestions(certQuestions, certTopics, id)) {
          if (!seen.has(question.id)) {
            seen.add(question.id);
            pool.push(question);
          }
        }
      }
    } else if (options.scope === 'all') {
      pool = certQuestions.filter((q) => targetTopicIds.has(q.topicId));
    } else {
      pool = certQuestions.filter(
        (q) => targetTopicIds.has(q.topicId) && q.scope === options.scope
      );
    }
  } else if (isCoreScope(options.scope)) {
    pool = certQuestions.filter((q) => q.scope === options.scope);
  } else {
    pool = [...certQuestions];
  }

  // Preserve exact deterministic static pool when shuffle === false (e.g., count probes)
  if (options.shuffle === false) {
    const deterministic = prioritizeUnseen(pool, options.excludeIds, false);
    if (typeof options.count === 'number' && options.count >= 0) {
      return deterministic.slice(0, options.count);
    }
    return deterministic;
  }

  const rotatedStatic = prioritizeUnseen(pool, options.excludeIds, true);

  // Inject fresh procedural dynamic questions on shuffled quiz runs for enabled certs
  let combined = rotatedStatic;
  if (options.includeDynamic !== false && DYNAMIC_ENABLED_CERTS.has(options.certId)) {
    const scopeFilter = isCoreScope(options.scope) ? options.scope : undefined;
    const targetTopicIds = options.topicId
      ? [options.topicId]
      : options.topicIds?.length
        ? options.topicIds
        : certTopics.map((t) => t.id);

    const desiredTotal =
      typeof options.count === 'number' && options.count > 0
        ? options.count
        : rotatedStatic.length;
    const dynamicCount = Math.min(
      Math.max(2, Math.round(desiredTotal * 0.25)),
      6,
      Math.max(2, targetTopicIds.length * 2)
    );

    const dynamicQuestions = generateDynamicPool(targetTopicIds, dynamicCount, scopeFilter);

    if (dynamicQuestions.length > 0) {
      const staticSliceCount =
        typeof options.count === 'number' && options.count >= 0
          ? Math.max(0, options.count - dynamicQuestions.length)
          : rotatedStatic.length;

      combined = shuffleArray([
        ...rotatedStatic.slice(0, staticSliceCount),
        ...dynamicQuestions,
      ]);
    }
  }

  const sliced =
    typeof options.count === 'number' && options.count >= 0
      ? combined.slice(0, options.count)
      : combined;

  return sliced.map(shuffleOptions);
}

/**
 * Builds a thorough, dynamically changing Section Verification Quiz (default 10 questions,
 * so 90% mastery = 9/10 exact) combining:
 * 1. Curated static questions matching (topicId, sectionId), unseen first
 * 2. Fresh procedural dynamic questions generated for (topicId, sectionId)
 * 3. Remaining static questions from the same topicId to reach targetCount
 */
export function buildSectionVerificationQuiz(
  options: BuildSectionQuizOptions
): QuizQuestion[] {
  const targetCount = options.targetCount ?? 10;
  if (targetCount <= 0) return [];

  const certQuestions = getQuestionsByCert(options.certId);
  const topicQuestions = certQuestions.filter((q) => q.topicId === options.topicId);

  const sectionStatic = topicQuestions.filter((q) => q.sectionId === options.sectionId);
  const otherTopicStatic = topicQuestions.filter((q) => q.sectionId !== options.sectionId);

  const orderedSectionStatic = prioritizeUnseen(sectionStatic, options.excludeIds, true);
  const orderedOtherStatic = prioritizeUnseen(otherTopicStatic, options.excludeIds, true);

  // Target 3-4 fresh procedural questions on every section quiz attempt
  const dynamicTarget = DYNAMIC_ENABLED_CERTS.has(options.certId)
    ? Math.min(4, Math.max(2, Math.floor(targetCount * 0.35)))
    : 0;
  const dynamicQuestions =
    dynamicTarget > 0
      ? generateDynamicQuestionsForTopic(options.topicId, options.sectionId, dynamicTarget)
      : [];

  const selected: QuizQuestion[] = [];
  const seenIds = new Set<string>();

  const pushUnique = (q: QuizQuestion) => {
    if (!seenIds.has(q.id) && selected.length < targetCount) {
      seenIds.add(q.id);
      selected.push(q);
    }
  };

  // 1. Primary static section questions (reserve room for dynamic questions)
  const primaryStaticBudget = Math.max(1, targetCount - dynamicQuestions.length);
  for (const q of orderedSectionStatic) {
    if (selected.length >= primaryStaticBudget) break;
    pushUnique(q);
  }

  // 2. Fresh procedural dynamic questions
  for (const q of dynamicQuestions) {
    pushUnique(q);
  }

  // 3. Fill remaining slots up to targetCount from same-topic static questions
  for (const q of orderedOtherStatic) {
    if (selected.length >= targetCount) break;
    pushUnique(q);
  }

  // 4. Fallback if pool still short (e.g., extra dynamic questions)
  if (selected.length < targetCount && DYNAMIC_ENABLED_CERTS.has(options.certId)) {
    const extraDynamic = generateDynamicQuestionsForTopic(
      options.topicId,
      options.sectionId,
      targetCount - selected.length
    );
    for (const q of extraDynamic) {
      pushUnique(q);
    }
  }

  return shuffleArray(selected).map(shuffleOptions);
}

/**
 * Builds a targeted Weakness Drill Quiz focused on the student's missed (topicId, conceptTag) pairs,
 * mixing matching static questions with fresh procedural questions for those weak topics/concepts.
 */
export function buildWeaknessDrillQuiz(
  certId: string,
  weakConcepts: { topicId: string; conceptTag: string }[],
  targetCount = 10
): QuizQuestion[] {
  if (weakConcepts.length === 0 || targetCount <= 0) {
    return [];
  }

  const certQuestions = getQuestionsByCert(certId);
  const weakKeys = new Set(
    weakConcepts.map(
      (item) => `${item.topicId}::${item.conceptTag.trim().toLowerCase()}`
    )
  );
  const weakTopicIds = Array.from(new Set(weakConcepts.map((item) => item.topicId)));
  const weakTopicSet = new Set(weakTopicIds);

  const exactStaticMatches = shuffleArray(
    certQuestions.filter((q) => {
      const tag = (q.conceptTag ?? '').trim().toLowerCase();
      return weakKeys.has(`${q.topicId}::${tag}`);
    })
  );

  const relatedTopicStatic = shuffleArray(
    certQuestions.filter((q) => {
      const tag = (q.conceptTag ?? '').trim().toLowerCase();
      return weakTopicSet.has(q.topicId) && !weakKeys.has(`${q.topicId}::${tag}`);
    })
  );

  // Generate fresh procedural questions for the weak topics, prioritizing matching conceptTags
  const dynamicCandidates: QuizQuestion[] = [];
  if (DYNAMIC_ENABLED_CERTS.has(certId)) {
    for (const topicId of weakTopicIds) {
      dynamicCandidates.push(...generateDynamicQuestionsForTopic(topicId, undefined, 3));
    }
  }

  const exactDynamicMatches = shuffleArray(
    dynamicCandidates.filter((q) => {
      const tag = (q.conceptTag ?? '').trim().toLowerCase();
      return weakKeys.has(`${q.topicId}::${tag}`);
    })
  );
  const otherDynamic = shuffleArray(
    dynamicCandidates.filter((q) => {
      const tag = (q.conceptTag ?? '').trim().toLowerCase();
      return !weakKeys.has(`${q.topicId}::${tag}`);
    })
  );

  const selected: QuizQuestion[] = [];
  const seenIds = new Set<string>();
  const pushUnique = (q: QuizQuestion) => {
    if (!seenIds.has(q.id) && selected.length < targetCount) {
      seenIds.add(q.id);
      selected.push(q);
    }
  };

  // Interleave exact static matches and exact dynamic matches first
  const maxExactLen = Math.max(exactStaticMatches.length, exactDynamicMatches.length);
  for (let i = 0; i < maxExactLen && selected.length < targetCount; i += 1) {
    if (i < exactStaticMatches.length) pushUnique(exactStaticMatches[i]);
    if (i < exactDynamicMatches.length) pushUnique(exactDynamicMatches[i]);
  }

  // Fill remaining capacity with other dynamic/static questions in the weak topics
  for (const q of otherDynamic) {
    if (selected.length >= targetCount) break;
    pushUnique(q);
  }
  for (const q of relatedTopicStatic) {
    if (selected.length >= targetCount) break;
    pushUnique(q);
  }

  return shuffleArray(selected).map(shuffleOptions);
}

/**
 * Grades a question using order-independent, deduplicated exact set equality.
 */
export function gradeQuestion(question: QuizQuestion, selectedOptionIds: string[]): boolean {
  const selectedSet = new Set(selectedOptionIds);
  const correctSet = new Set(question.correctOptionIds);

  if (selectedSet.size !== correctSet.size) {
    return false;
  }

  for (const id of correctSet) {
    if (!selectedSet.has(id)) {
      return false;
    }
  }

  return true;
}

export interface BuildFullExamSimulationOptions {
  certId: string;
  targetCount: number;
  domains?: ExamDomainMeta[];
  excludeIds?: string[];
}

export interface DomainAllocationSummary {
  domainId: string;
  number: string;
  title: string;
  weightPercent: number;
  availableCount: number;
  selectedCount: number;
}

export interface FullExamSimulationResult {
  questions: QuizQuestion[];
  targetCount: number;
  availableCount: number;
  usedFallback: boolean;
  domainAllocations: DomainAllocationSummary[];
}

function getUniqueQuestionsByCert(certId: string): QuizQuestion[] {
  const seen = new Set<string>();
  const unique: QuizQuestion[] = [];
  for (const question of getQuestionsByCert(certId)) {
    if (!seen.has(question.id)) {
      seen.add(question.id);
      unique.push(question);
    }
  }
  return unique;
}

/**
 * Returns the exact count of unique static questions available for a certification.
 */
export function getAvailableExamQuestionCount(certId: string): number {
  return getUniqueQuestionsByCert(certId).length;
}

/**
 * Builds a Full Exam Simulation pool across all domains of a certification:
 * - Deduplicates all available questions by ID.
 * - Samples proportionally by domain `weightPercent` using the largest remainder method.
 * - Caps per-domain quotas at available supply and redistributes any shortfall.
 * - Falls back to all available unique questions if bank size < targetCount.
 * - Prioritizes unseen questions (not in excludeIds) within each domain and shuffles options.
 */
export function buildFullExamSimulationQuiz(
  options: BuildFullExamSimulationOptions
): FullExamSimulationResult {
  const targetCount = Math.max(0, Math.floor(options.targetCount));
  const uniquePool = getUniqueQuestionsByCert(options.certId);
  const availableCount = uniquePool.length;
  const usedFallback = availableCount < targetCount;

  const domains = options.domains ?? [];
  const topicToDomain = new Map<string, string>();
  for (const domain of domains) {
    for (const topicId of domain.topicIds) {
      topicToDomain.set(topicId, domain.id);
    }
  }

  const bucketByDomain = new Map<string, QuizQuestion[]>();
  const overflowBucket: QuizQuestion[] = [];
  for (const domain of domains) {
    bucketByDomain.set(domain.id, []);
  }

  for (const question of uniquePool) {
    const domainId = topicToDomain.get(question.topicId);
    if (domainId && bucketByDomain.has(domainId)) {
      bucketByDomain.get(domainId)!.push(question);
    } else {
      overflowBucket.push(question);
    }
  }

  if (targetCount === 0 || availableCount === 0) {
    return {
      questions: [],
      targetCount,
      availableCount,
      usedFallback,
      domainAllocations: domains.map((domain) => ({
        domainId: domain.id,
        number: domain.number,
        title: domain.title,
        weightPercent: domain.weightPercent,
        availableCount: bucketByDomain.get(domain.id)?.length ?? 0,
        selectedCount: 0,
      })),
    };
  }

  const actualTarget = Math.min(targetCount, availableCount);
  const hasWeightedDomains =
    domains.length > 0 && domains.some((domain) => domain.weightPercent > 0);

  if (!hasWeightedDomains || actualTarget === availableCount) {
    const sampled = prioritizeUnseen(uniquePool, options.excludeIds, true).slice(
      0,
      actualTarget
    );
    const sampledIds = new Set(sampled.map((q) => q.id));

    return {
      questions: shuffleArray(sampled).map(shuffleOptions),
      targetCount,
      availableCount,
      usedFallback,
      domainAllocations: domains.map((domain) => {
        const bucket = bucketByDomain.get(domain.id) ?? [];
        return {
          domainId: domain.id,
          number: domain.number,
          title: domain.title,
          weightPercent: domain.weightPercent,
          availableCount: bucket.length,
          selectedCount: bucket.filter((q) => sampledIds.has(q.id)).length,
        };
      }),
    };
  }

  // Largest remainder (Hamilton) allocation across domains that have questions.
  const activeDomains = domains.filter(
    (domain) => (bucketByDomain.get(domain.id)?.length ?? 0) > 0 && domain.weightPercent > 0
  );
  const totalWeight = activeDomains.reduce(
    (sum, domain) => sum + domain.weightPercent,
    0
  );

  const quotaByDomain = new Map<string, number>();
  for (const domain of domains) {
    quotaByDomain.set(domain.id, 0);
  }

  if (totalWeight > 0) {
    const remainders: { domainId: string; remainder: number }[] = [];
    let allocated = 0;

    for (const domain of activeDomains) {
      const exact = (actualTarget * domain.weightPercent) / totalWeight;
      const availableInDomain = bucketByDomain.get(domain.id)?.length ?? 0;
      const floored = Math.min(availableInDomain, Math.floor(exact));
      quotaByDomain.set(domain.id, floored);
      allocated += floored;
      remainders.push({
        domainId: domain.id,
        remainder: exact - Math.floor(exact),
      });
    }

    // Sort by largest fractional remainder first; break ties by higher weight.
    remainders.sort((a, b) => {
      if (b.remainder !== a.remainder) {
        return b.remainder - a.remainder;
      }
      const wA = activeDomains.find((d) => d.id === a.domainId)?.weightPercent ?? 0;
      const wB = activeDomains.find((d) => d.id === b.domainId)?.weightPercent ?? 0;
      return wB - wA;
    });

    // Distribute remaining slots while respecting each domain's available supply.
    let remaining = actualTarget - allocated;
    let progress = true;
    while (remaining > 0 && progress) {
      progress = false;
      for (const entry of remainders) {
        if (remaining <= 0) break;
        const currentQuota = quotaByDomain.get(entry.domainId) ?? 0;
        const cap = bucketByDomain.get(entry.domainId)?.length ?? 0;
        if (currentQuota < cap) {
          quotaByDomain.set(entry.domainId, currentQuota + 1);
          remaining -= 1;
          progress = true;
        }
      }
    }
  }

  const selected: QuizQuestion[] = [];
  const seenIds = new Set<string>();
  const selectedByDomain = new Map<string, number>();

  for (const domain of domains) {
    const bucket = bucketByDomain.get(domain.id) ?? [];
    const quota = quotaByDomain.get(domain.id) ?? 0;
    const picked = prioritizeUnseen(bucket, options.excludeIds, true).slice(0, quota);
    selectedByDomain.set(domain.id, picked.length);
    for (const q of picked) {
      if (!seenIds.has(q.id)) {
        seenIds.add(q.id);
        selected.push(q);
      }
    }
  }

  // Fill any remaining slots (e.g., from overflow topics or rounding shortfall).
  if (selected.length < actualTarget) {
    const leftover = prioritizeUnseen(
      [...overflowBucket, ...uniquePool].filter((q) => !seenIds.has(q.id)),
      options.excludeIds,
      true
    );
    for (const q of leftover) {
      if (selected.length >= actualTarget) break;
      if (!seenIds.has(q.id)) {
        seenIds.add(q.id);
        selected.push(q);
        const mappedDomainId = topicToDomain.get(q.topicId);
        if (mappedDomainId && selectedByDomain.has(mappedDomainId)) {
          selectedByDomain.set(
            mappedDomainId,
            (selectedByDomain.get(mappedDomainId) ?? 0) + 1
          );
        }
      }
    }
  }

  return {
    questions: shuffleArray(selected).map(shuffleOptions),
    targetCount,
    availableCount,
    usedFallback,
    domainAllocations: domains.map((domain) => ({
      domainId: domain.id,
      number: domain.number,
      title: domain.title,
      weightPercent: domain.weightPercent,
      availableCount: bucketByDomain.get(domain.id)?.length ?? 0,
      selectedCount: selectedByDomain.get(domain.id) ?? 0,
    })),
  };
}

