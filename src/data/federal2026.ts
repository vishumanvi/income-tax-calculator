import type { FederalTaxParams } from '../types/taxParams';

export const FEDERAL_2026: FederalTaxParams = {
  year: 2026,
  single: {
    standardDeduction: 16_100,
    brackets: [
      { min: 0, max: 12_400, rate: 0.10 },
      { min: 12_400, max: 50_400, rate: 0.12 },
      { min: 50_400, max: 105_700, rate: 0.22 },
      { min: 105_700, max: 201_775, rate: 0.24 },
      { min: 201_775, max: 256_225, rate: 0.32 },
      { min: 256_225, max: 640_600, rate: 0.35 },
      { min: 640_600, max: Infinity, rate: 0.37 },
    ],
    saltCapDefault: 40_000,
    saltCapPhaseoutStart: 500_000,
    saltCapPhaseoutRate: 0.01, // $1 reduction per $100 over threshold => loses $1 per $100
    saltCapFloor: 10_000,
    childTaxCreditAmount: 2_500,
    childTaxCreditPhaseoutStart: 200_000,
    childTaxCreditPhaseoutRate: 50, // $50 per $1,000 over threshold
    seniorAdditionalDeduction: 4_000,
  },
  marriedFilingJointly: {
    standardDeduction: 32_200,
    brackets: [
      { min: 0, max: 24_800, rate: 0.10 },
      { min: 24_800, max: 100_800, rate: 0.12 },
      { min: 100_800, max: 211_400, rate: 0.22 },
      { min: 211_400, max: 403_550, rate: 0.24 },
      { min: 403_550, max: 512_450, rate: 0.32 },
      { min: 512_450, max: 768_700, rate: 0.35 },
      { min: 768_700, max: Infinity, rate: 0.37 },
    ],
    saltCapDefault: 40_000,
    saltCapPhaseoutStart: 1_000_000,
    saltCapPhaseoutRate: 0.01,
    saltCapFloor: 10_000,
    childTaxCreditAmount: 2_500,
    childTaxCreditPhaseoutStart: 400_000,
    childTaxCreditPhaseoutRate: 50,
    seniorAdditionalDeduction: 4_000,
  },
  marriedFilingSeparately: {
    standardDeduction: 16_100,
    brackets: [
      { min: 0, max: 12_400, rate: 0.10 },
      { min: 12_400, max: 50_400, rate: 0.12 },
      { min: 50_400, max: 105_700, rate: 0.22 },
      { min: 105_700, max: 201_775, rate: 0.24 },
      { min: 201_775, max: 256_225, rate: 0.32 },
      { min: 256_225, max: 384_350, rate: 0.35 },
      { min: 384_350, max: Infinity, rate: 0.37 },
    ],
    saltCapDefault: 20_000,
    saltCapPhaseoutStart: 500_000,
    saltCapPhaseoutRate: 0.01,
    saltCapFloor: 5_000,
    childTaxCreditAmount: 2_500,
    childTaxCreditPhaseoutStart: 200_000,
    childTaxCreditPhaseoutRate: 50,
    seniorAdditionalDeduction: 4_000,
  },
  capitalGains: {
    single: {
      brackets: [
        { min: 0, max: 48_350, rate: 0.00 },
        { min: 48_350, max: 533_400, rate: 0.15 },
        { min: 533_400, max: Infinity, rate: 0.20 },
      ],
      niitThreshold: 200_000,
      niitRate: 0.038,
    },
    marriedFilingJointly: {
      brackets: [
        { min: 0, max: 96_700, rate: 0.00 },
        { min: 96_700, max: 600_050, rate: 0.15 },
        { min: 600_050, max: Infinity, rate: 0.20 },
      ],
      niitThreshold: 250_000,
      niitRate: 0.038,
    },
    marriedFilingSeparately: {
      brackets: [
        { min: 0, max: 48_350, rate: 0.00 },
        { min: 48_350, max: 300_025, rate: 0.15 },
        { min: 300_025, max: Infinity, rate: 0.20 },
      ],
      niitThreshold: 125_000,
      niitRate: 0.038,
    },
  },
  fica: {
    socialSecurityRate: 0.062,
    socialSecurityWageBase: 176_100,
    medicareRate: 0.0145,
    additionalMedicareRate: 0.009,
    additionalMedicareThreshold: 200_000, // same for single; 250K for MFJ handled in calc
    selfEmploymentTaxRate: 0.153,
  },
  aboveTheLineLimits: {
    retirement401k: 24_500,
    hsaIndividual: 4_300,
    hsaFamily: 8_550,
    iraMax: 7_000,
    studentLoanInterestMax: 2_500,
    tipsDeductionMax: 25_000,
    autoLoanInterestMax: 10_000,
  },
};
