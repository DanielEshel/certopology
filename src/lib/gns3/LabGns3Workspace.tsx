'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FastForward,
  History,
  Play,
  Plug,
  RefreshCw,
  Rocket,
  RotateCcw,
  ShieldCheck,
  Terminal,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useGns3Bridge } from './useGns3Bridge';
import type {
  BootErrorCode,
  ConsoleDriverType,
  DeployLabPayload,
  DeployedNodeInfo,
  Gns3OpenTarget,
  Gns3TemplateSummary,
  GradeNodeSpec,
  NodeBootProbeInfo,
  ProbeNodeSpec,
  PushConfigNodeSpec,
} from './protocol';
import { CAPABILITY_META, ROLE_LABELS, type DeviceCapability } from './capabilities';
import { loadUserOverrides, type Gns3UserOverrides } from './overridesStorage';
import {
  classifyTemplate,
  sortTemplatesForNode,
  suggestBestTemplateForNode,
  type ClassifiedTemplate,
} from './templateClassifier';
import type { LabManifest, LabStepMeta } from './labManifest';
import { evaluateLabCompatibility } from './labCompatibility';
import { buildDrawingsForManifest } from './gns3Drawings';
import { evaluateObjectives, renderConfigTemplate } from './configAndGrading';
import { adaptConfigLinesForDialect, adaptVerificationCommand } from './dialectAdapter';
import { createSessionFromDeploy, useLabGns3Session } from './labSessionStore';
import { Gns3OnboardingCard } from '@/components/gns3/Gns3OnboardingCard';

const OPEN_TARGET_STORAGE_KEY = 'certopology_gns3_open_target';
const AUTO_SYNC_DRAWINGS_STORAGE_KEY = 'certopology_gns3_auto_sync_drawings';

function loadSavedAutoSyncDrawings(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = window.localStorage.getItem(AUTO_SYNC_DRAWINGS_STORAGE_KEY);
    if (val === 'false') return false;
  } catch {
    // Ignore storage errors
  }
  return true;
}

function loadSavedOpenTarget(): Gns3OpenTarget {
  if (typeof window === 'undefined') return 'web-ui';
  try {
    const val = window.localStorage.getItem(OPEN_TARGET_STORAGE_KEY);
    if (val === 'native-gui' || val === 'web-ui' || val === 'both') return val;
  } catch {
    // Ignore storage errors
  }
  return 'web-ui';
}

function formatBootErrorLabel(code?: BootErrorCode): string {
  switch (code) {
    case 'GRUB_STUCK':
      return 'Stuck at GRUB';
    case 'ROMMON_STUCK':
      return 'Stuck at ROMMON';
    case 'KERNEL_PANIC':
      return 'Kernel Panic';
    case 'IOU_LICENSE':
      return 'IOU License Error';
    case 'BOOT_TIMEOUT':
      return 'Boot Timed Out';
    case 'WS_ERROR':
      return 'Console WS Error';
    default:
      return 'Boot Error';
  }
}

function buildProbeNodeSpec(
  manifestNode: LabManifest['nodes'][number],
  deployed: DeployedNodeInfo,
): ProbeNodeSpec {
  const portOrdinals: Record<string, { index: number; linkType: 'ethernet' | 'serial' }> = {};
  deployed.ports.forEach((p, idx) => {
    portOrdinals[p.portKey] = {
      index: p.ordinalIndex ?? idx,
      linkType: p.linkType === 'serial' ? 'serial' : 'ethernet',
    };
  });
  return {
    logicalId: manifestNode.id,
    gns3NodeId: deployed.gns3NodeId,
    driver: manifestNode.driver ?? deployed.driverHint ?? 'cisco-ios',
    portOrdinals,
  };
}

export interface LabGns3WorkspaceProps {
  manifest: LabManifest;
  stepsMeta?: LabStepMeta[];
  activeStepIndex?: number;
  onSelectStep?: (stepIndex: number) => void;
  getManifestForStep?: (stepIndex: number) => LabManifest;
  labRoute?: string;
}

