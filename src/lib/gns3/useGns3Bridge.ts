'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BRIDGE_CHANNEL,
  type BridgeAction,
  type BridgeActionMap,
  type DeployDrawingSpec,
  type DeployLabPayload,
  type ExtToPageMessage,
  type Gns3ConnectionStatus,
  type GradeLabPayload,
  type NodeBootProbeInfo,
  type PageToExtMessage,
  type ProbeNodesPayload,
  type ProgressEvent,
  type PushConfigPayload,
  type RestoreBaselinePayload,
  type SaveBaselinePayload,
} from './protocol';
import { MIN_BRIDGE_PROTOCOL_VERSION } from './extensionConfig';

interface PendingCall {
  resolve: (value: unknown) => void;
  reject: (err: Error) => void;
  timer: number;
}

export function useGns3Bridge() {
  const [isInstalled, setIsInstalled] = useState(false);
  const [extensionVersion, setExtensionVersion] = useState<string | null>(null);
  const [protocolVersion, setProtocolVersion] = useState<number | null>(null);
  const [status, setStatus] = useState<Gns3ConnectionStatus | null>(null);
  const [progress, setProgress] = useState<ProgressEvent | null>(null);
  const [liveNodeStatuses, setLiveNodeStatuses] = useState<Record<string, NodeBootProbeInfo>>({});

  const pendingRef = useRef<Map<string, PendingCall>>(new Map());
  const retryTimersRef = useRef<number[]>([]);

  const isOutdated =
    isInstalled && (protocolVersion ?? 1) < MIN_BRIDGE_PROTOCOL_VERSION;

  const clearRetryTimers = useCallback(() => {
    while (retryTimersRef.current.length > 0) {
      const id = retryTimersRef.current.pop();
      if (id !== undefined) window.clearTimeout(id);
    }
  }, []);

  const rediscover = useCallback(() => {
    if (typeof window === 'undefined') return;
    clearRetryTimers();
    const sendDiscover = () => {
      const discover: PageToExtMessage = {
        channel: BRIDGE_CHANNEL,
        direction: 'page-to-ext',
        kind: 'DISCOVER',
      };
      window.postMessage(discover, window.location.origin);
    };
    sendDiscover();
    for (const delayMs of [300, 1000, 2500]) {
      retryTimersRef.current.push(window.setTimeout(sendDiscover, delayMs));
    }
  }, [clearRetryTimers]);

  const call = useCallback(
    <A extends BridgeAction>(
      action: A,
      payload: BridgeActionMap[A]['req'],
      timeoutMs = 15_000,
    ): Promise<BridgeActionMap[A]['res']> => {
      return new Promise((resolve, reject) => {
        const requestId = crypto.randomUUID();
        const timer = window.setTimeout(() => {
          pendingRef.current.delete(requestId);
          reject(new Error(`Extension request "${action}" timed out after ${timeoutMs}ms.`));
        }, timeoutMs);

        pendingRef.current.set(requestId, {
          resolve: resolve as (v: unknown) => void,
          reject,
          timer,
        });

        const msg: PageToExtMessage<A> = {
          channel: BRIDGE_CHANNEL,
          direction: 'page-to-ext',
          kind: 'REQUEST',
          requestId,
          action,
          payload,
        };
        window.postMessage(msg, window.location.origin);
      });
    },
    [],
  );

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window || event.origin !== window.location.origin) return;

      const msg = event.data as Partial<ExtToPageMessage> | null;
      if (!msg || msg.channel !== BRIDGE_CHANNEL || msg.direction !== 'ext-to-page') return;

      if (msg.kind === 'READY' && (msg.extensionVersion || msg.version)) {
        clearRetryTimers();
        setIsInstalled(true);
        setExtensionVersion(msg.extensionVersion ?? msg.version ?? null);
        setProtocolVersion(typeof msg.protocolVersion === 'number' ? msg.protocolVersion : 1);
        return;
      }

      if (msg.kind === 'PROGRESS' && msg.event) {
        setProgress(msg.event);
        const nodeSt = msg.event.nodeStatus;
        if (nodeSt) {
          setLiveNodeStatuses((prev) => ({
            ...prev,
            [nodeSt.logicalId]: nodeSt,
          }));
        }
        return;
      }

      if (msg.kind === 'RESPONSE' && msg.requestId) {
        const entry = pendingRef.current.get(msg.requestId);
        if (!entry) return;
        window.clearTimeout(entry.timer);
        pendingRef.current.delete(msg.requestId);

        if (msg.ok) {
          entry.resolve(msg.data);
        } else {
          const bridgeError = 'error' in msg ? msg.error : undefined;
          const err = new Error(bridgeError?.message ?? 'Extension error');
          err.name = bridgeError?.code ?? 'BRIDGE_ERROR';
          entry.reject(err);
        }
      }
    };

    window.addEventListener('message', onMessage);
    rediscover();

    return () => {
      clearRetryTimers();
      window.removeEventListener('message', onMessage);
      for (const [, entry] of pendingRef.current) {
        window.clearTimeout(entry.timer);
        entry.reject(new Error('Component unmounted'));
      }
      pendingRef.current.clear();
    };
  }, [clearRetryTimers, rediscover]);

  const checkConnection = useCallback(async () => {
    const res = await call('GET_STATUS', undefined, 5_000);
    setStatus(res);
    if (res.extensionVersion) {
      setExtensionVersion(res.extensionVersion);
    }
    if (typeof res.protocolVersion === 'number') {
      setProtocolVersion(res.protocolVersion);
    }
    return res;
  }, [call]);

  const listTemplates = useCallback(() => call('LIST_TEMPLATES', undefined, 10_000), [call]);

  const deployLab = useCallback(
    async (payload: DeployLabPayload) => {
      setProgress(null);
      return call('DEPLOY_LAB', payload, 180_000);
    },
    [call],
  );

  const gradeLab = useCallback(
    async (payload: GradeLabPayload) => {
      setProgress(null);
      return call('GRADE_LAB', payload, 120_000);
    },
    [call],
  );

  const pushConfig = useCallback(
    async (payload: PushConfigPayload) => {
      setProgress(null);
      return call('PUSH_CONFIG', payload, 240_000);
    },
    [call],
  );

  const probeNodes = useCallback(
    async (payload: ProbeNodesPayload) => {
      setProgress(null);
      return call('PROBE_NODES', payload, (payload.bootTimeoutMs ?? 120_000) + 60_000);
    },
    [call],
  );

  const reloadNode = useCallback(
    (projectId: string, gns3NodeId: string) =>
      call('RELOAD_NODE', { projectId, gns3NodeId }, 15_000),
    [call],
  );

  const checkProject = useCallback(
    (projectId: string) => call('CHECK_PROJECT', { projectId }, 10_000),
    [call],
  );

  const teardownLab = useCallback(
    (projectId: string) => call('TEARDOWN_LAB', { projectId }, 15_000),
    [call],
  );

  const openProjectTab = useCallback(
    (url: string) => call('OPEN_PROJECT_TAB', { url }, 10_000),
    [call],
  );

  const syncDrawings = useCallback(
    (req: {
      projectId: string;
      previousDrawingIds?: string[];
      drawings: DeployDrawingSpec[];
    }) => call('SYNC_DRAWINGS', req, 30_000),
    [call],
  );

  const listProjects = useCallback(
    (certopologyOnly = true) => call('LIST_PROJECTS', { certopologyOnly }, 20_000),
    [call],
  );

  const setProjectNodesState = useCallback(
    (projectId: string, action: 'start' | 'stop' | 'close') =>
      call('SET_PROJECT_NODES_STATE', { projectId, action }, 30_000),
    [call],
  );

  const bulkTeardownLabs = useCallback(
    async (projectIds: string[]) => {
      setProgress(null);
      return call('BULK_TEARDOWN_LABS', { projectIds }, Math.max(30_000, projectIds.length * 15_000));
    },
    [call],
  );

  const saveBaseline = useCallback(
    async (payload: SaveBaselinePayload) => {
      setProgress(null);
      return call('SAVE_BASELINE', payload, 90_000);
    },
    [call],
  );

  const restoreBaseline = useCallback(
    async (payload: RestoreBaselinePayload) => {
      setProgress(null);
      return call('RESTORE_BASELINE', payload, 120_000);
    },
    [call],
  );

  return {
    isInstalled,
    extensionVersion,
    protocolVersion,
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
    listProjects,
    setProjectNodesState,
    bulkTeardownLabs,
    saveBaseline,
    restoreBaseline,
  };
}
