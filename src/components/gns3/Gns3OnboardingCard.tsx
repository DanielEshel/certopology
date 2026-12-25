'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Plug,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { Gns3ConnectionStatus } from '@/lib/gns3/protocol';
import {
  detectBrowser,
  FIREFOX_AMO_URL,
  type BrowserFamily,
} from '@/lib/gns3/extensionConfig';

export interface Gns3OnboardingCardProps {
  isInstalled: boolean;
  isOutdated?: boolean;
  extensionVersion?: string | null;
  status: Gns3ConnectionStatus | null;
  onRediscover: () => void;
  onRetryConnection?: () => void;
  checking?: boolean;
  /** Compact collapsible variant for embedding inside per-lab LabGns3Workspace bars */
  compact?: boolean;
}

function getTroubleshootingTip(status: Gns3ConnectionStatus): {
  title: string;
  body: string;
} {
  const code = status.errorCode;
  const errLower = (status.error ?? '').toLowerCase();

  if (code === 'GNS3_AUTH_REQUIRED' || errLower.includes('401') || errLower.includes('password')) {
    return {
      title: 'GNS3 Password Protection Enabled (HTTP 401)',
      body: "Your local GNS3 server has password protection enabled. Open the extension popup to enter your credentials from gns3_server.conf, or uncheck 'Protect server with password' in GNS3 Preferences -> Server -> Local server.",
    };
  }

  if (code === 'HOST_PERMISSION_MISSING' || errLower.includes('permission missing')) {
    return {
      title: 'Host Permission Needed in Firefox',
      body: 'Click the Certopology GNS3 icon in Firefox\'s toolbar and click "Grant & Test Connection" to allow local GNS3 access.',
    };
  }

  return {
    title: 'Local GNS3 Server Not Reachable',
    body: `Make sure GNS3 is open and running locally on port 3080 (${status.serverUrl || 'http://127.0.0.1:3080'}).`,
  };
}

export function Gns3OnboardingCard({
  isInstalled,
  isOutdated = false,
  extensionVersion,
  status,
  onRediscover,
  onRetryConnection,
  checking = false,
  compact = false,
}: Gns3OnboardingCardProps) {
  const [browserFamily, setBrowserFamily] = useState<BrowserFamily>('firefox');
  const [compactOpen, setCompactOpen] = useState(false);

  useEffect(() => {
    setBrowserFamily(detectBrowser());
  }, []);

  // Case 1: Installed extension is outdated
  if (isInstalled && isOutdated) {
    return (
      <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/30 dark:text-amber-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <div className="font-bold">
                Update Required — Certopology GNS3 Lab Bridge{extensionVersion ? ` (v${extensionVersion})` : ''}
              </div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-300/90">
                Your installed browser extension uses an older bridge protocol. Update to the latest version from Firefox Add-ons to ensure full compatibility with multi-step labs and live CLI grading.
              </p>
            </div>
          </div>
          <a
            href={FIREFOX_AMO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700"
          >
            <span>Update on Firefox Add-ons</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  }

  // Case 2: Extension installed, GNS3 server not connected
  if (isInstalled && status && !status.connected) {
    const tip = getTroubleshootingTip(status);
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs dark:border-amber-900/60 dark:bg-amber-950/25">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <div className="font-bold text-amber-900 dark:text-amber-200">{tip.title}</div>
              <p className="mt-1 max-w-2xl leading-relaxed text-amber-800/90 dark:text-amber-300/90">
                {tip.body}
              </p>
            </div>
          </div>
          {onRetryConnection && (
            <button
              type="button"
              onClick={onRetryConnection}
              disabled={checking}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-50 disabled:opacity-50 dark:border-amber-800 dark:bg-zinc-900 dark:text-amber-200"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
              <span>{checking ? 'Checking...' : 'Retry Connection'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // Case 3: Extension installed & healthy -> nothing to render
  if (isInstalled) {
    return null;
  }

  // Case 4: Extension NOT detected
  const isFirefox = browserFamily === 'firefox';

  if (compact) {
    return (
      <div className="border-t border-zinc-200/80 bg-zinc-50/70 px-4 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCompactOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 font-semibold text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
          >
            {compactOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-zinc-500" />
            )}
            <span>Connect your local GNS3 server to run this lab live</span>
          </button>

          <div className="flex items-center gap-2">
            {isFirefox ? (
              <a
                href={FIREFOX_AMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
              >
                <span>Add to Firefox</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <span className="rounded-md bg-zinc-200/80 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                Firefox required (Chromium coming soon)
              </span>
            )}
            <button
              type="button"
              onClick={onRediscover}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Re-check</span>
            </button>
          </div>
        </div>

        {compactOpen && (
          <div className="mt-2.5 border-t border-zinc-200/70 pt-2.5 text-[11px] text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
            {isFirefox ? (
              <ol className="list-decimal space-y-1 pl-4">
                <li>
                  Install <strong>Certopology GNS3 Lab Bridge</strong> from Firefox Add-ons.
                </li>
                <li>
                  Open local <strong>GNS3</strong> (v2.2+ or v3) and click{' '}
                  <strong>Grant &amp; Test Connection</strong> in the extension popup.
                </li>
                <li>
                  Refresh this page or click <strong>Re-check</strong> above.
                </li>
              </ol>
            ) : (
              <p>
                Certopology GNS3 Lab Bridge is currently available for{' '}
                <a
                  href="https://www.mozilla.org/firefox/new/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-600 underline dark:text-blue-400"
                >
                  Firefox
                </a>{' '}
                — Chromium/Chrome support is coming soon.
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-blue-200/90 bg-gradient-to-br from-blue-50/70 via-white to-white p-6 shadow-sm dark:border-blue-900/60 dark:from-blue-950/25 dark:via-zinc-900/80 dark:to-zinc-900/70">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
            <Plug className="h-3 w-3" />
            <span>Connect Local GNS3</span>
          </div>
          <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Install the Certopology GNS3 Lab Bridge
          </h2>
          <p className="max-w-2xl text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            Deploy Certopology topologies straight into your local GNS3 server with 1 click, push Step 0 base configs, roll back instantaneously, and grade live router CLI outputs — all strictly on your local machine.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isFirefox ? (
            <a
              href={FIREFOX_AMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <span>Add to Firefox</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <a
              href="https://www.mozilla.org/firefox/new/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <span>Get Firefox</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={onRediscover}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Re-check Extension</span>
          </button>
        </div>
      </div>

      {!isFirefox && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <strong>Currently available for Firefox</strong> — Chromium/Chrome support is coming soon. Open Certopology in Firefox to install the bridge from{' '}
          <a
            href={FIREFOX_AMO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline"
          >
            Firefox Add-ons
          </a>
          .
        </div>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200/80 bg-white/90 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
              1
            </span>
            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Install from Firefox Add-ons
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            Add <strong>Certopology GNS3 Lab Bridge</strong> and grant local host permissions on the welcome screen.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200/80 bg-white/90 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
              2
            </span>
            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Connect Local GNS3
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            Open local <strong>GNS3</strong> (v2.2+ or v3) and click <strong>Grant &amp; Test Connection</strong> in the extension popup.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200/80 bg-white/90 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
              3
            </span>
            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Re-check &amp; Launch Labs
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            Refresh or click <strong>Re-check Extension</strong> above to unlock 1-click deployment and CLI verification.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/70 pt-3 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          Zero telemetry &bull; All GNS3 traffic stays strictly on your local network.
        </span>
        <Link
          href="/privacy"
          className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          Extension Privacy Policy &rarr;
        </Link>
      </div>
    </div>
  );
}
