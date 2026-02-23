import { useState, useCallback } from 'react';
import { Tooltip } from './Tooltip';

interface CurrencyInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  id: string;
  tooltip?: string;
  disabled?: boolean;
  max?: number;
}

const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function CurrencyInput({
  label,
  value,
  onChange,
  id,
  tooltip,
  disabled = false,
  max,
}: CurrencyInputProps) {
  const [focused, setFocused] = useState(false);
  const [rawValue, setRawValue] = useState('');

  const handleFocus = useCallback(() => {
    setFocused(true);
    setRawValue(value === 0 ? '' : String(value));
  }, [value]);

  const handleBlur = useCallback(() => {
    setFocused(false);
    const parsed = parseFloat(rawValue.replace(/[^0-9.-]/g, ''));
    if (isNaN(parsed)) {
      onChange(0);
      return;
    }
    const clamped = max !== undefined ? Math.min(parsed, max) : parsed;
    onChange(Math.round(clamped));
  }, [rawValue, onChange, max]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setRawValue(e.target.value);
    },
    [],
  );

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-700 flex items-center gap-1">
        {label}
        {tooltip && (
          <Tooltip text={tooltip}>
            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 text-gray-500 text-xs cursor-help">
              ?
            </span>
          </Tooltip>
        )}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={focused ? rawValue : formatter.format(value)}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={disabled}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm
          focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none
          disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
      />
    </div>
  );
}
