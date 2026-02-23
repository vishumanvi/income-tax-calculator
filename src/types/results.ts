import type { TaxBracket } from './taxParams';

export interface BracketResult {
  bracket: TaxBracket;
  taxableInBracket: number;
  taxInBracket: number;
}

export interface FederalTaxResult {
  agi: number;
  totalDeductions: number;
  standardDeduction: number;
  itemizedDeduction: number;
  usedItemized: boolean;
  taxableOrdinaryIncome: number;
  ordinaryTax: number;
  ordinaryBracketBreakdown: BracketResult[];
  longTermCapitalGainsTax: number;
  capitalGainsBracketBreakdown: BracketResult[];
  niitTax: number;
  totalCredits: number;
  childTaxCredit: number;
  earnedIncomeCredit: number;
  aocCredit: number;
  lifetimeLearningCredit: number;
  educationCredits: number;
  saversCredit: number;
  dependentCareCredit: number;
  energyVehicleCredit: number;
  foreignTaxCredit: number;
  adoptionCredit: number;
  totalNonrefundableCredits: number;
  totalRefundableCredits: number;
  federalIncomeTax: number; // ordinary + capgains + niit - nonrefundable credits
}

export interface FICAResult {
  socialSecurityTax: number;
  medicareTax: number;
  additionalMedicareTax: number;
  totalFICA: number;
  effectiveFICARate: number;
}

export interface StateTaxResult {
  stateCode: string;
  stateName: string;
  taxableIncome: number;
  stateTax: number;
  effectiveRate: number;
  bracketBreakdown: BracketResult[];
  hasLocalTax: boolean;
  localTaxEstimate: number;
}

export interface OptimizationSuggestion {
  id: string;
  title: string;
  description: string;
  estimatedSavings: number;
  category: 'retirement' | 'deduction' | 'investment' | 'income' | 'credit';
}

export interface FullTaxProjection {
  federal: FederalTaxResult;
  fica: FICAResult;
  state: StateTaxResult;
  totalFederalIncomeTax: number;
  totalFICA: number;
  totalStateTax: number;
  refundableCredits: number;
  totalTaxBurden: number;
  effectiveTotalRate: number;
  marginalFederalRate: number;
  grossIncome: number;
  totalAboveTheLine: number;
  afterTaxIncome: number;
  optimizationSuggestions: OptimizationSuggestion[];
}
