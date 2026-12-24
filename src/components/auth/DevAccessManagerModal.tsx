'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Clock,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import { DEV_ADMIN_EMAIL, isValidEmail } from '@/lib/app-env';
import { type DevAccessEntry, useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

type FilterTab = 'pending' | 'approved' | 'revoked';

function formatTimestamp(ts?: number): string {
  if (!ts) {
    return '';
  }
  try {
    return new Date(ts).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function DevAccessManagerModal() {
  const {
    isAdmin,
    devManagerOpen,
    setDevManagerOpen,
    allDevAccessEntries,
    approveDevEmail,
    revokeDevEmail,
    removeDevEmail,
  } = useAuth();

  const [tab, setTab] = useState<FilterTab>('pending');
  const [newEmail, setNewEmail] = useState('');
  const [newNote, setNewNote] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const pending: DevAccessEntry[] = [];
    const approved: DevAccessEntry[] = [];
    const revoked: DevAccessEntry[] = [];
    for (const entry of allDevAccessEntries) {
      if (entry.status === 'pending') {
        pending.push(entry);
      } else if (entry.status === 'approved') {
        approved.push(entry);
      } else {
        revoked.push(entry);
      }
    }
    return { pending, approved, revoked };
  }, [allDevAccessEntries]);

  useEffect(() => {
    if (!devManagerOpen) {
      return;
    }
    if (grouped.pending.length > 0) {
      setTab('pending');
    } else if (grouped.approved.length > 0) {
      setTab('approved');
    }
  }, [devManagerOpen, grouped.pending.length, grouped.approved.length]);

  useEffect(() => {
    if (!devManagerOpen) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDevManagerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [devManagerOpen, setDevManagerOpen]);

  if (!isAdmin || !devManagerOpen) {
    return null;
  }

  const handleAddApproved = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!isValidEmail(newEmail)) {
      setErrorMessage('Enter a valid Google email address.');
      return;
    }
    setBusyKey('add-form');
    try {
      await approveDevEmail(newEmail, newNote || undefined);
      setNewEmail('');
      setNewNote('');
      setTab('approved');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to approve email.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleAction = async (
    key: string,
    action: () => Promise<void>
  ) => {
    setErrorMessage(null);
    setBusyKey(key);
    try {
      await action();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Action failed.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const activeList = grouped[tab];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dev-access-manager-title"
      onClick={() => setDevManagerOpen(false)}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-[#111113]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-900/70 dark:bg-blue-950/60 dark:text-blue-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="dev-access-manager-title"
                className="text-sm font-semibold text-zinc-950 dark:text-zinc-50"
              >
                Dev Website Access Manager
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Approve or revoke Google accounts for certopology-dev.cloud.run
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDevManagerOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            aria-label="Close dev access manager"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Owner callout */}
          <div className="flex items-center justify-between rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <div>
              <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                Dev Owner (Always Approved)
              </p>
              <p className="font-mono text-[11px] text-emerald-800/90 dark:text-emerald-300/90">
                {DEV_ADMIN_EMAIL}
              </p>
            </div>
            <span className="rounded-full border border-emerald-300 bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 uppercase dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Admin
            </span>
          </div>

          {/* Pre-approve form */}
          <form
            onSubmit={handleAddApproved}
            className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50"
          >
            <p className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              <UserPlus className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Pre-approve a Google account</span>
            </p>
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="teammate@gmail.com"
                className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
              <input
                type="text"
                maxLength={300}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Optional note"
                className="sm:w-40 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
              <button
                type="submit"
                disabled={busyKey === 'add-form'}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Approve</span>
              </button>
            </div>
          </form>

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          {/* Tabs */}
          <div className="flex items-center gap-1 border-b border-zinc-200 dark:border-zinc-800">
            {(
              [
                { id: 'pending', label: 'Pending', count: grouped.pending.length },
                { id: 'approved', label: 'Approved', count: grouped.approved.length },
                { id: 'revoked', label: 'Blocked', count: grouped.revoked.length },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors',
                  tab === item.id
                    ? 'border-blue-600 text-zinc-950 dark:border-blue-400 dark:text-zinc-50'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                )}
              >
                <span>{item.label}</span>
                <span className="rounded-full bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  {item.count}
                </span>
              </button>
            ))}
          </div>

          {/* Entry list */}
          {activeList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-200 py-8 text-center dark:border-zinc-800">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {tab === 'pending'
                  ? 'No pending access requests.'
                  : tab === 'approved'
                  ? 'No additional approved Google accounts yet.'
                  : 'No blocked accounts.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {activeList.map((entry) => {
                const isBusy = busyKey === entry.email;
                return (
                  <div
                    key={entry.email}
                    className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-950/60 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">
                          {entry.email}
                        </p>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                        {entry.displayName ? <span>{entry.displayName}</span> : null}
                        {entry.updatedAt ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatTimestamp(entry.updatedAt)}
                          </span>
                        ) : null}
                      </div>
                      {entry.note ? (
                        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                          “{entry.note}”
                        </p>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {entry.status !== 'approved' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void handleAction(entry.email, () =>
                              approveDevEmail(entry.email)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <Check className="h-3 w-3" />
                          <span>Approve</span>
                        </button>
                      ) : null}

                      {entry.status !== 'revoked' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void handleAction(entry.email, () =>
                              revokeDevEmail(entry.email)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950"
                        >
                          <XCircle className="h-3 w-3" />
                          <span>Block</span>
                        </button>
                      ) : null}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void handleAction(entry.email, () =>
                            removeDevEmail(entry.email)
                          )
                        }
                        title="Remove entry"
                        aria-label={`Remove ${entry.email}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
