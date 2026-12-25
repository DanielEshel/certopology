'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  GripHorizontal,
  Minimize2,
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

interface PopoutWindowState {
  deviceId: string;
  x: number;
  y: number;
  zIndex: number;
}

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

interface TerminalPaneProps {
  deviceId: string;
  entries: TerminalEntry[];
  prompt: string;
  commandHistory: string[];
  deviceState: SimulatorSession['devices'][string] | undefined;
  readOnly: boolean;
  inputId: string;
  autoFocusKey?: string | number;
  onRunLine: (deviceId: string, rawLine: string) => void;
  onCtrlC: (deviceId: string, prompt: string, currentInput: string) => void;
  onTabList: (deviceId: string, prompt: string, currentInput: string, matches: string[]) => void;
  tick: number;
}

function TerminalPane({
  deviceId,
  entries,
  prompt,
  commandHistory,
  deviceState,
  readOnly,
  inputId,
  autoFocusKey,
  onRunLine,
  onCtrlC,
  onTabList,
  tick,
}: TerminalPaneProps) {
  const [inputValue, setInputValue] = useState('');
  const [historyCursor, setHistoryCursor] = useState(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHistoryCursor(-1);
    if (!readOnly) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [deviceId, autoFocusKey, readOnly]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries.length, deviceId, tick]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onRunLine(deviceId, inputValue);
      setInputValue('');
      setHistoryCursor(-1);
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      onRunLine(deviceId, '\x1a');
      setInputValue('');
      setHistoryCursor(-1);
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      onCtrlC(deviceId, prompt, inputValue);
      setInputValue('');
      setHistoryCursor(-1);
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      onRunLine(deviceId, 'clear');
      setInputValue('');
      setHistoryCursor(-1);
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      if (!deviceState) return;
      const matches = getCompletions(deviceState, inputValue);
      if (matches.length === 1) {
        setInputValue(`${matches[0]} `);
      } else if (matches.length > 1) {
        let prefix = matches[0];
        for (let i = 1; i < matches.length; i += 1) {
          while (!matches[i].toLowerCase().startsWith(prefix.toLowerCase()) && prefix.length > 0) {
            prefix = prefix.slice(0, -1);
          }
        }
        if (prefix.length > inputValue.trim().length) {
          setInputValue(prefix);
        } else {
          onTabList(deviceId, prompt, inputValue, matches);
        }
      }
      return;
    }

    if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      onRunLine(deviceId, `${inputValue}?`);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextCursor = Math.min(commandHistory.length - 1, historyCursor + 1);
      setHistoryCursor(nextCursor);
      setInputValue(commandHistory[commandHistory.length - 1 - nextCursor] ?? '');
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
        setInputValue(commandHistory[commandHistory.length - 1 - nextCursor] ?? '');
      }
    }
  };

  return (
    <div
      ref={scrollRef}
      onClick={() => {
        if (!readOnly) inputRef.current?.focus({ preventScroll: true });
      }}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 font-mono text-[12.5px] leading-relaxed [scrollbar-color:#3f3f46_#09090b] [scrollbar-gutter:stable] [scrollbar-width:thin]"
    >
      {entries.map((entry) => (
        <div
          key={entry.id}
          className={cn(
            'whitespace-pre-wrap break-words',
            entry.kind === 'prompt-cmd' && 'mt-1.5 font-semibold text-zinc-100',
            entry.kind === 'output' && 'text-zinc-300',
            entry.kind === 'system' && 'text-cyan-400/90',
            entry.kind === 'syslog' &&
              'my-1 rounded bg-emerald-950/60 px-2 py-1 text-emerald-300 ring-1 ring-emerald-500/30',
            entry.kind === 'error' && 'text-rose-400'
          )}
        >
          {entry.text}
        </div>
      ))}

      {!readOnly && (
        <div className="mt-2 flex items-center gap-1.5">
          <label
            htmlFor={inputId}
            className="shrink-0 font-mono text-[12.5px] font-bold text-emerald-400"
          >
            {prompt}
          </label>
          <input
            ref={inputRef}
            id={inputId}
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
  );
}

export function IosTerminalConsole({
  session,
  activeDeviceId,
  onSelectDevice,
  onSessionMutated,
  readOnly = false,
}: IosTerminalConsoleProps) {
  const [logsByDevice, setLogsByDevice] = useState<Record<string, TerminalEntry[]>>({});
  const [liveSyslogAnnouncement, setLiveSyslogAnnouncement] = useState('');
  const [modifiedIds, setModifiedIds] = useState<Set<string>>(() => new Set());
  const [tick, setTick] = useState(0);
  const [popouts, setPopouts] = useState<PopoutWindowState[]>([]);
  const nextZRef = useRef(60);

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const dragStateRef = useRef<{
    deviceId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const devices = session.topology.devices;
  const activeDeviceState = session.devices[activeDeviceId] ?? session.devices[devices[0]?.id];
  const currentPrompt = activeDeviceState
    ? formatPrompt(activeDeviceState.hostname, activeDeviceState.modeStack)
    : 'Router#';

  // Close pop-outs when switching labs
  useEffect(() => {
    setPopouts([]);
  }, [session.lab.id]);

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

  // Scroll active tab into view when active device changes
  useEffect(() => {
    const btn = tabRefs.current[activeDeviceId];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [activeDeviceId]);

  // Global pointer drag listeners for floating pop-out windows
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const maxX = Math.max(16, window.innerWidth - 220);
      const maxY = Math.max(16, window.innerHeight - 100);
      const nextX = Math.max(8, Math.min(maxX, drag.origX + dx));
      const nextY = Math.max(8, Math.min(maxY, drag.origY + dy));
      setPopouts((prev) =>
        prev.map((w) =>
          w.deviceId === drag.deviceId ? { ...w, x: nextX, y: nextY } : w
        )
      );
    };

    const handlePointerUp = () => {
      dragStateRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  const poppedOutSet = useMemo(
    () => new Set(popouts.map((p) => p.deviceId)),
    [popouts]
  );

  const bringPopoutToFront = useCallback((deviceId: string) => {
    nextZRef.current += 1;
    const z = nextZRef.current;
    setPopouts((prev) =>
      prev.map((w) => (w.deviceId === deviceId ? { ...w, zIndex: z } : w))
    );
  }, []);

  const handlePopOutDevice = useCallback((deviceId: string) => {
    setPopouts((prev) => {
      const existing = prev.find((w) => w.deviceId === deviceId);
      nextZRef.current += 1;
      const z = nextZRef.current;
      if (existing) {
        return prev.map((w) => (w.deviceId === deviceId ? { ...w, zIndex: z } : w));
      }
      const idx = prev.length;
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
      const winW = Math.min(560, Math.max(340, vw - 32));
      const baseX = Math.max(16, Math.min(vw - winW - 16, vw - winW - 36 - (idx % 4) * 32));
      const baseY = Math.max(16, Math.min(vh - 380, 76 + (idx % 4) * 34));
      return [...prev, { deviceId, x: baseX, y: baseY, zIndex: z }];
    });
  }, []);

  const handleDockDevice = useCallback((deviceId: string) => {
    setPopouts((prev) => prev.filter((w) => w.deviceId !== deviceId));
  }, []);

  const runCliLine = useCallback(
    (targetDeviceId: string, rawLine: string) => {
      const targetState = session.devices[targetDeviceId];
      if (!targetState) return;
      const promptBefore = formatPrompt(targetState.hostname, targetState.modeStack);
      const res = executeCommand(session, targetDeviceId, rawLine);

      const newEntries: TerminalEntry[] = [];
      const seq = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      if (res.cleared) {
        setLogsByDevice((prev) => ({
          ...prev,
          [targetDeviceId]: createWelcomeEntries(
            targetState.hostname,
            devices.find((d) => d.id === targetDeviceId)?.platform ?? 'Cisco IOS-XE'
          ),
        }));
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
        newEntries.push({
          id: `sys-${seq}-${i}`,
          kind: 'syslog',
          text: res.syslogs[i],
        });
      }

      if (res.syslogs.length > 0) {
        setLiveSyslogAnnouncement(res.syslogs[res.syslogs.length - 1]);
      }

      setLogsByDevice((prev) => ({
        ...prev,
        [targetDeviceId]: [...(prev[targetDeviceId] ?? []), ...newEntries],
      }));

      if (
        !res.isError &&
        rawLine.trim() &&
        targetState.modeStack.length > 0 &&
        res.mode !== 'user-exec'
      ) {
        const lower = rawLine.trim().toLowerCase();
        if (
          lower !== 'end' &&
          !lower.startsWith('show') &&
          !lower.startsWith('ping') &&
          !lower.startsWith('traceroute') &&
          !lower.startsWith('do ') &&
          !lower.endsWith('?')
        ) {
          setModifiedIds((prev) => {
            const next = new Set(prev);
            next.add(targetDeviceId);
            return next;
          });
        }
      }

      setTick((t) => t + 1);
      onSessionMutated();
    },
    [devices, onSessionMutated, session]
  );

  const handleCtrlC = useCallback(
    (targetDeviceId: string, prompt: string, currentInput: string) => {
      const seq = `${Date.now()}`;
      setLogsByDevice((prev) => ({
        ...prev,
        [targetDeviceId]: [
          ...(prev[targetDeviceId] ?? []),
          { id: `ctrlc-${seq}`, kind: 'prompt-cmd', text: `${prompt} ${currentInput}^C` },
        ],
      }));
      setTick((t) => t + 1);
    },
    []
  );

  const handleTabList = useCallback(
    (targetDeviceId: string, prompt: string, currentInput: string, matches: string[]) => {
      const seq = `${Date.now()}`;
      setLogsByDevice((prev) => ({
        ...prev,
        [targetDeviceId]: [
          ...(prev[targetDeviceId] ?? []),
          { id: `tab-cmd-${seq}`, kind: 'prompt-cmd', text: `${prompt} ${currentInput}` },
          { id: `tab-out-${seq}`, kind: 'output', text: matches.slice(0, 18).join('   ') },
        ],
      }));
      setTick((t) => t + 1);
    },
    []
  );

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

  const handleResetDevice = useCallback(
    (targetDeviceId: string) => {
      const targetState = session.devices[targetDeviceId];
      if (!targetState) return;
      resetDevice(session, targetDeviceId);
      setModifiedIds((prev) => {
        const next = new Set(prev);
        next.delete(targetDeviceId);
        return next;
      });
      setLogsByDevice((prev) => ({
        ...prev,
        [targetDeviceId]: [
          ...(prev[targetDeviceId] ?? []),
          {
            id: `rst-${Date.now()}`,
            kind: 'system',
            text: `%SYS-5-RELOAD: ${targetState.hostname} reset to initial trouble ticket configuration.`,
          },
        ],
      }));
      setTick((t) => t + 1);
      onSessionMutated();
    },
    [onSessionMutated, session]
  );

  const handleResetAll = useCallback(() => {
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
  }, [devices, onSessionMutated, session]);

  const activeEntries = useMemo(
    () => logsByDevice[activeDeviceId] ?? [],
    [logsByDevice, activeDeviceId]
  );

  return (
    <>
      <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 shadow-sm">
        {/* Screen-reader polite announcer for IOS console syslogs */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveSyslogAnnouncement}
        </div>

        {/* Header: Single-row scrollable device tablist + Pop-out & Reset controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900/95 px-2 pt-1.5">
          <div
            role="tablist"
            aria-label="Lab device consoles"
            className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pb-0 [scrollbar-width:thin]"
          >
            {devices.map((dev, idx) => {
              const isSelected = dev.id === activeDeviceId;
              const isModified = modifiedIds.has(dev.id);
              const isPoppedOut = poppedOutSet.has(dev.id);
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
                  onClick={() => {
                    onSelectDevice(dev.id);
                    if (isPoppedOut) bringPopoutToFront(dev.id);
                  }}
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
                  {isPoppedOut && (
                    <ExternalLink
                      className="h-3 w-3 shrink-0 text-blue-400"
                      aria-label="Popped out in floating window"
                    />
                  )}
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
            <button
              type="button"
              onClick={() => handlePopOutDevice(activeDeviceId)}
              className="inline-flex items-center gap-1 rounded border border-blue-500/40 bg-blue-500/15 px-2 py-1 text-[11px] font-medium text-blue-300 transition-colors hover:border-blue-400/70 hover:bg-blue-500/25 hover:text-white"
              title={`Pop out ${activeDeviceState?.hostname ?? 'device'} into a floating console window`}
            >
              <ExternalLink className="h-3 w-3" />
              Pop Out
            </button>
            {!readOnly && (
              <>
                <button
                  type="button"
                  onClick={() => handleResetDevice(activeDeviceId)}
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
                  <Trash2 className="h-3 w-3" />
                  Reset Lab
                </button>
              </>
            )}
          </div>
        </div>

        {/* Active Console Tab Panel */}
        <div
          role="tabpanel"
          aria-labelledby={`cli-tab-${activeDeviceId}`}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <TerminalPane
            deviceId={activeDeviceId}
            entries={activeEntries}
            prompt={currentPrompt}
            commandHistory={activeDeviceState?.commandHistory ?? []}
            deviceState={activeDeviceState}
            readOnly={readOnly}
            inputId={`ios-cli-input-${activeDeviceId}`}
            onRunLine={runCliLine}
            onCtrlC={handleCtrlC}
            onTabList={handleTabList}
            tick={tick}
          />
        </div>
      </div>

      {/* Floating Draggable & Resizable Pop-Out Console Windows */}
      {popouts.map((win) => {
        const devMeta = devices.find((d) => d.id === win.deviceId);
        const devState = session.devices[win.deviceId];
        if (!devMeta || !devState) return null;
        const winPrompt = formatPrompt(devState.hostname, devState.modeStack);
        const winEntries = logsByDevice[win.deviceId] ?? [];
        const isModified = modifiedIds.has(win.deviceId);

        return (
          <div
            key={win.deviceId}
            role="dialog"
            aria-label={`${devMeta.hostname} pop-out console`}
            onPointerDown={() => bringPopoutToFront(win.deviceId)}
            style={{
              left: `${win.x}px`,
              top: `${win.y}px`,
              zIndex: win.zIndex,
              width: 'min(560px, calc(100vw - 24px))',
              height: '380px',
              resize: 'both',
            }}
            className="fixed flex min-h-[260px] min-w-[320px] max-w-[95vw] max-h-[85dvh] flex-col overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950 shadow-2xl ring-1 ring-black/60"
          >
            {/* Draggable Title Bar */}
            <div
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest('button')) return;
                e.preventDefault();
                bringPopoutToFront(win.deviceId);
                dragStateRef.current = {
                  deviceId: win.deviceId,
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: win.x,
                  origY: win.y,
                };
              }}
              className="flex shrink-0 cursor-grab items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900 px-3 py-2 select-none active:cursor-grabbing"
            >
              <div className="flex min-w-0 items-center gap-2">
                <GripHorizontal className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                <Terminal className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span className="truncate font-mono text-xs font-bold text-zinc-100">
                  {devMeta.hostname}
                </span>
                <span className="hidden truncate text-[11px] text-zinc-400 sm:inline">
                  · {devMeta.role}
                </span>
                {isModified && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400"
                    title="Modified configuration"
                  />
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => handleResetDevice(win.deviceId)}
                    className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white"
                    title={`Reset ${devMeta.hostname}`}
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDockDevice(win.deviceId)}
                  aria-label={`Dock ${devMeta.hostname} console`}
                  title="Dock console"
                  className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-blue-500/60 hover:bg-zinc-700 hover:text-white"
                >
                  <Minimize2 className="h-3 w-3" />
                  Dock
                </button>
              </div>
            </div>

            <TerminalPane
              deviceId={win.deviceId}
              entries={winEntries}
              prompt={winPrompt}
              commandHistory={devState.commandHistory}
              deviceState={devState}
              readOnly={readOnly}
              inputId={`ios-cli-popout-${win.deviceId}`}
              autoFocusKey={win.zIndex}
              onRunLine={runCliLine}
              onCtrlC={handleCtrlC}
              onTabList={handleTabList}
              tick={tick}
            />
          </div>
        );
      })}
    </>
  );
}
