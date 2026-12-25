import { getAllowedOrigins } from './origins';

export const BRIDGE_CHANNEL = 'certopology-gns3-bridge' as const;
export const PORT_NAME = 'certopology-lab-session' as const;
export const BRIDGE_PROTOCOL_VERSION = 4;
export const MIN_SUPPORTED_PROTOCOL_VERSION = 4;
export const PROTOCOL_VERSION = '0.4.0' as const;

export const ALLOWED_ORIGINS: string[] = getAllowedOrigins(
  process.env.NODE_ENV === 'development',
);

// --- Domain DTOs ---

export interface Gns3ConnectionStatus {
  connected: boolean;
  serverUrl: string;
  apiVersion: 'v2' | 'v3' | null;
  gns3Version?: string;
  error?: string;
  errorCode?: string;
  protocolVersion?: number;
  extensionVersion?: string;
}

export interface Gns3TemplateSummary {
  templateId: string;
  name: string;
  templateType: string;
  category: string;
  computeId?: string;
  imageFilename?: string;
  platform?: string;
  ram?: number;
  adapters?: number;
  consoleType?: string;
  portNameFormat?: string;
  firstPortName?: string;
  symbol?: string;
}

export interface DeployNodeSpec {
  id: string;
  name: string;
  templateId: string;
  computeId?: string;
  x: number;
  y: number;
}

export interface DeployLinkSpec {
  id?: string;
  linkType?: 'ethernet' | 'serial';
  a: { nodeId: string; portKey: string };
  b: { nodeId: string; portKey: string };
}

export interface DeployDrawingSpec {
  svg: string;
  x: number;
  y: number;
  z: number;
  locked?: boolean;
}

export type Gns3OpenTarget = 'native-gui' | 'web-ui' | 'both';
export type ConsoleDriverType = 'cisco-ios' | 'vpcs' | 'linux' | 'frr';

export type NodeBootState =
  | 'stopped'
  | 'starting'
  | 'booting'
  | 'probing'
  | 'ready'
  | 'boot_error';

export type OsDialect =
  | 'cisco-ios-12'
  | 'cisco-ios-15'
  | 'cisco-ios-15-l2'
  | 'cisco-ios-xe'
  | 'cisco-nxos'
  | 'frr'
  | 'linux'
  | 'vpcs'
  | 'unknown';

export type BootErrorCode =
  | 'GRUB_STUCK'
  | 'ROMMON_STUCK'
  | 'KERNEL_PANIC'
  | 'IOU_LICENSE'
  | 'BOOT_TIMEOUT'
  | 'WS_ERROR'
  | 'UNKNOWN_BOOT_ERROR';

export interface DiscoveredOsInterface {
  name: string;
  medium: 'ethernet' | 'serial' | 'mgmt';
  status?: string;
}

export interface NodeBootProbeInfo {
  logicalId: string;
  gns3NodeId: string;
  state: NodeBootState;
  lastOutputSnippet?: string;
  errorCode?: BootErrorCode;
  errorDetail?: string;
  dialect?: OsDialect;
  osVersion?: string;
  osInterfaces?: DiscoveredOsInterface[];
  resolvedPortMap?: Record<string, string>;
  checkedAt: string;
}

export interface DeployLabPayload {
  labId: string;
  labName: string;
  mode: 'study' | 'exam';
  autoStart?: boolean;
  openTarget?: Gns3OpenTarget;
  showInterfaceLabels?: boolean;
  nodes: DeployNodeSpec[];
  links: DeployLinkSpec[];
  drawings?: DeployDrawingSpec[];
}

export interface DeployedPortInfo {
  portKey: string;
  name: string;
  shortName: string;
  adapterNumber: number;
  portNumber: number;
  linkType: string;
  /** 0-based physical index among all ports of this linkType on the node */
  ordinalIndex?: number;
}

