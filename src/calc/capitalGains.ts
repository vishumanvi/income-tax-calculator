import type { CapitalGainsParams, BracketResult } from '../types';
import { applyBracketsWithOffset, roundCents } from './utils';

export interface CapitalGainsTaxResult {
  longTermCapitalGainsTax: number;
  capitalGainsBracketBreakdown: BracketResult[];
  niitTax: number;
}

/**
 * Compute tax on long-term capital gains and qualified dividends.
 *
 * LTCG/qualified dividends are taxed at preferential rates (0%/15%/20%)
 * but "stack" on top of ordinary taxable income to determine which bracket.
 *
 * Example: Single filer, $40K ordinary taxable + $20K LTCG
 * - 0% bracket goes up to $48,350
 * - First $8,350 of LTCG at 0% (fills gap to threshold)
 * - Remaining $11,650 at 15%
 */
export function computeCapitalGainsTax(
  preferentialIncome: number,
  taxableOrdinaryIncome: number,
  agi: number,
  cgParams: CapitalGainsParams,
): CapitalGainsTaxResult {
  if (preferentialIncome <= 0) {
    return {
      longTermCapitalGainsTax: 0,
      capitalGainsBracketBreakdown: [],
      niitTax: 0,
    };
  }

  // Stack capital gains on top of ordinary income
  const { breakdown, total } = applyBracketsWithOffset(
    preferentialIncome,
    cgParams.brackets,
    taxableOrdinaryIncome,
  );

  // Net Investment Income Tax (NIIT): 3.8% on investment income above threshold
  // Investment income includes: interest, dividends, capital gains, rental, royalties
  const niitableIncome = Math.max(0, agi - cgParams.niitThreshold);
  // NIIT applies to the lesser of: net investment income or the excess above threshold
  // For simplicity, we treat preferentialIncome as the investment income base
  const niitTax = roundCents(Math.min(preferentialIncome, niitableIncome) * cgParams.niitRate);

  return {
    longTermCapitalGainsTax: total,
    capitalGainsBracketBreakdown: breakdown,
    niitTax,
  };
}
