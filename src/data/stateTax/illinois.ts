import type { StateTaxConfig } from '../../types/state';

export const illinois: StateTaxConfig = {
  code: 'IL',
  name: 'Illinois',
  type: 'flat',
  flatRate: 0.0495,
  personalExemption: { single: 2_625, marriedFilingJointly: 5_250, marriedFilingSeparately: 2_625 },
  notes: 'Illinois has a flat income tax rate of 4.95%.',
};
