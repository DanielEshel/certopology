import type { Topic } from '@/types/curriculum';
import { ccnaVlansTrunkingTopic } from './topics/ccna-vlans-trunking';
import { ccnaCdpLldpEtherchannelTopic } from './topics/ccna-cdp-lldp-etherchannel';
import { ccnaRstpSpanningTreeTopic } from './topics/ccna-rstp-spanning-tree';
import { ccnaCiscoWirelessWlcTopic } from './topics/ccna-cisco-wireless-wlc';

export const CCNA_DOMAIN_2_TOPICS: Topic[] = [
  ccnaVlansTrunkingTopic,
  ccnaCdpLldpEtherchannelTopic,
  ccnaRstpSpanningTreeTopic,
  ccnaCiscoWirelessWlcTopic,
];
