export interface IncomeInputs {
  wages: number; // always stored as annual amount
  wagePayFrequency: PayFrequency;
  selfEmploymentIncome: number;
  tipsIncome: number;
  overtimeIncome: number;
  bonusIncome: number;
  rsuIncome: number;
  interestIncome: number;
  qualifiedDividends: number;
  ordinaryDividends: number;
  shortTermCapitalGains: number;
  longTermCapitalGains: number;
  rentalIncome: number;
  otherIncome: number;
}

export type PayFrequency = 'weekly' | 'biweekly' | 'semimonthly' | 'monthly' | 'annual';

export const PAY_FREQUENCY_MULTIPLIERS: Record<PayFrequency, number> = {
  weekly: 52,
  biweekly: 26,
  semimonthly: 24,
  monthly: 12,
  annual: 1,
};
