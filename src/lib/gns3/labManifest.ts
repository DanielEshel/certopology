import type { DeviceCapability, DeviceRole } from './capabilities';
import type { ConsoleDriverType } from './protocol';

export interface LabManifestZone {
  id: string;
  label: string;
  color?: string; // hex color, e.g. "#2563eb"
  labelPosition?: 'top-left' | 'bottom-left' | 'top-right' | 'bottom-right';
  nodeIds?: string[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

export interface LabManifestObjective {
  id: string;
  title: string;
  nodeId: string;
  command: string;
  assertion: {
    type: 'contains' | 'regex' | 'notContains' | 'pingSuccess';
    value?: string;
    flags?: string;
  };
}

export interface LabManifestNode {
  id: string;
  label: string;
  subtitle?: string;
  role: DeviceRole;
  driver?: ConsoleDriverType;
  x: number;
  y: number;
  minPorts: number;
  requiredCapabilities: DeviceCapability[];
  optionalCapabilities?: DeviceCapability[];
  baseConfigTemplate?: string;
  /** Optional map of portKey (e.g. "p0") -> original web topology logical interface name (e.g. "GigabitEthernet1") */
  logicalPortNames?: Record<string, string>;
}

export interface LabManifestLink {
  id: string;
  linkType?: 'ethernet' | 'serial';
  protocolLabel?: string;
  subnetLabel?: string;
  aIpLabel?: string;
  bIpLabel?: string;
  a: { nodeId: string; portKey: string };
  b: { nodeId: string; portKey: string };
}

export interface LabStepMeta {
  stepIndex: number;
  label: string;
  title: string;
  description: string;
  hasConfig: boolean;
  objectiveCount: number;
}

export interface LabManifestStepDefinition {
  stepIndex: number;
  title: string;
  description: string;
  zones?: LabManifestZone[];
  linkProtocolOverrides?: Record<string, string>;
  configDeltaByNode?: Record<string, string>;
  objectives?: LabManifestObjective[];
}

export interface LabManifest {
  labId: string;
  title: string;
  titleSubtitle?: string;
  certification: 'CCNA' | 'ENCOR' | 'ENARSI';
  summary: string;
  nodes: LabManifestNode[];
  links: LabManifestLink[];
  zones?: LabManifestZone[];
  objectives?: LabManifestObjective[];
  stepIndex?: number;
  totalSteps?: number;
  stepDeltaConfigsByNode?: Record<string, string>;
  cumulativeConfigsByNode?: Record<string, string>;
  steps?: LabManifestStepDefinition[];
}
