import type { DeployDrawingSpec } from './protocol';
import type { LabManifest } from './labManifest';

// Approximate GNS3 router/switch symbol size (top-left is node.x, node.y)
const NODE_SYMBOL_W = 66;
const NODE_SYMBOL_H = 45;
const NODE_CENTER_DX = 33;
const NODE_CENTER_DY = 22;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function rectsOverlap(a: Rect, b: Rect, margin = 4): boolean {
  return (
    a.x < b.x + b.w + margin &&
    a.x + a.w + margin > b.x &&
    a.y < b.y + b.h + margin &&
    a.y + a.h + margin > b.y
  );
}

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeHex(color: string | undefined, fallback: string): string {
  if (!color) return fallback;
  return /^#[0-9a-fA-F]{6}$/.test(color) ? color.toLowerCase() : fallback;
}

/**
 * Single-primitive GNS3 RectElement SVG (<rect> ONLY — never mix with <text>).
 */
export function buildRectSvg(options: {
  width: number;
  height: number;
  fill: string;
  fillOpacity: number;
  stroke: string;
  strokeWidth: number;
  strokeDasharray?: string;
}): string {
  const w = Math.max(12, Math.round(options.width));
  const h = Math.max(12, Math.round(options.height));
  const fill = sanitizeHex(options.fill, '#ffffff');
  const stroke = sanitizeHex(options.stroke, '#94a3b8');
  const dashAttr = options.strokeDasharray
    ? ` stroke-dasharray="${options.strokeDasharray}"`
    : '';

  return (
    `<svg height="${h}" width="${w}">` +
    `<rect fill="${fill}" fill-opacity="${options.fillOpacity.toFixed(2)}" ` +
    `height="${h}" width="${w}" stroke="${stroke}" stroke-width="${options.strokeWidth}"${dashAttr} />` +
    `</svg>`
  );
}

/**
 * Single-primitive GNS3 TextItem SVG (<text> ONLY — NO x/y attributes on <text>).
 */
export function buildTextSvg(options: {
  text: string;
  width: number;
  height: number;
  fill: string;
  fontSize: number;
  fontFamily?: 'TypeWriter' | 'Sans Serif';
  fontWeight?: 'bold' | 'normal';
}): string {
  const w = Math.max(16, Math.round(options.width));
  const h = Math.max(14, Math.round(options.height));
  const fill = sanitizeHex(options.fill, '#0f172a');
  const fontFamily = options.fontFamily ?? 'TypeWriter';
  const fontWeight = options.fontWeight ?? 'bold';
  const fontSize = options.fontSize.toFixed(1);
  const escaped = escapeXml(options.text);

  return (
    `<svg height="${h}" width="${w}">` +
    `<text fill="${fill}" fill-opacity="1.0" font-family="${fontFamily}" ` +
    `font-size="${fontSize}" font-weight="${fontWeight}">${escaped}</text>` +
    `</svg>`
  );
}

/**
 * Helper that measures text box dimensions based on line count and max line length.
 */
function measurePill(text: string, charWidth = 7.8, lineHeight = 16, padX = 18, padY = 10, minW = 96) {
  const lines = text.split('\n');
  const maxChars = Math.max(1, ...lines.map((l) => l.length));
  const width = Math.max(minW, Math.round(maxChars * charWidth + padX));
  const height = Math.round(lines.length * lineHeight + padY);
  return { width, height, lines };
}

/**
 * Emits a 2-drawing composite pill (separate <rect> at zRect and <text> at zText).
 */
function emitPillDrawings(
  drawings: DeployDrawingSpec[],
  options: {
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
    bgHex: string;
    bgOpacity?: number;
    borderHex: string;
    borderWidth?: number;
    textHex: string;
    fontSize: number;
    fontFamily?: 'TypeWriter' | 'Sans Serif';
    zRect: number;
    zText: number;
  },
): void {
  const rx = Math.round(options.x);
  const ry = Math.round(options.y);
  const rw = Math.round(options.width);
  const rh = Math.round(options.height);

  drawings.push({
    svg: buildRectSvg({
      width: rw,
      height: rh,
      fill: options.bgHex,
      fillOpacity: options.bgOpacity ?? 0.95,
      stroke: options.borderHex,
      strokeWidth: options.borderWidth ?? 1,
    }),
    x: rx,
    y: ry,
    z: options.zRect,
    locked: false,
  });

  drawings.push({
    svg: buildTextSvg({
      text: options.text,
      width: Math.max(16, rw - 12),
      height: Math.max(14, rh - 6),
      fill: options.textHex,
      fontSize: options.fontSize,
      fontFamily: options.fontFamily ?? 'TypeWriter',
      fontWeight: 'bold',
    }),
    x: rx + 9,
    y: ry + 5,
    z: options.zText,
    locked: false,
  });
}

