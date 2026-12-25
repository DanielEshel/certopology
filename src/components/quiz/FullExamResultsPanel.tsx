'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Globe,
  RotateCcw,
  ShieldAlert,
  Timer,
  XCircle,
} from 'lucide-react';
import type { ExamDomainMeta } from '@/types/certification';
import type { QuizAttemptSummary, QuizQuestion } from '@/types/quiz';
import { DEFAULT_PASSING_SCORE_PERCENT } from '@/data/exam-simulation';
import { gradeQuestion } from '@/lib/quiz-engine';
import type { TroubleshootingLabGradeResult } from '@/lib/iosSimulator';
import { TroubleshootingLabDebriefCard } from './TroubleshootingLabDebriefCard';
import {
  cn,
  formatDuration,
  getDifficultyBadgeClasses,
} from '@/lib/utils';

type ReviewFilter = 'all' | 'incorrect' | 'unanswered' | 'correct' | 'labs';

export interface FullExamResultsPanelProps {
  questions: QuizQuestion[];
  answersById: Record<string, string[]>;
  domains: ExamDomainMeta[];
  summary: QuizAttemptSummary | null;
  elapsedSeconds: number;
  allottedSeconds: number;
  nonEnglishAccommodation: boolean;
  autoSubmitted: boolean;
  passingScorePercent?: number;
  missedConcepts: string[];
  formatScopeLabel: (scope: QuizQuestion['scope']) => string;
  labGrades?: TroubleshootingLabGradeResult[];
  gns3Installed?: boolean;
  onOpenLabInGns3?: (labId: string) => void;
  onRetake: () => void;
  onBackToSetup: () => void;
}

