'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Move,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface InteractiveSvgViewportRenderProps {
  zoom: number;
  pan: { x: number; y: number };
  viewBox: string;
  isFullscreen: boolean;
  isZoomActive: boolean;
  wasDraggingRef: React.MutableRefObject<boolean>;
  resetView: () => void;
}

export interface InteractiveSvgViewportProps {
  /** Logical width of the SVG coordinate space at 100% zoom. */
  contentWidth: number;
  /** Logical height of the SVG coordinate space at 100% zoom. */
  contentHeight: number;
  /** Minimum zoom multiplier (default 0.65). */
  minZoom?: number;
  /** Maximum zoom multiplier (default 3.0). */
  maxZoom?: number;
  /** When this key changes, zoom and pan reset cleanly to 1x centered. */
  resetKey?: string | number;
  /** Optional title displayed in fullscreen header. */
  title?: string;
  /** Optional subtitle displayed in fullscreen header. */
  subtitle?: string;
  /** Additional classes for the outer viewport frame (inline mode). */
  className?: string;
  /** Responsive height classes for the SVG canvas area in inline mode. */
  canvasHeightClassName?: string;
  /** Optional desktop hint string (auto-switches between active/inactive if omitted). */
  desktopHintActive?: string;
  desktopHintIdle?: string;
  /** Optional mobile hint string. */
  mobileHint?: string;
  /** Optional floating overlay positioned top-left inside the canvas (e.g., copied toast). */
  overlayTopLeft?: React.ReactNode;
  /** Optional footer bar shown inside fullscreen mode (e.g., selected node/link inspector). */
  fullscreenFooter?: React.ReactNode;
  /** Render function receiving the computed viewBox, zoom, pan, and drag guard ref. */
  children: (props: InteractiveSvgViewportRenderProps) => React.ReactNode;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getRenderedMetrics(
  rect: DOMRect,
  vbW: number,
  vbH: number
): { scale: number; offsetX: number; offsetY: number } {
  const safeW = Math.max(1, rect.width);
  const safeH = Math.max(1, rect.height);
  const scale = Math.min(safeW / vbW, safeH / vbH) || 1;
  const renderedW = vbW * scale;
  const renderedH = vbH * scale;
  return {
    scale,
    offsetX: (safeW - renderedW) / 2,
    offsetY: (safeH - renderedH) / 2,
  };
}

export function InteractiveSvgViewport({
  contentWidth,
  contentHeight,
  minZoom = 0.65,
  maxZoom = 3.0,
  resetKey,
  title,
  subtitle,
  className,
  canvasHeightClassName = 'h-[320px] sm:h-[440px] lg:h-[520px]',
  desktopHintActive = 'Scroll or pinch to zoom (Esc to release) · Drag to pan',
  desktopHintIdle = 'Click to enable scroll zoom · Pinch to zoom · Drag to pan',
  mobileHint = 'Pinch with 2 fingers to zoom · Tap expand for full screen',
  overlayTopLeft,
  fullscreenFooter,
  children,
}: InteractiveSvgViewportProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isZoomActive, setIsZoomActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  const isFullscreenRef = useRef(isFullscreen);
  const wasDraggingRef = useRef(false);
  const dragClearTimerRef = useRef<number | null>(null);

  zoomRef.current = zoom;
  panRef.current = pan;
  isFullscreenRef.current = isFullscreen;

  const markDragged = useCallback(() => {
    wasDraggingRef.current = true;
    if (dragClearTimerRef.current !== null) {
      window.clearTimeout(dragClearTimerRef.current);
      dragClearTimerRef.current = null;
    }
  }, []);

  const scheduleClearDragged = useCallback(() => {
    if (dragClearTimerRef.current !== null) {
      window.clearTimeout(dragClearTimerRef.current);
    }
    dragClearTimerRef.current = window.setTimeout(() => {
      wasDraggingRef.current = false;
      dragClearTimerRef.current = null;
    }, 60);
  }, []);

  useEffect(() => {
    return () => {
      if (dragClearTimerRef.current !== null) {
        window.clearTimeout(dragClearTimerRef.current);
      }
    };
  }, []);

  const clampPan = useCallback(
    (nextX: number, nextY: number, z: number) => {
      const vbW = contentWidth / z;
      const vbH = contentHeight / z;
      const minX = -vbW * 0.3;
      const maxX = contentWidth - vbW * 0.7;
      const minY = -vbH * 0.3;
      const maxY = contentHeight - vbH * 0.7;
      return {
        x: clamp(nextX, minX, maxX),
        y: clamp(nextY, minY, maxY),
      };
    },
    [contentWidth, contentHeight]
  );

  const applyZoomAtClientPoint = useCallback(
    (nextZoomRaw: number, clientX?: number, clientY?: number) => {
      const nextZoom = clamp(
        Number(nextZoomRaw.toFixed(3)),
        minZoom,
        maxZoom
      );
      const prevZoom = zoomRef.current;
      const prevPan = panRef.current;
      const prevVbW = contentWidth / prevZoom;
      const prevVbH = contentHeight / prevZoom;
      const nextVbW = contentWidth / nextZoom;
      const nextVbH = contentHeight / nextZoom;

      let nextPan: { x: number; y: number };
      const el = stageRef.current;

      if (el && clientX !== undefined && clientY !== undefined) {
        const rect = el.getBoundingClientRect();
        const prevMetrics = getRenderedMetrics(rect, prevVbW, prevVbH);
        const anchorSvgX =
          prevPan.x + (clientX - rect.left - prevMetrics.offsetX) / prevMetrics.scale;
        const anchorSvgY =
          prevPan.y + (clientY - rect.top - prevMetrics.offsetY) / prevMetrics.scale;

        const nextMetrics = getRenderedMetrics(rect, nextVbW, nextVbH);
        const rawX =
          anchorSvgX - (clientX - rect.left - nextMetrics.offsetX) / nextMetrics.scale;
        const rawY =
          anchorSvgY - (clientY - rect.top - nextMetrics.offsetY) / nextMetrics.scale;
        nextPan = clampPan(rawX, rawY, nextZoom);
      } else {
        const focalX = prevPan.x + prevVbW * 0.5;
        const focalY = prevPan.y + prevVbH * 0.5;
        nextPan = clampPan(
          focalX - nextVbW * 0.5,
          focalY - nextVbH * 0.5,
          nextZoom
        );
      }

      zoomRef.current = nextZoom;
      panRef.current = nextPan;
      setZoom(nextZoom);
      setPan(nextPan);
    },
    [clampPan, contentWidth, contentHeight, minZoom, maxZoom]
  );

  const resetView = useCallback(() => {
    zoomRef.current = 1;
    panRef.current = { x: 0, y: 0 };
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  // Reset zoom/pan when caller switches diagram/topic
  useEffect(() => {
    resetView();
    setIsZoomActive(false);
  }, [resetKey, resetView]);

  // Keep pan centered / clamped when logical dimensions change dynamically
  useEffect(() => {
    if (Math.abs(zoomRef.current - 1) < 0.005) {
      panRef.current = { x: 0, y: 0 };
      setPan({ x: 0, y: 0 });
    } else {
      const clamped = clampPan(panRef.current.x, panRef.current.y, zoomRef.current);
      panRef.current = clamped;
      setPan(clamped);
    }
  }, [contentWidth, contentHeight, clampPan]);

  // Lock body scroll in fullscreen mode and handle Escape key
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  // Release desktop scroll-zoom when clicking outside or pressing Escape
  useEffect(() => {
    if (!isZoomActive || isFullscreen) return;

    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (stageRef.current && !stageRef.current.contains(e.target as Node)) {
        setIsZoomActive(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsZoomActive(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isZoomActive, isFullscreen]);

  // Non-passive wheel listener: trackpad pinch (ctrlKey) always works; mouse wheel works when active or fullscreen
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      const isPinchWheel = e.ctrlKey;
      if (!isPinchWheel && !isZoomActive && !isFullscreenRef.current) return;

      e.preventDefault();
      const factor = isPinchWheel
        ? Math.exp(-e.deltaY * 0.008)
        : e.deltaY < 0
          ? 1.14
          : 0.88;
      applyZoomAtClientPoint(zoomRef.current * factor, e.clientX, e.clientY);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [applyZoomAtClientPoint, isZoomActive]);

  // Native Touch Events for rock-solid iOS Safari & Android Chrome 2-finger pinch-zoom + pan + double-tap
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    let pinchState: {
      startDist: number;
      startZoom: number;
      anchorSvgX: number;
      anchorSvgY: number;
    } | null = null;

    let touchPanState: {
      clientX: number;
      clientY: number;
      panX: number;
      panY: number;
      moved: boolean;
    } | null = null;

    let lastTapTime = 0;
    let lastTapX = 0;
    let lastTapY = 0;

    const beginPinch = (t1: Touch, t2: Touch) => {
      const rect = el.getBoundingClientRect();
      const midX = (t1.clientX + t2.clientX) / 2;
      const midY = (t1.clientY + t2.clientY) / 2;
      const dist = Math.max(1, Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY));
      const curZoom = zoomRef.current;
      const curPan = panRef.current;
      const vbW = contentWidth / curZoom;
      const vbH = contentHeight / curZoom;
      const metrics = getRenderedMetrics(rect, vbW, vbH);

      pinchState = {
        startDist: dist,
        startZoom: curZoom,
        anchorSvgX: curPan.x + (midX - rect.left - metrics.offsetX) / metrics.scale,
        anchorSvgY: curPan.y + (midY - rect.top - metrics.offsetY) / metrics.scale,
      };
      touchPanState = null;
      markDragged();
      setIsPanning(true);
    };

    const handleTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button[data-viewport-control="true"]')) {
        return;
      }

      if (e.touches.length >= 2) {
        // Prevent browser page pinch-zoom immediately
        e.preventDefault();
        beginPinch(e.touches[0], e.touches[1]);
        return;
      }

      if (e.touches.length === 1) {
        const touch = e.touches[0];
        const now = Date.now();
        const isOnInteractiveElement = Boolean(
          target?.closest('button, a, [data-interactive-svg="true"]')
        );

        // Double-tap on canvas toggles 1x <-> 1.8x zoom at tap point
        if (
          !isOnInteractiveElement &&
          now - lastTapTime < 300 &&
          Math.hypot(touch.clientX - lastTapX, touch.clientY - lastTapY) < 28
        ) {
          e.preventDefault();
          lastTapTime = 0;
          if (zoomRef.current > 1.15) {
            resetView();
          } else {
            applyZoomAtClientPoint(1.8, touch.clientX, touch.clientY);
          }
          return;
        }
        lastTapTime = now;
        lastTapX = touch.clientX;
        lastTapY = touch.clientY;

        // Allow 1-finger panning when zoomed in or in fullscreen; otherwise let 1-finger vertical swipe scroll the page
        if (zoomRef.current > 1.01 || isFullscreenRef.current) {
          touchPanState = {
            clientX: touch.clientX,
            clientY: touch.clientY,
            panX: panRef.current.x,
            panY: panRef.current.y,
            moved: false,
          };
          setIsPanning(true);
        } else {
          touchPanState = null;
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        e.preventDefault();
        if (!pinchState) {
          beginPinch(e.touches[0], e.touches[1]);
          return;
        }
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const rect = el.getBoundingClientRect();
        const curDist = Math.max(
          1,
          Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY)
        );
        const midX = (t1.clientX + t2.clientX) / 2;
        const midY = (t1.clientY + t2.clientY) / 2;

        const nextZoom = clamp(
          Number((pinchState.startZoom * (curDist / pinchState.startDist)).toFixed(3)),
          minZoom,
          maxZoom
        );
        const nextVbW = contentWidth / nextZoom;
        const nextVbH = contentHeight / nextZoom;
        const nextMetrics = getRenderedMetrics(rect, nextVbW, nextVbH);

        const rawPanX =
          pinchState.anchorSvgX - (midX - rect.left - nextMetrics.offsetX) / nextMetrics.scale;
        const rawPanY =
          pinchState.anchorSvgY - (midY - rect.top - nextMetrics.offsetY) / nextMetrics.scale;
        const nextPan = clampPan(rawPanX, rawPanY, nextZoom);

        zoomRef.current = nextZoom;
        panRef.current = nextPan;
        setZoom(nextZoom);
        setPan(nextPan);
        return;
      }

      if (e.touches.length === 1 && touchPanState) {
        e.preventDefault();
        const touch = e.touches[0];
        const dxPx = touch.clientX - touchPanState.clientX;
        const dyPx = touch.clientY - touchPanState.clientY;
        if (Math.hypot(dxPx, dyPx) > 5) {
          touchPanState.moved = true;
          markDragged();
        }
        const rect = el.getBoundingClientRect();
        const curZoom = zoomRef.current;
        const metrics = getRenderedMetrics(
          rect,
          contentWidth / curZoom,
          contentHeight / curZoom
        );
        const nextPan = clampPan(
          touchPanState.panX - dxPx / metrics.scale,
          touchPanState.panY - dyPx / metrics.scale,
          curZoom
        );
        panRef.current = nextPan;
        setPan(nextPan);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2 && pinchState) {
        pinchState = null;
        // Seamlessly hand off to 1-finger pan if one finger remains and canvas is zoomed or fullscreen
        if (e.touches.length === 1 && (zoomRef.current > 1.01 || isFullscreenRef.current)) {
          const remaining = e.touches[0];
          touchPanState = {
            clientX: remaining.clientX,
            clientY: remaining.clientY,
            panX: panRef.current.x,
            panY: panRef.current.y,
            moved: true,
          };
          return;
        }
      }

      if (e.touches.length === 0) {
        touchPanState = null;
        pinchState = null;
        setIsPanning(false);
        scheduleClearDragged();
      }
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: false });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    el.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [
    applyZoomAtClientPoint,
    clampPan,
    contentWidth,
    contentHeight,
    markDragged,
    maxZoom,
    minZoom,
    resetView,
    scheduleClearDragged,
  ]);

