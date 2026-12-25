export const BRIDGE_CHANNEL = 'certopology-gns3-bridge' as const;
export const PORT_NAME = 'certopology-lab-session' as const;
export const PROTOCOL_VERSION = '0.1.0' as const;

export const ALLOWED_ORIGINS = [
  'https://certopology.cloud.run',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
] as const;

// --- Domain DTOs ---

export interface Gns3ConnectionStatus {
  connected: boolean;
  serverUrl: string;
  apiVersion: 'v2' | 'v3' | null;
  gns3Version?: string;
  error?: string;
}

export interface Gns3TemplateSummary {
  templateId: string;
  name: string;
  templateType: string;
  category: string;
  detectedRole?: 'l3-router' | 'l2-switch' | 'host' | 'firewall' | 'unknown';
  portNameFormat?: string;
  firstPortName?: string;
}

export interface DeployLabPayload {
  labId: string;
  labName: string;
  mode: 'study' | 'exam';
  manifest: Record<string, unknown>;
}

export interface DeployLabResult {
  projectId: string;
  interfaceMap: Record<string, string>;
}

export interface GradeLabPayload {
  projectId: string;
  labId: string;
  commandsByNode: Record<string, string[]>;
}

export interface GradeLabResult {
  projectId: string;
  collectedAt: string;
  outputsByNode: Record<string, Record<string, string>>;
}

export interface ProgressEvent {
  requestId: string;
  stage: 'connecting' | 'creating_project' | 'spawning_nodes' | 'wiring_links' | 'pushing_config' | 'grading' | 'done';
  message: string;
  percent?: number;
}

// --- Request / Response Map ---

export interface BridgeActionMap {
  GET_STATUS: { req: undefined; res: Gns3ConnectionStatus };
  LIST_TEMPLATES: { req: undefined; res: Gns3TemplateSummary[] };
  DEPLOY_LAB: { req: DeployLabPayload; res: DeployLabResult };
  GRADE_LAB: { req: GradeLabPayload; res: GradeLabResult };
  TEARDOWN_LAB: { req: { projectId: string }; res: { deleted: boolean } };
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
