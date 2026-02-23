import { describe, it, expect } from 'vitest';
import {
  computeWithholdingProjection,
  combineWithholdingProjections,
  computeRefundOrOwe,
} from '../../src/calc/withholding';
import type { WithholdingInputs } from '../../src/types/withholding';

function makeWithholding(
  overrides: Partial<WithholdingInputs> = {},
): WithholdingInputs {
  return {
    payFrequency: 'biweekly',
    federalPerPaycheck: 0,
    statePerPaycheck: 0,
    ficaPerPaycheck: 0,
    bonusWithholdingPercent: 0,
    rsuWithholdingPercent: 0,
    ...overrides,
  };
}

describe('computeWithholdingProjection', () => {
  it('annualizes biweekly withholding (26 pay periods)', () => {
    const w = makeWithholding({
      payFrequency: 'biweekly',
      federalPerPaycheck: 500,
      statePerPaycheck: 200,
      ficaPerPaycheck: 300,
    });
    const result = computeWithholdingProjection(w, 0, 0);

    expect(result.annualFederal).toBe(13_000);
    expect(result.annualState).toBe(5_200);
    expect(result.annualFICA).toBe(7_800);
    expect(result.bonusWithheld).toBe(0);
    expect(result.rsuWithheld).toBe(0);
    expect(result.totalWithholding).toBe(26_000);
  });

  it('annualizes weekly withholding (52 pay periods)', () => {
    const w = makeWithholding({
      payFrequency: 'weekly',
      federalPerPaycheck: 250,
    });
    const result = computeWithholdingProjection(w, 0, 0);

    expect(result.annualFederal).toBe(13_000);
    expect(result.totalWithholding).toBe(13_000);
  });

  it('annualizes semimonthly withholding (24 pay periods)', () => {
    const w = makeWithholding({
      payFrequency: 'semimonthly',
      federalPerPaycheck: 1_000,
    });
    const result = computeWithholdingProjection(w, 0, 0);

    expect(result.annualFederal).toBe(24_000);
    expect(result.totalWithholding).toBe(24_000);
  });

  it('annualizes monthly withholding (12 pay periods)', () => {
    const w = makeWithholding({
      payFrequency: 'monthly',
      federalPerPaycheck: 2_000,
      statePerPaycheck: 500,
    });
    const result = computeWithholdingProjection(w, 0, 0);

    expect(result.annualFederal).toBe(24_000);
    expect(result.annualState).toBe(6_000);
    expect(result.totalWithholding).toBe(30_000);
  });

  it('handles annual frequency (1 pay period)', () => {
    const w = makeWithholding({
      payFrequency: 'annual',
      federalPerPaycheck: 15_000,
    });
    const result = computeWithholdingProjection(w, 0, 0);

    expect(result.annualFederal).toBe(15_000);
    expect(result.totalWithholding).toBe(15_000);
  });

  it('computes bonus withholding from percentage', () => {
    const w = makeWithholding({
      bonusWithholdingPercent: 22,
    });
    const result = computeWithholdingProjection(w, 50_000, 0);

    expect(result.bonusWithheld).toBe(11_000);
    expect(result.totalWithholding).toBe(11_000);
  });

  it('computes RSU withholding from percentage', () => {
    const w = makeWithholding({
      rsuWithholdingPercent: 40,
    });
    const result = computeWithholdingProjection(w, 0, 100_000);

    expect(result.rsuWithheld).toBe(40_000);
    expect(result.totalWithholding).toBe(40_000);
  });

  it('combines regular + supplemental withholding', () => {
    const w = makeWithholding({
      payFrequency: 'biweekly',
      federalPerPaycheck: 500,
      statePerPaycheck: 200,
      ficaPerPaycheck: 300,
      bonusWithholdingPercent: 22,
      rsuWithholdingPercent: 37,
    });
    const result = computeWithholdingProjection(w, 50_000, 200_000);

    expect(result.annualFederal).toBe(13_000);
    expect(result.annualState).toBe(5_200);
    expect(result.annualFICA).toBe(7_800);
    expect(result.bonusWithheld).toBe(11_000);
    expect(result.rsuWithheld).toBe(74_000);
    expect(result.totalWithholding).toBe(111_000);
  });

  it('all zeros produces zero total', () => {
    const w = makeWithholding();
    const result = computeWithholdingProjection(w, 0, 0);

    expect(result.totalWithholding).toBe(0);
  });

  it('rounds to nearest cent', () => {
    const w = makeWithholding({
      payFrequency: 'biweekly',
      federalPerPaycheck: 123.456,
    });
    const result = computeWithholdingProjection(w, 0, 0);

    // 123.456 * 26 = 3209.856 → rounds to 3209.86
    expect(result.annualFederal).toBe(3_209.86);
  });

  it('rounds bonus withholding to nearest cent', () => {
    const w = makeWithholding({
      bonusWithholdingPercent: 22,
    });
    // 33,333 * 0.22 = 7333.26
    const result = computeWithholdingProjection(w, 33_333, 0);

    expect(result.bonusWithheld).toBe(7_333.26);
  });
});