  // Desktop mouse / pen drag-to-pan (touch is handled natively above)
  const mousePanStartRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
    pointerId: number;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (e.button !== 0) return;
    setIsZoomActive(true);
    if ((e.target as HTMLElement).closest('button[data-viewport-control="true"]')) {
      return;
    }
    mousePanStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: panRef.current.x,
      panY: panRef.current.y,
      pointerId: e.pointerId,
    };
    setIsPanning(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const state = mousePanStartRef.current;
    if (!state || state.pointerId !== e.pointerId || !stageRef.current) return;

    const dxPx = e.clientX - state.clientX;
    const dyPx = e.clientY - state.clientY;
    if (Math.hypot(dxPx, dyPx) > 4) {
      markDragged();
    }
    const rect = stageRef.current.getBoundingClientRect();
    const curZoom = zoomRef.current;
    const metrics = getRenderedMetrics(
      rect,
      contentWidth / curZoom,
      contentHeight / curZoom
    );
    const nextPan = clampPan(
      state.panX - dxPx / metrics.scale,
      state.panY - dyPx / metrics.scale,
      curZoom
    );
    panRef.current = nextPan;
    setPan(nextPan);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (mousePanStartRef.current) {
      mousePanStartRef.current = null;
      setIsPanning(false);
      scheduleClearDragged();
    }
  };

  const vbW = contentWidth / zoom;
  const vbH = contentHeight / zoom;
  const viewBox = `${pan.x.toFixed(1)} ${pan.y.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`;
  const isTouchLocked = zoom > 1.01 || isFullscreen;

  const controlsBar = (
    <div
      data-viewport-control="true"
      className="absolute right-2.5 top-2.5 z-20 flex items-center gap-0.5 rounded-lg border border-zinc-200/90 bg-white/95 p-1 shadow-sm backdrop-blur-sm dark:border-zinc-700/90 dark:bg-zinc-900/95 sm:right-3 sm:top-3 sm:gap-1"
    >
      <button
        type="button"
        data-viewport-control="true"
        onClick={() => applyZoomAtClientPoint(zoomRef.current / 1.25)}
        disabled={zoom <= minZoom + 0.01}
        aria-label="Zoom out"
        title="Zoom out"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-zinc-100 active:bg-zinc-200 disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-zinc-800 sm:h-7 sm:w-7"
      >
        <ZoomOut className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
      </button>
      <span className="min-w-[40px] text-center font-mono text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 sm:min-w-[44px]">
        {Math.round(zoom * 100)}%
      </span>
      <button
        type="button"
        data-viewport-control="true"
        onClick={() => applyZoomAtClientPoint(zoomRef.current * 1.25)}
        disabled={zoom >= maxZoom - 0.01}
        aria-label="Zoom in"
        title="Zoom in"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-zinc-100 active:bg-zinc-200 disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-zinc-800 sm:h-7 sm:w-7"
      >
        <ZoomIn className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
      </button>
      <span className="mx-0.5 h-4 w-px bg-zinc-200 dark:bg-zinc-700" />
      <button
        type="button"
        data-viewport-control="true"
        onClick={resetView}
        aria-label="Reset zoom and center view"
        title="Reset zoom and center view"
        className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-[11px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 active:bg-zinc-200 dark:text-zinc-200 dark:hover:bg-zinc-800 sm:h-7"
      >
        <RotateCcw className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
        <span className="hidden sm:inline">Reset</span>
      </button>
      <button
        type="button"
        data-viewport-control="true"
        onClick={() => setIsFullscreen((prev) => !prev)}
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Expand to fullscreen'}
        title={isFullscreen ? 'Exit fullscreen' : 'Expand to fullscreen'}
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-zinc-100 active:bg-zinc-200 dark:text-zinc-200 dark:hover:bg-zinc-800 sm:h-7 sm:w-7"
      >
        {isFullscreen ? (
          <Minimize2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
        ) : (
          <Maximize2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
        )}
      </button>
    </div>
  );

  const stageElement = (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className={cn(
        'relative overflow-hidden bg-zinc-50/95 bg-dot-grid transition-[border-color,box-shadow] dark:bg-zinc-950/95',
        isFullscreen
          ? 'min-h-0 flex-1 rounded-none border-0'
          : cn(
              'rounded-xl border',
              isZoomActive
                ? 'border-blue-400/80 ring-2 ring-blue-500/25 dark:border-blue-500/70 dark:ring-blue-400/25'
                : 'border-zinc-200 dark:border-zinc-800',
              className
            ),
        isPanning ? 'cursor-grabbing' : 'cursor-grab'
      )}
      style={{ touchAction: isTouchLocked ? 'none' : 'pan-y' }}
    >
      {controlsBar}

      {overlayTopLeft}

      {/* Mobile Hint Pill (shown on small screens) */}
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 inline-flex items-center gap-1.5 rounded-md border border-zinc-200/80 bg-white/90 px-2 py-1 text-[10px] font-medium text-zinc-500 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-400 sm:hidden">
        <Move className="h-3 w-3 shrink-0" />
        <span>
          {zoom > 1.05
            ? 'Drag to pan · Pinch to zoom'
            : mobileHint}
        </span>
      </div>

      {/* Desktop Hint Pill */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-20 hidden items-center gap-1.5 rounded-md border border-zinc-200/80 bg-white/90 px-2.5 py-1 text-[10px] font-medium text-zinc-500 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-400 sm:inline-flex">
        <Move className="h-3 w-3 shrink-0" />
        <span>{isZoomActive || isFullscreen ? desktopHintActive : desktopHintIdle}</span>
      </div>

      <div
        className={cn(
          'w-full select-none',
          isFullscreen ? 'h-full' : canvasHeightClassName
        )}
      >
        {children({
          zoom,
          pan,
          viewBox,
          isFullscreen,
          isZoomActive,
          wasDraggingRef,
          resetView,
        })}
      </div>
    </div>
  );

  if (!isFullscreen) {
    return stageElement;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ? `${title} fullscreen view` : 'Fullscreen diagram view'}
      className="fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col bg-white dark:bg-zinc-950"
    >
      {/* Fullscreen Top Bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white/95 px-3 py-2.5 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95 sm:px-5">
        <div className="min-w-0">
          {title && (
            <h3 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
              {subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsFullscreen(false)}
          aria-label="Close fullscreen view"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <X className="h-4 w-4" />
          <span>Done</span>
        </button>
      </div>

      {/* Fullscreen Interactive Canvas */}
      {stageElement}

      {/* Optional Fullscreen Footer (e.g., node/link inspector strip) */}
      {fullscreenFooter && (
        <div className="shrink-0 border-t border-zinc-200 bg-white px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900 sm:px-5">
          {fullscreenFooter}
        </div>
      )}
    </div>
  );
}
