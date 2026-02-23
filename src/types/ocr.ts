import type { PayFrequency } from './income';

export interface PaystubOCRResult {
  grossPay: number | null;
  federalWithholding: number | null;
  stateWithholding: number | null;
  socialSecurity: number | null;
  medicare: number | null;
  retirement401k: number | null;
  hsaContribution: number | null;
  payFrequency: PayFrequency | null;
  ytdGrossPay: number | null;
  ytdFederalWithholding: number | null;
  confidence: number;
  rawFields: Record<string, string>;
}

export interface OCRUploadState {
  file: File | null;
  preview: string | null;
  isProcessing: boolean;
  result: PaystubOCRResult | null;
  error: string | null;
}
