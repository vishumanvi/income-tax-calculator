import { describe, it, expect } from 'vitest';
import { computeCapitalGainsTax } from '../../src/calc/capitalGains';
import { FEDERAL_2026 } from '../../src/data/federal2026';

describe('computeCapitalGainsTax', () => {
  const singleCGParams = FEDERAL_2026.capitalGains.single;

  it('computes bracket stacking: $40K ordinary + $20K LTCG single', () => {
    // Ordinary taxable = $40K (after deductions)
    // 0% CG bracket goes up to $48,350
    // Space in 0% bracket: $48,350 - $40,000 = $8,350
    // First $8,350 of LTCG at 0% = $0
    // Remaining $11,650 at 15% = $1,747.50
    // AGI = $76,100 (hypothetical, below NIIT threshold of $200K)
    const result = computeCapitalGainsTax(20_000, 40_000, 76_100, singleCGParams);

    expect(result.longTermCapitalGainsTax).toBe(1_747.50);
    expect(result.capitalGainsBracketBreakdown).toHaveLength(2);
    expect(result.capitalGainsBracketBreakdown[0].taxableInBracket).toBe(8_350);
    expect(result.capitalGainsBracketBreakdown[0].taxInBracket).toBe(0);
    expect(result.capitalGainsBracketBreakdown[1].taxableInBracket).toBe(11_650);
    expect(result.capitalGainsBracketBreakdown[1].taxInBracket).toBe(1_747.50);
    expect(result.niitTax).toBe(0); // AGI below $200K threshold
  });

  it('applies NIIT when AGI exceeds $200K for single', () => {
    // $50K LTCG, ordinary taxable $150K, AGI = $250K
    // NIIT: min($50K preferential, max($250K - $200K threshold, 0)) = min($50K, $50K) = $50K
    // NIIT = $50K * 0.038 = $1,900
    const result = computeCapitalGainsTax(50_000, 150_000, 250_000, singleCGParams);

    expect(result.niitTax).toBe(1_900);
    expect(result.longTermCapitalGainsTax).toBeGreaterThan(0);
  });

  it('NIIT is capped at preferentialIncome * rate', () => {
    // $10K LTCG, AGI $300K (over threshold by $100K)
    // NIIT: min($10K, $100K) * 0.038 = $10K * 0.038 = $380
    const result = computeCapitalGainsTax(10_000, 200_000, 300_000, singleCGParams);

    expect(result.niitTax).toBe(380);
  });

  it('returns $0 for no capital gains', () => {
    const result = computeCapitalGainsTax(0, 50_000, 50_000, singleCGParams);

    expect(result.longTermCapitalGainsTax).toBe(0);
    expect(result.capitalGainsBracketBreakdown).toHaveLength(0);
    expect(result.niitTax).toBe(0);
  });

  it('handles MFJ NIIT threshold at $250K', () => {
    const mfjCGParams = FEDERAL_2026.capitalGains.marriedFilingJointly;

    // $60K LTCG, AGI $280K, MFJ threshold $250K
    // NIIT: min($60K, $30K) * 0.038 = $30K * 0.038 = $1,140
    const result = computeCapitalGainsTax(60_000, 180_000, 280_000, mfjCGParams);

    expect(result.niitTax).toBe(1_140);
  });

  it('all LTCG at 0% when offset is below threshold', () => {
    // $30K LTCG, $10K ordinary taxable
    // 0% bracket goes to $48,350
    // All $30K fits in 0% bracket (10K + 30K = 40K < 48,350)
    const result = computeCapitalGainsTax(30_000, 10_000, 40_000, singleCGParams);

    expect(result.longTermCapitalGainsTax).toBe(0);
    expect(result.capitalGainsBracketBreakdown).toHaveLength(1);
    expect(result.capitalGainsBracketBreakdown[0].bracket.rate).toBe(0);
  });

  it('computes 20% bracket for very high capital gains', () => {
    // Offset $500K ordinary, $100K LTCG
    // All in 15% bracket ($48,350 - $533,400) at offset of $500K
    // Space remaining in 15%: $533,400 - $500,000 = $33,400
    // First $33,400 at 15% = $5,010
    // Remaining $66,600 at 20% = $13,320
    // Total = $18,330
    const result = computeCapitalGainsTax(100_000, 500_000, 700_000, singleCGParams);

    expect(result.longTermCapitalGainsTax).toBe(18_330);
    expect(result.capitalGainsBracketBreakdown).toHaveLength(2);
    expect(result.capitalGainsBracketBreakdown[0].bracket.rate).toBe(0.15);
    expect(result.capitalGainsBracketBreakdown[0].taxableInBracket).toBe(33_400);
    expect(result.capitalGainsBracketBreakdown[1].bracket.rate).toBe(0.20);
    expect(result.capitalGainsBracketBreakdown[1].taxableInBracket).toBe(66_600);
  });
});
