'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
  Terminal,
  XCircle,
} from 'lucide-react';
import type { TroubleshootingLabGradeResult } from '@/lib/iosSimulator';
import { cn } from '@/lib/utils';

export interface TroubleshootingLabDebriefCardProps {
  grade: TroubleshootingLabGradeResult;
  onOpenInGns3?: (labId: string) => void;
  gns3Installed?: boolean;
  onRetry?: () => void;
}

export function TroubleshootingLabDebriefCard({
  grade,
  onOpenInGns3,
  gns3Installed = false,
  onRetry,
}: TroubleshootingLabDebriefCardProps) {
  const [showDiff, setShowDiff] = useState(true);
  const diffEntries = Object.entries(grade.configDiffByDevice);

  return (
    <div
      className={cn(
        'rounded-xl border bg-white p-5 shadow-sm dark:bg-zinc-900/80',
        grade.passed
          ? 'border-emerald-300 dark:border-emerald-800'
          : 'border-rose-300 dark:border-rose-800'
      )}
    >
      {/* Header Summary */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {grade.passed ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Lab Passed ({grade.scorePercent}%)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:text-rose-300">
                <XCircle className="h-3.5 w-3.5" />
                {grade.resolvedFaultCount}/{grade.totalFaultCount} Faults Fixed ({grade.scorePercent}%)
              </span>
            )}
            <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              Troubleshooting Simlet
            </span>
          </div>
          <h4 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {grade.title}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              Retry Lab
            </button>
          )}
          {onOpenInGns3 && gns3Installed ? (
            <button
              type="button"
              onClick={() => onOpenInGns3(grade.labId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-500/20 dark:text-blue-300"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open in GNS3
            </button>
          ) : (
            <Link
              href="/gns3"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              GNS3 Bridge
            </Link>
          )}
        </div>
      </div>

      {/* Constraints */}
      {grade.constraintResults.length > 0 && (
        <div className="mt-4 space-y-1.5">
          {grade.constraintResults.map((c) => (
            <div
              key={c.constraintId}
              className={cn(
                'flex items-start gap-2 rounded-lg border px-3 py-2 text-xs',
                c.violated
                  ? 'border-rose-300 bg-rose-50/70 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                  : 'border-emerald-200 bg-emerald-50/50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300'
              )}
            >
              {c.violated ? (
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                <strong>{c.violated ? 'Constraint Violated: ' : 'Constraint Met: '}</strong>
                {c.description}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Per-Fault Root Cause Breakdown */}
      <div className="mt-4 space-y-3">
        {grade.faultResults.map((fault, idx) => (
          <div
            key={fault.faultId}
            className={cn(
              'rounded-lg border p-3.5 text-xs',
              fault.resolved
                ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                : 'border-rose-200 bg-rose-50/40 dark:border-rose-900/50 dark:bg-rose-950/20'
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
                {fault.resolved ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                )}
                <span>
                  Fault {idx + 1}: {fault.title}
                </span>
              </div>
              <span className="font-mono text-[10px] text-zinc-500">
                Devices: {fault.deviceIds.join(', ')}
              </span>
            </div>

            <p className="mt-2 leading-relaxed text-zinc-700 dark:text-zinc-300">
              <strong>Root Cause:</strong> {fault.rootCause}
            </p>
            <p className="mt-1 leading-relaxed text-zinc-600 dark:text-zinc-400">
              {fault.debriefExplanation}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px] text-blue-700 dark:text-blue-400">
              <Terminal className="h-3.5 w-3.5" />
              <span>
                Verify on {fault.verificationDeviceId}: {fault.verificationCommand}
              </span>
            </div>

            {/* Reference Fix Commands */}
            <div className="mt-2.5 rounded-md border border-zinc-800 bg-zinc-950 p-2.5 font-mono text-[11px] text-emerald-300">
              <div className="mb-1 text-[10px] uppercase tracking-wider text-zinc-500">
                Reference Remediation Commands
              </div>
              {Object.entries(fault.fixCommands).map(([devId, cmds]) => (
                <div key={devId} className="mb-1.5 last:mb-0">
                  <div className="text-cyan-400">! {devId}</div>
                  {cmds.map((c, i) => (
                    <div key={`${devId}-${i}`} className="pl-2">
                      {c}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Config Diff Accordion */}
      {diffEntries.length > 0 && (
        <div className="mt-4 border-t border-zinc-200 pt-3 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setShowDiff((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
          >
            {showDiff ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
            Your Configuration Changes ({diffEntries.length}{' '}
            {diffEntries.length === 1 ? 'device' : 'devices'})
          </button>

          {showDiff && (
            <div className="mt-2 space-y-2">
              {diffEntries.map(([devId, lines]) => (
                <div
                  key={devId}
                  className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-[11px]"
                >
                  <div className="mb-1 font-semibold text-cyan-400">{devId}</div>
                  {lines.map((line, idx) => (
                    <div
                      key={`${devId}-d-${idx}`}
                      className={cn(
                        'whitespace-pre',
                        line.kind === 'added' && 'bg-emerald-950/60 text-emerald-300',
                        line.kind === 'removed' && 'bg-rose-950/60 text-rose-300',
                        line.kind === 'context' && 'text-zinc-500'
                      )}
                    >
                      {line.kind === 'added' ? '+ ' : line.kind === 'removed' ? '- ' : '  '}
                      {line.text}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
