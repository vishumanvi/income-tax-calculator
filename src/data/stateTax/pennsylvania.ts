import type { StateTaxConfig } from '../../types/state';

export const pennsylvania: StateTaxConfig = {
  code: 'PA',
  name: 'Pennsylvania',
  type: 'flat',
  flatRate: 0.0307,
  notes: 'Pennsylvania has a flat income tax rate of 3.07%. No standard deduction or personal exemption.',
};
