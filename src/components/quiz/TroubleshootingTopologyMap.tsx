'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  Monitor,
  Network,
  Server,
  Terminal,
  Wifi,
} from 'lucide-react';
import { InteractiveSvgViewport } from '@/components/ui/InteractiveSvgViewport';
import type { GoldenDevice, GoldenTopology } from '@/types/troubleshooting-lab';
import { cn } from '@/lib/utils';

export interface TroubleshootingTopologyMapProps {
  topology: GoldenTopology;
  activeDeviceId: string;
  modifiedDeviceIds?: string[];
  primaryDeviceIds?: string[];
  onSelectDevice: (deviceId: string) => void;
  resetKey?: string;
}

const CANVAS_W = 1320;
const CANVAS_H = 680;
const SCALE_X = 1.56;
const SCALE_Y = 1.56;
const OFFSET_Y = 44;
const CARD_WIDTH = 156;
const CARD_HEIGHT = 70;
const HALF_W = CARD_WIDTH / 2;
const HALF_H = CARD_HEIGHT / 2;

const ZONE_STYLES: Record<
  string,
  {
    fill: string;
    stroke: string;
    pillBg: string;
    pillStroke: string;
    pillText: string;
    dot: string;
  }
> = {
  blue: {
    fill: 'fill-blue-500/[0.06] dark:fill-blue-400/[0.09]',
    stroke: 'stroke-blue-500/45 dark:stroke-blue-400/50',
    pillBg: 'fill-blue-100/95 dark:fill-blue-950/95',
    pillStroke: 'stroke-blue-400/70 dark:stroke-blue-600/80',
    pillText: 'fill-blue-900 dark:fill-blue-200',
    dot: 'bg-blue-500',
  },
  emerald: {
    fill: 'fill-emerald-500/[0.06] dark:fill-emerald-400/[0.09]',
    stroke: 'stroke-emerald-500/45 dark:stroke-emerald-400/50',
    pillBg: 'fill-emerald-100/95 dark:fill-emerald-950/95',
    pillStroke: 'stroke-emerald-400/70 dark:stroke-emerald-600/80',
    pillText: 'fill-emerald-900 dark:fill-emerald-200',
    dot: 'bg-emerald-500',
  },
  amber: {
    fill: 'fill-amber-500/[0.07] dark:fill-amber-400/[0.09]',
    stroke: 'stroke-amber-500/50 dark:stroke-amber-400/50',
    pillBg: 'fill-amber-100/95 dark:fill-amber-950/95',
    pillStroke: 'stroke-amber-400/75 dark:stroke-amber-600/80',
    pillText: 'fill-amber-900 dark:fill-amber-200',
    dot: 'bg-amber-500',
  },
  violet: {
    fill: 'fill-violet-500/[0.06] dark:fill-violet-400/[0.09]',
    stroke: 'stroke-violet-500/45 dark:stroke-violet-400/50',
    pillBg: 'fill-violet-100/95 dark:fill-violet-950/95',
    pillStroke: 'stroke-violet-400/70 dark:stroke-violet-600/80',
    pillText: 'fill-violet-900 dark:fill-violet-200',
    dot: 'bg-violet-500',
  },
  cyan: {
    fill: 'fill-cyan-500/[0.06] dark:fill-cyan-400/[0.09]',
    stroke: 'stroke-cyan-500/45 dark:stroke-cyan-400/50',
    pillBg: 'fill-cyan-100/95 dark:fill-cyan-950/95',
    pillStroke: 'stroke-cyan-400/70 dark:stroke-cyan-600/80',
    pillText: 'fill-cyan-900 dark:fill-cyan-200',
    dot: 'bg-cyan-500',
  },
  rose: {
    fill: 'fill-rose-500/[0.06] dark:fill-rose-400/[0.09]',
    stroke: 'stroke-rose-500/45 dark:stroke-rose-400/50',
    pillBg: 'fill-rose-100/95 dark:fill-rose-950/95',
    pillStroke: 'stroke-rose-400/70 dark:stroke-rose-600/80',
    pillText: 'fill-rose-900 dark:fill-rose-200',
    dot: 'bg-rose-500',
  },
  zinc: {
    fill: 'fill-zinc-500/[0.06] dark:fill-zinc-400/[0.10]',
    stroke: 'stroke-zinc-400/55 dark:stroke-zinc-500/55',
    pillBg: 'fill-zinc-200/95 dark:fill-zinc-800/95',
    pillStroke: 'stroke-zinc-400/70 dark:stroke-zinc-600/80',
    pillText: 'fill-zinc-900 dark:fill-zinc-100',
    dot: 'bg-zinc-500',
  },
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars - 1)}…`;
}

function estimateTextWidth(text: string, charPx = 6.0, pad = 16): number {
  return Math.max(36, Math.round(text.length * charPx + pad));
}

function shortIntf(intf: string): string {
  return intf
    .replace(/^GigabitEthernet/i, 'Gi')
    .replace(/^FastEthernet/i, 'Fa')
    .replace(/^TenGigabitEthernet/i, 'Te')
    .replace(/^Port-channel/i, 'Po')
    .replace(/^Loopback/i, 'Lo')
    .replace(/^Tunnel/i, 'Tu')
    .replace(/^Serial/i, 'Se')
    .replace(/^Ethernet/i, 'Eth');
}

function clipToCardBorder(
  cx: number,
  cy: number,
  tx: number,
  ty: number,
  halfW: number,
  halfH: number
): { x: number; y: number } {
  const dx = tx - cx;
  const dy = ty - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const scaleX = dx !== 0 ? halfW / Math.abs(dx) : Infinity;
  const scaleY = dy !== 0 ? halfH / Math.abs(dy) : Infinity;
  const t = Math.min(scaleX, scaleY, 1);
  return { x: cx + dx * t, y: cy + dy * t };
}

function DeviceSvgIcon({
  deviceType,
  x,
  y,
  className,
}: {
  deviceType: GoldenDevice['deviceType'];
  x: number;
  y: number;
  className?: string;
}) {
  if (deviceType === 'router') {
    return (
      <g transform={`translate(${x}, ${y})`} className={className}>
        <circle
          cx="9"
          cy="9"
          r="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M9 2.5V6.8M9 2.5L7.3 4.2M9 2.5L10.7 4.2M9 15.5V11.2M9 15.5L7.3 13.8M9 15.5L10.7 13.8M2.5 9H6.8M2.5 9L4.2 7.3M2.5 9L4.2 10.7M15.5 9H11.2M15.5 9L13.8 7.3M15.5 9L13.8 10.7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (deviceType === 'l3-switch') {
    return (
      <g transform={`translate(${x}, ${y})`} className={className}>
        <rect
          x="1.5"
          y="2.5"
          width="15"
          height="13"
          rx="2.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M4.5 6.5H13.5M13.5 6.5L11.5 4.8M13.5 6.5L11.5 8.2M13.5 11.5H4.5M4.5 11.5L6.5 9.8M4.5 11.5L6.5 13.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (deviceType === 'l2-switch') {
    return (
      <g transform={`translate(${x}, ${y})`} className={className}>
        <rect
          x="1.5"
          y="4.5"
          width="15"
          height="9"
          rx="2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M4.5 9H6M8.25 9H9.75M12 9H13.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (deviceType === 'firewall') {
    return (
      <g transform={`translate(${x}, ${y})`} className={className}>
        <rect
          x="1.5"
          y="3"
          width="15"
          height="12"
          rx="2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M1.5 7H16.5M1.5 11H16.5M6.5 3V7M11.5 7V11M6.5 11V15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </g>
    );
  }

  const iconProps = { x: x + 1, y: y + 1, width: 16, height: 16, className };
  switch (deviceType) {
    case 'wlc':
      return <Wifi {...iconProps} />;
    case 'server':
      return <Server {...iconProps} />;
    case 'host':
      return <Monitor {...iconProps} />;
    case 'cloud':
    default:
      return <Cloud {...iconProps} />;
  }
}

export function TroubleshootingTopologyMap({
  topology,
  activeDeviceId,
  modifiedDeviceIds = [],
  primaryDeviceIds = [],
  onSelectDevice,
  resetKey,
}: TroubleshootingTopologyMapProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback((key: string, value: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value).catch(() => {
        /* ignore clipboard errors in restricted frames */
      });
    }
    setCopiedKey(key);
    setCopiedValue(value);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      setCopiedValue(null);
      copyTimerRef.current = null;
    }, 1600);
  }, []);

  const modifiedSet = useMemo(() => new Set(modifiedDeviceIds), [modifiedDeviceIds]);
  const primarySet = useMemo(() => new Set(primaryDeviceIds), [primaryDeviceIds]);

  const scaledDevices = useMemo(
    () =>
      topology.devices.map((dev) => ({
        ...dev,
        sx: Math.round(dev.x * SCALE_X),
        sy: Math.round(dev.y * SCALE_Y + OFFSET_Y),
      })),
    [topology.devices]
  );

  const deviceById = useMemo(
    () => new Map(scaledDevices.map((d) => [d.id, d])),
    [scaledDevices]
  );

  const computedZones = useMemo(() => {
    return (topology.zones ?? [])
      .map((zone) => {
        const members = zone.nodeIds
          .map((id) => deviceById.get(id))
          .filter((d): d is (typeof scaledDevices)[number] => Boolean(d));
        if (members.length === 0) return null;

        const padX = HALF_W + 28;
        const padTop = HALF_H + 42;
        const padBottom = HALF_H + 24;

        const minX = Math.max(12, Math.min(...members.map((m) => m.sx)) - padX);
        const maxX = Math.min(CANVAS_W - 12, Math.max(...members.map((m) => m.sx)) + padX);
        const minY = Math.max(56, Math.min(...members.map((m) => m.sy)) - padTop);
        const maxY = Math.min(CANVAS_H - 46, Math.max(...members.map((m) => m.sy)) + padBottom);

        const pillLabel = zone.sublabel
          ? `${zone.label} · ${zone.sublabel}`
          : zone.label;
        const pillW = Math.min(maxX - minX - 16, estimateTextWidth(pillLabel, 6.2, 24));
        const pillH = 22;

        return {
          zone,
          x: minX,
          y: minY,
          w: maxX - minX,
          h: maxY - minY,
          pillLabel,
          pillX: minX + 10,
          pillY: minY + 9,
          pillW: Math.max(72, pillW),
          pillH,
        };
      })
      .filter((z): z is NonNullable<typeof z> => Boolean(z));
  }, [topology.zones, deviceById]);

  const copiedToast =
    copiedKey && copiedValue ? (
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute left-2.5 top-2.5 z-20 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-50/95 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-700 shadow-sm backdrop-blur-sm dark:border-emerald-600/50 dark:bg-emerald-950/95 dark:text-emerald-300 sm:left-3 sm:top-3"
      >
        <Check className="h-3.5 w-3.5" />
        <span>Copied {copiedValue}</span>
      </div>
    ) : null;

  const fullscreenFooter = (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        <Terminal className="h-3.5 w-3.5" />
        Active Console:
      </span>
      {topology.devices.map((dev) => {
        const isActive = dev.id === activeDeviceId;
        const isModified = modifiedSet.has(dev.id);
        return (
          <button
            key={dev.id}
            type="button"
            onClick={() => onSelectDevice(dev.id)}
            aria-pressed={isActive}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-semibold transition-colors',
              isActive
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-blue-400 hover:bg-blue-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-blue-500'
            )}
          >
            <span>{dev.hostname}</span>
            {isModified && (
              <span
                aria-label="Modified config"
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  isActive ? 'bg-amber-300' : 'bg-amber-500'
                )}
              />
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900 dark:text-zinc-100">
            <Network className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            {topology.name}
          </span>
          <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10.5px] font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {topology.devices.length} devices · {topology.links.length} links
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-blue-700 dark:text-blue-300">
            <Terminal className="h-3 w-3" />
            Console: {activeDeviceId}
          </span>
          <div className="hidden items-center gap-3 pl-1 text-[10.5px] text-zinc-500 dark:text-zinc-400 sm:flex">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              Active Console
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Modified
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
        >
          {isExpanded ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              Hide Topology
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              Show Topology
            </>
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-2.5">
          <InteractiveSvgViewport
            contentWidth={CANVAS_W}
            contentHeight={CANVAS_H}
            minZoom={0.65}
            maxZoom={2.6}
            resetKey={resetKey ?? topology.id}
            title={topology.name}
            subtitle={`${topology.devices.length} devices · ${topology.links.length} links · Active Console: ${activeDeviceId}`}
            canvasHeightClassName="h-[340px] sm:h-[440px] lg:h-[500px]"
            desktopHintActive="Scroll or pinch to zoom (Esc to release) · Drag to pan · Click a device to open its console"
            desktopHintIdle="Click topology to enable scroll zoom · Pinch to zoom · Drag to pan · Click a device to open its console"
            mobileHint="Pinch with 2 fingers to zoom · Tap a device · Tap expand for full screen"
            overlayTopLeft={copiedToast}
            fullscreenFooter={fullscreenFooter}
          >
            {({ zoom, viewBox, wasDraggingRef }) => {
              const labelScale = zoom > 1 ? 1 / Math.pow(zoom, 0.45) : 1;
              const ipLabelScale =
                zoom < 1 ? clamp(Math.pow(zoom, 0.85), 0.7, 1) : labelScale;

              return (
                <svg
                  viewBox={viewBox}
                  preserveAspectRatio="xMidYMid meet"
                  role="img"
                  aria-label={`Interactive network topology diagram for ${topology.name}`}
                  className="h-full w-full select-none"
                >
                  <title>{topology.name}</title>

                  {/* Layer 1: Zone Background Rectangles */}
                  {computedZones.map(({ zone, x, y, w, h }) => {
                    const style = ZONE_STYLES[zone.color] ?? ZONE_STYLES.zinc;
                    return (
                      <rect
                        key={`zone-bg-${zone.id}`}
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        rx={14}
                        strokeWidth={1.6}
                        strokeDasharray={zone.dashed ? '7 5' : undefined}
                        className={cn(style.fill, style.stroke)}
                      />
                    );
                  })}

                  {/* Layer 2: Clipped Links + Interface & Subnet Pills */}
                  {topology.links.map((link) => {
                    const a = deviceById.get(link.source);
                    const b = deviceById.get(link.target);
                    if (!a || !b) return null;

                    const p1 = clipToCardBorder(
                      a.sx,
                      a.sy,
                      b.sx,
                      b.sy,
                      HALF_W + 4,
                      HALF_H + 4
                    );
                    const p2 = clipToCardBorder(
                      b.sx,
                      b.sy,
                      a.sx,
                      a.sy,
                      HALF_W + 4,
                      HALF_H + 4
                    );

                    const dx = p2.x - p1.x;
                    const dy = p2.y - p1.y;
                    const len = Math.hypot(dx, dy) || 1;
                    const ux = dx / len;
                    const uy = dy / len;
                    const isMostlyVertical = Math.abs(dy) > Math.abs(dx) * 1.15;

                    const midX = (p1.x + p2.x) / 2;
                    const midY = (p1.y + p2.y) / 2;

                    const srcLabel = shortIntf(link.sourceIntf);
                    const dstLabel = shortIntf(link.targetIntf);
                    const tagOffsetAlong = Math.min(34, len * 0.24);
                    const srcPos = isMostlyVertical
                      ? { x: p1.x + 28, y: p1.y + uy * Math.min(20, len * 0.2) }
                      : {
                          x: p1.x + ux * tagOffsetAlong,
                          y: p1.y + uy * tagOffsetAlong - 14,
                        };
                    const dstPos = isMostlyVertical
                      ? { x: p2.x + 28, y: p2.y - uy * Math.min(20, len * 0.2) }
                      : {
                          x: p2.x - ux * tagOffsetAlong,
                          y: p2.y - uy * tagOffsetAlong - 14,
                        };

                    const srcW = estimateTextWidth(srcLabel, 5.8, 10);
                    const dstW = estimateTextWidth(dstLabel, 5.8, 10);

                    const isTrunkOrPo =
                      link.linkType === 'trunk' || link.linkType === 'port-channel';
                    const isDashed = link.linkType === 'serial';
                    const isAttachedToActive =
                      link.source === activeDeviceId || link.target === activeDeviceId;

                    const pillText = link.label ?? link.subnet ?? '';
                    const pillW = pillText ? estimateTextWidth(pillText, 5.9, 14) : 0;
                    const linkCopyKey = `link-${link.id}`;
                    const isCopied = copiedKey === linkCopyKey;

                    return (
                      <g key={link.id}>
                        <line
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          strokeWidth={
                            isAttachedToActive
                              ? isTrunkOrPo
                                ? 4
                                : 3
                              : isTrunkOrPo
                                ? 3.2
                                : 2.2
                          }
                          strokeDasharray={isDashed ? '6 4' : undefined}
                          strokeLinecap="round"
                          className={cn(
                            'transition-colors',
                            isAttachedToActive
                              ? 'stroke-blue-600 dark:stroke-blue-400'
                              : isTrunkOrPo
                                ? 'stroke-blue-500/75 dark:stroke-blue-400/70'
                                : 'stroke-zinc-400 dark:stroke-zinc-500'
                          )}
                        />

                        {/* Source interface pill */}
                        <g
                          transform={`translate(${srcPos.x.toFixed(1)}, ${srcPos.y.toFixed(1)}) scale(${ipLabelScale.toFixed(3)}) translate(${(-srcPos.x).toFixed(1)}, ${(-srcPos.y).toFixed(1)})`}
                        >
                          <rect
                            x={srcPos.x - srcW / 2}
                            y={srcPos.y - 8}
                            width={srcW}
                            height={16}
                            rx={4}
                            strokeWidth={0.8}
                            className={cn(
                              isAttachedToActive
                                ? 'fill-blue-50/95 stroke-blue-300 dark:fill-blue-950/95 dark:stroke-blue-700'
                                : 'fill-white/95 stroke-zinc-300 dark:fill-zinc-900/95 dark:stroke-zinc-700'
                            )}
                          />
                          <text
                            x={srcPos.x}
                            y={srcPos.y + 3.2}
                            textAnchor="middle"
                            fontSize={9.2}
                            fontWeight={700}
                            fontFamily="ui-monospace, monospace"
                            className={cn(
                              isAttachedToActive
                                ? 'fill-blue-700 dark:fill-blue-300'
                                : 'fill-zinc-700 dark:fill-zinc-300'
                            )}
                          >
                            {srcLabel}
                          </text>
                        </g>

                        {/* Target interface pill */}
                        <g
                          transform={`translate(${dstPos.x.toFixed(1)}, ${dstPos.y.toFixed(1)}) scale(${ipLabelScale.toFixed(3)}) translate(${(-dstPos.x).toFixed(1)}, ${(-dstPos.y).toFixed(1)})`}
                        >
                          <rect
                            x={dstPos.x - dstW / 2}
                            y={dstPos.y - 8}
                            width={dstW}
                            height={16}
                            rx={4}
                            strokeWidth={0.8}
                            className={cn(
                              isAttachedToActive
                                ? 'fill-blue-50/95 stroke-blue-300 dark:fill-blue-950/95 dark:stroke-blue-700'
                                : 'fill-white/95 stroke-zinc-300 dark:fill-zinc-900/95 dark:stroke-zinc-700'
                            )}
                          />
                          <text
                            x={dstPos.x}
                            y={dstPos.y + 3.2}
                            textAnchor="middle"
                            fontSize={9.2}
                            fontWeight={700}
                            fontFamily="ui-monospace, monospace"
                            className={cn(
                              isAttachedToActive
                                ? 'fill-blue-700 dark:fill-blue-300'
                                : 'fill-zinc-700 dark:fill-zinc-300'
                            )}
                          >
                            {dstLabel}
                          </text>
                        </g>

                        {/* Midpoint subnet / link label pill (click-to-copy when subnet is set) */}
                        {pillText && (
                          <g
                            data-interactive-svg={link.subnet ? 'true' : undefined}
                            transform={`translate(${midX.toFixed(1)}, ${midY.toFixed(1)}) scale(${ipLabelScale.toFixed(3)}) translate(${(-midX).toFixed(1)}, ${(-midY).toFixed(1)})`}
                            className={link.subnet ? 'cursor-pointer' : undefined}
                            role={link.subnet ? 'button' : undefined}
                            tabIndex={link.subnet ? 0 : undefined}
                            aria-label={
                              link.subnet
                                ? `Copy subnet ${link.subnet}`
                                : undefined
                            }
                            onClick={
                              link.subnet
                                ? (e) => {
                                    if (wasDraggingRef.current) return;
                                    e.stopPropagation();
                                    handleCopy(linkCopyKey, link.subnet!);
                                  }
                                : undefined
                            }
                            onKeyDown={
                              link.subnet
                                ? (e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleCopy(linkCopyKey, link.subnet!);
                                    }
                                  }
                                : undefined
                            }
                          >
                            {link.subnet && (
                              <title>{`Click to copy ${link.subnet}`}</title>
                            )}
                            <rect
                              x={midX - pillW / 2}
                              y={midY - 9.5}
                              width={pillW}
                              height={19}
                              rx={5}
                              strokeWidth={1}
                              className={cn(
                                'transition-colors',
                                isCopied
                                  ? 'fill-emerald-50 stroke-emerald-500 dark:fill-emerald-950 dark:stroke-emerald-500'
                                  : isAttachedToActive
                                    ? 'fill-white stroke-blue-400 dark:fill-zinc-900 dark:stroke-blue-600'
                                    : 'fill-white/95 stroke-zinc-300 dark:fill-zinc-900/95 dark:stroke-zinc-700'
                              )}
                            />
                            <text
                              x={midX}
                              y={midY + 3.3}
                              textAnchor="middle"
                              fontSize={9.6}
                              fontWeight={600}
                              fontFamily="ui-monospace, monospace"
                              className={cn(
                                isCopied
                                  ? 'fill-emerald-700 dark:fill-emerald-300'
                                  : 'fill-zinc-700 dark:fill-zinc-200'
                              )}
                            >
                              {isCopied ? 'Copied!' : pillText}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {/* Layer 3: Interactive Device Cards */}
                  {scaledDevices.map((dev) => {
                    const left = dev.sx - HALF_W;
                    const top = dev.sy - HALF_H;
                    const isActive = dev.id === activeDeviceId;
                    const isModified = modifiedSet.has(dev.id);
                    const isPrimary = primarySet.has(dev.id);
                    const ipText = dev.loopbackIp ?? dev.managementIp ?? '';
                    const ipCopyKey = `dev-ip-${dev.id}`;
                    const isIpCopied = copiedKey === ipCopyKey;

                    return (
                      <g
                        key={dev.id}
                        data-interactive-svg="true"
                        role="button"
                        tabIndex={0}
                        aria-pressed={isActive}
                        aria-label={`Open CLI console for ${dev.hostname} (${dev.role})`}
                        onClick={() => {
                          if (wasDraggingRef.current) return;
                          onSelectDevice(dev.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectDevice(dev.id);
                          }
                        }}
                        className="cursor-pointer focus:outline-none [&:focus-visible_rect.device-card-bg]:stroke-blue-500 [&:focus-visible_rect.device-card-bg]:stroke-[2.5]"
                      >
                        <title>
                          {`${dev.hostname} — ${dev.role}${dev.platform ? ` (${dev.platform})` : ''}${isModified ? ' [Modified]' : ''} · Click to open CLI console`}
                        </title>

                        {/* Soft selection glow behind active console node */}
                        {isActive && (
                          <rect
                            x={left - 4}
                            y={top - 4}
                            width={CARD_WIDTH + 8}
                            height={CARD_HEIGHT + 8}
                            rx={13}
                            className="fill-blue-500/15 stroke-blue-500/40 dark:fill-blue-400/20 dark:stroke-blue-400/45"
                            strokeWidth={1.2}
                          />
                        )}

                        {/* Card background */}
                        <rect
                          x={left}
                          y={top}
                          width={CARD_WIDTH}
                          height={CARD_HEIGHT}
                          rx={10}
                          strokeWidth={isActive ? 2.2 : isPrimary ? 1.6 : 1.2}
                          className={cn(
                            'device-card-bg transition-colors',
                            isActive
                              ? 'fill-white stroke-blue-600 dark:fill-zinc-900 dark:stroke-blue-500'
                              : isPrimary
                                ? 'fill-white stroke-blue-400/80 dark:fill-zinc-900 dark:stroke-blue-700'
                                : 'fill-white stroke-zinc-300 dark:fill-zinc-900 dark:stroke-zinc-700'
                          )}
                        />

                        {/* Left Icon Box */}
                        <rect
                          x={left + 9}
                          y={top + 11}
                          width={28}
                          height={28}
                          rx={7}
                          strokeWidth={1}
                          className={cn(
                            isActive
                              ? 'fill-blue-600 stroke-blue-600 dark:fill-blue-500 dark:stroke-blue-500'
                              : 'fill-zinc-100 stroke-zinc-300 dark:fill-zinc-800 dark:stroke-zinc-700'
                          )}
                        />
                        <DeviceSvgIcon
                          deviceType={dev.deviceType}
                          x={left + 14}
                          y={top + 16}
                          className={cn(
                            isActive
                              ? 'text-white'
                              : 'text-zinc-700 dark:text-zinc-200'
                          )}
                        />

                        {/* Hostname */}
                        <text
                          x={left + 44}
                          y={top + 23}
                          fontSize={12.5}
                          fontWeight={700}
                          fontFamily="ui-monospace, monospace"
                          className="fill-zinc-900 dark:fill-zinc-100"
                        >
                          {truncateText(dev.hostname, 11)}
                        </text>

                        {/* Copyable Loopback / Mgmt IP */}
                        {ipText ? (
                          <g
                            data-interactive-svg="true"
                            role="button"
                            tabIndex={0}
                            aria-label={`Copy IP address ${ipText}`}
                            onClick={(e) => {
                              if (wasDraggingRef.current) return;
                              e.stopPropagation();
                              handleCopy(ipCopyKey, ipText);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                handleCopy(ipCopyKey, ipText);
                              }
                            }}
                            className="group cursor-pointer"
                          >
                            <title>{`Click to copy ${ipText}`}</title>
                            <rect
                              x={left + 42}
                              y={top + 27}
                              width={CARD_WIDTH - 50}
                              height={15}
                              rx={3}
                              className={cn(
                                'transition-colors',
                                isIpCopied
                                  ? 'fill-emerald-500/15'
                                  : 'fill-transparent group-hover:fill-blue-500/10'
                              )}
                            />
                            <text
                              x={left + 44}
                              y={top + 38}
                              fontSize={9.6}
                              fontFamily="ui-monospace, monospace"
                              className={cn(
                                isIpCopied
                                  ? 'fill-emerald-600 font-semibold dark:fill-emerald-400'
                                  : 'fill-zinc-600 group-hover:fill-blue-600 dark:fill-zinc-400 dark:group-hover:fill-blue-400'
                              )}
                            >
                              {isIpCopied ? 'Copied!' : truncateText(ipText, 16)}
                            </text>
                          </g>
                        ) : (
                          <text
                            x={left + 44}
                            y={top + 38}
                            fontSize={9.4}
                            className="fill-zinc-500 dark:fill-zinc-400"
                          >
                            {truncateText(dev.deviceType.toUpperCase(), 14)}
                          </text>
                        )}

                        {/* Role Subtitle */}
                        <text
                          x={left + 10}
                          y={top + 57}
                          fontSize={9.4}
                          fontWeight={500}
                          className="fill-zinc-500 dark:fill-zinc-400"
                        >
                          {truncateText(dev.role, 24)}
                        </text>

                        {/* Active CONSOLE badge */}
                        {isActive && (
                          <g transform={`translate(${left + CARD_WIDTH - 54}, ${top - 9})`}>
                            <rect
                              width={48}
                              height={15}
                              rx={5}
                              className="fill-blue-600 dark:fill-blue-500"
                            />
                            <text
                              x={24}
                              y={10.5}
                              textAnchor="middle"
                              fontSize={8}
                              fontWeight={700}
                              fontFamily="ui-monospace, monospace"
                              className="fill-white"
                            >
                              CONSOLE
                            </text>
                          </g>
                        )}

                        {/* Modified indicator dot */}
                        {isModified && (
                          <g>
                            <circle
                              cx={left + (isActive ? 8 : CARD_WIDTH - 8)}
                              cy={top + 8}
                              r={5}
                              className="fill-amber-500 stroke-white dark:stroke-zinc-900"
                              strokeWidth={1.6}
                            />
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {/* Layer 4: Foreground Zone Label Pills */}
                  {computedZones.map(
                    ({ zone, pillLabel, pillX, pillY, pillW, pillH }) => {
                      const style = ZONE_STYLES[zone.color] ?? ZONE_STYLES.zinc;
                      return (
                        <g
                          key={`zone-pill-${zone.id}`}
                          transform={`translate(${pillX.toFixed(1)}, ${pillY.toFixed(1)}) scale(${labelScale.toFixed(3)}) translate(${(-pillX).toFixed(1)}, ${(-pillY).toFixed(1)})`}
                        >
                          <title>{pillLabel}</title>
                          <rect
                            x={pillX}
                            y={pillY}
                            width={pillW}
                            height={pillH}
                            rx={6}
                            strokeWidth={1.1}
                            className={cn(style.pillBg, style.pillStroke)}
                          />
                          <text
                            x={pillX + 10}
                            y={pillY + 14.5}
                            fontSize={10.5}
                            fontWeight={700}
                            className={style.pillText}
                          >
                            {truncateText(pillLabel, 38)}
                          </text>
                        </g>
                      );
                    }
                  )}
                </svg>
              );
            }}
          </InteractiveSvgViewport>
        </div>
      )}
    </div>
  );
}
