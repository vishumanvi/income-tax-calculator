import { createContext, useContext, type ReactNode } from 'react';
import type { TaxInputs, FullTaxProjection } from '../types';
import { useTaxInputs, type TaxAction } from '../hooks/useTaxInputs';
import { useTaxCalculation } from '../hooks/useTaxCalculation';

// ── Context shape ───────────────────────────────────────────────────────────

interface TaxContextValue {
  inputs: TaxInputs;
  dispatch: React.Dispatch<TaxAction>;
  results: FullTaxProjection;
}

const TaxContext = createContext<TaxContextValue | null>(null);

// ── Provider ────────────────────────────────────────────────────────────────

interface TaxProviderProps {
  children: ReactNode;
  initialInputs?: TaxInputs;
}

export function TaxProvider({ children, initialInputs }: TaxProviderProps) {
  const { inputs, dispatch } = useTaxInputs(initialInputs);
  const results = useTaxCalculation(inputs);

  return (
    <TaxContext.Provider value={{ inputs, dispatch, results }}>
      {children}
    </TaxContext.Provider>
  );
}

// ── Consumer hook ───────────────────────────────────────────────────────────

export function useTaxContext(): TaxContextValue {
  const context = useContext(TaxContext);
  if (!context) {
    throw new Error('useTaxContext must be used within a <TaxProvider>');
  }
  return context;
}
