import React from 'react';
import { ComputedCostSummary, ComputedEngine, ProjectInputs } from '../types';
import { formatCurrency, formatNumber } from '../utils/calculations';

interface CostSummarySheetProps {
  costSummary: ComputedCostSummary;
  engine: ComputedEngine;
  projectInputs: ProjectInputs;
  onUpdateInputs: (updated: Partial<ProjectInputs>) => void;
}

export const CostSummarySheet: React.FC<CostSummarySheetProps> = ({
  costSummary,
  engine,
  projectInputs,
  onUpdateInputs,
}) => {
  const c = projectInputs.currencyCode;
  const totalLen = Math.max(1, engine.totalLength);
  const totalVol = Math.max(1, engine.totals.actualExcavationVolume);
  const grandTotal = Math.max(1, costSummary.totalProjectPrice);

  const perM = (val: number) => val / totalLen;
  const perM3 = (val: number) => val / totalVol;
  const pct = (val: number) => (val / grandTotal) * 100;

  const updateRate = (field: 'overheadRate' | 'contingencyRate' | 'profitMarginRate', raw: string) => {
    const val = Math.max(0, (parseFloat(raw) || 0) / 100);
    onUpdateInputs({ [field]: val });
  };

  return (
    <div className="space-y-6 animate-view">
      {/* Header */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
          Sheet 07 · Commercial Output Layer
        </p>
        <h1 className="page-title text-[28px] font-semibold text-[var(--brand)] leading-tight mt-0.5">
          Three-Layer Project Cost Summary &amp; Unit Economics
        </h1>
        <p className="text-[13px] text-[var(--muted)] mt-1">
          International tunneling cost structure separating Direct Construction Cost, Site Operating Cost, and Commercial Risk &amp; Margin layers.
        </p>
      </div>

      {/* Headline KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Total Project Estimate
          </div>
          <div className="kpi-value text-[32px] font-semibold text-[var(--accent)] mt-1 leading-none">
            {formatCurrency(costSummary.totalProjectPrice, c, 0)}
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            Direct + Site Ops + Commercial Layers
          </div>
        </div>

        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Unit Cost per Linear Meter
          </div>
          <div className="kpi-value text-[32px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatCurrency(costSummary.costPerMeter, c, 0)}
            <span className="text-base font-normal text-[var(--muted)] ml-1">/m</span>
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            Across {formatNumber(engine.totalLength, 0)} m total tunnel
          </div>
        </div>

        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Unit Cost per Excavated m³
          </div>
          <div className="kpi-value text-[32px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatCurrency(costSummary.costPerCubicMeter, c, 2)}
            <span className="text-base font-normal text-[var(--muted)] ml-1">/m³</span>
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            Across {formatNumber(engine.totals.actualExcavationVolume, 0)} m³ excavated
          </div>
        </div>

        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Direct Construction Cost
          </div>
          <div className="kpi-value text-[32px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatCurrency(costSummary.directCostSubtotal, c, 0)}
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            {formatNumber(pct(costSummary.directCostSubtotal), 1)}% of total bid estimate
          </div>
        </div>
      </div>

      {/* Main Three-Layer Cost Summary Table */}
      <div className="saas-card-static overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h2 className="section-title text-[19px] font-semibold text-[var(--brand)]">
            Consolidated Cost Breakdown &amp; Commercial Waterfall
          </h2>
          <span className="status-pill status-pill-ok">
            Reconciliation Diff: {costSummary.reconciliationDiff.toFixed(2)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-header-cell py-3 px-6 min-w-[260px]">Cost Layer &amp; Line Item</th>
                <th className="table-header-cell py-3 px-3">Source / Basis</th>
                <th className="table-header-cell py-3 px-4 text-right">Total Amount ({c})</th>
                <th className="table-header-cell py-3 px-4 text-right">Cost / m</th>
                <th className="table-header-cell py-3 px-4 text-right">Cost / m³</th>
                <th className="table-header-cell py-3 px-6 w-40">Share (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {/* Layer 1 Header */}
              <tr className="bg-[var(--brand-04)]">
                <td colSpan={6} className="py-2 px-6 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--brand)]">
                  Layer I · Direct Construction Cost
                </td>
              </tr>
              {[
                {
                  label: '1. Blasting & Drilling Consumables',
                  source: 'Sheet 05 (Blasting + Drilling)',
                  amount: costSummary.blastingDrillingCost,
                },
                {
                  label: '2. Ground Support & Concrete Materials',
                  source: 'Sheet 05 (Support + Concrete)',
                  amount: costSummary.supportConcreteCost,
                },
                {
                  label: '3. Underground Crew Labour Cost',
                  source: 'Sheet 06 Module B',
                  amount: costSummary.labourCost,
                },
                {
                  label: '4. Heavy Equipment & Haulage Fleet Cost',
                  source: 'Sheet 06 Module A',
                  amount: costSummary.equipmentCost,
                },
              ].map((item) => (
                <tr key={item.label} className="hover:bg-[var(--brand-04)]">
                  <td className="py-2.5 px-6 pl-8 text-[var(--brand)]">{item.label}</td>
                  <td className="py-2.5 px-3 text-xs text-[var(--muted)]">{item.source}</td>
                  <td className="py-2.5 px-4 text-right tabular-nums font-medium text-[var(--brand)]">
                    {formatCurrency(item.amount, c, 0)}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                    {formatCurrency(perM(item.amount), c, 1)}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                    {formatCurrency(perM3(item.amount), c, 2)}
                  </td>
                  <td className="py-2.5 px-6">
                    <div className="flex items-center gap-2">
                      <div className="data-bar-track flex-1">
                        <div className="data-bar-fill" style={{ width: `${Math.min(100, pct(item.amount))}%` }} />
                      </div>
                      <span className="text-xs tabular-nums text-[var(--brand)] w-11 text-right">
                        {formatNumber(pct(item.amount), 1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
              <tr className="bg-[var(--surface-subtle)] font-semibold">
                <td className="py-3 px-6 text-[var(--brand)]">Subtotal Direct Cost</td>
                <td className="py-3 px-3 text-xs text-[var(--muted)] font-normal">SUM(Direct Items)</td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatCurrency(costSummary.directCostSubtotal, c, 0)}
                </td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatCurrency(perM(costSummary.directCostSubtotal), c, 1)}
                </td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatCurrency(perM3(costSummary.directCostSubtotal), c, 2)}
                </td>
                <td className="py-3 px-6 text-right tabular-nums text-[var(--brand)]">
                  {formatNumber(pct(costSummary.directCostSubtotal), 1)}%
                </td>
              </tr>

              {/* Layer 2 */}
              <tr className="bg-[var(--brand-04)]">
                <td colSpan={6} className="py-2 px-6 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--brand)]">
                  Layer II · Site Operating &amp; General Running Cost
                </td>
              </tr>
              <tr className="hover:bg-[var(--brand-04)]">
                <td className="py-2.5 px-6 pl-8 text-[var(--brand)]">
                  Ventilation Power, Dewatering, Lighting, Security &amp; Camp
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--muted)]">
                  Sheet 03 Table D × Duration / Length
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums font-medium text-[var(--brand)]">
                  {formatCurrency(costSummary.siteOperatingCost, c, 0)}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                  {formatCurrency(perM(costSummary.siteOperatingCost), c, 1)}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                  {formatCurrency(perM3(costSummary.siteOperatingCost), c, 2)}
                </td>
                <td className="py-2.5 px-6">
                  <div className="flex items-center gap-2">
                    <div className="data-bar-track flex-1">
                      <div
                        className="data-bar-fill"
                        style={{ width: `${Math.min(100, pct(costSummary.siteOperatingCost))}%` }}
                      />
                    </div>
                    <span className="text-xs tabular-nums text-[var(--brand)] w-11 text-right">
                      {formatNumber(pct(costSummary.siteOperatingCost), 1)}%
                    </span>
                  </div>
                </td>
              </tr>
              <tr className="bg-[var(--surface-subtle)] font-semibold">
                <td className="py-3 px-6 text-[var(--brand)]">Total Field Construction Cost</td>
                <td className="py-3 px-3 text-xs text-[var(--muted)] font-normal">Direct + Site Operating</td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatCurrency(costSummary.totalConstructionCost, c, 0)}
                </td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatCurrency(perM(costSummary.totalConstructionCost), c, 1)}
                </td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatCurrency(perM3(costSummary.totalConstructionCost), c, 2)}
                </td>
                <td className="py-3 px-6 text-right tabular-nums text-[var(--brand)]">
                  {formatNumber(pct(costSummary.totalConstructionCost), 1)}%
                </td>
              </tr>

              {/* Layer 3 */}
              <tr className="bg-[var(--brand-04)]">
                <td colSpan={6} className="py-2 px-6 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--brand)]">
                  Layer III · Commercial Overhead, Risk Contingency &amp; Profit Margin
                </td>
              </tr>
              <tr className="hover:bg-[var(--brand-04)]">
                <td className="py-2.5 px-6 pl-8 text-[var(--brand)]">1. Corporate &amp; Site Overhead</td>
                <td className="py-2.5 px-3">
                  <div className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
                    <input
                      aria-label="Corporate Overhead Percent"
                      type="number"
                      step="0.5"
                      min="0"
                      value={Number((projectInputs.overheadRate * 100).toFixed(2))}
                      onChange={(e) => updateRate('overheadRate', e.target.value)}
                      className="w-20 editable-input text-right text-xs"
                    />
                    <span>% of Field Cost</span>
                  </div>
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatCurrency(costSummary.overheadCost, c, 0)}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                  {formatCurrency(perM(costSummary.overheadCost), c, 1)}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                  {formatCurrency(perM3(costSummary.overheadCost), c, 2)}
                </td>
                <td className="py-2.5 px-6 text-right tabular-nums text-[var(--brand)]">
                  {formatNumber(pct(costSummary.overheadCost), 1)}%
                </td>
              </tr>
              <tr className="hover:bg-[var(--brand-04)]">
                <td className="py-2.5 px-6 pl-8 text-[var(--brand)]">2. Geological Risk &amp; Contingency</td>
                <td className="py-2.5 px-3">
                  <div className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
                    <input
                      aria-label="Contingency Percent"
                      type="number"
                      step="0.5"
                      min="0"
                      value={Number((projectInputs.contingencyRate * 100).toFixed(2))}
                      onChange={(e) => updateRate('contingencyRate', e.target.value)}
                      className="w-20 editable-input text-right text-xs"
                    />
                    <span>% of Field Cost</span>
                  </div>
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatCurrency(costSummary.contingencyCost, c, 0)}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                  {formatCurrency(perM(costSummary.contingencyCost), c, 1)}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                  {formatCurrency(perM3(costSummary.contingencyCost), c, 2)}
                </td>
                <td className="py-2.5 px-6 text-right tabular-nums text-[var(--brand)]">
                  {formatNumber(pct(costSummary.contingencyCost), 1)}%
                </td>
              </tr>
              <tr className="hover:bg-[var(--brand-04)]">
                <td className="py-2.5 px-6 pl-8 text-[var(--brand)]">3. Contractor Target Profit Margin</td>
                <td className="py-2.5 px-3">
                  <div className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
                    <input
                      aria-label="Profit Margin Percent"
                      type="number"
                      step="0.5"
                      min="0"
                      value={Number((projectInputs.profitMarginRate * 100).toFixed(2))}
                      onChange={(e) => updateRate('profitMarginRate', e.target.value)}
                      className="w-20 editable-input text-right text-xs"
                    />
                    <span>% on Cost+OH+Cont</span>
                  </div>
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatCurrency(costSummary.profitMarginCost, c, 0)}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                  {formatCurrency(perM(costSummary.profitMarginCost), c, 1)}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                  {formatCurrency(perM3(costSummary.profitMarginCost), c, 2)}
                </td>
                <td className="py-2.5 px-6 text-right tabular-nums text-[var(--brand)]">
                  {formatNumber(pct(costSummary.profitMarginCost), 1)}%
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-[var(--brand)] text-[var(--surface)] font-semibold">
                <td className="py-4 px-6 text-sm" colSpan={2}>
                  Total Project Price / Tender Estimate
                </td>
                <td className="py-4 px-4 text-right tabular-nums text-base">
                  {formatCurrency(costSummary.totalProjectPrice, c, 0)}
                </td>
                <td className="py-4 px-4 text-right tabular-nums">
                  {formatCurrency(costSummary.costPerMeter, c, 0)}/m
                </td>
                <td className="py-4 px-4 text-right tabular-nums">
                  {formatCurrency(costSummary.costPerCubicMeter, c, 2)}/m³
                </td>
                <td className="py-4 px-6 text-right tabular-nums">100.0%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Site Operating Line-Item Detail */}
      <div className="saas-card-static overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border)]">
          <h2 className="section-title text-[18px] font-semibold text-[var(--brand)]">
            Site Operating Cost Schedule (Layer II Detail)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-header-cell py-2.5 px-6">Op Code</th>
                <th className="table-header-cell py-2.5 px-4">Item Description</th>
                <th className="table-header-cell py-2.5 px-4">Basis</th>
                <th className="table-header-cell py-2.5 px-4 text-right">Driver Qty</th>
                <th className="table-header-cell py-2.5 px-4 text-right">Unit Rate</th>
                <th className="table-header-cell py-2.5 px-6 text-right">Extended Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {costSummary.siteOperatingRows.map((row) => (
                <tr key={row.opCode} className="hover:bg-[var(--brand-04)]">
                  <td className="py-2.5 px-6 font-mono text-xs font-semibold text-[var(--brand)]">
                    {row.opCode}
                  </td>
                  <td className="py-2.5 px-4 text-[var(--brand)]">{row.item}</td>
                  <td className="py-2.5 px-4 text-xs text-[var(--muted)]">{row.unit}</td>
                  <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                    {formatNumber(row.quantity, row.unit === 'Per m' ? 0 : 2)}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums text-[var(--brand-75)]">
                    {formatCurrency(row.unitRate, c, 0)}
                  </td>
                  <td className="py-2.5 px-6 text-right tabular-nums font-semibold text-[var(--brand)]">
                    {formatCurrency(row.totalCost, c, 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
