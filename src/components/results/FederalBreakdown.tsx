import { useTaxContext } from '../../context/TaxContext';
import { formatCurrency, formatPercent } from '../../lib/formatters';

export function FederalBreakdown() {
  const { results } = useTaxContext();
  const { federal } = results;

  const creditLines: { label: string; value: number }[] = [];
  if (federal.childTaxCredit > 0) {
    creditLines.push({ label: 'Child Tax Credit', value: federal.childTaxCredit });
  }
  if (federal.earnedIncomeCredit > 0) {
    creditLines.push({ label: 'Earned Income Credit', value: federal.earnedIncomeCredit });
  }
  if (federal.aocCredit > 0) {
    creditLines.push({ label: 'American Opportunity Credit', value: federal.aocCredit });
  }
  if (federal.educationCredits > 0 && federal.aocCredit === 0) {
    creditLines.push({ label: 'Education Credits', value: federal.educationCredits });
  }
  if (federal.lifetimeLearningCredit > 0) {
    creditLines.push({ label: 'Lifetime Learning Credit', value: federal.lifetimeLearningCredit });
  }
  if (federal.saversCredit > 0) {
    creditLines.push({ label: "Saver's Credit", value: federal.saversCredit });
  }
  if (federal.dependentCareCredit > 0) {
    creditLines.push({ label: 'Dependent Care Credit', value: federal.dependentCareCredit });
  }
  if (federal.energyVehicleCredit > 0) {
    creditLines.push({ label: 'Energy / Clean Vehicle Credit', value: federal.energyVehicleCredit });
  }
  if (federal.foreignTaxCredit > 0) {
    creditLines.push({ label: 'Foreign Tax Credit', value: federal.foreignTaxCredit });
  }
  if (federal.adoptionCredit > 0) {
    creditLines.push({ label: 'Adoption Credit', value: federal.adoptionCredit });
  }

  const hasCredits = federal.totalNonrefundableCredits > 0 || federal.totalRefundableCredits > 0;

  return (
    <details className="bg-white rounded-xl shadow-md p-6" open>
      <summary className="cursor-pointer flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Federal Income Tax</h2>
        <span className="text-lg font-bold text-blue-600">
          {formatCurrency(federal.federalIncomeTax)}
        </span>
      </summary>

      <div className="mt-4">
        {/* Ordinary income bracket table */}
        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
          Ordinary Income Brackets
        </h3>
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
              {federal.ordinaryBracketBreakdown.map((b, i) => (
                <tr key={i} className="border-b border-gray-100">
                  <td className="py-2 pr-4">{formatPercent(b.bracket.rate)}</td>
                  <td className="py-2 pr-4 text-right">{formatCurrency(b.taxableInBracket)}</td>
                  <td className="py-2 text-right">{formatCurrency(b.taxInBracket)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-semibold text-gray-800">
                <td className="py-2 pr-4">Total Ordinary</td>
                <td className="py-2 pr-4 text-right">
                  {formatCurrency(federal.taxableOrdinaryIncome)}
                </td>
                <td className="py-2 text-right">{formatCurrency(federal.ordinaryTax)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Additional line items */}
        <div className="mt-4 space-y-2 text-sm">
          <LineItem
            label="Capital Gains Tax"
            value={federal.longTermCapitalGainsTax}
          />
          <LineItem label="Net Investment Income Tax (NIIT)" value={federal.niitTax} />

          {hasCredits && (
            <div className="border-t border-gray-100 pt-2 space-y-1">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Nonrefundable Credits ({formatCurrency(-federal.totalNonrefundableCredits)})
              </div>
              {creditLines
                .filter((c) => {
                  // Show nonrefundable items (all except EIC and energy/vehicle, and the refundable portion of AOC)
                  const refundableOnly = ['Earned Income Credit', 'Energy / Clean Vehicle Credit'];
                  return !refundableOnly.includes(c.label);
                })
                .map((c) => (
                  <LineItem key={c.label} label={`  ${c.label}`} value={-c.value} />
                ))}
              {federal.totalRefundableCredits > 0 && (
                <>
                  <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mt-2">
                    Refundable Credits ({formatCurrency(-federal.totalRefundableCredits)})
                  </div>
                  {creditLines
                    .filter((c) => {
                      const refundableLabels = ['Earned Income Credit', 'Energy / Clean Vehicle Credit'];
                      return refundableLabels.includes(c.label);
                    })
                    .map((c) => (
                      <LineItem key={c.label} label={`  ${c.label}`} value={-c.value} />
                    ))}
                  {federal.aocCredit > 0 && (
                    <LineItem
                      label="  AOC Refundable (40%)"
                      value={-Math.min(federal.aocCredit * 0.4, 1_000)}
                    />
                  )}
                </>
              )}
            </div>
          )}

          {!hasCredits && (
            <LineItem label="Credits" value={0} />
          )}

          <div className="border-t border-gray-200 pt-2 flex justify-between font-semibold text-gray-900">
            <span>Net Federal Income Tax</span>
            <span>{formatCurrency(federal.federalIncomeTax)}</span>
          </div>
          {federal.totalRefundableCredits > 0 && (
            <div className="flex justify-between text-green-700 font-medium">
              <span>Refundable Credits (reduces total burden)</span>
              <span>{formatCurrency(-federal.totalRefundableCredits)}</span>
            </div>
          )}
        </div>
      </div>
    </details>
  );
}

function LineItem({
  label,
  value,
  note,
}: {
  label: string;
  value: number;
  note?: string;
}) {
  return (
    <div className="flex justify-between text-gray-700">
      <span>
        {label}
        {note && <span className="text-xs text-gray-400 ml-1">({note})</span>}
      </span>
      <span>{formatCurrency(value)}</span>
    </div>
  );
}
