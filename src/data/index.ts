import type { Topic } from '@/types/curriculum';
import type { LabIntegrationModule, LabTopologyPlan } from '@/types/lab';
import type { QuizQuestion } from '@/types/quiz';
import { ENARSI_TOPICS, getEnarsiTopicById } from './enarsi';
import { ENARSI_QUESTIONS } from './enarsi/questions';
import { ENARSI_LAB_TOPOLOGY_PLANS } from './enarsi/lab-topologies';
import { ENARSI_LAB_INTEGRATIONS } from './enarsi/lab-integrations';
import { CCNA_TOPICS, getCcnaTopicById } from './ccna';
import { CCNA_QUESTIONS, getCcnaQuestionsByTopicId } from './ccna/questions';
import { CCNA_LAB_TOPOLOGY_PLANS } from './ccna/lab-topologies';
import { CCNA_LAB_INTEGRATIONS } from './ccna/lab-integrations';

export { CERTIFICATIONS, getCertificationById } from './certifications';
export { ENCOR_PREVIEW_DOMAINS, ENCOR_CERTIFICATION } from './encor/blueprint';
export { ENARSI_TOPICS, getEnarsiTopicById } from './enarsi';
export { ENARSI_QUESTIONS } from './enarsi/questions';
export { CCNA_TOPICS, getCcnaTopicById } from './ccna';
export { CCNA_QUESTIONS, getCcnaQuestionsByTopicId } from './ccna/questions';

export const ALL_TOPICS: Topic[] = [...ENARSI_TOPICS, ...CCNA_TOPICS];
export const ALL_QUESTIONS: QuizQuestion[] = [...ENARSI_QUESTIONS, ...CCNA_QUESTIONS];

export function getQuestionsByTopicId(topicId: string): QuizQuestion[] {
  return ALL_QUESTIONS.filter((question) => question.topicId === topicId);
}

export function getQuestionsForCert(certId: string): QuizQuestion[] {
  if (certId === 'ccnp-enarsi') {
    return ENARSI_QUESTIONS;
  }
  if (certId === 'ccna-200-301') {
    return CCNA_QUESTIONS;
  }
  return [];
}

export function getTopicsForCert(certId: string): Topic[] {
  if (certId === 'ccnp-enarsi') {
    return ENARSI_TOPICS;
  }
  if (certId === 'ccna-200-301') {
    return CCNA_TOPICS;
  }
  return [];
}

export function getTopicById(certId: string, topicId: string): Topic | undefined {
  if (certId === 'ccnp-enarsi') {
    return getEnarsiTopicById(topicId);
  }
  if (certId === 'ccna-200-301') {
    return getCcnaTopicById(topicId);
  }
  return undefined;
}

export function getLabTopologyPlanForTopic(topicId: string): LabTopologyPlan | undefined {
  return ENARSI_LAB_TOPOLOGY_PLANS[topicId] ?? CCNA_LAB_TOPOLOGY_PLANS[topicId];
}

export function getLabIntegrationsForTopic(topicId: string): LabIntegrationModule[] {
  return [...ENARSI_LAB_INTEGRATIONS, ...CCNA_LAB_INTEGRATIONS].filter((mod) =>
    mod.applicableToTopicIds.includes(topicId)
  );
}

export function getRelatedTopics(certId: string, topicId: string): Topic[] {
  const topic = getTopicById(certId, topicId);
  if (!topic) {
    return [];
  }

  const candidateIds = new Set<string>([
    ...topic.relatedTopicIds,
    ...topic.prerequisites,
  ]);
  candidateIds.delete(topicId);

  const topics = getTopicsForCert(certId);
  const topicById = new Map(topics.map((t) => [t.id, t]));
  const result: Topic[] = [];

  for (const id of candidateIds) {
    const match = topicById.get(id);
    if (match) {
      result.push(match);
    }
  }

  return result;
}
