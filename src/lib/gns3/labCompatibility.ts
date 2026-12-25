import { CAPABILITY_META, type DeviceCapability } from './capabilities';
import { DEVICE_PROFILES } from './deviceProfiles';
import type { LabManifest, LabManifestNode } from './labManifest';
import type { ClassifiedTemplate } from './templateClassifier';

export type CompatibilityVerdict = 'compatible' | 'partial' | 'incompatible';

export interface NodeCompatibilityResult {
  nodeId: string;
  nodeLabel: string;
  assignedTemplate: ClassifiedTemplate | null;
  verdict: CompatibilityVerdict;
  missingRequired: DeviceCapability[];
  unknownRequired: DeviceCapability[];
  partialRequired: DeviceCapability[];
  missingOptional: DeviceCapability[];
  insufficientPorts: boolean;
  recommendedProfiles: string[];
  summary: string;
}

export interface LabCompatibilityReport {
  verdict: CompatibilityVerdict;
  nodeResults: Record<string, NodeCompatibilityResult>;
  issues: string[];
  warnings: string[];
}

export function findRecommendedProfiles(node: LabManifestNode): string[] {
  return DEVICE_PROFILES.filter((profile) => {
    if (profile.id === 'unknown-generic') return false;
    return node.requiredCapabilities.every(
      (cap) => profile.capabilities[cap] === 'supported',
    );
  }).map((p) => p.name);
}

function capLabels(caps: DeviceCapability[]): string {
  return caps.map((c) => CAPABILITY_META[c]?.label ?? c).join(', ');
}

export function evaluateLabCompatibility(
  manifest: LabManifest,
  nodeTemplateMap: Record<string, string>,
  classifiedTemplates: ClassifiedTemplate[],
): LabCompatibilityReport {
  const byTemplateId = new Map(
    classifiedTemplates.map((ct) => [ct.template.templateId, ct]),
  );

  const nodeResults: Record<string, NodeCompatibilityResult> = {};
  const issues: string[] = [];
  const warnings: string[] = [];

  for (const node of manifest.nodes) {
    const templateId = nodeTemplateMap[node.id];
    const assigned = templateId ? byTemplateId.get(templateId) ?? null : null;
    const recommendedProfiles = findRecommendedProfiles(node);

    if (!assigned) {
      const msg = `${node.label}: No local GNS3 template selected.${
        recommendedProfiles.length > 0
          ? ` Recommended: ${recommendedProfiles.slice(0, 3).join(', ')}.`
          : ''
      }`;
      issues.push(msg);
      nodeResults[node.id] = {
        nodeId: node.id,
        nodeLabel: node.label,
        assignedTemplate: null,
        verdict: 'incompatible',
        missingRequired: [...node.requiredCapabilities],
        unknownRequired: [],
        partialRequired: [],
        missingOptional: [...(node.optionalCapabilities ?? [])],
        insufficientPorts: false,
        recommendedProfiles,
        summary: msg,
      };
      continue;
    }

    const missingRequired: DeviceCapability[] = [];
    const unknownRequired: DeviceCapability[] = [];
    const partialRequired: DeviceCapability[] = [];
    const missingOptional: DeviceCapability[] = [];

    for (const cap of node.requiredCapabilities) {
      const lvl = assigned.capabilities[cap];
      if (lvl === 'unsupported') missingRequired.push(cap);
      else if (lvl === 'unknown') unknownRequired.push(cap);
      else if (lvl === 'partial') partialRequired.push(cap);
    }

    for (const cap of node.optionalCapabilities ?? []) {
      const lvl = assigned.capabilities[cap];
      if (lvl === 'unsupported' || lvl === 'partial') {
        missingOptional.push(cap);
      }
    }

    const insufficientPorts =
      assigned.template.adapters !== undefined &&
      assigned.template.adapters < node.minPorts;

    let verdict: CompatibilityVerdict = 'compatible';
    const parts: string[] = [];

    if (missingRequired.length > 0 || insufficientPorts) {
      verdict = 'incompatible';
      if (missingRequired.length > 0) {
        parts.push(
          `${node.label} (${assigned.profileName}) does not support ${capLabels(missingRequired)}.`,
        );
      }
      if (insufficientPorts) {
        parts.push(
          `${node.label} needs ${node.minPorts} ports, but "${assigned.template.name}" has ${assigned.template.adapters}.`,
        );
      }
      if (recommendedProfiles.length > 0) {
        parts.push(
          `Install or map ${recommendedProfiles.slice(0, 3).join(', ')} to complete the full lab.`,
        );
      }
      issues.push(parts.join(' '));
    } else if (
      unknownRequired.length > 0 ||
      partialRequired.length > 0 ||
      missingOptional.length > 0
    ) {
      verdict = 'partial';
      if (unknownRequired.length > 0) {
        parts.push(
          `${node.label} (${assigned.profileName}) has unverified support for ${capLabels(unknownRequired)} — override its profile to confirm.`,
        );
      }
      if (partialRequired.length > 0) {
        parts.push(
          `${node.label} (${assigned.profileName}) has partial support for ${capLabels(partialRequired)}.`,
        );
      }
      if (missingOptional.length > 0) {
        parts.push(
          `${node.label}: optional feature(s) ${capLabels(missingOptional)} are limited or unsupported.`,
        );
      }
      warnings.push(parts.join(' '));
    } else {
      parts.push(`${node.label} (${assigned.profileName}) meets all lab requirements.`);
    }

    nodeResults[node.id] = {
      nodeId: node.id,
      nodeLabel: node.label,
      assignedTemplate: assigned,
      verdict,
      missingRequired,
      unknownRequired,
      partialRequired,
      missingOptional,
      insufficientPorts,
      recommendedProfiles,
      summary: parts.join(' '),
    };
  }

  let verdict: CompatibilityVerdict = 'compatible';
  if (issues.length > 0) verdict = 'incompatible';
  else if (warnings.length > 0) verdict = 'partial';

  return { verdict, nodeResults, issues, warnings };
}