export interface Gns3TopologyTransform {
  nodePositions: Record<string, { x: number; y: number }>;
  nodeCenters: Record<string, { cx: number; cy: number }>;
  transformPoint: (x: number, y: number) => { x: number; y: number };
  scaleX: number;
  scaleY: number;
}

/**
 * Scales web topology coordinates proportionally with generous GNS3 spacing
 * (min 380px horizontal between adjacent columns, min 280px vertical between rows)
 * and centers the layout around (0, 0).
 */
export function mapTopologyToGns3(
  nodes: Array<{ id: string; x: number; y: number }>,
  minHorizontalPx = 380,
  minVerticalPx = 280,
): Gns3TopologyTransform {
  if (nodes.length === 0) {
    return {
      nodePositions: {},
      nodeCenters: {},
      transformPoint: (x, y) => ({ x: Math.round(x), y: Math.round(y) }),
      scaleX: 1,
      scaleY: 1,
    };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const n of nodes) {
    if (n.x < minX) minX = n.x;
    if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.y > maxY) maxY = n.y;
  }

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  // Compute smallest non-trivial horizontal & vertical step between nodes
  let minDx = Infinity;
  let minDy = Infinity;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = Math.abs(nodes[i].x - nodes[j].x);
      const dy = Math.abs(nodes[i].y - nodes[j].y);
      if (dx > 25 && dy < 120 && dx < minDx) minDx = dx;
      if (dy > 25 && dx < 120 && dy < minDy) minDy = dy;
    }
  }

  // Fallback to general pairwise deltas if layout is purely diagonal
  if (!Number.isFinite(minDx)) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = Math.abs(nodes[i].x - nodes[j].x);
        if (dx > 25 && dx < minDx) minDx = dx;
      }
    }
  }
  if (!Number.isFinite(minDy)) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dy = Math.abs(nodes[i].y - nodes[j].y);
        if (dy > 25 && dy < minDy) minDy = dy;
      }
    }
  }

  let scaleX = 1;
  if (Number.isFinite(minDx) && minDx < minHorizontalPx) {
    scaleX = Math.min(3.2, minHorizontalPx / minDx);
  }

  let scaleY = 1;
  if (Number.isFinite(minDy) && minDy < minVerticalPx) {
    scaleY = Math.min(3.2, minVerticalPx / minDy);
  }

  const transformPoint = (x: number, y: number) => ({
    x: Math.round((x - centerX) * scaleX),
    y: Math.round((y - centerY) * scaleY),
  });

  const nodePositions: Record<string, { x: number; y: number }> = {};
  const nodeCenters: Record<string, { cx: number; cy: number }> = {};
  for (const n of nodes) {
    const pos = transformPoint(n.x, n.y);
    nodePositions[n.id] = pos;
    nodeCenters[n.id] = {
      cx: pos.x + NODE_CENTER_DX,
      cy: pos.y + NODE_CENTER_DY,
    };
  }

  return { nodePositions, nodeCenters, transformPoint, scaleX, scaleY };
}

/**
 * Generates clean, single-primitive GNS3 drawings for zones, zone titles,
 * lab title card, midpoint link subnet pills, and link-aware node loopback pills.
 */
