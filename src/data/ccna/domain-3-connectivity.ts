import type { Topic } from '@/types/curriculum';
import { ccnaRoutingTableStaticTopic } from './topics/ccna-routing-table-static';
import { ccnaOspfv2SingleAreaTopic } from './topics/ccna-ospfv2-single-area';
import { ccnaFhrpRedundancyTopic } from './topics/ccna-fhrp-redundancy';

export const CCNA_DOMAIN_3_TOPICS: Topic[] = [
  ccnaRoutingTableStaticTopic,
  ccnaOspfv2SingleAreaTopic,
  ccnaFhrpRedundancyTopic,
];
