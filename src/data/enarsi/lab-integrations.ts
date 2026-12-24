import type { LabIntegrationModule } from '@/types/lab';
import { ENARSI_LAB_INTEGRATIONS_D1 } from './lab-integrations-d1';
import { ENARSI_LAB_INTEGRATIONS_D2_D4 } from './lab-integrations-d2-d4';
import { EXT_INT_AD_ROUTE_SELECTION } from './lab-integrations-extra/ad-route-selection';
import { EXT_INT_ROUTE_MAPS_PBR } from './lab-integrations-extra/route-maps-pbr';
import { EXT_INT_LOOP_PREVENTION } from './lab-integrations-extra/loop-prevention';
import { EXT_INT_ROUTE_REDISTRIBUTION } from './lab-integrations-extra/route-redistribution';
import { EXT_INT_BFD_OPERATIONS } from './lab-integrations-extra/bfd-operations';
import { EXT_INT_EIGRP_ADVANCED } from './lab-integrations-extra/eigrp-advanced';
import { EXT_INT_OSPF_ADVANCED } from './lab-integrations-extra/ospf-advanced';
import { EXT_INT_BGP_ADVANCED } from './lab-integrations-extra/bgp-advanced';
import { EXT_INT_VRF_LITE } from './lab-integrations-extra/vrf-lite';
import { EXT_INT_MPLS_OPERATIONS } from './lab-integrations-extra/mpls-operations';
import { EXT_INT_MPLS_L3VPN } from './lab-integrations-extra/mpls-l3vpn';
import { EXT_INT_DMVPN_ARCHITECTURE } from './lab-integrations-extra/dmvpn-architecture';
import { EXT_INT_CATALYST_CENTER_ASSURANCE } from './lab-integrations-extra/catalyst-center-assurance';
import { EXT_INT_DEVICE_ACCESS_AAA } from './lab-integrations-extra/device-access-aaa';
import { EXT_INT_ROUTER_SECURITY_COPP_URPF } from './lab-integrations-extra/router-security-copp-urpf';
import { EXT_INT_DEVICE_MANAGEMENT } from './lab-integrations-extra/device-management';
import { EXT_INT_DHCP_IPV4_IPV6 } from './lab-integrations-extra/dhcp-ipv4-ipv6';
import { EXT_INT_NETWORK_ASSURANCE_TROUBLESHOOTING } from './lab-integrations-extra/network-assurance-troubleshooting';

export const ENARSI_LAB_INTEGRATIONS: LabIntegrationModule[] = [
  ...ENARSI_LAB_INTEGRATIONS_D1,
  ...ENARSI_LAB_INTEGRATIONS_D2_D4,
  ...EXT_INT_AD_ROUTE_SELECTION,
  ...EXT_INT_ROUTE_MAPS_PBR,
  ...EXT_INT_LOOP_PREVENTION,
  ...EXT_INT_ROUTE_REDISTRIBUTION,
  ...EXT_INT_BFD_OPERATIONS,
  ...EXT_INT_EIGRP_ADVANCED,
  ...EXT_INT_OSPF_ADVANCED,
  ...EXT_INT_BGP_ADVANCED,
  ...EXT_INT_VRF_LITE,
  ...EXT_INT_MPLS_OPERATIONS,
  ...EXT_INT_MPLS_L3VPN,
  ...EXT_INT_DMVPN_ARCHITECTURE,
  ...EXT_INT_CATALYST_CENTER_ASSURANCE,
  ...EXT_INT_DEVICE_ACCESS_AAA,
  ...EXT_INT_ROUTER_SECURITY_COPP_URPF,
  ...EXT_INT_DEVICE_MANAGEMENT,
  ...EXT_INT_DHCP_IPV4_IPV6,
  ...EXT_INT_NETWORK_ASSURANCE_TROUBLESHOOTING,
];
