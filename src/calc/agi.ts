import type { TaxInputs, FederalTaxParams, FilingStatus } from '../types';
import { clamp } from './utils';

export interface AGIResult {
  grossIncome: number;
  totalAboveTheLine: number;
  agi: number;
  ordinaryIncome: number; // AGI minus preferential income (LTCG, qualified dividends)
  preferentialIncome: number; // LTCG + qualified dividends
}

/** Compute gross income from all sources. */
function computeGrossIncome(inputs: TaxInputs): number {
  const i = inputs.income;
  return (
    i.wages +
    i.selfEmploymentIncome +
    i.tipsIncome +
    i.overtimeIncome +
    i.bonusIncome +
    i.rsuIncome +
    i.interestIncome +
    i.qualifiedDividends +
    i.ordinaryDividends +
    i.shortTermCapitalGains +
    i.longTermCapitalGains +
    i.rentalIncome +
    i.otherIncome
  );
}

/** Compute above-the-line deductions that reduce gross income to AGI. */
function computeAboveTheLine(
  inputs: TaxInputs,
  params: FederalTaxParams,
  _filingStatus: FilingStatus,
): number {
  const d = inputs.deductions;
  const limits = params.aboveTheLineLimits;
  const hsaLimit =
    inputs.personal.hsaType === 'family' ? limits.hsaFamily : limits.hsaIndividual;

  // For MFJ with merged spouse data, per-person limits need to accommodate
  // two people's worth of contributions (the merge sums both spouses).
  // MFS files individually, so per-person = 1.
  const perPerson =
    inputs.personal.filingStatus === 'marriedFilingJointly' ? 2 : 1;

  let total = 0;

  // 401(k) contribution
  total += clamp(d.retirement401k, 0, limits.retirement401k * perPerson);

  // HSA contribution
  total += clamp(d.hsaContribution, 0, hsaLimit * perPerson);

  // IRA contribution
  total += clamp(d.iraContribution, 0, limits.iraMax * perPerson);

  // Student loan interest
  total += clamp(d.studentLoanInterest, 0, limits.studentLoanInterestMax * perPerson);

  // OBBBA: Tips deduction (above-the-line, up to $25K)
  if (d.claimTipsDeduction) {
    total += clamp(inputs.income.tipsIncome, 0, limits.tipsDeductionMax);
  }

  // OBBBA: Overtime deduction (above-the-line)
  if (d.claimOvertimeDeduction) {
    total += inputs.income.overtimeIncome;
  }

  // OBBBA: Auto loan interest for US-made cars
  total += clamp(d.autoLoanInterestUSMade, 0, limits.autoLoanInterestMax);

  // Self-employment tax deduction (half of SE tax)
  if (inputs.income.selfEmploymentIncome > 0) {
    const seTax = inputs.income.selfEmploymentIncome * 0.9235 * 0.153;
    total += seTax / 2;
  }

  return total;
}

export function computeAGI(
  inputs: TaxInputs,
  params: FederalTaxParams,
): AGIResult {
  const filingStatus = inputs.personal.filingStatus;
  const grossIncome = computeGrossIncome(inputs);
  const totalAboveTheLine = computeAboveTheLine(inputs, params, filingStatus);
  const agi = Math.max(0, grossIncome - totalAboveTheLine);

  // Preferential income: LTCG + qualified dividends (taxed at lower rates)
  const preferentialIncome =
    inputs.income.longTermCapitalGains + inputs.income.qualifiedDividends;

  // Ordinary income = AGI minus preferential income
  const ordinaryIncome = Math.max(0, agi - preferentialIncome);

  return {
    grossIncome,
    totalAboveTheLine,
    agi,
    ordinaryIncome,
    preferentialIncome,
  };
}
