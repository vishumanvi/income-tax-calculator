import type { StateTaxConfig } from '../../types/state';

export const northCarolina: StateTaxConfig = {
  code: 'NC',
  name: 'North Carolina',
  type: 'flat',
  flatRate: 0.045,
  standardDeduction: { single: 12_750, marriedFilingJointly: 25_500, marriedFilingSeparately: 12_750 },
  notes: 'North Carolina flat rate of ~4.5%, reduced from 4.75% under recent legislation.',
};
