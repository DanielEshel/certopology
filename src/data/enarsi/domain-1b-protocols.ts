import type { Topic } from '@/types/curriculum';
import { eigrpAdvancedTopic } from './topics/eigrp-advanced';
import { ospfAdvancedTopic } from './topics/ospf-advanced';
import { bgpAdvancedTopic } from './topics/bgp-advanced';
import { vrfLiteTopic } from './topics/vrf-lite';
import { bfdOperationsTopic } from './topics/bfd-operations';

export const ENARSI_DOMAIN_1B_TOPICS: Topic[] = [
  eigrpAdvancedTopic,
  ospfAdvancedTopic,
  bgpAdvancedTopic,
  vrfLiteTopic,
  bfdOperationsTopic,
];
