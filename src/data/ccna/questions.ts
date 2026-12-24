import type { QuizQuestion } from '@/types';
import { CCNA_QUESTIONS_D1_D2 } from './questions-d1-d2';
import { CCNA_QUESTIONS_D3_D4 } from './questions-d3-d4';
import { CCNA_QUESTIONS_D5_D6 } from './questions-d5-d6';

export { CCNA_QUESTIONS_D1_D2 } from './questions-d1-d2';
export { CCNA_QUESTIONS_D3_D4 } from './questions-d3-d4';
export { CCNA_QUESTIONS_D5_D6 } from './questions-d5-d6';

export const CCNA_QUESTIONS: QuizQuestion[] = [
  ...CCNA_QUESTIONS_D1_D2,
  ...CCNA_QUESTIONS_D3_D4,
  ...CCNA_QUESTIONS_D5_D6,
];

export function getCcnaQuestionsByTopicId(topicId: string): QuizQuestion[] {
  return CCNA_QUESTIONS.filter((question) => question.topicId === topicId);
}
