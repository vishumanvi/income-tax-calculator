import { useTaxContext } from '../../context/TaxContext';
import { formatCurrency, formatPercent } from '../../lib/formatters';

export function TotalBurdenSummary() {
  const { inputs, results } = useTaxContext();
  const { income } = inputs;

  const {
    totalTaxBurden,
    effectiveTotalRate,
    marginalFederalRate,
    afterTaxIncome,
    grossIncome,
    totalAboveTheLine,
    totalFederalIncomeTax,
    totalStateTax,
    totalFICA,
    federal,
  } = results;

  // ── Income categories ──────────────────────────────────────────────
  const wagesTotal =
    income.wages +
    income.tipsIncome +
    income.overtimeIncome +
    income.bonusIncome +
    income.rsuIncome +
    income.selfEmploymentIncome;

  const capitalGainsTotal =
    income.longTermCapitalGains +
    income.shortTermCapitalGains +
    income.qualifiedDividends;

  const otherTotal =
    income.interestIncome +
    income.ordinaryDividends +
    income.rentalIncome +
    income.otherIncome;

  // For MFJ, include spouse income in categories
  const si = inputs.spouseIncome;
  const spouseWages = si
    ? si.wages + si.tipsIncome + si.overtimeIncome + si.bonusIncome + si.rsuIncome + si.selfEmploymentIncome
    : 0;
  const spouseCapGains = si
    ? si.longTermCapitalGains + si.shortTermCapitalGains + si.qualifiedDividends
    : 0;
  const spouseOther = si
    ? si.interestIncome + si.ordinaryDividends + si.rentalIncome + si.otherIncome
    : 0;

  const isMFJ = inputs.personal.filingStatus === 'marriedFilingJointly';
  const totalWages = wagesTotal + (isMFJ ? spouseWages : 0);
  const totalCapGains = capitalGainsTotal + (isMFJ ? spouseCapGains : 0);
  const totalOther = otherTotal + (isMFJ ? spouseOther : 0);

  // ── Above-the-line item lines ──────────────────────────────────────
  const d = inputs.deductions;
  const aboveTheLineItems: { label: string; value: number }[] = [];
  if (d.retirement401k > 0) aboveTheLineItems.push({ label: '401(k)', value: d.retirement401k });
  if (d.hsaContribution > 0) aboveTheLineItems.push({ label: 'HSA', value: d.hsaContribution });
  if (d.iraContribution > 0) aboveTheLineItems.push({ label: 'IRA', value: d.iraContribution });
  if (d.studentLoanInterest > 0) aboveTheLineItems.push({ label: 'Student Loan Int.', value: d.studentLoanInterest });
  if (d.autoLoanInterestUSMade > 0) aboveTheLineItems.push({ label: 'Auto Loan Int.', value: d.autoLoanInterestUSMade });
  if (d.claimTipsDeduction && income.tipsIncome > 0) aboveTheLineItems.push({ label: 'Tips Deduction', value: income.tipsIncome });
  if (d.claimOvertimeDeduction && income.overtimeIncome > 0) aboveTheLineItems.push({ label: 'Overtime Deduction', value: income.overtimeIncome });

  // Spouse above-the-line (MFJ)
  const sd = inputs.spouseDeductions;
  if (isMFJ && sd) {
    if (sd.retirement401k > 0) aboveTheLineItems.push({ label: "Spouse 401(k)", value: sd.retirement401k });
    if (sd.hsaContribution > 0) aboveTheLineItems.push({ label: 'Spouse HSA', value: sd.hsaContribution });
    if (sd.iraContribution > 0) aboveTheLineItems.push({ label: 'Spouse IRA', value: sd.iraContribution });
    if (sd.studentLoanInterest > 0) aboveTheLineItems.push({ label: 'Spouse Student Loan', value: sd.studentLoanInterest });
  }

  // Tax split bar
  const federalPct = totalTaxBurden > 0 ? (totalFederalIncomeTax / totalTaxBurden) * 100 : 0;
  const statePct = totalTaxBurden > 0 ? (totalStateTax / totalTaxBurden) * 100 : 0;
  const ficaPct = totalTaxBurden > 0 ? (totalFICA / totalTaxBurden) * 100 : 0;

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      {/* ── Headline ────────────────────────────────────────────────── */}
      <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
        Total Tax Burden
      </h2>
      <p className="text-3xl font-bold text-gray-900 mt-1">
        {formatCurrency(totalTaxBurden)}
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
        <MiniStat label="Effective Rate" value={formatPercent(effectiveTotalRate)} />
        <MiniStat label="Marginal Rate" value={formatPercent(marginalFederalRate)} />
        <MiniStat label="After-Tax Income" value={formatCurrency(afterTaxIncome)} />
        <MiniStat label="Gross Income" value={formatCurrency(grossIncome)} />
      </div>

      {/* ── Income → Tax Waterfall ──────────────────────────────────── */}
      <div className="mt-6 border-t border-gray-200 pt-5 space-y-4 text-sm">

        {/* 1. Gross Income breakdown */}
        <Section title="Gross Income">
          {totalWages > 0 && <Row label="Wages & Employment" value={formatCurrency(totalWages)} />}
          {totalCapGains > 0 && <Row label="Capital Gains/Loss & Dividends" value={formatCurrency(totalCapGains)} />}
          {totalOther > 0 && <Row label="Other Income" value={formatCurrency(totalOther)} />}
          <TotalRow label="Total Gross Income" value={formatCurrency(grossIncome)} />
        </Section>

        {/* 2. Above-the-line deductions */}
        {totalAboveTheLine > 0 && (
          <Section title="Above-the-Line Deductions">
            {aboveTheLineItems.map((item) => (
              <Row key={item.label} label={item.label} value={`-${formatCurrency(item.value)}`} muted />
            ))}
            <TotalRow
              label="Total Above-the-Line"
              value={`-${formatCurrency(totalAboveTheLine)}`}
            />
          </Section>
        )}

        {/* 3. AGI */}
        <HighlightRow label="Adjusted Gross Income (AGI)" value={formatCurrency(federal.agi)} />

        {/* 4. Standard vs Itemized */}
        <Section title="Below-the-Line Deduction">
          <Row
            label="Standard Deduction"
            value={formatCurrency(federal.standardDeduction)}
            badge={!federal.usedItemized ? 'Used' : undefined}
          />
          <Row
            label="Itemized Deduction"
            value={formatCurrency(federal.itemizedDeduction)}
            badge={federal.usedItemized ? 'Used' : undefined}
          />
          <TotalRow
            label="Deduction Applied"
            value={`-${formatCurrency(federal.totalDeductions)}`}
          />
        </Section>

        {/* 5. Federal Taxable Income */}
        <HighlightRow
          label="Federal Taxable Income"
          value={formatCurrency(federal.taxableOrdinaryIncome)}
        />

        {/* 6. Taxes */}
        <Section title="Taxes">
          <Row label="Federal Income Tax" value={formatCurrency(totalFederalIncomeTax)} />
          <Row label={`State Tax (${results.state.stateCode})`} value={formatCurrency(totalStateTax)} />
          <Row label="FICA (SS + Medicare)" value={formatCurrency(totalFICA)} />
          {results.refundableCredits > 0 && (
            <Row label="Refundable Credits" value={`-${formatCurrency(results.refundableCredits)}`} muted />
          )}
          <TotalRow label="Total Tax Burden" value={formatCurrency(totalTaxBurden)} />
        </Section>
      </div>

      {/* ── Tax split bar ───────────────────────────────────────────── */}
      {totalTaxBurden > 0 && (
        <div className="mt-5">
          <div className="flex h-4 rounded-full overflow-hidden">
            <div
              className="bg-blue-500"
              style={{ width: `${Math.max(federalPct, 1)}%` }}
              title={`Federal: ${formatCurrency(totalFederalIncomeTax)}`}
            />
            <div
              className="bg-purple-500"
              style={{ width: `${Math.max(statePct, 1)}%` }}
              title={`State: ${formatCurrency(totalStateTax)}`}
            />
            <div
              className="bg-orange-500"
              style={{ width: `${Math.max(ficaPct, 1)}%` }}
              title={`FICA: ${formatCurrency(totalFICA)}`}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1.5">
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-2.5 rounded-sm bg-blue-500" />
              Federal {formatCurrency(totalFederalIncomeTax)}
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-2.5 rounded-sm bg-purple-500" />
              State {formatCurrency(totalStateTax)}
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-2.5 rounded-sm bg-orange-500" />
              FICA {formatCurrency(totalFICA)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-semibold text-gray-800">{value}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">
        {title}
      </p>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
  badge,
}: {
  label: string;
  value: string;
  muted?: boolean;
  badge?: string;
}) {
  return (
    <div className="flex justify-between">
      <span className={muted ? 'text-gray-500' : 'text-gray-700'}>{label}</span>
      <span className="flex items-center gap-2">
        <span className={muted ? 'text-gray-500' : 'text-gray-900'}>{value}</span>
        {badge && (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-green-100 text-green-700 leading-none">
            {badge}
          </span>
        )}
      </span>
    </div>
  );
}

function TotalRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between font-semibold text-gray-900 border-t border-gray-100 pt-1 mt-1">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function HighlightRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center rounded-lg bg-blue-50 border border-blue-200 px-3 py-2">
      <span className="font-medium text-blue-800">{label}</span>
      <span className="font-bold text-blue-900">{value}</span>
    </div>
  );
}
