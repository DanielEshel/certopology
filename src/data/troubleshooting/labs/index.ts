import type { TroubleshootingLabDefinition } from '../../../types/troubleshooting-lab';
import { CCNA_BATCH_1_LABS } from './ccna-batch-1';
import { CCNA_BATCH_2_LABS } from './ccna-batch-2';
import { CCNA_BATCH_3_LABS } from './ccna-batch-3';
import { CCNA_BATCH_4_LABS } from './ccna-batch-4';
import { CCNA_BATCH_5_CROSS_LABS } from './ccna-batch-5-cross';
import { ENARSI_BATCH_1_LABS } from './enarsi-batch-1';
import { ENARSI_BATCH_2_LABS } from './enarsi-batch-2';
import { ENARSI_BATCH_3_LABS } from './enarsi-batch-3';
import { ENARSI_BATCH_4_LABS } from './enarsi-batch-4';
import { ENARSI_BATCH_5_CROSS_LABS } from './enarsi-batch-5-cross';

export const CCNA_TROUBLESHOOTING_LABS: TroubleshootingLabDefinition[] = [
  ...CCNA_BATCH_1_LABS,
  ...CCNA_BATCH_2_LABS,
  ...CCNA_BATCH_3_LABS,
  ...CCNA_BATCH_4_LABS,
  ...CCNA_BATCH_5_CROSS_LABS,
];

export const ENARSI_TROUBLESHOOTING_LABS: TroubleshootingLabDefinition[] = [
  ...ENARSI_BATCH_1_LABS,
  ...ENARSI_BATCH_2_LABS,
  ...ENARSI_BATCH_3_LABS,
  ...ENARSI_BATCH_4_LABS,
  ...ENARSI_BATCH_5_CROSS_LABS,
];

export const TROUBLESHOOTING_LABS: TroubleshootingLabDefinition[] = [
  ...CCNA_TROUBLESHOOTING_LABS,
  ...ENARSI_TROUBLESHOOTING_LABS,
];

export const TROUBLESHOOTING_LAB_BY_ID: Record<string, TroubleshootingLabDefinition> =
  Object.fromEntries(TROUBLESHOOTING_LABS.map((lab) => [lab.id, lab]));

export function getTroubleshootingLabById(
  id: string
): TroubleshootingLabDefinition | undefined {
  return TROUBLESHOOTING_LAB_BY_ID[id];
}
