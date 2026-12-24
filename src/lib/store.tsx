'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { doc, getDoc, onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore';
import { ENARSI_TOPICS } from '@/data/enarsi';
import { CCNA_TOPICS } from '@/data/ccna';
import { normalizeEmail } from '@/lib/app-env';
import { useAuth } from '@/lib/auth';
import { DEFAULT_EMULATOR_CONFIG } from '@/lib/emulator';
import { buildFirestoreErrorInfo, db, OperationType } from '@/lib/firebase';
import type {
  ConceptPerformance,
  QuizAttemptSummary,
  SectionMasteryStatus,
  SectionProgressRecord,
  TopicMasteryStatus,
} from '@/types/quiz';
import type { EmulatorConnectionConfig } from '@/types/topology';

const ALL_TOPICS = [...ENARSI_TOPICS, ...CCNA_TOPICS];

const STORAGE_KEY = 'certopology-study-v2';
const LEGACY_STORAGE_KEY = 'certopology-study-v1';

export const MASTERY_THRESHOLD_PERCENT = 90;
const MAX_RECENT_QUESTION_IDS = 24;
const PROGRESS_SCHEMA_VERSION = 2;

export type StudySyncStatus = 'local' | 'syncing' | 'synced' | 'error';

export function scoreToSectionStatus(scorePercent: number): SectionMasteryStatus {
  if (scorePercent >= MASTERY_THRESHOLD_PERCENT) {
    return 'mastered';
  }
  if (scorePercent >= 50) {
    return 'partially-finished';
  }
  return 'unfinished';
}

const TOPIC_SECTION_IDS = new Map<string, string[]>(
  ALL_TOPICS.map((topic) => [topic.id, topic.sections.map((section) => section.id)])
);

interface PersistedStudyState {
  sectionProgress: Record<string, SectionProgressRecord>;
  conceptPerformance: Record<string, ConceptPerformance>;
  recentQuestionIdsByKey: Record<string, string[]>;
  bookmarkedTopicIds: string[];
  notesByTopic: Record<string, string>;
  quizAttempts: QuizAttemptSummary[];
  emulatorConfig: EmulatorConnectionConfig;
}

const DEFAULT_STUDY_STATE: PersistedStudyState = {
  sectionProgress: {},
  conceptPerformance: {},
  recentQuestionIdsByKey: {},
  bookmarkedTopicIds: [],
  notesByTopic: {},
  quizAttempts: [],
  emulatorConfig: DEFAULT_EMULATOR_CONFIG,
};

export interface TopicStatusSummary {
  status: TopicMasteryStatus;
  masteredSections: number;
  partialSections: number;
  unfinishedSections: number;
  totalSections: number;
  averageBestScore: number | null;
}

export interface CertProgressSummary {
  completed: number;
  total: number;
  percent: number;
  masteredCount: number;
  partialCount: number;
  unfinishedCount: number;
}

export interface StudyStoreContextValue {
  hydrated: boolean;
  syncStatus: StudySyncStatus;
  syncError: string | null;
  masteredTopicIds: string[];
  completedTopicIds: string[];
  bookmarkedTopicIds: string[];
  notesByTopic: Record<string, string>;
  quizAttempts: QuizAttemptSummary[];
  sectionProgress: Record<string, SectionProgressRecord>;
  conceptPerformance: Record<string, ConceptPerformance>;
  emulatorConfig: EmulatorConnectionConfig;
  toggleTopicBookmarked: (topicId: string) => void;
  saveTopicNote: (topicId: string, note: string) => void;
  recordQuizAttempt: (attempt: QuizAttemptSummary) => void;
  setEmulatorConfig: (config: EmulatorConnectionConfig) => void;
  getSectionStatus: (sectionId: string) => SectionProgressRecord | null;
  getTopicStatus: (topicId: string, sectionIds?: string[]) => TopicStatusSummary;
  getWeakConcepts: (topicId?: string) => ConceptPerformance[];
  getRecentQuestionIds: (key: string) => string[];
  getTopicBestScore: (topicId: string) => number | null;
  getCertProgress: (topicIds: string[]) => CertProgressSummary;
  resetProgress: () => void;
}

