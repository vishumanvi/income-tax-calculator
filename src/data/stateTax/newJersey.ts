import type { StateTaxConfig } from '../../types/state';

export const newJersey: StateTaxConfig = {
  code: 'NJ',
  name: 'New Jersey',
  type: 'progressive',
  brackets: [
    { min: 0, max: 20_000, rate: 0.014 },
    { min: 20_000, max: 35_000, rate: 0.0175 },
    { min: 35_000, max: 40_000, rate: 0.035 },
    { min: 40_000, max: 75_000, rate: 0.05525 },
    { min: 75_000, max: 500_000, rate: 0.0637 },
    { min: 500_000, max: 1_000_000, rate: 0.0897 },
    { min: 1_000_000, max: Infinity, rate: 0.1075 },
  ],
  personalExemption: { single: 1_000, marriedFilingJointly: 2_000, marriedFilingSeparately: 1_000 },
  notes: 'MFJ uses the same bracket thresholds as single filers. No standard deduction.',
};
