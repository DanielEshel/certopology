'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FolderClosed,
  FolderOpen,
  Layers,
  Play,
  Plug,
  PowerOff,
  RefreshCw,
  Server,
  ShieldCheck,
  Square,
  Trash2,
} from 'lucide-react';
import { useGns3Bridge } from '@/lib/gns3/useGns3Bridge';
import type { Gns3ProjectSummary } from '@/lib/gns3/protocol';
import {
  deleteLabSession,
  deleteLabSessionsByProjectIds,
  patchLabSessionByProjectId,
  useAllLabGns3Sessions,
  type LabGns3Session,
} from '@/lib/gns3/labSessionStore';
import { PILOT_LAB_MANIFESTS } from '@/lib/gns3/pilotLabs';
import { adaptManifestForStep, getManifestStepsMeta } from '@/lib/gns3/labAdapter';
import { LabGns3Workspace } from '@/lib/gns3/LabGns3Workspace';
import { Gns3OnboardingCard } from './Gns3OnboardingCard';
import { cn } from '@/lib/utils';

type ManagerTab = 'active' | 'projects' | 'pilot';
type ProjectFilter = 'all' | 'opened' | 'closed' | 'orphaned';

function buildResumeHref(session: LabGns3Session): string {
  const base = session.labRoute || '/certs/ccnp-enarsi/lab-builder';
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}step=${session.currentStepIndex ?? 0}`;
}

function formatRelativeTime(iso?: string): string {
  if (!iso) return 'Just now';
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return iso;
  const diffSec = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  return `${diffDay}d ago`;
}

export function Gns3ManagerPage() {
  const {
    isInstalled,
    extensionVersion,
    isOutdated,
    status,
    progress,
    rediscover,
    checkConnection,
    listProjects,
    setProjectNodesState,
    teardownLab,
    bulkTeardownLabs,
    openProjectTab,
  } = useGns3Bridge();

  const trackedSessions = useAllLabGns3Sessions();

  const [activeTab, setActiveTab] = useState<ManagerTab>('active');
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('all');
  const [projects, setProjects] = useState<Gns3ProjectSummary[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [busyProjectId, setBusyProjectId] = useState<string | null>(null);
  const [stoppingAll, setStoppingAll] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  // Pilot lab tab state
  const [selectedPilotId, setSelectedPilotId] = useState<string>(PILOT_LAB_MANIFESTS[0].labId);
  const [pilotStepIndex, setPilotStepIndex] = useState<number>(0);

  const trackedProjectIds = useMemo(
    () => new Set(trackedSessions.map((s) => s.projectId)),
    [trackedSessions],
  );

  const projectById = useMemo(
    () => new Map(projects.map((p) => [p.projectId, p])),
    [projects],
  );

  const refreshAll = useCallback(async () => {
    if (!isInstalled) return;
    setLoadingProjects(true);
    setErrorMsg(null);
    try {
      const conn = await checkConnection();
      if (conn.connected) {
        const res = await listProjects(true);
        // Safety guard: strictly Certopology-prefixed or tracked projects only
        const safe = res.projects.filter(
          (p) => p.isCertopology || trackedProjectIds.has(p.projectId),
        );
        setProjects(safe);
      } else {
        setProjects([]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load GNS3 projects.');
    } finally {
      setLoadingProjects(false);
    }
  }, [isInstalled, checkConnection, listProjects, trackedProjectIds]);

  useEffect(() => {
    if (isInstalled) {
      void refreshAll();
    }
  }, [isInstalled, refreshAll]);

  useEffect(() => {
    if (!noticeMsg) return;
    const t = window.setTimeout(() => setNoticeMsg(null), 5000);
    return () => window.clearTimeout(t);
  }, [noticeMsg]);

  const totalRunningNodes = useMemo(
    () => projects.reduce((sum, p) => sum + (p.runningNodeCount ?? 0), 0),
    [projects],
  );

  const orphanedProjects = useMemo(
    () => projects.filter((p) => !trackedProjectIds.has(p.projectId)),
    [projects, trackedProjectIds],
  );

  const openedProjectsWithRunning = useMemo(
    () => projects.filter((p) => p.status === 'opened' && (p.runningNodeCount ?? 0) > 0),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    switch (projectFilter) {
      case 'opened':
        return projects.filter((p) => p.status === 'opened');
      case 'closed':
        return projects.filter((p) => p.status === 'closed');
      case 'orphaned':
        return orphanedProjects;
      default:
        return projects;
    }
  }, [projects, projectFilter, orphanedProjects]);

  const handleStopAllRunning = async () => {
    const targets = projects.filter((p) => p.status === 'opened');
    if (targets.length === 0) {
      setNoticeMsg('No opened Certopology projects with running nodes found.');
      return;
    }
    setStoppingAll(true);
    setErrorMsg(null);
    let stoppedCount = 0;
    try {
      for (const proj of targets) {
        try {
          await setProjectNodesState(proj.projectId, 'stop');
          patchLabSessionByProjectId(proj.projectId, { started: false });
          stoppedCount += 1;
        } catch {
          // Continue stopping remaining projects
        }
      }
      setNoticeMsg(`Stopped nodes across ${stoppedCount} opened Certopology project(s).`);
      await refreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to stop running nodes.');
    } finally {
      setStoppingAll(false);
    }
  };

  const handleProjectAction = async (
    projectId: string,
    action: 'start' | 'stop' | 'close',
  ) => {
    setBusyProjectId(projectId);
    setErrorMsg(null);
    try {
      await setProjectNodesState(projectId, action);
      if (action === 'start') {
        patchLabSessionByProjectId(projectId, { started: true });
      } else {
        patchLabSessionByProjectId(projectId, { started: false });
      }
      setNoticeMsg(
        action === 'start'
          ? 'Project opened and nodes started.'
          : action === 'stop'
            ? 'All nodes stopped.'
            : 'Project closed cleanly.',
      );
      await refreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : `Failed to ${action} project.`);
    } finally {
      setBusyProjectId(null);
    }
  };

  const handleDeleteSingle = async (projectId: string, labId?: string) => {
    setBusyProjectId(projectId);
    setErrorMsg(null);
    try {
      await teardownLab(projectId);
      if (labId) {
        deleteLabSession(labId);
      } else {
        deleteLabSessionsByProjectIds([projectId]);
      }
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(projectId);
        return next;
      });
      setNoticeMsg('Deleted GNS3 project.');
      await refreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setBusyProjectId(null);
    }
  };

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedIds).filter((id) => {
      const proj = projectById.get(id);
      return proj && (proj.isCertopology || trackedProjectIds.has(id));
    });
    if (ids.length === 0) return;

    setConfirmBulkDelete(false);
    setBulkDeleting(true);
    setErrorMsg(null);
    try {
      const res = await bulkTeardownLabs(ids);
      deleteLabSessionsByProjectIds(res.deleted);
      setSelectedIds(new Set());
      if (res.failed.length > 0) {
        setErrorMsg(
          `Deleted ${res.deleted.length} project(s), but ${res.failed.length} failed: ${res.failed[0].error}`,
        );
      } else {
        setNoticeMsg(`Deleted ${res.deleted.length} Certopology project(s).`);
      }
      await refreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Bulk delete failed.');
    } finally {
      setBulkDeleting(false);
    }
  };

  const toggleSelect = (projectId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(projectId)) next.delete(projectId);
      else next.add(projectId);
      return next;
    });
  };

  const selectPreset = (preset: 'orphaned' | 'closed' | 'all' | 'none') => {
    if (preset === 'none') {
      setSelectedIds(new Set());
      return;
    }
    if (preset === 'orphaned') {
      setSelectedIds(new Set(orphanedProjects.map((p) => p.projectId)));
      return;
    }
    if (preset === 'closed') {
      setSelectedIds(new Set(projects.filter((p) => p.status === 'closed').map((p) => p.projectId)));
      return;
    }
    setSelectedIds(new Set(projects.map((p) => p.projectId)));
  };

  const selectedPilotBase = useMemo(
    () =>
      PILOT_LAB_MANIFESTS.find((m) => m.labId === selectedPilotId) ?? PILOT_LAB_MANIFESTS[0],
    [selectedPilotId],
  );
  const pilotStepsMeta = useMemo(
    () => getManifestStepsMeta(selectedPilotBase),
    [selectedPilotBase],
  );
  const activePilotManifest = useMemo(
    () => adaptManifestForStep(selectedPilotBase, pilotStepIndex),
    [selectedPilotBase, pilotStepIndex],
  );
  const getPilotManifestForStep = useCallback(
    (stepIdx: number) => adaptManifestForStep(selectedPilotBase, stepIdx),
    [selectedPilotBase],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Summary Strip */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <Plug className="h-4 w-4" />
              Local GNS3 Lab Manager
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold',
                status?.connected
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : isInstalled
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  status?.connected
                    ? 'bg-emerald-500'
                    : isInstalled
                      ? 'bg-amber-500'
                      : 'bg-zinc-400',
                )}
              />
              {status?.connected
                ? `Connected · GNS3 ${status.gns3Version ?? status.apiVersion ?? ''}`
                : isInstalled
                  ? `Disconnected · Bridge v${extensionVersion ?? '1.0.0'}`
                  : 'Extension Not Detected'}
            </span>
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 transition-colors hover:border-blue-300 hover:text-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-blue-800 dark:hover:text-blue-400"
            >
              <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              <span>Privacy Policy</span>
            </Link>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            GNS3 Labs &amp; Project Lifecycle
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-zinc-500 dark:text-zinc-400">
            Resume in-progress Certopology labs at your exact step, stop idle routers to free RAM, or bulk-clean orphaned Certopology projects. Personal non-Certopology GNS3 projects are never shown or modified.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshAll()}
            disabled={!isInstalled || loadingProjects}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', loadingProjects && 'animate-spin')} />
            <span>{loadingProjects ? 'Refreshing...' : 'Refresh Projects'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleStopAllRunning()}
            disabled={
              !isInstalled ||
              !status?.connected ||
              stoppingAll ||
              openedProjectsWithRunning.length === 0
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-amber-700 disabled:opacity-50"
          >
            <PowerOff className="h-3.5 w-3.5" />
            <span>
              {stoppingAll
                ? 'Stopping All...'
                : `Stop All Running Nodes${totalRunningNodes > 0 ? ` (${totalRunningNodes})` : ''}`}
            </span>
          </button>
        </div>
      </div>

      {/* Onboarding / Outdated / Troubleshooting Banner */}
      <Gns3OnboardingCard
        isInstalled={isInstalled}
        isOutdated={isOutdated}
        extensionVersion={extensionVersion}
        status={status}
        onRediscover={rediscover}
        onRetryConnection={() => void refreshAll()}
        checking={loadingProjects}
      />

      {/* Compact Metrics Cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Tracked In-Progress Labs
            </span>
            <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {trackedSessions.length}
          </div>
          <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            Saved in browser session store
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Running Nodes
            </span>
            <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {totalRunningNodes}
          </div>
          <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            Across {openedProjectsWithRunning.length} opened Certopology project(s)
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Untracked / Orphaned Projects
            </span>
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {orphanedProjects.length}
          </div>
          <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            On GNS3 server without local session
          </div>
        </div>
      </div>

      {/* Notices, Progress & Errors */}
      {bulkDeleting && progress && (
        <div className="space-y-1.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/30">
          <div className="flex items-center justify-between text-xs font-semibold text-blue-800 dark:text-blue-200">
            <span>{progress.message}</span>
            {progress.percent !== undefined && <span className="font-mono">{progress.percent}%</span>}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-blue-200/70 dark:bg-blue-950">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(8, progress.percent ?? 20))}%` }}
            />
          </div>
        </div>
      )}

      {noticeMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{noticeMsg}</span>
        </div>
      )}

      {(errorMsg || status?.error) && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg ?? status?.error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setActiveTab('active')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors',
            activeTab === 'active'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
              : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800',
          )}
        >
          <Cpu className="h-3.5 w-3.5" />
          <span>My Active Labs</span>
          <span className="rounded-full bg-white/20 px-1.5 py-0.5 font-mono text-[10px]">
            {trackedSessions.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('projects')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors',
            activeTab === 'projects'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
              : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800',
          )}
        >
          <Server className="h-3.5 w-3.5" />
          <span>All Certopology Projects &amp; Cleanup</span>
          <span className="rounded-full bg-white/20 px-1.5 py-0.5 font-mono text-[10px]">
            {projects.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pilot')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors',
            activeTab === 'pilot'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
              : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800',
          )}
        >
          <Play className="h-3.5 w-3.5" />
          <span>Multi-Step Pilot Labs</span>
        </button>
      </div>

      {/* TAB 1: My Active Labs */}
      {activeTab === 'active' && (
        <div className="space-y-3">
          {trackedSessions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
              <Plug className="mx-auto h-8 w-8 text-zinc-300 dark:text-zinc-700" />
              <h2 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                No active GNS3 labs tracked yet
              </h2>
              <p className="mx-auto mt-1 max-w-md text-xs text-zinc-500 dark:text-zinc-400">
                Deploy any lab from the ENARSI or CCNA Lab Builder (or try a Multi-Step Pilot Lab) to track your step progression, instant rollback baselines, and running routers here.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Link
                  href="/certs/ccnp-enarsi/lab-builder"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <span>Open ENARSI Lab Builder</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveTab('pilot')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <span>Try Pilot Lab</span>
                </button>
              </div>
            </div>
          ) : (
            trackedSessions.map((sess) => {
              const liveProj = projectById.get(sess.projectId);
              const isBusy = busyProjectId === sess.projectId;
              const serverChecked = Boolean(status?.connected);
              const missingOnServer = serverChecked && !liveProj;
              const isOpened = liveProj?.status === 'opened';
              const runningCount = liveProj?.runningNodeCount ?? 0;
              const nodeTotal = liveProj?.nodeCount ?? Object.keys(sess.nodes).length;

              return (
                <div
                  key={sess.labId}
                  className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {sess.certification && (
                          <span className="rounded bg-blue-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                            {sess.certification}
                          </span>
                        )}
                        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                          {sess.labTitle || sess.projectName}
                        </h3>
                        {missingOnServer ? (
                          <span className="rounded-full bg-red-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                            Deleted in GNS3
                          </span>
                        ) : liveProj ? (
                          <span
                            className={cn(
                              'rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold',
                              isOpened
                                ? runningCount > 0
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                                : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
                            )}
                          >
                            {isOpened
                              ? `Opened · ${runningCount}/${nodeTotal} running`
                              : 'Closed'}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-mono text-[11px]">{sess.projectName}</span>
                        <span>&bull;</span>
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                          Step {sess.currentStepIndex ?? 0}
                        </span>
                        {sess.completedSteps.length > 0 && (
                          <>
                            <span>&bull;</span>
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                              <Check className="h-3 w-3" />
                              {sess.completedSteps.length} step(s) verified
                            </span>
                          </>
                        )}
                        {sess.baseline && sess.baseline.method !== 'none' && (
                          <>
                            <span>&bull;</span>
                            <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400">
                              <ShieldCheck className="h-3 w-3" />
                              Baseline: {sess.baseline.method}
                            </span>
                          </>
                        )}
                        <span>&bull;</span>
                        <span>Active {formatRelativeTime(sess.lastActiveAt)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!missingOnServer && (
                        <Link
                          href={buildResumeHref(sess)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          <span>Resume in Lab</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}

                      {!missingOnServer && (liveProj?.webUiUrl || sess.webUiUrl) && (
                        <button
                          type="button"
                          onClick={() => void openProjectTab((liveProj?.webUiUrl || sess.webUiUrl)!)}
                          disabled={!isInstalled}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Web UI</span>
                        </button>
                      )}

                      {!missingOnServer && status?.connected && (
                        <>
                          {isOpened && runningCount > 0 ? (
                            <button
                              type="button"
                              onClick={() => void handleProjectAction(sess.projectId, 'stop')}
                              disabled={isBusy}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                            >
                              <Square className="h-3 w-3" />
                              <span>Stop Nodes</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleProjectAction(sess.projectId, 'start')}
                              disabled={isBusy}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                            >
                              <Play className="h-3 w-3" />
                              <span>Start Nodes</span>
                            </button>
                          )}
                          {isOpened && (
                            <button
                              type="button"
                              onClick={() => void handleProjectAction(sess.projectId, 'close')}
                              disabled={isBusy}
                              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                            >
                              <FolderClosed className="h-3.5 w-3.5" />
                              <span>Close</span>
                            </button>
                          )}
                        </>
                      )}

                      {missingOnServer ? (
                        <button
                          type="button"
                          onClick={() => deleteLabSession(sess.labId)}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove Entry</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleDeleteSingle(sess.projectId, sess.labId)}
                          disabled={isBusy || !status?.connected}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:bg-zinc-900 dark:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: All Certopology Projects & Bulk Cleanup */}
      {activeTab === 'projects' && (
        <div className="space-y-4">
          {/* Filters & Bulk Presets Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', `All (${projects.length})`],
                  ['opened', `Opened (${projects.filter((p) => p.status === 'opened').length})`],
                  ['closed', `Closed (${projects.filter((p) => p.status === 'closed').length})`],
                  ['orphaned', `Orphaned (${orphanedProjects.length})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setProjectFilter(key)}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors',
                    projectFilter === key
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                Quick Select:
              </span>
              <button
                type="button"
                onClick={() => selectPreset('orphaned')}
                className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              >
                Orphaned ({orphanedProjects.length})
              </button>
              <button
                type="button"
                onClick={() => selectPreset('closed')}
                className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              >
                Closed
              </button>
              {selectedIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => selectPreset('none')}
                  className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-semibold text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
                >
                  Clear
                </button>
              )}

              {selectedIds.size > 0 && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setConfirmBulkDelete((prev) => !prev)}
                    disabled={bulkDeleting}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>
                      {bulkDeleting ? 'Deleting...' : `Delete Selected (${selectedIds.size})`}
                    </span>
                  </button>
                  {confirmBulkDelete && (
                    <div className="absolute right-0 top-full z-30 mt-2 w-72 rounded-xl border border-red-200 bg-white p-3 text-xs shadow-xl dark:border-red-900/60 dark:bg-zinc-900">
                      <div className="font-bold text-red-700 dark:text-red-400">
                        Permanently delete {selectedIds.size} project(s)?
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-600 dark:text-zinc-400">
                        Only Certopology projects are affected. Running nodes will be stopped and project folders removed from GNS3.
                      </p>
                      <div className="mt-2.5 flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmBulkDelete(false)}
                          className="rounded-md border border-zinc-300 px-2.5 py-1 text-[11px] font-semibold text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleBulkDelete()}
                          className="rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
                        >
                          Confirm Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {!status?.connected ? (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-10 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400">
              {isInstalled
                ? 'Connect to your local GNS3 server and click "Refresh Projects" to inspect Certopology projects.'
                : 'Install and enable the Certopology GNS3 Firefox extension to manage local GNS3 projects.'}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-10 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400">
              No Certopology projects match the current filter.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                  <tr>
                    <th className="w-10 px-3.5 py-2.5">
                      <input
                        type="checkbox"
                        aria-label="Select all visible Certopology projects"
                        checked={
                          filteredProjects.length > 0 &&
                          filteredProjects.every((p) => selectedIds.has(p.projectId))
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds(new Set(filteredProjects.map((p) => p.projectId)));
                          } else {
                            setSelectedIds(new Set());
                          }
                        }}
                        className="h-3.5 w-3.5 rounded border-zinc-300 text-blue-600"
                      />
                    </th>
                    <th className="px-3.5 py-2.5">Project</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5">Tracking</th>
                    <th className="px-3.5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredProjects.map((proj) => {
                    const isTracked = trackedProjectIds.has(proj.projectId);
                    const isSelected = selectedIds.has(proj.projectId);
                    const isBusy = busyProjectId === proj.projectId;
                    const isOpened = proj.status === 'opened';

                    return (
                      <tr key={proj.projectId} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40">
                        <td className="px-3.5 py-3">
                          <input
                            type="checkbox"
                            aria-label={`Select ${proj.name}`}
                            checked={isSelected}
                            onChange={() => toggleSelect(proj.projectId)}
                            className="h-3.5 w-3.5 rounded border-zinc-300 text-blue-600"
                          />
                        </td>
                        <td className="px-3.5 py-3">
                          <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {proj.name}
                          </div>
                          {proj.filename && (
                            <div className="mt-0.5 max-w-md truncate font-mono text-[10px] text-zinc-500">
                              {proj.filename}
                            </div>
                          )}
                        </td>
                        <td className="px-3.5 py-3">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold',
                              isOpened
                                ? (proj.runningNodeCount ?? 0) > 0
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                                : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
                            )}
                          >
                            {isOpened ? (
                              <FolderOpen className="h-3 w-3" />
                            ) : (
                              <FolderClosed className="h-3 w-3" />
                            )}
                            {isOpened
                              ? `Opened${proj.nodeCount !== undefined ? ` · ${proj.runningNodeCount ?? 0}/${proj.nodeCount} running` : ''}`
                              : 'Closed'}
                          </span>
                        </td>
                        <td className="px-3.5 py-3">
                          {isTracked ? (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                              Tracked Session
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                              Orphaned
                            </span>
                          )}
                        </td>
                        <td className="px-3.5 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => void openProjectTab(proj.webUiUrl)}
                              className="rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                            >
                              Web UI
                            </button>
                            {isOpened && (proj.runningNodeCount ?? 0) > 0 ? (
                              <button
                                type="button"
                                onClick={() => void handleProjectAction(proj.projectId, 'stop')}
                                disabled={isBusy}
                                className="rounded border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                              >
                                Stop
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void handleProjectAction(proj.projectId, 'start')}
                                disabled={isBusy}
                                className="rounded border border-emerald-300 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                              >
                                Start
                              </button>
                            )}
                            {isOpened && (
                              <button
                                type="button"
                                onClick={() => void handleProjectAction(proj.projectId, 'close')}
                                disabled={isBusy}
                                className="rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                              >
                                Close
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleDeleteSingle(proj.projectId)}
                              disabled={isBusy}
                              className="rounded border border-red-300 bg-white px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:bg-zinc-900 dark:text-red-300"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Multi-Step Pilot Labs */}
      {activeTab === 'pilot' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Pilot Lab Fixtures (Multi-Step Ready)
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Test 1-click deployment, automatic canvas step sync, fast-forward config push, and zero-reboot configure replace rollback.
              </p>
            </div>
            <select
              aria-label="Select pilot lab"
              value={selectedPilotId}
              onChange={(e) => {
                setSelectedPilotId(e.target.value);
                setPilotStepIndex(0);
              }}
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              {PILOT_LAB_MANIFESTS.map((lab) => (
                <option key={lab.labId} value={lab.labId}>
                  [{lab.certification}] {lab.title}
                </option>
              ))}
            </select>
          </div>

          <LabGns3Workspace
            manifest={activePilotManifest}
            stepsMeta={pilotStepsMeta}
            activeStepIndex={pilotStepIndex}
            onSelectStep={setPilotStepIndex}
            getManifestForStep={getPilotManifestForStep}
            labRoute="/gns3"
          />
        </div>
      )}
    </div>
  );
}
