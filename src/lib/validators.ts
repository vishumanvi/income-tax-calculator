import type { TaxInputs } from '../types';
import { TAX_YEAR_PARAMS } from '../data/taxYearRegistry';

export interface ValidationWarning {
  field: string;
  message: string;
}

export function validateInputs(inputs: TaxInputs): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];
  const params = TAX_YEAR_PARAMS[inputs.personal.taxYear];
  const limits = params.aboveTheLineLimits;

  if (inputs.deductions.retirement401k > limits.retirement401k) {
    warnings.push({
      field: '401k',
      message: `401(k) contribution exceeds $${limits.retirement401k.toLocaleString()} limit`,
    });
  }

  const hsaLimit =
    inputs.personal.hsaType === 'family'
      ? limits.hsaFamily
      : limits.hsaIndividual;
  if (inputs.deductions.hsaContribution > hsaLimit) {
    warnings.push({
      field: 'hsa',
      message: `HSA contribution exceeds $${hsaLimit.toLocaleString()} limit`,
    });
  }

  if (inputs.deductions.iraContribution > limits.iraMax) {
    warnings.push({
      field: 'ira',
      message: `IRA contribution exceeds $${limits.iraMax.toLocaleString()} limit`,
    });
  }

  if (inputs.personal.age < 0 || inputs.personal.age > 120) {
    warnings.push({
      field: 'age',
      message: 'Please enter a valid age',
    });
  }

  // Spouse deduction validation (MFJ only)
  if (
    inputs.personal.filingStatus === 'marriedFilingJointly' &&
    inputs.spouseDeductions
  ) {
    const sd = inputs.spouseDeductions;

    if (sd.retirement401k > limits.retirement401k) {
      warnings.push({
        field: 'spouse-401k',
        message: `Spouse's 401(k) contribution exceeds $${limits.retirement401k.toLocaleString()} limit`,
      });
    }

    if (sd.hsaContribution > hsaLimit) {
      warnings.push({
        field: 'spouse-hsa',
        message: `Spouse's HSA contribution exceeds $${hsaLimit.toLocaleString()} limit`,
      });
    }

    if (sd.iraContribution > limits.iraMax) {
      warnings.push({
        field: 'spouse-ira',
        message: `Spouse's IRA contribution exceeds $${limits.iraMax.toLocaleString()} limit`,
      });
    }
  }

  return warnings;
}
