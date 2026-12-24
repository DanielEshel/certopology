import type { Topic } from '@/types/curriculum';
import { ccnaSdnControllerArchitecturesTopic } from './topics/ccna-sdn-controller-architectures';
import { ccnaRestApisJsonAutomationTopic } from './topics/ccna-rest-apis-json-automation';

export const CCNA_DOMAIN_6_TOPICS: Topic[] = [
  ccnaSdnControllerArchitecturesTopic,
  ccnaRestApisJsonAutomationTopic,
];
