import { describe, it, expect } from 'vitest';
import { mergeSpouseInputs } from '../../src/calc/mergeSpouse';
import type { TaxInputs, IncomeInputs, DeductionInputs, PersonDeductionInputs } from '../../src/types';
import type { SupportedTaxYear } from '../../src/data/taxYearRegistry';

const defaultIncome: IncomeInputs = {
  wages: 0, wagePayFrequency: 'annual' as const, selfEmploymentIncome: 0, tipsIncome: 0, overtimeIncome: 0,
  bonusIncome: 0, rsuIncome: 0, interestIncome: 0, qualifiedDividends: 0,
  ordinaryDividends: 0, shortTermCapitalGains: 0, longTermCapitalGains: 0,
  rentalIncome: 0, otherIncome: 0,
};

const defaultDeductions: DeductionInputs = {
  retirement401k: 0, hsaContribution: 0, iraContribution: 0,
  studentLoanInterest: 0, autoLoanInterestUSMade: 0,
  stateLocalTaxesPaid: 0, mortgageInterest: 0,
  charitableCash: 0, charitableNonCash: 0, medicalExpenses: 0,
  useItemized: false, claimTipsDeduction: false, claimOvertimeDeduction: false,
};

function makeInputs(overrides?: {
  filingStatus?: 'single' | 'marriedFilingJointly';
  income?: Partial<IncomeInputs>;
  deductions?: Partial<DeductionInputs>;
  spouseIncome?: IncomeInputs;
  spouseDeductions?: PersonDeductionInputs;
}): TaxInputs {
  return {
    personal: {
      filingStatus: overrides?.filingStatus ?? 'single',
      taxYear: 2026 as SupportedTaxYear,
      age: 35,
      spouseAge: 30,
      numberOfChildren: 0,
      state: 'CA',
      hsaType: 'individual',
    },
    income: { ...defaultIncome, ...overrides?.income },
    deductions: { ...defaultDeductions, ...overrides?.deductions },
    credits: {
      earnedIncomeCredit: 0, aocCredit: 0, energyVehicleCredit: 0,
      lifetimeLearningCredit: 0, saversCredit: 0, dependentCareCredit: 0,
      foreignTaxCredit: 0, adoptionCredit: 0,
    },
    withholding: {
      payFrequency: 'biweekly' as const,
      federalPerPaycheck: 0, statePerPaycheck: 0, ficaPerPaycheck: 0,
      bonusWithholdingPercent: 0, rsuWithholdingPercent: 0,
    },
    ...(overrides?.spouseIncome ? { spouseIncome: overrides.spouseIncome } : {}),
    ...(overrides?.spouseDeductions ? { spouseDeductions: overrides.spouseDeductions } : {}),
  };
}

