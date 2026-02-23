import { useState, useCallback } from 'react';
import { Tooltip } from './Tooltip';

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  id: string;
  min?: number;
  max?: number;
  tooltip?: string;
}

export function NumberInput({
  label,
  value,
  onChange,
  id,
  min,
  max,
  tooltip,
}: NumberInputProps) {
  const [focused, setFocused] = useState(false);
  const [rawValue, setRawValue] = useState('');

  const handleFocus = useCallback(() => {
    setFocused(true);
    setRawValue(value === 0 ? '' : String(value));
  }, [value]);

  const handleBlur = useCallback(() => {
    setFocused(false);
    if (rawValue === '') {
      onChange(0);
      return;
    }
    let parsed = parseFloat(rawValue);
    if (isNaN(parsed)) {
      onChange(0);
      return;
    }
    if (min !== undefined) parsed = Math.max(parsed, min);
    if (max !== undefined) parsed = Math.min(parsed, max);
    onChange(parsed);
  }, [rawValue, onChange, min, max]);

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
        type="number"
        value={focused ? rawValue : value}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        min={min}
        max={max}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm
          focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none
          [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
    </div>
  );
}
