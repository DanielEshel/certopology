import type { Topic } from '@/types/curriculum';
import { ccnaNetworkArchitecturesTopic } from './topics/ccna-network-architectures';
import { ccnaCablingInterfacesSwitchingTopic } from './topics/ccna-cabling-interfaces-switching';
import { ccnaIpv4SubnettingVlsmTopic } from './topics/ccna-ipv4-subnetting-vlsm';
import { ccnaIpv6AddressingTopic } from './topics/ccna-ipv6-addressing';
import { ccnaWirelessFundamentalsTopic } from './topics/ccna-wireless-fundamentals';

export const CCNA_DOMAIN_1_TOPICS: Topic[] = [
  ccnaNetworkArchitecturesTopic,
  ccnaCablingInterfacesSwitchingTopic,
  ccnaIpv4SubnettingVlsmTopic,
  ccnaIpv6AddressingTopic,
  ccnaWirelessFundamentalsTopic,
];
