'use client';

import React, { useMemo } from 'react';
import {
  Cloud,
  Cpu,
  Network,
  Router,
  Server,
  Shield,
  Wifi,
} from 'lucide-react';
import type { GoldenDevice, GoldenTopology } from '@/types/troubleshooting-lab';
import { cn } from '@/lib/utils';

export interface TroubleshootingTopologyMapProps {
  topology: GoldenTopology;
  activeDeviceId: string;
  modifiedDeviceIds?: string[];
  primaryDeviceIds?: string[];
  onSelectDevice: (deviceId: string) => void;
}

const ZONE_FILL: Record<string, string> = {
  blue: 'fill-blue-500/[0.07] stroke-blue-500/45 dark:fill-blue-400/[0.09] dark:stroke-blue-400/45',
  emerald:
    'fill-emerald-500/[0.07] stroke-emerald-500/45 dark:fill-emerald-400/[0.09] dark:stroke-emerald-400/45',
  amber:
    'fill-amber-500/[0.08] stroke-amber-500/45 dark:fill-amber-400/[0.09] dark:stroke-amber-400/45',
  violet:
    'fill-violet-500/[0.07] stroke-violet-500/45 dark:fill-violet-400/[0.09] dark:stroke-violet-400/45',
  cyan: 'fill-cyan-500/[0.07] stroke-cyan-500/45 dark:fill-cyan-400/[0.09] dark:stroke-cyan-400/45',
  rose: 'fill-rose-500/[0.07] stroke-rose-500/45 dark:fill-rose-400/[0.09] dark:stroke-rose-400/45',
  zinc: 'fill-zinc-500/[0.06] stroke-zinc-400/50 dark:fill-zinc-400/[0.08] dark:stroke-zinc-600/60',
};

const ZONE_LABEL: Record<string, string> = {
  blue: 'text-blue-700 dark:text-blue-300',
  emerald: 'text-emerald-700 dark:text-emerald-300',
  amber: 'text-amber-800 dark:text-amber-300',
  violet: 'text-violet-700 dark:text-violet-300',
  cyan: 'text-cyan-700 dark:text-cyan-300',
  rose: 'text-rose-700 dark:text-rose-300',
  zinc: 'text-zinc-600 dark:text-zinc-300',
};

