'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BRIDGE_CHANNEL,
  type BridgeAction,
  type BridgeActionMap,
  type DeployLabPayload,
  type ExtToPageMessage,
  type Gns3ConnectionStatus,
  type GradeLabPayload,
  type PageToExtMessage,
  type ProgressEvent,
} from './protocol';

interface PendingCall {
  resolve: (value: unknown) => void;
  reject: (err: Error) => void;
  timer: number;
}

export function useGns3Bridge() {
  const [isInstalled, setIsInstalled] = useState(false);
  const [extensionVersion, setExtensionVersion] = useState<string | null>(null);
  const [status, setStatus] = useState<Gns3ConnectionStatus | null>(null);
  const [progress, setProgress] = useState<ProgressEvent | null>(null);

  const pendingRef = useRef<Map<string, PendingCall>>(new Map());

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

      if (msg.kind === 'READY' && msg.version) {
        setIsInstalled(true);
        setExtensionVersion(msg.version);
        return;
      }

      if (msg.kind === 'PROGRESS' && msg.event) {
        setProgress(msg.event);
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
          const err = new Error(msg.error?.message ?? 'Extension error');
          err.name = msg.error?.code ?? 'BRIDGE_ERROR';
          entry.reject(err);
        }
      }
    };

    window.addEventListener('message', onMessage);

    const discover: PageToExtMessage = {
      channel: BRIDGE_CHANNEL,
      direction: 'page-to-ext',
      kind: 'DISCOVER',
    };
    window.postMessage(discover, window.location.origin);

    return () => {
      window.removeEventListener('message', onMessage);
      for (const [, entry] of pendingRef.current) {
        window.clearTimeout(entry.timer);
        entry.reject(new Error('Component unmounted'));
      }
      pendingRef.current.clear();
    };
  }, []);

  const checkConnection = useCallback(async () => {
    const res = await call('GET_STATUS', undefined, 5_000);
    setStatus(res);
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
      return call('GRADE_LAB', payload, 60_000);
    },
    [call],
  );

  const teardownLab = useCallback(
    (projectId: string) => call('TEARDOWN_LAB', { projectId }, 15_000),
    [call],
  );

  return {
    isInstalled,
    extensionVersion,
    status,
    progress,
    checkConnection,
    listTemplates,
    deployLab,
    gradeLab,
    teardownLab,
  };
}