export function LabGns3Workspace({
  manifest,
  stepsMeta,
  activeStepIndex: propStepIndex,
  onSelectStep,
  getManifestForStep,
  labRoute,
}: LabGns3WorkspaceProps) {
  const {
    isInstalled,
    extensionVersion,
    isOutdated,
    status,
    progress,
    liveNodeStatuses,
    rediscover,
    checkConnection,
    listTemplates,
    deployLab,
    probeNodes,
    reloadNode,
    pushConfig,
    gradeLab,
    checkProject,
    teardownLab,
    openProjectTab,
    syncDrawings,
    saveBaseline,
    restoreBaseline,
  } = useGns3Bridge();

  const { session, saveSession, patchSession } = useLabGns3Session(manifest.labId, {
    isInstalled,
    checkProject,
  });

  const activeStepIndex = propStepIndex ?? manifest.stepIndex ?? 0;

  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'deploy' | 'config' | 'verify'>('deploy');

  const [rawTemplates, setRawTemplates] = useState<Gns3TemplateSummary[] | null>(null);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [overrides] = useState<Gns3UserOverrides>(() => loadUserOverrides());
  const [nodeTemplateMap, setNodeTemplateMap] = useState<Record<string, string>>({});

  const [includeDrawings, setIncludeDrawings] = useState(true);
  const [autoSyncDrawings, setAutoSyncDrawings] = useState<boolean>(() =>
    loadSavedAutoSyncDrawings(),
  );
  const [autoStart, setAutoStart] = useState(false);
  const [openTarget, setOpenTarget] = useState<Gns3OpenTarget>(() => loadSavedOpenTarget());

  const [busyAction, setBusyAction] = useState<
    'deploy' | 'probe' | 'push' | 'fast-forward' | 'rollback' | 'grade' | 'teardown' | null
  >(null);
  const [autoMonitoring, setAutoMonitoring] = useState(false);
  const autoMonitorInFlightRef = React.useRef(false);
  const lastSyncedStepRef = React.useRef<number | null>(null);
  const [reloadingNodeId, setReloadingNodeId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [confirmFastForward, setConfirmFastForward] = useState(false);
  const [skippedNodesBanner, setSkippedNodesBanner] = useState<string[] | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedRawObjId, setExpandedRawObjId] = useState<string | null>(null);

  const classifiedTemplates: ClassifiedTemplate[] = useMemo(() => {
    if (!rawTemplates) return [];
    return rawTemplates.map((t) => classifyTemplate(t, overrides));
  }, [rawTemplates, overrides]);

  // Merge persisted nodeProbes with real-time streaming liveNodeStatuses
  const mergedNodeProbes: Record<string, NodeBootProbeInfo> = useMemo(() => {
    const base = session?.nodeProbes ?? {};
    const merged: Record<string, NodeBootProbeInfo> = { ...base };
    if (session) {
      for (const node of manifest.nodes) {
        const live = liveNodeStatuses[node.id];
        const deployed = session.nodes[node.id];
        if (live && deployed && live.gns3NodeId === deployed.gns3NodeId) {
          merged[node.id] = live;
        }
      }
    }
    return merged;
  }, [session, manifest.nodes, liveNodeStatuses]);

  // Effective interface map: OS-verified names take precedence over cosmetic GNS3 labels
  const effectiveInterfaceMap: Record<string, string> = useMemo(() => {
    if (!session) return {};
    return {
      ...session.interfaceMap,
      ...(session.osInterfaceMap ?? {}),
    };
  }, [session]);

  useEffect(() => {
    if (classifiedTemplates.length === 0) return;
    setNodeTemplateMap((prev) => {
      const next: Record<string, string> = {};
      const validIds = new Set(classifiedTemplates.map((c) => c.template.templateId));
      for (const node of manifest.nodes) {
        if (prev[node.id] && validIds.has(prev[node.id])) {
          next[node.id] = prev[node.id];
        } else {
          const best = suggestBestTemplateForNode(
            node,
            classifiedTemplates,
            overrides.roleDefaults,
          );
          if (best) next[node.id] = best.template.templateId;
        }
      }
      return next;
    });
  }, [manifest, classifiedTemplates, overrides.roleDefaults]);

  const compatibility = useMemo(() => {
    if (classifiedTemplates.length === 0) return null;
    return evaluateLabCompatibility(manifest, nodeTemplateMap, classifiedTemplates);
  }, [manifest, nodeTemplateMap, classifiedTemplates]);

  const syncBridge = useCallback(async () => {
    if (!isInstalled) return;
    setLoadingTemplates(true);
    setActionError(null);
    try {
      await checkConnection();
      const list = await listTemplates();
      setRawTemplates(list);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to sync GNS3 templates.');
    } finally {
      setLoadingTemplates(false);
    }
  }, [isInstalled, checkConnection, listTemplates]);

  useEffect(() => {
    if (expanded && isInstalled && !rawTemplates && !loadingTemplates) {
      void syncBridge();
    }
  }, [expanded, isInstalled, rawTemplates, loadingTemplates, syncBridge]);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleOpenTargetChange = (next: Gns3OpenTarget) => {
    setOpenTarget(next);
    try {
      window.localStorage.setItem(OPEN_TARGET_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const handleAutoSyncDrawingsChange = (checked: boolean) => {
    setAutoSyncDrawings(checked);
    try {
      window.localStorage.setItem(AUTO_SYNC_DRAWINGS_STORAGE_KEY, String(checked));
    } catch {
      // Ignore storage errors
    }
  };

  const showToast = useCallback((msg: string) => {
    setStatusToast(msg);
  }, []);

  useEffect(() => {
    if (!statusToast) return;
    const t = window.setTimeout(() => setStatusToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [statusToast]);

  const syncCanvasToManifest = useCallback(
    async (targetManifest: LabManifest, targetStepIdx: number, announce = true) => {
      if (!session || !isInstalled) return;
      try {
        const { drawings } = buildDrawingsForManifest(targetManifest);
        const res = await syncDrawings({
          projectId: session.projectId,
          previousDrawingIds: session.drawingIds,
          drawings,
        });
        lastSyncedStepRef.current = targetStepIdx;
        patchSession({
          drawingIds: res.drawingIds,
          currentStepIndex: targetStepIdx,
        });
        if (announce) {
          showToast(`GNS3 canvas synced to Step ${targetStepIdx}`);
        }
      } catch {
        // Non-fatal if GNS3 is temporarily offline during step browse
      }
    },
    [session, isInstalled, syncDrawings, patchSession, showToast],
  );

  // Initialize lastSyncedStepRef when session loads/changes
  useEffect(() => {
    if (!session) {
      lastSyncedStepRef.current = null;
      return;
    }
    if (lastSyncedStepRef.current === null) {
      lastSyncedStepRef.current = session.currentStepIndex ?? activeStepIndex;
    }
  }, [session, activeStepIndex]);

  // Auto-sync GNS3 canvas drawings whenever the user clicks a different step rung
  useEffect(() => {
    if (
      !session ||
      !isInstalled ||
      !autoSyncDrawings ||
      busyAction !== null ||
      lastSyncedStepRef.current === null ||
      lastSyncedStepRef.current === activeStepIndex
    ) {
      return;
    }
    lastSyncedStepRef.current = activeStepIndex;
    void syncCanvasToManifest(manifest, activeStepIndex, true);
  }, [
    session,
    isInstalled,
    autoSyncDrawings,
    busyAction,
    activeStepIndex,
    manifest,
    syncCanvasToManifest,
  ]);

  const handleDeploy = async () => {
    if (!rawTemplates) {
      setExpanded(true);
      await syncBridge();
      return;
    }

    setBusyAction('deploy');
    setActionError(null);
    setSkippedNodesBanner(null);

    try {
      const { transform, drawings } = buildDrawingsForManifest(manifest);
      const byId = new Map(rawTemplates.map((t) => [t.templateId, t]));

      const payload: DeployLabPayload = {
        labId: manifest.labId,
        labName: manifest.title,
        mode: 'study',
        autoStart,
        openTarget,
        showInterfaceLabels: true,
        nodes: manifest.nodes.map((node) => {
          const tmplId = nodeTemplateMap[node.id];
          const tmpl = byId.get(tmplId);
          const pos = transform.nodePositions[node.id] ?? { x: node.x, y: node.y };
          return {
            id: node.id,
            name: node.label,
            templateId: tmplId,
            computeId: tmpl?.computeId ?? 'local',
            x: pos.x,
            y: pos.y,
          };
        }),
        links: manifest.links.map((l) => ({
          id: l.id,
          linkType: l.linkType ?? 'ethernet',
          a: l.a,
          b: l.b,
        })),
        drawings: includeDrawings ? drawings : [],
      };

      const result = await deployLab(payload);
      lastSyncedStepRef.current = activeStepIndex;
      saveSession(
        createSessionFromDeploy(manifest.labId, result, {
          labTitle: manifest.title,
          certification: manifest.certification,
          labRoute,
          currentStepIndex: activeStepIndex,
        }),
      );
      setActiveTab('config');
      setExpanded(true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Deployment failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const runProbeForNodes = useCallback(
    async (
      targetNodeIds?: string[],
      shouldAutoStart = true,
      bootTimeoutMs = 120_000,
    ): Promise<{
      probes: Record<string, NodeBootProbeInfo>;
      osMap: Record<string, string>;
    } | null> => {
      if (!session) return null;

      const specs: ProbeNodeSpec[] = [];
      for (const node of manifest.nodes) {
        if (targetNodeIds && !targetNodeIds.includes(node.id)) continue;
        const deployed = session.nodes[node.id];
        if (!deployed) continue;
        specs.push(buildProbeNodeSpec(node, deployed));
      }
      if (specs.length === 0) return null;

      const res = await probeNodes({
        projectId: session.projectId,
        nodes: specs,
        autoStart: shouldAutoStart,
        bootTimeoutMs,
      });

      const nextProbes: Record<string, NodeBootProbeInfo> = {
        ...(session.nodeProbes ?? {}),
        ...res.nodes,
      };
      const nextOsMap: Record<string, string> = {
        ...(session.osInterfaceMap ?? {}),
        ...res.osInterfaceMap,
      };

      patchSession({
        nodeProbes: nextProbes,
        osInterfaceMap: nextOsMap,
        started: shouldAutoStart ? true : session.started,
      });

      return { probes: nextProbes, osMap: nextOsMap };
    },
    [session, manifest.nodes, probeNodes, patchSession],
  );

  // Automatic background readiness monitor:
  // Watches any non-ready, non-error deployed nodes without blocking UI actions.
  // - If nodes are already started, attaches over WebSocket and streams booting -> ready live.
  // - If nodes are stopped, re-checks every 6s so starting them in GNS3 automatically flips them to booting -> ready.
  useEffect(() => {
    if (!session || !isInstalled || busyAction !== null || reloadingNodeId !== null) {
      return;
    }

    const pendingIds = manifest.nodes
      .filter((n) => {
        if (!session.nodes[n.id]) return false;
        const st = mergedNodeProbes[n.id]?.state;
        return st !== 'ready' && st !== 'boot_error';
      })
      .map((n) => n.id);

    if (pendingIds.length === 0) {
      setAutoMonitoring(false);
      return;
    }

    let cancelled = false;
    const allKnownStopped = pendingIds.every((id) => mergedNodeProbes[id]?.state === 'stopped');
    const delayMs = allKnownStopped ? 6000 : 400;

    const timer = window.setTimeout(() => {
      if (cancelled || autoMonitorInFlightRef.current) return;
      autoMonitorInFlightRef.current = true;
      setAutoMonitoring(true);

      void runProbeForNodes(pendingIds, false, 180_000)
        .catch(() => {
          // Ignore transient polling errors during background monitoring
        })
        .finally(() => {
          autoMonitorInFlightRef.current = false;
          if (!cancelled) {
            setAutoMonitoring(false);
          }
        });
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    session,
    isInstalled,
    busyAction,
    reloadingNodeId,
    manifest.nodes,
    mergedNodeProbes,
    runProbeForNodes,
  ]);

  const handleCheckBootAndInterfaces = async () => {
    if (!session) return;
    setBusyAction('probe');
    setActionError(null);
    setSkippedNodesBanner(null);
    setExpanded(true);
    setActiveTab('config');

    try {
      await runProbeForNodes(undefined, true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Boot probe failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleReloadAndRecheck = async (logicalId: string) => {
    if (!session) return;
    const deployed = session.nodes[logicalId];
    if (!deployed) return;

    setReloadingNodeId(logicalId);
    setActionError(null);
    try {
      await reloadNode(session.projectId, deployed.gns3NodeId);
      await runProbeForNodes([logicalId], true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : `Failed to reload ${logicalId}.`);
    } finally {
      setReloadingNodeId(null);
    }
  };

  const handleRecheckSingle = async (logicalId: string) => {
    if (!session) return;
    setReloadingNodeId(logicalId);
    setActionError(null);
    try {
      await runProbeForNodes([logicalId], true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : `Failed to probe ${logicalId}.`);
    } finally {
      setReloadingNodeId(null);
    }
  };

  const pushTemplatesToReadyNodes = async (
    templatesByNode: Record<string, string | undefined>,
  ) => {
    if (!session) return null;

    // Step 1: Automatically probe any node not yet in 'ready' state with osInterfaces
    let currentProbes: Record<string, NodeBootProbeInfo> = { ...mergedNodeProbes };
    let currentOsMap: Record<string, string> = { ...(session.osInterfaceMap ?? {}) };

    const needProbeIds = manifest.nodes
      .filter((n) => {
        const deployed = session.nodes[n.id];
        if (!deployed) return false;
        const p = currentProbes[n.id];
        return !p || p.state !== 'ready' || !p.osInterfaces || p.osInterfaces.length === 0;
      })
      .map((n) => n.id);

    if (needProbeIds.length > 0) {
      const probeResult = await runProbeForNodes(needProbeIds, true);
      if (probeResult) {
        currentProbes = probeResult.probes;
        currentOsMap = probeResult.osMap;
      }
    }

    const resolvedMap: Record<string, string> = {
      ...session.interfaceMap,
      ...currentOsMap,
    };

    // Step 2: Skip nodes in boot_error; adapt configs for ready nodes
    const skippedMessages: string[] = [];
    const pushNodes: PushConfigNodeSpec[] = [];
    const dialectNotesByNode: Record<string, string[]> = {};

    for (const node of manifest.nodes) {
      const deployed = session.nodes[node.id];
      const tpl = templatesByNode[node.id];
      if (!deployed || !tpl) continue;

      const probe = currentProbes[node.id];
      if (probe && probe.state === 'boot_error') {
        skippedMessages.push(
          `Skipped ${node.label}: ${formatBootErrorLabel(probe.errorCode)} (${probe.errorDetail ?? 'fix/reload node and retry'})`,
        );
        continue;
      }

      const renderedLines = renderConfigTemplate(tpl, node.id, resolvedMap);
      if (renderedLines.length === 0) continue;

      const dialect = probe?.dialect ?? 'cisco-ios-15';
      const adapted = adaptConfigLinesForDialect(renderedLines, dialect);

      const notes = [...adapted.notes];
      for (const p of deployed.ports) {
        const osName = currentOsMap[`${node.id}:${p.portKey}`];
        if (osName && osName !== p.name) {
          notes.unshift(`Auto-mapped GNS3 "${p.name}" -> OS "${osName}"`);
        }
      }
      if (notes.length > 0) {
        dialectNotesByNode[node.id] = notes;
      }

      const driver: ConsoleDriverType =
        node.driver ?? deployed.driverHint ?? 'cisco-ios';
      pushNodes.push({
        logicalId: node.id,
        gns3NodeId: deployed.gns3NodeId,
        driver,
        lines: adapted.lines,
        saveConfig: false,
      });
    }

    if (skippedMessages.length > 0) {
      setSkippedNodesBanner(skippedMessages);
    }

    if (pushNodes.length === 0) {
      if (skippedMessages.length === 0) {
        setActionError('No ready nodes with config templates available to push.');
      }
      return null;
    }

    const report = await pushConfig({
      projectId: session.projectId,
      nodes: pushNodes,
      bootTimeoutMs: 120_000,
    });

    return { report, dialectNotesByNode, currentProbes, pushedNodes: pushNodes };
  };

  const handlePushBaseConfig = async () => {
    if (!session) return;
    setBusyAction('push');
    setActionError(null);
    setSkippedNodesBanner(null);
    setExpanded(true);
    setActiveTab('config');

    try {
      const baseTemplates: Record<string, string | undefined> = {};
      for (const node of manifest.nodes) {
        baseTemplates[node.id] = node.baseConfigTemplate;
      }

      const pushed = await pushTemplatesToReadyNodes(baseTemplates);
      if (!pushed) return;

      // Automatically save Step 0 baseline (configure replace + snapshot fallback)
      const baselineNodes = pushed.pushedNodes.map((n) => ({
        logicalId: n.logicalId,
        gns3NodeId: n.gns3NodeId,
        driver: n.driver,
        dialect: pushed.currentProbes[n.logicalId]?.dialect,
      }));

      let baselinePatch: Partial<typeof session> = {};
      try {
        const blRes = await saveBaseline({
          projectId: session.projectId,
          nodes: baselineNodes,
          snapshotName: 'certopology-step-0',
        });

        const filesByNode: Record<string, string> = {};
        for (const [nodeId, rep] of Object.entries(blRes.savedByNode)) {
          if (rep.ok && rep.filePath) {
            filesByNode[nodeId] = rep.filePath;
          }
        }

        baselinePatch = {
          baseline: {
            method: blRes.method,
            snapshotId: blRes.snapshotId,
            savedAt: blRes.savedAt,
            filesByNode: Object.keys(filesByNode).length > 0 ? filesByNode : undefined,
          },
        };

        if (blRes.method !== 'none') {
          showToast(
            `Base config pushed & Step 0 baseline saved (${blRes.method === 'configure-replace' ? 'instant configure replace' : blRes.method})`,
          );
        }
      } catch {
        // Non-fatal: base config succeeded even if baseline save was unsupported
      }

      patchSession({
        configPushReport: pushed.report,
        dialectNotesByNode: pushed.dialectNotesByNode,
        started: true,
        ...baselinePatch,
      });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Base config push failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleFastForwardToStep = async () => {
    if (!session || activeStepIndex <= 0) return;
    setConfirmFastForward(false);
    setBusyAction('fast-forward');
    setActionError(null);
    setSkippedNodesBanner(null);
    setExpanded(true);
    setActiveTab('config');

    try {
      const cumTemplates: Record<string, string | undefined> = {};
      for (const node of manifest.nodes) {
        cumTemplates[node.id] =
          manifest.cumulativeConfigsByNode?.[node.id] ?? node.baseConfigTemplate;
      }

      const pushed = await pushTemplatesToReadyNodes(cumTemplates);
      if (!pushed) return;

      patchSession({
        configPushReport: pushed.report,
        dialectNotesByNode: pushed.dialectNotesByNode,
        started: true,
        currentStepIndex: activeStepIndex,
      });

      await syncCanvasToManifest(manifest, activeStepIndex, false);
      showToast(`Fast-forwarded ${pushed.pushedNodes.length} router(s) to Step ${activeStepIndex} & synced canvas`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : `Fast-forward to Step ${activeStepIndex} failed.`);
    } finally {
      setBusyAction(null);
    }
  };

  const handleResetToBase = async () => {
    if (!session) return;
    setBusyAction('rollback');
    setActionError(null);
    setSkippedNodesBanner(null);
    setExpanded(true);
    setActiveTab('config');

    const startedAt = Date.now();
    try {
      const bl = session.baseline;
      if (bl && bl.method !== 'none') {
        const restoreNodes = manifest.nodes
          .filter((n) => Boolean(session.nodes[n.id]))
          .map((n) => ({
            logicalId: n.id,
            gns3NodeId: session.nodes[n.id].gns3NodeId,
            driver: n.driver ?? session.nodes[n.id].driverHint ?? 'cisco-ios',
            filePath: bl.filesByNode?.[n.id],
          }));

        const res = await restoreBaseline({
          projectId: session.projectId,
          method: bl.method,
          snapshotId: bl.snapshotId,
          nodes: restoreNodes,
        });

        if (!res.restored) {
          throw new Error(res.error || 'Baseline rollback failed.');
        }

        const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
        const restoredCount = Object.values(res.restoredByNode).filter((r) => r.ok).length;
        const totalCount = restoreNodes.length;
        const step0Manifest = getManifestForStep ? getManifestForStep(0) : manifest;
        onSelectStep?.(0);
        await syncCanvasToManifest(step0Manifest, 0, false);

        showToast(
          bl.method === 'snapshot'
            ? `Restored GNS3 snapshot to Step 0 in ${elapsedSec}s`
            : `Restored ${restoredCount}/${totalCount} routers via configure replace in ${elapsedSec}s — no reboot required`,
        );
      } else {
        // Fallback: re-push Step 0 base config
        const baseTemplates: Record<string, string | undefined> = {};
        for (const node of manifest.nodes) {
          baseTemplates[node.id] = node.baseConfigTemplate;
        }
        const pushed = await pushTemplatesToReadyNodes(baseTemplates);
        if (pushed) {
          patchSession({
            configPushReport: pushed.report,
            dialectNotesByNode: pushed.dialectNotesByNode,
            currentStepIndex: 0,
          });
          const step0Manifest = getManifestForStep ? getManifestForStep(0) : manifest;
          onSelectStep?.(0);
          await syncCanvasToManifest(step0Manifest, 0, false);
          showToast('Re-pushed Step 0 base config (no saved rollback baseline existed yet).');
        }
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Reset to Step 0 failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCheckObjectives = async () => {
    if (!session) return;
    const objectives = manifest.objectives ?? [];
    if (objectives.length === 0) {
      setActionError('No CLI verification objectives are defined for this lab yet.');
      return;
    }

    setBusyAction('grade');
    setActionError(null);
    setExpanded(true);
    setActiveTab('verify');

    try {
      const cmdsByNode = new Map<string, Set<string>>();
      const adaptedObjectives = objectives.map((obj) => {
        const dialect = mergedNodeProbes[obj.nodeId]?.dialect ?? 'cisco-ios-15';
        const adaptedCmd = adaptVerificationCommand(
          obj.command,
          dialect,
          obj.nodeId,
          effectiveInterfaceMap,
        );
        const set = cmdsByNode.get(obj.nodeId) ?? new Set<string>();
        set.add(adaptedCmd);
        cmdsByNode.set(obj.nodeId, set);
        return { ...obj, command: adaptedCmd };
      });

      const gradeNodes: GradeNodeSpec[] = [];
      for (const [nodeId, cmdSet] of cmdsByNode.entries()) {
        const deployed = session.nodes[nodeId];
        const manifestNode = manifest.nodes.find((n) => n.id === nodeId);
        if (!deployed) continue;
        gradeNodes.push({
          logicalId: nodeId,
          gns3NodeId: deployed.gns3NodeId,
          driver: manifestNode?.driver ?? deployed.driverHint ?? 'cisco-ios',
          commands: Array.from(cmdSet),
        });
      }

      const gradeResult = await gradeLab({
        projectId: session.projectId,
        labId: manifest.labId,
        nodes: gradeNodes,
      });

      const evaluation = evaluateObjectives(adaptedObjectives, gradeResult);
      const stepPassedCount = evaluation.filter((e) => e.passed).length;
      const allPassed = evaluation.length > 0 && stepPassedCount === evaluation.length;
      const nextCompleted = allPassed
        ? Array.from(new Set([...(session.completedSteps ?? []), activeStepIndex])).sort(
            (a, b) => a - b,
          )
        : session.completedSteps ?? [];

      patchSession({
        lastGradeResult: gradeResult,
        lastEvaluation: evaluation,
        completedSteps: nextCompleted,
        evaluationsByStep: {
          ...(session.evaluationsByStep ?? {}),
          [activeStepIndex]: {
            passedCount: stepPassedCount,
            totalCount: evaluation.length,
            checkedAt: new Date().toISOString(),
            results: evaluation,
          },
        },
      });
      if (allPassed) {
        showToast(`Step ${activeStepIndex} verified (${stepPassedCount}/${evaluation.length} passed)!`);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleTeardown = async () => {
    if (!session) return;
    setBusyAction('teardown');
    setActionError(null);
    setSkippedNodesBanner(null);
    try {
      await teardownLab(session.projectId);
      saveSession(null);
      setActiveTab('deploy');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete GNS3 project.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportSnapshot = () => {
    if (!session?.lastGradeResult) return;
    const blob = new Blob([JSON.stringify(session.lastGradeResult, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${manifest.labId}-snapshot.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const allNodesMapped = manifest.nodes.every((n) => Boolean(nodeTemplateMap[n.id]));
  const activeStepEvaluation =
    session?.evaluationsByStep?.[activeStepIndex]?.results ?? session?.lastEvaluation;
  const passedCount = activeStepEvaluation?.filter((e) => e.passed).length ?? 0;
  const totalObjectives = manifest.objectives?.length ?? 0;
  const completedStepsSet = useMemo(
    () => new Set(session?.completedSteps ?? []),
    [session?.completedSteps],
  );
  const hasMultipleSteps = Boolean(stepsMeta && stepsMeta.length > 1);

  // Header boot summary counts
  const readyCount = manifest.nodes.filter((n) => mergedNodeProbes[n.id]?.state === 'ready').length;
  const errorCount = manifest.nodes.filter((n) => mergedNodeProbes[n.id]?.state === 'boot_error').length;

  return (
    <section className="rounded-xl border border-blue-200/80 bg-white shadow-sm dark:border-blue-900/50 dark:bg-zinc-900/70">
      {/* Compact Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-2.5 text-left"
        >
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-zinc-500" />
          ) : (
            <ChevronRight className="h-4 w-4 text-zinc-500" />
          )}
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Plug className="h-3.5 w-3.5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                GNS3 Lab Workspace
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  isInstalled
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                }`}
              >
                {isInstalled ? `Bridge v${extensionVersion ?? '0.4.0'}` : 'Extension Not Detected'}
              </span>
              {session && (
                <span className="rounded-full bg-blue-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                  Deployed
                </span>
              )}
              {session && readyCount > 0 && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {readyCount}/{manifest.nodes.length} Ready
                </span>
              )}
              {session && errorCount > 0 && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                  {errorCount} Boot Error
                </span>
              )}
              {compatibility && !session && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    compatibility.verdict === 'compatible'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : compatibility.verdict === 'partial'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                  }`}
                >
                  {compatibility.verdict === 'compatible'
                    ? 'Ready'
                    : compatibility.verdict === 'partial'
                      ? 'Partial'
                      : 'Incompatible'}
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {session
                ? `${session.projectName} · ${Object.keys(session.nodes).length} nodes wired`
                : `${manifest.nodes.length} nodes · ${manifest.links.length} links · ${manifest.zones?.length ?? 0} zones ready for local GNS3`}
            </p>
          </div>
        </button>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {!session ? (
            <button
              type="button"
              onClick={() => {
                if (!expanded) {
                  setExpanded(true);
                  setActiveTab('deploy');
                } else {
                  void handleDeploy();
                }
              }}
              disabled={!isInstalled || busyAction !== null}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Rocket className="h-3.5 w-3.5" />
              <span>{expanded ? 'Deploy to GNS3' : 'Configure & Deploy'}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCheckBootAndInterfaces}
                disabled={busyAction !== null}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300"
              >
                <Activity className="h-3.5 w-3.5" />
                <span>{busyAction === 'probe' ? 'Probing...' : 'Check Boot & Interfaces'}</span>
              </button>
              <button
                type="button"
                onClick={handlePushBaseConfig}
                disabled={busyAction !== null}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Wrench className="h-3.5 w-3.5" />
                <span>
                  {busyAction === 'push' ? 'Pushing & Saving...' : 'Push Base (Step 0)'}
                </span>
              </button>
              {activeStepIndex > 0 && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setConfirmFastForward((prev) => !prev)}
                    disabled={busyAction !== null}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300 bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100 disabled:opacity-50 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-300"
                  >
                    <FastForward className="h-3.5 w-3.5" />
                    <span>
                      {busyAction === 'fast-forward'
                        ? `Applying Step ${activeStepIndex}...`
                        : `Apply Steps 1..${activeStepIndex}`}
                    </span>
                  </button>
                  {confirmFastForward && (
                    <div className="absolute right-0 top-full z-30 mt-2 w-72 rounded-xl border border-zinc-200 bg-white p-3 text-xs shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
                      <div className="font-bold text-zinc-900 dark:text-zinc-100">
                        Fast-Forward to Step {activeStepIndex}?
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                        Push configs for Steps 1..{activeStepIndex} onto running routers and sync GNS3 canvas?
                      </p>
                      <div className="mt-2.5 flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmFastForward(false)}
                          className="rounded-md border border-zinc-300 px-2.5 py-1 text-[11px] font-semibold text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleFastForwardToStep()}
                          className="rounded-md bg-violet-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-violet-700"
                        >
                          Confirm Push
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={handleResetToBase}
                disabled={busyAction !== null}
                title={
                  session.baseline && session.baseline.method !== 'none'
                    ? `Instant rollback via ${session.baseline.method}`
                    : 'Re-push Step 0 base config (save a baseline via Push Base first for instant configure replace)'
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
              >
                <History className="h-3.5 w-3.5" />
                <span>
                  {busyAction === 'rollback' ? 'Resetting...' : 'Reset to Base'}
                </span>
              </button>
              {totalObjectives > 0 && (
                <button
                  type="button"
                  onClick={handleCheckObjectives}
                  disabled={busyAction !== null}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>{busyAction === 'grade' ? 'Checking...' : 'Check Objectives'}</span>
                </button>
              )}
              {session.webUiUrl && (
                <button
                  type="button"
                  onClick={() => void openProjectTab(session.webUiUrl!)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Web UI</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleTeardown}
                disabled={busyAction !== null}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:bg-zinc-900 dark:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Lab</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Compact Onboarding / Update / Troubleshooting Banner */}
      <Gns3OnboardingCard
        isInstalled={isInstalled}
        isOutdated={isOutdated}
        extensionVersion={extensionVersion}
        status={status}
        onRediscover={rediscover}
        onRetryConnection={() => void syncBridge()}
        checking={loadingTemplates}
        compact
      />

      {/* Step Progress Strip + Auto-Sync Toggle + Status Toast */}
      {(hasMultipleSteps || statusToast || session?.baseline) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 bg-zinc-50/70 px-4 py-2 text-[11px] dark:border-zinc-800 dark:bg-zinc-950/40">
          <div className="flex flex-wrap items-center gap-1.5">
            {hasMultipleSteps && stepsMeta && (
              <>
                <span className="mr-1 font-semibold text-zinc-500 dark:text-zinc-400">
                  Lab Steps:
                </span>
                {stepsMeta.map((step) => {
                  const isActive = step.stepIndex === activeStepIndex;
                  const isDone = completedStepsSet.has(step.stepIndex);
                  return (
                    <button
                      key={step.stepIndex}
                      type="button"
                      onClick={() => onSelectStep?.(step.stepIndex)}
                      title={`${step.label}: ${step.title}`}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                        isActive
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : isDone
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                      }`}
                    >
                      {isDone && <Check className="h-2.5 w-2.5" />}
                      <span>{step.label}</span>
                    </button>
                  );
                })}
              </>
            )}

            {session?.baseline && session.baseline.method !== 'none' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50/80 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                <span>
                  Baseline:{' '}
                  {session.baseline.method === 'configure-replace'
                    ? 'configure replace'
                    : session.baseline.method}
                </span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {statusToast && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300">
                <CheckCircle2 className="h-3 w-3" />
                <span>{statusToast}</span>
              </span>
            )}

            {session && hasMultipleSteps && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                <input
                  type="checkbox"
                  checked={autoSyncDrawings}
                  onChange={(e) => handleAutoSyncDrawingsChange(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-zinc-300 text-blue-600"
                />
                <span>Auto-sync GNS3 canvas on step change</span>
              </label>
            )}
          </div>
        </div>
      )}

      {/* Active GNS3 Interface Map Pill Strip (OS-verified names take precedence) */}
      {session && Object.keys(effectiveInterfaceMap).length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-200 bg-blue-50/50 px-4 py-2 text-[11px] dark:border-zinc-800 dark:bg-blue-950/20">
          <span className="mr-1 font-semibold text-blue-700 dark:text-blue-300">
            {session.osInterfaceMap && Object.keys(session.osInterfaceMap).length > 0
              ? 'OS-Verified Interface Map:'
              : 'Active GNS3 Interface Map:'}
          </span>
          {manifest.nodes.flatMap((node) => {
            const logicalNames = node.logicalPortNames ?? {};
            return Object.entries(effectiveInterfaceMap)
              .filter(([key]) => key.startsWith(`${node.id}:`))
              .map(([key, realIntf]) => {
                const portKey = key.slice(node.id.length + 1);
                const logical = logicalNames[portKey] ?? portKey;
                const isOsVerified = Boolean(session.osInterfaceMap?.[key]);
                return (
                  <span
                    key={key}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] ${
                      isOsVerified
                        ? 'border-emerald-300 bg-emerald-50/80 text-zinc-800 dark:border-emerald-800/70 dark:bg-emerald-950/30 dark:text-zinc-200'
                        : 'border-blue-200 bg-white text-zinc-700 dark:border-blue-900/60 dark:bg-zinc-900 dark:text-zinc-300'
                    }`}
                  >
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {node.label}
                    </span>
                    <span className="text-zinc-400">{logical}</span>
                    <span>&rarr;</span>
                    <span
                      className={`font-semibold ${
                        isOsVerified
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-blue-700 dark:text-blue-300'
                      }`}
                    >
                      {realIntf}
                    </span>
                  </span>
                );
              });
          })}
        </div>
      )}

      {/* Expanded Workspace */}
      {expanded && (
        <div className="border-t border-zinc-200 px-4 py-4 dark:border-zinc-800">
          {/* Tabs + Sync */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('deploy')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'deploy'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                1. Setup &amp; Deploy
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('config')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'config'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                2. Boot Monitor &amp; Base Config
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('verify')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'verify'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                3. Verify Lab {totalObjectives > 0 ? `(${passedCount}/${totalObjectives})` : ''}
              </button>
            </div>

            <button
              type="button"
              onClick={syncBridge}
              disabled={!isInstalled || loadingTemplates}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <RefreshCw className={`h-3 w-3 ${loadingTemplates ? 'animate-spin' : ''}`} />
              <span>{loadingTemplates ? 'Syncing...' : 'Sync GNS3'}</span>
            </button>
          </div>

          {/* Progress & Error Banners */}
          {busyAction && progress && (
            <div className="mb-4 space-y-1.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3 dark:border-blue-900/60 dark:bg-blue-950/30">
              <div className="flex items-center justify-between text-xs font-semibold text-blue-800 dark:text-blue-200">
                <span>{progress.message}</span>
                {progress.percent !== undefined && (
                  <span className="font-mono">{progress.percent}%</span>
                )}
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-blue-200/70 dark:bg-blue-950">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(8, progress.percent ?? 20))}%` }}
                />
              </div>
            </div>
          )}

          {skippedNodesBanner && skippedNodesBanner.length > 0 && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              <div className="font-bold">Some nodes were skipped due to boot errors:</div>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {skippedNodesBanner.map((msg, idx) => (
                  <li key={idx}>{msg}</li>
                ))}
              </ul>
            </div>
          )}

          {(actionError || status?.error) && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              {actionError ?? status?.error}
            </div>
          )}

          {/* TAB 1: Setup & Deploy */}
          {activeTab === 'deploy' && (
            <div className="space-y-4">
              {compatibility && (
                <div
                  className={`rounded-xl border p-3.5 text-xs ${
                    compatibility.verdict === 'compatible'
                      ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
                      : compatibility.verdict === 'partial'
                        ? 'border-amber-200 bg-amber-50/80 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200'
                        : 'border-red-200 bg-red-50/80 text-red-900 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    {compatibility.verdict === 'compatible' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : compatibility.verdict === 'partial' ? (
                      <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    )}
                    <span>
                      {compatibility.verdict === 'compatible'
                        ? 'Ready to Launch — All nodes meet required capabilities'
                        : compatibility.verdict === 'partial'
                          ? 'Partial Support — Review optional/image-dependent notes'
                          : 'Missing Required Capabilities — Review node mappings below'}
                    </span>
                  </div>
                  {compatibility.issues.length > 0 && (
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
                      {compatibility.issues.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {!rawTemplates ? (
                <div className="rounded-xl border border-dashed border-zinc-300 px-6 py-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  {isInstalled
                    ? 'Click "Sync GNS3" to load your local templates for this lab.'
                    : 'Install and run the Certopology GNS3 Firefox extension to deploy this lab locally.'}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                      <tr>
                        <th className="px-3.5 py-2">Node</th>
                        <th className="px-3.5 py-2">Requirements</th>
                        <th className="px-3.5 py-2">Local Template</th>
                        <th className="px-3.5 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {manifest.nodes.map((node) => {
                        const options = sortTemplatesForNode(
                          node,
                          classifiedTemplates,
                          overrides.roleDefaults,
                        );
                        const nodeCompat = compatibility?.nodeResults[node.id];
                        return (
                          <tr key={node.id} className="align-top">
                            <td className="px-3.5 py-2.5">
                              <div className="flex items-center gap-1.5 font-mono font-bold text-zinc-900 dark:text-zinc-100">
                                <Cpu className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                <span>{node.label}</span>
                              </div>
                              <div className="text-[10px] text-zinc-500">
                                {ROLE_LABELS[node.role]} · {node.minPorts}p
                              </div>
                            </td>
                            <td className="px-3.5 py-2.5">
                              <div className="flex flex-wrap gap-1">
                                {node.requiredCapabilities.map((cap: DeviceCapability) => {
                                  const missing = nodeCompat?.missingRequired.includes(cap);
                                  return (
                                    <span
                                      key={cap}
                                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                        missing
                                          ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                          : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                                      }`}
                                    >
                                      {CAPABILITY_META[cap].label}
                                    </span>
                                  );
                                })}
                              </div>
                            </td>
                            <td className="px-3.5 py-2.5">
                              <select
                                aria-label={`Template for ${node.label}`}
                                value={nodeTemplateMap[node.id] ?? ''}
                                onChange={(e) =>
                                  setNodeTemplateMap((prev) => ({
                                    ...prev,
                                    [node.id]: e.target.value,
                                  }))
                                }
                                className="w-full min-w-[200px] rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                              >
                                <option value="">-- Select template --</option>
                                {options.map((ct) => (
                                  <option key={ct.template.templateId} value={ct.template.templateId}>
                                    {ct.template.name} ({ct.profileName})
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-3.5 py-2.5">
                              {nodeCompat && (
                                <span
                                  className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                    nodeCompat.verdict === 'compatible'
                                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                      : nodeCompat.verdict === 'partial'
                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                        : 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                  }`}
                                >
                                  {nodeCompat.verdict}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Deploy Options */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-700 dark:text-zinc-300">
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={includeDrawings}
                      onChange={(e) => setIncludeDrawings(e.target.checked)}
                      className="h-4 w-4 rounded border-zinc-300 text-blue-600"
                    />
                    <span>Include Address &amp; Zone Markings in GNS3</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={autoStart}
                      onChange={(e) => setAutoStart(e.target.checked)}
                      className="h-4 w-4 rounded border-zinc-300 text-blue-600"
                    />
                    <span>Auto-start nodes</span>
                  </label>
                  <select
                    aria-label="Open project target"
                    value={openTarget}
                    onChange={(e) => handleOpenTargetChange(e.target.value as Gns3OpenTarget)}
                    className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    <option value="web-ui">Auto-open GNS3 Web UI</option>
                    <option value="native-gui">No auto-open (server only)</option>
                    <option value="both">Both (Web UI + Desktop ready)</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleDeploy}
                  disabled={busyAction !== null || !isInstalled || !allNodesMapped}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{busyAction === 'deploy' ? 'Deploying...' : 'Deploy to GNS3'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: Boot Monitor & Base Config */}
          {activeTab === 'config' && (
            <div className="space-y-4">
              {!session ? (
                <div className="rounded-xl border border-dashed border-zinc-300 px-6 py-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  Deploy this lab to GNS3 first to monitor device boot health, detect OS interfaces, and push base configs.
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>{session.projectName}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy('name', session.projectName)}
                          className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-zinc-900 dark:text-emerald-300"
                        >
                          {copiedKey === 'name' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedKey === 'name' ? 'Copied' : 'Copy Name'}</span>
                        </button>
                      </div>
                      {session.projectFilename && (
                        <div className="mt-1 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                          {session.projectFilename} &middot; Open in GNS3 Desktop via{' '}
                          <span className="font-sans font-semibold">Ctrl+N &rarr; Projects library</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCheckBootAndInterfaces}
                        disabled={busyAction !== null}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50 dark:border-blue-800 dark:bg-zinc-900 dark:text-blue-300"
                      >
                        <Activity className="h-3.5 w-3.5" />
                        <span>{busyAction === 'probe' ? 'Inspecting...' : 'Check Boot & Detect Interfaces'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePushBaseConfig}
                        disabled={busyAction !== null}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                      >
                        <Wrench className="h-3.5 w-3.5" />
                        <span>
                          {busyAction === 'push'
                            ? 'Pushing & Saving Baseline...'
                            : 'Push Base (Step 0) & Save Baseline'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Per-Device Boot Status Board */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Per-Device Boot Status &amp; OS Interface Discovery
                      </div>
                      {autoMonitoring && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                          <span className="h-1.5 w-1.5 animate-ping rounded-full bg-blue-500" />
                          <span>Auto-monitoring boot...</span>
                        </span>
                      )}
                    </div>
                    <div className="grid gap-2.5 md:grid-cols-2">
                      {manifest.nodes.map((node) => {
                        const deployed = session.nodes[node.id];
                        if (!deployed) return null;
                        const probe = mergedNodeProbes[node.id];
                        const state = probe?.state ?? (session.started ? 'booting' : 'stopped');
                        const isBusyNode = reloadingNodeId === node.id;

                        return (
                          <div
                            key={node.id}
                            className="rounded-xl border border-zinc-200 bg-white p-3 text-xs shadow-sm dark:border-zinc-800 dark:bg-zinc-950/60"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                                  {node.label}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                    state === 'ready'
                                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                      : state === 'boot_error'
                                        ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                        : state === 'stopped'
                                          ? 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                                          : 'animate-pulse bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                                  }`}
                                >
                                  {state === 'ready'
                                    ? 'Ready'
                                    : state === 'boot_error'
                                      ? formatBootErrorLabel(probe?.errorCode)
                                      : state === 'starting'
                                        ? 'Starting...'
                                        : state === 'booting'
                                          ? 'Booting...'
                                          : state === 'probing'
                                            ? 'Inspecting OS...'
                                            : 'Stopped'}
                                </span>
                                {probe?.dialect && (
                                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                    {probe.osVersion ? `${probe.osVersion} (${probe.dialect})` : probe.dialect}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleRecheckSingle(node.id)}
                                  disabled={isBusyNode || busyAction !== null}
                                  title="Re-check boot & interfaces"
                                  className="inline-flex items-center gap-1 rounded border border-zinc-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                                >
                                  <RefreshCw className={`h-3 w-3 ${isBusyNode ? 'animate-spin' : ''}`} />
                                  <span>Re-check</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReloadAndRecheck(node.id)}
                                  disabled={isBusyNode || busyAction !== null}
                                  title="Reload node in GNS3 and re-probe"
                                  className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  <span>Reload</span>
                                </button>
                              </div>
                            </div>

                            {/* Live Console Preview / Error Detail */}
                            {(probe?.errorDetail || probe?.lastOutputSnippet) && (
                              <div
                                className={`mt-2 truncate rounded px-2 py-1 font-mono text-[10px] ${
                                  state === 'boot_error'
                                    ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
                                    : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400'
                                }`}
                                title={probe.errorDetail ?? probe.lastOutputSnippet}
                              >
                                {probe.errorDetail ?? probe.lastOutputSnippet}
                              </div>
                            )}

                            {/* Verified OS Interfaces */}
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              {deployed.ports.map((p) => {
                                const osName = probe?.resolvedPortMap?.[p.portKey];
                                const corrected = osName && osName !== p.name;
                                return (
                                  <span
                                    key={p.portKey}
                                    className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] ${
                                      corrected
                                        ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                                        : osName
                                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300'
                                          : 'border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
                                    }`}
                                  >
                                    <span>{p.portKey}</span>
                                    <span>&rarr;</span>
                                    {corrected ? (
                                      <span>
                                        <s className="opacity-60">{p.shortName}</s> {osName}
                                      </span>
                                    ) : (
                                      <span>{osName ?? p.name}</span>
                                    )}
                                  </span>
                                );
                              })}
                              <span className="ml-auto font-mono text-[10px] text-zinc-400">
                                {deployed.consoleHost ?? '127.0.0.1'}:{deployed.consolePort ?? 'n/a'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Config Push Report & Dialect Adaptation Notes */}
                  {session.configPushReport && (
                    <div className="space-y-2 rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        Base Config Push Results
                      </div>
                      {Object.values(session.configPushReport.nodes).map((rep) => {
                        const notes = session.dialectNotesByNode?.[rep.logicalId] ?? [];
                        return (
                          <div
                            key={rep.logicalId}
                            className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/40"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                                {rep.logicalId}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  !rep.ok
                                    ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                    : rep.warnings.length > 0
                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                }`}
                              >
                                {!rep.ok
                                  ? 'Failed'
                                  : rep.warnings.length > 0
                                    ? `${rep.appliedLines} applied · ${rep.warnings.length} warning(s)`
                                    : `${rep.appliedLines} lines applied`}
                              </span>
                            </div>
                            {notes.length > 0 && (
                              <ul className="mt-1.5 space-y-0.5 text-[11px] text-blue-700 dark:text-blue-300">
                                {notes.map((note, idx) => (
                                  <li key={idx}>&bull; {note}</li>
                                ))}
                              </ul>
                            )}
                            {rep.error && (
                              <p className="mt-1 text-red-600 dark:text-red-400">{rep.error}</p>
                            )}
                            {rep.warnings.length > 0 && (
                              <ul className="mt-1.5 space-y-1 font-mono text-[11px] text-amber-800 dark:text-amber-300">
                                {rep.warnings.map((w, idx) => (
                                  <li key={idx}>
                                    <span className="font-semibold">{w.line}</span> &rarr; {w.error}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB 3: Verify Lab */}
          {activeTab === 'verify' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  Run live read-only CLI checks over WebSocket console to verify lab objectives.
                </div>
                <div className="flex items-center gap-2">
                  {session?.lastGradeResult && (
                    <button
                      type="button"
                      onClick={handleExportSnapshot}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export Raw Snapshot JSON</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCheckObjectives}
                    disabled={!session || busyAction !== null || totalObjectives === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Terminal className="h-3.5 w-3.5" />
                    <span>{busyAction === 'grade' ? 'Running CLI...' : 'Check Objectives (Run CLI)'}</span>
                  </button>
                </div>
              </div>

              {totalObjectives === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-300 px-6 py-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  No automated verification objectives are defined for this lab yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {(manifest.objectives ?? []).map((obj) => {
                    const evalRes = activeStepEvaluation?.find(
                      (e) => e.objectiveId === obj.id,
                    );
                    const isOpenRaw = expandedRawObjId === obj.id;
                    return (
                      <div
                        key={obj.id}
                        className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950/40"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {obj.title}
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                              [{obj.nodeId}] {evalRes?.command ?? obj.command}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {evalRes ? (
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  evalRes.passed
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                }`}
                              >
                                {evalRes.passed ? 'PASS' : 'FAIL'}
                              </span>
                            ) : (
                              <span className="rounded-full bg-zinc-200 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                                Pending
                              </span>
                            )}
                            {evalRes && (
                              <button
                                type="button"
                                onClick={() => setExpandedRawObjId(isOpenRaw ? null : obj.id)}
                                className="rounded border border-zinc-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                              >
                                {isOpenRaw ? 'Hide Output' : 'Raw Output'}
                              </button>
                            )}
                          </div>
                        </div>

                        {evalRes && (
                          <div className="mt-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                            {evalRes.detail}
                          </div>
                        )}

                        {evalRes && isOpenRaw && (
                          <pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-zinc-900 p-2.5 font-mono text-[11px] text-zinc-100">
                            {evalRes.rawOutput || '(empty output)'}
                          </pre>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
