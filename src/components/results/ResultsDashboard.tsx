import { TotalBurdenSummary } from './TotalBurdenSummary';
import { WithholdingSummary } from './WithholdingSummary';
import { TaxChart } from './TaxChart';
import { FederalBreakdown } from './FederalBreakdown';
import { StateBreakdown } from './StateBreakdown';
import { FICABreakdown } from './FICABreakdown';
import { EffectiveRateCard } from './EffectiveRateCard';
import { OptimizationTips } from './OptimizationTips';

export function ResultsDashboard() {
  return (
    <div className="space-y-4">
      <TotalBurdenSummary />
      <WithholdingSummary />
      <TaxChart />
      <FederalBreakdown />
      <StateBreakdown />
      <FICABreakdown />
      <EffectiveRateCard />
      <OptimizationTips />
    </div>
  );
}
