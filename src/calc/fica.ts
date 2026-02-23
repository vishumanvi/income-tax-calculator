import type { FICAParams, FICAResult, FilingStatus } from '../types';
import { roundCents } from './utils';

/**
 * Compute FICA taxes (Social Security + Medicare).
 * - Social Security: 6.2% on wages up to wage base ($176,100)
 * - Medicare: 1.45% on all wages
 * - Additional Medicare: 0.9% on wages above $200K (single) / $250K (MFJ)
 */
export function computeFICA(
  wageIncome: number,
  selfEmploymentIncome: number,
  filingStatus: FilingStatus,
  ficaParams: FICAParams,
): FICAResult {
  // Employee wages subject to FICA
  const ssWages = Math.min(wageIncome, ficaParams.socialSecurityWageBase);
  const socialSecurityTax = roundCents(ssWages * ficaParams.socialSecurityRate);
  const medicareTax = roundCents(wageIncome * ficaParams.medicareRate);

  // Additional Medicare tax threshold depends on filing status
  const additionalMedicareThreshold =
    filingStatus === 'marriedFilingJointly'
      ? 250_000
      : filingStatus === 'marriedFilingSeparately'
        ? 125_000
        : 200_000;
  const additionalMedicareWages = Math.max(
    0,
    wageIncome - additionalMedicareThreshold,
  );
  const additionalMedicareTax = roundCents(
    additionalMedicareWages * ficaParams.additionalMedicareRate,
  );

  // Self-employment tax (both employee + employer share)
  let seSocialSecurity = 0;
  let seMedicare = 0;
  if (selfEmploymentIncome > 0) {
    const seEarnings = selfEmploymentIncome * 0.9235; // 92.35% of SE income
    const remainingSsRoom = Math.max(
      0,
      ficaParams.socialSecurityWageBase - wageIncome,
    );
    const seSsEarnings = Math.min(seEarnings, remainingSsRoom);
    seSocialSecurity = roundCents(seSsEarnings * ficaParams.socialSecurityRate * 2); // both shares
    seMedicare = roundCents(seEarnings * ficaParams.medicareRate * 2);
  }

  const totalFICA = roundCents(
    socialSecurityTax +
      medicareTax +
      additionalMedicareTax +
      seSocialSecurity +
      seMedicare,
  );

  const totalWages = wageIncome + selfEmploymentIncome;
  const effectiveFICARate = totalWages > 0 ? totalFICA / totalWages : 0;

  return {
    socialSecurityTax: roundCents(socialSecurityTax + seSocialSecurity),
    medicareTax: roundCents(medicareTax + seMedicare),
    additionalMedicareTax,
    totalFICA,
    effectiveFICARate: roundCents(effectiveFICARate * 10000) / 10000, // 4 decimal places
  };
}
