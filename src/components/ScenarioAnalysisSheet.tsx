import React, { useMemo, useState } from 'react';
import { TunnelProjectState, ScenarioPreset } from '../types';
import {
  computeScenarioComparisons,
  computePullVsCycleMatrix,
  computePriceVsOverbreakMarginMatrix,
  formatCurrency,
  formatNumber,
} from '../utils/calculations';

interface ScenarioAnalysisSheetProps {
  state: TunnelProjectState;
  onUpdateScenario: (
    key: 'adverse' | 'highEfficiency',
    updated: Partial<ScenarioPreset>
  ) => void;
}

export const ScenarioAnalysisSheet: React.FC<ScenarioAnalysisSheetProps> = ({
  state,
  onUpdateScenario,
}) => {
  const c = state.projectInputs.currencyCode;

  const comparisons = useMemo(() => computeScenarioComparisons(state), [state]);
  const matrix1 = useMemo(() => computePullVsCycleMatrix(state), [state]);
  const matrix2 = useMemo(() => computePriceVsOverbreakMarginMatrix(state), [state]);

  const [selectedCell1, setSelectedCell1] = useState<{ r: number; col: number }>({
    r: matrix1.baseRowIdx,
    col: matrix1.baseColIdx,
  });
  const [selectedCell2, setSelectedCell2] = useState<{ r: number; col: number }>({
    r: matrix2.baseRowIdx,
    col: matrix2.baseColIdx,
  });

  const baseCostPerM = matrix1.cells[matrix1.baseRowIdx][matrix1.baseColIdx];
  const activeCostPerM = matrix1.cells[selectedCell1.r][selectedCell1.col];
  const activeMarginPct = matrix2.cells[selectedCell2.r][selectedCell2.col];

  return (
    <div className="space-y-6 animate-view">
      {/* Header */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
          Sheet 08 · Sensitivity &amp; Risk Layer
        </p>
        <h1 className="page-title text-[28px] font-semibold text-[var(--brand)] leading-tight mt-0.5">
          Scenario Comparison &amp; Two-Way Sensitivity Analysis
        </h1>
        <p className="text-[13px] text-[var(--muted)] mt-1">
          Stress-test project duration, unit cost per meter, and fixed-price contract margin against geological uncertainty and material inflation.
        </p>
      </div>

      {/* 1. Three-Scenario Comparison Table */}
      <div className="saas-card-static overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border)]">
          <h2 className="section-title text-[19px] font-semibold text-[var(--brand)]">
            1. Three-Scenario Benchmark Comparison
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Live comparison across Base Case, Adverse Rock Case, and High Efficiency Case.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-header-cell py-3 px-6 min-w-[210px]">Scenario</th>
                <th className="table-header-cell py-3 px-3 text-right">Duration (mos)</th>
                <th className="table-header-cell py-3 px-4 text-right">Total Estimate</th>
                <th className="table-header-cell py-3 px-4 text-right">Variance vs Base</th>
                <th className="table-header-cell py-3 px-4 text-right">Cost / m</th>
                <th className="table-header-cell py-3 px-4 text-right">Cost / m³</th>
                <th className="table-header-cell py-3 px-4 text-right">Explosives (kg)</th>
                <th className="table-header-cell py-3 px-6 text-right">Shotcrete (m³)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {comparisons.map((row) => {
                const isBase = row.id === 'base';
                return (
                  <tr
                    key={row.id}
                    className={
                      isBase
                        ? 'bg-[var(--accent-06)] font-semibold'
                        : 'hover:bg-[var(--brand-04)] transition-colors'
                    }
                  >
                    <td className="py-3 px-6">
                      <div className="font-semibold text-[var(--brand)]">{row.name}</div>
                      <div className="text-[11px] font-normal text-[var(--muted)] mt-0.5">
                        {row.subtitle}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[var(--brand)]">
                      {formatNumber(row.durationMonths, 1)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)] font-semibold">
                      {formatCurrency(row.totalProjectPrice, c, 0)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[var(--brand-75)]">
                      {isBase ? (
                        <span className="status-pill status-pill-accent">Baseline</span>
                      ) : (
                        <span>
                          {row.priceDeltaVsBase >= 0 ? '+' : ''}
                          {formatCurrency(row.priceDeltaVsBase, c, 0)} (
                          {row.priceDeltaPct >= 0 ? '+' : ''}
                          {formatNumber(row.priceDeltaPct, 1)}%)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[var(--accent)] font-semibold">
                      {formatCurrency(row.costPerMeter, c, 0)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)]">
                      {formatCurrency(row.costPerCubicMeter, c, 2)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[var(--brand-75)]">
                      {formatNumber(row.explosiveQtyKg, 0)}
                    </td>
                    <td className="py-3 px-6 text-right tabular-nums text-[var(--brand-75)]">
                      {formatNumber(row.shotcreteVolume, 0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Editable Scenario Modifiers */}
        <div className="p-5 bg-[var(--surface-subtle)] border-t border-[var(--border)] grid grid-cols-1 lg:grid-cols-2 gap-4">
          {(['adverse', 'highEfficiency'] as const).map((key) => {
            const preset = state.scenarios[key];
            return (
              <div key={key} className="p-4 rounded-lg bg-[var(--surface)] shadow-2xs space-y-3">
                <div className="text-xs font-semibold uppercase tracking-[0.05em] text-[var(--brand)]">
                  Configure {preset.name} Multipliers
                </div>
                <div className="grid grid-cols-5 gap-2">
                  <div>
                    <label className="block text-[10px] text-[var(--muted)] mb-1">Pull ×</label>
                    <input
                      aria-label={`${preset.name} pull multiplier`}
                      type="number"
                      step="0.05"
                      min="0.5"
                      max="1.5"
                      value={preset.pullLengthMultiplier}
                      onChange={(e) =>
                        onUpdateScenario(key, {
                          pullLengthMultiplier: Math.max(0.5, parseFloat(e.target.value) || 1),
                        })
                      }
                      className="w-full editable-input text-right text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[var(--muted)] mb-1">Cycle ×</label>
                    <input
                      aria-label={`${preset.name} cycle time multiplier`}
                      type="number"
                      step="0.05"
                      min="0.5"
                      max="2.0"
                      value={preset.cycleTimeMultiplier}
                      onChange={(e) =>
                        onUpdateScenario(key, {
                          cycleTimeMultiplier: Math.max(0.5, parseFloat(e.target.value) || 1),
                        })
                      }
                      className="w-full editable-input text-right text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[var(--muted)] mb-1">OB Δ (%)</label>
                    <input
                      aria-label={`${preset.name} overbreak delta percent`}
                      type="number"
                      step="1"
                      value={Number((preset.overbreakDelta * 100).toFixed(1))}
                      onChange={(e) =>
                        onUpdateScenario(key, {
                          overbreakDelta: (parseFloat(e.target.value) || 0) / 100,
                        })
                      }
                      className="w-full editable-input text-right text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[var(--muted)] mb-1">Support ×</label>
                    <input
                      aria-label={`${preset.name} support multiplier`}
                      type="number"
                      step="0.05"
                      min="0.5"
                      max="2.0"
                      value={preset.supportMultiplier}
                      onChange={(e) =>
                        onUpdateScenario(key, {
                          supportMultiplier: Math.max(0.5, parseFloat(e.target.value) || 1),
                        })
                      }
                      className="w-full editable-input text-right text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[var(--muted)] mb-1">Mat Rate ×</label>
                    <input
                      aria-label={`${preset.name} material rate multiplier`}
                      type="number"
                      step="0.02"
                      min="0.5"
                      max="2.0"
                      value={preset.materialPriceMultiplier}
                      onChange={(e) =>
                        onUpdateScenario(key, {
                          materialPriceMultiplier: Math.max(0.5, parseFloat(e.target.value) || 1),
                        })
                      }
                      className="w-full editable-input text-right text-xs"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Two-Way Sensitivity Matrices */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Matrix 1: Pull Length vs Cycle Time -> Cost/m */}
        <div className="saas-card-static p-6 space-y-4">
          <div>
            <h2 className="section-title text-[18px] font-semibold text-[var(--brand)]">
              2. Sensitivity Matrix A: Pull Length vs. Cycle Time
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Output: Total Unit Cost per Meter ({c}/m). Click any cell to inspect variance against baseline.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center border-collapse">
              <thead>
                <tr>
                  <th className="table-header-cell py-2 px-2 text-left">Pull \ Cycle</th>
                  {matrix1.colHeaders.map((col) => (
                    <th key={col.label} className="table-header-cell py-2 px-2 text-right">
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {matrix1.rowHeaders.map((row, rIdx) => (
                  <tr key={row.label}>
                    <td className="py-2.5 px-2 text-left text-xs font-semibold text-[var(--brand)] bg-[var(--brand-04)] whitespace-nowrap">
                      {row.label}
                    </td>
                    {matrix1.cells[rIdx].map((val, cIdx) => {
                      const isBase = rIdx === matrix1.baseRowIdx && cIdx === matrix1.baseColIdx;
                      const isSelected = selectedCell1.r === rIdx && selectedCell1.col === cIdx;
                      return (
                        <td
                          key={cIdx}
                          onClick={() => setSelectedCell1({ r: rIdx, col: cIdx })}
                          className={`matrix-cell py-2.5 px-2 text-right tabular-nums text-xs border border-[var(--border)] ${
                            isSelected
                              ? 'bg-[var(--accent)] text-[var(--surface)] font-semibold'
                              : isBase
                                ? 'bg-[var(--accent-10)] text-[var(--accent)] font-semibold'
                                : 'bg-[var(--surface)] text-[var(--brand)]'
                          }`}
                        >
                          {formatCurrency(val, c, 0)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="insight-block text-xs text-[var(--brand-75)]">
            <strong className="text-[var(--brand)]">Selected Scenario:</strong>{' '}
            {matrix1.rowHeaders[selectedCell1.r].label} &amp;{' '}
            {matrix1.colHeaders[selectedCell1.col].label} yields{' '}
            <strong className="text-[var(--accent)] tabular-nums">
              {formatCurrency(activeCostPerM, c, 0)}/m
            </strong>{' '}
            ({activeCostPerM >= baseCostPerM ? '+' : ''}
            {formatCurrency(activeCostPerM - baseCostPerM, c, 0)}/m vs Base).
          </div>
        </div>

        {/* Matrix 2: Material Price vs Overbreak -> Effective Net Margin % */}
        <div className="saas-card-static p-6 space-y-4">
          <div>
            <h2 className="section-title text-[18px] font-semibold text-[var(--brand)]">
              3. Sensitivity Matrix B: Material Price vs. Overbreak
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Output: Realized Net Profit Margin (%) assuming Base Bid Price is contractually fixed. Margins &lt; 5% are flagged.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center border-collapse">
              <thead>
                <tr>
                  <th className="table-header-cell py-2 px-2 text-left">Mat \ OB</th>
                  {matrix2.colHeaders.map((col) => (
                    <th key={col.label} className="table-header-cell py-2 px-2 text-right">
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {matrix2.rowHeaders.map((row, rIdx) => (
                  <tr key={row.label}>
                    <td className="py-2.5 px-2 text-left text-xs font-semibold text-[var(--brand)] bg-[var(--brand-04)] whitespace-nowrap">
                      {row.label}
                    </td>
                    {matrix2.cells[rIdx].map((val, cIdx) => {
                      const isBase = rIdx === matrix2.baseRowIdx && cIdx === matrix2.baseColIdx;
                      const isSelected = selectedCell2.r === rIdx && selectedCell2.col === cIdx;
                      const isAtRisk = val < 5;
                      return (
                        <td
                          key={cIdx}
                          onClick={() => setSelectedCell2({ r: rIdx, col: cIdx })}
                          className={`matrix-cell py-2.5 px-2 text-right tabular-nums text-xs border border-[var(--border)] ${
                            isSelected
                              ? 'bg-[var(--accent)] text-[var(--surface)] font-semibold'
                              : isAtRisk
                                ? 'bg-[var(--danger-12)] text-[var(--danger)] font-semibold'
                                : isBase
                                  ? 'bg-[var(--accent-10)] text-[var(--accent)] font-semibold'
                                  : 'bg-[var(--surface)] text-[var(--brand)]'
                          }`}
                        >
                          {formatNumber(val, 1)}%
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={activeMarginPct < 5 ? 'anomaly-block text-xs' : 'insight-block text-xs text-[var(--brand-75)]'}>
            <strong className={activeMarginPct < 5 ? 'text-[var(--danger)]' : 'text-[var(--brand)]'}>
              Selected Commercial Exposure:
            </strong>{' '}
            At {matrix2.rowHeaders[selectedCell2.r].label} &amp;{' '}
            {matrix2.colHeaders[selectedCell2.col].label}, realized fixed-bid net margin shifts to{' '}
            <strong className="tabular-nums">{formatNumber(activeMarginPct, 1)}%</strong>
            {activeMarginPct < 5
              ? ' — margin erosion threshold breached; review contingency or escalation clauses.'
              : '.'}
          </div>
        </div>
      </div>
    </div>
  );
};
