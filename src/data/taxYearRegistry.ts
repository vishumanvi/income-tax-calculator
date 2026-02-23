import type { FederalTaxParams } from '../types/taxParams';
import { FEDERAL_2025 } from './federal2025';
import { FEDERAL_2026 } from './federal2026';

export type SupportedTaxYear = 2025 | 2026;

export const SUPPORTED_TAX_YEARS: SupportedTaxYear[] = [2025, 2026];

export const DEFAULT_TAX_YEAR: SupportedTaxYear = 2026;

export const TAX_YEAR_PARAMS: Record<SupportedTaxYear, FederalTaxParams> = {
  2025: FEDERAL_2025,
  2026: FEDERAL_2026,
};

/** Returns true if the given tax year includes OBBBA provisions (tips, overtime, auto loan deductions, raised SALT cap). */
export function yearHasOBBBA(year: SupportedTaxYear): boolean {
  return year >= 2026;
}
