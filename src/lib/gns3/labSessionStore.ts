'use client';

import { useCallback, useEffect, useState } from 'react';
import type {
  BaselineMethod,
  DeployLabResult,
  DeployedNodeInfo,
  Gns3OpenTarget,
  GradeLabResult,
  NodeBootProbeInfo,
  PushConfigResult,
} from './protocol';
import type { ObjectiveEvaluation } from './configAndGrading';

export interface LabBaselineInfo {
  method: BaselineMethod;
  snapshotId?: string;
  savedAt: string;
  filesByNode?: Record<string, string>;
}

export interface StepEvaluationSummary {
  passedCount: number;
  totalCount: number;
  checkedAt: string;
  results: ObjectiveEvaluation[];
}

export interface LabGns3Session {
  labId: string;
  labTitle?: string;
  certification?: string;
  labRoute?: string;
  projectId: string;
  projectName: string;
  projectPath?: string;
  projectFilename?: string;
  webUiUrl?: string;
  openTargetUsed?: Gns3OpenTarget;
  started: boolean;
  nodes: Record<string, DeployedNodeInfo>;
  interfaceMap: Record<string, string>;
  osInterfaceMap?: Record<string, string>;
  nodeProbes?: Record<string, NodeBootProbeInfo>;
  dialectNotesByNode?: Record<string, string[]>;
  deployedAt: string;
  lastActiveAt: string;
  currentStepIndex: number;
  completedSteps: number[];
  drawingIds: string[];
  baseline?: LabBaselineInfo;
  evaluationsByStep?: Record<number, StepEvaluationSummary>;
  configPushReport?: PushConfigResult;
  lastGradeResult?: GradeLabResult;
  lastEvaluation?: ObjectiveEvaluation[];
}

const SESSIONS_STORAGE_KEY = 'certopology_gns3_lab_sessions_v1';
const SESSIONS_EVENT_NAME = 'certopology_gns3_sessions_changed';

function normalizeSession(raw: LabGns3Session): LabGns3Session {
  return {
    ...raw,
    currentStepIndex: typeof raw.currentStepIndex === 'number' ? raw.currentStepIndex : 0,
    completedSteps: Array.isArray(raw.completedSteps) ? raw.completedSteps : [],
    drawingIds: Array.isArray(raw.drawingIds) ? raw.drawingIds : [],
    lastActiveAt: raw.lastActiveAt || raw.deployedAt || new Date().toISOString(),
  };
}

function readAllSessions(): Record<string, LabGns3Session> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, LabGns3Session>;
    const normalized: Record<string, LabGns3Session> = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (val && typeof val === 'object') {
        normalized[key] = normalizeSession(val);
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

function emitSessionsChanged(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(SESSIONS_EVENT_NAME));
}

function writeAllSessions(all: Record<string, LabGns3Session>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(all));
    emitSessionsChanged();
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function listAllLabSessions(): LabGns3Session[] {
  return Object.values(readAllSessions()).sort((a, b) =>
    (b.lastActiveAt || b.deployedAt).localeCompare(a.lastActiveAt || a.deployedAt),
  );
}

export function deleteLabSession(labId: string): void {
  const all = readAllSessions();
  if (!(labId in all)) return;
  delete all[labId];
  writeAllSessions(all);
}

export function deleteLabSessionsByProjectIds(projectIds: string[]): void {
  if (projectIds.length === 0) return;
  const idSet = new Set(projectIds);
  const all = readAllSessions();
  let changed = false;
  for (const [labId, sess] of Object.entries(all)) {
    if (idSet.has(sess.projectId)) {
      delete all[labId];
      changed = true;
    }
  }
  if (changed) {
    writeAllSessions(all);
  }
}

export function patchLabSessionByProjectId(
  projectId: string,
  patch: Partial<LabGns3Session>,
): void {
  const all = readAllSessions();
  let changed = false;
  for (const [labId, sess] of Object.entries(all)) {
    if (sess.projectId === projectId) {
      all[labId] = normalizeSession({
        ...sess,
        ...patch,
        lastActiveAt: new Date().toISOString(),
      });
      changed = true;
    }
  }
  if (changed) {
    writeAllSessions(all);
  }
}

export function subscribeLabSessions(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onCustom = () => listener();
  const onStorage = (e: StorageEvent) => {
    if (e.key === SESSIONS_STORAGE_KEY) listener();
  };
  window.addEventListener(SESSIONS_EVENT_NAME, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(SESSIONS_EVENT_NAME, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}

export function createSessionFromDeploy(
  labId: string,
  result: DeployLabResult,
  meta?: {
    labTitle?: string;
    certification?: string;
    labRoute?: string;
    currentStepIndex?: number;
  },
): LabGns3Session {
  const now = new Date().toISOString();
  return {
    labId,
    labTitle: meta?.labTitle,
    certification: meta?.certification,
    labRoute: meta?.labRoute,
    projectId: result.projectId,
    projectName: result.projectName,
    projectPath: result.projectPath,
    projectFilename: result.projectFilename,
    webUiUrl: result.webUiUrl,
    openTargetUsed: result.openTargetUsed,
    started: result.started,
    nodes: result.nodes,
    interfaceMap: result.interfaceMap,
    deployedAt: now,
    lastActiveAt: now,
    currentStepIndex: meta?.currentStepIndex ?? 0,
    completedSteps: [],
    drawingIds: result.drawingIds ?? [],
  };
}

export function useAllLabGns3Sessions(): LabGns3Session[] {
  const [sessions, setSessions] = useState<LabGns3Session[]>([]);

  useEffect(() => {
    setSessions(listAllLabSessions());
    return subscribeLabSessions(() => {
      setSessions(listAllLabSessions());
    });
  }, []);

  return sessions;
}

export function useLabGns3Session(
  labId: string,
  options?: {
    isInstalled?: boolean;
    checkProject?: (projectId: string) => Promise<{ exists: boolean; status?: string }>;
  },
) {
  const [session, setSessionState] = useState<LabGns3Session | null>(() => {
    return readAllSessions()[labId] ?? null;
  });

  // Reload session whenever labId changes or external session mutations occur
  useEffect(() => {
    const sync = () => setSessionState(readAllSessions()[labId] ?? null);
    sync();
    return subscribeLabSessions(sync);
  }, [labId]);

  const saveSession = useCallback(
    (next: LabGns3Session | null) => {
      const all = readAllSessions();
      if (next) {
        all[labId] = normalizeSession({ ...next, lastActiveAt: new Date().toISOString() });
      } else {
        delete all[labId];
      }
      writeAllSessions(all);
      setSessionState(next ? all[labId] : null);
    },
    [labId],
  );

  const patchSession = useCallback(
    (patch: Partial<LabGns3Session>) => {
      const all = readAllSessions();
      const current = all[labId];
      if (!current) return;
      const next = normalizeSession({
        ...current,
        ...patch,
        lastActiveAt: new Date().toISOString(),
      });
      all[labId] = next;
      writeAllSessions(all);
      setSessionState(next);
    },
    [labId],
  );

  // Verify saved project still exists in GNS3 when extension is connected
  useEffect(() => {
    if (!session || !options?.isInstalled || !options.checkProject) return;
    let cancelled = false;
    void options
      .checkProject(session.projectId)
      .then((res) => {
        if (!cancelled && !res.exists) {
          saveSession(null);
        }
      })
      .catch(() => {
        // Ignore transient network / GNS3 offline errors
      });
    return () => {
      cancelled = true;
    };
  }, [session?.projectId, options?.isInstalled, options?.checkProject, saveSession]);

  return {
    session,
    saveSession,
    patchSession,
  };
}
