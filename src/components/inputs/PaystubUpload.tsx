import { useState, useCallback, useRef, type DragEvent, type ChangeEvent } from 'react';
import type { PaystubOCRResult } from '../../types/ocr';
import type { PayFrequency } from '../../types/income';
import { PAY_FREQUENCY_MULTIPLIERS } from '../../types/income';
import { useTaxContext } from '../../context/TaxContext';
import { usePaystubUpload } from '../../hooks/usePaystubUpload';
import { LoadingSpinner } from '../common';
import { CurrencyInput } from './shared/CurrencyInput';
import { SelectInput } from './shared/SelectInput';
import { ToggleGroup } from './shared/ToggleGroup';

// ── Currency formatter ──────────────────────────────────────────────────────

const currencyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

// ── Pay frequency options ───────────────────────────────────────────────────

const PAY_FREQUENCY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'weekly', label: 'Weekly (52x)' },
  { value: 'biweekly', label: 'Bi-Weekly (26x)' },
  { value: 'semimonthly', label: 'Semi-Monthly (24x)' },
  { value: 'monthly', label: 'Monthly (12x)' },
];

const PAYSTUB_OWNER_OPTIONS = [
  { value: 'you', label: 'Your Paystub' },
  { value: 'spouse', label: "Spouse's Paystub" },
];

// ── Confidence badge ────────────────────────────────────────────────────────

function ConfidenceBadge({ confidence }: { confidence: number }) {
  const pct = Math.round(confidence * 100);
  let colorClass: string;

  if (confidence >= 0.8) {
    colorClass = 'bg-green-100 text-green-800';
  } else if (confidence >= 0.6) {
    colorClass = 'bg-yellow-100 text-yellow-800';
  } else {
    colorClass = 'bg-red-100 text-red-800';
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colorClass}`}>
      {pct}% confidence
    </span>
  );
}

// ── Upload zone ─────────────────────────────────────────────────────────────

function UploadZone({ onFile }: { onFile: (file: File) => void }) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) onFile(file);
    },
    [onFile],
  );

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFile(file);
    },
    [onFile],
  );

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-10 cursor-pointer transition-colors ${
        isDragging
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-300 hover:border-gray-400 bg-gray-50'
      }`}
    >
      {/* Upload icon */}
      <svg
        className="h-10 w-10 text-gray-400"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
        />
      </svg>

      <div className="text-center">
        <p className="text-sm font-medium text-gray-700">Upload your paystub</p>
        <p className="mt-1 text-xs text-gray-500">
          Drag &amp; drop an image or PDF, or click to browse
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
}

// ── Processing indicator ────────────────────────────────────────────────────

function ProcessingIndicator() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <LoadingSpinner size="lg" />
      <p className="text-sm font-medium text-gray-600">Analyzing paystub...</p>
    </div>
  );
}

// ── Review panel ────────────────────────────────────────────────────────────

interface ReviewPanelProps {
  result: PaystubOCRResult;
  onApply: (values: { wages: number; retirement401k: number; hsaContribution: number }) => void;
  onDiscard: () => void;
}

