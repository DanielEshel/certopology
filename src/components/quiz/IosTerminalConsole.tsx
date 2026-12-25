'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react';
import type { SimulatorSession } from '@/lib/iosSimulator';
import {
  executeCommand,
  formatPrompt,
  getCompletions,
  resetDevice,
  resetLab,
} from '@/lib/iosSimulator';
import { cn } from '@/lib/utils';

export interface TerminalEntry {
  id: string;
  kind: 'prompt-cmd' | 'output' | 'syslog' | 'error' | 'system';
  text: string;
}

export interface IosTerminalConsoleProps {
  session: SimulatorSession;
  activeDeviceId: string;
  onSelectDevice: (deviceId: string) => void;
  onSessionMutated: () => void;
  readOnly?: boolean;
}

const QUICK_COMMANDS = [
  'show ip interface brief',
  'show ip route',
  'show running-config',
  'show ip protocols',
  'show ip ospf neighbor',
  'show ip eigrp neighbors',
  'show ip bgp summary',
  'show interfaces trunk',
  'show spanning-tree',
  'show etherchannel summary',
  'show standby brief',
  'show access-lists',
  'show ip nat translations',
  'show dmvpn',
  'show mpls ldp neighbor',
  'show bfd neighbors',
];

function createWelcomeEntries(hostname: string, platform: string): TerminalEntry[] {
  return [
    {
      id: `init-${hostname}-1`,
      kind: 'system',
      text: `Cisco IOS XE Console — ${hostname} (${platform})`,
    },
    {
      id: `init-${hostname}-2`,
      kind: 'system',
      text: `Instant Simulator Ready. Type "?" for help, Tab to complete, Up/Down for history, Ctrl+Z to end config.`,
    },
  ];
}

