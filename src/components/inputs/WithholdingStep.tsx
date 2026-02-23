import { useCallback } from 'react';
import { useTaxContext } from '../../context/TaxContext';
import { CurrencyInput, NumberInput, SelectInput, FormSection } from './shared';
import { PAY_FREQUENCY_MULTIPLIERS } from '../../types';
import type { WithholdingInputs, PayFrequency } from '../../types';
import type { TaxAction } from '../../hooks/useTaxInputs';
import { formatCurrency } from '../../lib/formatters';
import { DEFAULT_WITHHOLDING } from '../../hooks/useTaxInputs';

const PAY_FREQUENCY_OPTIONS = [
  { value: 'weekly', label: 'Weekly (52/yr)' },
  { value: 'biweekly', label: 'Biweekly (26/yr)' },
  { value: 'semimonthly', label: 'Semimonthly (24/yr)' },
  { value: 'monthly', label: 'Monthly (12/yr)' },
  { value: 'annual', label: 'Annual (1/yr)' },
];

function WithholdingFields({
  label,
  prefix,
  withholding,
  dispatch,
  actionType,
}: {
  label: string;
  prefix: string;
  withholding: WithholdingInputs;
  dispatch: React.Dispatch<TaxAction>;
  actionType: 'SET_WITHHOLDING_FIELD' | 'SET_SPOUSE_WITHHOLDING_FIELD';
}) {
  const setField = useCallback(
    <K extends keyof WithholdingInputs>(field: K, value: WithholdingInputs[K]) => {
      if (actionType === 'SET_SPOUSE_WITHHOLDING_FIELD') {
        dispatch({ type: 'SET_SPOUSE_WITHHOLDING_FIELD', field, value });
      } else {
        dispatch({ type: 'SET_WITHHOLDING_FIELD', field, value });
      }
    },
    [dispatch, actionType],
  );

  const multiplier = PAY_FREQUENCY_MULTIPLIERS[withholding.payFrequency];
  const annualFederal = withholding.federalPerPaycheck * multiplier;
  const annualState = withholding.statePerPaycheck * multiplier;
  const annualFICA = withholding.ficaPerPaycheck * multiplier;
  const hasRegularWithholding =
    withholding.federalPerPaycheck > 0 ||
    withholding.statePerPaycheck > 0 ||
    withholding.ficaPerPaycheck > 0;

  return (
    <>
      <FormSection
        title={`${label} — Regular Paycheck`}
        description="Enter the dollar amounts withheld from each regular paycheck. Find these on your most recent pay stub."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectInput
            label="Pay Frequency"
            id={`${prefix}-payFrequency`}
            value={withholding.payFrequency}
            onChange={(v) => setField('payFrequency', v as PayFrequency)}
            options={PAY_FREQUENCY_OPTIONS}
            tooltip="How often you receive a regular paycheck."
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <CurrencyInput
            label="Federal per Paycheck"
            id={`${prefix}-federalPerPaycheck`}
            value={withholding.federalPerPaycheck}
            onChange={(v) => setField('federalPerPaycheck', v)}
            tooltip="Federal income tax withheld from each regular paycheck."
          />
          <CurrencyInput
            label="State per Paycheck"
            id={`${prefix}-statePerPaycheck`}
            value={withholding.statePerPaycheck}
            onChange={(v) => setField('statePerPaycheck', v)}
            tooltip="State income tax withheld from each regular paycheck."
          />
          <CurrencyInput
            label="FICA per Paycheck"
            id={`${prefix}-ficaPerPaycheck`}
            value={withholding.ficaPerPaycheck}
            onChange={(v) => setField('ficaPerPaycheck', v)}
            tooltip="Social Security + Medicare taxes withheld from each regular paycheck."
          />
        </div>

        {hasRegularWithholding && (
          <div className="mt-4 rounded-lg bg-gray-50 border border-gray-200 p-3 text-sm text-gray-600">
            <p className="font-medium text-gray-700 mb-1">Annualized Withholding</p>
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              <span>Federal: {formatCurrency(annualFederal)}</span>
              <span>State: {formatCurrency(annualState)}</span>
              <span>FICA: {formatCurrency(annualFICA)}</span>
            </div>
          </div>
        )}
      </FormSection>

      <FormSection
        title={`${label} — Supplemental Income`}
        description="Flat withholding rates applied to bonus and RSU income. The federal supplemental rate is typically 22% (37% above $1M)."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumberInput
            label="Bonus Withholding %"
            id={`${prefix}-bonusWithholdingPercent`}
            value={withholding.bonusWithholdingPercent}
            onChange={(v) => setField('bonusWithholdingPercent', v)}
            min={0}
            max={100}
            tooltip="Total withholding rate applied to bonus payments (federal + state + FICA combined)."
          />
          <NumberInput
            label="RSU Withholding %"
            id={`${prefix}-rsuWithholdingPercent`}
            value={withholding.rsuWithholdingPercent}
            onChange={(v) => setField('rsuWithholdingPercent', v)}
            min={0}
            max={100}
            tooltip="Total withholding rate applied to RSU vesting events (federal + state + FICA combined)."
          />
        </div>
      </FormSection>
    </>
  );
}

export function WithholdingStep() {
  const { inputs, dispatch } = useTaxContext();
  const isMFJ = inputs.personal.filingStatus === 'marriedFilingJointly';

  if (isMFJ) {
    return (
      <div className="space-y-6">
        <WithholdingFields
          label="Your Withholding"
          prefix="your"
          withholding={inputs.withholding}
          dispatch={dispatch}
          actionType="SET_WITHHOLDING_FIELD"
        />
        <WithholdingFields
          label="Spouse's Withholding"
          prefix="spouse"
          withholding={inputs.spouseWithholding ?? DEFAULT_WITHHOLDING}
          dispatch={dispatch}
          actionType="SET_SPOUSE_WITHHOLDING_FIELD"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <WithholdingFields
        label="Withholding"
        prefix="wh"
        withholding={inputs.withholding}
        dispatch={dispatch}
        actionType="SET_WITHHOLDING_FIELD"
      />
    </div>
  );
}