const StudyStoreContext = createContext<StudyStoreContextValue | undefined>(
  undefined
);

function filterStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function normalizeStudyStateObject(
  parsed: Partial<PersistedStudyState>
): PersistedStudyState {
  const recentQuestionIdsByKey: Record<string, string[]> = {};
  if (isPlainObject(parsed.recentQuestionIdsByKey)) {
    for (const [key, ids] of Object.entries(parsed.recentQuestionIdsByKey)) {
      recentQuestionIdsByKey[key] = filterStringArray(ids).slice(
        -MAX_RECENT_QUESTION_IDS
      );
    }
  }

  return {
    sectionProgress: isPlainObject(parsed.sectionProgress)
      ? (parsed.sectionProgress as Record<string, SectionProgressRecord>)
      : {},
    conceptPerformance: isPlainObject(parsed.conceptPerformance)
      ? (parsed.conceptPerformance as Record<string, ConceptPerformance>)
      : {},
    recentQuestionIdsByKey,
    bookmarkedTopicIds: filterStringArray(parsed.bookmarkedTopicIds).slice(0, 200),
    notesByTopic: isPlainObject(parsed.notesByTopic)
      ? (parsed.notesByTopic as Record<string, string>)
      : {},
    quizAttempts: Array.isArray(parsed.quizAttempts)
      ? (parsed.quizAttempts as QuizAttemptSummary[]).slice(0, 100)
      : [],
    emulatorConfig: isPlainObject(parsed.emulatorConfig)
      ? {
          ...DEFAULT_EMULATOR_CONFIG,
          ...(parsed.emulatorConfig as Partial<EmulatorConnectionConfig>),
        }
      : DEFAULT_EMULATOR_CONFIG,
  };
}

function parseStoredState(raw: string | null): PersistedStudyState | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<PersistedStudyState>;
    return normalizeStudyStateObject(parsed);
  } catch {
    return null;
  }
}

function migrateLegacyV1State(rawV1: string | null): PersistedStudyState {
  if (!rawV1) {
    return DEFAULT_STUDY_STATE;
  }

  try {
    const parsed = JSON.parse(rawV1) as {
      bookmarkedTopicIds?: unknown;
      notesByTopic?: unknown;
      emulatorConfig?: unknown;
    };
    return {
      ...DEFAULT_STUDY_STATE,
      bookmarkedTopicIds: filterStringArray(parsed.bookmarkedTopicIds).slice(0, 200),
      notesByTopic: isPlainObject(parsed.notesByTopic)
        ? (parsed.notesByTopic as Record<string, string>)
        : {},
      emulatorConfig: isPlainObject(parsed.emulatorConfig)
        ? {
            ...DEFAULT_EMULATOR_CONFIG,
            ...(parsed.emulatorConfig as Partial<EmulatorConnectionConfig>),
          }
        : DEFAULT_EMULATOR_CONFIG,
    };
  } catch {
    return DEFAULT_STUDY_STATE;
  }
}

function hasAnyStudyProgress(state: PersistedStudyState): boolean {
  return (
    Object.keys(state.sectionProgress).length > 0 ||
    Object.keys(state.conceptPerformance).length > 0 ||
    state.bookmarkedTopicIds.length > 0 ||
    Object.values(state.notesByTopic).some((note) => note.trim().length > 0) ||
    state.quizAttempts.length > 0
  );
}

