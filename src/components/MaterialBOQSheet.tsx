import React, { useState } from 'react';
import { ComputedBOQ, ComputedEngine, MaterialCategory } from '../types';
import { formatCurrency, formatNumber } from '../utils/calculations';
import { exportBOQCsv } from '../utils/storage';
import { Download } from 'lucide-react';

interface MaterialBOQSheetProps {
  boq: ComputedBOQ;
  engine: ComputedEngine;
  currency: string;
}

const CATEGORIES: ('All' | MaterialCategory)[] = [
  'All',
  'Blasting',
  'Drilling',
  'Support',
  'Concrete',
];

export const MaterialBOQSheet: React.FC<MaterialBOQSheetProps> = ({
  boq,
  engine,
  currency,
}) => {
  const [selectedCat, setSelectedCat] = useState<'All' | MaterialCategory>('All');
  const [search, setSearch] = useState('');

  const filteredRows = boq.rows.filter((r) => {
    const matchesCat = selectedCat === 'All' || r.category === selectedCat;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.itemCode.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const filteredTotal = filteredRows.reduce((sum, r) => sum + r.totalAmount, 0);
  const filteredCostPerM = engine.totalLength > 0 ? filteredTotal / engine.totalLength : 0;

  return (
    <div className="space-y-6 animate-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Sheet 05 · Output Layer
          </p>
          <h1 className="page-title text-[28px] font-semibold text-[var(--brand)] leading-tight mt-0.5">
            Automated Material Bill of Quantities (BOQ)
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-1">
            Net takeoff quantities from Sheet 04 combined with Sheet 03 procurement wastage and unit rates.
          </p>
        </div>

        <button
          onClick={() => exportBOQCsv(boq.rows, currency)}
          className="px-3.5 py-2 rounded-md text-xs font-medium bg-[var(--brand)] text-[var(--surface)] hover:opacity-90 transition-opacity inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export BOQ CSV</span>
        </button>
      </div>

      {/* Category Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {(['Blasting', 'Drilling', 'Support', 'Concrete'] as MaterialCategory[]).map((cat) => {
          const val = boq.categoryTotals[cat] || 0;
          const pct = boq.totalMaterialCost > 0 ? (val / boq.totalMaterialCost) * 100 : 0;
          return (
            <div key={cat} className="saas-card p-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
                {cat} Materials
              </div>
              <div className="kpi-value text-[28px] font-semibold text-[var(--brand)] mt-1 leading-none">
                {formatCurrency(val, currency, 0)}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <div className="data-bar-track flex-1">
                  <div className="data-bar-fill" style={{ width: `${Math.min(100, pct)}%` }} />
                </div>
                <span className="text-[11px] tabular-nums text-[var(--muted)] font-medium">
                  {formatNumber(pct, 1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--brand-04)]">
          {CATEGORIES.map((cat) => {
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--surface)] text-[var(--accent)] shadow-xs font-semibold'
                    : 'text-[var(--muted)] hover:text-[var(--brand)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          aria-label="Filter BOQ items"
          placeholder="Search BOQ item or code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-md bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--brand)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] w-56"
        />
      </div>

      {/* Main BOQ Table */}
      <div className="saas-card-static overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-header-cell py-3 px-4">Item Code</th>
                <th className="table-header-cell py-3 px-3">Category</th>
                <th className="table-header-cell py-3 px-3 min-w-[220px]">BOQ Item Description</th>
                <th className="table-header-cell py-3 px-3 text-center">Unit</th>
                <th className="table-header-cell py-3 px-3 text-right">Net Qty</th>
                <th className="table-header-cell py-3 px-3 text-right">Wastage</th>
                <th className="table-header-cell py-3 px-3 text-right">Procurement Qty</th>
                <th className="table-header-cell py-3 px-3 text-right">Unit Rate</th>
                <th className="table-header-cell py-3 px-3 text-right">Total Amount</th>
                <th className="table-header-cell py-3 px-3 text-right">Cost / m</th>
                <th className="table-header-cell py-3 px-4 w-36">Share %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-xs text-[var(--muted)]">
                    No material items match your current filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.itemCode} className="hover:bg-[var(--brand-04)] transition-colors">
                    <td className="py-2.5 px-4 font-mono text-xs font-semibold text-[var(--brand)] whitespace-nowrap">
                      {row.itemCode}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-[var(--muted)]">{row.category}</td>
                    <td className="py-2.5 px-3 font-medium text-[var(--brand)]">
                      {row.description}
                      {row.missingRate && (
                        <span className="status-pill status-pill-danger ml-2">Missing Rate</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-xs text-[var(--muted)]">
                      {row.unit}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[var(--brand-75)]">
                      {formatNumber(row.netQuantity, row.unit === 'ton' || row.unit === 'm³' ? 1 : 0)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[var(--muted)]">
                      {formatNumber(row.wastageRate * 100, 1)}%
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[var(--brand)]">
                      {formatNumber(row.procurementQty, 0)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[var(--brand-75)]">
                      {formatCurrency(row.unitRate, currency, 2)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[var(--brand)]">
                      {formatCurrency(row.totalAmount, currency, 0)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[var(--brand-75)]">
                      {formatCurrency(row.costPerMeter, currency, 1)}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="data-bar-track flex-1">
                          <div
                            className="data-bar-fill"
                            style={{ width: `${Math.min(100, row.sharePercent)}%` }}
                          />
                        </div>
                        <span className="text-xs tabular-nums text-[var(--brand)] w-10 text-right">
                          {formatNumber(row.sharePercent, 1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="bg-[var(--brand-04)] font-semibold border-t border-[var(--border-strong)]">
                <td colSpan={8} className="py-3.5 px-4 text-[var(--brand)]">
                  {selectedCat === 'All'
                    ? 'Total Material BOQ Procurement Value'
                    : `Subtotal — ${selectedCat} Materials`}
                </td>
                <td className="py-3.5 px-3 text-right tabular-nums text-[var(--accent)]">
                  {formatCurrency(filteredTotal, currency, 0)}
                </td>
                <td className="py-3.5 px-3 text-right tabular-nums text-[var(--brand)]">
                  {formatCurrency(filteredCostPerM, currency, 1)}/m
                </td>
                <td className="py-3.5 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatNumber(
                    boq.totalMaterialCost > 0 ? (filteredTotal / boq.totalMaterialCost) * 100 : 0,
                    1
                  )}
                  %
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
