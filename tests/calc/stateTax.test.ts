import { describe, it, expect } from 'vitest';
import { computeStateTax } from '../../src/calc/stateTax';

describe('computeStateTax', () => {
  describe('Texas (no state tax)', () => {
    it('returns $0 for any income', () => {
      const result = computeStateTax('TX', 200_000, 50_000, 'single');

      expect(result.stateTax).toBe(0);
      expect(result.taxableIncome).toBe(0);
      expect(result.effectiveRate).toBe(0);
      expect(result.stateCode).toBe('TX');
      expect(result.stateName).toBe('Texas');
    });
  });

  describe('California (progressive)', () => {
    it('computes progressive tax for $100K AGI single', () => {
      // CA standard deduction for single: $5,540
      // Taxable = $100K - $5,540 = $94,460
      // Brackets:
      //   1%: $11,209 * 0.01 = $112.09
      //   2%: ($26,583 - $11,209) = $15,374 * 0.02 = $307.48
      //   4%: ($41,957 - $26,583) = $15,374 * 0.04 = $614.96
      //   6%: ($58,198 - $41,957) = $16,241 * 0.06 = $974.46
      //   8%: ($73,571 - $58,198) = $15,373 * 0.08 = $1,229.84
      //   9.3%: ($94,460 - $73,571) = $20,889 * 0.093 = $1,942.68 (rounded)
      // Total ~ $5,181.51
      const result = computeStateTax('CA', 100_000, 0, 'single');

      expect(result.stateCode).toBe('CA');
      expect(result.stateName).toBe('California');
      expect(result.taxableIncome).toBe(94_460);
      expect(result.stateTax).toBeGreaterThan(4_500);
      expect(result.stateTax).toBeLessThan(6_000);
      expect(result.effectiveRate).toBeGreaterThan(0);
    });

    it('uses MFJ standard deduction', () => {
      // CA MFJ standard deduction: $11,080
      // Taxable = $100K - $11,080 = $88,920
      const result = computeStateTax('CA', 100_000, 0, 'marriedFilingJointly');

      expect(result.taxableIncome).toBe(88_920);
      expect(result.stateTax).toBeGreaterThan(0);
    });
  });

  describe('Illinois (flat rate)', () => {
    it('applies flat 4.95% rate correctly', () => {
      // IL flat rate: 4.95%
      // Personal exemption for single: $2,625
      // Taxable = $100K - $2,625 = $97,375
      // Tax = $97,375 * 0.0495 = $4,820.06 (rounded)
      const result = computeStateTax('IL', 100_000, 0, 'single');

      expect(result.stateCode).toBe('IL');
      expect(result.stateName).toBe('Illinois');
      expect(result.taxableIncome).toBe(97_375);
      expect(result.stateTax).toBeCloseTo(4_820.06, 0);
      expect(result.bracketBreakdown).toHaveLength(1);
      expect(result.bracketBreakdown[0].bracket.rate).toBe(0.0495);
    });

    it('applies MFJ personal exemption', () => {
      // MFJ personal exemption: $5,250
      // Taxable = $100K - $5,250 = $94,750
      // Tax = $94,750 * 0.0495 = $4,690.13 (rounded)
      const result = computeStateTax('IL', 100_000, 0, 'marriedFilingJointly');

      expect(result.taxableIncome).toBe(94_750);
      expect(result.stateTax).toBeCloseTo(4_690.13, 0);
    });
  });

  describe('Washington (special - capital gains only)', () => {
    it('taxes only LTCG above $270K exemption', () => {
      // WA: 7% on LTCG above $270K exemption
      // $400K LTCG - $270K exemption = $130K taxable
      // Tax = $130K * 0.07 = $9,100
      const result = computeStateTax('WA', 500_000, 400_000, 'single');

      expect(result.stateCode).toBe('WA');
      expect(result.stateName).toBe('Washington');
      expect(result.taxableIncome).toBe(130_000);
      expect(result.stateTax).toBe(9_100);
    });

    it('returns $0 when LTCG below exemption', () => {
      const result = computeStateTax('WA', 300_000, 200_000, 'single');

      expect(result.stateTax).toBe(0);
      expect(result.taxableIncome).toBe(0);
    });

    it('returns $0 when no LTCG', () => {
      const result = computeStateTax('WA', 200_000, 0, 'single');

      expect(result.stateTax).toBe(0);
    });
  });

  describe('New York (progressive)', () => {
    it('computes progressive tax for $100K AGI', () => {
      // NY standard deduction for single: $8,500
      // Taxable = $100K - $8,500 = $91,500
      const result = computeStateTax('NY', 100_000, 0, 'single');

      expect(result.stateCode).toBe('NY');
      expect(result.stateName).toBe('New York');
      expect(result.taxableIncome).toBe(91_500);
      expect(result.stateTax).toBeGreaterThan(0);
      expect(result.hasLocalTax).toBe(true); // NYC indicator
    });
  });

  describe('unknown state', () => {
    it('returns empty result for unknown state code', () => {
      const result = computeStateTax('ZZ', 100_000, 0, 'single');

      expect(result.stateTax).toBe(0);
      expect(result.taxableIncome).toBe(0);
      expect(result.stateCode).toBe('ZZ');
      expect(result.stateName).toBe('Unknown State');
    });
  });
});
