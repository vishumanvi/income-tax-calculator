import { describe, it, expect } from 'vitest';
import { computeFICA } from '../../src/calc/fica';
import { FEDERAL_2026 } from '../../src/data/federal2026';

describe('computeFICA', () => {
  const ficaParams = FEDERAL_2026.fica;

  it('computes SS + Medicare for $100K wages', () => {
    // SS: $100K * 0.062 = $6,200
    // Medicare: $100K * 0.0145 = $1,450
    // Additional Medicare: $0 (under $200K)
    // Total: $7,650
    const result = computeFICA(100_000, 0, 'single', ficaParams);

    expect(result.socialSecurityTax).toBe(6_200);
    expect(result.medicareTax).toBe(1_450);
    expect(result.additionalMedicareTax).toBe(0);
    expect(result.totalFICA).toBe(7_650);
  });

  it('applies additional Medicare tax above $200K for single', () => {
    // SS: min($250K, $176,100) * 0.062 = $176,100 * 0.062 = $10,918.20
    // Medicare: $250K * 0.0145 = $3,625
    // Additional Medicare: ($250K - $200K) * 0.009 = $450
    // Total: $10,918.20 + $3,625 + $450 = $14,993.20
    const result = computeFICA(250_000, 0, 'single', ficaParams);

    expect(result.socialSecurityTax).toBe(10_918.20);
    expect(result.medicareTax).toBe(3_625);
    expect(result.additionalMedicareTax).toBe(450);
    expect(result.totalFICA).toBe(14_993.20);
  });

  it('caps SS tax at wage base ($176,100)', () => {
    // Wages $300K
    // SS: min($300K, $176,100) * 0.062 = $176,100 * 0.062 = $10,918.20
    // Medicare: $300K * 0.0145 = $4,350
    // Additional Medicare: ($300K - $200K) * 0.009 = $900
    // Total: $10,918.20 + $4,350 + $900 = $16,168.20
    const result = computeFICA(300_000, 0, 'single', ficaParams);

    expect(result.socialSecurityTax).toBe(10_918.20);
    expect(result.medicareTax).toBe(4_350);
    expect(result.additionalMedicareTax).toBe(900);
    expect(result.totalFICA).toBe(16_168.20);
  });

  it('uses $250K additional Medicare threshold for MFJ', () => {
    // $300K wages MFJ
    // Additional Medicare: ($300K - $250K) * 0.009 = $450
    const result = computeFICA(300_000, 0, 'marriedFilingJointly', ficaParams);

    expect(result.additionalMedicareTax).toBe(450);
  });

  it('computes $0 for $0 wages', () => {
    const result = computeFICA(0, 0, 'single', ficaParams);

    expect(result.socialSecurityTax).toBe(0);
    expect(result.medicareTax).toBe(0);
    expect(result.additionalMedicareTax).toBe(0);
    expect(result.totalFICA).toBe(0);
    expect(result.effectiveFICARate).toBe(0);
  });

  it('computes self-employment tax', () => {
    // $100K SE income, no wages
    // SE earnings = $100K * 0.9235 = $92,350
    // SE SS: min($92,350, $176,100 remaining) * 0.062 * 2 = $92,350 * 0.124 = $11,451.40
    // SE Medicare: $92,350 * 0.0145 * 2 = $92,350 * 0.029 = $2,678.15
    // Total: $11,451.40 + $2,678.15 = $14,129.55
    const result = computeFICA(0, 100_000, 'single', ficaParams);

    expect(result.socialSecurityTax).toBe(11_451.40);
    expect(result.medicareTax).toBe(2_678.15);
    expect(result.additionalMedicareTax).toBe(0);
    expect(result.totalFICA).toBe(14_129.55);
  });

  it('reduces SE SS room when wages already use some', () => {
    // $150K wages + $50K SE income
    // Employee SS: min($150K, $176,100) * 0.062 = $9,300
    // Employee Medicare: $150K * 0.0145 = $2,175
    // SE earnings: $50K * 0.9235 = $46,175
    // Remaining SS room: $176,100 - $150K = $26,100
    // SE SS: min($46,175, $26,100) * 0.062 * 2 = $26,100 * 0.124 = $3,236.40
    // SE Medicare: $46,175 * 0.0145 * 2 = $46,175 * 0.029 = $1,339.08 (rounded)
    const result = computeFICA(150_000, 50_000, 'single', ficaParams);

    expect(result.socialSecurityTax).toBe(9_300 + 3_236.40); // $12,536.40
    expect(result.medicareTax).toBeCloseTo(2_175 + 1_339.08, 0);
    expect(result.totalFICA).toBeGreaterThan(0);
  });

  it('computes effective FICA rate', () => {
    const result = computeFICA(100_000, 0, 'single', ficaParams);

    // Total FICA = $7,650, total wages = $100K
    // Rate = 7,650 / 100,000 = 0.0765
    expect(result.effectiveFICARate).toBe(0.0765);
  });
});
