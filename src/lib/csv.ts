import type { TaxInputs } from '../types';
import { DEFAULT_TAX_INPUTS, DEFAULT_SPOUSE_INCOME, DEFAULT_SPOUSE_DEDUCTIONS, DEFAULT_WITHHOLDING } from '../hooks/useTaxInputs';

// ── CSV Row Definition ──────────────────────────────────────────────────────

interface CsvRow {
  category: string;
  field: string;
  value: string;
}

// ── Field mappings: internal key → human-readable label ─────────────────────

const PERSONAL_FIELDS: [string, string][] = [
  ['Filing Status', 'filingStatus'],
  ['Tax Year', 'taxYear'],
  ['Age', 'age'],
  ['Spouse Age', 'spouseAge'],
  ['Number of Children (under 17)', 'numberOfChildren'],
  ['State', 'state'],
  ['HSA Type', 'hsaType'],
];

const INCOME_FIELDS: [string, string][] = [
  ['Wages / Salary', 'wages'],
  ['Wage Pay Frequency', 'wagePayFrequency'],
  ['Self-Employment Income', 'selfEmploymentIncome'],
  ['Tips', 'tipsIncome'],
  ['Overtime', 'overtimeIncome'],
  ['Cash Bonus', 'bonusIncome'],
  ['RSU/Stock Bonus', 'rsuIncome'],
  ['Interest Income', 'interestIncome'],
  ['Qualified Dividends', 'qualifiedDividends'],
  ['Ordinary Dividends', 'ordinaryDividends'],
  ['Short-Term Capital Gains/Loss', 'shortTermCapitalGains'],
  ['Long-Term Capital Gains/Loss', 'longTermCapitalGains'],
  ['Rental Income', 'rentalIncome'],
  ['Other Income', 'otherIncome'],
];

const DEDUCTION_FIELDS: [string, string][] = [
  ['401(k) Contributions', 'retirement401k'],
  ['HSA Contributions', 'hsaContribution'],
  ['IRA Contributions', 'iraContribution'],
  ['Student Loan Interest', 'studentLoanInterest'],
  ['Auto Loan Interest (US-Made)', 'autoLoanInterestUSMade'],
  ['State & Local Taxes (SALT)', 'stateLocalTaxesPaid'],
  ['Mortgage Interest', 'mortgageInterest'],
  ['Charitable (Cash)', 'charitableCash'],
  ['Charitable (Non-Cash)', 'charitableNonCash'],
  ['Medical Expenses', 'medicalExpenses'],
  ['Compare Itemized vs Standard', 'useItemized'],
  ['Claim Tips Deduction', 'claimTipsDeduction'],
  ['Claim Overtime Deduction', 'claimOvertimeDeduction'],
];

const SPOUSE_DEDUCTION_FIELDS: [string, string][] = [
  ['401(k) Contributions', 'retirement401k'],
  ['HSA Contributions', 'hsaContribution'],
  ['IRA Contributions', 'iraContribution'],
  ['Student Loan Interest', 'studentLoanInterest'],
];

const CREDIT_FIELDS: [string, string][] = [
  ['Earned Income Credit', 'earnedIncomeCredit'],
  ['American Opportunity Credit', 'aocCredit'],
  ['Clean Vehicle Credit', 'energyVehicleCredit'],
  ['Lifetime Learning Credit', 'lifetimeLearningCredit'],
  ["Saver's Credit", 'saversCredit'],
  ['Dependent Care Credit', 'dependentCareCredit'],
  ['Foreign Tax Credit', 'foreignTaxCredit'],
  ['Adoption Credit', 'adoptionCredit'],
];

const WITHHOLDING_FIELDS: [string, string][] = [
  ['Pay Frequency', 'payFrequency'],
  ['Federal Per Paycheck', 'federalPerPaycheck'],
  ['State Per Paycheck', 'statePerPaycheck'],
  ['FICA Per Paycheck', 'ficaPerPaycheck'],
  ['Bonus Withholding %', 'bonusWithholdingPercent'],
  ['RSU Withholding %', 'rsuWithholdingPercent'],
];

// ── Helpers ─────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getField(obj: any, key: string): unknown {
  return obj[key];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function setField(obj: any, key: string, value: unknown): void {
  obj[key] = value;
}

// ── Export ───────────────────────────────────────────────────────────────────

