import type { Gns3TemplateSummary } from './protocol';
import type {
  CapabilityMatrix,
  CapabilitySource,
  DeviceRole,
} from './capabilities';
import { DEVICE_PROFILES, DEVICE_PROFILE_BY_ID } from './deviceProfiles';
import type { Gns3UserOverrides } from './overridesStorage';
import type { LabManifestNode } from './labManifest';

export interface ClassifiedTemplate {
  template: Gns3TemplateSummary;
  profileId: string;
  profileName: string;
  role: DeviceRole;
  confidence: 'high' | 'medium' | 'unknown';
  capabilitySource: CapabilitySource;
  capabilities: CapabilityMatrix;
  notes: string;
}

function inferFallbackRole(category: string): DeviceRole {
  switch (category.toLowerCase()) {
    case 'router':
      return 'l3-router';
    case 'switch':
      return 'l2-switch';
    case 'guest':
      return 'host';
    case 'firewall':
    case 'security_device':
      return 'firewall';
    default:
      return 'unknown';
  }
}

export function classifyTemplate(
  template: Gns3TemplateSummary,
  overrides?: Gns3UserOverrides,
): ClassifiedTemplate {
  const userEntry = overrides?.templates[template.templateId];

  // 1. Check user profile override first
  if (userEntry?.profileId) {
    const profile = DEVICE_PROFILE_BY_ID.get(userEntry.profileId);
    if (profile) {
      const capabilities: CapabilityMatrix = {
        ...profile.capabilities,
        ...(userEntry.capabilities ?? {}),
      };
      return {
        template,
        profileId: profile.id,
        profileName: profile.name,
        role: profile.role === 'unknown' ? inferFallbackRole(template.category) : profile.role,
        confidence: 'high',
        capabilitySource: 'user_override',
        capabilities,
        notes: profile.notes,
      };
    }
  }

  // 2. Ordered fingerprint matching
  let matchedProfile = DEVICE_PROFILE_BY_ID.get('unknown-generic')!;
  let confidence: 'high' | 'medium' | 'unknown' = 'unknown';

  for (const profile of DEVICE_PROFILES) {
    if (profile.id === 'unknown-generic') continue;
    const hit = profile.match(template);
    if (hit) {
      matchedProfile = profile;
      confidence = hit;
      break;
    }
  }

  const hasCapOverride =
    userEntry?.capabilities && Object.keys(userEntry.capabilities).length > 0;

  const capabilities: CapabilityMatrix = hasCapOverride
    ? { ...matchedProfile.capabilities, ...userEntry.capabilities }
    : { ...matchedProfile.capabilities };

  return {
    template,
    profileId: matchedProfile.id,
    profileName: matchedProfile.name,
    role:
      matchedProfile.role === 'unknown'
        ? inferFallbackRole(template.category)
        : matchedProfile.role,
    confidence,
    capabilitySource: hasCapOverride ? 'user_override' : 'fingerprint',
    capabilities,
    notes: matchedProfile.notes,
  };
}

function scoreTemplateForNode(
  nodeReq: LabManifestNode,
  classified: ClassifiedTemplate,
  savedRoleDefaultId?: string,
): number {
  let score = 0;

  // Required capabilities check
  let supportedReq = 0;
  let partialReq = 0;
  let unsupportedReq = 0;
  for (const cap of nodeReq.requiredCapabilities) {
    const lvl = classified.capabilities[cap];
    if (lvl === 'supported') supportedReq += 1;
    else if (lvl === 'partial') partialReq += 1;
    else if (lvl === 'unsupported') unsupportedReq += 1;
  }

  const reqCount = nodeReq.requiredCapabilities.length;
  if (unsupportedReq === 0 && partialReq === 0 && supportedReq === reqCount) {
    score += 1000;
  } else if (unsupportedReq === 0) {
    score += 500 + supportedReq * 30 + partialReq * 10;
  } else {
    score -= unsupportedReq * 200;
  }

  // Port count check
  if (
    classified.template.adapters !== undefined &&
    classified.template.adapters < nodeReq.minPorts
  ) {
    score -= 300;
  }

  // Optional capabilities bonus
  for (const cap of nodeReq.optionalCapabilities ?? []) {
    if (classified.capabilities[cap] === 'supported') score += 20;
    else if (classified.capabilities[cap] === 'partial') score += 5;
  }

  // Role alignment
  if (classified.role === nodeReq.role) {
    score += 80;
  } else if (
    (nodeReq.role === 'l2-switch' && classified.role === 'l3-switch') ||
    (nodeReq.role === 'l3-switch' && classified.role === 'l2-switch')
  ) {
    score += 40;
  }

  // Saved default preference
  if (savedRoleDefaultId && classified.template.templateId === savedRoleDefaultId) {
    score += 50;
  }

  // Higher confidence tie-breaker
  if (classified.confidence === 'high') score += 15;
  else if (classified.confidence === 'medium') score += 5;

  return score;
}

export function suggestBestTemplateForNode(
  nodeReq: LabManifestNode,
  classifiedTemplates: ClassifiedTemplate[],
  savedRoleDefaults?: Partial<Record<DeviceRole, string>>,
): ClassifiedTemplate | null {
  if (classifiedTemplates.length === 0) return null;

  const savedId = savedRoleDefaults?.[nodeReq.role];
  const ranked = [...classifiedTemplates].sort(
    (a, b) =>
      scoreTemplateForNode(nodeReq, b, savedId) - scoreTemplateForNode(nodeReq, a, savedId),
  );
  return ranked[0] ?? null;
}

export function sortTemplatesForNode(
  nodeReq: LabManifestNode,
  classifiedTemplates: ClassifiedTemplate[],
  savedRoleDefaults?: Partial<Record<DeviceRole, string>>,
): ClassifiedTemplate[] {
  const savedId = savedRoleDefaults?.[nodeReq.role];
  return [...classifiedTemplates].sort(
    (a, b) =>
      scoreTemplateForNode(nodeReq, b, savedId) - scoreTemplateForNode(nodeReq, a, savedId),
  );
}