describe('combineWithholdingProjections', () => {
  it('sums two projections field by field', () => {
    const self = computeWithholdingProjection(
      makeWithholding({
        payFrequency: 'biweekly',
        federalPerPaycheck: 500,
        statePerPaycheck: 200,
        ficaPerPaycheck: 300,
        bonusWithholdingPercent: 22,
      }),
      50_000,
      0,
    );
    const spouse = computeWithholdingProjection(
      makeWithholding({
        payFrequency: 'monthly',
        federalPerPaycheck: 1_000,
        statePerPaycheck: 400,
        ficaPerPaycheck: 600,
        rsuWithholdingPercent: 40,
      }),
      0,
      100_000,
    );
    const combined = combineWithholdingProjections(self, spouse);

    // Self: fed 13000, state 5200, fica 7800, bonus 11000
    // Spouse: fed 12000, state 4800, fica 7200, rsu 40000
    expect(combined.annualFederal).toBe(25_000);
    expect(combined.annualState).toBe(10_000);
    expect(combined.annualFICA).toBe(15_000);
    expect(combined.bonusWithheld).toBe(11_000);
    expect(combined.rsuWithheld).toBe(40_000);
    expect(combined.totalWithholding).toBe(101_000);
  });

  it('handles one empty projection', () => {
    const self = computeWithholdingProjection(
      makeWithholding({ federalPerPaycheck: 500 }),
      0,
      0,
    );
    const empty = computeWithholdingProjection(makeWithholding(), 0, 0);
    const combined = combineWithholdingProjections(self, empty);

    expect(combined.annualFederal).toBe(self.annualFederal);
    expect(combined.totalWithholding).toBe(self.totalWithholding);
  });
});

describe('computeRefundOrOwe', () => {
  it('returns refund when withholding exceeds tax', () => {
    const result = computeRefundOrOwe(30_000, 25_000);

    expect(result.difference).toBe(5_000);
    expect(result.isRefund).toBe(true);
  });

  it('returns owe when tax exceeds withholding', () => {
    const result = computeRefundOrOwe(20_000, 25_000);

    expect(result.difference).toBe(-5_000);
    expect(result.isRefund).toBe(false);
  });

  it('returns refund of $0 when exactly matching', () => {
    const result = computeRefundOrOwe(25_000, 25_000);

    expect(result.difference).toBe(0);
    expect(result.isRefund).toBe(true);
  });

  it('handles zero withholding with positive tax', () => {
    const result = computeRefundOrOwe(0, 15_000);

    expect(result.difference).toBe(-15_000);
    expect(result.isRefund).toBe(false);
  });

  it('handles negative tax burden (refundable credits exceed tax)', () => {
    const result = computeRefundOrOwe(10_000, -2_000);

    // withholding $10K - tax burden -$2K = $12K refund
    expect(result.difference).toBe(12_000);
    expect(result.isRefund).toBe(true);
  });

  it('rounds difference to nearest cent', () => {
    const result = computeRefundOrOwe(10_000.005, 5_000.003);

    // 10000.005 - 5000.003 = 5000.002 → rounds to 5000.00
    expect(result.difference).toBe(5_000);
    expect(result.isRefund).toBe(true);
  });
});
