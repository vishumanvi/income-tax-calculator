/** Per-person deductions (each spouse has their own). */
export interface PersonDeductionInputs {
  retirement401k: number;
  hsaContribution: number;
  iraContribution: number;
  studentLoanInterest: number;
}

/** Shared/household deductions (entered once for the household). */
export interface SharedDeductionInputs {
  autoLoanInterestUSMade: number; // OBBBA: up to $10K for US-made car

  // Itemized
  stateLocalTaxesPaid: number; // SALT (includes property taxes)
  mortgageInterest: number;
  charitableCash: number;
  charitableNonCash: number;
  medicalExpenses: number;

  // Preferences
  useItemized: boolean;

  // OBBBA special
  claimTipsDeduction: boolean; // up to $25K
  claimOvertimeDeduction: boolean;
}

/** Full deduction inputs — backwards-compatible union of per-person + shared. */
export interface DeductionInputs extends PersonDeductionInputs, SharedDeductionInputs {}