function DeviceIcon({
  deviceType,
  className,
}: {
  deviceType: GoldenDevice['deviceType'];
  className?: string;
}) {
  switch (deviceType) {
    case 'router':
      return <Router className={className} />;
    case 'l3-switch':
      return <Cpu className={className} />;
    case 'l2-switch':
      return <Network className={className} />;
    case 'wlc':
      return <Wifi className={className} />;
    case 'firewall':
      return <Shield className={className} />;
    case 'cloud':
      return <Cloud className={className} />;
    case 'server':
    case 'host':
    default:
      return <Server className={className} />;
  }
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

const LOGICAL_W = 840;
const LOGICAL_H = 420;

export function TroubleshootingTopologyMap({
  topology,
  activeDeviceId,
  modifiedDeviceIds = [],
  primaryDeviceIds = [],
  onSelectDevice,
}: TroubleshootingTopologyMapProps) {
  const modifiedSet = useMemo(() => new Set(modifiedDeviceIds), [modifiedDeviceIds]);
  const primarySet = useMemo(() => new Set(primaryDeviceIds), [primaryDeviceIds]);

  const deviceById = useMemo(
    () => new Map(topology.devices.map((d) => [d.id, d])),
    [topology.devices]
  );

  const computedZones = useMemo(() => {
    return (topology.zones ?? [])
      .map((zone) => {
        const members = zone.nodeIds
          .map((id) => deviceById.get(id))
          .filter((d): d is GoldenDevice => Boolean(d));
        if (members.length === 0) return null;
        const padX = 62;
        const padTop = 48;
        const padBottom = 42;
        const minX = Math.max(8, Math.min(...members.map((m) => m.x)) - padX);
        const maxX = Math.min(LOGICAL_W - 8, Math.max(...members.map((m) => m.x)) + padX);
        const minY = Math.max(8, Math.min(...members.map((m) => m.y)) - padTop);
        const maxY = Math.min(LOGICAL_H - 8, Math.max(...members.map((m) => m.y)) + padBottom);
        return { zone, x: minX, y: minY, w: maxX - minX, h: maxY - minY };
      })
      .filter((z): z is NonNullable<typeof z> => Boolean(z));
  }, [topology.zones, deviceById]);

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Interactive Topology · Click Device to Open Console
        </span>
        <span className="font-mono text-[10px] text-zinc-400">
          {topology.devices.length} nodes · {topology.links.length} links
        </span>
      </div>

      {/* Relative container hosting background SVG + keyboard-accessible HTML button overlays */}
      <div className="relative aspect-[2/1] w-full overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <svg
          role="img"
          aria-label={`Network topology diagram for ${topology.name}`}
          viewBox={`0 0 ${LOGICAL_W} ${LOGICAL_H}`}
          className="block h-full w-full"
        >
          <title>{topology.name}</title>

          {/* Subtle dot grid */}
          <defs>
            <pattern id="ts-topo-dots" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" className="fill-zinc-200 dark:fill-zinc-800/80" />
            </pattern>
          </defs>
          <rect width={LOGICAL_W} height={LOGICAL_H} fill="url(#ts-topo-dots)" />

          {/* Zones */}
          {computedZones.map(({ zone, x, y, w, h }) => (
            <g key={zone.id}>
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx={12}
                strokeWidth={1.5}
                strokeDasharray={zone.dashed ? '6 4' : undefined}
                className={ZONE_FILL[zone.color] ?? ZONE_FILL.zinc}
              />
              <text
                x={x + 10}
                y={y + 15}
                className={cn(
                  'fill-current text-[11px] font-semibold tracking-wide',
                  ZONE_LABEL[zone.color] ?? ZONE_LABEL.zinc
                )}
              >
                {zone.label}
                {zone.sublabel ? ` · ${zone.sublabel}` : ''}
              </text>
            </g>
          ))}

          {/* Links */}
          {topology.links.map((link) => {
            const a = deviceById.get(link.source);
            const b = deviceById.get(link.target);
            if (!a || !b) return null;
            const midX = (a.x + b.x) / 2;
            const midY = (a.y + b.y) / 2;
            const srcTagX = a.x + (b.x - a.x) * 0.24;
            const srcTagY = a.y + (b.y - a.y) * 0.24;
            const dstTagX = b.x + (a.x - b.x) * 0.24;
            const dstTagY = b.y + (a.y - b.y) * 0.24;
            const isTrunkOrPo =
              link.linkType === 'trunk' || link.linkType === 'port-channel';
            const isSerial = link.linkType === 'serial';

            return (
              <g key={link.id}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  strokeWidth={isTrunkOrPo ? 3 : 2}
                  strokeDasharray={isSerial ? '5 4' : undefined}
                  className={cn(
                    isTrunkOrPo
                      ? 'stroke-blue-500/80 dark:stroke-blue-400/75'
                      : 'stroke-zinc-400 dark:stroke-zinc-600'
                  )}
                />
                <text
                  x={srcTagX}
                  y={srcTagY - 5}
                  textAnchor="middle"
                  className="fill-zinc-600 font-mono text-[9.5px] font-semibold dark:fill-zinc-400"
                >
                  {shortIntf(link.sourceIntf)}
                </text>
                <text
                  x={dstTagX}
                  y={dstTagY - 5}
                  textAnchor="middle"
                  className="fill-zinc-600 font-mono text-[9.5px] font-semibold dark:fill-zinc-400"
                >
                  {shortIntf(link.targetIntf)}
                </text>
                {(link.subnet || link.label) && (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x={-48}
                      y={-9}
                      width={96}
                      height={17}
                      rx={4}
                      className="fill-white/95 stroke-zinc-200 dark:fill-zinc-900/95 dark:stroke-zinc-700"
                      strokeWidth={0.8}
                    />
                    <text
                      x={0}
                      y={3}
                      textAnchor="middle"
                      className="fill-zinc-700 font-mono text-[9px] font-medium dark:fill-zinc-300"
                    >
                      {link.label ?? link.subnet}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Keyboard-accessible clickable device buttons anchored to SVG coordinates */}
        {topology.devices.map((dev) => {
          const isActive = dev.id === activeDeviceId;
          const isModified = modifiedSet.has(dev.id);
          const isPrimary = primarySet.has(dev.id);
          return (
            <button
              key={dev.id}
              type="button"
              onClick={() => onSelectDevice(dev.id)}
              aria-pressed={isActive}
              aria-label={`Open CLI console for ${dev.hostname} (${dev.role})`}
              style={{
                left: `${(dev.x / LOGICAL_W) * 100}%`,
                top: `${(dev.y / LOGICAL_H) * 100}%`,
              }}
              className={cn(
                'absolute flex min-w-[74px] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-lg border px-2 py-1.5 text-center shadow-sm transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500',
                isActive
                  ? 'z-20 scale-105 border-blue-500 bg-blue-600 text-white shadow-md ring-2 ring-blue-500/35'
                  : isPrimary
                    ? 'z-10 border-blue-300 bg-white text-zinc-900 hover:border-blue-500 hover:bg-blue-50 dark:border-blue-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-blue-950/60'
                    : 'z-10 border-zinc-300 bg-white text-zinc-800 hover:border-blue-400 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-blue-500 dark:hover:bg-zinc-800'
              )}
            >
              {isModified && (
                <span
                  aria-label="Modified config"
                  className={cn(
                    'absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-white dark:border-zinc-900',
                    isActive ? 'bg-amber-300' : 'bg-amber-500'
                  )}
                />
              )}
              <DeviceIcon
                deviceType={dev.deviceType}
                className={cn(
                  'h-4 w-4 shrink-0',
                  isActive ? 'text-white' : 'text-blue-600 dark:text-blue-400'
                )}
              />
              <span className="mt-0.5 font-mono text-[10.5px] font-bold leading-tight">
                {dev.hostname}
              </span>
              {dev.loopbackIp && (
                <span
                  className={cn(
                    'font-mono text-[8.5px] leading-tight',
                    isActive ? 'text-blue-100' : 'text-zinc-500 dark:text-zinc-400'
                  )}
                >
                  {dev.loopbackIp}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
