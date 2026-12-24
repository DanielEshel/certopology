import type { LabIntegrationModule } from '@/types/lab';
import { CCNA_LAB_INTEGRATIONS_D1_D2 } from './lab-integrations-d1-d2';
import { CCNA_LAB_INTEGRATIONS_D3_D6 } from './lab-integrations-d3-d6';

export const CCNA_LAB_INTEGRATIONS: LabIntegrationModule[] = [
  ...CCNA_LAB_INTEGRATIONS_D1_D2,
  ...CCNA_LAB_INTEGRATIONS_D3_D6,
];
