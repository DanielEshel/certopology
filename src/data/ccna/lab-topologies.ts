import type { LabTopologyPlan } from '@/types/lab';
import { CCNA_LAB_TOPOLOGIES_D1_D2 } from './lab-topologies-d1-d2';
import { CCNA_LAB_TOPOLOGIES_D3_D6 } from './lab-topologies-d3-d6';

export const CCNA_LAB_TOPOLOGY_PLANS: Record<string, LabTopologyPlan> = {
  ...CCNA_LAB_TOPOLOGIES_D1_D2,
  ...CCNA_LAB_TOPOLOGIES_D3_D6,
};

export function getCcnaLabTopologyPlan(topicId: string): LabTopologyPlan | undefined {
  return CCNA_LAB_TOPOLOGY_PLANS[topicId];
}
