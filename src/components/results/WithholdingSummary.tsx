import { useTaxContext } from '../../context/TaxContext';
import {
  computeWithholdingProjection,
  combineWithholdingProjections,
  computeRefundOrOwe,
} from '../../calc/withholding';
import type { WithholdingProjection } from '../../calc/withholding';
import { DEFAULT_WITHHOLDING } from '../../hooks/useTaxInputs';
import { formatCurrency } from '../../lib/formatters';

function hasAnyWithholding(
  inputs: ReturnType<typeof useTaxContext>['inputs'],
): boolean {
  const w = inputs.withholding;
  const sw = inputs.spouseWithholding;
  const isMFJ = inputs.personal.filingStatus === 'marriedFilingJointly';

  const selfHas =
    w.federalPerPaycheck > 0 ||
    w.statePerPaycheck > 0 ||
    w.ficaPerPaycheck > 0 ||
    (w.bonusWithholdingPercent > 0 && inputs.income.bonusIncome > 0) ||
    (w.rsuWithholdingPercent > 0 && inputs.income.rsuIncome > 0);

  if (!isMFJ || !sw) return selfHas;

  const spouseHas =
    sw.federalPerPaycheck > 0 ||
    sw.statePerPaycheck > 0 ||
    sw.ficaPerPaycheck > 0 ||
    (sw.bonusWithholdingPercent > 0 && (inputs.spouseIncome?.bonusIncome ?? 0) > 0) ||
    (sw.rsuWithholdingPercent > 0 && (inputs.spouseIncome?.rsuIncome ?? 0) > 0);

  return selfHas || spouseHas;
}

export function WithholdingSummary() {
  const { inputs, results } = useTaxContext();
  const isMFJ = inputs.personal.filingStatus === 'marriedFilingJointly';

  if (!hasAnyWithholding(inputs)) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
          Refund / Owe Projection
        </h2>
        <p className="text-sm text-gray-500 mt-2">
          Enter your withholding amounts in the Withholding tab to see whether you're on track for a refund or will owe at filing.
        </p>
      </div>
    );
  }

  const selfProjection = computeWithholdingProjection(
    inputs.withholding,
    inputs.income.bonusIncome,
    inputs.income.rsuIncome,
  );

  let spouseProjection: WithholdingProjection | null = null;
  let combined = selfProjection;

  if (isMFJ) {
    spouseProjection = computeWithholdingProjection(
      inputs.spouseWithholding ?? DEFAULT_WITHHOLDING,
      inputs.spouseIncome?.bonusIncome ?? 0,
      inputs.spouseIncome?.rsuIncome ?? 0,
    );
    combined = combineWithholdingProjections(selfProjection, spouseProjection);
  }

  const { difference, isRefund } = computeRefundOrOwe(
    combined.totalWithholding,
    results.totalTaxBurden,
  );

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
        Refund / Owe Projection
      </h2>

      {/* Headline */}
      <div className="mt-2">
        <p
          className={`text-2xl font-bold ${
            isRefund ? 'text-green-600' : 'text-amber-600'
          }`}
        >
          {isRefund ? 'Estimated Refund' : 'Estimated Amount Owed'}
        </p>
        <p
          className={`text-3xl font-bold mt-1 ${
            isRefund ? 'text-green-700' : 'text-amber-700'
          }`}
        >
          {formatCurrency(Math.abs(difference))}
        </p>
      </div>

      {/* Summary table */}
      <div className="mt-5 space-y-2">
        <Row label="Total Tax Liability" value={formatCurrency(results.totalTaxBurden)} />
        <Row label="Total Withheld" value={formatCurrency(combined.totalWithholding)} />
        <div className="border-t border-gray-200 pt-2">
          <Row
            label={isRefund ? 'Refund' : 'Amount Owed'}
            value={formatCurrency(Math.abs(difference))}
            bold
            color={isRefund ? 'text-green-700' : 'text-amber-700'}
          />
        </div>
      </div>

      {/* Itemized withholding breakdown */}
      <div className="mt-5">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
          {isMFJ && spouseProjection ? 'Combined Withholding Breakdown' : 'Withholding Breakdown'}
        </p>
        <div className="space-y-1.5 text-sm">
          <Row label="Federal (annualized)" value={formatCurrency(combined.annualFederal)} />
          <Row label="State (annualized)" value={formatCurrency(combined.annualState)} />
          <Row label="FICA (annualized)" value={formatCurrency(combined.annualFICA)} />
          {combined.bonusWithheld > 0 && (
            <Row label="Bonus withheld" value={formatCurrency(combined.bonusWithheld)} />
          )}
          {combined.rsuWithheld > 0 && (
            <Row label="RSU withheld" value={formatCurrency(combined.rsuWithheld)} />
          )}
        </div>
      </div>

      {/* Per-person breakdown for MFJ */}
      {isMFJ && spouseProjection && (
        <div className="mt-5 grid grid-cols-2 gap-4">
          <PersonBreakdown label="Your Withholding" projection={selfProjection} />
          <PersonBreakdown label="Spouse's Withholding" projection={spouseProjection} />
        </div>
      )}
    </div>
  );
}

function PersonBreakdown({
  label,
  projection,
}: {
  label: string;
  projection: WithholdingProjection;
}) {
  return (
    <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
        {label}
      </p>
      <div className="space-y-1 text-sm">
        <Row label="Federal" value={formatCurrency(projection.annualFederal)} />
        <Row label="State" value={formatCurrency(projection.annualState)} />
        <Row label="FICA" value={formatCurrency(projection.annualFICA)} />
        {projection.bonusWithheld > 0 && (
          <Row label="Bonus" value={formatCurrency(projection.bonusWithheld)} />
        )}
        {projection.rsuWithheld > 0 && (
          <Row label="RSU" value={formatCurrency(projection.rsuWithheld)} />
        )}
        <div className="border-t border-gray-200 pt-1 mt-1">
          <Row label="Total" value={formatCurrency(projection.totalWithholding)} bold />
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  bold,
  color,
}: {
  label: string;
  value: string;
  bold?: boolean;
  color?: string;
}) {
  return (
    <div className="flex justify-between text-sm">
      <span className={`${bold ? 'font-semibold' : ''} text-gray-600`}>{label}</span>
      <span className={`${bold ? 'font-semibold' : ''} ${color ?? 'text-gray-900'}`}>
        {value}
      </span>
    </div>
  );
}