export function FullExamResultsPanel({
  questions,
  answersById,
  domains,
  summary,
  elapsedSeconds,
  allottedSeconds,
  nonEnglishAccommodation,
  autoSubmitted,
  passingScorePercent = DEFAULT_PASSING_SCORE_PERCENT,
  missedConcepts,
  formatScopeLabel,
  labGrades = [],
  gns3Installed = false,
  onOpenLabInGns3,
  onRetake,
  onBackToSetup,
}: FullExamResultsPanelProps) {
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  const totalMcq = questions.length;
  const gradedItems = useMemo(
    () =>
      questions.map((q, index) => {
        const selected = answersById[q.id] ?? [];
        const unanswered = selected.length === 0;
        const isCorrect = !unanswered && gradeQuestion(q, selected);
        return { question: q, index, selected, unanswered, isCorrect };
      }),
    [questions, answersById]
  );

  const mcqCorrectCount = gradedItems.filter((item) => item.isCorrect).length;
  const labPassedCount = labGrades.filter((g) => g.passed).length;
  const total = totalMcq + labGrades.length;
  const correctCount = summary?.correctCount ?? mcqCorrectCount + labPassedCount;
  const unansweredCount = gradedItems.filter((item) => item.unanswered).length;
  const incorrectCount = totalMcq - mcqCorrectCount;
  const exactScorePercent =
    summary?.scorePercent ?? (total > 0 ? (correctCount / total) * 100 : 0);
  const displayScorePercent = Number(exactScorePercent).toFixed(1);
  const passed = exactScorePercent >= passingScorePercent;

  // Per-domain accuracy breakdown
  const domainBreakdown = useMemo(() => {
    const topicToDomain = new Map<string, ExamDomainMeta>();
    for (const domain of domains) {
      for (const topicId of domain.topicIds) {
        topicToDomain.set(topicId, domain);
      }
    }

    const statsByDomainId = new Map<
      string,
      { domain: ExamDomainMeta; total: number; correct: number }
    >();
    for (const domain of domains) {
      statsByDomainId.set(domain.id, { domain, total: 0, correct: 0 });
    }

    const other = { total: 0, correct: 0 };

    for (const item of gradedItems) {
      const domain = topicToDomain.get(item.question.topicId);
      if (domain) {
        const entry = statsByDomainId.get(domain.id)!;
        entry.total += 1;
        if (item.isCorrect) entry.correct += 1;
      } else {
        other.total += 1;
        if (item.isCorrect) other.correct += 1;
      }
    }

    const rows = Array.from(statsByDomainId.values()).filter(
      (entry) => entry.total > 0
    );
    return { rows, other };
  }, [domains, gradedItems]);

  const filteredItems = useMemo(() => {
    switch (reviewFilter) {
      case 'incorrect':
        return gradedItems.filter((item) => !item.isCorrect);
      case 'unanswered':
        return gradedItems.filter((item) => item.unanswered);
      case 'correct':
        return gradedItems.filter((item) => item.isCorrect);
      case 'labs':
        return [];
      case 'all':
      default:
        return gradedItems;
    }
  }, [gradedItems, reviewFilter]);

  return (
    <div className="space-y-6">
      {/* Outcome Banner */}
      <div
        className={cn(
          'rounded-xl border p-6 shadow-sm',
          passed
            ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
            : 'border-rose-300 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-950/30'
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide',
                  passed
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                    : 'border-rose-500/40 bg-rose-500/15 text-rose-800 dark:text-rose-200'
                )}
              >
                {passed ? (
                  <Award className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
                {passed ? 'Pass' : 'Did Not Pass'} (Benchmark ~
                {passingScorePercent}%)
              </span>

              {autoSubmitted && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200">
                  <Timer className="h-3 w-3" />
                  Auto-Submitted at 00:00:00
                </span>
              )}

              {nonEnglishAccommodation && (
                <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-800 dark:text-blue-200">
                  <Globe className="h-3 w-3" />
                  +30 min Accommodation
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
              {displayScorePercent}%{' '}
              <span className="text-lg font-semibold text-zinc-600 dark:text-zinc-300">
                ({correctCount} of {total} passed)
              </span>
            </h2>

            {labGrades.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="rounded border border-zinc-200 bg-white px-2 py-0.5 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                  MCQs: {mcqCorrectCount}/{totalMcq}
                </span>
                <span className="rounded border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                  Troubleshooting Labs: {labPassedCount}/{labGrades.length}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-700 dark:text-zinc-300">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                <Clock className="h-3.5 w-3.5 text-zinc-500" />
                Time Used: <strong>{formatDuration(elapsedSeconds)}</strong> /{' '}
                {formatDuration(allottedSeconds)}
              </span>
              {unansweredCount > 0 && (
                <span className="font-mono text-xs text-amber-700 dark:text-amber-300">
                  {unansweredCount} unanswered
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake Simulation
            </button>
            <button
              type="button"
              onClick={onBackToSetup}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              Back to Exam Setup
            </button>
          </div>
        </div>

        {/* Missed Concepts */}
        {missedConcepts.length > 0 && (
          <div className="mt-5 rounded-xl border border-rose-200/80 bg-white/90 p-4 dark:border-rose-900/50 dark:bg-zinc-900/80">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              <ShieldAlert className="h-4 w-4" />
              <span>Exact Weak Concepts Missed ({missedConcepts.length})</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {missedConcepts.map((concept) => (
                <span
                  key={concept}
                  className="rounded-md border border-rose-300/80 bg-rose-50 px-2.5 py-1 font-mono text-xs font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  {concept}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Domain Accuracy Breakdown */}
      {domainBreakdown.rows.length > 0 && (
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 sm:p-6">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
            Domain Accuracy Breakdown
          </h3>
          <div className="mt-4 space-y-4">
            {domainBreakdown.rows.map(({ domain, total: dTotal, correct: dCorrect }) => {
              const pct = dTotal > 0 ? Math.round((dCorrect / dTotal) * 100) : 0;
              const barColor =
                pct >= passingScorePercent
                  ? 'bg-emerald-500'
                  : pct >= 60
                    ? 'bg-amber-500'
                    : 'bg-rose-500';
              const textColor =
                pct >= passingScorePercent
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : pct >= 60
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-rose-700 dark:text-rose-400';

              return (
                <div key={domain.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      <span className="mr-1.5 font-mono text-zinc-400">
                        {domain.number}
                      </span>
                      {domain.title}
                      <span className="ml-2 font-mono text-[11px] text-zinc-400">
                        ({domain.weightPercent}% weight)
                      </span>
                    </span>
                    <span className={cn('font-mono font-semibold', textColor)}>
                      {pct}% ({dCorrect}/{dTotal})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-300',
                        barColor
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {domainBreakdown.other.total > 0 && (() => {
              const pct = Math.round(
                (domainBreakdown.other.correct / domainBreakdown.other.total) *
                  100
              );
              return (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      Additional Topics
                    </span>
                    <span className="font-mono font-semibold text-zinc-600 dark:text-zinc-300">
                      {pct}% ({domainBreakdown.other.correct}/
                      {domainBreakdown.other.total})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Detailed Question Review with Filter Pills */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Detailed Question Review ({filteredItems.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All (${total})` },
                ...(labGrades.length > 0
                  ? [{ id: 'labs' as const, label: `Labs (${labGrades.length})` }]
                  : []),
                { id: 'incorrect', label: `Missed (${incorrectCount})` },
                ...(unansweredCount > 0
                  ? [{ id: 'unanswered' as const, label: `Unanswered (${unansweredCount})` }]
                  : []),
                { id: 'correct', label: `Correct (${mcqCorrectCount})` },
              ] as { id: ReviewFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={cn(
                  'rounded-lg border px-3 py-1 text-xs font-medium transition-colors',
                  reviewFilter === tab.id
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {(reviewFilter === 'all' || reviewFilter === 'labs') && labGrades.length > 0 && (
          <div className="space-y-4">
            {labGrades.map((grade) => (
              <TroubleshootingLabDebriefCard
                key={grade.labId}
                grade={grade}
                gns3Installed={gns3Installed}
                onOpenInGns3={onOpenLabInGns3}
              />
            ))}
          </div>
        )}

        {filteredItems.map(({ question: q, index: idx, selected, unanswered, isCorrect }) => (
          <div
            key={q.id}
            className={cn(
              'rounded-xl border bg-white p-5 shadow-sm dark:bg-zinc-900/70',
              isCorrect
                ? 'border-emerald-200 dark:border-emerald-900/50'
                : 'border-rose-200 dark:border-rose-900/50'
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                )}
                <span className="font-mono text-xs font-semibold text-zinc-500">
                  Question {idx + 1}
                </span>
                {unanswered && (
                  <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                    Unanswered
                  </span>
                )}
                <span
                  className={cn(
                    'rounded-md border px-2 py-0.5 text-[11px] font-medium',
                    getDifficultyBadgeClasses(q.difficulty)
                  )}
                >
                  {q.difficulty}
                </span>
                {q.conceptTag && (
                  <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {q.conceptTag}
                  </span>
                )}
              </div>
              <span className="font-mono text-[11px] text-zinc-400">
                {formatScopeLabel(q.scope)}
              </span>
            </div>

            <p className="mt-3 text-sm font-medium leading-relaxed text-zinc-900 dark:text-zinc-100">
              {q.prompt}
            </p>

            {q.cliSnippet && (
              <pre className="mt-3 overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3.5 font-mono text-xs leading-relaxed text-zinc-100">
                <code>{q.cliSnippet}</code>
              </pre>
            )}

            <div className="mt-3 space-y-1.5">
              {q.options.map((opt) => {
                const wasSelected = selected.includes(opt.id);
                const isAnswer = q.correctOptionIds.includes(opt.id);
                return (
                  <div
                    key={opt.id}
                    className={cn(
                      'rounded-lg border px-3.5 py-2 text-xs',
                      isAnswer
                        ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                        : wasSelected
                          ? 'border-rose-300 bg-rose-50/70 text-rose-900 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200'
                          : 'border-zinc-200 bg-zinc-50/50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-zinc-400'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span>
                        <strong className="mr-1.5 uppercase">{opt.id}.</strong>
                        {opt.text}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] font-semibold uppercase">
                        {isAnswer
                          ? wasSelected
                            ? 'Correct (Selected)'
                            : 'Correct Answer'
                          : wasSelected
                            ? 'Your Selection'
                            : ''}
                      </span>
                    </div>
                    {q.optionBreakdown?.[opt.id] && (
                      <p className="mt-1 text-[11px] opacity-85">
                        {q.optionBreakdown[opt.id]}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-3.5 text-xs leading-relaxed text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-300">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                Explanation:{' '}
              </span>
              {q.explanation}
              {q.commandOrRfcRef && (
                <div className="mt-2 font-mono text-[11px] text-blue-600 dark:text-blue-400">
                  Ref: {q.commandOrRfcRef}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
