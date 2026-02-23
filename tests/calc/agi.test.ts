import { describe, it, expect } from 'vitest';
import { computeAGI } from '../../src/calc/agi';
import { FEDERAL_2026 } from '../../src/data/federal2026';
import type { TaxInputs, IncomeInputs, DeductionInputs } from '../../src/types';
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

function makeTaxInputs(
  incomeOverrides: Partial<IncomeInputs> = {},
  deductionOverrides: Partial<DeductionInputs> = {},
  personalOverrides: Partial<TaxInputs['personal']> = {},
): TaxInputs {
  return {
    personal: {
      filingStatus: 'single',
      taxYear: 2026 as SupportedTaxYear,
      age: 35,
      spouseAge: 0,
      numberOfChildren: 0,
      state: 'CA',
      hsaType: 'individual',
      ...personalOverrides,
    },
    income: { ...defaultIncome, ...incomeOverrides },
    deductions: { ...defaultDeductions, ...deductionOverrides },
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
  };
}

describe('computeAGI', () => {
  it('computes AGI for simple wages only', () => {
    const inputs = makeTaxInputs({ wages: 100_000 });
    const result = computeAGI(inputs, FEDERAL_2026);

    expect(result.grossIncome).toBe(100_000);
    expect(result.totalAboveTheLine).toBe(0);
    expect(result.agi).toBe(100_000);
    expect(result.ordinaryIncome).toBe(100_000);
    expect(result.preferentialIncome).toBe(0);
  });

  it('deducts 401k and HSA contributions from gross income', () => {
    const inputs = makeTaxInputs(
      { wages: 100_000 },
      { retirement401k: 24_500, hsaContribution: 4_300 },
    );
    const result = computeAGI(inputs, FEDERAL_2026);

    // Above-the-line: 401k ($24,500) + HSA individual ($4,300) = $28,800
    expect(result.grossIncome).toBe(100_000);
    expect(result.totalAboveTheLine).toBe(28_800);
    expect(result.agi).toBe(71_200);
    expect(result.ordinaryIncome).toBe(71_200);
    expect(result.preferentialIncome).toBe(0);
  });

  it('applies tips deduction when claimed', () => {
    const inputs = makeTaxInputs(
      { wages: 30_000, tipsIncome: 20_000 },
      { claimTipsDeduction: true },
    );
    const result = computeAGI(inputs, FEDERAL_2026);

    // Gross = $30K + $20K = $50K
    // Tips deduction: min($20K, $25K cap) = $20K
    expect(result.grossIncome).toBe(50_000);
    expect(result.totalAboveTheLine).toBe(20_000);
    expect(result.agi).toBe(30_000);
  });

  it('caps tips deduction at $25K', () => {
    const inputs = makeTaxInputs(
      { wages: 30_000, tipsIncome: 40_000 },
      { claimTipsDeduction: true },
    );
    const result = computeAGI(inputs, FEDERAL_2026);

    // Tips deduction: min($40K, $25K cap) = $25K
    expect(result.grossIncome).toBe(70_000);
    expect(result.totalAboveTheLine).toBe(25_000);
    expect(result.agi).toBe(45_000);
  });

  it('computes SE tax deduction for self-employment income', () => {
    const inputs = makeTaxInputs({ selfEmploymentIncome: 100_000 });
    const result = computeAGI(inputs, FEDERAL_2026);

    // SE tax = $100K * 0.9235 * 0.153 = $14,129.55
    // SE deduction = $14,129.55 / 2 = $7,064.775
    const expectedSEDeduction = (100_000 * 0.9235 * 0.153) / 2;
    expect(result.grossIncome).toBe(100_000);
    expect(result.totalAboveTheLine).toBeCloseTo(expectedSEDeduction, 2);
    expect(result.agi).toBeCloseTo(100_000 - expectedSEDeduction, 2);
  });

  it('separates preferential income (LTCG + qualified dividends)', () => {
    const inputs = makeTaxInputs({
      wages: 80_000,
      longTermCapitalGains: 10_000,
      qualifiedDividends: 5_000,
    });
    const result = computeAGI(inputs, FEDERAL_2026);

    expect(result.grossIncome).toBe(95_000);
    expect(result.agi).toBe(95_000);
    expect(result.preferentialIncome).toBe(15_000);
    expect(result.ordinaryIncome).toBe(80_000); // AGI - preferential
  });

  it('uses family HSA limit when hsaType is family', () => {
    const inputs = makeTaxInputs(
      { wages: 100_000 },
      { hsaContribution: 8_550 },
      { hsaType: 'family' },
    );
    const result = computeAGI(inputs, FEDERAL_2026);

    // Family HSA limit = $8,550
    expect(result.totalAboveTheLine).toBe(8_550);
    expect(result.agi).toBe(91_450);
  });

  it('caps 401k at the limit', () => {
    const inputs = makeTaxInputs(
      { wages: 200_000 },
      { retirement401k: 50_000 }, // over $24,500 limit
    );
    const result = computeAGI(inputs, FEDERAL_2026);

    expect(result.totalAboveTheLine).toBe(24_500);
    expect(result.agi).toBe(175_500);
  });

  // ── MFJ per-person limit tests ─────────────────────────────────────────

  it('MFJ allows 2x 401k limit for merged spouse data', () => {
    const inputs = makeTaxInputs(
      { wages: 300_000 },
      { retirement401k: 49_000 }, // merged: $24,500 + $24,500 = $49K
      { filingStatus: 'marriedFilingJointly' },
    );
    const result = computeAGI(inputs, FEDERAL_2026);

    // 2x limit = $49,000
    expect(result.totalAboveTheLine).toBe(49_000);
    expect(result.agi).toBe(251_000);
  });

  it('MFJ caps merged 401k at 2x limit', () => {
    const inputs = makeTaxInputs(
      { wages: 300_000 },
      { retirement401k: 60_000 }, // over 2x limit of $49K
      { filingStatus: 'marriedFilingJointly' },
    );
    const result = computeAGI(inputs, FEDERAL_2026);

    // Capped at 2 * $24,500 = $49,000
    expect(result.totalAboveTheLine).toBe(49_000);
    expect(result.agi).toBe(251_000);
  });

  it('MFJ allows 2x HSA limit for merged data', () => {
    const inputs = makeTaxInputs(
      { wages: 200_000 },
      { hsaContribution: 8_600 }, // merged: $4,300 * 2 = $8,600
      { filingStatus: 'marriedFilingJointly' },
    );
    const result = computeAGI(inputs, FEDERAL_2026);

    expect(result.totalAboveTheLine).toBe(8_600);
    expect(result.agi).toBe(191_400);
  });

  it('MFJ allows 2x IRA and student loan limits', () => {
    const inputs = makeTaxInputs(
      { wages: 200_000 },
      { iraContribution: 14_000, studentLoanInterest: 5_000 },
      { filingStatus: 'marriedFilingJointly' },
    );
    const result = computeAGI(inputs, FEDERAL_2026);

    // 2x IRA limit = $14,000, 2x student loan = $5,000
    expect(result.totalAboveTheLine).toBe(19_000);
    expect(result.agi).toBe(181_000);
  });
});
