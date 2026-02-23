import type { TaxBracket, BracketResult } from '../types';

/**
 * Apply progressive tax brackets to a given amount of taxable income.
 * Returns both per-bracket breakdown and total tax.
 */
export function applyBrackets(
  taxableIncome: number,
  brackets: TaxBracket[],
): { breakdown: BracketResult[]; total: number } {
  let remaining = Math.max(0, taxableIncome);
  let total = 0;
  const breakdown: BracketResult[] = [];

  for (const bracket of brackets) {
    if (remaining <= 0) break;

    const bracketWidth = bracket.max === Infinity ? remaining : bracket.max - bracket.min;
    const taxableInBracket = Math.min(remaining, bracketWidth);
    const taxInBracket = roundCents(taxableInBracket * bracket.rate);

    breakdown.push({ bracket, taxableInBracket, taxInBracket });
    total += taxInBracket;
    remaining -= taxableInBracket;
  }

  return { breakdown, total: roundCents(total) };
}

/**
 * Apply progressive brackets starting from an offset (for capital gains stacking).
 * The offset represents ordinary income already "filling" the lower brackets.
 */
export function applyBracketsWithOffset(
  amount: number,
  brackets: TaxBracket[],
  offset: number,
): { breakdown: BracketResult[]; total: number } {
  let remaining = Math.max(0, amount);
  let total = 0;
  const breakdown: BracketResult[] = [];
  let position = offset;

  for (const bracket of brackets) {
    if (remaining <= 0) break;
    if (position >= bracket.max) continue;

    const startInBracket = Math.max(position, bracket.min);
    const spaceInBracket = bracket.max === Infinity ? remaining : bracket.max - startInBracket;
    const taxableInBracket = Math.min(remaining, spaceInBracket);

    if (taxableInBracket <= 0) continue;

    const taxInBracket = roundCents(taxableInBracket * bracket.rate);
    breakdown.push({ bracket, taxableInBracket, taxInBracket });
    total += taxInBracket;
    remaining -= taxableInBracket;
    position = startInBracket + taxableInBracket;
  }

  return { breakdown, total: roundCents(total) };
}

/** Round to nearest cent. */
export function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Clamp a value between min and max. */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
