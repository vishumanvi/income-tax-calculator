import type { StateTaxConfig } from '../../types/state';

export const virginia: StateTaxConfig = {
  code: 'VA',
  name: 'Virginia',
  type: 'progressive',
  brackets: [
    { min: 0, max: 3_000, rate: 0.02 },
    { min: 3_000, max: 5_000, rate: 0.03 },
    { min: 5_000, max: 17_000, rate: 0.05 },
    { min: 17_000, max: Infinity, rate: 0.0575 },
  ],
  standardDeduction: { single: 8_000, marriedFilingJointly: 16_000, marriedFilingSeparately: 8_000 },
  personalExemption: { single: 930, marriedFilingJointly: 1_860, marriedFilingSeparately: 930 },
  notes: 'MFJ uses the same bracket thresholds as single filers.',
};
