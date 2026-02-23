import { useState, useCallback } from 'react';
import type { OCRUploadState, PaystubOCRResult } from '../types/ocr';
import type { PayFrequency } from '../types/income';
import { PAY_FREQUENCY_MULTIPLIERS } from '../types/income';
import { processPaystubImage } from '../lib/ocrClient';

interface AnnualizedValues {
  annualGrossPay: number;
  annual401k: number;
  annualHsa: number;
  payFrequency: PayFrequency;
  multiplier: number;
}

export function usePaystubUpload() {
  const [state, setState] = useState<OCRUploadState>({
    file: null, preview: null, isProcessing: false, result: null, error: null,
  });

  const uploadFile = useCallback(async (file: File) => {
    // Validate file type
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      setState(prev => ({ ...prev, error: 'Please upload an image or PDF file' }));
      return;
    }

    // Create preview
    const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : null;
    setState({ file, preview, isProcessing: true, result: null, error: null });

    try {
      const result = await processPaystubImage(file);
      setState(prev => ({ ...prev, isProcessing: false, result }));
    } catch (err) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: err instanceof Error ? err.message : 'OCR processing failed',
      }));
    }
  }, []);

  const annualize = useCallback((result: PaystubOCRResult, frequency: PayFrequency): AnnualizedValues => {
    const multiplier = PAY_FREQUENCY_MULTIPLIERS[frequency];
    return {
      annualGrossPay: (result.grossPay ?? 0) * multiplier,
      annual401k: (result.retirement401k ?? 0) * multiplier,
      annualHsa: (result.hsaContribution ?? 0) * multiplier,
      payFrequency: frequency,
      multiplier,
    };
  }, []);

  const reset = useCallback(() => {
    if (state.preview) URL.revokeObjectURL(state.preview);
    setState({ file: null, preview: null, isProcessing: false, result: null, error: null });
  }, [state.preview]);

  return { state, uploadFile, annualize, reset };
}
