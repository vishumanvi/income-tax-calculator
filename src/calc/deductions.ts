import type { TaxInputs, FilingStatusParams } from '../types';
import { clamp, roundCents } from './utils';

export interface DeductionResult {
  standardDeduction: number;
  itemizedDeduction: number;
  totalDeductions: number;
  usedItemized: boolean;
  saltDeductionUsed: number;
  effectiveSaltCap: number;
}

/**
 * Compute the effective SALT cap after phaseout.
 * OBBBA raised SALT cap to $40K, but it phases out for higher incomes.
 * Cap never drops below the pre-OBBBA $10K floor.
 */
function computeEffectiveSaltCap(
  agi: number,
  params: FilingStatusParams,
): number {
  const overThreshold = Math.max(0, agi - params.saltCapPhaseoutStart);
  const reduction = roundCents(overThreshold * params.saltCapPhaseoutRate);
  return clamp(
    params.saltCapDefault - reduction,
    params.saltCapFloor,
    params.saltCapDefault,
  );
}

/**
 * Compute standard vs itemized deduction, applying SALT cap and senior add-on.
 */
export function computeDeductions(
  inputs: TaxInputs,
  agi: number,
  statusParams: FilingStatusParams,
): DeductionResult {
  const d = inputs.deductions;
  const personal = inputs.personal;

  // Standard deduction with senior add-on
  let standardDeduction = statusParams.standardDeduction;
  if (personal.age >= 65) {
    standardDeduction += statusParams.seniorAdditionalDeduction;
  }
  if (
    personal.filingStatus === 'marriedFilingJointly' &&
    personal.spouseAge >= 65
  ) {
    standardDeduction += statusParams.seniorAdditionalDeduction;
  }

  // Itemized deductions
  const effectiveSaltCap = computeEffectiveSaltCap(agi, statusParams);
  const totalSaltPaid = d.stateLocalTaxesPaid;
  const saltDeductionUsed = Math.min(totalSaltPaid, effectiveSaltCap);

  // Medical expenses: only deductible above 7.5% of AGI
  const medicalThreshold = agi * 0.075;
  const deductibleMedical = Math.max(0, d.medicalExpenses - medicalThreshold);

  const itemizedDeduction =
    saltDeductionUsed +
    d.mortgageInterest +
    d.charitableCash +
    d.charitableNonCash +
    deductibleMedical;

  // Use itemized if user prefers and itemized > standard, or if itemized > standard
  const usedItemized = d.useItemized
    ? itemizedDeduction > standardDeduction
    : false;
  const totalDeductions = usedItemized ? itemizedDeduction : standardDeduction;

  return {
    standardDeduction,
    itemizedDeduction,
    totalDeductions,
    usedItemized,
    saltDeductionUsed,
    effectiveSaltCap,
  };
}
