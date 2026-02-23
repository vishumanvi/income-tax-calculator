import { describe, it, expect } from 'vitest';
import { computeFullTaxProjection } from '../../src/calc/index';
import type { TaxInputs, IncomeInputs, DeductionInputs, PersonDeductionInputs, CreditInputs } from '../../src/types';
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

const defaultCredits: CreditInputs = {
  earnedIncomeCredit: 0, aocCredit: 0, energyVehicleCredit: 0,
  lifetimeLearningCredit: 0, saversCredit: 0, dependentCareCredit: 0,
  foreignTaxCredit: 0, adoptionCredit: 0,
};

function buildInputs(
  incomeOverrides: Partial<IncomeInputs>,
  deductionOverrides: Partial<DeductionInputs>,
  personalOverrides: Partial<TaxInputs['personal']>,
  extra?: {
    spouseIncome?: IncomeInputs;
    spouseDeductions?: PersonDeductionInputs;
    credits?: Partial<CreditInputs>;
  },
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
    credits: { ...defaultCredits, ...extra?.credits },
    withholding: {
      payFrequency: 'biweekly' as const,
      federalPerPaycheck: 0, statePerPaycheck: 0, ficaPerPaycheck: 0,
      bonusWithholdingPercent: 0, rsuWithholdingPercent: 0,
    },
    ...(extra?.spouseIncome ? { spouseIncome: extra.spouseIncome } : {}),
    ...(extra?.spouseDeductions ? { spouseDeductions: extra.spouseDeductions } : {}),
  };
}

