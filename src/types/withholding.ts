import type { PayFrequency } from './income';

export interface WithholdingInputs {
  payFrequency: PayFrequency;
  federalPerPaycheck: number;
  statePerPaycheck: number;
  ficaPerPaycheck: number;
  bonusWithholdingPercent: number;  // 0–100
  rsuWithholdingPercent: number;    // 0–100
}
