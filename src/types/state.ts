import type { TaxBracket } from './taxParams';

export type StateTaxType = 'none' | 'flat' | 'progressive' | 'special';

export interface StateTaxConfig {
  code: string;
  name: string;
  type: StateTaxType;
  flatRate?: number;
  brackets?: TaxBracket[];
  standardDeduction?: { single: number; marriedFilingJointly: number; marriedFilingSeparately: number };
  personalExemption?: { single: number; marriedFilingJointly: number; marriedFilingSeparately: number };
  specialRules?: {
    capitalGainsOnlyRate?: number; // WA
    capitalGainsExemption?: number; // WA
    surtaxRate?: number; // MA
    surtaxThreshold?: number; // MA
  };
  notes?: string;
}
