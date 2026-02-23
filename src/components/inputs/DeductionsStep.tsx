import { useCallback } from 'react';
import { useTaxContext } from '../../context/TaxContext';
import { CurrencyInput, CheckboxInput, FormSection, ToggleGroup } from './shared';
import { yearHasOBBBA } from '../../data/taxYearRegistry';
import type { DeductionInputs, PersonDeductionInputs, PersonalInfo } from '../../types';

const HSA_TYPE_OPTIONS = [
  { value: 'individual', label: 'Individual' },
  { value: 'family', label: 'Family' },
];

function PersonDeductionFields({
  label,
  prefix,
  values,
  onChange,
}: {
  label: string;
  prefix: string;
  values: PersonDeductionInputs;
  onChange: (field: keyof PersonDeductionInputs, value: number) => void;
}) {
  return (
    <FormSection title={label}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <CurrencyInput
          label="401(k) Contributions"
          id={`${prefix}-retirement401k`}
          value={values.retirement401k}
          onChange={(v) => onChange('retirement401k', v)}
        />
        <CurrencyInput
          label="HSA Contributions"
          id={`${prefix}-hsaContribution`}
          value={values.hsaContribution}
          onChange={(v) => onChange('hsaContribution', v)}
        />
        <CurrencyInput
          label="IRA Contributions"
          id={`${prefix}-iraContribution`}
          value={values.iraContribution}
          onChange={(v) => onChange('iraContribution', v)}
        />
        <CurrencyInput
          label="Student Loan Interest"
          id={`${prefix}-studentLoanInterest`}
          value={values.studentLoanInterest}
          onChange={(v) => onChange('studentLoanInterest', v)}
        />
      </div>
    </FormSection>
  );
}