export function IosTerminalConsole({
  session,
  activeDeviceId,
  onSelectDevice,
  onSessionMutated,
  readOnly = false,
}: IosTerminalConsoleProps) {
  const [logsByDevice, setLogsByDevice] = useState<Record<string, TerminalEntry[]>>({});
  const [inputValue, setInputValue] = useState('');
  const [historyCursor, setHistoryCursor] = useState(-1);
  const [liveSyslogAnnouncement, setLiveSyslogAnnouncement] = useState('');
  const [modifiedIds, setModifiedIds] = useState<Set<string>>(() => new Set());
  const [tick, setTick] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const devices = session.topology.devices;
  const activeDeviceState = session.devices[activeDeviceId] ?? session.devices[devices[0]?.id];
  const currentPrompt = activeDeviceState
    ? formatPrompt(activeDeviceState.hostname, activeDeviceState.modeStack)
    : 'Router#';

  // Ensure initial welcome text exists per device
  useEffect(() => {
    setLogsByDevice((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const dev of devices) {
        if (!next[dev.id]) {
          next[dev.id] = createWelcomeEntries(dev.hostname, dev.platform);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [devices]);

  // Reset cursor & focus input when active device changes
  useEffect(() => {
    setHistoryCursor(-1);
    const btn = tabRefs.current[activeDeviceId];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    if (!readOnly) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [activeDeviceId, readOnly]);

  const activeEntries = useMemo(
    () => logsByDevice[activeDeviceId] ?? [],
    [logsByDevice, activeDeviceId]
  );

  // Auto-scroll terminal to bottom on new output
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [activeEntries.length, activeDeviceId, tick]);

  const availableQuickCommands = useMemo(() => {
    const baseKeys = Object.keys(session.topology.baselineOutputs[activeDeviceId] ?? {});
    const baseSet = new Set(baseKeys.map((k) => k.toLowerCase()));
    const matched = QUICK_COMMANDS.filter(
      (cmd) =>
        cmd === 'show running-config' ||
        baseSet.has(cmd.toLowerCase()) ||
        baseKeys.some((k) => k.toLowerCase().startsWith(cmd.toLowerCase()))
    );
    return matched.slice(0, 7);
  }, [session.topology.baselineOutputs, activeDeviceId]);

  const runCliLine = useCallback(
    (rawLine: string) => {
      if (!activeDeviceState) return;
      const promptBefore = formatPrompt(
        activeDeviceState.hostname,
        activeDeviceState.modeStack
      );
      const res = executeCommand(session, activeDeviceId, rawLine);

      const newEntries: TerminalEntry[] = [];
      const seq = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      if (res.cleared) {
        setLogsByDevice((prev) => ({
          ...prev,
          [activeDeviceId]: createWelcomeEntries(
            activeDeviceState.hostname,
            devices.find((d) => d.id === activeDeviceId)?.platform ?? 'Cisco IOS-XE'
          ),
        }));
        setInputValue('');
        setHistoryCursor(-1);
        setTick((t) => t + 1);
        return;
      }

      if (rawLine === '\x1a') {
        newEntries.push({
          id: `cmd-${seq}`,
          kind: 'prompt-cmd',
          text: `${promptBefore} ^Z`,
        });
      } else {
        newEntries.push({
          id: `cmd-${seq}`,
          kind: 'prompt-cmd',
          text: `${promptBefore} ${rawLine}`,
        });
      }

      if (res.output) {
        newEntries.push({
          id: `out-${seq}`,
          kind: res.isError ? 'error' : 'output',
          text: res.output,
        });
      }

      for (let i = 0; i < res.syslogs.length; i += 1) {
        const msg = res.syslogs[i];
        newEntries.push({
          id: `sys-${seq}-${i}`,
          kind: 'syslog',
          text: msg,
        });
      }

      if (res.syslogs.length > 0) {
        setLiveSyslogAnnouncement(res.syslogs[res.syslogs.length - 1]);
      }

      setLogsByDevice((prev) => ({
        ...prev,
        [activeDeviceId]: [...(prev[activeDeviceId] ?? []), ...newEntries],
      }));

      // Track devices modified relative to initial broken state
      if (
        !res.isError &&
        rawLine.trim() &&
        activeDeviceState.modeStack.length > 0 &&
        res.mode !== 'user-exec'
      ) {
        if (
          rawLine.trim().toLowerCase() !== 'end' &&
          !rawLine.trim().toLowerCase().startsWith('show') &&
          !rawLine.trim().toLowerCase().startsWith('ping') &&
          !rawLine.trim().toLowerCase().startsWith('traceroute') &&
          !rawLine.trim().toLowerCase().startsWith('do ') &&
          !rawLine.trim().endsWith('?')
        ) {
          setModifiedIds((prev) => {
            const next = new Set(prev);
            next.add(activeDeviceId);
            return next;
          });
        }
      }

      setInputValue('');
      setHistoryCursor(-1);
      setTick((t) => t + 1);
      onSessionMutated();
    },
    [activeDeviceId, activeDeviceState, devices, onSessionMutated, session]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCliLine(inputValue);
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      runCliLine('\x1a');
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      const seq = `${Date.now()}`;
      setLogsByDevice((prev) => ({
        ...prev,
        [activeDeviceId]: [
          ...(prev[activeDeviceId] ?? []),
          { id: `ctrlc-${seq}`, kind: 'prompt-cmd', text: `${currentPrompt} ${inputValue}^C` },
        ],
      }));
      setInputValue('');
      setHistoryCursor(-1);
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      runCliLine('clear');
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      if (!activeDeviceState) return;
      const matches = getCompletions(activeDeviceState, inputValue);
      if (matches.length === 1) {
        setInputValue(`${matches[0]} `);
      } else if (matches.length > 1) {
        // Compute longest common prefix
        let prefix = matches[0];
        for (let i = 1; i < matches.length; i += 1) {
          while (!matches[i].toLowerCase().startsWith(prefix.toLowerCase()) && prefix.length > 0) {
            prefix = prefix.slice(0, -1);
          }
        }
        if (prefix.length > inputValue.trim().length) {
          setInputValue(prefix);
        } else {
          const seq = `${Date.now()}`;
          setLogsByDevice((prev) => ({
            ...prev,
            [activeDeviceId]: [
              ...(prev[activeDeviceId] ?? []),
              { id: `tab-cmd-${seq}`, kind: 'prompt-cmd', text: `${currentPrompt} ${inputValue}` },
              {
                id: `tab-out-${seq}`,
                kind: 'output',
                text: matches.slice(0, 18).join('   '),
              },
            ],
          }));
        }
      }
      return;
    }

    if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      runCliLine(`${inputValue}?`);
      return;
    }

    const history = activeDeviceState?.commandHistory ?? [];
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextCursor = Math.min(history.length - 1, historyCursor + 1);
      setHistoryCursor(nextCursor);
      setInputValue(history[history.length - 1 - nextCursor] ?? '');
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setInputValue('');
      } else {
        const nextCursor = historyCursor - 1;
        setHistoryCursor(nextCursor);
        setInputValue(history[history.length - 1 - nextCursor] ?? '');
      }
    }
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % devices.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + devices.length) % devices.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = devices.length - 1;

    if (nextIdx >= 0) {
      e.preventDefault();
      const targetId = devices[nextIdx].id;
      onSelectDevice(targetId);
      tabRefs.current[targetId]?.focus();
    }
  };

  const handleResetDevice = () => {
    if (!activeDeviceState) return;
    resetDevice(session, activeDeviceId);
    setModifiedIds((prev) => {
      const next = new Set(prev);
      next.delete(activeDeviceId);
      return next;
    });
    setLogsByDevice((prev) => ({
      ...prev,
      [activeDeviceId]: [
        ...(prev[activeDeviceId] ?? []),
        {
          id: `rst-${Date.now()}`,
          kind: 'system',
          text: `%SYS-5-RELOAD: ${activeDeviceState.hostname} reset to initial trouble ticket configuration.`,
        },
      ],
    }));
    setTick((t) => t + 1);
    onSessionMutated();
  };

  const handleResetAll = () => {
    resetLab(session);
    setModifiedIds(new Set());
    const nextLogs: Record<string, TerminalEntry[]> = {};
    for (const dev of devices) {
      nextLogs[dev.id] = [
        ...createWelcomeEntries(dev.hostname, dev.platform),
        {
          id: `rst-all-${dev.id}-${Date.now()}`,
          kind: 'system',
          text: `%SYS-5-RELOAD: All lab devices restored to initial trouble ticket state.`,
        },
      ];
    }
    setLogsByDevice(nextLogs);
    setTick((t) => t + 1);
    onSessionMutated();
  };

  return (
    <div className="flex h-full min-h-[460px] min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 shadow-sm">
      {/* Screen-reader polite announcer for IOS console syslogs */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveSyslogAnnouncement}
      </div>

      {/* Header: Single-row scrollable device tablist + Reset controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900/95 px-2 pt-1.5">
        <div
          role="tablist"
          aria-label="Lab device consoles"
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pb-0 [scrollbar-width:thin]"
        >
          {devices.map((dev, idx) => {
            const isSelected = dev.id === activeDeviceId;
            const isModified = modifiedIds.has(dev.id);
            return (
              <button
                key={dev.id}
                ref={(el) => {
                  tabRefs.current[dev.id] = el;
                }}
                id={`cli-tab-${dev.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onSelectDevice(dev.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={cn(
                  'relative inline-flex flex-none items-center gap-1.5 whitespace-nowrap px-3 py-2 font-mono text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-400',
                  isSelected
                    ? 'text-emerald-300 after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-emerald-400 after:content-[""]'
                    : 'text-zinc-400 hover:text-zinc-200'
                )}
              >
                <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{dev.hostname}</span>
                {isModified && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-amber-400"
                    title="Unsaved / modified configuration"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 pb-1.5 pr-1">
          {!readOnly && (
            <>
              <button
                type="button"
                onClick={handleResetDevice}
                className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800/80 px-2 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white"
                title={`Reset ${activeDeviceState?.hostname ?? 'device'} to initial broken state`}
              >
                <RotateCcw className="h-3 w-3" />
                Reset {activeDeviceState?.hostname}
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1 rounded border border-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200"
                title="Reset all lab devices"
              >
                Reset Lab
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => runCliLine('clear')}
            aria-label="Clear terminal screen"
            className="inline-flex items-center rounded border border-zinc-800 p-1 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Active Console Tab Panel */}
      <div
        role="tabpanel"
        aria-labelledby={`cli-tab-${activeDeviceId}`}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div
          ref={scrollRef}
          onClick={() => {
            if (!readOnly) inputRef.current?.focus({ preventScroll: true });
          }}
          className="flex-1 overflow-y-auto overscroll-contain p-4 font-mono text-[12.5px] leading-relaxed [scrollbar-gutter:stable]"
        >
          {activeEntries.map((entry) => (
            <div
              key={entry.id}
              className={cn(
                'whitespace-pre-wrap break-words',
                entry.kind === 'prompt-cmd' && 'mt-1.5 font-semibold text-zinc-100',
                entry.kind === 'output' && 'text-zinc-300',
                entry.kind === 'system' && 'text-cyan-400/90',
                entry.kind === 'syslog' && 'my-1 rounded bg-emerald-950/60 px-2 py-1 text-emerald-300 ring-1 ring-emerald-500/30',
                entry.kind === 'error' && 'text-rose-400'
              )}
            >
              {entry.text}
            </div>
          ))}

          {!readOnly && (
            <div className="mt-2 flex items-center gap-1.5">
              <label
                htmlFor={`ios-cli-input-${activeDeviceId}`}
                className="shrink-0 font-mono text-[12.5px] font-bold text-emerald-400"
              >
                {currentPrompt}
              </label>
              <input
                ref={inputRef}
                id={`ios-cli-input-${activeDeviceId}`}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Type Cisco IOS command..."
                className="min-w-0 flex-1 bg-transparent font-mono text-[12.5px] text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Quick Verification Command Strip */}
        {!readOnly && availableQuickCommands.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-800/90 bg-zinc-900/70 px-3 py-2">
            <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Quick:
            </span>
            {availableQuickCommands.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => runCliLine(cmd)}
                className="rounded border border-zinc-700/80 bg-zinc-800/70 px-2 py-0.5 font-mono text-[11px] text-zinc-300 transition-colors hover:border-blue-500/60 hover:bg-zinc-800 hover:text-white"
              >
                {cmd}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
