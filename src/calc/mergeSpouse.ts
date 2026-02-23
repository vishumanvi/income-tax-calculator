import type { TaxInputs, IncomeInputs, PersonDeductionInputs } from '../types';

type NumericIncomeField = {
  [K in keyof IncomeInputs]: IncomeInputs[K] extends number ? K : never;
}[keyof IncomeInputs];

const INCOME_FIELDS: NumericIncomeField[] = [
  'wages', 'selfEmploymentIncome', 'tipsIncome', 'overtimeIncome',
  'bonusIncome', 'rsuIncome', 'interestIncome', 'qualifiedDividends',
  'ordinaryDividends', 'shortTermCapitalGains', 'longTermCapitalGains',
  'rentalIncome', 'otherIncome',
];

const PERSON_DEDUCTION_FIELDS: (keyof PersonDeductionInputs)[] = [
  'retirement401k', 'hsaContribution', 'iraContribution', 'studentLoanInterest',
];

/**
 * Merge spouse income and per-person deductions into the primary fields
 * so the existing calc engine sees combined totals.
 *
 * For single filers or when spouse data is absent: returns inputs unchanged.
 * For MFJ: sums income fields and per-person deduction fields.
 * Shared deductions (SALT, mortgage, charitable, etc.) are left as-is.
 */
export function mergeSpouseInputs(inputs: TaxInputs): TaxInputs {
  if (inputs.personal.filingStatus !== 'marriedFilingJointly') {
    return inputs;
  }

  const spouse = inputs.spouseIncome;
  const spouseDed = inputs.spouseDeductions;

  if (!spouse && !spouseDed) {
    return inputs;
  }

  // Merge income
  const mergedIncome = { ...inputs.income };
  if (spouse) {
    for (const field of INCOME_FIELDS) {
      mergedIncome[field] = (inputs.income[field] ?? 0) + (spouse[field] ?? 0);
    }
  }

  // Merge per-person deductions
  const mergedDeductions = { ...inputs.deductions };
  if (spouseDed) {
    for (const field of PERSON_DEDUCTION_FIELDS) {
      mergedDeductions[field] = (inputs.deductions[field] ?? 0) + (spouseDed[field] ?? 0);
    }
  }

  return {
    ...inputs,
    income: mergedIncome,
    deductions: mergedDeductions,
  };
}
