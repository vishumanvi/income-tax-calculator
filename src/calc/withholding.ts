import type { WithholdingInputs } from '../types/withholding';
import { PAY_FREQUENCY_MULTIPLIERS } from '../types/income';
import { roundCents } from './utils';

export interface WithholdingProjection {
  annualFederal: number;
  annualState: number;
  annualFICA: number;
  bonusWithheld: number;
  rsuWithheld: number;
  totalWithholding: number;
}

export interface RefundOrOwe {
  difference: number;
  isRefund: boolean;
}

/**
 * Annualize per-paycheck withholding and apply supplemental percentages
 * to bonus/RSU income.
 */
export function computeWithholdingProjection(
  withholding: WithholdingInputs,
  bonusIncome: number,
  rsuIncome: number,
): WithholdingProjection {
  const multiplier = PAY_FREQUENCY_MULTIPLIERS[withholding.payFrequency];

  const annualFederal = roundCents(withholding.federalPerPaycheck * multiplier);
  const annualState = roundCents(withholding.statePerPaycheck * multiplier);
  const annualFICA = roundCents(withholding.ficaPerPaycheck * multiplier);
  const bonusWithheld = roundCents(bonusIncome * withholding.bonusWithholdingPercent / 100);
  const rsuWithheld = roundCents(rsuIncome * withholding.rsuWithholdingPercent / 100);

  const totalWithholding = roundCents(
    annualFederal + annualState + annualFICA + bonusWithheld + rsuWithheld,
  );

  return {
    annualFederal,
    annualState,
    annualFICA,
    bonusWithheld,
    rsuWithheld,
    totalWithholding,
  };
}

/**
 * Sum two withholding projections (self + spouse) into a combined total.
 */
export function combineWithholdingProjections(
  a: WithholdingProjection,
  b: WithholdingProjection,
): WithholdingProjection {
  return {
    annualFederal: roundCents(a.annualFederal + b.annualFederal),
    annualState: roundCents(a.annualState + b.annualState),
    annualFICA: roundCents(a.annualFICA + b.annualFICA),
    bonusWithheld: roundCents(a.bonusWithheld + b.bonusWithheld),
    rsuWithheld: roundCents(a.rsuWithheld + b.rsuWithheld),
    totalWithholding: roundCents(a.totalWithholding + b.totalWithholding),
  };
}

/**
 * Compare total withholding against total tax burden.
 * Positive difference = refund, negative = amount owed.
 */
export function computeRefundOrOwe(
  totalWithholding: number,
  totalTaxBurden: number,
): RefundOrOwe {
  const difference = roundCents(totalWithholding - totalTaxBurden);
  return {
    difference,
    isRefund: difference >= 0,
  };
}
