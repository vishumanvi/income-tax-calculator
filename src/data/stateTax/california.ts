import type { StateTaxConfig } from '../../types/state';

export const california: StateTaxConfig = {
  code: 'CA',
  name: 'California',
  type: 'progressive',
  brackets: [
    { min: 0, max: 11_209, rate: 0.01 },
    { min: 11_209, max: 26_583, rate: 0.02 },
    { min: 26_583, max: 41_957, rate: 0.04 },
    { min: 41_957, max: 58_198, rate: 0.06 },
    { min: 58_198, max: 73_571, rate: 0.08 },
    { min: 73_571, max: 375_793, rate: 0.093 },
    { min: 375_793, max: 450_951, rate: 0.103 },
    { min: 450_951, max: 1_000_000, rate: 0.113 },
    { min: 1_000_000, max: Infinity, rate: 0.133 },
  ],
  standardDeduction: { single: 5_540, marriedFilingJointly: 11_080, marriedFilingSeparately: 5_540 },
  notes:
    'Brackets shown are for single filers. MFJ thresholds are 2x single amounts. ' +
    'Top rate of 13.3% includes the 1% Mental Health Services Act surcharge on income over $1M.',
};
