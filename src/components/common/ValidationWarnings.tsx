import { useMemo } from 'react';
import { useTaxContext } from '../../context/TaxContext';
import { validateInputs } from '../../lib/validators';

export function ValidationWarnings() {
  const { inputs } = useTaxContext();
  const warnings = useMemo(() => validateInputs(inputs), [inputs]);

  if (warnings.length === 0) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-4">
      <div className="flex items-start gap-2">
        <span className="text-amber-600 mt-0.5 flex-shrink-0">&#9888;</span>
        <div className="text-sm text-amber-800">
          {warnings.map((w) => (
            <p key={w.field} className="mb-1 last:mb-0">{w.message}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
