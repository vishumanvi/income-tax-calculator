import { useState } from 'react';
import { TaxProvider } from './context/TaxContext';
import { Header, Footer, Container, TabNavigation } from './components/layout';
import { PersonalInfoStep, IncomeStep, CapitalGainsStep, DeductionsStep, CreditsStep, WithholdingStep } from './components/inputs';
import { ResultsDashboard } from './components/results';
import { ErrorBoundary, ValidationWarnings, DataActions } from './components/common';

const TABS = [
  { id: 'personal', label: 'Personal' },
  { id: 'income', label: 'Income' },
  { id: 'capitalGains', label: 'Capital Gains/Loss' },
  { id: 'deductions', label: 'Deductions' },
  { id: 'credits', label: 'Credits' },
  { id: 'withholding', label: 'Withholding' },
];

function TaxApp() {
  const [activeTab, setActiveTab] = useState('personal');
  const [showResultsMobile, setShowResultsMobile] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      {/* Disclaimer */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-sm text-amber-800">
        For estimation purposes only. Not tax advice. Consult a qualified tax professional.
      </div>

      <Container>
        <div className="py-6 lg:flex lg:gap-6">
          {/* Left: Input Form */}
          <div className="lg:w-[45%] flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <TabNavigation
                tabs={TABS}
                activeTab={activeTab}
                onTabChange={setActiveTab}
              />
              <div className="px-4 sm:px-6 pt-3 pb-1 border-b border-gray-100 flex justify-end">
                <DataActions />
              </div>
              <div className="p-4 sm:p-6">
                {activeTab === 'personal' && <PersonalInfoStep />}
                {activeTab === 'income' && <IncomeStep />}
                {activeTab === 'capitalGains' && <CapitalGainsStep />}
                {activeTab === 'deductions' && <DeductionsStep />}
                {activeTab === 'credits' && <CreditsStep />}
                {activeTab === 'withholding' && <WithholdingStep />}
                <ValidationWarnings />
              </div>
            </div>
          </div>

          {/* Right: Results (desktop always visible, mobile toggled) */}
          <div
            className={`lg:w-[55%] lg:block mt-6 lg:mt-0 ${
              showResultsMobile ? 'block' : 'hidden'
            }`}
          >
            <div className="lg:sticky lg:top-4">
              <ResultsDashboard />
            </div>
          </div>
        </div>
      </Container>

      {/* Mobile floating button */}
      <button
        type="button"
        className="lg:hidden fixed bottom-6 right-6 bg-blue-600 text-white rounded-full px-6 py-3 shadow-lg hover:bg-blue-700 transition-colors z-50 font-medium"
        onClick={() => setShowResultsMobile((prev) => !prev)}
      >
        {showResultsMobile ? 'Edit Inputs' : 'View Results'}
      </button>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <TaxProvider>
        <TaxApp />
      </TaxProvider>
    </ErrorBoundary>
  );
}

export default App;
