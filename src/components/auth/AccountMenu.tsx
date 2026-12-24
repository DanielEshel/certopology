'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Cloud,
  CloudOff,
  ExternalLink,
  Loader2,
  LogIn,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useStudyStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export function AccountMenu() {
  const {
    isDevEnv,
    user,
    authLoading,
    signingIn,
    isAdmin,
    pendingRequestCount,
    authError,
    popupFallbackUrl,
    clearAuthError,
    signInWithGoogle,
    signOutUser,
    setDevManagerOpen,
  } = useAuth();
  const { syncStatus, syncError } = useStudyStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  if (authLoading) {
    return null;
  }

  // Subtle, optional Sign-In control for guests on production.
  if (!user) {
    return (
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          disabled={signingIn}
          title="Sign in with Google to save and sync your progress across devices"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 sm:h-8"
        >
          {signingIn ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <LogIn className="h-3.5 w-3.5" />
          )}
          <span>Sign in</span>
        </button>

        {authError || popupFallbackUrl ? (
          <div className="absolute right-0 z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-zinc-200 bg-white p-3 shadow-lg dark:border-zinc-800 dark:bg-[#111113]">
            {authError ? (
              <div className="flex items-start justify-between gap-2 text-xs text-rose-700 dark:text-rose-300">
                <div className="flex items-start gap-1.5">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{authError}</span>
                </div>
                <button
                  type="button"
                  onClick={clearAuthError}
                  className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  aria-label="Dismiss sign-in notice"
                >
                  ×
                </button>
              </div>
            ) : null}
            {popupFallbackUrl ? (
              <a
                href={popupFallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300"
              >
                <span>Open in Browser to Sign In</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  const initial = (user.displayName ?? user.email ?? 'U').slice(0, 1).toUpperCase();

  return (
    <div ref={containerRef} className="relative flex shrink-0 items-center gap-1.5">
      {isAdmin && (isDevEnv || pendingRequestCount > 0) ? (
        <button
          type="button"
          onClick={() => setDevManagerOpen(true)}
          title="Manage approved users for certopology-dev.cloud.run"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/90 px-2.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-900/70 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-950 sm:h-8"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span className="whitespace-nowrap">Dev Access</span>
          {pendingRequestCount > 0 ? (
            <span className="inline-flex min-w-[16px] items-center justify-center rounded-full bg-amber-600 px-1 font-mono text-[10px] font-semibold text-white">
              {pendingRequestCount}
            </span>
          ) : null}
        </button>
      ) : null}

      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label="Account and progress sync menu"
        aria-expanded={menuOpen}
        className="relative inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 sm:h-8"
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt=""
            referrerPolicy="no-referrer"
            className="h-5 w-5 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-semibold text-white">
            {initial}
          </span>
        )}
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            syncStatus === 'synced'
              ? 'bg-emerald-500'
              : syncStatus === 'syncing'
              ? 'bg-blue-500'
              : syncStatus === 'error'
              ? 'bg-rose-500'
              : 'bg-zinc-400'
          )}
          aria-hidden="true"
        />
      </button>

      {menuOpen ? (
        <div className="absolute top-full right-0 z-50 mt-2 w-64 rounded-xl border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-800 dark:bg-[#111113]">
          <div className="border-b border-zinc-200 px-2.5 py-2 dark:border-zinc-800">
            {user.displayName ? (
              <p className="truncate text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                {user.displayName}
              </p>
            ) : null}
            <p className="truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              {user.email}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
              {syncStatus === 'error' ? (
                <>
                  <CloudOff className="h-3.5 w-3.5 text-rose-500" />
                  <span className="text-rose-600 dark:text-rose-400">
                    {syncError ?? 'Cloud sync paused'}
                  </span>
                </>
              ) : syncStatus === 'syncing' ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />
                  <span className="text-zinc-600 dark:text-zinc-400">
                    Syncing progress...
                  </span>
                </>
              ) : (
                <>
                  <Cloud className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-zinc-600 dark:text-zinc-400">
                    Progress saved to Google account
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="mt-1 space-y-0.5">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setDevManagerOpen(true);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800/70"
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Manage Dev Access</span>
                </span>
                {pendingRequestCount > 0 ? (
                  <span className="rounded-full bg-amber-600 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                    {pendingRequestCount}
                  </span>
                ) : null}
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                void signOutUser();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800/70"
            >
              <LogOut className="h-3.5 w-3.5 text-zinc-500" />
              <span>{isDevEnv ? 'Sign out' : 'Sign out (stay as guest)'}</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
