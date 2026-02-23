import { useMemo } from 'react';
import type { TaxInputs, FullTaxProjection } from '../types';
import { computeFullTaxProjection } from '../calc';

export function useTaxCalculation(inputs: TaxInputs): FullTaxProjection {
  // Serialize inputs so useMemo sees a stable dependency.
  // The calc engine is fast and synchronous, so no debounce needed.
  const inputsJson = JSON.stringify(inputs);

  return useMemo(
    () => computeFullTaxProjection(JSON.parse(inputsJson) as TaxInputs),
    [inputsJson],
  );
}
