import type { Topic } from '@/types/curriculum';
import { CCNA_DOMAIN_1_TOPICS } from './domain-1-fundamentals';
import { CCNA_DOMAIN_2_TOPICS } from './domain-2-access';
import { CCNA_DOMAIN_3_TOPICS } from './domain-3-connectivity';
import { CCNA_DOMAIN_4_TOPICS } from './domain-4-services';
import { CCNA_DOMAIN_5_TOPICS } from './domain-5-security';
import { CCNA_DOMAIN_6_TOPICS } from './domain-6-automation';

export {
  CCNA_DOMAIN_1_TOPICS,
  CCNA_DOMAIN_2_TOPICS,
  CCNA_DOMAIN_3_TOPICS,
  CCNA_DOMAIN_4_TOPICS,
  CCNA_DOMAIN_5_TOPICS,
  CCNA_DOMAIN_6_TOPICS,
};

export const CCNA_TOPICS: Topic[] = [
  ...CCNA_DOMAIN_1_TOPICS,
  ...CCNA_DOMAIN_2_TOPICS,
  ...CCNA_DOMAIN_3_TOPICS,
  ...CCNA_DOMAIN_4_TOPICS,
  ...CCNA_DOMAIN_5_TOPICS,
  ...CCNA_DOMAIN_6_TOPICS,
];

export function getCcnaTopicById(topicId: string): Topic | undefined {
  return CCNA_TOPICS.find((topic) => topic.id === topicId);
}
