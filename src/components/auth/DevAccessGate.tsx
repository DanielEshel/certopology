'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Clock,
  ExternalLink,
  Loader2,
  Lock,
  LogOut,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { DEV_ADMIN_EMAIL, PROD_SITE_URL } from '@/lib/app-env';
import { useAuth } from '@/lib/auth';

function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className ?? 'h-4 w-4'}
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
      />
    </svg>
  );
}

export function DevAccessGate({ children }: { children: React.ReactNode }) {
  const {
    isDevEnv,
    user,
    authLoading,
    signingIn,
    canAccessApp,
    devAccessStatus,
    devAccessEntry,
    devAccessError,
    authError,
    popupFallbackUrl,
    signInWithGoogle,
    signOutUser,
    requestDevAccess,
  } = useAuth();

  const [requestNote, setRequestNote] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // On production, never block guest browsing or show a login gate.
  if (!isDevEnv || canAccessApp) {
    return <>{children}</>;
  }

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmittingRequest(true);
    try {
      await requestDevAccess(requestNote);
      setRequestNote('');
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Unable to submit request.'
      );
    } finally {
      setSubmittingRequest(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-4 py-12 text-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA]">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-[#111113] sm:p-8">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-amber-800 uppercase dark:border-amber-900/70 dark:bg-amber-950/60 dark:text-amber-300">
            <Lock className="h-3 w-3" />
            <span>Certopology Dev · Restricted</span>
          </div>
        </div>

        {authLoading || (user && devAccessStatus === 'loading') ? (
          <div className="py-10 text-center">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-blue-600 dark:text-blue-400" />
            <h1 className="mt-4 text-lg font-semibold tracking-tight">
              Checking dev access
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
              Verifying your Google account permissions...
            </p>
          </div>
        ) : !user ? (
          <div className="mt-6">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-blue-400">
              <ShieldCheck className="h-5 w-5" />
            </div>

            <h1 className="mt-4 text-xl font-bold tracking-tight">
              Approved Google Account Required
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Guest access is disabled on the development preview. Sign in with
              a Google account approved by{' '}
              <span className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-200">
                {DEV_ADMIN_EMAIL}
              </span>{' '}
              to continue.
            </p>

            {authError ? (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={signingIn}
              className="mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 shadow-sm transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
            >
              {signingIn ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <GoogleLogo className="h-4 w-4" />
              )}
              <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>

            {popupFallbackUrl ? (
              <a
                href={popupFallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100/70 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-950/70"
              >
                <span>Open in Browser to Sign In</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        ) : (
          <div className="mt-6">
            {/* Signed-in account summary */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="flex min-w-0 items-center gap-2.5">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 shrink-0 rounded-full border border-zinc-200 object-cover dark:border-zinc-700"
                  />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
                    {(user.email ?? 'U').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  {user.displayName ? (
                    <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {user.displayName}
                    </p>
                  ) : null}
                  <p className="truncate font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <LogOut className="h-3 w-3" />
                <span>Switch</span>
              </button>
            </div>

            {devAccessStatus === 'unrequested' ? (
              <div className="mt-5">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/70 dark:bg-amber-950/60 dark:text-amber-300">
                  <Lock className="h-5 w-5" />
                </div>
                <h1 className="mt-3.5 text-lg font-bold tracking-tight">
                  Access Blocked — Permission Required
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  This Google account does not have permission to view the dev
                  website yet. Request access from{' '}
                  <span className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-200">
                    {DEV_ADMIN_EMAIL}
                  </span>
                  .
                </p>

                <form onSubmit={handleRequestSubmit} className="mt-5 space-y-3">
                  <div>
                    <label
                      htmlFor="dev-access-note"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Optional note for admin
                    </label>
                    <input
                      id="dev-access-note"
                      type="text"
                      maxLength={300}
                      value={requestNote}
                      onChange={(e) => setRequestNote(e.target.value)}
                      placeholder="e.g. Testing CCNA labs"
                      className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    />
                  </div>

                  {submitError ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={submittingRequest}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600"
                  >
                    {submittingRequest ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>
                      {submittingRequest
                        ? 'Submitting request...'
                        : 'Request Dev Access'}
                    </span>
                  </button>
                </form>
              </div>
            ) : null}

            {devAccessStatus === 'pending' ? (
              <div className="mt-5">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/70 dark:bg-amber-950/60 dark:text-amber-300">
                  <Clock className="h-5 w-5" />
                </div>
                <h1 className="mt-3.5 text-lg font-bold tracking-tight">
                  Waiting for Approval
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Your access request has been sent to{' '}
                  <span className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-200">
                    {DEV_ADMIN_EMAIL}
                  </span>
                  . This page will unlock automatically as soon as you are
                  approved.
                </p>
                {devAccessEntry?.note ? (
                  <p className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
                    Note: {devAccessEntry.note}
                  </p>
                ) : null}
              </div>
            ) : null}

            {devAccessStatus === 'revoked' ? (
              <div className="mt-5">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <h1 className="mt-3.5 text-lg font-bold tracking-tight">
                  Access Blocked
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Access to the dev environment is currently blocked for this
                  Google account. Contact{' '}
                  <span className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-200">
                    {DEV_ADMIN_EMAIL}
                  </span>{' '}
                  if you need permission restored.
                </p>
              </div>
            ) : null}

            {devAccessStatus === 'error' ? (
              <div className="mt-5">
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {devAccessError ?? 'Unable to verify dev permissions.'}
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        )}

        <div className="mt-6 border-t border-zinc-200 pt-4 text-center dark:border-zinc-800">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Looking for the public website?{' '}
            <a
              href={PROD_SITE_URL}
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Open Certopology Production
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
