import type { QuizQuestion } from '@/types';
import { ENARSI_EXTRA_AD_ROUTE_SELECTION } from './ad-route-selection';
import { ENARSI_EXTRA_BFD_OPERATIONS } from './bfd-operations';
import { ENARSI_EXTRA_CATALYST_CENTER_ASSURANCE } from './catalyst-center-assurance';
import { ENARSI_EXTRA_LOOP_PREVENTION } from './loop-prevention';
import { ENARSI_EXTRA_MPLS_L3VPN } from './mpls-l3vpn';
import { ENARSI_EXTRA_MPLS_OPERATIONS } from './mpls-operations';
import { ENARSI_EXTRA_ROUTE_MAPS_PBR } from './route-maps-pbr';
import { ENARSI_EXTRA_ROUTE_REDISTRIBUTION } from './route-redistribution';
import { ENARSI_EXTRA_ROUTE_SUMMARIZATION } from './route-summarization';
import { ENARSI_EXTRA_VRF_LITE } from './vrf-lite';

export { ENARSI_EXTRA_AD_ROUTE_SELECTION } from './ad-route-selection';
export { ENARSI_EXTRA_BFD_OPERATIONS } from './bfd-operations';
export { ENARSI_EXTRA_CATALYST_CENTER_ASSURANCE } from './catalyst-center-assurance';
export { ENARSI_EXTRA_LOOP_PREVENTION } from './loop-prevention';
export { ENARSI_EXTRA_MPLS_L3VPN } from './mpls-l3vpn';
export { ENARSI_EXTRA_MPLS_OPERATIONS } from './mpls-operations';
export { ENARSI_EXTRA_ROUTE_MAPS_PBR } from './route-maps-pbr';
export { ENARSI_EXTRA_ROUTE_REDISTRIBUTION } from './route-redistribution';
export { ENARSI_EXTRA_ROUTE_SUMMARIZATION } from './route-summarization';
export { ENARSI_EXTRA_VRF_LITE } from './vrf-lite';

export const ENARSI_EXTRA_QUESTIONS: QuizQuestion[] = [
  ...ENARSI_EXTRA_BFD_OPERATIONS,
  ...ENARSI_EXTRA_CATALYST_CENTER_ASSURANCE,
  ...ENARSI_EXTRA_LOOP_PREVENTION,
  ...ENARSI_EXTRA_AD_ROUTE_SELECTION,
  ...ENARSI_EXTRA_ROUTE_REDISTRIBUTION,
  ...ENARSI_EXTRA_ROUTE_SUMMARIZATION,
  ...ENARSI_EXTRA_MPLS_OPERATIONS,
  ...ENARSI_EXTRA_MPLS_L3VPN,
  ...ENARSI_EXTRA_ROUTE_MAPS_PBR,
  ...ENARSI_EXTRA_VRF_LITE,
];
