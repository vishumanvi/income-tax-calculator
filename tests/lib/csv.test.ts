import { describe, it, expect } from 'vitest';
import { exportToCsv, parseCsvToInputs } from '../../src/lib/csv';
import type { TaxInputs } from '../../src/types';
import { DEFAULT_TAX_INPUTS } from '../../src/hooks/useTaxInputs';

function buildInputs(overrides: Partial<{
  personal: Partial<TaxInputs['personal']>;
  income: Partial<TaxInputs['income']>;
  deductions: Partial<TaxInputs['deductions']>;
  credits: Partial<TaxInputs['credits']>;
  withholding: Partial<TaxInputs['withholding']>;
}> = {}): TaxInputs {
  return {
    ...DEFAULT_TAX_INPUTS,
    personal: { ...DEFAULT_TAX_INPUTS.personal, ...overrides.personal },
    income: { ...DEFAULT_TAX_INPUTS.income, ...overrides.income },
    deductions: { ...DEFAULT_TAX_INPUTS.deductions, ...overrides.deductions },
    credits: { ...DEFAULT_TAX_INPUTS.credits, ...overrides.credits },
    withholding: { ...DEFAULT_TAX_INPUTS.withholding, ...overrides.withholding },
  };
}

describe('CSV Export/Import', () => {
  it('round-trips default inputs', () => {
    const csv = exportToCsv(DEFAULT_TAX_INPUTS);
    const imported = parseCsvToInputs(csv);

    expect(imported.personal).toEqual(DEFAULT_TAX_INPUTS.personal);
    expect(imported.income).toEqual(DEFAULT_TAX_INPUTS.income);
    expect(imported.deductions).toEqual(DEFAULT_TAX_INPUTS.deductions);
    expect(imported.credits).toEqual(DEFAULT_TAX_INPUTS.credits);
    expect(imported.withholding).toEqual(DEFAULT_TAX_INPUTS.withholding);
  });

  it('round-trips numeric income fields', () => {
    const inputs = buildInputs({
      income: {
        wages: 150_000,
        bonusIncome: 25_000,
        rsuIncome: 50_000,
        longTermCapitalGains: 10_000,
        shortTermCapitalGains: 5_000,
      },
    });

    const csv = exportToCsv(inputs);
    const imported = parseCsvToInputs(csv);

    expect(imported.income.wages).toBe(150_000);
    expect(imported.income.bonusIncome).toBe(25_000);
    expect(imported.income.rsuIncome).toBe(50_000);
    expect(imported.income.longTermCapitalGains).toBe(10_000);
    expect(imported.income.shortTermCapitalGains).toBe(5_000);
  });

  it('round-trips personal string fields', () => {
    const inputs = buildInputs({
      personal: {
        filingStatus: 'marriedFilingSeparately',
        state: 'NY',
        hsaType: 'family',
        age: 45,
        numberOfChildren: 3,
      },
    });

    const csv = exportToCsv(inputs);
    const imported = parseCsvToInputs(csv);

    expect(imported.personal.filingStatus).toBe('marriedFilingSeparately');
    expect(imported.personal.state).toBe('NY');
    expect(imported.personal.hsaType).toBe('family');
    expect(imported.personal.age).toBe(45);
    expect(imported.personal.numberOfChildren).toBe(3);
  });

  it('round-trips boolean deduction fields', () => {
    const inputs = buildInputs({
      deductions: {
        useItemized: true,
        claimTipsDeduction: true,
        claimOvertimeDeduction: false,
        stateLocalTaxesPaid: 20_000,
        mortgageInterest: 15_000,
      },
    });

    const csv = exportToCsv(inputs);
    const imported = parseCsvToInputs(csv);

    expect(imported.deductions.useItemized).toBe(true);
    expect(imported.deductions.claimTipsDeduction).toBe(true);
    expect(imported.deductions.claimOvertimeDeduction).toBe(false);
    expect(imported.deductions.stateLocalTaxesPaid).toBe(20_000);
    expect(imported.deductions.mortgageInterest).toBe(15_000);
  });

  it('round-trips wage pay frequency', () => {
    const inputs = buildInputs({
      income: { wages: 130_000, wagePayFrequency: 'biweekly' },
    });

    const csv = exportToCsv(inputs);
    const imported = parseCsvToInputs(csv);

    expect(imported.income.wages).toBe(130_000);
    expect(imported.income.wagePayFrequency).toBe('biweekly');
  });

  it('round-trips withholding fields', () => {
    const inputs = buildInputs({
      withholding: {
        payFrequency: 'monthly',
        federalPerPaycheck: 2_000,
        statePerPaycheck: 800,
        ficaPerPaycheck: 1_200,
        bonusWithholdingPercent: 22,
        rsuWithholdingPercent: 37,
      },
    });

    const csv = exportToCsv(inputs);
    const imported = parseCsvToInputs(csv);

    expect(imported.withholding.payFrequency).toBe('monthly');
    expect(imported.withholding.federalPerPaycheck).toBe(2_000);
    expect(imported.withholding.statePerPaycheck).toBe(800);
    expect(imported.withholding.ficaPerPaycheck).toBe(1_200);
    expect(imported.withholding.bonusWithholdingPercent).toBe(22);
    expect(imported.withholding.rsuWithholdingPercent).toBe(37);
  });

  it('round-trips MFJ with spouse data', () => {
    const inputs: TaxInputs = {
      ...DEFAULT_TAX_INPUTS,
      personal: { ...DEFAULT_TAX_INPUTS.personal, filingStatus: 'marriedFilingJointly' },
      spouseIncome: {
        ...DEFAULT_TAX_INPUTS.income,
        wages: 80_000,
        wagePayFrequency: 'monthly',
      },
      spouseDeductions: {
        retirement401k: 10_000,
        hsaContribution: 3_000,
        iraContribution: 0,
        studentLoanInterest: 2_500,
      },
      spouseWithholding: {
        payFrequency: 'biweekly',
        federalPerPaycheck: 500,
        statePerPaycheck: 200,
        ficaPerPaycheck: 300,
        bonusWithholdingPercent: 0,
        rsuWithholdingPercent: 0,
      },
    };

    const csv = exportToCsv(inputs);
    const imported = parseCsvToInputs(csv);

    expect(imported.spouseIncome!.wages).toBe(80_000);
    expect(imported.spouseIncome!.wagePayFrequency).toBe('monthly');
    expect(imported.spouseDeductions!.retirement401k).toBe(10_000);
    expect(imported.spouseDeductions!.hsaContribution).toBe(3_000);
    expect(imported.spouseDeductions!.studentLoanInterest).toBe(2_500);
    expect(imported.spouseWithholding!.federalPerPaycheck).toBe(500);
    expect(imported.spouseWithholding!.payFrequency).toBe('biweekly');
  });

  it('does not include spouse sections for single filer', () => {
    const inputs = buildInputs({ personal: { filingStatus: 'single' } });
    const csv = exportToCsv(inputs);

    expect(csv).not.toContain('Spouse Income');
    expect(csv).not.toContain('Spouse Deductions');
    expect(csv).not.toContain('Spouse Withholding');
  });

  it('produces correct CSV header', () => {
    const csv = exportToCsv(DEFAULT_TAX_INPUTS);
    const firstLine = csv.split('\n')[0];
    expect(firstLine).toBe('Category,Field,Value');
  });

  it('fills defaults for missing fields on import', () => {
    const csv = [
      'Category,Field,Value',
      'Personal,Filing Status,single',
      'Personal,Tax Year,2026',
      'Personal,State,TX',
      'Income,Wages / Salary,75000',
    ].join('\n');

    const imported = parseCsvToInputs(csv);

    expect(imported.personal.filingStatus).toBe('single');
    expect(imported.personal.state).toBe('TX');
    expect(imported.income.wages).toBe(75_000);
    // Missing fields get defaults
    expect(imported.personal.age).toBe(30);
    expect(imported.income.bonusIncome).toBe(0);
    expect(imported.deductions.retirement401k).toBe(0);
    expect(imported.credits.earnedIncomeCredit).toBe(0);
  });

  it('throws on empty CSV', () => {
    expect(() => parseCsvToInputs('')).toThrow('CSV file is empty');
    expect(() => parseCsvToInputs('Category,Field,Value')).toThrow('CSV file is empty');
  });

  it('handles quoted CSV values with commas', () => {
    const csv = [
      'Category,Field,Value',
      'Personal,Filing Status,marriedFilingJointly',
      'Personal,"Number of Children (under 17)",2',
    ].join('\n');

    const imported = parseCsvToInputs(csv);
    expect(imported.personal.filingStatus).toBe('marriedFilingJointly');
    expect(imported.personal.numberOfChildren).toBe(2);
  });
});