function escapeCsvValue(val: string): string {
  if (val.includes(',') || val.includes('"') || val.includes('\n')) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

function addSection(
  rows: CsvRow[],
  category: string,
  fields: [string, string][],
  data: unknown,
): void {
  for (const [label, key] of fields) {
    const raw = getField(data, key);
    const value = raw === undefined || raw === null ? '' : String(raw);
    rows.push({ category, field: label, value });
  }
}

export function exportToCsv(inputs: TaxInputs): string {
  const rows: CsvRow[] = [];

  addSection(rows, 'Personal', PERSONAL_FIELDS, inputs.personal);
  addSection(rows, 'Income', INCOME_FIELDS, inputs.income);
  addSection(rows, 'Deductions', DEDUCTION_FIELDS, inputs.deductions);
  addSection(rows, 'Credits', CREDIT_FIELDS, inputs.credits);
  addSection(rows, 'Withholding', WITHHOLDING_FIELDS, inputs.withholding);

  // Spouse sections (only if MFJ)
  if (inputs.personal.filingStatus === 'marriedFilingJointly') {
    const si = inputs.spouseIncome ?? DEFAULT_SPOUSE_INCOME;
    addSection(rows, 'Spouse Income', INCOME_FIELDS, si);

    const sd = inputs.spouseDeductions ?? DEFAULT_SPOUSE_DEDUCTIONS;
    addSection(rows, 'Spouse Deductions', SPOUSE_DEDUCTION_FIELDS, sd);

    const sw = inputs.spouseWithholding ?? DEFAULT_WITHHOLDING;
    addSection(rows, 'Spouse Withholding', WITHHOLDING_FIELDS, sw);
  }

  const header = 'Category,Field,Value';
  const lines = rows.map(
    (r) => `${escapeCsvValue(r.category)},${escapeCsvValue(r.field)},${escapeCsvValue(r.value)}`,
  );

  return [header, ...lines].join('\n');
}

export function downloadCsv(inputs: TaxInputs): void {
  const csv = exportToCsv(inputs);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tax-inputs-${inputs.personal.taxYear}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ── Import ──────────────────────────────────────────────────────────────────

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

/** Build a reverse lookup: human-readable label → internal field key. */
function buildReverseLookup(fields: [string, string][]): Map<string, string> {
  const map = new Map<string, string>();
  for (const [label, key] of fields) {
    map.set(label.toLowerCase(), key);
  }
  return map;
}

const PERSONAL_LOOKUP = buildReverseLookup(PERSONAL_FIELDS);
const INCOME_LOOKUP = buildReverseLookup(INCOME_FIELDS);
const DEDUCTION_LOOKUP = buildReverseLookup(DEDUCTION_FIELDS);
const CREDIT_LOOKUP = buildReverseLookup(CREDIT_FIELDS);
const WITHHOLDING_LOOKUP = buildReverseLookup(WITHHOLDING_FIELDS);
const SPOUSE_DEDUCTION_LOOKUP = buildReverseLookup(SPOUSE_DEDUCTION_FIELDS);

function coerceValue(value: string, currentValue: unknown): unknown {
  if (typeof currentValue === 'boolean') {
    return value === 'true' || value === '1' || value === 'yes';
  }
  if (typeof currentValue === 'number') {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  }
  // string fields (filingStatus, state, hsaType, payFrequency, wagePayFrequency)
  return value;
}

function applyField(
  obj: unknown,
  lookup: Map<string, string>,
  fieldLabel: string,
  rawValue: string,
): void {
  const key = lookup.get(fieldLabel);
  if (!key) return;
  const current = getField(obj, key);
  setField(obj, key, coerceValue(rawValue, current));
}

export function parseCsvToInputs(csvText: string): TaxInputs {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    throw new Error('CSV file is empty or has no data rows.');
  }

  // Skip header row
  const dataLines = lines.slice(1);

  // Start from defaults so any missing fields have sane values
  const result: TaxInputs = JSON.parse(JSON.stringify(DEFAULT_TAX_INPUTS));
  let hasSpouseIncome = false;
  let hasSpouseDeductions = false;
  let hasSpouseWithholding = false;

  for (const line of dataLines) {
    const parts = parseCsvLine(line);
    if (parts.length < 3) continue;

    const category = (parts[0] ?? '').toLowerCase();
    const fieldLabel = (parts[1] ?? '').toLowerCase();
    const rawValue = parts[2] ?? '';

    switch (category) {
      case 'personal':
        applyField(result.personal, PERSONAL_LOOKUP, fieldLabel, rawValue);
        break;
      case 'income':
        applyField(result.income, INCOME_LOOKUP, fieldLabel, rawValue);
        break;
      case 'deductions':
        applyField(result.deductions, DEDUCTION_LOOKUP, fieldLabel, rawValue);
        break;
      case 'credits':
        applyField(result.credits, CREDIT_LOOKUP, fieldLabel, rawValue);
        break;
      case 'withholding':
        applyField(result.withholding, WITHHOLDING_LOOKUP, fieldLabel, rawValue);
        break;
      case 'spouse income':
        if (!hasSpouseIncome) {
          result.spouseIncome = { ...DEFAULT_SPOUSE_INCOME };
          hasSpouseIncome = true;
        }
        applyField(result.spouseIncome!, INCOME_LOOKUP, fieldLabel, rawValue);
        break;
      case 'spouse deductions':
        if (!hasSpouseDeductions) {
          result.spouseDeductions = { ...DEFAULT_SPOUSE_DEDUCTIONS };
          hasSpouseDeductions = true;
        }
        applyField(result.spouseDeductions!, SPOUSE_DEDUCTION_LOOKUP, fieldLabel, rawValue);
        break;
      case 'spouse withholding':
        if (!hasSpouseWithholding) {
          result.spouseWithholding = { ...DEFAULT_WITHHOLDING };
          hasSpouseWithholding = true;
        }
        applyField(result.spouseWithholding!, WITHHOLDING_LOOKUP, fieldLabel, rawValue);
        break;
    }
  }

  return result;
}
