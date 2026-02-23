import { useTaxContext } from '../../context/TaxContext';
import { formatCurrency, formatPercent } from '../../lib/formatters';

export function StateBreakdown() {
  const { results } = useTaxContext();
  const { state } = results;

  const isNoTax = state.stateTax === 0 && state.bracketBreakdown.length === 0;

  return (
    <details className="bg-white rounded-xl shadow-md p-6" open>
      <summary className="cursor-pointer flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          State Tax: {state.stateName}
        </h2>
        <span className="text-lg font-bold text-purple-600">
          {formatCurrency(state.stateTax)}
        </span>
      </summary>

      <div className="mt-4">
        {isNoTax ? (
          <p className="text-gray-500 italic">No state income tax</p>
        ) : (
          <>
            {state.bracketBreakdown.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-left text-gray-500">
                      <th className="py-2 pr-4 font-medium">Rate</th>
                      <th className="py-2 pr-4 font-medium text-right">Taxable Amount</th>
                      <th className="py-2 font-medium text-right">Tax</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.bracketBreakdown.map((b, i) => (
                      <tr key={i} className="border-b border-gray-100">
                        <td className="py-2 pr-4">{formatPercent(b.bracket.rate)}</td>
                        <td className="py-2 pr-4 text-right">
                          {formatCurrency(b.taxableInBracket)}
                        </td>
                        <td className="py-2 text-right">{formatCurrency(b.taxInBracket)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {state.hasLocalTax && state.localTaxEstimate > 0 && (
              <div className="mt-3 flex justify-between text-sm text-gray-700">
                <span>Local Tax Estimate</span>
                <span>{formatCurrency(state.localTaxEstimate)}</span>
              </div>
            )}

            <div className="mt-3 flex justify-between text-sm font-semibold text-gray-900 border-t border-gray-200 pt-2">
              <span>Effective State Rate</span>
              <span>{formatPercent(state.effectiveRate)}</span>
            </div>
          </>
        )}
      </div>
    </details>
  );
}
