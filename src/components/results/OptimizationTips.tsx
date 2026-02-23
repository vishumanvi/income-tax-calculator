import { useTaxContext } from '../../context/TaxContext';
import { formatCurrency } from '../../lib/formatters';
import type { OptimizationSuggestion } from '../../types';

const CATEGORY_STYLES: Record<
  OptimizationSuggestion['category'],
  { badge: string; label: string }
> = {
  retirement: { badge: 'bg-blue-100 text-blue-700', label: 'Retirement' },
  deduction: { badge: 'bg-purple-100 text-purple-700', label: 'Deduction' },
  investment: { badge: 'bg-teal-100 text-teal-700', label: 'Investment' },
  income: { badge: 'bg-amber-100 text-amber-700', label: 'Income' },
  credit: { badge: 'bg-pink-100 text-pink-700', label: 'Credit' },
};

export function OptimizationTips() {
  const { results } = useTaxContext();
  const { optimizationSuggestions } = results;

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Tax Optimization Suggestions
      </h2>

      {optimizationSuggestions.length === 0 ? (
        <p className="text-sm text-gray-500 italic">
          No optimization suggestions for your current inputs.
        </p>
      ) : (
        <div className="space-y-2">
          {optimizationSuggestions.map((tip) => {
            const style = CATEGORY_STYLES[tip.category];
            return (
              <details key={tip.id} className="group border border-gray-100 rounded-lg">
                <summary className="cursor-pointer flex items-center gap-2 px-4 py-3 text-sm">
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded text-xs font-medium ${style.badge}`}
                  >
                    {style.label}
                  </span>
                  <span className="flex-1 font-medium text-gray-800">{tip.title}</span>
                  {tip.estimatedSavings > 0 && (
                    <span className="shrink-0 px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-700">
                      Save {formatCurrency(tip.estimatedSavings)}
                    </span>
                  )}
                </summary>
                <div className="px-4 pb-3 text-sm text-gray-600 leading-relaxed">
                  {tip.description}
                </div>
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}
