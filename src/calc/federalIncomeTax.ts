import type { FilingStatusParams, BracketResult } from '../types';
import { applyBrackets } from './utils';

export interface FederalOrdinaryTaxResult {
  taxableOrdinaryIncome: number;
  ordinaryTax: number;
  bracketBreakdown: BracketResult[];
  marginalRate: number;
}

/**
 * Compute federal income tax on ordinary income (wages, interest, STCG, etc.).
 * Excludes LTCG/qualified dividends which are taxed at preferential rates.
 */
export function computeFederalOrdinaryTax(
  ordinaryIncome: number,
  totalDeductions: number,
  statusParams: FilingStatusParams,
): FederalOrdinaryTaxResult {
  const taxableOrdinaryIncome = Math.max(0, ordinaryIncome - totalDeductions);
  const { breakdown, total } = applyBrackets(
    taxableOrdinaryIncome,
    statusParams.brackets,
  );

  // Marginal rate = rate of the highest bracket with income
  const marginalRate =
    breakdown.length > 0
      ? breakdown[breakdown.length - 1]!.bracket.rate
      : 0;

  return {
    taxableOrdinaryIncome,
    ordinaryTax: total,
    bracketBreakdown: breakdown,
    marginalRate,
  };
}
