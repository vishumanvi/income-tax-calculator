import { useTaxContext } from '../../context/TaxContext';
import { formatPercent } from '../../lib/formatters';

export function EffectiveRateCard() {
  const { results } = useTaxContext();
  const { effectiveTotalRate, marginalFederalRate } = results;

  const ratePercent = effectiveTotalRate * 100;
  const rateColor =
    ratePercent < 20
      ? 'text-green-600'
      : ratePercent <= 35
        ? 'text-yellow-600'
        : 'text-red-600';

  const marginalCents = Math.round(marginalFederalRate * 100);

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
        Effective Total Rate
      </h2>
      <p className={`text-3xl font-bold mt-1 ${rateColor}`}>
        {formatPercent(effectiveTotalRate)}
      </p>

      <div className="mt-4 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Marginal Federal Rate</span>
          <span className="font-semibold text-gray-800">
            {formatPercent(marginalFederalRate)}
          </span>
        </div>

        <p className="text-xs text-gray-500 border-t border-gray-100 pt-3">
          For every additional $1 earned, you pay{' '}
          <span className="font-semibold text-gray-700">{marginalCents} cents</span> in
          federal tax.
        </p>
      </div>
    </div>
  );
}
