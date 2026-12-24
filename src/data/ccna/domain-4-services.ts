import type { Topic } from '@/types/curriculum';
import { ccnaNatPatTopic } from './topics/ccna-nat-pat';
import { ccnaDhcpDnsNtpTopic } from './topics/ccna-dhcp-dns-ntp';
import { ccnaSnmpSyslogQosMgmtTopic } from './topics/ccna-snmp-syslog-qos-mgmt';

export const CCNA_DOMAIN_4_TOPICS: Topic[] = [
  ccnaNatPatTopic,
  ccnaDhcpDnsNtpTopic,
  ccnaSnmpSyslogQosMgmtTopic,
];
