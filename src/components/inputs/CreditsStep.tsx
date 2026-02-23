import { useCallback } from 'react';
import { useTaxContext } from '../../context/TaxContext';
import { CurrencyInput, FormSection } from './shared';
import type { CreditInputs } from '../../types';

export function CreditsStep() {
  const { inputs, dispatch } = useTaxContext();
  const { credits } = inputs;

  const setField = useCallback(
    (field: keyof CreditInputs, value: number) => {
      dispatch({ type: 'SET_CREDIT_FIELD', field, value });
    },
    [dispatch],
  );

  return (
    <div className="space-y-6">
      <FormSection
        title="Refundable Credits"
        description="Can reduce your tax below $0, resulting in a refund."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CurrencyInput
            label="Earned Income Credit (EIC)"
            id="earnedIncomeCredit"
            value={credits.earnedIncomeCredit}
            onChange={(v) => setField('earnedIncomeCredit', v)}
            tooltip="Enter the amount from your EIC worksheet. The largest refundable credit for low-to-moderate income workers."
          />
          <CurrencyInput
            label="American Opportunity Credit"
            id="aocCredit"
            value={credits.aocCredit}
            onChange={(v) => setField('aocCredit', v)}
            max={2500}
            tooltip="Max $2,500 per student. 60% nonrefundable, 40% (up to $1,000) refundable."
          />
          <CurrencyInput
            label="Energy / Clean Vehicle Credit"
            id="energyVehicleCredit"
            value={credits.energyVehicleCredit}
            onChange={(v) => setField('energyVehicleCredit', v)}
            tooltip="Residential clean energy and clean vehicle credits. Treated as refundable for 2024+."
          />
        </div>
      </FormSection>

      <FormSection
        title="Nonrefundable Credits"
        description="Can reduce your federal tax to $0 but not below."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CurrencyInput
            label="Lifetime Learning Credit"
            id="lifetimeLearningCredit"
            value={credits.lifetimeLearningCredit}
            onChange={(v) => setField('lifetimeLearningCredit', v)}
            max={2000}
            tooltip="Up to $2,000 per return for qualified education expenses."
          />
          <CurrencyInput
            label="Saver's Credit"
            id="saversCredit"
            value={credits.saversCredit}
            onChange={(v) => setField('saversCredit', v)}
            tooltip="Credit for retirement savings contributions. Max $1,000 ($2,000 MFJ)."
          />
          <CurrencyInput
            label="Dependent Care Credit"
            id="dependentCareCredit"
            value={credits.dependentCareCredit}
            onChange={(v) => setField('dependentCareCredit', v)}
            tooltip="Credit for child/dependent care expenses. Max based on $3,000 (1 dependent) or $6,000 (2+)."
          />
          <CurrencyInput
            label="Foreign Tax Credit"
            id="foreignTaxCredit"
            value={credits.foreignTaxCredit}
            onChange={(v) => setField('foreignTaxCredit', v)}
            tooltip="Dollar-for-dollar credit for taxes paid to foreign governments."
          />
          <CurrencyInput
            label="Adoption Credit"
            id="adoptionCredit"
            value={credits.adoptionCredit}
            onChange={(v) => setField('adoptionCredit', v)}
            tooltip="Credit for qualified adoption expenses. Max ~$16,810."
          />
        </div>
      </FormSection>
    </div>
  );
}
