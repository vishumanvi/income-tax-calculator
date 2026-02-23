import { useCallback } from 'react';
import { useTaxContext } from '../../context/TaxContext';
import { CurrencyInput, FormSection, ToggleGroup } from './shared';
import { PAY_FREQUENCY_MULTIPLIERS } from '../../types/income';
import { formatCurrency } from '../../lib/formatters';
import type { IncomeInputs, PayFrequency } from '../../types';
import type { TaxAction } from '../../hooks/useTaxInputs';

const WAGE_FREQUENCY_OPTIONS = [
  { value: 'biweekly', label: 'Bi-Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'annual', label: 'Annual' },
];

function IncomeFields({
  label,
  prefix,
  income,
  dispatch,
  actionType,
}: {
  label: string;
  prefix: string;
  income: IncomeInputs;
  dispatch: React.Dispatch<TaxAction>;
  actionType: 'SET_INCOME_FIELD' | 'SET_SPOUSE_INCOME_FIELD';
}) {
  const setField = useCallback(
    (field: keyof IncomeInputs, value: number | PayFrequency) => {
      if (actionType === 'SET_SPOUSE_INCOME_FIELD') {
        dispatch({ type: 'SET_SPOUSE_INCOME_FIELD', field, value: value as never });
      } else {
        dispatch({ type: 'SET_INCOME_FIELD', field, value: value as never });
      }
    },
    [dispatch, actionType],
  );

  const multiplier = PAY_FREQUENCY_MULTIPLIERS[income.wagePayFrequency];
  const displayWages = income.wagePayFrequency === 'annual'
    ? income.wages
    : Math.round(income.wages / multiplier * 100) / 100;

  return (
    <>
      <FormSection title={`${label} — Employment`}>
        <div className="space-y-4">
          <ToggleGroup
            label="Wage Entry Period"
            options={WAGE_FREQUENCY_OPTIONS}
            value={income.wagePayFrequency}
            onChange={(v) => setField('wagePayFrequency', v as PayFrequency)}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <CurrencyInput
                label="Wages / Salary"
                id={`${prefix}-wages`}
                value={displayWages}
                onChange={(v) => setField('wages', Math.round(v * multiplier * 100) / 100)}
              />
              {income.wagePayFrequency !== 'annual' && income.wages > 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  Annual: {formatCurrency(income.wages)}
                </p>
              )}
            </div>
            <CurrencyInput
              label="Tips"
              id={`${prefix}-tipsIncome`}
              value={income.tipsIncome}
              onChange={(v) => setField('tipsIncome', v)}
            />
            <CurrencyInput
              label="Overtime"
              id={`${prefix}-overtimeIncome`}
              value={income.overtimeIncome}
              onChange={(v) => setField('overtimeIncome', v)}
            />
            <CurrencyInput
              label="Cash Bonus"
              id={`${prefix}-bonusIncome`}
              value={income.bonusIncome}
              onChange={(v) => setField('bonusIncome', v)}
            />
            <CurrencyInput
              label="RSU/Stock Bonus"
              id={`${prefix}-rsuIncome`}
              value={income.rsuIncome}
              onChange={(v) => setField('rsuIncome', v)}
            />
          </div>
        </div>
      </FormSection>

      <FormSection title={`${label} — Other`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CurrencyInput
            label="Self-Employment"
            id={`${prefix}-selfEmploymentIncome`}
            value={income.selfEmploymentIncome}
            onChange={(v) => setField('selfEmploymentIncome', v)}
          />
          <CurrencyInput
            label="Interest Income"
            id={`${prefix}-interestIncome`}
            value={income.interestIncome}
            onChange={(v) => setField('interestIncome', v)}
          />
          <CurrencyInput
            label="Ordinary Dividends"
            id={`${prefix}-ordinaryDividends`}
            value={income.ordinaryDividends}
            onChange={(v) => setField('ordinaryDividends', v)}
          />
          <CurrencyInput
            label="Rental Income"
            id={`${prefix}-rentalIncome`}
            value={income.rentalIncome}
            onChange={(v) => setField('rentalIncome', v)}
          />
          <CurrencyInput
            label="Other Income"
            id={`${prefix}-otherIncome`}
            value={income.otherIncome}
            onChange={(v) => setField('otherIncome', v)}
          />
        </div>
      </FormSection>
    </>
  );
}

const DEFAULT_INCOME: IncomeInputs = {
  wages: 0, wagePayFrequency: 'annual', selfEmploymentIncome: 0, tipsIncome: 0, overtimeIncome: 0,
  bonusIncome: 0, rsuIncome: 0, interestIncome: 0, qualifiedDividends: 0,
  ordinaryDividends: 0, shortTermCapitalGains: 0, longTermCapitalGains: 0,
  rentalIncome: 0, otherIncome: 0,
};

export function IncomeStep() {
  const { inputs, dispatch } = useTaxContext();
  const isMFJ = inputs.personal.filingStatus === 'marriedFilingJointly';

  if (isMFJ) {
    return (
      <div className="space-y-6">
        <IncomeFields
          label="Your Income"
          prefix="your"
          income={inputs.income}
          dispatch={dispatch}
          actionType="SET_INCOME_FIELD"
        />
        <IncomeFields
          label="Spouse's Income"
          prefix="spouse"
          income={inputs.spouseIncome ?? DEFAULT_INCOME}
          dispatch={dispatch}
          actionType="SET_SPOUSE_INCOME_FIELD"
        />
      </div>
    );
  }

  const setField = (field: keyof IncomeInputs, value: number | PayFrequency) => {
    dispatch({ type: 'SET_INCOME_FIELD', field, value: value as never });
  };

  const multiplier = PAY_FREQUENCY_MULTIPLIERS[inputs.income.wagePayFrequency];
  const displayWages = inputs.income.wagePayFrequency === 'annual'
    ? inputs.income.wages
    : Math.round(inputs.income.wages / multiplier * 100) / 100;

  return (
    <div className="space-y-6">
      <FormSection title="Employment Income">
        <div className="space-y-4">
          <ToggleGroup
            label="Wage Entry Period"
            options={WAGE_FREQUENCY_OPTIONS}
            value={inputs.income.wagePayFrequency}
            onChange={(v) => setField('wagePayFrequency', v as PayFrequency)}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <CurrencyInput
                label="Wages / Salary"
                id="wages"
                value={displayWages}
                onChange={(v) => setField('wages', Math.round(v * multiplier * 100) / 100)}
              />
              {inputs.income.wagePayFrequency !== 'annual' && inputs.income.wages > 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  Annual: {formatCurrency(inputs.income.wages)}
                </p>
              )}
            </div>
            <CurrencyInput
              label="Tips"
              id="tipsIncome"
              value={inputs.income.tipsIncome}
              onChange={(v) => setField('tipsIncome', v)}
            />
            <CurrencyInput
              label="Overtime"
              id="overtimeIncome"
              value={inputs.income.overtimeIncome}
              onChange={(v) => setField('overtimeIncome', v)}
            />
            <CurrencyInput
              label="Cash Bonus"
              id="bonusIncome"
              value={inputs.income.bonusIncome}
              onChange={(v) => setField('bonusIncome', v)}
            />
            <CurrencyInput
              label="RSU/Stock Bonus"
              id="rsuIncome"
              value={inputs.income.rsuIncome}
              onChange={(v) => setField('rsuIncome', v)}
            />
          </div>
        </div>
      </FormSection>

      <FormSection title="Other Income">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CurrencyInput
            label="Self-Employment"
            id="selfEmploymentIncome"
            value={inputs.income.selfEmploymentIncome}
            onChange={(v) => setField('selfEmploymentIncome', v)}
          />
          <CurrencyInput
            label="Interest Income"
            id="interestIncome"
            value={inputs.income.interestIncome}
            onChange={(v) => setField('interestIncome', v)}
          />
          <CurrencyInput
            label="Ordinary Dividends"
            id="ordinaryDividends"
            value={inputs.income.ordinaryDividends}
            onChange={(v) => setField('ordinaryDividends', v)}
          />
          <CurrencyInput
            label="Rental Income"
            id="rentalIncome"
            value={inputs.income.rentalIncome}
            onChange={(v) => setField('rentalIncome', v)}
          />
          <CurrencyInput
            label="Other Income"
            id="otherIncome"
            value={inputs.income.otherIncome}
            onChange={(v) => setField('otherIncome', v)}
          />
        </div>
      </FormSection>
    </div>
  );
}