function ReviewPanel({ result, onApply, onDiscard }: ReviewPanelProps) {
  // Editable per-period values
  const [grossPay, setGrossPay] = useState(result.grossPay ?? 0);
  const [federalWithholding, setFederalWithholding] = useState(result.federalWithholding ?? 0);
  const [stateWithholding, setStateWithholding] = useState(result.stateWithholding ?? 0);
  const [socialSecurity, setSocialSecurity] = useState(result.socialSecurity ?? 0);
  const [medicare, setMedicare] = useState(result.medicare ?? 0);
  const [retirement401k, setRetirement401k] = useState(result.retirement401k ?? 0);
  const [hsaContribution, setHsaContribution] = useState(result.hsaContribution ?? 0);
  const [payFrequency, setPayFrequency] = useState<PayFrequency>(result.payFrequency ?? 'biweekly');

  const multiplier = PAY_FREQUENCY_MULTIPLIERS[payFrequency];

  const handleApply = useCallback(() => {
    onApply({
      wages: Math.round(grossPay * multiplier),
      retirement401k: Math.round(retirement401k * multiplier),
      hsaContribution: Math.round(hsaContribution * multiplier),
    });
  }, [onApply, grossPay, retirement401k, hsaContribution, multiplier]);

  return (
    <div className="space-y-5">
      {/* Header with confidence */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">Extracted Values</h3>
        <ConfidenceBadge confidence={result.confidence} />
      </div>

      {/* Pay frequency selector */}
      <SelectInput
        id="ocr-pay-frequency"
        label="Pay Frequency"
        value={payFrequency}
        onChange={(v) => setPayFrequency(v as PayFrequency)}
        options={PAY_FREQUENCY_OPTIONS}
      />

      {/* Editable extracted fields */}
      <div className="space-y-3">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Per-Period Amounts</p>

        <CurrencyInput id="ocr-gross" label="Gross Pay" value={grossPay} onChange={setGrossPay} />
        <CurrencyInput id="ocr-fed" label="Federal Withholding" value={federalWithholding} onChange={setFederalWithholding} />
        <CurrencyInput id="ocr-state" label="State Withholding" value={stateWithholding} onChange={setStateWithholding} />
        <CurrencyInput id="ocr-ss" label="Social Security" value={socialSecurity} onChange={setSocialSecurity} />
        <CurrencyInput id="ocr-med" label="Medicare" value={medicare} onChange={setMedicare} />
        <CurrencyInput id="ocr-401k" label="401(k) Contribution" value={retirement401k} onChange={setRetirement401k} />
        <CurrencyInput id="ocr-hsa" label="HSA Contribution" value={hsaContribution} onChange={setHsaContribution} />
      </div>

      {/* Annualized summary */}
      <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 space-y-2">
        <p className="text-xs font-semibold text-blue-800 uppercase tracking-wide">
          Annualized Values ({multiplier}x)
        </p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          <span className="text-gray-600">Gross Pay</span>
          <span className="text-right font-medium text-gray-900">
            {currencyFmt.format(Math.round(grossPay * multiplier))}
          </span>
          <span className="text-gray-600">Federal Withholding</span>
          <span className="text-right font-medium text-gray-900">
            {currencyFmt.format(Math.round(federalWithholding * multiplier))}
          </span>
          <span className="text-gray-600">State Withholding</span>
          <span className="text-right font-medium text-gray-900">
            {currencyFmt.format(Math.round(stateWithholding * multiplier))}
          </span>
          <span className="text-gray-600">Social Security</span>
          <span className="text-right font-medium text-gray-900">
            {currencyFmt.format(Math.round(socialSecurity * multiplier))}
          </span>
          <span className="text-gray-600">Medicare</span>
          <span className="text-right font-medium text-gray-900">
            {currencyFmt.format(Math.round(medicare * multiplier))}
          </span>
          <span className="text-gray-600">401(k)</span>
          <span className="text-right font-medium text-gray-900">
            {currencyFmt.format(Math.round(retirement401k * multiplier))}
          </span>
          <span className="text-gray-600">HSA</span>
          <span className="text-right font-medium text-gray-900">
            {currencyFmt.format(Math.round(hsaContribution * multiplier))}
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleApply}
          className="flex-1 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Apply to Form
        </button>
        <button
          type="button"
          onClick={onDiscard}
          className="flex-1 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Discard &amp; Re-upload
        </button>
      </div>
    </div>
  );
}

// ── Main component ──────────────────────────────────────────────────────────

export function PaystubUpload() {
  const { inputs, dispatch } = useTaxContext();
  const { state, uploadFile, reset } = usePaystubUpload();
  const isMFJ = inputs.personal.filingStatus === 'marriedFilingJointly';
  const [owner, setOwner] = useState<'you' | 'spouse'>('you');

  const handleApply = useCallback(
    (values: { wages: number; retirement401k: number; hsaContribution: number }) => {
      if (isMFJ && owner === 'spouse') {
        dispatch({ type: 'SET_SPOUSE_INCOME_FIELD', field: 'wages', value: values.wages });
        dispatch({ type: 'SET_SPOUSE_DEDUCTION_FIELD', field: 'retirement401k', value: values.retirement401k });
        dispatch({ type: 'SET_SPOUSE_DEDUCTION_FIELD', field: 'hsaContribution', value: values.hsaContribution });
      } else {
        dispatch({ type: 'SET_INCOME_FIELD', field: 'wages', value: values.wages });
        dispatch({ type: 'SET_DEDUCTION_FIELD', field: 'retirement401k', value: values.retirement401k });
        dispatch({ type: 'SET_DEDUCTION_FIELD', field: 'hsaContribution', value: values.hsaContribution });
      }
      reset();
    },
    [dispatch, reset, isMFJ, owner],
  );

  return (
    <div className="space-y-4">
      {isMFJ && (
        <ToggleGroup
          label="Whose Paystub?"
          options={PAYSTUB_OWNER_OPTIONS}
          value={owner}
          onChange={(v) => setOwner(v as 'you' | 'spouse')}
        />
      )}

      {/* Error display */}
      {state.error ? (
        <div className="space-y-4">
          <div className="rounded-md bg-red-50 border border-red-200 p-4">
            <p className="text-sm text-red-700">{state.error}</p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Try again
          </button>
        </div>
      ) : state.isProcessing ? (
        <ProcessingIndicator />
      ) : state.result ? (
        <ReviewPanel result={state.result} onApply={handleApply} onDiscard={reset} />
      ) : (
        <UploadZone onFile={uploadFile} />
      )}
    </div>
  );
}
