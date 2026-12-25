'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plug, RefreshCw, Server } from 'lucide-react';
import { useGns3Bridge } from './useGns3Bridge';
import type { Gns3TemplateSummary } from './protocol';

export function Gns3BridgeDebugPanel() {
  const { isInstalled, extensionVersion, status, checkConnection, listTemplates } = useGns3Bridge();
  const [isOpen, setIsOpen] = useState(false);
  const [testing, setTesting] = useState(false);
  const [connError, setConnError] = useState<string | null>(null);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [templates, setTemplates] = useState<Gns3TemplateSummary[] | null>(null);
  const [templateError, setTemplateError] = useState<string | null>(null);

  const handleTestConnection = async () => {
    setTesting(true);
    setConnError(null);
    try {
      await checkConnection();
    } catch (err) {
      setConnError(err instanceof Error ? err.message : 'Failed to test connection.');
    } finally {
      setTesting(false);
    }
  };

  const handleFetchTemplates = async () => {
    setLoadingTemplates(true);
    setTemplateError(null);
    try {
      const list = await listTemplates();
      setTemplates(list);
    } catch (err) {
      setTemplateError(err instanceof Error ? err.message : 'Failed to fetch templates.');
    } finally {
      setLoadingTemplates(false);
    }
  };

  return (
    <div className="mb-4 rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/70">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-800/50"
      >
        <span className="inline-flex items-center gap-2">
          {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          <Plug className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          <span>GNS3 Bridge (Dev)</span>
        </span>
        <span
          className={
            isInstalled
              ? 'rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'rounded bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
          }
        >
          {isInstalled ? `Installed v${extensionVersion ?? '0.1.0'}` : 'Not detected'}
        </span>
      </button>

      {isOpen && (
        <div className="space-y-3 border-t border-zinc-200 px-4 py-3 text-xs dark:border-zinc-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${testing ? 'animate-spin' : ''}`} />
              <span>Test GNS3 Connection</span>
            </button>
            <button
              type="button"
              onClick={handleFetchTemplates}
              disabled={loadingTemplates}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <Server className={`h-3.5 w-3.5 ${loadingTemplates ? 'animate-pulse' : ''}`} />
              <span>Fetch Local Templates</span>
            </button>
          </div>

          {connError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              {connError}
            </p>
          )}

          {status && (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-[11px] dark:border-zinc-800 dark:bg-zinc-950/50">
              <div>
                Status:{' '}
                <span className={status.connected ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                  {status.connected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              <div>Server: {status.serverUrl}</div>
              <div>API: {status.apiVersion ?? 'n/a'}</div>
              <div>Version: {status.gns3Version ?? 'n/a'}</div>
              {status.error && <div className="text-red-600 dark:text-red-400">Error: {status.error}</div>}
            </div>
          )}

          {templateError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              {templateError}
            </p>
          )}

          {templates && (
            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
              {templates.length === 0 ? (
                <div className="px-3 py-2 text-zinc-500">No templates returned by GNS3 server.</div>
              ) : (
                <table className="w-full text-left font-mono text-[11px]">
                  <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-800/60 dark:text-zinc-400">
                    <tr>
                      <th className="px-3 py-1.5 font-semibold">Name</th>
                      <th className="px-3 py-1.5 font-semibold">Type</th>
                      <th className="px-3 py-1.5 font-semibold">Category</th>
                      <th className="px-3 py-1.5 font-semibold">Port Format</th>
                      <th className="px-3 py-1.5 font-semibold">First Port</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {templates.map((t) => (
                      <tr key={t.templateId}>
                        <td className="px-3 py-1.5 text-zinc-900 dark:text-zinc-100">{t.name}</td>
                        <td className="px-3 py-1.5 text-zinc-600 dark:text-zinc-300">{t.templateType}</td>
                        <td className="px-3 py-1.5 text-zinc-600 dark:text-zinc-300">{t.category}</td>
                        <td className="px-3 py-1.5 text-zinc-500">{t.portNameFormat ?? '—'}</td>
                        <td className="px-3 py-1.5 text-zinc-500">{t.firstPortName ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
