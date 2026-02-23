import type { StateTaxConfig } from '../../types/state';

export const georgia: StateTaxConfig = {
  code: 'GA',
  name: 'Georgia',
  type: 'flat',
  flatRate: 0.0539,
  standardDeduction: { single: 5_400, marriedFilingJointly: 7_100, marriedFilingSeparately: 5_400 },
  personalExemption: { single: 2_700, marriedFilingJointly: 7_400, marriedFilingSeparately: 2_700 },
  notes:
    'Georgia transitioned to a flat rate of 5.39% effective 2025, moving toward a fully flat structure.',
};
