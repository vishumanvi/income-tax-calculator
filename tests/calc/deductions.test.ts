import { describe, it, expect } from 'vitest';
import { computeDeductions } from '../../src/calc/deductions';
import { FEDERAL_2026 } from '../../src/data/federal2026';
import type { TaxInputs, DeductionInputs } from '../../src/types';

const defaultDeductions: DeductionInputs = {
  retirement401k: 0, hsaContribution: 0, iraContribution: 0,
  studentLoanInterest: 0, autoLoanInterestUSMade: 0,
  stateLocalTaxesPaid: 0, mortgageInterest: 0,
  charitableCash: 0, charitableNonCash: 0, medicalExpenses: 0,
  useItemized: false, claimTipsDeduction: false, claimOvertimeDeduction: false,
};

function makeInputs(
  deductionOverrides: Partial<DeductionInputs> = {},
  personalOverrides: Partial<TaxInputs['personal']> = {},
): TaxInputs {
  return {
    personal: {
      filingStatus: 'single',
      age: 35,
      spouseAge: 0,
      numberOfChildren: 0,
      state: 'CA',
      hsaType: 'individual',
      ...personalOverrides,
    },
    income: {
      wages: 0, wagePayFrequency: 'annual' as const, selfEmploymentIncome: 0, tipsIncome: 0, overtimeIncome: 0,
      bonusIncome: 0, rsuIncome: 0, interestIncome: 0, qualifiedDividends: 0,
      ordinaryDividends: 0, shortTermCapitalGains: 0, longTermCapitalGains: 0,
      rentalIncome: 0, otherIncome: 0,
    },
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

describe('computeDeductions', () => {
  const singleParams = FEDERAL_2026.single;
  const mfjParams = FEDERAL_2026.marriedFilingJointly;

  it('uses standard deduction by default', () => {
    const inputs = makeInputs();
    const result = computeDeductions(inputs, 100_000, singleParams);

    expect(result.standardDeduction).toBe(16_100);
    expect(result.usedItemized).toBe(false);
    expect(result.totalDeductions).toBe(16_100);
  });

  it('uses itemized when itemized > standard and useItemized is true', () => {
    const inputs = makeInputs({
      useItemized: true,
      stateLocalTaxesPaid: 15_000,
      mortgageInterest: 8_000,
      charitableCash: 2_000,
    });
    const result = computeDeductions(inputs, 100_000, singleParams);

    // Itemized: SALT capped at min($15K, $40K) = $15K + $8K mortgage + $2K charity = $25K
    // $25K > $16,100 standard, so itemized is used
    expect(result.usedItemized).toBe(true);
    expect(result.saltDeductionUsed).toBe(15_000);
    expect(result.itemizedDeduction).toBe(25_000);
    expect(result.totalDeductions).toBe(25_000);
  });

  it('does not use itemized when useItemized is false even if itemized > standard', () => {
    const inputs = makeInputs({
      useItemized: false,
      stateLocalTaxesPaid: 15_000,
      mortgageInterest: 8_000,
      charitableCash: 2_000,
    });
    const result = computeDeductions(inputs, 100_000, singleParams);

    // useItemized is false => always use standard
    expect(result.usedItemized).toBe(false);
    expect(result.totalDeductions).toBe(16_100);
  });

  it('applies SALT cap at $40K default', () => {
    const inputs = makeInputs({
      useItemized: true,
      stateLocalTaxesPaid: 50_000,
      mortgageInterest: 10_000,
    });
    const result = computeDeductions(inputs, 100_000, singleParams);

    // Total SALT = $50K, capped at $40K
    expect(result.effectiveSaltCap).toBe(40_000);
    expect(result.saltDeductionUsed).toBe(40_000);
    // Itemized = $40K + $10K = $50K > $16,100 standard
    expect(result.usedItemized).toBe(true);
    expect(result.totalDeductions).toBe(50_000);
  });

  it('phases out SALT cap for high income (single)', () => {
    const inputs = makeInputs({
      useItemized: true,
      stateLocalTaxesPaid: 50_000,
      mortgageInterest: 10_000,
    });
    // AGI = $600K, phaseout starts at $500K for single
    // Over threshold: $100K
    // Reduction: $100K * 0.01 = $1,000
    // Effective cap: max($40K - $1K, $10K floor) = $39K
    const result = computeDeductions(inputs, 600_000, singleParams);

    expect(result.effectiveSaltCap).toBe(39_000);
    expect(result.saltDeductionUsed).toBe(39_000);
  });

  it('SALT cap never drops below floor of $10K', () => {
    const inputs = makeInputs({
      useItemized: true,
      stateLocalTaxesPaid: 25_000,
    });
    // AGI = $5M, way above phaseout start
    // Over threshold: $5M - $500K = $4.5M
    // Reduction: $4.5M * 0.01 = $45,000
    // Would be $40K - $45K = -$5K, but floor is $10K
    const result = computeDeductions(inputs, 5_000_000, singleParams);

    expect(result.effectiveSaltCap).toBe(10_000);
    expect(result.saltDeductionUsed).toBe(10_000);
  });

  it('adds senior additional deduction for age >= 65', () => {
    const inputs = makeInputs({}, { age: 67 });
    const result = computeDeductions(inputs, 50_000, singleParams);

    // Standard = $16,100 + $4,000 senior = $20,100
    expect(result.standardDeduction).toBe(20_100);
    expect(result.totalDeductions).toBe(20_100);
  });

  it('adds senior deduction for both spouses if MFJ and both 65+', () => {
    const inputs = makeInputs(
      {},
      { filingStatus: 'marriedFilingJointly', age: 70, spouseAge: 68 },
    );
    const result = computeDeductions(inputs, 80_000, mfjParams);

    // MFJ standard = $32,200 + $4,000 (filer) + $4,000 (spouse) = $40,200
    expect(result.standardDeduction).toBe(40_200);
    expect(result.totalDeductions).toBe(40_200);
  });

  it('only adds one senior deduction for MFJ if only one spouse is 65+', () => {
    const inputs = makeInputs(
      {},
      { filingStatus: 'marriedFilingJointly', age: 70, spouseAge: 50 },
    );
    const result = computeDeductions(inputs, 80_000, mfjParams);

    // MFJ standard = $32,200 + $4,000 (filer only) = $36,200
    expect(result.standardDeduction).toBe(36_200);
  });

  it('computes medical expense deduction above 7.5% AGI threshold', () => {
    const inputs = makeInputs({
      useItemized: true,
      medicalExpenses: 20_000,
      mortgageInterest: 15_000,
    });
    // AGI = $100K, threshold = $7,500
    // Deductible medical = $20K - $7.5K = $12.5K
    // Itemized = $0 SALT + $15K mortgage + $0 charity + $12.5K medical = $27.5K
    const result = computeDeductions(inputs, 100_000, singleParams);

    expect(result.itemizedDeduction).toBe(27_500);
    expect(result.usedItemized).toBe(true);
    expect(result.totalDeductions).toBe(27_500);
  });
});
