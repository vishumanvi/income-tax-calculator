import type { TaxInputs, FederalTaxParams, OptimizationSuggestion } from '../types';
import { roundCents } from './utils';

/**
 * Generate rule-based tax optimization suggestions.
 * Each rule checks if there's room for improvement and estimates savings.
 */
export function generateOptimizations(
  inputs: TaxInputs,
  params: FederalTaxParams,
  agi: number,
  marginalRate: number,
): OptimizationSuggestion[] {
  const suggestions: OptimizationSuggestion[] = [];
  const d = inputs.deductions;
  const i = inputs.income;
  const limits = params.aboveTheLineLimits;
  const filingStatus = inputs.personal.filingStatus;

  // 1. Max out 401(k)
  if (d.retirement401k < limits.retirement401k && i.wages > 0) {
    const additionalContribution = limits.retirement401k - d.retirement401k;
    const savings = roundCents(additionalContribution * marginalRate);
    if (savings > 0) {
      suggestions.push({
        id: 'max-401k',
        title: 'Maximize 401(k) Contributions',
        description: `You can contribute an additional $${additionalContribution.toLocaleString()} to your 401(k) (limit: $${limits.retirement401k.toLocaleString()}). This reduces your taxable income at your ${(marginalRate * 100).toFixed(0)}% marginal rate.`,
        estimatedSavings: savings,
        category: 'retirement',
      });
    }
  }

  // 2. Max out HSA
  const hsaLimit =
    inputs.personal.hsaType === 'family' ? limits.hsaFamily : limits.hsaIndividual;
  if (d.hsaContribution < hsaLimit) {
    const additional = hsaLimit - d.hsaContribution;
    const savings = roundCents(additional * marginalRate);
    if (savings > 0) {
      suggestions.push({
        id: 'max-hsa',
        title: 'Maximize HSA Contributions',
        description: `You can contribute an additional $${additional.toLocaleString()} to your HSA (limit: $${hsaLimit.toLocaleString()}). HSA contributions are triple tax-advantaged: tax-deductible, grow tax-free, and withdrawals for medical expenses are tax-free.`,
        estimatedSavings: savings,
        category: 'retirement',
      });
    }
  }

  // 3. Tips deduction
  if (i.tipsIncome > 0 && !d.claimTipsDeduction) {
    const deductibleTips = Math.min(i.tipsIncome, limits.tipsDeductionMax);
    const savings = roundCents(deductibleTips * marginalRate);
    suggestions.push({
      id: 'tips-deduction',
      title: 'Claim New Tips Deduction (OBBBA)',
      description: `The One Big Beautiful Bill Act allows you to deduct up to $${limits.tipsDeductionMax.toLocaleString()} in tip income. You have $${i.tipsIncome.toLocaleString()} in tips.`,
      estimatedSavings: savings,
      category: 'income',
    });
  }

  // 4. Overtime deduction
  if (i.overtimeIncome > 0 && !d.claimOvertimeDeduction) {
    const savings = roundCents(i.overtimeIncome * marginalRate);
    suggestions.push({
      id: 'overtime-deduction',
      title: 'Claim New Overtime Deduction (OBBBA)',
      description: `The One Big Beautiful Bill Act allows you to deduct overtime pay from your taxable income. You have $${i.overtimeIncome.toLocaleString()} in overtime income.`,
      estimatedSavings: savings,
      category: 'income',
    });
  }

  // 5. Charitable bunching / DAF
  const charTotal = d.charitableCash + d.charitableNonCash;
  const statusParams = params[filingStatus];
  if (charTotal > 0 && charTotal < statusParams.standardDeduction * 0.3) {
    suggestions.push({
      id: 'charitable-bunching',
      title: 'Consider Charitable Bunching / DAF',
      description: `Your charitable donations ($${charTotal.toLocaleString()}) are modest relative to the standard deduction. Consider "bunching" multiple years of donations into one year using a Donor Advised Fund (DAF) to exceed the standard deduction and itemize.`,
      estimatedSavings: 0,
      category: 'deduction',
    });
  }

  // 6. Tax-loss harvesting
  if (i.shortTermCapitalGains > 0 || i.longTermCapitalGains > 50_000) {
    suggestions.push({
      id: 'tax-loss-harvesting',
      title: 'Consider Tax-Loss Harvesting',
      description: `With $${(i.shortTermCapitalGains + i.longTermCapitalGains).toLocaleString()} in capital gains, consider selling losing positions to offset gains. Up to $3,000 of net losses can also offset ordinary income.`,
      estimatedSavings: 0,
      category: 'investment',
    });
  }

  // 7. Roth conversion awareness
  const topBracketStart = statusParams.brackets[statusParams.brackets.length - 1]?.min ?? 0;
  if (agi < topBracketStart * 0.5 && d.retirement401k > 0) {
    suggestions.push({
      id: 'roth-conversion',
      title: 'Consider Roth Conversion',
      description: `Your income is in a relatively low bracket. Consider converting some traditional 401(k)/IRA to Roth to pay taxes now at a lower rate. This is especially valuable if you expect higher income in future years.`,
      estimatedSavings: 0,
      category: 'retirement',
    });
  }

  // 8. RSU timing
  if (i.rsuIncome > 50_000) {
    suggestions.push({
      id: 'rsu-timing',
      title: 'Plan RSU Vest Timing',
      description: `You have $${i.rsuIncome.toLocaleString()} in RSU income. If possible, coordinate vest timing with lower-income years. Consider holding vested shares for 1+ year to convert gains to long-term capital gains rates.`,
      estimatedSavings: 0,
      category: 'investment',
    });
  }

  // 9. SALT awareness
  const saltTotal = d.stateLocalTaxesPaid;
  if (saltTotal > statusParams.saltCapDefault) {
    suggestions.push({
      id: 'salt-cap',
      title: 'SALT Cap Limiting Your Deduction',
      description: `Your state/local taxes ($${saltTotal.toLocaleString()}) exceed the $${statusParams.saltCapDefault.toLocaleString()} SALT cap. The excess $${(saltTotal - statusParams.saltCapDefault).toLocaleString()} is not deductible. The OBBBA raised this cap from $10,000, but it still limits high-tax-state residents.`,
      estimatedSavings: 0,
      category: 'deduction',
    });
  }

  // 10. Auto loan interest
  if (d.autoLoanInterestUSMade === 0 && i.wages > 50_000) {
    suggestions.push({
      id: 'auto-loan-deduction',
      title: 'New Auto Loan Interest Deduction (OBBBA)',
      description: `The OBBBA allows deducting up to $${limits.autoLoanInterestMax.toLocaleString()} in auto loan interest for US-manufactured vehicles. If you have an eligible loan, claim this deduction.`,
      estimatedSavings: 0,
      category: 'deduction',
    });
  }

  // Sort by estimated savings descending
  suggestions.sort((a, b) => b.estimatedSavings - a.estimatedSavings);

  return suggestions;
}
