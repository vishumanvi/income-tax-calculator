import { useCallback } from 'react';
import { useTaxContext } from '../../context/TaxContext';
import {
  ToggleGroup,
  NumberInput,
  SelectInput,
  FormSection,
} from './shared';
import { SUPPORTED_STATES } from '../../data/stateTax';
import { SUPPORTED_TAX_YEARS } from '../../data/taxYearRegistry';
import type { PersonalInfo, FilingStatus, SupportedTaxYear } from '../../types';

const FILING_STATUS_OPTIONS = [
  { value: 'single', label: 'Single' },
  { value: 'marriedFilingJointly', label: 'Married Filing Jointly' },
  { value: 'marriedFilingSeparately', label: 'Married Filing Separately' },
];

const STATE_OPTIONS = SUPPORTED_STATES.map(({ code, name }) => ({
  value: code,
  label: `${name} (${code})`,
}));

const TAX_YEAR_OPTIONS = SUPPORTED_TAX_YEARS.map((year) => ({
  value: String(year),
  label: String(year),
}));

export function PersonalInfoStep() {
  const { inputs, dispatch } = useTaxContext();
  const { personal } = inputs;

  const setField = useCallback(
    <K extends keyof PersonalInfo>(field: K, value: PersonalInfo[K]) => {
      dispatch({ type: 'SET_PERSONAL_FIELD', field, value });
    },
    [dispatch],
  );

  return (
    <div className="space-y-6">
      <FormSection title="Personal Information">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <ToggleGroup
              label="Tax Year"
              options={TAX_YEAR_OPTIONS}
              value={String(personal.taxYear)}
              onChange={(v) => setField('taxYear', Number(v) as SupportedTaxYear)}
            />
          </div>

          <div className="md:col-span-2">
            <ToggleGroup
              label="Filing Status"
              options={FILING_STATUS_OPTIONS}
              value={personal.filingStatus}
              onChange={(v) => setField('filingStatus', v as FilingStatus)}
            />
          </div>

          <NumberInput
            label="Age"
            id="age"
            value={personal.age}
            onChange={(v) => setField('age', v)}
            min={0}
            max={120}
          />

          {personal.filingStatus === 'marriedFilingJointly' && (
            <NumberInput
              label="Spouse Age"
              id="spouseAge"
              value={personal.spouseAge}
              onChange={(v) => setField('spouseAge', v)}
              min={0}
              max={120}
            />
          )}

          <NumberInput
            label="Number of Children (under 17)"
            id="numberOfChildren"
            value={personal.numberOfChildren}
            onChange={(v) => setField('numberOfChildren', v)}
            min={0}
            max={20}
          />

          <SelectInput
            label="State"
            id="state"
            value={personal.state}
            onChange={(v) => setField('state', v)}
            options={STATE_OPTIONS}
          />
        </div>
      </FormSection>
    </div>
  );
}
