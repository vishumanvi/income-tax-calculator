import { useTaxContext } from '../../context/TaxContext';
import { formatCurrency } from '../../lib/formatters';

interface Segment {
  label: string;
  amount: number;
  color: string;
  textColor: string;
}

export function TaxChart() {
  const { results } = useTaxContext();
  const {
    grossIncome,
    totalFederalIncomeTax,
    totalStateTax,
    totalFICA,
    afterTaxIncome,
  } = results;

  if (grossIncome <= 0) {
    return null;
  }

  const segments: Segment[] = [
    {
      label: 'Federal',
      amount: totalFederalIncomeTax,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
    },
    {
      label: 'State',
      amount: totalStateTax,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
    },
    {
      label: 'FICA',
      amount: totalFICA,
      color: 'bg-orange-500',
      textColor: 'text-orange-600',
    },
    {
      label: 'Take-Home',
      amount: afterTaxIncome,
      color: 'bg-green-500',
      textColor: 'text-green-600',
    },
  ];

  const visibleSegments = segments.filter((s) => s.amount > 0);
  const minPct = 2;
  const totalMinReserved = visibleSegments.length * minPct;
  const remainingPct = 100 - totalMinReserved;

  const widths = visibleSegments.map((s) => {
    const naturalPct = (s.amount / grossIncome) * remainingPct;
    return minPct + Math.max(0, naturalPct);
  });

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
        Income Allocation
      </h2>

      {/* Stacked bar */}
      <div className="flex h-8 rounded-lg overflow-hidden">
        {visibleSegments.map((seg, i) => (
          <div
            key={seg.label}
            className={`${seg.color} transition-all duration-300`}
            style={{ width: `${widths[i]}%` }}
            title={`${seg.label}: ${formatCurrency(seg.amount)}`}
          />
        ))}
      </div>

      {/* Labels */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
        {visibleSegments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-1.5 text-xs">
            <span className={`inline-block w-2.5 h-2.5 rounded-sm ${seg.color}`} />
            <span className={`font-medium ${seg.textColor}`}>{seg.label}</span>
            <span className="text-gray-500">{formatCurrency(seg.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
