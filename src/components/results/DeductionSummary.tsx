import { useTaxContext } from '../../context/TaxContext';
import { formatCurrency } from '../../lib/formatters';

export function DeductionSummary() {
  const { results } = useTaxContext();
  const { federal } = results;

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Deductions</h2>

      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-gray-700">Standard Deduction</span>
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">
              {formatCurrency(federal.standardDeduction)}
            </span>
            {!federal.usedItemized && (
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-700">
                Used
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-700">Itemized Deduction</span>
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">
              {formatCurrency(federal.itemizedDeduction)}
            </span>
            {federal.usedItemized && (
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-700">
                Used
              </span>
            )}
          </div>
        </div>

        <div className="border-t border-gray-200 pt-3 flex justify-between">
          <span className="text-gray-700">Total Deductions Applied</span>
          <span className="font-semibold text-gray-900">
            {formatCurrency(federal.totalDeductions)}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-700">Adjusted Gross Income (AGI)</span>
          <span className="font-semibold text-gray-900">
            {formatCurrency(federal.agi)}
          </span>
        </div>
      </div>
    </div>
  );
}