export function buildDrawingsForManifest(
  manifest: LabManifest,
  transform?: Gns3TopologyTransform,
): { transform: Gns3TopologyTransform; drawings: DeployDrawingSpec[] } {
  const tf = transform ?? mapTopologyToGns3(manifest.nodes);
  const drawings: DeployDrawingSpec[] = [];

  // Track occupied rectangles for collision avoidance (nodes + hostnames + placed labels)
  const nodeKeepOuts: Rect[] = manifest.nodes.map((n) => {
    const pos = tf.nodePositions[n.id];
    // Include GNS3's hostname area above the icon (y - 26 .. y + 48)
    return {
      x: (pos?.x ?? 0) - 22,
      y: (pos?.y ?? 0) - 28,
      w: NODE_SYMBOL_W + 44,
      h: NODE_SYMBOL_H + 34,
    };
  });

  const placedLabels: Rect[] = [];

  const collidesWithAny = (r: Rect): boolean => {
    for (const ko of nodeKeepOuts) {
      if (rectsOverlap(r, ko, 4)) return true;
    }
    for (const pl of placedLabels) {
      if (rectsOverlap(r, pl, 6)) return true;
    }
    return false;
  };

  // 1. Zones (z: 0 rect, staggered borders for overlapping ABRs, separate non-colliding corner titles)
  const zoneRects: Rect[] = [];
  const zones = manifest.zones ?? [];
  const cornerOrder: Array<'top-left' | 'bottom-left' | 'top-right' | 'bottom-right'> = [
    'top-left',
    'bottom-left',
    'top-right',
    'bottom-right',
  ];

  for (let zi = 0; zi < zones.length; zi++) {
    const zone = zones[zi];
    const colorHex = sanitizeHex(zone.color, '#2563eb');
    const stagger = (zi % 3) * 14;

    let zx: number;
    let zy: number;
    let zw: number;
    let zh: number;

    if (zone.nodeIds && zone.nodeIds.length > 0) {
      const pts = zone.nodeIds
        .map((id) => tf.nodePositions[id])
        .filter((p): p is { x: number; y: number } => Boolean(p));
      if (pts.length === 0) continue;

      const padX = 72 + stagger;
      const padTop = 72 + stagger;
      const padBottom = 68 + stagger;

      const zMinX = Math.min(...pts.map((p) => p.x)) - padX;
      const zMaxX = Math.max(...pts.map((p) => p.x + NODE_SYMBOL_W)) + padX;
      const zMinY = Math.min(...pts.map((p) => p.y - 24)) - padTop;
      const zMaxY = Math.max(...pts.map((p) => p.y + NODE_SYMBOL_H)) + padBottom;

      zx = Math.round(zMinX);
      zy = Math.round(zMinY);
      zw = Math.round(zMaxX - zMinX);
      zh = Math.round(zMaxY - zMinY);
    } else if (
      zone.x !== undefined &&
      zone.y !== undefined &&
      zone.width !== undefined &&
      zone.height !== undefined
    ) {
      const topLeft = tf.transformPoint(zone.x, zone.y);
      zx = topLeft.x - stagger;
      zy = topLeft.y - stagger;
      zw = Math.round(zone.width * tf.scaleX) + stagger * 2;
      zh = Math.round(zone.height * tf.scaleY) + stagger * 2;
    } else {
      continue;
    }

    zoneRects.push({ x: zx, y: zy, w: zw, h: zh });

    // Zone dashed box (<rect> only, z: 0)
    drawings.push({
      svg: buildRectSvg({
        width: zw,
        height: zh,
        fill: colorHex,
        fillOpacity: 0.07,
        stroke: colorHex,
        strokeWidth: 2,
        strokeDasharray: '6,4',
      }),
      x: zx,
      y: zy,
      z: 0,
      locked: false,
    });

    // Zone title pill + text (separate <rect> at z: 1 and <text> at z: 2)
    const { width: pillW, height: pillH } = measurePill(zone.label, 7.6, 15, 18, 8, 100);
    const preferred = zone.labelPosition ?? cornerOrder[zi % cornerOrder.length];
    const tryOrder = [preferred, ...cornerOrder.filter((c) => c !== preferred)];

    const cornerRect = (corner: 'top-left' | 'bottom-left' | 'top-right' | 'bottom-right'): Rect => {
      switch (corner) {
        case 'top-left':
          return { x: zx + 12, y: zy + 10, w: pillW, h: pillH };
        case 'bottom-left':
          return { x: zx + 12, y: zy + zh - pillH - 10, w: pillW, h: pillH };
        case 'top-right':
          return { x: zx + zw - pillW - 12, y: zy + 10, w: pillW, h: pillH };
        case 'bottom-right':
          return { x: zx + zw - pillW - 12, y: zy + zh - pillH - 10, w: pillW, h: pillH };
      }
    };

    let chosenTitleRect = cornerRect(tryOrder[0]);
    let foundClean = false;
    for (const c of tryOrder) {
      const cand = cornerRect(c);
      if (!collidesWithAny(cand)) {
        chosenTitleRect = cand;
        foundClean = true;
        break;
      }
    }
    if (!foundClean) {
      // Nudge downward/upward until free of collisions with previously placed labels
      let attempts = 0;
      while (collidesWithAny(chosenTitleRect) && attempts < 8) {
        chosenTitleRect = { ...chosenTitleRect, y: chosenTitleRect.y + pillH + 6 };
        attempts += 1;
      }
    }

    placedLabels.push(chosenTitleRect);
    emitPillDrawings(drawings, {
      text: zone.label,
      x: chosenTitleRect.x,
      y: chosenTitleRect.y,
      width: chosenTitleRect.w,
      height: chosenTitleRect.h,
      bgHex: '#ffffff',
      bgOpacity: 0.92,
      borderHex: colorHex,
      borderWidth: 1,
      textHex: colorHex,
      fontSize: 10.0,
      fontFamily: 'Sans Serif',
      zRect: 1,
      zText: 2,
    });
  }

  // 2. Crisp Light Lab Title Header (~65px above top-most zone or top-most node)
  const topAnchorY =
    zoneRects.length > 0
      ? Math.min(...zoneRects.map((r) => r.y))
      : Object.values(tf.nodePositions).length > 0
        ? Math.min(...Object.values(tf.nodePositions).map((p) => p.y - 28))
        : 0;

  const titleText = `[${manifest.certification}] ${manifest.title}`;
  const trimmedTitle = titleText.length > 76 ? `${titleText.slice(0, 73)}...` : titleText;
  const trimmedSub = manifest.titleSubtitle
    ? manifest.titleSubtitle.length > 82
      ? `${manifest.titleSubtitle.slice(0, 79)}...`
      : manifest.titleSubtitle
    : '';
  const fullHeaderText = trimmedSub ? `${trimmedTitle}\n${trimmedSub}` : trimmedTitle;
  const titleMetrics = measurePill(fullHeaderText, 8.6, 20, 28, 16, 260);
  const titleX = Math.round(-titleMetrics.width / 2);
  const titleY = Math.round(topAnchorY - titleMetrics.height - 65);

  emitPillDrawings(drawings, {
    text: fullHeaderText,
    x: titleX,
    y: titleY,
    width: titleMetrics.width,
    height: titleMetrics.height,
    bgHex: '#ffffff',
    bgOpacity: 0.96,
    borderHex: '#cbd5e1',
    borderWidth: 1,
    textHex: '#0f172a',
    fontSize: 12.5,
    fontFamily: 'Sans Serif',
    zRect: 0,
    zText: 1,
  });

  // 3. Link-Aware Node Loopback / Subtitle Pills (z: 2 rect, z: 3 text)
  for (const node of manifest.nodes) {
    if (!node.subtitle) continue;
    const pos = tf.nodePositions[node.id];
    const center = tf.nodeCenters[node.id];
    if (!pos || !center) continue;

    // Check if any connected link goes downward within +-35 deg of straight down
    let hasDownwardLink = false;
    for (const link of manifest.links) {
      let peerId: string | null = null;
      if (link.a.nodeId === node.id) peerId = link.b.nodeId;
      else if (link.b.nodeId === node.id) peerId = link.a.nodeId;
      if (!peerId) continue;

      const peerCenter = tf.nodeCenters[peerId];
      if (!peerCenter) continue;
      const dx = peerCenter.cx - center.cx;
      const dy = peerCenter.cy - center.cy;
      if (dy > 10) {
        const angleFromDownDeg = Math.abs((Math.atan2(dx, dy) * 180) / Math.PI);
        if (angleFromDownDeg <= 35) {
          hasDownwardLink = true;
          break;
        }
      }
    }

    const { width: pillW, height: pillH } = measurePill(node.subtitle, 7.2, 14, 16, 8, 86);

    const defaultBelow: Rect = {
      x: Math.round(center.cx - pillW / 2),
      y: Math.round(pos.y + 54),
      w: pillW,
      h: pillH,
    };
    const bottomLeft: Rect = {
      x: Math.round(pos.x - pillW - 14),
      y: Math.round(pos.y + 42),
      w: pillW,
      h: pillH,
    };
    const topRight: Rect = {
      x: Math.round(pos.x + NODE_SYMBOL_W + 14),
      y: Math.round(pos.y - 4),
      w: pillW,
      h: pillH,
    };
    const bottomRight: Rect = {
      x: Math.round(pos.x + NODE_SYMBOL_W + 14),
      y: Math.round(pos.y + 42),
      w: pillW,
      h: pillH,
    };
    const topLeft: Rect = {
      x: Math.round(pos.x - pillW - 14),
      y: Math.round(pos.y - 4),
      w: pillW,
      h: pillH,
    };

    const candidates = hasDownwardLink
      ? [bottomLeft, topRight, bottomRight, topLeft, defaultBelow]
      : [defaultBelow, bottomLeft, bottomRight, topRight, topLeft];

    let chosen = candidates[0];
    for (const cand of candidates) {
      if (!collidesWithAny(cand)) {
        chosen = cand;
        break;
      }
    }

    placedLabels.push(chosen);
    emitPillDrawings(drawings, {
      text: node.subtitle,
      x: chosen.x,
      y: chosen.y,
      width: chosen.w,
      height: chosen.h,
      bgHex: '#f8fafc',
      bgOpacity: 0.96,
      borderHex: '#cbd5e1',
      borderWidth: 1,
      textHex: '#334155',
      fontSize: 9.0,
      fontFamily: 'TypeWriter',
      zRect: 2,
      zText: 3,
    });
  }

  // 4. One Crisp Midpoint Label per Link (NO colliding .1/.2 micro-pills)
  const pairCount = new Map<string, number>();

  for (const link of manifest.links) {
    const cA = tf.nodeCenters[link.a.nodeId];
    const cB = tf.nodeCenters[link.b.nodeId];
    if (!cA || !cB) continue;

    let labelText = '';
    if (link.protocolLabel && link.subnetLabel) {
      labelText = `${link.protocolLabel}\n${link.subnetLabel}`;
    } else if (link.subnetLabel && link.aIpLabel && link.bIpLabel) {
      labelText = `${link.subnetLabel} (${link.aIpLabel}-${link.bIpLabel})`;
    } else if (link.subnetLabel) {
      labelText = link.subnetLabel;
    } else if (link.protocolLabel) {
      labelText = link.protocolLabel;
    }

    if (!labelText) continue;

    const pairKey = [link.a.nodeId, link.b.nodeId].sort().join('::');
    const parallelIdx = pairCount.get(pairKey) ?? 0;
    pairCount.set(pairKey, parallelIdx + 1);

    const { width: pillW, height: pillH } = measurePill(labelText, 7.8, 16, 18, 10, 96);

    const dx = cB.cx - cA.cx;
    const dy = cB.cy - cA.cy;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const midX = (cA.cx + cB.cx) / 2;
    const midY = (cA.cy + cB.cy) / 2;

    let candPrimary: Rect;
    let candAlt: Rect;

    if (absDx >= absDy * 1.5) {
      // Horizontal link: offset ~34px above midpoint (below as alternate)
      const shift = 34 + parallelIdx * (pillH + 8);
      candPrimary = {
        x: Math.round(midX - pillW / 2),
        y: Math.round(midY - pillH / 2 - shift),
        w: pillW,
        h: pillH,
      };
      candAlt = {
        x: Math.round(midX - pillW / 2),
        y: Math.round(midY - pillH / 2 + shift),
        w: pillW,
        h: pillH,
      };
    } else if (absDy >= absDx * 1.5) {
      // Vertical link: offset ~20px to the right (left as alternate)
      const shift = 20 + parallelIdx * (pillW + 10);
      candPrimary = {
        x: Math.round(midX + shift),
        y: Math.round(midY - pillH / 2),
        w: pillW,
        h: pillH,
      };
      candAlt = {
        x: Math.round(midX - pillW - shift),
        y: Math.round(midY - pillH / 2),
        w: pillW,
        h: pillH,
      };
    } else {
      // Diagonal link: offset perpendicular by ~30px
      const len = Math.max(1, Math.hypot(dx, dy));
      const perpX = -dy / len;
      const perpY = dx / len;
      const shift = 30 + parallelIdx * (pillH + 8);
      candPrimary = {
        x: Math.round(midX + perpX * shift - pillW / 2),
        y: Math.round(midY + perpY * shift - pillH / 2),
        w: pillW,
        h: pillH,
      };
      candAlt = {
        x: Math.round(midX - perpX * shift - pillW / 2),
        y: Math.round(midY - perpY * shift - pillH / 2),
        w: pillW,
        h: pillH,
      };
    }

    const chosen = !collidesWithAny(candPrimary)
      ? candPrimary
      : !collidesWithAny(candAlt)
        ? candAlt
        : candPrimary;

    placedLabels.push(chosen);
    emitPillDrawings(drawings, {
      text: labelText,
      x: chosen.x,
      y: chosen.y,
      width: chosen.w,
      height: chosen.h,
      bgHex: '#ffffff',
      bgOpacity: 0.95,
      borderHex: '#94a3b8',
      borderWidth: 1,
      textHex: '#0f172a',
      fontSize: 9.5,
      fontFamily: 'TypeWriter',
      zRect: 2,
      zText: 3,
    });
  }

  return { transform: tf, drawings };
}
