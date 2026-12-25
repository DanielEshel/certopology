'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  ExternalLink,
  Layers,
  Play,
  Plug,
  RefreshCw,
  Rocket,
  Search,
  Server,
  Trash2,
  X,
} from 'lucide-react';
import { useGns3Bridge } from './useGns3Bridge';
import type {
  DeployLabPayload,
  DeployLabResult,
  Gns3TemplateSummary,
} from './protocol';
import {
  ALL_CAPABILITIES,
  CAPABILITY_META,
  ROLE_LABELS,
  type DeviceCapability,
  type DeviceRole,
} from './capabilities';
import { DEVICE_PROFILES } from './deviceProfiles';
import {
  loadUserOverrides,
  setTemplateProfileOverride,
  type Gns3UserOverrides,
} from './overridesStorage';
import {
  classifyTemplate,
  sortTemplatesForNode,
  suggestBestTemplateForNode,
  type ClassifiedTemplate,
} from './templateClassifier';
import type { LabManifest } from './labManifest';
import {
  evaluateLabCompatibility,
  type CompatibilityVerdict,
} from './labCompatibility';
import { PILOT_LAB_MANIFESTS } from './pilotLabs';
import { buildDrawingsForManifest } from './gns3Drawings';

function getRoleBadgeClasses(role: DeviceRole): string {
  switch (role) {
    case 'l3-router':
      return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/70';
    case 'l3-switch':
    case 'l2-switch':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70';
    case 'firewall':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70';
    case 'host':
      return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/70';
    default:
      return 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700';
  }
}

function getVerdictBadge(verdict: CompatibilityVerdict) {
  switch (verdict) {
    case 'compatible':
      return {
        label: 'Compatible',
        classes:
          'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
      };
    case 'partial':
      return {
        label: 'Partial',
        classes:
          'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
      };
    case 'incompatible':
      return {
        label: 'Incompatible',
        classes:
          'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60',
      };
  }
}

const AUTO_OPEN_WEB_UI_STORAGE_KEY = 'certopology_gns3_auto_open_web_ui';

function loadAutoOpenWebUi(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = window.localStorage.getItem(AUTO_OPEN_WEB_UI_STORAGE_KEY);
    if (val === 'false') return false;
    if (val === 'true') return true;
  } catch {
    // Ignore storage errors
  }
  return true;
}

export interface Gns3LabLauncherProps {
  manifest?: LabManifest;
  defaultTab?: 'templates' | 'deploy';
}

