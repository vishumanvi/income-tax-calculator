import type { StateTaxConfig } from '../../types/state';

export const massachusetts: StateTaxConfig = {
  code: 'MA',
  name: 'Massachusetts',
  type: 'special',
  flatRate: 0.05,
  personalExemption: { single: 4_400, marriedFilingJointly: 8_800, marriedFilingSeparately: 4_400 },
  specialRules: {
    surtaxRate: 0.04,
    surtaxThreshold: 1_000_000,
  },
  notes:
    'Massachusetts has a 5% flat income tax plus a 4% surtax on income exceeding $1,000,000 ' +
    '(the "millionaire tax"). No standard deduction.',
};
