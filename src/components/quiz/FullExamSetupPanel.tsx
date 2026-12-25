'use client';

import React from 'react';
import {
  AlertTriangle,
  Award,
  Clock,
  Globe,
  Info,
  Play,
  ShieldCheck,
  Terminal,
  Timer,
  Zap,
} from 'lucide-react';
import type { ExamDomainMeta } from '@/types/certification';
import type { ExamSimulationPreset } from '@/data/exam-simulation';
import {
  formatCountdown,
  getExamDurationMinutes,
} from '@/data/exam-simulation';
import { cn } from '@/lib/utils';

export interface FullExamSetupPanelProps {
  preset: ExamSimulationPreset;
  domains: ExamDomainMeta[];
  availableQuestionCount: number;
  targetQuestionCount: number;
  nonEnglishAccommodation: boolean;
  availableLabCount?: number;
  includeLabs?: boolean;
  labCount?: number;
  executionEngine?: 'simulator' | 'gns3';
  gns3BridgeInstalled?: boolean;
  onChangeTargetCount: (count: number) => void;
  onToggleAccommodation: (enabled: boolean) => void;
  onToggleIncludeLabs?: (enabled: boolean) => void;
  onChangeLabCount?: (count: number) => void;
  onChangeExecutionEngine?: (engine: 'simulator' | 'gns3') => void;
  onStart: () => void;
}

