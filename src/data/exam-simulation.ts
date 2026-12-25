export interface ExamSimulationPreset {
  certId: string;
  label: string;
  minQuestions: number;
  maxQuestions: number;
  defaultQuestions: number;
  /** Suggested quick-pick question counts shown in setup UI */
  questionCountOptions: number[];
  /** Standard official exam duration in minutes */
  standardDurationMinutes: number;
  /** Automatic extension granted for candidates in non-English speaking countries */
  accommodationBonusMinutes: number;
  /** Approximate passing score benchmark percentage */
  passingScorePercent: number;
  /** Warning threshold in seconds (amber timer state) */
  warningThresholdSeconds: number;
  /** Critical threshold in seconds (red timer state) */
  criticalThresholdSeconds: number;
}

export const NON_ENGLISH_ACCOMMODATION_MINUTES = 30;
export const DEFAULT_PASSING_SCORE_PERCENT = 82.5;
export const DEFAULT_WARNING_THRESHOLD_SECONDS = 15 * 60;
export const DEFAULT_CRITICAL_THRESHOLD_SECONDS = 5 * 60;

/**
 * Central exam simulation configuration keyed by certification ID.
 * Add new certifications here to automatically enable Full Exam Simulation mode.
 */
export const EXAM_SIMULATION_PRESETS: Record<string, ExamSimulationPreset> = {
  'ccna-200-301': {
    certId: 'ccna-200-301',
    label: 'CCNA (200-301)',
    minQuestions: 100,
    maxQuestions: 120,
    defaultQuestions: 100,
    questionCountOptions: [100, 110, 120],
    standardDurationMinutes: 120,
    accommodationBonusMinutes: NON_ENGLISH_ACCOMMODATION_MINUTES,
    passingScorePercent: DEFAULT_PASSING_SCORE_PERCENT,
    warningThresholdSeconds: DEFAULT_WARNING_THRESHOLD_SECONDS,
    criticalThresholdSeconds: DEFAULT_CRITICAL_THRESHOLD_SECONDS,
  },
  'ccnp-encor': {
    certId: 'ccnp-encor',
    label: 'CCNP ENCOR (350-401)',
    minQuestions: 90,
    maxQuestions: 110,
    defaultQuestions: 100,
    questionCountOptions: [90, 100, 110],
    standardDurationMinutes: 120,
    accommodationBonusMinutes: NON_ENGLISH_ACCOMMODATION_MINUTES,
    passingScorePercent: DEFAULT_PASSING_SCORE_PERCENT,
    warningThresholdSeconds: DEFAULT_WARNING_THRESHOLD_SECONDS,
    criticalThresholdSeconds: DEFAULT_CRITICAL_THRESHOLD_SECONDS,
  },
  'ccnp-enarsi': {
    certId: 'ccnp-enarsi',
    label: 'CCNP ENARSI (300-410)',
    minQuestions: 55,
    maxQuestions: 65,
    defaultQuestions: 60,
    questionCountOptions: [55, 60, 65],
    standardDurationMinutes: 90,
    accommodationBonusMinutes: NON_ENGLISH_ACCOMMODATION_MINUTES,
    passingScorePercent: DEFAULT_PASSING_SCORE_PERCENT,
    warningThresholdSeconds: DEFAULT_WARNING_THRESHOLD_SECONDS,
    criticalThresholdSeconds: DEFAULT_CRITICAL_THRESHOLD_SECONDS,
  },
};

export function getExamSimulationPreset(
  certId: string
): ExamSimulationPreset | undefined {
  return EXAM_SIMULATION_PRESETS[certId];
}

export function getExamDurationMinutes(
  preset: ExamSimulationPreset,
  nonEnglishAccommodation: boolean
): number {
  return (
    preset.standardDurationMinutes +
    (nonEnglishAccommodation ? preset.accommodationBonusMinutes : 0)
  );
}

/**
 * Formats seconds as zero-padded HH:MM:SS (e.g. 02:00:00, 01:29:59, 00:00:00).
 */
export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}