export function Gns3LabLauncher({
  manifest: propManifest,
  defaultTab = 'deploy',
}: Gns3LabLauncherProps) {
  const {
    isInstalled,
    extensionVersion,
    status,
    progress,
    checkConnection,
    listTemplates,
    deployLab,
    teardownLab,
    openProjectTab,
  } = useGns3Bridge();

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'templates' | 'deploy'>(defaultTab);
  const [testing, setTesting] = useState(false);
  const [connError, setConnError] = useState<string | null>(null);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [rawTemplates, setRawTemplates] = useState<Gns3TemplateSummary[] | null>(null);
  const [templateError, setTemplateError] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Gns3UserOverrides>(() => loadUserOverrides());

  // Tab 1 filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<DeviceRole | 'all'>('all');

  // Tab 2 deploy state
  const [selectedPilotId, setSelectedPilotId] = useState<string>(
    propManifest?.labId ?? PILOT_LAB_MANIFESTS[0].labId,
  );
  const [nodeTemplateMap, setNodeTemplateMap] = useState<Record<string, string>>({});
  const [autoStart, setAutoStart] = useState(false);
  const [autoOpenWebUi, setAutoOpenWebUi] = useState<boolean>(() => loadAutoOpenWebUi());
  const [deploying, setDeploying] = useState(false);
  const [deployError, setDeployError] = useState<string | null>(null);
  const [deployedResult, setDeployedResult] = useState<DeployLabResult | null>(null);
  const [tearingDown, setTearingDown] = useState(false);
  const [copiedProjectName, setCopiedProjectName] = useState(false);
  const [copiedProjectPath, setCopiedProjectPath] = useState(false);
  const [openingTab, setOpeningTab] = useState(false);

  const handleAutoOpenWebUiChange = (checked: boolean) => {
    setAutoOpenWebUi(checked);
    try {
      window.localStorage.setItem(AUTO_OPEN_WEB_UI_STORAGE_KEY, String(checked));
    } catch {
      // Ignore storage errors
    }
  };

  const handleCopyProjectName = async (name: string) => {
    try {
      await navigator.clipboard.writeText(name);
      setCopiedProjectName(true);
      window.setTimeout(() => setCopiedProjectName(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleCopyProjectPath = async (fullPath: string) => {
    try {
      await navigator.clipboard.writeText(fullPath);
      setCopiedProjectPath(true);
      window.setTimeout(() => setCopiedProjectPath(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleOpenWebUiTab = async (url?: string) => {
    if (!url) return;
    setOpeningTab(true);
    setDeployError(null);
    try {
      await openProjectTab(url);
    } catch (err) {
      setDeployError(err instanceof Error ? err.message : 'Failed to open GNS3 Web UI tab.');
    } finally {
      setOpeningTab(false);
    }
  };

  const activeManifest: LabManifest = useMemo(() => {
    if (propManifest) return propManifest;
    return (
      PILOT_LAB_MANIFESTS.find((m) => m.labId === selectedPilotId) ??
      PILOT_LAB_MANIFESTS[0]
    );
  }, [propManifest, selectedPilotId]);

  const classifiedTemplates: ClassifiedTemplate[] = useMemo(() => {
    if (!rawTemplates) return [];
    return rawTemplates.map((t) => classifyTemplate(t, overrides));
  }, [rawTemplates, overrides]);

  // Auto-suggest best templates whenever manifest or classifiedTemplates change
  useEffect(() => {
    if (classifiedTemplates.length === 0) return;
    setNodeTemplateMap((prev) => {
      const next: Record<string, string> = {};
      const validIds = new Set(classifiedTemplates.map((c) => c.template.templateId));
      for (const node of activeManifest.nodes) {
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
  }, [activeManifest, classifiedTemplates, overrides.roleDefaults]);

  const compatibility = useMemo(() => {
    if (classifiedTemplates.length === 0) return null;
    return evaluateLabCompatibility(activeManifest, nodeTemplateMap, classifiedTemplates);
  }, [activeManifest, nodeTemplateMap, classifiedTemplates]);

  const handleTestConnection = useCallback(async () => {
    setTesting(true);
    setConnError(null);
    try {
      await checkConnection();
    } catch (err) {
      setConnError(err instanceof Error ? err.message : 'Failed to test connection.');
    } finally {
      setTesting(false);
    }
  }, [checkConnection]);

  const handleFetchTemplates = useCallback(async () => {
    setLoadingTemplates(true);
    setTemplateError(null);
    try {
      const list = await listTemplates();
      setRawTemplates(list);
    } catch (err) {
      setTemplateError(err instanceof Error ? err.message : 'Failed to fetch templates.');
    } finally {
      setLoadingTemplates(false);
    }
  }, [listTemplates]);

  // Auto-fetch connection & templates when modal opens if extension is installed and not yet loaded
  useEffect(() => {
    if (!isOpen || !isInstalled) return;
    if (!status) {
      void handleTestConnection();
    }
    if (!rawTemplates && !loadingTemplates) {
      void handleFetchTemplates();
    }
  }, [isOpen, isInstalled, status, rawTemplates, loadingTemplates, handleTestConnection, handleFetchTemplates]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return classifiedTemplates
      .filter((ct) => selectedRole === 'all' || ct.role === selectedRole)
      .filter(
        (ct) =>
          !q ||
          ct.template.name.toLowerCase().includes(q) ||
          ct.profileName.toLowerCase().includes(q) ||
          ct.template.templateType.toLowerCase().includes(q) ||
          (ct.template.imageFilename ?? '').toLowerCase().includes(q),
      )
      .sort((a, b) => a.template.name.localeCompare(b.template.name));
  }, [classifiedTemplates, searchQuery, selectedRole]);

  const availableRoles = useMemo(() => {
    return Array.from(new Set(classifiedTemplates.map((ct) => ct.role)));
  }, [classifiedTemplates]);

  const handleProfileOverride = (templateId: string, profileId: string) => {
    setOverrides((prev) =>
      setTemplateProfileOverride(prev, templateId, profileId === '__auto__' ? undefined : profileId),
    );
  };

  const handleDeploy = async () => {
    if (!rawTemplates) return;
    setDeploying(true);
    setDeployError(null);
    setDeployedResult(null);

    const { transform, drawings } = buildDrawingsForManifest(activeManifest);
    const byId = new Map(rawTemplates.map((t) => [t.templateId, t]));
    const payload: DeployLabPayload = {
      labId: activeManifest.labId,
      labName: activeManifest.title,
      mode: 'study',
      autoStart,
      openTarget: autoOpenWebUi ? 'web-ui' : 'native-gui',
      showInterfaceLabels: true,
      nodes: activeManifest.nodes.map((node) => {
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
      links: activeManifest.links.map((l) => ({
        id: l.id,
        linkType: l.linkType ?? 'ethernet',
        a: l.a,
        b: l.b,
      })),
      drawings,
    };

    try {
      const result = await deployLab(payload);
      setDeployedResult(result);
    } catch (err) {
      setDeployError(err instanceof Error ? err.message : 'Deployment failed.');
    } finally {
      setDeploying(false);
    }
  };

  const handleTeardown = async () => {
    if (!deployedResult) return;
    setTearingDown(true);
    setDeployError(null);
    try {
      await teardownLab(deployedResult.projectId);
      setDeployedResult(null);
    } catch (err) {
      setDeployError(err instanceof Error ? err.message : 'Failed to delete GNS3 project.');
    } finally {
      setTearingDown(false);
    }
  };

  const allNodesMapped = activeManifest.nodes.every((n) => Boolean(nodeTemplateMap[n.id]));

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50/80 px-3 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100/80 dark:border-blue-800/70 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-950/70"
      >
        <span
          className={`h-2 w-2 rounded-full ${isInstalled ? 'bg-emerald-500' : 'bg-amber-500'}`}
        />
        <Plug className="h-3.5 w-3.5" />
        <span>GNS3 Bridge</span>
        <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-zinc-900/80 dark:text-zinc-300">
          {isInstalled ? `v${extensionVersion ?? '0.2.0'}` : 'Not detected'}
        </span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gns3-bridge-modal-title"
            className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                  <Plug className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2
                      id="gns3-bridge-modal-title"
                      className="text-base font-bold text-zinc-900 dark:text-zinc-100"
                    >
                      GNS3 Lab Studio &amp; Bridge
                    </h2>
                    <span
                      className={
                        isInstalled
                          ? 'inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${isInstalled ? 'bg-emerald-500' : 'bg-amber-500'}`}
                      />
                      {isInstalled ? `Extension v${extensionVersion ?? '0.2.0'}` : 'Extension Not Detected'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Classify local GNS3 appliances, verify protocol compatibility, and deploy 1-click labs.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close GNS3 Bridge modal"
                className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Connection Status Strip + Tabs */}
            <div className="border-b border-zinc-200 bg-zinc-50/70 px-6 py-3 dark:border-zinc-800 dark:bg-zinc-900/40">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {status?.connected ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : status ? (
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                  ) : (
                    <Server className="h-4 w-4 shrink-0 text-zinc-400" />
                  )}
                  <div className="text-xs">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {status
                        ? status.connected
                          ? `Connected (GNS3 ${status.gns3Version ?? ''})`
                          : 'Disconnected'
                        : 'Not Tested'}
                    </span>
                    {status && (
                      <span className="ml-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                        {status.serverUrl}
                        {status.apiVersion ? ` · ${status.apiVersion}` : ''}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTestConnection}
                    disabled={testing}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${testing ? 'animate-spin' : ''}`} />
                    <span>Test Connection</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleFetchTemplates}
                    disabled={loadingTemplates}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Server className={`h-3.5 w-3.5 ${loadingTemplates ? 'animate-pulse' : ''}`} />
                    <span>{loadingTemplates ? 'Syncing...' : 'Sync Templates'}</span>
                  </button>
                </div>
              </div>

              {(connError || status?.error || templateError) && (
                <div className="mt-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                  {connError ?? status?.error ?? templateError}
                </div>
              )}

              {/* Tabs */}
              <div className="mt-3 flex gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('deploy')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activeTab === 'deploy'
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Rocket className="h-3.5 w-3.5" />
                  <span>Deploy Lab (Pilot Runner)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('templates')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activeTab === 'templates'
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Local Templates &amp; Capabilities</span>
                  {rawTemplates && (
                    <span className="rounded-full bg-white/20 px-1.5 py-0.5 font-mono text-[10px]">
                      {rawTemplates.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'templates' ? (
                <div className="space-y-4">
                  {!rawTemplates ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
                      <Server className="h-8 w-8 text-zinc-300 dark:text-zinc-700" />
                      <p className="mt-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                        No templates loaded yet
                      </p>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        Click <span className="font-semibold">Sync Templates</span> above to inspect your local GNS3 appliances and classify their capabilities.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="relative min-w-[240px] flex-1">
                          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Filter by template name, profile, emulator, or image..."
                            className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedRole('all')}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              selectedRole === 'all'
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}
                          >
                            All ({classifiedTemplates.length})
                          </button>
                          {availableRoles.map((role) => (
                            <button
                              key={role}
                              type="button"
                              onClick={() => setSelectedRole(role)}
                              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                selectedRole === role
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300'
                              }`}
                            >
                              {ROLE_LABELS[role]}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        {filteredTemplates.map((ct) => {
                          const supportedCaps = ALL_CAPABILITIES.filter(
                            (c) => ct.capabilities[c] === 'supported',
                          );
                          const partialCaps = ALL_CAPABILITIES.filter(
                            (c) => ct.capabilities[c] === 'partial',
                          );
                          const userOverrideProfileId =
                            overrides.templates[ct.template.templateId]?.profileId ?? '__auto__';

                          return (
                            <div
                              key={ct.template.templateId}
                              className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                      {ct.template.name}
                                    </span>
                                    <span
                                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getRoleBadgeClasses(ct.role)}`}
                                    >
                                      {ROLE_LABELS[ct.role]}
                                    </span>
                                    <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                      {ct.profileName}
                                    </span>
                                    <span
                                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                        ct.capabilitySource === 'user_override'
                                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                                          : ct.confidence === 'high'
                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                            : ct.confidence === 'medium'
                                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                              : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400'
                                      }`}
                                    >
                                      {ct.capabilitySource === 'user_override'
                                        ? 'User Override'
                                        : `Confidence: ${ct.confidence}`}
                                    </span>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                                    <span>Type: {ct.template.templateType}</span>
                                    <span>Compute: {ct.template.computeId ?? 'local'}</span>
                                    {ct.template.adapters !== undefined && (
                                      <span>Ports: {ct.template.adapters}</span>
                                    )}
                                    {ct.template.ram !== undefined && (
                                      <span>RAM: {ct.template.ram} MB</span>
                                    )}
                                    {ct.template.imageFilename && (
                                      <span className="truncate max-w-[320px]" title={ct.template.imageFilename}>
                                        Image: {ct.template.imageFilename}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <label
                                    htmlFor={`override-${ct.template.templateId}`}
                                    className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400"
                                  >
                                    Override Profile:
                                  </label>
                                  <select
                                    id={`override-${ct.template.templateId}`}
                                    value={userOverrideProfileId}
                                    onChange={(e) =>
                                      handleProfileOverride(ct.template.templateId, e.target.value)
                                    }
                                    className="rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-800 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                  >
                                    <option value="__auto__">Auto-detect</option>
                                    {DEVICE_PROFILES.filter((p) => p.id !== 'unknown-generic').map((p) => (
                                      <option key={p.id} value={p.id}>
                                        {p.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                                {ct.notes}
                              </p>

                              {(supportedCaps.length > 0 || partialCaps.length > 0) && (
                                <div className="mt-3 flex flex-wrap gap-1.5">
                                  {supportedCaps.map((cap) => (
                                    <span
                                      key={cap}
                                      className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                                    >
                                      {CAPABILITY_META[cap].label}
                                    </span>
                                  ))}
                                  {partialCaps.map((cap) => (
                                    <span
                                      key={cap}
                                      title="Partial or image-dependent support"
                                      className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
                                    >
                                      {CAPABILITY_META[cap].label} (partial)
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Lab Selector */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-blue-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                          {activeManifest.certification}
                        </span>
                        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                          {activeManifest.title}
                        </h3>
                      </div>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        {activeManifest.summary}
                      </p>
                    </div>

                    {!propManifest && (
                      <select
                        aria-label="Select pilot lab manifest"
                        value={selectedPilotId}
                        onChange={(e) => {
                          setSelectedPilotId(e.target.value);
                          setDeployedResult(null);
                          setDeployError(null);
                        }}
                        className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-900 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      >
                        {PILOT_LAB_MANIFESTS.map((lab) => (
                          <option key={lab.labId} value={lab.labId}>
                            [{lab.certification}] {lab.title}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Pre-Flight Compatibility Banner */}
                  {compatibility && (
                    <div
                      className={`rounded-xl border p-4 text-xs ${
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
                              ? 'Partial Support — Optional or image-dependent features noted'
                              : 'Missing Required Capabilities — Review node warnings below'}
                        </span>
                      </div>

                      {compatibility.issues.length > 0 && (
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {compatibility.issues.map((issue, idx) => (
                            <li key={idx}>{issue}</li>
                          ))}
                        </ul>
                      )}
                      {compatibility.warnings.length > 0 && (
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {compatibility.warnings.map((warn, idx) => (
                            <li key={idx}>{warn}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {/* Per-Node Mapping Table */}
                  {!rawTemplates ? (
                    <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/30 dark:text-zinc-400">
                      Click <span className="font-semibold">Sync Templates</span> above to map your local GNS3 appliances to this lab&apos;s {activeManifest.nodes.length} nodes.
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                          <tr>
                            <th className="px-4 py-2.5">Node</th>
                            <th className="px-4 py-2.5">Role &amp; Requirements</th>
                            <th className="px-4 py-2.5">Local GNS3 Template</th>
                            <th className="px-4 py-2.5">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200 bg-white dark:divide-zinc-800 dark:bg-zinc-950">
                          {activeManifest.nodes.map((node) => {
                            const sortedOptions = sortTemplatesForNode(
                              node,
                              classifiedTemplates,
                              overrides.roleDefaults,
                            );
                            const nodeCompat = compatibility?.nodeResults[node.id];
                            const badge = nodeCompat
                              ? getVerdictBadge(nodeCompat.verdict)
                              : null;

                            return (
                              <tr key={node.id} className="align-top">
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-1.5 font-mono font-bold text-zinc-900 dark:text-zinc-100">
                                    <Cpu className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                    <span>{node.label}</span>
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-zinc-500">
                                    Min {node.minPorts} port{node.minPorts === 1 ? '' : 's'}
                                  </div>
                                </td>

                                <td className="px-4 py-3">
                                  <span
                                    className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getRoleBadgeClasses(node.role)}`}
                                  >
                                    {ROLE_LABELS[node.role]}
                                  </span>
                                  <div className="mt-1.5 flex flex-wrap gap-1">
                                    {node.requiredCapabilities.map((cap: DeviceCapability) => {
                                      const isMissing = nodeCompat?.missingRequired.includes(cap);
                                      return (
                                        <span
                                          key={cap}
                                          className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                            isMissing
                                              ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                                          }`}
                                        >
                                          {CAPABILITY_META[cap].label}
                                        </span>
                                      );
                                    })}
                                    {(node.optionalCapabilities ?? []).map((cap) => (
                                      <span
                                        key={cap}
                                        className="rounded border border-dashed border-zinc-300 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
                                      >
                                        {CAPABILITY_META[cap].label} (opt)
                                      </span>
                                    ))}
                                  </div>
                                </td>

                                <td className="px-4 py-3">
                                  <select
                                    aria-label={`Select GNS3 template for ${node.label}`}
                                    value={nodeTemplateMap[node.id] ?? ''}
                                    onChange={(e) =>
                                      setNodeTemplateMap((prev) => ({
                                        ...prev,
                                        [node.id]: e.target.value,
                                      }))
                                    }
                                    className="w-full min-w-[210px] rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-900 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                                  >
                                    <option value="">-- Select template --</option>
                                    {sortedOptions.map((ct) => (
                                      <option
                                        key={ct.template.templateId}
                                        value={ct.template.templateId}
                                      >
                                        {ct.template.name} ({ct.profileName})
                                      </option>
                                    ))}
                                  </select>
                                  {nodeCompat && nodeCompat.verdict === 'incompatible' && nodeCompat.recommendedProfiles.length > 0 && (
                                    <p className="mt-1.5 text-[11px] text-red-600 dark:text-red-400">
                                      Recommended: {nodeCompat.recommendedProfiles.slice(0, 3).join(', ')}
                                    </p>
                                  )}
                                </td>

                                <td className="px-4 py-3">
                                  {badge && (
                                    <span
                                      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.classes}`}
                                    >
                                      {badge.label}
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

                  {/* Launch Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/40">
                    <div className="flex flex-wrap items-center gap-5">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                        <input
                          type="checkbox"
                          checked={autoOpenWebUi}
                          onChange={(e) => handleAutoOpenWebUiChange(e.target.checked)}
                          className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span>Automatically open GNS3 Web UI</span>
                      </label>

                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                        <input
                          type="checkbox"
                          checked={autoStart}
                          onChange={(e) => setAutoStart(e.target.checked)}
                          className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span>Auto-start nodes after creation</span>
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={handleDeploy}
                      disabled={deploying || !isInstalled || !allNodesMapped}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors disabled:opacity-50 ${
                        compatibility?.verdict === 'incompatible'
                          ? 'bg-amber-600 hover:bg-amber-700'
                          : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>
                        {deploying
                          ? 'Deploying...'
                          : compatibility?.verdict === 'compatible'
                            ? 'Launch in GNS3'
                            : 'Launch Anyway (Partial)'}
                      </span>
                    </button>
                  </div>

                  {deploying && progress && (
                    <div className="space-y-1.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/30">
                      <div className="flex items-center justify-between text-xs font-semibold text-blue-800 dark:text-blue-200">
                        <span>{progress.message}</span>
                        <span className="font-mono">{progress.percent ?? 0}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-blue-200/70 dark:bg-blue-950">
                        <div
                          className="h-full rounded-full bg-blue-600 transition-all duration-300"
                          style={{ width: `${Math.min(100, Math.max(5, progress.percent ?? 10))}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {deployError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                      {deployError}
                    </div>
                  )}

                  {/* Deployed Result Card */}
                  {deployedResult && (
                    <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-300">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>Deployed: {deployedResult.projectName}</span>
                            <button
                              type="button"
                              onClick={() => handleCopyProjectName(deployedResult.projectName)}
                              className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-zinc-900 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                            >
                              {copiedProjectName ? (
                                <>
                                  <Check className="h-3 w-3" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy Name</span>
                                </>
                              )}
                            </button>
                          </div>
                          <div className="mt-1 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                            Project ID: {deployedResult.projectId} · Nodes{' '}
                            {deployedResult.started ? 'Started' : 'Stopped (ready in GNS3)'}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {deployedResult.webUiUrl && (
                            <button
                              type="button"
                              onClick={() => handleOpenWebUiTab(deployedResult.webUiUrl)}
                              disabled={openingTab}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>Open in GNS3 Web UI</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={handleTeardown}
                            disabled={tearingDown}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:bg-zinc-900 dark:text-red-300 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{tearingDown ? 'Deleting...' : 'Delete Lab from GNS3'}</span>
                          </button>
                        </div>
                      </div>

                      {(deployedResult.projectPath || deployedResult.projectFilename) && (() => {
                        const sep = deployedResult.projectPath?.includes('\\') ? '\\' : '/';
                        const fullProjectFile =
                          deployedResult.projectPath && deployedResult.projectFilename
                            ? `${deployedResult.projectPath.replace(/[\\/]+$/, '')}${sep}${deployedResult.projectFilename}`
                            : (deployedResult.projectPath ?? deployedResult.projectFilename ?? '');
                        return (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-white/70 px-3 py-1.5 font-mono text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                            <span className="truncate" title={fullProjectFile}>
                              File: {fullProjectFile}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyProjectPath(fullProjectFile)}
                              className="inline-flex shrink-0 items-center gap-1 rounded border border-zinc-300 bg-white px-2 py-0.5 font-sans text-[10px] font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                            >
                              {copiedProjectPath ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-500" />
                                  <span>Copied Path</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy Path</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })()}

                      {/* Interface Mapping Table */}
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
                          <div className="border-b border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                            Wired Interface Map
                          </div>
                          <div className="divide-y divide-zinc-200 font-mono text-[11px] dark:divide-zinc-800">
                            {activeManifest.links.map((link) => {
                              const keyA = `${link.a.nodeId}:${link.a.portKey}`;
                              const keyB = `${link.b.nodeId}:${link.b.portKey}`;
                              return (
                                <div key={link.id} className="px-3 py-2 text-zinc-700 dark:text-zinc-300">
                                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                                    {keyA}
                                  </span>{' '}
                                  &rarr; {deployedResult.interfaceMap[keyA] ?? '?'} &harr;{' '}
                                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                                    {keyB}
                                  </span>{' '}
                                  &rarr; {deployedResult.interfaceMap[keyB] ?? '?'}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
                          <div className="border-b border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                            Node Consoles (Milestone 3 Ready)
                          </div>
                          <div className="divide-y divide-zinc-200 font-mono text-[11px] dark:divide-zinc-800">
                            {Object.values(deployedResult.nodes).map((n) => (
                              <div
                                key={n.logicalId}
                                className="flex items-center justify-between px-3 py-2 text-zinc-700 dark:text-zinc-300"
                              >
                                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                                  {n.name}
                                </span>
                                <span>
                                  {n.consoleHost ?? '127.0.0.1'}:{n.consolePort ?? 'n/a'} (
                                  {n.consoleType ?? 'none'})
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function Gns3BridgeDebugPanel() {
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }
  return <Gns3LabLauncher />;
}