export interface DeployedNodeInfo {
  logicalId: string;
  gns3NodeId: string;
  name: string;
  nodeType?: string;
  driverHint?: ConsoleDriverType;
  consolePort?: number;
  consoleHost?: string;
  consoleType?: string;
  ports: DeployedPortInfo[];
  totalPhysicalPorts?: Array<{
    adapterNumber: number;
    portNumber: number;
    linkType: string;
    name: string;
  }>;
}

export interface DeployLabResult {
  projectId: string;
  projectName: string;
  projectPath?: string;
  projectFilename?: string;
  nodes: Record<string, DeployedNodeInfo>;
  interfaceMap: Record<string, string>;
  started: boolean;
  webUiUrl?: string;
  openTargetUsed?: Gns3OpenTarget;
  drawingIds?: string[];
}

// --- Project Management & Baseline Rollback DTOs ---

export interface Gns3ProjectSummary {
  projectId: string;
  name: string;
  status: 'opened' | 'closed';
  path?: string;
  filename?: string;
  isCertopology: boolean;
  nodeCount?: number;
  runningNodeCount?: number;
  webUiUrl: string;
}

export type BaselineMethod = 'configure-replace' | 'snapshot' | 'hybrid' | 'none';

export interface BaselineNodeSaveReport {
  ok: boolean;
  method: 'configure-replace' | 'snapshot' | 'none';
  filesystem?: string;
  filePath?: string;
  error?: string;
}

export interface SaveBaselinePayload {
  projectId: string;
  nodes: Array<{
    logicalId: string;
    gns3NodeId: string;
    driver: ConsoleDriverType;
    dialect?: OsDialect;
  }>;
  snapshotName?: string;
}

export interface SaveBaselineResult {
  projectId: string;
  method: BaselineMethod;
  snapshotId?: string;
  savedAt: string;
  savedByNode: Record<string, BaselineNodeSaveReport>;
}

export interface RestoreBaselinePayload {
  projectId: string;
  method: BaselineMethod;
  snapshotId?: string;
  nodes?: Array<{
    logicalId: string;
    gns3NodeId: string;
    driver: ConsoleDriverType;
    filePath?: string;
  }>;
}

export interface RestoreBaselineResult {
  projectId: string;
  restored: boolean;
  restoredByNode: Record<string, { ok: boolean; error?: string }>;
  error?: string;
}

// --- Boot Probe & Console DTOs ---

export interface ProbeNodeSpec {
  logicalId: string;
  gns3NodeId: string;
  driver: ConsoleDriverType;
  portOrdinals: Record<string, { index: number; linkType: 'ethernet' | 'serial' }>;
}

export interface ProbeNodesPayload {
  projectId: string;
  nodes: ProbeNodeSpec[];
  autoStart?: boolean;
  bootTimeoutMs?: number;
}

export interface ProbeNodesResult {
  projectId: string;
  nodes: Record<string, NodeBootProbeInfo>;
  osInterfaceMap: Record<string, string>;
}

export interface PushConfigNodeSpec {
  logicalId: string;
  gns3NodeId: string;
  driver: ConsoleDriverType;
  lines: string[];
  saveConfig?: boolean;
}

export interface PushConfigPayload {
  projectId: string;
  nodes: PushConfigNodeSpec[];
  bootTimeoutMs?: number;
}

export interface NodeConfigPushReport {
  logicalId: string;
  ok: boolean;
  appliedLines: number;
  warnings: Array<{ line: string; error: string }>;
  error?: string;
}

export interface PushConfigResult {
  projectId: string;
  nodes: Record<string, NodeConfigPushReport>;
}

export interface GradeNodeSpec {
  logicalId: string;
  gns3NodeId: string;
  driver: ConsoleDriverType;
  commands: string[];
}

export interface GradeLabPayload {
  projectId: string;
  labId: string;
  nodes: GradeNodeSpec[];
}

export interface GradeLabResult {
  projectId: string;
  collectedAt: string;
  outputsByNode: Record<string, Record<string, string>>;
  errorsByNode?: Record<string, string>;
}

export interface ProgressEvent {
  requestId: string;
  stage:
    | 'connecting'
    | 'creating_project'
    | 'spawning_nodes'
    | 'wiring_links'
    | 'pushing_config'
    | 'grading'
    | 'done';
  message: string;
  percent?: number;
  nodeStatus?: NodeBootProbeInfo;
}

