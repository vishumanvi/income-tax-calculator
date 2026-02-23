export interface CreditInputs {
  // Refundable
  earnedIncomeCredit: number;
  aocCredit: number; // full amount; engine splits 60/40
  energyVehicleCredit: number;

  // Nonrefundable
  lifetimeLearningCredit: number;
  saversCredit: number;
  dependentCareCredit: number;
  foreignTaxCredit: number;
  adoptionCredit: number;
}