function mergeStudyStates(
  cloud: PersistedStudyState,
  local: PersistedStudyState
): PersistedStudyState {
  const sectionProgress: Record<string, SectionProgressRecord> = {
    ...cloud.sectionProgress,
  };
  for (const [secId, localRec] of Object.entries(local.sectionProgress)) {
    const cloudRec = sectionProgress[secId];
    if (!cloudRec) {
      sectionProgress[secId] = localRec;
    } else {
      const bestScorePercent = Math.max(
        cloudRec.bestScorePercent,
        localRec.bestScorePercent
      );
      const localNewer = localRec.lastAttemptAt > cloudRec.lastAttemptAt;
      sectionProgress[secId] = {
        ...cloudRec,
        bestScorePercent,
        lastScorePercent: localNewer
          ? localRec.lastScorePercent
          : cloudRec.lastScorePercent,
        attempts: Math.max(cloudRec.attempts, localRec.attempts),
        status: scoreToSectionStatus(bestScorePercent),
        lastAttemptAt: Math.max(cloudRec.lastAttemptAt, localRec.lastAttemptAt),
      };
    }
  }

  const conceptPerformance: Record<string, ConceptPerformance> = {
    ...cloud.conceptPerformance,
  };
  for (const [key, localItem] of Object.entries(local.conceptPerformance)) {
    const cloudItem = conceptPerformance[key];
    if (!cloudItem || localItem.attempts > cloudItem.attempts) {
      conceptPerformance[key] = localItem;
    }
  }

  const recentQuestionIdsByKey: Record<string, string[]> = {
    ...cloud.recentQuestionIdsByKey,
  };
  for (const [key, localIds] of Object.entries(local.recentQuestionIdsByKey)) {
    const cloudIds = recentQuestionIdsByKey[key] ?? [];
    const merged = Array.from(new Set([...cloudIds, ...localIds])).slice(
      -MAX_RECENT_QUESTION_IDS
    );
    recentQuestionIdsByKey[key] = merged;
  }

  const bookmarkedTopicIds = Array.from(
    new Set([...cloud.bookmarkedTopicIds, ...local.bookmarkedTopicIds])
  ).slice(0, 200);

  const notesByTopic: Record<string, string> = { ...cloud.notesByTopic };
  for (const [topicId, localNote] of Object.entries(local.notesByTopic)) {
    if (localNote.trim() && !notesByTopic[topicId]?.trim()) {
      notesByTopic[topicId] = localNote;
    }
  }

  const attemptsById = new Map<string, QuizAttemptSummary>();
  for (const attempt of [...cloud.quizAttempts, ...local.quizAttempts]) {
    if (!attemptsById.has(attempt.id)) {
      attemptsById.set(attempt.id, attempt);
    }
  }
  const quizAttempts = Array.from(attemptsById.values())
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 100);

  return {
    sectionProgress,
    conceptPerformance,
    recentQuestionIdsByKey,
    bookmarkedTopicIds,
    notesByTopic,
    quizAttempts,
    emulatorConfig: cloud.emulatorConfig ?? local.emulatorConfig,
  };
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (isPlainObject(value)) {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefined(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

function isStaticQuestionId(questionId: string): boolean {
  return (
    Boolean(questionId) &&
    !questionId.startsWith('dyn-') &&
    !questionId.startsWith('dynamic-')
  );
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const { user, canAccessApp } = useAuth();
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<PersistedStudyState>(DEFAULT_STUDY_STATE);
  const [syncStatus, setSyncStatus] = useState<StudySyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);

  const stateRef = useRef<PersistedStudyState>(DEFAULT_STUDY_STATE);
  stateRef.current = state;

  const cloudReadyRef = useRef(false);
  const dirtyVersionRef = useRef(0);
  const lastWrittenTimestampRef = useRef(0);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const v2Parsed = parseStoredState(window.localStorage.getItem(STORAGE_KEY));
    const loaded =
      v2Parsed ??
      migrateLegacyV1State(window.localStorage.getItem(LEGACY_STORAGE_KEY));
    setState(loaded);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private browsing write failures
    }
  }, [hydrated, state]);

  const writeProgressToCloud = useCallback(
    async (
      uid: string,
      email: string,
      nextState: PersistedStudyState
    ): Promise<void> => {
      const updatedAt = Date.now();
      lastWrittenTimestampRef.current = updatedAt;
      setSyncStatus('syncing');
      setSyncError(null);

      const payload = stripUndefined({
        uid,
        email: normalizeEmail(email),
        schemaVersion: PROGRESS_SCHEMA_VERSION,
        updatedAt,
        sectionProgress: nextState.sectionProgress,
        conceptPerformance: nextState.conceptPerformance,
        recentQuestionIdsByKey: nextState.recentQuestionIdsByKey,
        bookmarkedTopicIds: nextState.bookmarkedTopicIds.slice(0, 200),
        notesByTopic: nextState.notesByTopic,
        quizAttempts: nextState.quizAttempts.slice(0, 100),
        emulatorConfig: nextState.emulatorConfig,
      });

      try {
        await setDoc(doc(db, 'userProgress', uid), payload);
        setSyncStatus('synced');
      } catch (error) {
        const errInfo = buildFirestoreErrorInfo(
          error,
          OperationType.WRITE,
          `userProgress/${uid}`
        );
        console.error('Firestore Error: ', JSON.stringify(errInfo));
        setSyncStatus('error');
        setSyncError('Could not save progress to cloud.');
      }
    },
    []
  );

  const scheduleCloudSync = useCallback(
    (nextState: PersistedStudyState, immediate = false) => {
      if (!user || !user.email || !canAccessApp || !cloudReadyRef.current) {
        return;
      }
      dirtyVersionRef.current += 1;
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      const uid = user.uid;
      const email = user.email;
      if (immediate) {
        void writeProgressToCloud(uid, email, nextState);
        return;
      }
      setSyncStatus('syncing');
      syncTimerRef.current = setTimeout(() => {
        syncTimerRef.current = null;
        void writeProgressToCloud(uid, email, stateRef.current);
      }, 600);
    },
    [user, canAccessApp, writeProgressToCloud]
  );

  // Sync progress with Firestore when signed in with Google.
  useEffect(() => {
    if (!hydrated) {
      return;
    }

    if (!user || !user.email || !canAccessApp) {
      cloudReadyRef.current = false;
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      setSyncStatus('local');
      setSyncError(null);
      return;
    }

    let cancelled = false;
    let unsubscribe: Unsubscribe | null = null;
    const uid = user.uid;
    const email = user.email;
    const progressRef = doc(db, 'userProgress', uid);

    cloudReadyRef.current = false;
    setSyncStatus('syncing');
    setSyncError(null);

    const bootstrapSync = async () => {
      try {
        const initialSnap = await getDoc(progressRef);
        if (cancelled) {
          return;
        }

        const localState = stateRef.current;
        if (initialSnap.exists()) {
          const cloudState = normalizeStudyStateObject(
            initialSnap.data() as Partial<PersistedStudyState>
          );
          const merged = hasAnyStudyProgress(localState)
            ? mergeStudyStates(cloudState, localState)
            : cloudState;
          setState(merged);
          cloudReadyRef.current = true;

          // Persist merged guest progress into cloud if local had additional data.
          if (JSON.stringify(merged) !== JSON.stringify(cloudState)) {
            await writeProgressToCloud(uid, email, merged);
          } else {
            setSyncStatus('synced');
          }
        } else {
          cloudReadyRef.current = true;
          if (hasAnyStudyProgress(localState)) {
            await writeProgressToCloud(uid, email, localState);
          } else {
            setSyncStatus('synced');
          }
        }

        if (cancelled) {
          return;
        }

        unsubscribe = onSnapshot(
          progressRef,
          (snapshot) => {
            if (!snapshot.exists() || snapshot.metadata.hasPendingWrites) {
              return;
            }
            const data = snapshot.data() as Partial<PersistedStudyState> & {
              updatedAt?: number;
            };
            if (
              typeof data.updatedAt === 'number' &&
              data.updatedAt <= lastWrittenTimestampRef.current
            ) {
              return;
            }
            const remoteState = normalizeStudyStateObject(data);
            setState(remoteState);
            setSyncStatus('synced');
            setSyncError(null);
          },
          (error) => {
            const errInfo = buildFirestoreErrorInfo(
              error,
              OperationType.GET,
              `userProgress/${uid}`
            );
            console.error('Firestore Error: ', JSON.stringify(errInfo));
            setSyncStatus('error');
            setSyncError('Cloud sync interrupted.');
          }
        );
      } catch (error) {
        if (cancelled) {
          return;
        }
        const errInfo = buildFirestoreErrorInfo(
          error,
          OperationType.GET,
          `userProgress/${uid}`
        );
        console.error('Firestore Error: ', JSON.stringify(errInfo));
        cloudReadyRef.current = true;
        setSyncStatus('error');
        setSyncError('Unable to load cloud progress.');
      }
    };

    void bootstrapSync();

    return () => {
      cancelled = true;
      cloudReadyRef.current = false;
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      unsubscribe?.();
    };
  }, [hydrated, user, canAccessApp, writeProgressToCloud]);

  const masteredTopicIds = useMemo(() => {
    return ALL_TOPICS.filter(
      (topic) =>
        topic.sections.length > 0 &&
        topic.sections.every(
          (section) =>
            state.sectionProgress[section.id]?.status === 'mastered' &&
            (state.sectionProgress[section.id]?.bestScorePercent ?? 0) >=
              MASTERY_THRESHOLD_PERCENT
        )
    ).map((topic) => topic.id);
  }, [state.sectionProgress]);

  const toggleTopicBookmarked = useCallback(
    (topicId: string) => {
      setState((prev) => {
        const exists = prev.bookmarkedTopicIds.includes(topicId);
        const bookmarkedTopicIds = exists
          ? prev.bookmarkedTopicIds.filter((id) => id !== topicId)
          : [...prev.bookmarkedTopicIds, topicId];
        const next = { ...prev, bookmarkedTopicIds };
        scheduleCloudSync(next);
        return next;
      });
    },
    [scheduleCloudSync]
  );

  const saveTopicNote = useCallback(
    (topicId: string, note: string) => {
      setState((prev) => {
        const next = {
          ...prev,
          notesByTopic: {
            ...prev.notesByTopic,
            [topicId]: note,
          },
        };
        scheduleCloudSync(next);
        return next;
      });
    },
    [scheduleCloudSync]
  );

  const recordQuizAttempt = useCallback((attempt: QuizAttemptSummary) => {
    setState((prev) => {
      const quizAttempts = [attempt, ...prev.quizAttempts].slice(0, 100);

      let sectionProgress = prev.sectionProgress;
      if (attempt.sectionId) {
        const prevRecord = prev.sectionProgress[attempt.sectionId];
        const bestScorePercent = Math.max(
          prevRecord?.bestScorePercent ?? 0,
          attempt.scorePercent
        );
        const status = scoreToSectionStatus(bestScorePercent);
        sectionProgress = {
          ...prev.sectionProgress,
          [attempt.sectionId]: {
            sectionId: attempt.sectionId,
            topicId: attempt.topicId,
            bestScorePercent,
            lastScorePercent: attempt.scorePercent,
            attempts: (prevRecord?.attempts ?? 0) + 1,
            status,
            lastAttemptAt: attempt.timestamp,
          },
        };
      }

      let conceptPerformance = prev.conceptPerformance;
      let recentQuestionIdsByKey = prev.recentQuestionIdsByKey;

      if (attempt.questionResults && attempt.questionResults.length > 0) {
        const nextConceptPerformance = { ...prev.conceptPerformance };

        for (const result of attempt.questionResults) {
          const conceptTag = result.conceptTag || 'general';
          const key = `${result.topicId}::${conceptTag}`;
          const existing = nextConceptPerformance[key];
          const attempts = (existing?.attempts ?? 0) + 1;
          const correctCount =
            (existing?.correctCount ?? 0) + (result.correct ? 1 : 0);
          const missedCount =
            (existing?.missedCount ?? 0) + (result.correct ? 0 : 1);
          const lastScorePercent = Math.round((correctCount / attempts) * 100);

          nextConceptPerformance[key] = {
            key,
            topicId: result.topicId,
            sectionId: result.sectionId ?? existing?.sectionId,
            conceptTag,
            attempts,
            correctCount,
            missedCount,
            lastMissedAt: result.correct
              ? existing?.lastMissedAt
              : attempt.timestamp,
            lastScorePercent,
          };
        }
        conceptPerformance = nextConceptPerformance;

        const staticIds = attempt.questionResults
          .map((result) => result.questionId)
          .filter(isStaticQuestionId);
        if (staticIds.length > 0) {
          const recentKey = `${attempt.topicId}:${attempt.sectionId ?? 'all'}`;
          const prevRecent = prev.recentQuestionIdsByKey[recentKey] ?? [];
          const dedupedStatic = Array.from(new Set(staticIds));
          const mergedRecent = [
            ...prevRecent.filter((id) => !dedupedStatic.includes(id)),
            ...dedupedStatic,
          ].slice(-MAX_RECENT_QUESTION_IDS);
          recentQuestionIdsByKey = {
            ...prev.recentQuestionIdsByKey,
            [recentKey]: mergedRecent,
          };
        }
      }

      const next = {
        ...prev,
        quizAttempts,
        sectionProgress,
        conceptPerformance,
        recentQuestionIdsByKey,
      };
      scheduleCloudSync(next);
      return next;
    });
  }, [scheduleCloudSync]);

  const setEmulatorConfig = useCallback(
    (config: EmulatorConnectionConfig) => {
      setState((prev) => {
        const next = {
          ...prev,
          emulatorConfig: config,
        };
        scheduleCloudSync(next);
        return next;
      });
    },
    [scheduleCloudSync]
  );

  const getSectionStatus = useCallback(
    (sectionId: string): SectionProgressRecord | null => {
      return state.sectionProgress[sectionId] ?? null;
    },
    [state.sectionProgress]
  );

  const getTopicStatus = useCallback(
    (topicId: string, sectionIds?: string[]): TopicStatusSummary => {
      const targetIds = sectionIds ?? TOPIC_SECTION_IDS.get(topicId) ?? [];
      const totalSections = targetIds.length;
      if (totalSections === 0) {
        return {
          status: 'not-started',
          masteredSections: 0,
          partialSections: 0,
          unfinishedSections: 0,
          totalSections: 0,
          averageBestScore: null,
        };
      }

      let masteredSections = 0;
      let partialSections = 0;
      let unfinishedSections = 0;
      let attemptedCount = 0;
      let bestScoreSum = 0;

      for (const secId of targetIds) {
        const record = state.sectionProgress[secId];
        if (!record || record.attempts === 0) {
          continue;
        }
        attemptedCount += 1;
        bestScoreSum += record.bestScorePercent;
        if (record.status === 'mastered') {
          masteredSections += 1;
        } else if (record.status === 'partially-finished') {
          partialSections += 1;
        } else {
          unfinishedSections += 1;
        }
      }

      let status: TopicMasteryStatus = 'not-started';
      if (masteredSections === totalSections) {
        status = 'mastered';
      } else if (masteredSections > 0 || partialSections > 0) {
        status = 'partially-finished';
      } else if (unfinishedSections > 0) {
        status = 'unfinished';
      }

      return {
        status,
        masteredSections,
        partialSections,
        unfinishedSections,
        totalSections,
        averageBestScore:
          attemptedCount > 0 ? Math.round(bestScoreSum / attemptedCount) : null,
      };
    },
    [state.sectionProgress]
  );

  const getWeakConcepts = useCallback(
    (topicId?: string): ConceptPerformance[] => {
      const items = Object.values(state.conceptPerformance).filter((item) => {
        if (topicId && item.topicId !== topicId) {
          return false;
        }
        if (item.missedCount <= 0) {
          return false;
        }
        const accuracy =
          item.attempts > 0 ? (item.correctCount / item.attempts) * 100 : 0;
        return (
          accuracy < MASTERY_THRESHOLD_PERCENT ||
          item.lastScorePercent < MASTERY_THRESHOLD_PERCENT
        );
      });

      return items.sort((a, b) => {
        if (b.missedCount !== a.missedCount) {
          return b.missedCount - a.missedCount;
        }
        const accA = a.attempts > 0 ? a.correctCount / a.attempts : 0;
        const accB = b.attempts > 0 ? b.correctCount / b.attempts : 0;
        return accA - accB;
      });
    },
    [state.conceptPerformance]
  );

  const getRecentQuestionIds = useCallback(
    (key: string): string[] => {
      return state.recentQuestionIdsByKey[key] ?? [];
    },
    [state.recentQuestionIdsByKey]
  );

  const getTopicBestScore = useCallback(
    (topicId: string): number | null => {
      const matching = state.quizAttempts.filter(
        (attempt) => attempt.topicId === topicId
      );
      if (matching.length === 0) {
        return null;
      }
      return Math.max(...matching.map((attempt) => attempt.scorePercent));
    },
    [state.quizAttempts]
  );

  const getCertProgress = useCallback(
    (topicIds: string[]): CertProgressSummary => {
      const total = topicIds.length;
      if (total === 0) {
        return {
          completed: 0,
          total: 0,
          percent: 0,
          masteredCount: 0,
          partialCount: 0,
          unfinishedCount: 0,
        };
      }

      let masteredCount = 0;
      let partialCount = 0;
      let unfinishedCount = 0;

      for (const topicId of topicIds) {
        const { status } = getTopicStatus(topicId);
        if (status === 'mastered') {
          masteredCount += 1;
        } else if (status === 'partially-finished') {
          partialCount += 1;
        } else if (status === 'unfinished') {
          unfinishedCount += 1;
        }
      }

      const completed = masteredCount;
      const percent = Math.round((completed / total) * 100);
      return {
        completed,
        total,
        percent,
        masteredCount,
        partialCount,
        unfinishedCount,
      };
    },
    [getTopicStatus]
  );

  const resetProgress = useCallback(() => {
    setState((prev) => {
      const next = {
        ...prev,
        sectionProgress: {},
        conceptPerformance: {},
        recentQuestionIdsByKey: {},
        quizAttempts: [],
      };
      scheduleCloudSync(next, true);
      return next;
    });
  }, [scheduleCloudSync]);

  const value = useMemo<StudyStoreContextValue>(
    () => ({
      hydrated,
      syncStatus,
      syncError,
      masteredTopicIds,
      completedTopicIds: masteredTopicIds,
      bookmarkedTopicIds: state.bookmarkedTopicIds,
      notesByTopic: state.notesByTopic,
      quizAttempts: state.quizAttempts,
      sectionProgress: state.sectionProgress,
      conceptPerformance: state.conceptPerformance,
      emulatorConfig: state.emulatorConfig,
      toggleTopicBookmarked,
      saveTopicNote,
      recordQuizAttempt,
      setEmulatorConfig,
      getSectionStatus,
      getTopicStatus,
      getWeakConcepts,
      getRecentQuestionIds,
      getTopicBestScore,
      getCertProgress,
      resetProgress,
    }),
    [
      hydrated,
      syncStatus,
      syncError,
      masteredTopicIds,
      state,
      toggleTopicBookmarked,
      saveTopicNote,
      recordQuizAttempt,
      setEmulatorConfig,
      getSectionStatus,
      getTopicStatus,
      getWeakConcepts,
      getRecentQuestionIds,
      getTopicBestScore,
      getCertProgress,
      resetProgress,
    ]
  );

  return (
    <StudyStoreContext.Provider value={value}>
      {children}
    </StudyStoreContext.Provider>
  );
}

export function useStudyStore(): StudyStoreContextValue {
  const ctx = useContext(StudyStoreContext);
  if (!ctx) {
    throw new Error('useStudyStore must be used within a StudyProvider');
  }
  return ctx;
}
