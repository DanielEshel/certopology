'use client';

import { useCallback, useRef, useState } from 'react';
import type {
  GoldenTopology,
  TroubleshootingLabDefinition,
} from '@/types/troubleshooting-lab';
import {
  computeConfigDiff,
  evaluateConfigAssertion,
  parseRunningConfig,
  type ConfigModel,
  type TroubleshootingLabGradeResult,
} from '@/lib/iosSimulator';
import { useGns3Bridge } from './useGns3Bridge';
import type {
  ConsoleDriverType,
  DeployedNodeInfo,
  GradeNodeSpec,
  ProbeNodeSpec,
  PushConfigNodeSpec,
} from './protocol';
import { adaptTroubleshootingLabToGns3Manifest } from './troubleshootManifestAdapter';
import { adaptConfigLinesForDialect } from './dialectAdapter';
import { renderConfigTemplate } from './configAndGrading';
import { loadUserOverrides } from './overridesStorage';
import { classifyTemplate, suggestBestTemplateForNode } from './templateClassifier';
import { buildDrawingsForManifest } from './gns3Drawings';

export type PrewarmPhase =
  | 'idle'
  | 'deploying'
  | 'booting'
  | 'configuring'
  | 'ready'
  | 'error';

export interface LabPrewarmState {
  labId: string;
  phase: PrewarmPhase;
  readyNodes: number;
  totalNodes: number;
  projectId?: string;
  webUiUrl?: string;
  nodes?: Record<string, DeployedNodeInfo>;
  interfaceMap?: Record<string, string>;
  error?: string;
}

