import type { IncomeInputs } from './income';
import type { DeductionInputs, PersonDeductionInputs } from './deductions';
import type { CreditInputs } from './credits';
import type { WithholdingInputs } from './withholding';

export type { IncomeInputs, PayFrequency } from './income';
export { PAY_FREQUENCY_MULTIPLIERS } from './income';
export type { WithholdingInputs } from './withholding';
export type { DeductionInputs, PersonDeductionInputs, SharedDeductionInputs } from './deductions';
export type { CreditInputs } from './credits';
export type {
  TaxBracket,
  FilingStatusParams,
  CapitalGainsParams,
  FICAParams,
  FederalTaxParams,
} from './taxParams';
export type {
  BracketResult,
  FederalTaxResult,
  FICAResult,
  StateTaxResult,
  OptimizationSuggestion,
  FullTaxProjection,
} from './results';
export type { StateTaxType, StateTaxConfig } from './state';
export type { PaystubOCRResult, OCRUploadState } from './ocr';
export type { SupportedTaxYear } from '../data/taxYearRegistry';

export type FilingStatus = 'single' | 'marriedFilingJointly' | 'marriedFilingSeparately';

export interface PersonalInfo {
  filingStatus: FilingStatus;
  taxYear: import('../data/taxYearRegistry').SupportedTaxYear;
  age: number;
  spouseAge: number;
  numberOfChildren: number;
  state: string;
  hsaType: 'individual' | 'family';
}

export interface TaxInputs {
  personal: PersonalInfo;
  income: IncomeInputs;
  deductions: DeductionInputs;
  credits: CreditInputs;
  withholding: WithholdingInputs;
  spouseIncome?: IncomeInputs;
  spouseDeductions?: PersonDeductionInputs;
  spouseWithholding?: WithholdingInputs;
}