describe('Full Tax Projection Integration', () => {
  it('Scenario 1: Single, $100K salary, CA, no investments', () => {
    const inputs = buildInputs(
      { wages: 100_000 },
      {},
      { state: 'CA', filingStatus: 'single' },
    );

    const result = computeFullTaxProjection(inputs);

    // AGI = $100K (no above-the-line deductions)
    expect(result.grossIncome).toBe(100_000);
    expect(result.federal.agi).toBe(100_000);

    // Standard deduction used ($16,100 single)
    expect(result.federal.usedItemized).toBe(false);
    expect(result.federal.totalDeductions).toBe(16_100);

    // Taxable ordinary income = $100K - $16,100 = $83,900
    expect(result.federal.taxableOrdinaryIncome).toBe(83_900);

    // Federal ordinary tax (in 22% bracket):
    // 10%: $12,400 * 0.10 = $1,240
    // 12%: $38,000 * 0.12 = $4,560
    // 22%: $33,500 * 0.22 = $7,370
    // Total = $13,170
    expect(result.federal.ordinaryTax).toBe(13_170);
    expect(result.marginalFederalRate).toBe(0.22);

    // No capital gains
    expect(result.federal.longTermCapitalGainsTax).toBe(0);
    expect(result.federal.niitTax).toBe(0);

    // No children -> no CTC
    expect(result.federal.childTaxCredit).toBe(0);

    // Federal income tax = ordinary only
    expect(result.totalFederalIncomeTax).toBe(13_170);

    // FICA: SS ($6,200) + Medicare ($1,450) = $7,650
    expect(result.fica.socialSecurityTax).toBe(6_200);
    expect(result.fica.medicareTax).toBe(1_450);
    expect(result.totalFICA).toBe(7_650);

    // State tax (CA): should be positive
    expect(result.totalStateTax).toBeGreaterThan(0);
    expect(result.state.stateCode).toBe('CA');

    // Total tax burden: federal + FICA + state
    // Federal $13,170 + FICA $7,650 + CA ~$5K = ~$25-30K range
    expect(result.totalTaxBurden).toBeGreaterThan(24_000);
    expect(result.totalTaxBurden).toBeLessThan(30_000);

    // After-tax income = gross - total tax
    expect(result.afterTaxIncome).toBe(result.grossIncome - result.totalTaxBurden);

    // Effective rate should be roughly 25-30%
    expect(result.effectiveTotalRate).toBeGreaterThan(0.20);
    expect(result.effectiveTotalRate).toBeLessThan(0.35);
  });

  it('Scenario 2: MFJ, $300K combined wages, NY, $50K LTCG, 2 kids', () => {
    const inputs = buildInputs(
      { wages: 300_000, longTermCapitalGains: 50_000 },
      {},
      {
        filingStatus: 'marriedFilingJointly',
        state: 'NY',
        numberOfChildren: 2,
        spouseAge: 35,
      },
    );

    const result = computeFullTaxProjection(inputs);

    // Gross income = $300K + $50K = $350K
    expect(result.grossIncome).toBe(350_000);
    expect(result.federal.agi).toBe(350_000);

    // MFJ standard deduction = $32,200
    expect(result.federal.totalDeductions).toBe(32_200);
    expect(result.federal.usedItemized).toBe(false);

    // Ordinary income = $350K - $50K (preferential) = $300K
    // Taxable ordinary = $300K - $32,200 = $267,800
    expect(result.federal.taxableOrdinaryIncome).toBe(267_800);

    // Child Tax Credit: 2 * $2,500 = $5,000
    // AGI $350K, MFJ phaseout starts at $400K => no phaseout
    expect(result.federal.childTaxCredit).toBe(5_000);
    expect(result.federal.totalCredits).toBe(5_000);

    // Capital gains: $50K LTCG stacked on $267,800 ordinary taxable
    // MFJ 0% bracket: up to $96,700 -- but offset of $267,800 is way past
    // All $50K at 15% = $7,500
    expect(result.federal.longTermCapitalGainsTax).toBe(7_500);

    // NIIT: AGI $350K > $250K MFJ threshold
    // min($50K preferential, $100K over threshold) = $50K * 0.038 = $1,900
    expect(result.federal.niitTax).toBe(1_900);

    // Federal income tax = ordinary + capgains + NIIT - credits
    const expectedFederal = result.federal.ordinaryTax + 7_500 + 1_900 - 5_000;
    expect(result.totalFederalIncomeTax).toBe(expectedFederal);

    // State tax: NY, progressive, should be positive
    expect(result.state.stateCode).toBe('NY');
    expect(result.totalStateTax).toBeGreaterThan(0);
    expect(result.state.hasLocalTax).toBe(true); // NYC indicator

    // FICA on $300K wages
    // SS: min($300K, $176,100) * 0.062 = $10,918.20
    // Medicare: $300K * 0.0145 = $4,350
    // Additional Medicare: ($300K - $250K MFJ) * 0.009 = $450
    expect(result.fica.socialSecurityTax).toBe(10_918.20);
    expect(result.fica.additionalMedicareTax).toBe(450);

    // After-tax
    expect(result.afterTaxIncome).toBeGreaterThan(0);
    expect(result.afterTaxIncome).toBeLessThan(result.grossIncome);
  });

  it('Scenario 3: High earner $600K single, hitting NIIT + SALT cap phaseout', () => {
    const inputs = buildInputs(
      { wages: 400_000, longTermCapitalGains: 150_000, qualifiedDividends: 50_000 },
      {
        useItemized: true,
        stateLocalTaxesPaid: 40_000,
        mortgageInterest: 20_000,
      },
      { state: 'CA', filingStatus: 'single' },
    );

    const result = computeFullTaxProjection(inputs);

    // Gross = $400K + $150K + $50K = $600K
    expect(result.grossIncome).toBe(600_000);
    expect(result.federal.agi).toBe(600_000);

    // Preferential = $150K LTCG + $50K QD = $200K
    // Ordinary = $600K - $200K = $400K

    // SALT cap phaseout: AGI $600K, single phaseout start $500K
    // Over threshold: $100K
    // Reduction: $100K * 0.01 = $1,000
    // Effective SALT cap: $40K - $1K = $39K
    // Total SALT paid: $40K, capped at $39K
    // Itemized: $39K SALT + $20K mortgage = $59K > $16,100 standard
    expect(result.federal.usedItemized).toBe(true);
    expect(result.federal.itemizedDeduction).toBe(59_000);
    expect(result.federal.totalDeductions).toBe(59_000);

    // Taxable ordinary = $400K - $59K = $341K
    expect(result.federal.taxableOrdinaryIncome).toBe(341_000);

    // NIIT: AGI $600K > $200K threshold
    // Excess: $400K
    // Investment income (preferential): $200K
    // NIIT = min($200K, $400K) * 0.038 = $7,600
    expect(result.federal.niitTax).toBe(7_600);

    // Capital gains tax should be positive (all at 15% since taxable ordinary is $341K)
    expect(result.federal.longTermCapitalGainsTax).toBeGreaterThan(0);

    // FICA: SS capped, additional Medicare kicks in
    expect(result.fica.socialSecurityTax).toBeGreaterThan(0);
    expect(result.fica.additionalMedicareTax).toBeGreaterThan(0);

    // Total burden should be substantial
    expect(result.totalTaxBurden).toBeGreaterThan(150_000);
    expect(result.totalTaxBurden).toBeLessThan(250_000);
  });

  it('Scenario 4: TX resident (no state tax)', () => {
    const inputs = buildInputs(
      { wages: 100_000 },
      {},
      { state: 'TX', filingStatus: 'single' },
    );

    const result = computeFullTaxProjection(inputs);

    // State tax should be $0
    expect(result.totalStateTax).toBe(0);
    expect(result.state.stateCode).toBe('TX');
    expect(result.state.stateName).toBe('Texas');
    expect(result.state.stateTax).toBe(0);
    expect(result.state.taxableIncome).toBe(0);

    // Federal + FICA should still apply
    expect(result.totalFederalIncomeTax).toBeGreaterThan(0);
    expect(result.totalFICA).toBeGreaterThan(0);

    // Total = federal + FICA only (no state)
    expect(result.totalTaxBurden).toBe(
      result.totalFederalIncomeTax + result.totalFICA,
    );
  });

  it('Scenario 5: Zero income produces zero tax', () => {
    const inputs = buildInputs({}, {}, { state: 'CA' });

    const result = computeFullTaxProjection(inputs);

    expect(result.grossIncome).toBe(0);
    expect(result.federal.agi).toBe(0);
    expect(result.totalFederalIncomeTax).toBe(0);
    expect(result.totalFICA).toBe(0);
    expect(result.totalStateTax).toBe(0);
    expect(result.totalTaxBurden).toBe(0);
    expect(result.afterTaxIncome).toBe(0);
  });

  it('Scenario 6: Self-employed with 401k and HSA deductions', () => {
    const inputs = buildInputs(
      { selfEmploymentIncome: 150_000 },
      { retirement401k: 24_500, hsaContribution: 4_300 },
      { state: 'TX', filingStatus: 'single' },
    );

    const result = computeFullTaxProjection(inputs);

    // Gross = $150K
    expect(result.grossIncome).toBe(150_000);

    // Above-the-line: 401k ($24,500) + HSA ($4,300) + SE deduction
    // SE tax = $150K * 0.9235 * 0.153 = $21,194.33
    // SE deduction = $21,194.33 / 2 = $10,597.16
    // Total above = $24,500 + $4,300 + ~$10,597 = ~$39,397
    const expectedSEDeduction = (150_000 * 0.9235 * 0.153) / 2;
    const expectedAbove = 24_500 + 4_300 + expectedSEDeduction;
    const expectedAGI = 150_000 - expectedAbove;
    expect(result.federal.agi).toBeCloseTo(expectedAGI, 0);

    // FICA includes self-employment tax
    expect(result.totalFICA).toBeGreaterThan(0);
    // SE SS = $150K * 0.9235 = $138,525 (under $176,100 cap) * 0.124
    // SE Medicare = $138,525 * 0.029
    expect(result.fica.socialSecurityTax).toBeGreaterThan(10_000);

    // No state tax (TX)
    expect(result.totalStateTax).toBe(0);
  });

  // ── 2025 tax year scenarios ─────────────────────────────────────────────

  it('Scenario 7: 2025 single $100K — uses pre-OBBBA standard deduction', () => {
    const inputs = buildInputs(
      { wages: 100_000 },
      {},
      { state: 'TX', filingStatus: 'single', taxYear: 2025 as SupportedTaxYear },
    );

    const result = computeFullTaxProjection(inputs);

    // 2025 standard deduction for single = $15,000
    expect(result.federal.totalDeductions).toBe(15_000);
    expect(result.federal.usedItemized).toBe(false);

    // Taxable = $100K - $15K = $85K
    expect(result.federal.taxableOrdinaryIncome).toBe(85_000);
    expect(result.grossIncome).toBe(100_000);
  });

  it('Scenario 8: 2025 has no OBBBA tips/auto deductions even when claimed', () => {
    const inputs = buildInputs(
      { wages: 50_000, tipsIncome: 20_000 },
      { claimTipsDeduction: true, autoLoanInterestUSMade: 5_000 },
      { state: 'TX', filingStatus: 'single', taxYear: 2025 as SupportedTaxYear },
    );

    const result = computeFullTaxProjection(inputs);

    // 2025: tipsDeductionMax = 0, autoLoanInterestMax = 0
    // So tips and auto deductions are zeroed out by clamp
    // AGI = gross ($70K) - 0 = $70K
    expect(result.grossIncome).toBe(70_000);
    expect(result.federal.agi).toBe(70_000);
  });

  it('Scenario 9: 2025 child tax credit is $2,000 (not $2,500)', () => {
    const inputs = buildInputs(
      { wages: 100_000 },
      {},
      {
        state: 'TX',
        filingStatus: 'single',
        numberOfChildren: 2,
        taxYear: 2025 as SupportedTaxYear,
      },
    );

    const result = computeFullTaxProjection(inputs);

    // 2025: $2,000 per child
    expect(result.federal.childTaxCredit).toBe(4_000);
  });

  // ── MFJ with separate spouse data scenarios ─────────────────────────────

  it('Scenario 10: MFJ with separate spouse income combines totals', () => {
    const inputs = buildInputs(
      { wages: 100_000 },
      {},
      {
        filingStatus: 'marriedFilingJointly',
        state: 'TX',
        spouseAge: 30,
      },
      {
        spouseIncome: { ...defaultIncome, wages: 80_000 },
      },
    );

    const result = computeFullTaxProjection(inputs);

    // Combined gross = $100K + $80K = $180K
    expect(result.grossIncome).toBe(180_000);
    expect(result.federal.agi).toBe(180_000);
  });

  it('Scenario 11: MFJ spouse deductions summed and capped at 2x per-person limits', () => {
    const inputs = buildInputs(
      { wages: 200_000 },
      { retirement401k: 24_500, hsaContribution: 4_300 },
      {
        filingStatus: 'marriedFilingJointly',
        state: 'TX',
        spouseAge: 30,
      },
      {
        spouseIncome: { ...defaultIncome, wages: 150_000 },
        spouseDeductions: {
          retirement401k: 24_500,
          hsaContribution: 4_300,
          iraContribution: 0,
          studentLoanInterest: 0,
        },
      },
    );

    const result = computeFullTaxProjection(inputs);

    // Combined gross = $200K + $150K = $350K
    expect(result.grossIncome).toBe(350_000);

    // Combined above-the-line: 401k($49K) + HSA($8,600) = $57,600
    // Both within 2x limits, so all deducted
    const expectedAGI = 350_000 - (24_500 * 2 + 4_300 * 2);
    expect(result.federal.agi).toBe(expectedAGI);
  });

  // ── Credits integration scenarios ────────────────────────────────────

  it('Scenario 12: EIC + AOC + dependent care reduces total burden', () => {
    const inputs = buildInputs(
      { wages: 40_000 },
      {},
      { state: 'TX', filingStatus: 'single', numberOfChildren: 1 },
      {
        credits: {
          earnedIncomeCredit: 3_500,
          aocCredit: 2_500,
          dependentCareCredit: 1_200,
        },
      },
    );

    const result = computeFullTaxProjection(inputs);

    // Gross = $40K, AGI = $40K (no deductions)
    expect(result.grossIncome).toBe(40_000);

    // CTC: 1 child * $2,500 = $2,500
    expect(result.federal.childTaxCredit).toBe(2_500);

    // Pre-credit tax = ordinary tax (at $40K - $16,100 std ded = $23,900 taxable)
    // 10%: $12,400 * 0.10 = $1,240
    // 12%: $11,500 * 0.12 = $1,380
    // Total ordinary = $2,620
    expect(result.federal.ordinaryTax).toBe(2_620);

    // Nonrefundable raw: CTC $2,500 + dep care $1,200 + AOC 60% $1,500 = $5,200
    // Capped at preCreditTax $2,620
    expect(result.federal.totalNonrefundableCredits).toBe(2_620);

    // Federal income tax = $2,620 - $2,620 = $0
    expect(result.federal.federalIncomeTax).toBe(0);
    expect(result.totalFederalIncomeTax).toBe(0);

    // Refundable: EIC $3,500 + AOC 40% $1,000 = $4,500
    expect(result.federal.totalRefundableCredits).toBe(4_500);
    expect(result.refundableCredits).toBe(4_500);

    // Total burden = federal $0 + FICA + state $0 - refundable $4,500
    // FICA = $40K * 0.062 + $40K * 0.0145 = $2,480 + $580 = $3,060
    expect(result.totalFICA).toBe(3_060);
    expect(result.totalTaxBurden).toBe(3_060 - 4_500); // -$1,440

    // After-tax income exceeds gross due to refundable credits
    expect(result.afterTaxIncome).toBeGreaterThan(result.grossIncome);
  });
});
