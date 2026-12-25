'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Lightbulb,
  Loader2,
  Lock,
  ShieldAlert,
  Target,
  Terminal,
  Zap,
} from 'lucide-react';
import type {
  GoldenTopology,
  TroubleshootingLabDefinition,
} from '@/types/troubleshooting-lab';
import type {
  SimulatorSession,
  TroubleshootingLabGradeResult,
} from '@/lib/iosSimulator';
import { renderConfigTemplate } from '@/lib/gns3/configAndGrading';
import type { LabPrewarmState } from '@/lib/gns3/useExamGns3Prewarm';
import { cn } from '@/lib/utils';
import { TroubleshootingTopologyMap } from './TroubleshootingTopologyMap';
import { IosTerminalConsole } from './IosTerminalConsole';
import { TroubleshootingLabDebriefCard } from './TroubleshootingLabDebriefCard';

export interface TroubleshootingLabWorkspaceProps {
  lab: TroubleshootingLabDefinition;
  topology: GoldenTopology;
  session: SimulatorSession;
  mode: 'study' | 'exam';
  isFullExamSimulation?: boolean;
  /** Live GNS3 state when user opted into Live GNS3 Pre-Warm. */
  useLiveGns3?: boolean;
  gns3Installed?: boolean;
  gns3State?: LabPrewarmState;
  onSwitchToSimulator?: () => void;
  onOpenInGns3?: () => void;
  onGradeLiveGns3?: () => Promise<void>;
  /** Study-mode inline grade result */
  inlineGrade?: TroubleshootingLabGradeResult | null;
  onCheckLab?: () => void;
  onRetryLab?: () => void;
  onSessionMutated: () => void;
  labIndexLabel?: string;
}

const DIFFICULTY_META: Record<
  TroubleshootingLabDefinition['difficulty'],
  { label: string; classes: string }