export function DeductionsStep() {
  const { inputs, dispatch } = useTaxContext();
  const { deductions, personal } = inputs;
  const isMFJ = personal.filingStatus === 'marriedFilingJointly';
  const hasOBBBA = yearHasOBBBA(personal.taxYear);

  const setCurrencyField = useCallback(
    (field: keyof DeductionInputs, value: number) => {
      dispatch({ type: 'SET_DEDUCTION_FIELD', field, value });
    },
    [dispatch],
  );

  const setBooleanField = useCallback(
    (field: keyof DeductionInputs, value: boolean) => {
      dispatch({ type: 'SET_DEDUCTION_FIELD', field, value });
    },
    [dispatch],
  );

  const setSpouseDeductionField = useCallback(
    (field: keyof PersonDeductionInputs, value: number) => {
      dispatch({ type: 'SET_SPOUSE_DEDUCTION_FIELD', field, value });
    },
    [dispatch],
  );

  const setPersonalField = useCallback(
    <K extends keyof PersonalInfo>(field: K, value: PersonalInfo[K]) => {
      dispatch({ type: 'SET_PERSONAL_FIELD', field, value });
    },
    [dispatch],
  );

  return (
    <div className="space-y-6">
      {isMFJ ? (
        <>
          <PersonDeductionFields
            label="Your Pre-Tax / Above-the-Line"
            prefix="your"
            values={deductions}
            onChange={(field, value) => setCurrencyField(field, value)}
          />
          <PersonDeductionFields
            label="Spouse's Pre-Tax / Above-the-Line"
            prefix="spouse"
            values={inputs.spouseDeductions ?? { retirement401k: 0, hsaContribution: 0, iraContribution: 0, studentLoanInterest: 0 }}
            onChange={setSpouseDeductionField}
          />
        </>
      ) : (
        <FormSection
          title="Pre-Tax / Above-the-Line"
          description="These deductions reduce your adjusted gross income (AGI)."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CurrencyInput
              label="401(k) Contributions"
              id="retirement401k"
              value={deductions.retirement401k}
              onChange={(v) => setCurrencyField('retirement401k', v)}
            />
            <CurrencyInput
              label="HSA Contributions"
              id="hsaContribution"
              value={deductions.hsaContribution}
              onChange={(v) => setCurrencyField('hsaContribution', v)}
            />
            <CurrencyInput
              label="IRA Contributions"
              id="iraContribution"
              value={deductions.iraContribution}
              onChange={(v) => setCurrencyField('iraContribution', v)}
            />
            <CurrencyInput
              label="Student Loan Interest"
              id="studentLoanInterest"
              value={deductions.studentLoanInterest}
              onChange={(v) => setCurrencyField('studentLoanInterest', v)}
            />
          </div>
        </FormSection>
      )}

      {hasOBBBA && (
        <FormSection
          title="Household Above-the-Line"
          description="OBBBA provisions and shared deductions."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CurrencyInput
              label="Auto Loan Interest (US-Made)"
              id="autoLoanInterestUSMade"
              value={deductions.autoLoanInterestUSMade}
              onChange={(v) => setCurrencyField('autoLoanInterestUSMade', v)}
              tooltip="OBBBA provision: deduct up to $10,000 in interest on loans for US-manufactured vehicles."
            />
          </div>
        </FormSection>
      )}

      {hasOBBBA && (
        <FormSection
          title="OBBBA New Deductions"
          description="Special deductions under the One Big Beautiful Bill Act."
        >
          <div className="space-y-3">
            <CheckboxInput
              label="Claim Tips Deduction"
              id="claimTipsDeduction"
              checked={deductions.claimTipsDeduction}
              onChange={(v) => setBooleanField('claimTipsDeduction', v)}
              tooltip="OBBBA provision: deduct up to $25,000 in tip income from federal taxable income."
            />
            <CheckboxInput
              label="Claim Overtime Deduction"
              id="claimOvertimeDeduction"
              checked={deductions.claimOvertimeDeduction}
              onChange={(v) => setBooleanField('claimOvertimeDeduction', v)}
              tooltip="OBBBA provision: deduct qualifying overtime pay from federal taxable income."
            />
          </div>
        </FormSection>
      )}

      <FormSection title="HSA Plan Type">
        <ToggleGroup
          label="HSA Type"
          options={HSA_TYPE_OPTIONS}
          value={personal.hsaType}
          onChange={(v) => setPersonalField('hsaType', v as 'individual' | 'family')}
        />
      </FormSection>

      <FormSection title="Itemized Deductions">
        <div className="space-y-4">
          <CheckboxInput
            label="Compare Itemized vs Standard"
            id="useItemized"
            checked={deductions.useItemized}
            onChange={(v) => setBooleanField('useItemized', v)}
          />

          {deductions.useItemized && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <CurrencyInput
                label="State & Local Taxes Paid (SALT)"
                id="stateLocalTaxesPaid"
                value={deductions.stateLocalTaxesPaid}
                onChange={(v) => setCurrencyField('stateLocalTaxesPaid', v)}
                tooltip="Include property taxes, state income taxes, and local taxes. Subject to SALT cap."
              />
              <CurrencyInput
                label="Mortgage Interest"
                id="mortgageInterest"
                value={deductions.mortgageInterest}
                onChange={(v) => setCurrencyField('mortgageInterest', v)}
              />
              <CurrencyInput
                label="Charitable (Cash)"
                id="charitableCash"
                value={deductions.charitableCash}
                onChange={(v) => setCurrencyField('charitableCash', v)}
              />
              <CurrencyInput
                label="Charitable (Non-Cash)"
                id="charitableNonCash"
                value={deductions.charitableNonCash}
                onChange={(v) => setCurrencyField('charitableNonCash', v)}
              />
              <CurrencyInput
                label="Medical Expenses"
                id="medicalExpenses"
                value={deductions.medicalExpenses}
                onChange={(v) => setCurrencyField('medicalExpenses', v)}
              />
            </div>
          )}
        </div>
      </FormSection>
    </div>
  );
}