// --- Request / Response Map ---

export interface BridgeActionMap {
  GET_STATUS: { req: undefined; res: Gns3ConnectionStatus };
  LIST_TEMPLATES: { req: undefined; res: Gns3TemplateSummary[] };
  DEPLOY_LAB: { req: DeployLabPayload; res: DeployLabResult };
  PROBE_NODES: { req: ProbeNodesPayload; res: ProbeNodesResult };
  RELOAD_NODE: { req: { projectId: string; gns3NodeId: string }; res: { reloaded: boolean } };
  PUSH_CONFIG: { req: PushConfigPayload; res: PushConfigResult };
  GRADE_LAB: { req: GradeLabPayload; res: GradeLabResult };
  TEARDOWN_LAB: { req: { projectId: string }; res: { deleted: boolean } };
  OPEN_PROJECT_TAB: { req: { url: string }; res: { opened: boolean } };
  CHECK_PROJECT: { req: { projectId: string }; res: { exists: boolean; status?: string } };
  SYNC_DRAWINGS: {
    req: {
      projectId: string;
      previousDrawingIds?: string[];
      drawings: DeployDrawingSpec[];
    };
    res: { drawingIds: string[] };
  };
  LIST_PROJECTS: {
    req: { certopologyOnly?: boolean };
    res: { projects: Gns3ProjectSummary[] };
  };
  SET_PROJECT_NODES_STATE: {
    req: { projectId: string; action: 'start' | 'stop' | 'close' };
    res: { ok: boolean; status?: string };
  };
  BULK_TEARDOWN_LABS: {
    req: { projectIds: string[] };
    res: {
      deleted: string[];
      failed: Array<{ projectId: string; error: string }>;
    };
  };
  SAVE_BASELINE: { req: SaveBaselinePayload; res: SaveBaselineResult };
  RESTORE_BASELINE: { req: RestoreBaselinePayload; res: RestoreBaselineResult };
}

export type BridgeAction = keyof BridgeActionMap;

// --- Wire Envelopes ---

export type PageToExtMessage<A extends BridgeAction = BridgeAction> =
  | {
      channel: typeof BRIDGE_CHANNEL;
      direction: 'page-to-ext';
      kind: 'DISCOVER';
    }
  | {
      channel: typeof BRIDGE_CHANNEL;
      direction: 'page-to-ext';
      kind: 'REQUEST';
      requestId: string;
      action: A;
      payload: BridgeActionMap[A]['req'];
    };

export type ExtToPageMessage<A extends BridgeAction = BridgeAction> =
  | {
      channel: typeof BRIDGE_CHANNEL;
      direction: 'ext-to-page';
      kind: 'READY';
      version: string;
      protocolVersion?: number;
      extensionVersion?: string;
    }
  | {
      channel: typeof BRIDGE_CHANNEL;
      direction: 'ext-to-page';
      kind: 'PROGRESS';
      event: ProgressEvent;
    }
  | {
      channel: typeof BRIDGE_CHANNEL;
      direction: 'ext-to-page';
      kind: 'RESPONSE';
      requestId: string;
      ok: true;
      data: BridgeActionMap[A]['res'];
    }
  | {
      channel: typeof BRIDGE_CHANNEL;
      direction: 'ext-to-page';
      kind: 'RESPONSE';
      requestId: string;
      ok: false;
      error: { code: string; message: string };
    };

// Internal Port frames (content script <-> background script)
export type PortRequestMessage<A extends BridgeAction = BridgeAction> = {
  kind: 'REQUEST';
  requestId: string;
  action: A;
  payload: BridgeActionMap[A]['req'];
};

export type PortResponseMessage =
  | { kind: 'PROGRESS'; event: ProgressEvent }
  | { kind: 'RESPONSE'; requestId: string; ok: true; data: unknown }
  | { kind: 'RESPONSE'; requestId: string; ok: false; error: { code: string; message: string } };
