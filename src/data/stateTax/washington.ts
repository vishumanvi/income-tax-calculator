import type { StateTaxConfig } from '../../types/state';

export const washington: StateTaxConfig = {
  code: 'WA',
  name: 'Washington',
  type: 'special',
  specialRules: {
    capitalGainsOnlyRate: 0.07,
    capitalGainsExemption: 270_000,
  },
  notes:
    'Washington has no income tax but imposes a 7% tax on long-term capital gains exceeding $270,000.',
};
