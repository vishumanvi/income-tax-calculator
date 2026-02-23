// FICA data is embedded in federal2026.ts under fica key.
// This file re-exports for convenience.

export { FEDERAL_2026 } from './federal2026';

/**
 * FICA 2026 Parameters:
 * - Social Security: 6.2% on wages up to $176,100
 * - Medicare: 1.45% on all wages
 * - Additional Medicare: 0.9% on wages above $200K (single) / $250K (MFJ)
 * - Self-employment: 15.3% (both employee + employer share), half deductible
 */
