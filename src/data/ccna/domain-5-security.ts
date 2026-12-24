import type { Topic } from '@/types/curriculum';
import { ccnaSecurityThreatsAaaVpnTopic } from './topics/ccna-security-threats-aaa-vpn';
import { ccnaIpv4AclsTopic } from './topics/ccna-ipv4-acls';
import { ccnaLayer2WirelessSecurityTopic } from './topics/ccna-layer2-wireless-security';

export const CCNA_DOMAIN_5_TOPICS: Topic[] = [
  ccnaSecurityThreatsAaaVpnTopic,
  ccnaIpv4AclsTopic,
  ccnaLayer2WirelessSecurityTopic,
];
