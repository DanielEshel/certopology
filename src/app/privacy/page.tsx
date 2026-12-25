import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Lock, Server, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy — Certopology GNS3 Lab Bridge',
  description:
    'Privacy policy for the Certopology GNS3 Lab Bridge Firefox extension. Zero personal data collection, zero telemetry, and 100% local GNS3 communication.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <Link
          href="/gns3"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to GNS3 Labs Manager</span>
        </Link>

        <div className="mt-4 flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Privacy Policy — Certopology GNS3 Lab Bridge
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Last updated: December 2026 &bull; Applies to the Firefox extension &amp; local GNS3 integration
            </p>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/25">
        <h2 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
          Short Version: Zero Data Collection
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-emerald-800/90 dark:text-emerald-300/90">
          The <strong>Certopology GNS3 Lab Bridge</strong> browser extension collects{' '}
          <strong>zero personal data, zero analytics, and zero telemetry</strong>. It never sends your GNS3 server address, credentials, router configurations, or CLI outputs to Certopology servers or any third party.
        </p>
      </section>

      <div className="space-y-6 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
        <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
            <Server className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base font-bold">1. Strictly Local GNS3 Communication</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            All GNS3 REST API requests, WebSocket console sessions, router configurations, and live CLI grading outputs stay strictly between your Firefox browser and your local GNS3 server (<code>127.0.0.1</code>, <code>localhost</code>, or a LAN GNS3 VM IP address that you explicitly configure and grant permission for).
          </p>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
            <Lock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base font-bold">2. Local-Only Storage</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            Your configured GNS3 server URL and optional HTTP Basic Auth credentials are stored exclusively in local browser extension storage (<code>browser.storage.local</code>). Lab session metadata (such as active project IDs and step progress) is stored locally in your browser&apos;s <code>localStorage</code>. None of this data is transmitted to external servers or third parties.
          </p>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            3. Browser Permissions Explained
          </h2>
          <ul className="mt-2.5 list-disc space-y-2 pl-5 text-xs text-zinc-600 dark:text-zinc-400">
            <li>
              <strong><code>storage</code>:</strong> Saves your local GNS3 server URL and optional Basic Auth credentials locally on your device.
            </li>
            <li>
              <strong><code>http://127.0.0.1/*</code> &amp; <code>http://localhost/*</code>:</strong> Allows the extension background script to communicate with your local GNS3 server.
            </li>
            <li>
              <strong>Optional host permissions (<code>http://*/*</code>, <code>https://*/*</code>):</strong> Requested only if you manually enter a remote LAN / GNS3 VM IP address and click <em>Grant &amp; Test Connection</em>.
            </li>
            <li>
              <strong><code>webRequest</code> &amp; <code>webRequestAuthProvider</code>:</strong> Automatically supplies your saved Basic Auth credentials when opening your local GNS3 Web UI tab, strictly scoped to your configured GNS3 server origin.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            4. No Tracking or Third-Party Sharing
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            The extension declares <code>data_collection_permissions.required: [&quot;none&quot;]</code> in its Firefox Manifest V3 descriptor. We do not use advertising SDKs, analytics trackers, crash reporters, or remote code execution inside the extension.
          </p>
        </section>
      </div>
    </div>
  );
}
