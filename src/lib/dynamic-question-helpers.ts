import type { QuizQuestion } from '@/types';

let dynamicSequenceCounter = 0;

export function nextDynamicId(topicId: string, variantKey: string): string {
  dynamicSequenceCounter += 1;
  const rand = Math.random().toString(36).slice(2, 7);
  return `dyn-${topicId}-${variantKey}-${Date.now().toString(36)}-${dynamicSequenceCounter}-${rand}`;
}

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildOptions(
  correctText: string,
  distractorTexts: string[]
): {
  options: { id: string; text: string }[];
  correctOptionIds: string[];
} {
  const uniqueDistractors: string[] = [];
  const seen = new Set<string>([correctText.trim()]);

  for (const d of distractorTexts) {
    const trimmed = d.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      uniqueDistractors.push(trimmed);
    }
    if (uniqueDistractors.length === 3) break;
  }

  const combined = shuffleArray([
    { text: correctText, isCorrect: true },
    ...uniqueDistractors.map((text) => ({ text, isCorrect: false })),
  ]);

  const letters = ['a', 'b', 'c', 'd', 'e', 'f'];
  const options = combined.map((entry, idx) => ({
    id: letters[idx],
    text: entry.text,
  }));
  const correctIdx = combined.findIndex((entry) => entry.isCorrect);

  return {
    options,
    correctOptionIds: [letters[correctIdx]],
  };
}

export type SectionSlot = `s${number}`;

export interface DynamicTemplate {
  variantKey: string;
  sectionSlots: SectionSlot[];
  generate: (resolvedSectionId: string) => QuizQuestion;
}

export function resolveSectionSlot(
  topicId: string,
  sectionId?: string
): SectionSlot | undefined {
  if (!sectionId) return undefined;
  const prefix = `${topicId}-`;
  if (!sectionId.startsWith(prefix)) return undefined;
  const suffix = sectionId.slice(prefix.length);
  if (/^s\d+$/.test(suffix)) {
    return suffix as SectionSlot;
  }
  return undefined;
}

export function resolveTargetSectionId(
  topicId: string,
  template: DynamicTemplate,
  requestedSectionId?: string
): string {
  if (requestedSectionId && requestedSectionId.startsWith(`${topicId}-s`)) {
    return requestedSectionId;
  }
  const slot = pick(template.sectionSlots);
  return `${topicId}-${slot}`;
}
