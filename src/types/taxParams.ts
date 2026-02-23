export interface TaxBracket {
  min: number;
  max: number; // Infinity for last bracket
  rate: number;
}

export interface FilingStatusParams {
  standardDeduction: number;
  brackets: TaxBracket[];
  saltCapDefault: number;
  saltCapPhaseoutStart: number;
  saltCapPhaseoutRate: number;
  saltCapFloor: number;
  childTaxCreditAmount: number;
  childTaxCreditPhaseoutStart: number;
  childTaxCreditPhaseoutRate: number; // reduction per $1,000 over threshold
  seniorAdditionalDeduction: number;
}

export interface CapitalGainsParams {
  brackets: TaxBracket[];
  niitThreshold: number;
  niitRate: number;
}

export interface FICAParams {
  socialSecurityRate: number;
  socialSecurityWageBase: number;
  medicareRate: number;
  additionalMedicareRate: number;
  additionalMedicareThreshold: number;
  selfEmploymentTaxRate: number;
}

export interface FederalTaxParams {
  year: number;
  single: FilingStatusParams;
  marriedFilingJointly: FilingStatusParams;
  marriedFilingSeparately: FilingStatusParams;
  capitalGains: {
    single: CapitalGainsParams;
    marriedFilingJointly: CapitalGainsParams;
    marriedFilingSeparately: CapitalGainsParams;
  };
  fica: FICAParams;
  aboveTheLineLimits: {
    retirement401k: number;
    hsaIndividual: number;
    hsaFamily: number;
    iraMax: number;
    studentLoanInterestMax: number;
    tipsDeductionMax: number;
    autoLoanInterestMax: number;
  };
}
