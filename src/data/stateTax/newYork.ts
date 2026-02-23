import type { StateTaxConfig } from '../../types/state';

export const newYork: StateTaxConfig = {
  code: 'NY',
  name: 'New York',
  type: 'progressive',
  brackets: [
    { min: 0, max: 8_500, rate: 0.04 },
    { min: 8_500, max: 11_700, rate: 0.045 },
    { min: 11_700, max: 13_900, rate: 0.0525 },
    { min: 13_900, max: 80_650, rate: 0.055 },
    { min: 80_650, max: 215_400, rate: 0.06 },
    { min: 215_400, max: 1_077_550, rate: 0.0685 },
    { min: 1_077_550, max: 5_000_000, rate: 0.0965 },
    { min: 5_000_000, max: 25_000_000, rate: 0.103 },
    { min: 25_000_000, max: Infinity, rate: 0.109 },
  ],
  standardDeduction: { single: 8_500, marriedFilingJointly: 17_000, marriedFilingSeparately: 8_500 },
  notes: 'MFJ uses the same bracket thresholds as single filers.',
};
