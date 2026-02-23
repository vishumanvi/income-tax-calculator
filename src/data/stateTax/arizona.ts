import type { StateTaxConfig } from '../../types/state';

export const arizona: StateTaxConfig = {
  code: 'AZ',
  name: 'Arizona',
  type: 'flat',
  flatRate: 0.025,
  standardDeduction: { single: 14_600, marriedFilingJointly: 29_200, marriedFilingSeparately: 14_600 },
  notes: 'Arizona has a flat income tax rate of 2.5%.',
};
