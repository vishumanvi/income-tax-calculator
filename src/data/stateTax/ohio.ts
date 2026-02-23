import type { StateTaxConfig } from '../../types/state';

export const ohio: StateTaxConfig = {
  code: 'OH',
  name: 'Ohio',
  type: 'progressive',
  brackets: [
    { min: 0, max: 26_050, rate: 0 },
    { min: 26_050, max: 100_000, rate: 0.0275 },
    { min: 100_000, max: Infinity, rate: 0.035 },
  ],
  personalExemption: { single: 2_400, marriedFilingJointly: 4_800, marriedFilingSeparately: 2_400 },
  notes:
    'Ohio has no tax on the first ~$26,050 of income. Rates are simplified from the actual schedule. ' +
    'No standard deduction.',
};
