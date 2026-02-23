import type { StateTaxConfig } from '../../types/state';

export const colorado: StateTaxConfig = {
  code: 'CO',
  name: 'Colorado',
  type: 'flat',
  flatRate: 0.044,
  standardDeduction: { single: 16_100, marriedFilingJointly: 32_200, marriedFilingSeparately: 16_100 },
  notes: 'Colorado has a flat income tax rate of 4.4%. Standard deduction matches federal amounts.',
};
