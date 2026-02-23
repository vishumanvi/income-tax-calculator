import { useCallback } from 'react';
import { useTaxContext } from '../../context/TaxContext';
import { CurrencyInput, FormSection } from './shared';
import type { IncomeInputs } from '../../types';
import type { TaxAction } from '../../hooks/useTaxInputs';

function CapitalGainsFields({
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
    (field: keyof IncomeInputs, value: number) => {
      if (actionType === 'SET_SPOUSE_INCOME_FIELD') {
        dispatch({ type: 'SET_SPOUSE_INCOME_FIELD', field, value });
      } else {
        dispatch({ type: 'SET_INCOME_FIELD', field, value });
      }
    },
    [dispatch, actionType],
  );

  return (
    <FormSection
      title={label}
      description="Capital gains and qualified dividends are taxed at preferential rates."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <CurrencyInput
          label="Long-Term Capital Gains/Loss"
          id={`${prefix}-longTermCapitalGains`}
          value={income.longTermCapitalGains}
          onChange={(v) => setField('longTermCapitalGains', v)}
          tooltip="Gains from assets held longer than one year. Taxed at preferential rates of 0%, 15%, or 20% depending on income."
        />
        <CurrencyInput
          label="Qualified Dividends"
          id={`${prefix}-qualifiedDividends`}
          value={income.qualifiedDividends}
          onChange={(v) => setField('qualifiedDividends', v)}
          tooltip="Dividends from domestic corporations and qualifying foreign companies held for at least 60 days. Taxed at the same preferential rates as long-term capital gains."
        />
        <CurrencyInput
          label="Short-Term Capital Gains/Loss"
          id={`${prefix}-shortTermCapitalGains`}
          value={income.shortTermCapitalGains}
          onChange={(v) => setField('shortTermCapitalGains', v)}
          tooltip="Gains from assets held one year or less. Taxed as ordinary income at your marginal tax rate."
        />
      </div>
    </FormSection>
  );
}

const DEFAULT_INCOME: IncomeInputs = {
  wages: 0, wagePayFrequency: 'annual', selfEmploymentIncome: 0, tipsIncome: 0, overtimeIncome: 0,
  bonusIncome: 0, rsuIncome: 0, interestIncome: 0, qualifiedDividends: 0,
  ordinaryDividends: 0, shortTermCapitalGains: 0, longTermCapitalGains: 0,
  rentalIncome: 0, otherIncome: 0,
};

export function CapitalGainsStep() {
  const { inputs, dispatch } = useTaxContext();
  const isMFJ = inputs.personal.filingStatus === 'marriedFilingJointly';

  if (isMFJ) {
    return (
      <div className="space-y-6">
        <CapitalGainsFields
          label="Your Capital Gains/Loss & Qualified Dividends"
          prefix="your"
          income={inputs.income}
          dispatch={dispatch}
          actionType="SET_INCOME_FIELD"
        />
        <CapitalGainsFields
          label="Spouse's Capital Gains/Loss & Qualified Dividends"
          prefix="spouse"
          income={inputs.spouseIncome ?? DEFAULT_INCOME}
          dispatch={dispatch}
          actionType="SET_SPOUSE_INCOME_FIELD"
        />
      </div>
    );
  }

  const setField = useCallback(
    (field: keyof IncomeInputs, value: number) => {
      dispatch({ type: 'SET_INCOME_FIELD', field, value });
    },
    [dispatch],
  );

  return (
    <div className="space-y-6">
      <FormSection
        title="Capital Gains/Loss & Qualified Dividends"
        description="Capital gains and qualified dividends are taxed at preferential rates."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CurrencyInput
            label="Long-Term Capital Gains/Loss"
            id="longTermCapitalGains"
            value={inputs.income.longTermCapitalGains}
            onChange={(v) => setField('longTermCapitalGains', v)}
            tooltip="Gains from assets held longer than one year. Taxed at preferential rates of 0%, 15%, or 20% depending on income."
          />
          <CurrencyInput
            label="Qualified Dividends"
            id="qualifiedDividends"
            value={inputs.income.qualifiedDividends}
            onChange={(v) => setField('qualifiedDividends', v)}
            tooltip="Dividends from domestic corporations and qualifying foreign companies held for at least 60 days. Taxed at the same preferential rates as long-term capital gains."
          />
          <CurrencyInput
            label="Short-Term Capital Gains/Loss"
            id="shortTermCapitalGains"
            value={inputs.income.shortTermCapitalGains}
            onChange={(v) => setField('shortTermCapitalGains', v)}
            tooltip="Gains from assets held one year or less. Taxed as ordinary income at your marginal tax rate."
          />
        </div>
      </FormSection>
    </div>
  );
}
