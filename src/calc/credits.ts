import type { FilingStatusParams } from '../types';
import type { CreditInputs } from '../types/credits';
import { roundCents } from './utils';

export interface CreditsResult {
  childTaxCredit: number;
  earnedIncomeCredit: number;
  aocCredit: number;
  educationCredits: number;
  saversCredit: number;
  dependentCareCredit: number;
  energyVehicleCredit: number;
  foreignTaxCredit: number;
  adoptionCredit: number;
  totalNonrefundableCredits: number;
  totalRefundableCredits: number;
  totalCredits: number;
}

/**
 * Compute tax credits.
 *
 * Child Tax Credit: $2,500 per child under 17 (OBBBA increase from $2,000).
 * Phases out at $50 per $1,000 over the threshold.
 *
 * User-entered credits are applied as follows:
 * - Nonrefundable credits (CTC + LLC + saver's + dependent care + foreign +
 *   adoption + 60% of AOC) are capped at preCreditTax so federal tax >= 0.
 * - Refundable credits (EIC + energy/EV + 40% of AOC up to $1,000) reduce
 *   total burden below zero if needed.
 */
export function computeCredits(
  numberOfChildren: number,
  agi: number,
  statusParams: FilingStatusParams,
  preCreditTax: number,
  creditInputs?: CreditInputs,
): CreditsResult {
  // ── Child Tax Credit ──────────────────────────────────────────────────
  let childTaxCredit = 0;
  if (numberOfChildren > 0) {
    const baseCredit = numberOfChildren * statusParams.childTaxCreditAmount;
    const overThreshold = Math.max(0, agi - statusParams.childTaxCreditPhaseoutStart);
    const phaseoutIncrements = Math.ceil(overThreshold / 1_000);
    const phaseoutAmount = phaseoutIncrements * statusParams.childTaxCreditPhaseoutRate;
    childTaxCredit = roundCents(Math.max(0, baseCredit - phaseoutAmount));
  }

  // If no additional credit inputs, return CTC-only result (backwards compat)
  if (!creditInputs) {
    const nonrefundable = Math.min(childTaxCredit, preCreditTax);
    return {
      childTaxCredit,
      earnedIncomeCredit: 0,
      aocCredit: 0,
      educationCredits: 0,
      saversCredit: 0,
      dependentCareCredit: 0,
      energyVehicleCredit: 0,
      foreignTaxCredit: 0,
      adoptionCredit: 0,
      totalNonrefundableCredits: nonrefundable,
      totalRefundableCredits: 0,
      totalCredits: nonrefundable,
    };
  }

  // ── AOC split: 60% nonrefundable, 40% refundable (max $1,000) ────────
  const aocNonrefundable = roundCents(creditInputs.aocCredit * 0.6);
  const aocRefundable = roundCents(Math.min(creditInputs.aocCredit * 0.4, 1_000));

  // ── Education credits total (LLC + AOC nonrefundable portion) ─────────
  const educationCredits = roundCents(
    creditInputs.lifetimeLearningCredit + aocNonrefundable,
  );

  // ── Nonrefundable credits (capped at preCreditTax) ────────────────────
  const rawNonrefundable =
    childTaxCredit +
    creditInputs.lifetimeLearningCredit +
    creditInputs.saversCredit +
    creditInputs.dependentCareCredit +
    creditInputs.foreignTaxCredit +
    creditInputs.adoptionCredit +
    aocNonrefundable;

  const totalNonrefundableCredits = roundCents(
    Math.min(rawNonrefundable, preCreditTax),
  );

  // ── Refundable credits (no cap) ──────────────────────────────────────
  const totalRefundableCredits = roundCents(
    creditInputs.earnedIncomeCredit +
    creditInputs.energyVehicleCredit +
    aocRefundable,
  );

  const totalCredits = roundCents(totalNonrefundableCredits + totalRefundableCredits);

  return {
    childTaxCredit,
    earnedIncomeCredit: creditInputs.earnedIncomeCredit,
    aocCredit: creditInputs.aocCredit,
    educationCredits,
    saversCredit: creditInputs.saversCredit,
    dependentCareCredit: creditInputs.dependentCareCredit,
    energyVehicleCredit: creditInputs.energyVehicleCredit,
    foreignTaxCredit: creditInputs.foreignTaxCredit,
    adoptionCredit: creditInputs.adoptionCredit,
    totalNonrefundableCredits,
    totalRefundableCredits,
    totalCredits,
  };
}