export function useExamGns3Prewarm() {
  const bridge = useGns3Bridge();
  const [prewarmByLabId, setPrewarmByLabId] = useState<Record<string, LabPrewarmState>>({});
  const inFlightRef = useRef<Set<string>>(new Set());
  const projectIdsRef = useRef<Set<string>>(new Set());

  const updateLab = useCallback((labId: string, patch: Partial<LabPrewarmState>) => {
    setPrewarmByLabId((prev) => {
      const base: LabPrewarmState = prev[labId] ?? {
        labId,
        phase: 'idle',
        readyNodes: 0,
        totalNodes: 0,
      };
      return {
        ...prev,
        [labId]: { ...base, ...patch },
      };
    });
  }, []);

  const startPrewarm = useCallback(
    async (
      topology: GoldenTopology,
      lab: TroubleshootingLabDefinition,
      brokenConfigs: Record<string, string>
    ): Promise<LabPrewarmState | null> => {
      if (!bridge.isInstalled || inFlightRef.current.has(lab.id)) {
        return null;
      }

      const existing = prewarmByLabId[lab.id];
      if (existing?.phase === 'ready' && existing.projectId) {
        return existing;
      }

      inFlightRef.current.add(lab.id);
      const manifest = adaptTroubleshootingLabToGns3Manifest(topology, lab, brokenConfigs);
      updateLab(lab.id, {
        phase: 'deploying',
        readyNodes: 0,
        totalNodes: manifest.nodes.length,
        error: undefined,
      });

      try {
        const status = await bridge.checkConnection();
        if (!status.connected) {
          throw new Error(status.error || 'GNS3 server is offline or unreachable.');
        }

        const rawTemplates = await bridge.listTemplates();
        const overrides = loadUserOverrides();
        const classified = rawTemplates.map((t) => classifyTemplate(t, overrides));
        const byId = new Map(rawTemplates.map((t) => [t.templateId, t]));
        const templateMap: Record<string, string> = {};

        for (const node of manifest.nodes) {
          const best = suggestBestTemplateForNode(node, classified, overrides.roleDefaults);
          if (!best) {
            throw new Error(`No compatible GNS3 template found for ${node.label}.`);
          }
          templateMap[node.id] = best.template.templateId;
        }

        const { transform, drawings } = buildDrawingsForManifest(manifest);
        const deployRes = await bridge.deployLab({
          labId: manifest.labId,
          labName: `TS-Exam: ${manifest.title}`,
          mode: 'exam',
          autoStart: true,
          openTarget: 'web-ui',
          showInterfaceLabels: true,
          nodes: manifest.nodes.map((node) => {
            const tmplId = templateMap[node.id];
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
          drawings,
        });

        projectIdsRef.current.add(deployRes.projectId);
        updateLab(lab.id, {
          phase: 'booting',
          projectId: deployRes.projectId,
          webUiUrl: deployRes.webUiUrl,
          nodes: deployRes.nodes,
          interfaceMap: deployRes.interfaceMap,
        });

        const probeSpecs: ProbeNodeSpec[] = [];
        for (const node of manifest.nodes) {
          const deployed = deployRes.nodes[node.id];
          if (!deployed) continue;
          const portOrdinals: Record<string, { index: number; linkType: 'ethernet' | 'serial' }> = {};
          deployed.ports.forEach((p, idx) => {
            portOrdinals[p.portKey] = {
              index: p.ordinalIndex ?? idx,
              linkType: p.linkType === 'serial' ? 'serial' : 'ethernet',
            };
          });
          probeSpecs.push({
            logicalId: node.id,
            gns3NodeId: deployed.gns3NodeId,
            driver: node.driver ?? deployed.driverHint ?? 'cisco-ios',
            portOrdinals,
          });
        }

        const probeRes = await bridge.probeNodes({
          projectId: deployRes.projectId,
          nodes: probeSpecs,
          autoStart: true,
          bootTimeoutMs: 180_000,
        });

        const readyNodes = Object.values(probeRes.nodes).filter(
          (p) => p.state === 'ready'
        ).length;

        const resolvedMap: Record<string, string> = {
          ...deployRes.interfaceMap,
          ...probeRes.osInterfaceMap,
        };

        updateLab(lab.id, {
          phase: 'configuring',
          readyNodes,
          interfaceMap: resolvedMap,
        });

        const pushSpecs: PushConfigNodeSpec[] = [];
        for (const node of manifest.nodes) {
          const deployed = deployRes.nodes[node.id];
          const probe = probeRes.nodes[node.id];
          if (!deployed || !node.baseConfigTemplate || probe?.state === 'boot_error') continue;
          const rendered = renderConfigTemplate(node.baseConfigTemplate, node.id, resolvedMap);
          const adapted = adaptConfigLinesForDialect(rendered, probe?.dialect ?? 'cisco-ios-15');
          const driver: ConsoleDriverType = node.driver ?? deployed.driverHint ?? 'cisco-ios';
          pushSpecs.push({
            logicalId: node.id,
            gns3NodeId: deployed.gns3NodeId,
            driver,
            lines: adapted.lines,
            saveConfig: false,
          });
        }

        if (pushSpecs.length > 0) {
          await bridge.pushConfig({
            projectId: deployRes.projectId,
            nodes: pushSpecs,
            bootTimeoutMs: 120_000,
          });
        }

        const finalState: LabPrewarmState = {
          labId: lab.id,
          phase: 'ready',
          readyNodes: manifest.nodes.length,
          totalNodes: manifest.nodes.length,
          projectId: deployRes.projectId,
          webUiUrl: deployRes.webUiUrl,
          nodes: deployRes.nodes,
          interfaceMap: resolvedMap,
        };
        updateLab(lab.id, finalState);
        return finalState;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'GNS3 pre-warm failed.';
        updateLab(lab.id, { phase: 'error', error: message });
        return null;
      } finally {
        inFlightRef.current.delete(lab.id);
      }
    },
    [bridge, prewarmByLabId, updateLab]
  );

  const openInGns3 = useCallback(
    async (
      topology: GoldenTopology,
      lab: TroubleshootingLabDefinition,
      brokenConfigs: Record<string, string>
    ) => {
      const existing = prewarmByLabId[lab.id];
      if (existing?.webUiUrl) {
        await bridge.openProjectTab(existing.webUiUrl);
        return;
      }
      const started = await startPrewarm(topology, lab, brokenConfigs);
      if (started?.webUiUrl) {
        await bridge.openProjectTab(started.webUiUrl);
      }
    },
    [bridge, prewarmByLabId, startPrewarm]
  );

  const gradeInGns3 = useCallback(
    async (
      topology: GoldenTopology,
      lab: TroubleshootingLabDefinition,
      brokenConfigs: Record<string, string>
    ): Promise<TroubleshootingLabGradeResult> => {
      const state = prewarmByLabId[lab.id];
      if (!state?.projectId || !state.nodes) {
        throw new Error('Live GNS3 lab is not deployed yet.');
      }

      const gradeNodes: GradeNodeSpec[] = topology.devices
        .filter((d) => Boolean(state.nodes?.[d.id]))
        .map((d) => {
          const deployed = state.nodes![d.id];
          return {
            logicalId: d.id,
            gns3NodeId: deployed.gns3NodeId,
            driver: deployed.driverHint ?? 'cisco-ios',
            commands: ['show running-config'],
          };
        });

      const res = await bridge.gradeLab({
        projectId: state.projectId,
        labId: lab.id,
        nodes: gradeNodes,
      });

      const configsByDevice: Record<string, ConfigModel> = {};
      const configDiffByDevice: TroubleshootingLabGradeResult['configDiffByDevice'] = {};

      for (const dev of topology.devices) {
        const liveRun =
          res.outputsByNode[dev.id]?.['show running-config'] ??
          brokenConfigs[dev.id] ??
          dev.goldenConfig;
        configsByDevice[dev.id] = parseRunningConfig(liveRun);
        const diff = computeConfigDiff(brokenConfigs[dev.id] ?? dev.goldenConfig, liveRun);
        if (diff.length > 0) configDiffByDevice[dev.id] = diff;
      }

      const faultResults = lab.faults.map((fault) => ({
        faultId: fault.id,
        title: fault.title,
        topicId: fault.topicId,
        deviceIds: fault.deviceIds,
        resolved: evaluateConfigAssertion(fault.resolutionChecks, configsByDevice),
        rootCause: fault.rootCause,
        verificationCommand: fault.verificationCommand,
        verificationDeviceId: fault.verificationDeviceId,
        debriefExplanation: fault.debriefExplanation,
        fixCommands: fault.fixCommands,
      }));

      const constraintResults = (lab.constraintChecks ?? []).map((c) => ({
        constraintId: c.id,
        description: c.description,
        violated: evaluateConfigAssertion(c.violationCheck, configsByDevice),
        penaltyMode: c.penaltyMode ?? 'fail-lab',
      }));

      const resolvedFaultCount = faultResults.filter((f) => f.resolved).length;
      const totalFaultCount = faultResults.length;
      const violatedList = constraintResults.filter((c) => c.violated);
      let scorePercent =
        totalFaultCount > 0 ? Math.round((resolvedFaultCount / totalFaultCount) * 100) : 0;

      if (violatedList.some((c) => c.penaltyMode === 'fail-lab')) {
        scorePercent = Math.min(scorePercent, 40);
      } else if (violatedList.some((c) => c.penaltyMode === 'deduct-half')) {
        scorePercent = Math.round(scorePercent * 0.5);
      }

      return {
        labId: lab.id,
        title: lab.title,
        scorePercent,
        passed: resolvedFaultCount === totalFaultCount && violatedList.length === 0,
        resolvedFaultCount,
        totalFaultCount,
        violatedConstraints: violatedList.length,
        faultResults,
        constraintResults,
        configDiffByDevice,
      };
    },
    [bridge, prewarmByLabId]
  );

  const cleanupAll = useCallback(async () => {
    const ids = Array.from(projectIdsRef.current);
    projectIdsRef.current.clear();
    await Promise.allSettled(ids.map((id) => bridge.teardownLab(id)));
    setPrewarmByLabId({});
  }, [bridge]);

  return {
    isBridgeInstalled: bridge.isInstalled,
    prewarmByLabId,
    startPrewarm,
    openInGns3,
    gradeInGns3,
    cleanupAll,
  };
}
