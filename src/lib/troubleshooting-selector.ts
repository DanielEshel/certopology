import type {
  TroubleshootingDifficulty,
  TroubleshootingLabDefinition,
} from '@/types/troubleshooting-lab';
import { TROUBLESHOOTING_LABS } from '@/data/troubleshooting/labs';

export interface SelectTroubleshootingLabsOptions {
  certId: string;
  topicIds?: string[];
  count: number;
  difficulty?: TroubleshootingDifficulty | 'all';
  isFullExamSimulation?: boolean;
  excludeLabIds?: string[];
}

function shuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Strictly returns ONLY `labType === 'troubleshoot'` labs matching the certification
 * (CCNA 200-301 or CCNP ENARSI 300-410; ENCOR skipped). Study Mode build labs are never returned.
 */
function getEligiblePool(
  certId: string,
  topicIds?: string[],
  difficulty?: TroubleshootingDifficulty | 'all'
): TroubleshootingLabDefinition[] {
  if (certId !== 'ccna-200-301' && certId !== 'ccnp-enarsi') {
    return [];
  }

  let pool = TROUBLESHOOTING_LABS.filter(
    (lab) => lab.labType === 'troubleshoot' && lab.certId === certId
  );

  if (difficulty && difficulty !== 'all') {
    pool = pool.filter((lab) => lab.difficulty === difficulty);
  }

  if (topicIds && topicIds.length > 0) {
    const targetSet = new Set(topicIds);
    const matches = pool.filter((lab) =>
      lab.topicIds.some((tid) => targetSet.has(tid))
    );
    return matches;
  }

  return pool;
}

export function getAvailableTroubleshootingLabCount(options: {
  certId: string;
  topicIds?: string[];
  difficulty?: TroubleshootingDifficulty | 'all';
}): number {
  return getEligiblePool(options.certId, options.topicIds, options.difficulty).length;
}

/**
 * Intelligent troubleshooting lab selector for Question Practice & Full Exam Simulation:
 * - Strictly excludes Study Mode build labs (`labType === 'troubleshoot'` only).
 * - Single-topic mode prioritizes single-topic labs first, then relevant cross-topic labs.
 * - Multi-topic mode auto-includes overlapping cross-topic labs.
 * - Full Exam Simulation weights `exam` (~50%) and `advanced` cross-topic (~50%) labs.
 * - Prevents session repeats using `excludeLabIds` (unseen first, seen only as fallback).
 */
export function selectTroubleshootingLabs(
  options: SelectTroubleshootingLabsOptions
): TroubleshootingLabDefinition[] {
  const targetCount = Math.max(0, Math.floor(options.count));
  if (targetCount === 0) return [];

  const pool = getEligiblePool(options.certId, options.topicIds, options.difficulty);
  if (pool.length === 0) return [];

  const excluded = new Set(options.excludeLabIds ?? []);
  const splitUnseen = (items: TroubleshootingLabDefinition[]) => [
    ...shuffle(items.filter((l) => !excluded.has(l.id))),
    ...shuffle(items.filter((l) => excluded.has(l.id))),
  ];

  // Full Exam Simulation weighting: ~50% exam, ~50% advanced cross-topic (fallback to rest)
  if (options.isFullExamSimulation && (!options.difficulty || options.difficulty === 'all')) {
    const advancedCross = splitUnseen(pool.filter((l) => l.difficulty === 'advanced' && l.isCrossTopic));
    const examTier = splitUnseen(pool.filter((l) => l.difficulty === 'exam'));
    const advancedSingle = splitUnseen(pool.filter((l) => l.difficulty === 'advanced' && !l.isCrossTopic));
    const foundational = splitUnseen(pool.filter((l) => l.difficulty === 'foundational'));

    const picked: TroubleshootingLabDefinition[] = [];
    const seen = new Set<string>();
    const pushUnique = (lab?: TroubleshootingLabDefinition) => {
      if (lab && !seen.has(lab.id) && picked.length < targetCount) {
        seen.add(lab.id);
        picked.push(lab);
      }
    };

    const advTarget = Math.ceil(targetCount / 2);
    for (const l of advancedCross) {
      if (picked.length >= advTarget) break;
      pushUnique(l);
    }
    for (const l of examTier) {
      if (picked.length >= targetCount) break;
      pushUnique(l);
    }
    for (const l of [...advancedCross, ...advancedSingle, ...foundational]) {
      if (picked.length >= targetCount) break;
      pushUnique(l);
    }
    return shuffle(picked);
  }

  // Single-topic mode: single-topic matches first, then related cross-topic labs
  if (options.topicIds && options.topicIds.length === 1) {
    const single = splitUnseen(pool.filter((l) => !l.isCrossTopic));
    const cross = splitUnseen(pool.filter((l) => l.isCrossTopic));
    return [...single, ...cross].slice(0, targetCount);
  }

  // Multi-topic mode: blend cross-topic & single-topic unseen labs first
  if (options.topicIds && options.topicIds.length > 1) {
    const cross = splitUnseen(pool.filter((l) => l.isCrossTopic));
    const single = splitUnseen(pool.filter((l) => !l.isCrossTopic));
    const blended: TroubleshootingLabDefinition[] = [];
    const maxLen = Math.max(cross.length, single.length);
    for (let i = 0; i < maxLen && blended.length < targetCount; i += 1) {
      if (i < single.length) blended.push(single[i]);
      if (i < cross.length && blended.length < targetCount) blended.push(cross[i]);
    }
    return blended.slice(0, targetCount);
  }

  return splitUnseen(pool).slice(0, targetCount);
}