export function FullExamSetupPanel({
  preset,
  domains,
  availableQuestionCount,
  targetQuestionCount,
  nonEnglishAccommodation,
  availableLabCount = 0,
  includeLabs = false,
  labCount = 2,
  executionEngine = 'simulator',
  gns3BridgeInstalled = false,
  onChangeTargetCount,
  onToggleAccommodation,
  onToggleIncludeLabs,
  onChangeLabCount,
  onChangeExecutionEngine,
  onStart,
}: FullExamSetupPanelProps) {
  const standardMinutes = preset.standardDurationMinutes;
  const effectiveMinutes = getExamDurationMinutes(
    preset,
    nonEnglishAccommodation
  );
  const effectiveSeconds = effectiveMinutes * 60;
  const effectiveQuestionCount = Math.min(
    targetQuestionCount,
    availableQuestionCount
  );
  const isFallback = availableQuestionCount < targetQuestionCount;

  const questionChoices = preset.questionCountOptions.includes(
    preset.defaultQuestions
  )
    ? preset.questionCountOptions
    : [preset.defaultQuestions, ...preset.questionCountOptions].sort(
        (a, b) => a - b
      );

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 sm:p-6">
        {/* Top Metrics */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Timer className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Exam Duration</span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                {effectiveMinutes} min
              </span>
              {nonEnglishAccommodation && (
                <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                  {standardMinutes} min → {effectiveMinutes} min
                </span>
              )}
            </div>
            <p className="mt-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              Countdown: {formatCountdown(effectiveSeconds)}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Question Pool</span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                {effectiveQuestionCount} Qs
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                (official {preset.minQuestions}–{preset.maxQuestions})
              </span>
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              {availableQuestionCount} unique questions in bank
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Award className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Passing Benchmark</span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                ~{preset.passingScorePercent}%
              </span>
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Feedback deferred until submission
            </p>
          </div>
        </div>

        {/* Question Bank Fallback Notice */}
        {isFallback && availableQuestionCount > 0 && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              Using all <strong>{availableQuestionCount}</strong> available
              questions (below the target of {targetQuestionCount} for{' '}
              {preset.label}). The full{' '}
              <strong>{effectiveMinutes}-minute</strong> time limit is kept so
              you can practice pacing.
            </span>
          </div>
        )}

        {/* Question Count Picker */}
        <div className="mt-5 border-t border-zinc-100 pt-5 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                Target Question Count
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Official {preset.label} range is {preset.minQuestions}–
                {preset.maxQuestions} questions (default:{' '}
                {preset.defaultQuestions}).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {questionChoices.map((count) => {
                const isActive = targetQuestionCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => onChangeTargetCount(count)}
                    className={cn(
                      'rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition-colors',
                      isActive
                        ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300 dark:hover:bg-zinc-800'
                    )}
                  >
                    {count} Qs
                    {count === preset.defaultQuestions ? ' (Default)' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Non-English Speaking Country Accommodation (+30 min) */}
        <div className="mt-5 border-t border-zinc-100 pt-5 dark:border-zinc-800">
          <label
            htmlFor="non-english-accommodation"
            className={cn(
              'flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors',
              nonEnglishAccommodation
                ? 'border-blue-500/70 bg-blue-50/70 dark:border-blue-500/60 dark:bg-blue-950/30'
                : 'border-zinc-200 bg-zinc-50/60 hover:bg-zinc-100/70 dark:border-zinc-800 dark:bg-zinc-950/40 dark:hover:bg-zinc-900/60'
            )}
          >
            <input
              id="non-english-accommodation"
              type="checkbox"
              checked={nonEnglishAccommodation}
              onChange={(e) => onToggleAccommodation(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-zinc-300 text-blue-600 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-900"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Globe className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Non-English speaking country accommodation (+30 min)
                </span>
                <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                  {nonEnglishAccommodation
                    ? `${standardMinutes} min → ${effectiveMinutes} min`
                    : `${standardMinutes} min`}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Matches the automatic 30-minute time extension granted by Cisco
                for candidates testing in non-English speaking countries.
              </p>
            </div>
          </label>
        </div>

        {/* Instant Troubleshooting Labs (Simlets) */}
        {availableLabCount > 0 && onToggleIncludeLabs && (
          <div className="mt-5 border-t border-zinc-100 pt-5 dark:border-zinc-800">
            <label
              htmlFor="exam-include-labs"
              className={cn(
                'flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors',
                includeLabs
                  ? 'border-emerald-500/70 bg-emerald-50/70 dark:border-emerald-500/60 dark:bg-emerald-950/25'
                  : 'border-zinc-200 bg-zinc-50/60 hover:bg-zinc-100/70 dark:border-zinc-800 dark:bg-zinc-950/40 dark:hover:bg-zinc-900/60'
              )}
            >
              <input
                id="exam-include-labs"
                type="checkbox"
                checked={includeLabs}
                onChange={(e) => onToggleIncludeLabs(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500 dark:border-zinc-600 dark:bg-zinc-900"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Terminal className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Include Exam-Style Troubleshooting Labs (Simlets)
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <Zap className="h-3 w-3" />
                    0s Instant Load
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Pre-built broken topologies weighted toward L2 Exam and L3 Cross-Topic cascading faults ({availableLabCount} unique troubleshooting labs available). Study Mode build labs are never mixed into exams.
                </p>
              </div>
            </label>

            {includeLabs && (
              <div className="mt-3 flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/40 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                    Lab Count:
                  </span>
                  {[1, 2, 3].map((cnt) => {
                    const disabled = cnt > availableLabCount;
                    return (
                      <button
                        key={cnt}
                        type="button"
                        disabled={disabled}
                        onClick={() => onChangeLabCount?.(cnt)}
                        className={cn(
                          'rounded-md border px-2.5 py-1 font-mono text-xs font-semibold transition-colors disabled:opacity-40',
                          labCount === cnt
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                        )}
                      >
                        {cnt} {cnt === 1 ? 'Lab' : 'Labs'}
                      </button>
                    );
                  })}
                </div>

                {gns3BridgeInstalled && onChangeExecutionEngine && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                      Execution Engine:
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeExecutionEngine('simulator')}
                      className={cn(
                        'rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors',
                        executionEngine === 'simulator'
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                      )}
                    >
                      Instant Simulator (Recommended)
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeExecutionEngine('gns3')}
                      className={cn(
                        'rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors',
                        executionEngine === 'gns3'
                          ? 'border-violet-600 bg-violet-600 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                      )}
                    >
                      Live GNS3 (Pre-Warm)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Domain Weighting Preview */}
        {domains.length > 0 && (
          <div className="mt-5 border-t border-zinc-100 pt-5 dark:border-zinc-800">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
              Weighted Domain Distribution
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Questions are randomly sampled without duplicates proportionally
              across all official exam domains.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {domains.map((domain) => {
                const estQuestions = Math.round(
                  (effectiveQuestionCount * domain.weightPercent) / 100
                );
                return (
                  <div
                    key={domain.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950/40"
                  >
                    <span className="truncate font-medium text-zinc-700 dark:text-zinc-300">
                      <span className="mr-1.5 font-mono text-[11px] text-zinc-400">
                        {domain.number}
                      </span>
                      {domain.title}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                      {domain.weightPercent}% (~{estQuestions})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Exam Rules + Launch */}
        <div className="mt-6 flex flex-col gap-4 border-t border-zinc-100 pt-5 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              No immediate answer reveal
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-amber-500" />
              Warnings at 15 min &amp; 5 min
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Timer className="h-3.5 w-3.5 text-rose-500" />
              Auto-submits at 00:00:00
            </span>
          </div>

          <button
            type="button"
            disabled={availableQuestionCount === 0}
            onClick={onStart}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <Play className="h-4 w-4" />
            Start Full Exam ({effectiveQuestionCount} Qs
            {includeLabs && availableLabCount > 0 ? ` + ${Math.min(labCount, availableLabCount)} Labs` : ''} ·{' '}
            {formatCountdown(effectiveSeconds)})
          </button>
        </div>
      </div>
    </div>
  );
}