describe('mergeSpouseInputs', () => {
  it('returns inputs unchanged for single filers', () => {
    const inputs = makeInputs({
      filingStatus: 'single',
      income: { wages: 100_000 },
      spouseIncome: { ...defaultIncome, wages: 50_000 },
    });

    const merged = mergeSpouseInputs(inputs);
    expect(merged.income.wages).toBe(100_000);
  });

  it('returns inputs unchanged when MFJ but no spouse data', () => {
    const inputs = makeInputs({
      filingStatus: 'marriedFilingJointly',
      income: { wages: 100_000 },
    });

    const merged = mergeSpouseInputs(inputs);
    expect(merged.income.wages).toBe(100_000);
  });

  it('sums income fields for MFJ with spouse income', () => {
    const inputs = makeInputs({
      filingStatus: 'marriedFilingJointly',
      income: { wages: 100_000, interestIncome: 5_000 },
      spouseIncome: { ...defaultIncome, wages: 80_000, interestIncome: 3_000 },
    });

    const merged = mergeSpouseInputs(inputs);
    expect(merged.income.wages).toBe(180_000);
    expect(merged.income.interestIncome).toBe(8_000);
  });

  it('sums per-person deduction fields for MFJ', () => {
    const inputs = makeInputs({
      filingStatus: 'marriedFilingJointly',
      deductions: { retirement401k: 20_000, hsaContribution: 3_000, iraContribution: 5_000, studentLoanInterest: 2_000 },
      spouseDeductions: {
        retirement401k: 15_000,
        hsaContribution: 2_000,
        iraContribution: 4_000,
        studentLoanInterest: 1_500,
      },
    });

    const merged = mergeSpouseInputs(inputs);
    expect(merged.deductions.retirement401k).toBe(35_000);
    expect(merged.deductions.hsaContribution).toBe(5_000);
    expect(merged.deductions.iraContribution).toBe(9_000);
    expect(merged.deductions.studentLoanInterest).toBe(3_500);
  });

  it('does not modify shared deductions (SALT, mortgage, etc.)', () => {
    const inputs = makeInputs({
      filingStatus: 'marriedFilingJointly',
      deductions: {
        stateLocalTaxesPaid: 15_000,
        mortgageInterest: 20_000,
        charitableCash: 5_000,
      },
      spouseDeductions: {
        retirement401k: 10_000,
        hsaContribution: 0,
        iraContribution: 0,
        studentLoanInterest: 0,
      },
    });

    const merged = mergeSpouseInputs(inputs);
    expect(merged.deductions.stateLocalTaxesPaid).toBe(15_000);
    expect(merged.deductions.mortgageInterest).toBe(20_000);
    expect(merged.deductions.charitableCash).toBe(5_000);
  });

  it('sums all 13 income fields correctly', () => {
    const yourIncome: IncomeInputs = {
      wages: 10, selfEmploymentIncome: 20, tipsIncome: 30, overtimeIncome: 40,
      bonusIncome: 50, rsuIncome: 60, interestIncome: 70, qualifiedDividends: 80,
      ordinaryDividends: 90, shortTermCapitalGains: 100, longTermCapitalGains: 110,
      rentalIncome: 120, otherIncome: 130,
    };
    const spouseIncome: IncomeInputs = {
      wages: 1, selfEmploymentIncome: 2, tipsIncome: 3, overtimeIncome: 4,
      bonusIncome: 5, rsuIncome: 6, interestIncome: 7, qualifiedDividends: 8,
      ordinaryDividends: 9, shortTermCapitalGains: 10, longTermCapitalGains: 11,
      rentalIncome: 12, otherIncome: 13,
    };

    const inputs = makeInputs({
      filingStatus: 'marriedFilingJointly',
      income: yourIncome,
      spouseIncome,
    });

    const merged = mergeSpouseInputs(inputs);
    expect(merged.income.wages).toBe(11);
    expect(merged.income.selfEmploymentIncome).toBe(22);
    expect(merged.income.tipsIncome).toBe(33);
    expect(merged.income.overtimeIncome).toBe(44);
    expect(merged.income.bonusIncome).toBe(55);
    expect(merged.income.rsuIncome).toBe(66);
    expect(merged.income.interestIncome).toBe(77);
    expect(merged.income.qualifiedDividends).toBe(88);
    expect(merged.income.ordinaryDividends).toBe(99);
    expect(merged.income.shortTermCapitalGains).toBe(110);
    expect(merged.income.longTermCapitalGains).toBe(121);
    expect(merged.income.rentalIncome).toBe(132);
    expect(merged.income.otherIncome).toBe(143);
  });

  it('handles spouse income present but spouse deductions absent', () => {
    const inputs = makeInputs({
      filingStatus: 'marriedFilingJointly',
      income: { wages: 100_000 },
      deductions: { retirement401k: 20_000 },
      spouseIncome: { ...defaultIncome, wages: 50_000 },
    });

    const merged = mergeSpouseInputs(inputs);
    expect(merged.income.wages).toBe(150_000);
    expect(merged.deductions.retirement401k).toBe(20_000); // no spouse deductions to add
  });

  it('handles spouse deductions present but spouse income absent', () => {
    const inputs = makeInputs({
      filingStatus: 'marriedFilingJointly',
      income: { wages: 100_000 },
      deductions: { retirement401k: 20_000 },
      spouseDeductions: {
        retirement401k: 15_000,
        hsaContribution: 0,
        iraContribution: 0,
        studentLoanInterest: 0,
      },
    });

    const merged = mergeSpouseInputs(inputs);
    expect(merged.income.wages).toBe(100_000); // no spouse income to add
    expect(merged.deductions.retirement401k).toBe(35_000);
  });
});