> = {
  foundational: {
    label: 'L1 Foundational',
    classes:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  exam: {
    label: 'L2 Exam',
    classes:
      'border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  },
  advanced: {
    label: 'L3 Cross-Topic',
    classes:
      'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  },
};

export function TroubleshootingLabWorkspace({
  lab,
  topology,
  session,
  mode,
  isFullExamSimulation = false,
  useLiveGns3 = false,
  gns3Installed = false,
  gns3State,
  onSwitchToSimulator,
  onOpenInGns3,
  onGradeLiveGns3,
  inlineGrade,
  onCheckLab,
  onRetryLab,
  onSessionMutated,
  labIndexLabel,
}: TroubleshootingLabWorkspaceProps) {
  const defaultDeviceId =
    lab.ticket.primaryDeviceIds?.[0] ?? topology.devices[0]?.id ?? '';
  const [activeDeviceId, setActiveDeviceId] = useState<string>(defaultDeviceId);
  const [revealedHintCount, setRevealedHintCount] = useState(0);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [gradingGns3, setGradingGns3] = useState(false);

  // Sync active device when lab changes
  useEffect(() => {
    setActiveDeviceId(
      lab.ticket.primaryDeviceIds?.[0] ?? topology.devices[0]?.id ?? ''
    );
    setRevealedHintCount(0);
    setHintsOpen(false);
  }, [lab.id, lab.ticket.primaryDeviceIds, topology.devices]);

  const modifiedDeviceIds = useMemo(() => {
    return Object.entries(session.devices)
      .filter(([, dev]) => {
        const rendered = renderConfigTemplate(
          dev.initialBrokenConfig,
          dev.deviceId,
          {}
        ).join('\n');
        // Lightweight check against history mutations
        return dev.commandHistory.some((c) => {
          const l = c.trim().toLowerCase();
          return (
            l.startsWith('conf') ||
            l.startsWith('int') ||
            l.startsWith('ip ') ||
            l.startsWith('no ') ||
            l.startsWith('switchport') ||
            l.startsWith('neighbor')
          );
        }) && rendered.length > 0;
      })
      .map(([id]) => id);
  }, [session.devices]);

  const hintsLocked = isFullExamSimulation || mode === 'exam';
  const diffMeta = DIFFICULTY_META[lab.difficulty];
  const gns3Ready = useLiveGns3 && gns3State?.phase === 'ready';

  const handleGradeGns3 = async () => {
    if (!onGradeLiveGns3) return;
    setGradingGns3(true);
    try {
      await onGradeLiveGns3();
    } finally {
      setGradingGns3(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact Simlet Metadata Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-blue-700 dark:text-blue-300">
            <Terminal className="h-3.5 w-3.5" />
            {labIndexLabel ?? 'Troubleshooting Simlet'}
          </span>
          <span
            className={cn(
              'rounded-md border px-2 py-0.5 text-[11px] font-semibold',
              diffMeta.classes
            )}
          >
            {diffMeta.label}
          </span>
          {lab.isCrossTopic && (
            <span className="rounded-md border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[11px] font-semibold text-violet-700 dark:text-violet-300">
              Cross-Topic
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
            <Zap className="h-3 w-3" />
            {useLiveGns3 ? 'Live GNS3 Mode' : '0s Instant Simulator'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'study' && !inlineGrade && onCheckLab && (
            <button
              type="button"
              onClick={onCheckLab}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Grade &amp; Check Lab
            </button>
          )}
        </div>
      </div>

      {/* Full-Width Interactive Zoomable Topology (between Check/Submit bar and Instructions + Console) */}
      <TroubleshootingTopologyMap
        topology={topology}
        activeDeviceId={activeDeviceId}
        modifiedDeviceIds={modifiedDeviceIds}
        primaryDeviceIds={lab.ticket.primaryDeviceIds}
        onSelectDevice={setActiveDeviceId}
        resetKey={lab.id}
      />

      {/* Pearson VUE-Style Split-Screen Workspace: Lab Instructions (Left) + IOS Console (Right) */}
      <div className="grid gap-4 lg:grid-cols-[minmax(340px,42%)_minmax(0,1fr)]">
        {/* LEFT PANE: Trouble Ticket & Hints */}
        <div className="min-w-0 space-y-4 overflow-y-auto overscroll-contain [scrollbar-gutter:stable] lg:max-h-[68dvh] lg:pr-1">
          {/* Trouble Ticket Card */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
            <h3 className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {lab.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {lab.ticket.scenario}
            </p>

            {/* Reported Symptoms */}
            <div className="mt-4">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Reported Symptoms
              </h4>
              <ul className="mt-1.5 space-y-1.5">
                {lab.ticket.reportedSymptoms.map((sym, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                    <span>{sym}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Constraints */}
            {lab.ticket.constraints.length > 0 && (
              <div className="mt-4 rounded-lg border border-amber-300/70 bg-amber-50/70 p-3 dark:border-amber-800/70 dark:bg-amber-950/30">
                <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Operational Constraints
                </h4>
                <ul className="mt-1.5 space-y-1 text-xs text-amber-900 dark:text-amber-200">
                  {lab.ticket.constraints.map((c, idx) => (
                    <li key={idx}>• {c}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Success Criteria */}
            <div className="mt-4">
              <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <Target className="h-3.5 w-3.5" />
                Success Criteria
              </h4>
              <ul className="mt-1.5 space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                {lab.ticket.successCriteria.map((sc, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>{sc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Progressive Hints (Unlocked in Practice/Study, Locked in Timed Exam Simulation) */}
          <div className="rounded-xl border border-zinc-200 bg-white p-3.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
            {hintsLocked ? (
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <Lock className="h-4 w-4 shrink-0 text-zinc-400" />
                <span>
                  Progressive hints are locked in Exam Simulation mode. Use IOS{' '}
                  <code className="font-mono">show</code> commands to isolate the root cause.
                </span>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => setHintsOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Lightbulb className="h-4 w-4 text-amber-500" />
                    Progressive Hints ({revealedHintCount}/{lab.progressiveHints.length})
                  </span>
                  {hintsOpen ? (
                    <ChevronDown className="h-4 w-4 text-zinc-400" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-zinc-400" />
                  )}
                </button>
                {hintsOpen && (
                  <div className="mt-2.5 space-y-2">
                    {lab.progressiveHints
                      .slice(0, revealedHintCount)
                      .map((hint, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
                        >
                          <strong className="mr-1">Hint {idx + 1}:</strong>
                          {hint}
                        </div>
                      ))}
                    {revealedHintCount < lab.progressiveHints.length && (
                      <button
                        type="button"
                        onClick={() => setRevealedHintCount((c) => c + 1)}
                        className="rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                      >
                        Reveal Hint {revealedHintCount + 1} of{' '}
                        {lab.progressiveHints.length}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Multi-Tab IOS Simulator Console (or Live GNS3 Banner + Instant Fallback) */}
        <div className="flex min-w-0 flex-col gap-3">
          {useLiveGns3 && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs dark:border-blue-900/60 dark:bg-blue-950/30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-blue-900 dark:text-blue-200">
                  {gns3Ready ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : gns3State?.phase === 'error' ? (
                    <AlertTriangle className="h-4 w-4 text-rose-500" />
                  ) : (
                    <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                  )}
                  <span>
                    {gns3Ready
                      ? `Live GNS3 Lab Ready (${gns3State.readyNodes}/${gns3State.totalNodes} nodes)`
                      : gns3State?.phase === 'error'
                        ? `Live GNS3 Unavailable: ${gns3State.error}`
                        : `Pre-warming Live GNS3 Lab (${gns3State?.phase ?? 'queued'} ${gns3State?.readyNodes ?? 0}/${gns3State?.totalNodes ?? topology.devices.length})`}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {gns3Ready && onOpenInGns3 && (
                    <button
                      type="button"
                      onClick={onOpenInGns3}
                      className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 font-semibold text-white hover:bg-blue-700"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Open GNS3 Web UI
                    </button>
                  )}
                  {gns3Ready && onGradeLiveGns3 && (
                    <button
                      type="button"
                      disabled={gradingGns3}
                      onClick={() => void handleGradeGns3()}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {gradingGns3 ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      Grade Live GNS3
                    </button>
                  )}
                  {onSwitchToSimulator && (
                    <button
                      type="button"
                      onClick={onSwitchToSimulator}
                      className="rounded-md border border-blue-300 bg-white px-2.5 py-1 font-semibold text-blue-800 hover:bg-blue-50 dark:border-blue-800 dark:bg-zinc-900 dark:text-blue-300"
                    >
                      Run in Instant Simulator instead
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="h-[520px] min-h-0 sm:h-[560px] lg:h-[68dvh]">
            <IosTerminalConsole
              session={session}
              activeDeviceId={activeDeviceId}
              onSelectDevice={setActiveDeviceId}
              onSessionMutated={onSessionMutated}
              readOnly={Boolean(inlineGrade)}
            />
          </div>
        </div>
      </div>

      {/* Study-Mode Inline Debrief */}
      {inlineGrade && (
        <TroubleshootingLabDebriefCard
          grade={inlineGrade}
          gns3Installed={gns3Installed}
          onOpenInGns3={onOpenInGns3 ? () => onOpenInGns3() : undefined}
          onRetry={onRetryLab}
        />
      )}
    </div>
  );
}
