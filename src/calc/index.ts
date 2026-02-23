import type { TaxInputs, FullTaxProjection } from '../types';
import { TAX_YEAR_PARAMS } from '../data/taxYearRegistry';
import { mergeSpouseInputs } from './mergeSpouse';
import { computeAGI } from './agi';
import { computeDeductions } from './deductions';
import { computeFederalOrdinaryTax } from './federalIncomeTax';
import { computeCapitalGainsTax } from './capitalGains';
import { computeCredits } from './credits';
import { computeFICA } from './fica';
import { computeStateTax } from './stateTax';
import { generateOptimizations } from './optimizer';
import { roundCents } from './utils';

/**
 * Main orchestrator: compute the full tax projection from inputs.
 *
 * Flow:
 * 0. Merge spouse income/deductions into combined totals (MFJ only)
 * 1. Compute AGI (gross - above-the-line deductions)
 * 2. Compute deductions (standard vs itemized, SALT cap)
 * 3. Split income into ordinary and preferential
 * 4. Compute federal ordinary income tax (progressive brackets)
 * 5. Compute capital gains tax (bracket stacking + NIIT)
 * 6. Compute credits (child tax credit + user-entered credits)
 * 7. Compute FICA (SS + Medicare)
 * 8. Compute state tax
 * 9. Aggregate totals
 * 10. Generate optimization suggestions
 */
export function computeFullTaxProjection(rawInputs: TaxInputs): FullTaxProjection {
  // 0. Merge spouse data so calc engine sees combined totals
  const inputs = mergeSpouseInputs(rawInputs);

  const params = TAX_YEAR_PARAMS[inputs.personal.taxYear];
  const filingStatus = inputs.personal.filingStatus;
  const statusParams = params[filingStatus];
  const cgParams = params.capitalGains[filingStatus];

  // 1. AGI
  const agiResult = computeAGI(inputs, params);

  // 2. Deductions
  const deductionResult = computeDeductions(inputs, agiResult.agi, statusParams);

  // 3. Federal ordinary income tax
  const federalOrdinary = computeFederalOrdinaryTax(
    agiResult.ordinaryIncome,
    deductionResult.totalDeductions,
    statusParams,
  );

  // 4. Capital gains tax (stacked on top of ordinary taxable income)
  const capitalGainsResult = computeCapitalGainsTax(
    agiResult.preferentialIncome,
    federalOrdinary.taxableOrdinaryIncome,
    agiResult.agi,
    cgParams,
  );

  // 5. Pre-credit tax (needed to cap nonrefundable credits)
  const preCreditTax = roundCents(
    federalOrdinary.ordinaryTax +
      capitalGainsResult.longTermCapitalGainsTax +
      capitalGainsResult.niitTax,
  );

  // 6. Credits
  const creditsResult = computeCredits(
    inputs.personal.numberOfChildren,
    agiResult.agi,
    statusParams,
    preCreditTax,
    inputs.credits,
  );

  // 7. Federal income tax = preCreditTax - nonrefundable (>= 0 by construction)
  const federalIncomeTax = roundCents(
    preCreditTax - creditsResult.totalNonrefundableCredits,
  );

  // Refundable credits are tracked separately; they reduce total burden
  const refundableCredits = creditsResult.totalRefundableCredits;

  // 8. FICA
  const totalWageIncome =
    inputs.income.wages +
    inputs.income.tipsIncome +
    inputs.income.overtimeIncome +
    inputs.income.bonusIncome +
    inputs.income.rsuIncome;

  const ficaResult = computeFICA(
    totalWageIncome,
    inputs.income.selfEmploymentIncome,
    filingStatus,
    params.fica,
  );

  // 9. State tax
  const stateResult = computeStateTax(
    inputs.personal.state,
    agiResult.agi,
    inputs.income.longTermCapitalGains,
    filingStatus,
  );

  // 10. Totals — refundable credits reduce total burden (can go negative)
  const totalTaxBurden = roundCents(
    federalIncomeTax + ficaResult.totalFICA + stateResult.stateTax - refundableCredits,
  );
  const effectiveTotalRate =
    agiResult.grossIncome > 0 ? totalTaxBurden / agiResult.grossIncome : 0;
  const afterTaxIncome = roundCents(agiResult.grossIncome - totalTaxBurden);

  // 11. Optimization suggestions
  const optimizationSuggestions = generateOptimizations(
    inputs,
    params,
    agiResult.agi,
    federalOrdinary.marginalRate,
  );

  return {
    federal: {
      agi: agiResult.agi,
      totalDeductions: deductionResult.totalDeductions,
      standardDeduction: deductionResult.standardDeduction,
      itemizedDeduction: deductionResult.itemizedDeduction,
      usedItemized: deductionResult.usedItemized,
      taxableOrdinaryIncome: federalOrdinary.taxableOrdinaryIncome,
      ordinaryTax: federalOrdinary.ordinaryTax,
      ordinaryBracketBreakdown: federalOrdinary.bracketBreakdown,
      longTermCapitalGainsTax: capitalGainsResult.longTermCapitalGainsTax,
      capitalGainsBracketBreakdown: capitalGainsResult.capitalGainsBracketBreakdown,
      niitTax: capitalGainsResult.niitTax,
      totalCredits: creditsResult.totalCredits,
      childTaxCredit: creditsResult.childTaxCredit,
      earnedIncomeCredit: creditsResult.earnedIncomeCredit,
      aocCredit: creditsResult.aocCredit,
      lifetimeLearningCredit: inputs.credits?.lifetimeLearningCredit ?? 0,
      educationCredits: creditsResult.educationCredits,
      saversCredit: creditsResult.saversCredit,
      dependentCareCredit: creditsResult.dependentCareCredit,
      energyVehicleCredit: creditsResult.energyVehicleCredit,
      foreignTaxCredit: creditsResult.foreignTaxCredit,
      adoptionCredit: creditsResult.adoptionCredit,
      totalNonrefundableCredits: creditsResult.totalNonrefundableCredits,
      totalRefundableCredits: creditsResult.totalRefundableCredits,
      federalIncomeTax,
    },
    fica: ficaResult,
    state: stateResult,
    totalFederalIncomeTax: federalIncomeTax,
    totalFICA: ficaResult.totalFICA,
    totalStateTax: stateResult.stateTax,
    refundableCredits,
    totalTaxBurden,
    effectiveTotalRate,
    marginalFederalRate: federalOrdinary.marginalRate,
    grossIncome: agiResult.grossIncome,
    totalAboveTheLine: agiResult.totalAboveTheLine,
    afterTaxIncome,
    optimizationSuggestions,
  };
}
