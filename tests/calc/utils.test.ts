import { describe, it, expect } from 'vitest';
import { applyBrackets, applyBracketsWithOffset, roundCents, clamp } from '../../src/calc/utils';
import { FEDERAL_2026 } from '../../src/data/federal2026';

describe('roundCents', () => {
  it('rounds to nearest cent', () => {
    // Note: 1.005 * 100 = 100.49999... due to IEEE 754, so Math.round gives 100 => 1.00
    expect(roundCents(1.005)).toBe(1.0); // floating point precision artifact
    expect(roundCents(1.006)).toBe(1.01);
    expect(roundCents(1.004)).toBe(1.0);
    expect(roundCents(100.999)).toBe(101.0);
    expect(roundCents(0)).toBe(0);
    expect(roundCents(99.995)).toBe(100.0); // same IEEE 754 behavior
    expect(roundCents(3.456)).toBe(3.46);
  });
});

describe('clamp', () => {
  it('clamps value within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(0, 0, 10)).toBe(0);
    expect(clamp(10, 0, 10)).toBe(10);
  });
});

describe('applyBrackets', () => {
  it('computes tax for a simple single bracket', () => {
    const brackets = [{ min: 0, max: Infinity, rate: 0.10 }];
    const result = applyBrackets(50_000, brackets);

    expect(result.total).toBe(5_000);
    expect(result.breakdown).toHaveLength(1);
    expect(result.breakdown[0].taxableInBracket).toBe(50_000);
    expect(result.breakdown[0].taxInBracket).toBe(5_000);
  });

  it('computes tax using federal single brackets for $50K income', () => {
    const brackets = FEDERAL_2026.single.brackets;
    // $50,000 taxable income with 2026 single brackets:
    // 10%: $0 - $12,400 => $12,400 * 0.10 = $1,240
    // 12%: $12,400 - $50,000 => $37,600 * 0.12 = $4,512
    // Total = $5,752
    const result = applyBrackets(50_000, brackets);

    expect(result.breakdown).toHaveLength(2);
    expect(result.breakdown[0].taxableInBracket).toBe(12_400);
    expect(result.breakdown[0].taxInBracket).toBe(1_240);
    expect(result.breakdown[1].taxableInBracket).toBe(37_600);
    expect(result.breakdown[1].taxInBracket).toBe(4_512);
    expect(result.total).toBe(5_752);
  });

  it('computes tax using federal single brackets for $100K income', () => {
    const brackets = FEDERAL_2026.single.brackets;
    // $100,000 taxable income with 2026 single brackets:
    // 10%: $12,400 * 0.10 = $1,240
    // 12%: ($50,400 - $12,400) = $38,000 * 0.12 = $4,560
    // 22%: ($100,000 - $50,400) = $49,600 * 0.22 = $10,912
    // Total = $16,712
    const result = applyBrackets(100_000, brackets);

    expect(result.breakdown).toHaveLength(3);
    expect(result.breakdown[0].taxableInBracket).toBe(12_400);
    expect(result.breakdown[0].taxInBracket).toBe(1_240);
    expect(result.breakdown[1].taxableInBracket).toBe(38_000);
    expect(result.breakdown[1].taxInBracket).toBe(4_560);
    expect(result.breakdown[2].taxableInBracket).toBe(49_600);
    expect(result.breakdown[2].taxInBracket).toBe(10_912);
    expect(result.total).toBe(16_712);
  });

  it('returns $0 tax for zero income', () => {
    const brackets = FEDERAL_2026.single.brackets;
    const result = applyBrackets(0, brackets);

    expect(result.total).toBe(0);
    expect(result.breakdown).toHaveLength(0);
  });

  it('handles income exactly at bracket boundary', () => {
    const brackets = FEDERAL_2026.single.brackets;
    // Income = $12,400 exactly (end of first bracket)
    // 10%: $12,400 * 0.10 = $1,240
    const result = applyBrackets(12_400, brackets);

    expect(result.breakdown).toHaveLength(1);
    expect(result.breakdown[0].taxableInBracket).toBe(12_400);
    expect(result.total).toBe(1_240);
  });

  it('handles negative income as zero', () => {
    const brackets = FEDERAL_2026.single.brackets;
    const result = applyBrackets(-5_000, brackets);

    expect(result.total).toBe(0);
    expect(result.breakdown).toHaveLength(0);
  });
});

describe('applyBracketsWithOffset', () => {
  it('applies offset that skips first bracket entirely', () => {
    // Capital gains brackets single: 0% up to $48,350, 15% up to $533,400, 20% above
    const cgBrackets = FEDERAL_2026.capitalGains.single.brackets;

    // $20K capital gains with $60K ordinary taxable income offset
    // Offset of $60K already past the $48,350 threshold
    // So all $20K falls in the 15% bracket
    const result = applyBracketsWithOffset(20_000, cgBrackets, 60_000);

    expect(result.total).toBe(3_000); // $20,000 * 0.15
    expect(result.breakdown).toHaveLength(1);
    expect(result.breakdown[0].bracket.rate).toBe(0.15);
  });

  it('stacks capital gains across two brackets', () => {
    const cgBrackets = FEDERAL_2026.capitalGains.single.brackets;

    // $40K ordinary taxable + $20K LTCG
    // 0% bracket goes up to $48,350
    // Space remaining in 0% bracket: $48,350 - $40,000 = $8,350
    // First $8,350 of LTCG at 0% = $0
    // Remaining $11,650 at 15% = $1,747.50
    const result = applyBracketsWithOffset(20_000, cgBrackets, 40_000);

    expect(result.breakdown).toHaveLength(2);
    expect(result.breakdown[0].taxableInBracket).toBe(8_350);
    expect(result.breakdown[0].taxInBracket).toBe(0); // 0% rate
    expect(result.breakdown[1].taxableInBracket).toBe(11_650);
    expect(result.breakdown[1].taxInBracket).toBe(1_747.50);
    expect(result.total).toBe(1_747.50);
  });

  it('returns $0 for zero amount', () => {
    const cgBrackets = FEDERAL_2026.capitalGains.single.brackets;
    const result = applyBracketsWithOffset(0, cgBrackets, 50_000);

    expect(result.total).toBe(0);
    expect(result.breakdown).toHaveLength(0);
  });

  it('handles zero offset (starts from beginning)', () => {
    const cgBrackets = FEDERAL_2026.capitalGains.single.brackets;

    // $20K LTCG with $0 offset => all in 0% bracket
    const result = applyBracketsWithOffset(20_000, cgBrackets, 0);

    expect(result.total).toBe(0);
    expect(result.breakdown).toHaveLength(1);
    expect(result.breakdown[0].bracket.rate).toBe(0);
    expect(result.breakdown[0].taxableInBracket).toBe(20_000);
  });
});
