import type { DeviceCapability, DeviceRole, SupportLevel } from './capabilities';

export interface TemplateOverrideEntry {
  profileId?: string;
  capabilities?: Partial<Record<DeviceCapability, SupportLevel>>;
}

export interface Gns3UserOverrides {
  templates: Record<string, TemplateOverrideEntry>;
  roleDefaults: Partial<Record<DeviceRole, string>>;
}

const OVERRIDES_STORAGE_KEY = 'certopology_gns3_overrides_v1';

const EMPTY_OVERRIDES: Gns3UserOverrides = {
  templates: {},
  roleDefaults: {},
};

export function loadUserOverrides(): Gns3UserOverrides {
  if (typeof window === 'undefined') return EMPTY_OVERRIDES;
  try {
    const raw = window.localStorage.getItem(OVERRIDES_STORAGE_KEY);
    if (!raw) return EMPTY_OVERRIDES;
    const parsed = JSON.parse(raw) as Partial<Gns3UserOverrides>;
    return {
      templates: parsed.templates ?? {},
      roleDefaults: parsed.roleDefaults ?? {},
    };
  } catch {
    return EMPTY_OVERRIDES;
  }
}

export function saveUserOverrides(next: Gns3UserOverrides): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

export function setTemplateProfileOverride(
  current: Gns3UserOverrides,
  templateId: string,
  profileId: string | undefined,
): Gns3UserOverrides {
  const nextTemplates = { ...current.templates };
  const existing = nextTemplates[templateId] ?? {};

  if (!profileId) {
    const rest = { ...existing };
    delete rest.profileId;
    if (!rest.capabilities || Object.keys(rest.capabilities).length === 0) {
      delete nextTemplates[templateId];
    } else {
      nextTemplates[templateId] = rest;
    }
  } else {
    nextTemplates[templateId] = { ...existing, profileId };
  }

  const next: Gns3UserOverrides = { ...current, templates: nextTemplates };
  saveUserOverrides(next);
  return next;
}
