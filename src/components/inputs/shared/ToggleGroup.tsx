import { useCallback } from 'react';
import { Tooltip } from './Tooltip';

interface ToggleGroupProps {
  label: string;
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
  tooltip?: string;
}

export function ToggleGroup({
  label,
  options,
  value,
  onChange,
  tooltip,
}: ToggleGroupProps) {
  const handleClick = useCallback(
    (optionValue: string) => {
      onChange(optionValue);
    },
    [onChange],
  );

  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium text-gray-700 flex items-center gap-1">
        {label}
        {tooltip && (
          <Tooltip text={tooltip}>
            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 text-gray-500 text-xs cursor-help">
              ?
            </span>
          </Tooltip>
        )}
      </span>
      <div className="inline-flex rounded-lg border border-gray-300 bg-gray-50 p-0.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => handleClick(opt.value)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors
              ${
                value === opt.value
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
