import type { FilingStatus, StateTaxConfig, StateTaxResult } from '../types';
import { STATE_CONFIGS } from '../data/stateTax';
import { applyBrackets, roundCents } from './utils';

/**
 * Compute state income tax.
 * Dispatches to the appropriate calculation based on state tax type.
 */
export function computeStateTax(
  stateCode: string,
  agi: number,
  longTermCapitalGains: number,
  filingStatus: FilingStatus,
): StateTaxResult {
  const config = STATE_CONFIGS[stateCode];

  if (!config) {
    return emptyResult(stateCode, 'Unknown State');
  }

  switch (config.type) {
    case 'none':
      return emptyResult(config.code, config.name);
    case 'flat':
      return computeFlat(config, agi, filingStatus);
    case 'progressive':
      return computeProgressive(config, agi, filingStatus);
    case 'special':
      return computeSpecial(config, agi, longTermCapitalGains, filingStatus);
    default:
      return emptyResult(stateCode, config.name);
  }
}

function emptyResult(code: string, name: string): StateTaxResult {
  return {
    stateCode: code,
    stateName: name,
    taxableIncome: 0,
    stateTax: 0,
    effectiveRate: 0,
    bracketBreakdown: [],
    hasLocalTax: false,
    localTaxEstimate: 0,
  };
}

function getDeductionsAndExemptions(
  config: StateTaxConfig,
  filingStatus: FilingStatus,
): number {
  const key = filingStatus;
  let total = 0;
  if (config.standardDeduction?.[key]) {
    total += config.standardDeduction[key];
  }
  if (config.personalExemption?.[key]) {
    total += config.personalExemption[key];
  }
  return total;
}

function computeFlat(
  config: StateTaxConfig,
  agi: number,
  filingStatus: FilingStatus,
): StateTaxResult {
  const deductions = getDeductionsAndExemptions(config, filingStatus);
  const taxableIncome = Math.max(0, agi - deductions);
  const rate = config.flatRate ?? 0;
  const stateTax = roundCents(taxableIncome * rate);

  return {
    stateCode: config.code,
    stateName: config.name,
    taxableIncome,
    stateTax,
    effectiveRate: agi > 0 ? stateTax / agi : 0,
    bracketBreakdown: [
      {
        bracket: { min: 0, max: Infinity, rate },
        taxableInBracket: taxableIncome,
        taxInBracket: stateTax,
      },
    ],
    hasLocalTax: false,
    localTaxEstimate: 0,
  };
}

function computeProgressive(
  config: StateTaxConfig,
  agi: number,
  filingStatus: FilingStatus,
): StateTaxResult {
  if (!config.brackets) return emptyResult(config.code, config.name);

  const deductions = getDeductionsAndExemptions(config, filingStatus);
  const taxableIncome = Math.max(0, agi - deductions);
  const { breakdown, total } = applyBrackets(taxableIncome, config.brackets);

  return {
    stateCode: config.code,
    stateName: config.name,
    taxableIncome,
    stateTax: total,
    effectiveRate: agi > 0 ? total / agi : 0,
    bracketBreakdown: breakdown,
    hasLocalTax: config.code === 'NY', // NYC has local tax
    localTaxEstimate: 0, // Not computed; would need locality info
  };
}

function computeSpecial(
  config: StateTaxConfig,
  agi: number,
  longTermCapitalGains: number,
  filingStatus: FilingStatus,
): StateTaxResult {
  const rules = config.specialRules;

  // Washington: capital gains only
  if (config.code === 'WA' && rules?.capitalGainsOnlyRate != null) {
    const exemption = rules.capitalGainsExemption ?? 0;
    const taxableGains = Math.max(0, longTermCapitalGains - exemption);
    const stateTax = roundCents(taxableGains * rules.capitalGainsOnlyRate);
    return {
      stateCode: config.code,
      stateName: config.name,
      taxableIncome: taxableGains,
      stateTax,
      effectiveRate: agi > 0 ? stateTax / agi : 0,
      bracketBreakdown: [],
      hasLocalTax: false,
      localTaxEstimate: 0,
    };
  }

  // Massachusetts: flat + surtax
  if (config.code === 'MA' && rules?.surtaxRate != null) {
    const deductions = getDeductionsAndExemptions(config, filingStatus);
    const taxableIncome = Math.max(0, agi - deductions);
    const baseTax = roundCents(taxableIncome * (config.flatRate ?? 0.05));
    const surtaxIncome = Math.max(0, taxableIncome - (rules.surtaxThreshold ?? 1_000_000));
    const surtax = roundCents(surtaxIncome * rules.surtaxRate);
    const stateTax = roundCents(baseTax + surtax);

    return {
      stateCode: config.code,
      stateName: config.name,
      taxableIncome,
      stateTax,
      effectiveRate: agi > 0 ? stateTax / agi : 0,
      bracketBreakdown: [],
      hasLocalTax: false,
      localTaxEstimate: 0,
    };
  }

  return emptyResult(config.code, config.name);
}
