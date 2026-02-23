import { useReducer } from 'react';
import type { TaxInputs, PersonalInfo, IncomeInputs, DeductionInputs, PersonDeductionInputs, CreditInputs, WithholdingInputs } from '../types';
import { DEFAULT_TAX_YEAR } from '../data/taxYearRegistry';

// ── Action types ────────────────────────────────────────────────────────────

type SetPersonalFieldAction = {
  type: 'SET_PERSONAL_FIELD';
  field: keyof PersonalInfo;
  value: PersonalInfo[keyof PersonalInfo];
};

type SetIncomeFieldAction = {
  type: 'SET_INCOME_FIELD';
  field: keyof IncomeInputs;
  value: IncomeInputs[keyof IncomeInputs];
};

type SetDeductionFieldAction = {
  type: 'SET_DEDUCTION_FIELD';
  field: keyof DeductionInputs;
  value: DeductionInputs[keyof DeductionInputs];
};

type SetSpouseIncomeFieldAction = {
  type: 'SET_SPOUSE_INCOME_FIELD';
  field: keyof IncomeInputs;
  value: IncomeInputs[keyof IncomeInputs];
};

type SetCreditFieldAction = {
  type: 'SET_CREDIT_FIELD';
  field: keyof CreditInputs;
  value: number;
};

type SetSpouseDeductionFieldAction = {
  type: 'SET_SPOUSE_DEDUCTION_FIELD';
  field: keyof PersonDeductionInputs;
  value: number;
};

type SetWithholdingFieldAction = {
  type: 'SET_WITHHOLDING_FIELD';
  field: keyof WithholdingInputs;
  value: WithholdingInputs[keyof WithholdingInputs];
};

type SetSpouseWithholdingFieldAction = {
  type: 'SET_SPOUSE_WITHHOLDING_FIELD';
  field: keyof WithholdingInputs;
  value: WithholdingInputs[keyof WithholdingInputs];
};

type ResetAction = {
  type: 'RESET';
};

type LoadAction = {
  type: 'LOAD';
  payload: TaxInputs;
};

export type TaxAction =
  | SetPersonalFieldAction
  | SetIncomeFieldAction
  | SetDeductionFieldAction
  | SetCreditFieldAction
  | SetSpouseIncomeFieldAction
  | SetSpouseDeductionFieldAction
  | SetWithholdingFieldAction
  | SetSpouseWithholdingFieldAction
  | ResetAction
  | LoadAction;

// ── Default state ───────────────────────────────────────────────────────────

export const DEFAULT_SPOUSE_INCOME: IncomeInputs = {
  wages: 0,
  wagePayFrequency: 'annual' as const,
  selfEmploymentIncome: 0,
  tipsIncome: 0,
  overtimeIncome: 0,
  bonusIncome: 0,
  rsuIncome: 0,
  interestIncome: 0,
  qualifiedDividends: 0,
  ordinaryDividends: 0,
  shortTermCapitalGains: 0,
  longTermCapitalGains: 0,
  rentalIncome: 0,
  otherIncome: 0,
};

export const DEFAULT_SPOUSE_DEDUCTIONS: PersonDeductionInputs = {
  retirement401k: 0,
  hsaContribution: 0,
  iraContribution: 0,
  studentLoanInterest: 0,
};

export const DEFAULT_CREDITS: CreditInputs = {
  earnedIncomeCredit: 0,
  aocCredit: 0,
  energyVehicleCredit: 0,
  lifetimeLearningCredit: 0,
  saversCredit: 0,
  dependentCareCredit: 0,
  foreignTaxCredit: 0,
  adoptionCredit: 0,
};

export const DEFAULT_WITHHOLDING: WithholdingInputs = {
  payFrequency: 'biweekly',
  federalPerPaycheck: 0,
  statePerPaycheck: 0,
  ficaPerPaycheck: 0,
  bonusWithholdingPercent: 0,
  rsuWithholdingPercent: 0,
};

export const DEFAULT_TAX_INPUTS: TaxInputs = {
  personal: {
    filingStatus: 'single',
    taxYear: DEFAULT_TAX_YEAR,
    age: 30,
    spouseAge: 30,
    numberOfChildren: 0,
    state: 'CA',
    hsaType: 'individual',
  },
  income: {
    wages: 0,
    wagePayFrequency: 'annual' as const,
    selfEmploymentIncome: 0,
    tipsIncome: 0,
    overtimeIncome: 0,
    bonusIncome: 0,
    rsuIncome: 0,
    interestIncome: 0,
    qualifiedDividends: 0,
    ordinaryDividends: 0,
    shortTermCapitalGains: 0,
    longTermCapitalGains: 0,
    rentalIncome: 0,
    otherIncome: 0,
  },
  deductions: {
    retirement401k: 0,
    hsaContribution: 0,
    iraContribution: 0,
    studentLoanInterest: 0,
    autoLoanInterestUSMade: 0,
    stateLocalTaxesPaid: 0,
    mortgageInterest: 0,
    charitableCash: 0,
    charitableNonCash: 0,
    medicalExpenses: 0,
    useItemized: false,
    claimTipsDeduction: false,
    claimOvertimeDeduction: false,
  },
  credits: { ...DEFAULT_CREDITS },
  withholding: { ...DEFAULT_WITHHOLDING },
  spouseIncome: { ...DEFAULT_SPOUSE_INCOME },
  spouseDeductions: { ...DEFAULT_SPOUSE_DEDUCTIONS },
};

// ── Reducer ─────────────────────────────────────────────────────────────────

function taxInputsReducer(state: TaxInputs, action: TaxAction): TaxInputs {
  switch (action.type) {
    case 'SET_PERSONAL_FIELD':
      return {
        ...state,
        personal: {
          ...state.personal,
          [action.field]: action.value,
        },
      };

    case 'SET_INCOME_FIELD':
      return {
        ...state,
        income: {
          ...state.income,
          [action.field]: action.value,
        },
      };

    case 'SET_DEDUCTION_FIELD':
      return {
        ...state,
        deductions: {
          ...state.deductions,
          [action.field]: action.value,
        },
      };

    case 'SET_CREDIT_FIELD':
      return {
        ...state,
        credits: {
          ...state.credits,
          [action.field]: action.value,
        },
      };

    case 'SET_SPOUSE_INCOME_FIELD':
      return {
        ...state,
        spouseIncome: {
          ...(state.spouseIncome ?? DEFAULT_SPOUSE_INCOME),
          [action.field]: action.value,
        },
      };

    case 'SET_SPOUSE_DEDUCTION_FIELD':
      return {
        ...state,
        spouseDeductions: {
          ...(state.spouseDeductions ?? DEFAULT_SPOUSE_DEDUCTIONS),
          [action.field]: action.value,
        },
      };

    case 'SET_WITHHOLDING_FIELD':
      return {
        ...state,
        withholding: {
          ...state.withholding,
          [action.field]: action.value,
        },
      };

    case 'SET_SPOUSE_WITHHOLDING_FIELD':
      return {
        ...state,
        spouseWithholding: {
          ...(state.spouseWithholding ?? DEFAULT_WITHHOLDING),
          [action.field]: action.value,
        },
      };

    case 'RESET':
      return DEFAULT_TAX_INPUTS;

    case 'LOAD':
      return action.payload;

    default:
      return state;
  }
}

// ── Hook ────────────────────────────────────────────────────────────────────

export function useTaxInputs(initialState?: TaxInputs) {
  const [inputs, dispatch] = useReducer(
    taxInputsReducer,
    initialState ?? DEFAULT_TAX_INPUTS,
  );

  return { inputs, dispatch };
}
