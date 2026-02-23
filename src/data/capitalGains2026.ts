// Capital gains data is embedded in federal2026.ts under capitalGains key.
// This file re-exports for convenience and documents the bracket stacking approach.

export { FEDERAL_2026 } from './federal2026';

/**
 * Capital gains bracket stacking:
 * Long-term capital gains and qualified dividends are taxed at preferential rates,
 * but they "stack" on top of ordinary taxable income to determine which bracket applies.
 *
 * Example (Single filer):
 * - Ordinary taxable income: $40,000
 * - LTCG: $20,000
 * - The 0% bracket goes up to $48,350
 * - First $8,350 of LTCG at 0% (fills gap: $48,350 - $40,000)
 * - Remaining $11,650 of LTCG at 15%
 */
