import type { PaystubOCRResult } from '../types/ocr';

/**
 * Process a paystub image using AI OCR.
 *
 * To connect to a real API:
 * 1. Create a serverless function at /api/ocr.ts
 * 2. Send the image as base64 to Claude Vision API with structured extraction prompt
 * 3. Parse the response into PaystubOCRResult
 *
 * For now, this returns mock data for demonstration purposes.
 */
export async function processPaystubImage(_file: File): Promise<PaystubOCRResult> {
  // Simulate API processing delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Mock result - replace with real API call
  return {
    grossPay: 5000,
    federalWithholding: 750,
    stateWithholding: 300,
    socialSecurity: 310,
    medicare: 72.50,
    retirement401k: 500,
    hsaContribution: 100,
    payFrequency: 'biweekly',
    ytdGrossPay: 65000,
    ytdFederalWithholding: 9750,
    confidence: 0.92,
    rawFields: {
      'Gross Pay': '$5,000.00',
      'Federal Tax': '$750.00',
      'State Tax': '$300.00',
      'Social Security': '$310.00',
      'Medicare': '$72.50',
      '401(k)': '$500.00',
      'HSA': '$100.00',
      'Pay Period': 'Bi-Weekly',
    },
  };
}
