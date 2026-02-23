import { describe, it, expect } from 'vitest';
import { computeCredits } from '../../src/calc/credits';
import { FEDERAL_2026 } from '../../src/data/federal2026';
import type { CreditInputs } from '../../src/types/credits';

const zeroCreditInputs: CreditInputs = {
  earnedIncomeCredit: 0,
  aocCredit: 0,
  energyVehicleCredit: 0,
  lifetimeLearningCredit: 0,
  saversCredit: 0,
  dependentCareCredit: 0,
  foreignTaxCredit: 0,
  adoptionCredit: 0,
};

describe('computeCredits', () => {
  const singleParams = FEDERAL_2026.single;
  const mfjParams = FEDERAL_2026.marriedFilingJointly;

  it('computes $5,000 credit for 2 children at low income', () => {
    const result = computeCredits(2, 80_000, singleParams, 13_000);

    expect(result.childTaxCredit).toBe(5_000);
    expect(result.totalNonrefundableCredits).toBe(5_000);
  });

  it('phases out credit at high income (single)', () => {
    const result = computeCredits(2, 250_000, singleParams, 50_000);

    expect(result.childTaxCredit).toBe(2_500);
    expect(result.totalNonrefundableCredits).toBe(2_500);
  });

  it('credit fully phased out at very high income', () => {
    const result = computeCredits(1, 300_000, singleParams, 50_000);

    expect(result.childTaxCredit).toBe(0);
    expect(result.totalNonrefundableCredits).toBe(0);
  });

  it('returns $0 for 0 children', () => {
    const result = computeCredits(0, 80_000, singleParams, 10_000);

    expect(result.childTaxCredit).toBe(0);
    expect(result.totalNonrefundableCredits).toBe(0);
  });

  it('computes MFJ credit with higher phaseout threshold', () => {
    const result = computeCredits(3, 450_000, mfjParams, 80_000);

    expect(result.childTaxCredit).toBe(5_000);
    expect(result.totalNonrefundableCredits).toBe(5_000);
  });

  it('handles AGI exactly at phaseout threshold', () => {
    const result = computeCredits(2, 200_000, singleParams, 30_000);

    expect(result.childTaxCredit).toBe(5_000);
    expect(result.totalNonrefundableCredits).toBe(5_000);
  });

  it('handles partial $1K increment for phaseout', () => {
    const result = computeCredits(2, 201_500, singleParams, 30_000);

    expect(result.childTaxCredit).toBe(4_900);
    expect(result.totalNonrefundableCredits).toBe(4_900);
  });

  // ── Nonrefundable credits capped at pre-credit tax ──────────────────

  it('caps nonrefundable credits at preCreditTax', () => {
    // CTC of $5,000 but only $3,000 of pre-credit tax
    const result = computeCredits(2, 80_000, singleParams, 3_000);

    expect(result.childTaxCredit).toBe(5_000);
    expect(result.totalNonrefundableCredits).toBe(3_000); // capped
    expect(result.totalRefundableCredits).toBe(0);
    expect(result.totalCredits).toBe(3_000);
  });

  it('caps combined nonrefundable credits (CTC + LLC + others) at preCreditTax', () => {
    const credits: CreditInputs = {
      ...zeroCreditInputs,
      lifetimeLearningCredit: 2_000,
      saversCredit: 1_000,
      dependentCareCredit: 1_200,
    };
    // 2 children = $5,000 CTC, total nonrefundable raw = 5000 + 2000 + 1000 + 1200 = 9200
    // preCreditTax = 6000, so capped at 6000
    const result = computeCredits(2, 80_000, singleParams, 6_000, credits);

    expect(result.totalNonrefundableCredits).toBe(6_000);
    expect(result.totalRefundableCredits).toBe(0);
    expect(result.totalCredits).toBe(6_000);
  });

  // ── Refundable credits below zero ────────────────────────────────────

  it('refundable credits can exceed preCreditTax', () => {
    const credits: CreditInputs = {
      ...zeroCreditInputs,
      earnedIncomeCredit: 5_000,
    };
    // preCreditTax = 2000, no children
    const result = computeCredits(0, 25_000, singleParams, 2_000, credits);

    expect(result.totalNonrefundableCredits).toBe(0);
    expect(result.totalRefundableCredits).toBe(5_000);
    expect(result.totalCredits).toBe(5_000);
    expect(result.earnedIncomeCredit).toBe(5_000);
  });

  // ── AOC 40/60 split ─────────────────────────────────────────────────

  it('splits AOC $2,500 into $1,500 nonrefundable and $1,000 refundable', () => {
    const credits: CreditInputs = {
      ...zeroCreditInputs,
      aocCredit: 2_500,
    };
    // preCreditTax = 10,000 (plenty of room for nonrefundable)
    const result = computeCredits(0, 50_000, singleParams, 10_000, credits);

    // 60% of $2,500 = $1,500 nonrefundable
    expect(result.totalNonrefundableCredits).toBe(1_500);
    // 40% of $2,500 = $1,000, capped at $1,000 = $1,000 refundable
    expect(result.totalRefundableCredits).toBe(1_000);
    expect(result.totalCredits).toBe(2_500);
    expect(result.aocCredit).toBe(2_500);
  });

  it('AOC refundable portion capped at $1,000 even for smaller amounts', () => {
    const credits: CreditInputs = {
      ...zeroCreditInputs,
      aocCredit: 1_000,
    };
    const result = computeCredits(0, 50_000, singleParams, 10_000, credits);

    // 60% of $1,000 = $600 nonrefundable
    expect(result.totalNonrefundableCredits).toBe(600);
    // 40% of $1,000 = $400 refundable (under $1,000 cap)
    expect(result.totalRefundableCredits).toBe(400);
    expect(result.totalCredits).toBe(1_000);
  });

  // ── Multiple credits combined ─────────────────────────────────────────

  it('combines EIC + AOC + dependent care correctly', () => {
    const credits: CreditInputs = {
      ...zeroCreditInputs,
      earnedIncomeCredit: 3_000,
      aocCredit: 2_500,
      dependentCareCredit: 1_200,
    };
    // preCreditTax = 5,000, 1 child = $2,500 CTC
    const result = computeCredits(1, 80_000, singleParams, 5_000, credits);

    // Nonrefundable raw: CTC $2,500 + dependent care $1,200 + AOC 60% $1,500 = $5,200
    // Capped at preCreditTax $5,000
    expect(result.totalNonrefundableCredits).toBe(5_000);

    // Refundable: EIC $3,000 + AOC 40% $1,000 = $4,000
    expect(result.totalRefundableCredits).toBe(4_000);

    expect(result.totalCredits).toBe(9_000);
  });

  it('handles all credit types at once', () => {
    const credits: CreditInputs = {
      earnedIncomeCredit: 2_000,
      aocCredit: 2_500,
      energyVehicleCredit: 7_500,
      lifetimeLearningCredit: 2_000,
      saversCredit: 1_000,
      dependentCareCredit: 1_200,
      foreignTaxCredit: 500,
      adoptionCredit: 5_000,
    };
    // 2 children = $5,000 CTC, preCreditTax = 20,000
    const result = computeCredits(2, 80_000, singleParams, 20_000, credits);

    // Nonrefundable raw: CTC $5,000 + LLC $2,000 + saver $1,000
    //   + dep care $1,200 + foreign $500 + adoption $5,000 + AOC 60% $1,500 = $16,200
    // preCreditTax = $20,000, so not capped
    expect(result.totalNonrefundableCredits).toBe(16_200);

    // Refundable: EIC $2,000 + energy $7,500 + AOC 40% $1,000 = $10,500
    expect(result.totalRefundableCredits).toBe(10_500);

    expect(result.totalCredits).toBe(26_700);
  });

  it('education credits field sums LLC + AOC nonrefundable', () => {
    const credits: CreditInputs = {
      ...zeroCreditInputs,
      aocCredit: 2_500,
      lifetimeLearningCredit: 2_000,
    };
    const result = computeCredits(0, 50_000, singleParams, 10_000, credits);

    // educationCredits = LLC $2,000 + AOC nonrefundable $1,500 = $3,500
    expect(result.educationCredits).toBe(3_500);
  });

  it('without creditInputs returns CTC only (backwards compat)', () => {
    const result = computeCredits(2, 80_000, singleParams, 13_000);

    expect(result.childTaxCredit).toBe(5_000);
    expect(result.totalNonrefundableCredits).toBe(5_000);
    expect(result.totalRefundableCredits).toBe(0);
    expect(result.earnedIncomeCredit).toBe(0);
    expect(result.totalCredits).toBe(5_000);
  });
});
