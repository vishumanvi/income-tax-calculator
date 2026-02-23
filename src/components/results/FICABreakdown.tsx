import { useTaxContext } from '../../context/TaxContext';
import { formatCurrency, formatPercent } from '../../lib/formatters';

export function FICABreakdown() {
  const { results } = useTaxContext();
  const { fica } = results;

  return (
    <details className="bg-white rounded-xl shadow-md p-6" open>
      <summary className="cursor-pointer flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">FICA / Payroll Tax</h2>
        <span className="text-lg font-bold text-orange-600">
          {formatCurrency(fica.totalFICA)}
        </span>
      </summary>

      <div className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between text-gray-700">
          <span>Social Security</span>
          <span>{formatCurrency(fica.socialSecurityTax)}</span>
        </div>
        <div className="flex justify-between text-gray-700">
          <span>Medicare</span>
          <span>{formatCurrency(fica.medicareTax)}</span>
        </div>
        <div className="flex justify-between text-gray-700">
          <span>Additional Medicare</span>
          <span>{formatCurrency(fica.additionalMedicareTax)}</span>
        </div>
        <div className="border-t border-gray-200 pt-2 flex justify-between font-semibold text-gray-900">
          <span>Effective FICA Rate</span>
          <span>{formatPercent(fica.effectiveFICARate)}</span>
        </div>
      </div>
    </details>
  );
}
