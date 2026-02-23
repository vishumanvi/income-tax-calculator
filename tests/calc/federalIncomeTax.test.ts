import { describe, it, expect } from 'vitest';
import { computeFederalOrdinaryTax } from '../../src/calc/federalIncomeTax';
import { FEDERAL_2026 } from '../../src/data/federal2026';

describe('computeFederalOrdinaryTax', () => {
  const singleParams = FEDERAL_2026.single;

  it('computes tax for $50K single in the 12% bracket', () => {
    // Ordinary income $50K, standard deduction $16,100
    // Taxable = $50K - $16,100 = $33,900
    // 10%: $12,400 * 0.10 = $1,240
    // 12%: ($33,900 - $12,400) = $21,500 * 0.12 = $2,580
    // Total = $3,820
    const result = computeFederalOrdinaryTax(50_000, 16_100, singleParams);

    expect(result.taxableOrdinaryIncome).toBe(33_900);
    expect(result.ordinaryTax).toBe(3_820);
    expect(result.marginalRate).toBe(0.12);
    expect(result.bracketBreakdown).toHaveLength(2);
  });

  it('computes tax for $100K single in the 22% bracket', () => {
    // Ordinary income $100K, standard deduction $16,100
    // Taxable = $83,900
    // 10%: $12,400 * 0.10 = $1,240
    // 12%: $38,000 * 0.12 = $4,560
    // 22%: ($83,900 - $50,400) = $33,500 * 0.22 = $7,370
    // Total = $13,170
    const result = computeFederalOrdinaryTax(100_000, 16_100, singleParams);

    expect(result.taxableOrdinaryIncome).toBe(83_900);
    expect(result.ordinaryTax).toBe(13_170);
    expect(result.marginalRate).toBe(0.22);
    expect(result.bracketBreakdown).toHaveLength(3);
  });

  it('returns $0 tax for $0 income', () => {
    const result = computeFederalOrdinaryTax(0, 16_100, singleParams);

    expect(result.taxableOrdinaryIncome).toBe(0);
    expect(result.ordinaryTax).toBe(0);
    expect(result.marginalRate).toBe(0);
    expect(result.bracketBreakdown).toHaveLength(0);
  });

  it('returns $0 tax when deductions exceed income', () => {
    const result = computeFederalOrdinaryTax(10_000, 16_100, singleParams);

    expect(result.taxableOrdinaryIncome).toBe(0);
    expect(result.ordinaryTax).toBe(0);
  });

  it('computes tax for MFJ $200K', () => {
    const mfjParams = FEDERAL_2026.marriedFilingJointly;
    // Ordinary income $200K, MFJ standard deduction $32,200
    // Taxable = $167,800
    // 10%: $24,800 * 0.10 = $2,480
    // 12%: $76,000 * 0.12 = $9,120
    // 22%: ($167,800 - $100,800) = $67,000 * 0.22 = $14,740
    // Total = $26,340
    const result = computeFederalOrdinaryTax(200_000, 32_200, mfjParams);

    expect(result.taxableOrdinaryIncome).toBe(167_800);
    expect(result.ordinaryTax).toBe(26_340);
    expect(result.marginalRate).toBe(0.22);
  });

  it('handles income exactly at bracket boundary', () => {
    // Income that creates taxable income = $12,400 exactly (top of 10% bracket)
    // Ordinary income = $12,400 + $16,100 = $28,500
    const result = computeFederalOrdinaryTax(28_500, 16_100, singleParams);

    expect(result.taxableOrdinaryIncome).toBe(12_400);
    expect(result.ordinaryTax).toBe(1_240);
    expect(result.marginalRate).toBe(0.10);
    expect(result.bracketBreakdown).toHaveLength(1);
  });
});
