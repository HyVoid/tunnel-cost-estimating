import React from 'react';
import { ComputedEngine, HealthCheckItem, ROCK_CLASSES } from '../types';
import { formatNumber } from '../utils/calculations';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

interface DBCalcEngineSheetProps {
  engine: ComputedEngine;
  healthChecks: HealthCheckItem[];
}

interface MetricRow {
  label: string;
  unit: string;
  formulaHint: string;
  getSegVal: (rc: (typeof ROCK_CLASSES)[number]) => string;
  totalVal: string;
  highlight?: boolean;
  warnSeg?: (rc: (typeof ROCK_CLASSES)[number]) => boolean;
}

export const DBCalcEngineSheet: React.FC<DBCalcEngineSheetProps> = ({
  engine,
  healthChecks,
}) => {
  const s = engine.segments;
  const t = engine.totals;

  const sections: { title: string; rows: MetricRow[] }[] = [
    {
      title: '1. Excavation & Mucking Volumes',
      rows: [
        {
          label: 'Segment Length',
          unit: 'm',
          formulaHint: 'L_i',
          getSegVal: (rc) => formatNumber(s[rc].segmentLength, 0),
          totalVal: formatNumber(engine.totalLength, 0),
        },
        {
          label: 'Theoretical Excavation Volume',
          unit: 'm³',
          formulaHint: 'A × L_i',
          getSegVal: (rc) => formatNumber(s[rc].theoreticalVolume, 0),
          totalVal: formatNumber(t.theoreticalVolume, 0),
        },
        {
          label: 'Actual Excavation Volume (incl. Overbreak)',
          unit: 'm³',
          formulaHint: 'V_theo × (1 + r_ob)',
          getSegVal: (rc) => formatNumber(s[rc].actualExcavationVolume, 0),
          totalVal: formatNumber(t.actualExcavationVolume, 0),
          highlight: true,
        },
        {
          label: 'Loose Mucking Haulage Volume',
          unit: 'm³',
          formulaHint: 'V_exc × f_swell',
          getSegVal: (rc) => formatNumber(s[rc].looseMuckVolume, 0),
          totalVal: formatNumber(t.looseMuckVolume, 0),
        },
      ],
    },
    {
      title: '2. Blast Cycles, Drilling & Blasting Consumables',
      rows: [
        {
          label: 'Total Blast Cycles',
          unit: 'cycles',
          formulaHint: 'ROUNDUP(L_i / L_pull, 0)',
          getSegVal: (rc) => formatNumber(s[rc].blastCycles, 0),
          totalVal: formatNumber(t.blastCycles, 0),
          highlight: true,
        },
        {
          label: 'Total Blasthole Drilling',
          unit: 'm',
          formulaHint: 'N_holes × H_depth × N_cycles',
          getSegVal: (rc) => formatNumber(s[rc].totalDrillingMeters, 0),
          totalVal: formatNumber(t.totalDrillingMeters, 0),
        },
        {
          label: 'Drill Bits Consumed',
          unit: 'pcs',
          formulaHint: 'ROUNDUP(D_total / Life_bit, 0)',
          getSegVal: (rc) => formatNumber(s[rc].drillBitsQty, 0),
          totalVal: formatNumber(t.drillBitsQty, 0),
        },
        {
          label: 'Drill Rods Consumed',
          unit: 'pcs',
          formulaHint: 'ROUNDUP(D_total / Life_rod, 0)',
          getSegVal: (rc) => formatNumber(s[rc].drillRodsQty, 0),
          totalVal: formatNumber(t.drillRodsQty, 0),
        },
        {
          label: 'Explosives Quantity',
          unit: 'kg',
          formulaHint: 'By PF or Charge/Hole',
          getSegVal: (rc) => formatNumber(s[rc].explosiveQtyKg, 0),
          totalVal: formatNumber(t.explosiveQtyKg, 0),
          highlight: true,
        },
        {
          label: 'Implied Powder Factor (Sanity Check)',
          unit: 'kg/m³',
          formulaHint: 'Q_exp / V_exc',
          getSegVal: (rc) =>
            s[rc].segmentLength > 0 ? formatNumber(s[rc].impliedPowderFactor, 2) : '—',
          totalVal: formatNumber(t.avgPowderFactor, 2),
          warnSeg: (rc) =>
            s[rc].segmentLength > 0 &&
            (s[rc].impliedPowderFactor < 0.5 || s[rc].impliedPowderFactor > 3.5),
        },
        {
          label: 'Detonators Quantity',
          unit: 'pcs',
          formulaHint: 'ROUNDUP(N_holes × N_cycles × f_det)',
          getSegVal: (rc) => formatNumber(s[rc].detonatorsQty, 0),
          totalVal: formatNumber(t.detonatorsQty, 0),
        },
      ],
    },
    {
      title: '3. Ground Support & Lining Quantities',
      rows: [
        {
          label: 'Shotcrete Volume (incl. Rebound & OB)',
          unit: 'm³',
          formulaHint: 'P × t × L × (1+r_reb) × (1+r_ob)',
          getSegVal: (rc) => formatNumber(s[rc].shotcreteVolume, 1),
          totalVal: formatNumber(t.shotcreteVolume, 1),
          highlight: true,
        },
        {
          label: 'Rock Bolts Quantity',
          unit: 'pcs',
          formulaHint: 'N_ring × ROUNDUP(L_i / S_long, 0)',
          getSegVal: (rc) => formatNumber(s[rc].rockBoltsQty, 0),
          totalVal: formatNumber(t.rockBoltsQty, 0),
        },
        {
          label: 'Rock Bolts Total Length',
          unit: 'm',
          formulaHint: 'Q_bolts × L_bolt',
          getSegVal: (rc) => formatNumber(s[rc].rockBoltsTotalLength, 0),
          totalVal: formatNumber(t.rockBoltsTotalLength, 0),
        },
        {
          label: 'Welded Wire Mesh Area',
          unit: 'm²',
          formulaHint: 'P × L_i × r_cov × (1+r_lap)',
          getSegVal: (rc) => formatNumber(s[rc].wireMeshArea, 0),
          totalVal: formatNumber(t.wireMeshArea, 0),
        },
        {
          label: 'Steel Arch Sets',
          unit: 'sets',
          formulaHint: 'ROUNDUP(L_i / S_arch, 0)',
          getSegVal: (rc) => formatNumber(s[rc].steelArchSets, 0),
          totalVal: formatNumber(t.steelArchSets, 0),
        },
        {
          label: 'Steel Arch Weight',
          unit: 'ton',
          formulaHint: 'Sets × W_set / 1,000',
          getSegVal: (rc) => formatNumber(s[rc].steelArchWeightTon, 1),
          totalVal: formatNumber(t.steelArchWeightTon, 1),
          highlight: true,
        },
        {
          label: 'Secondary Lining Concrete',
          unit: 'm³',
          formulaHint: 'P × t_lining × L_i',
          getSegVal: (rc) => formatNumber(s[rc].secondaryLiningVolume, 1),
          totalVal: formatNumber(t.secondaryLiningVolume, 1),
        },
      ],
    },
    {
      title: '4. Cycle Schedule & Duration Derivation',
      rows: [
        {
          label: 'Total Cycle Time (incl. Delay)',
          unit: 'hr/cycle',
          formulaHint: 'Sum(Steps) × (1 + Delay)',
          getSegVal: (rc) => formatNumber(s[rc].totalCycleTimeHours, 2),
          totalVal: formatNumber(t.weightedAvgCycleTimeHours, 2),
        },
        {
          label: 'Total Cycle Working Hours',
          unit: 'hours',
          formulaHint: 'N_cycles × T_cycle',
          getSegVal: (rc) => formatNumber(s[rc].totalSegmentHours, 0),
          totalVal: formatNumber(t.totalWorkingHours, 0),
        },
        {
          label: 'Estimated Working Days',
          unit: 'days',
          formulaHint: 'T_total_hr / (Hrs/Day × Util)',
          getSegVal: (rc) => formatNumber(s[rc].estimatedWorkingDays, 1),
          totalVal: formatNumber(t.totalWorkingDays, 1),
          highlight: true,
        },
        {
          label: 'Expected Advance Rate',
          unit: 'm/day',
          formulaHint: 'L_i / Days',
          getSegVal: (rc) =>
            s[rc].segmentLength > 0 ? formatNumber(s[rc].expectedAdvanceRateMPerDay, 2) : '—',
          totalVal: formatNumber(t.avgAdvanceRateMPerDay, 2),
        },
        {
          label: 'Total Estimated Construction Duration',
          unit: 'months',
          formulaHint: 'Total Days / Days per Month',
          getSegVal: () => '—',
          totalVal: `${formatNumber(t.totalEstimatedMonths, 2)} mos`,
          highlight: true,
        },
      ],
    },
  ];

  const errorCount = healthChecks.filter((c) => c.status === 'error').length;
  const warnCount = healthChecks.filter((c) => c.status === 'warn').length;

  return (
    <div className="space-y-6 animate-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Sheet 04 · Calculation Engine (Read-Only Formulas)
          </p>
          <h1 className="page-title text-[28px] font-semibold text-[var(--brand)] leading-tight mt-0.5">
            Drill-and-Blast Quantity &amp; Schedule Engine
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-1">
            Formula-locked multi-rock-class computation engine translating geometry and assumptions into physical quantities and project duration.
          </p>
        </div>

        <span
          className={`status-pill ${
            errorCount > 0
              ? 'status-pill-danger'
              : warnCount > 0
                ? 'status-pill-neutral'
                : 'status-pill-ok'
          }`}
        >
          {errorCount > 0 ? (
            <>
              <XCircle className="w-3.5 h-3.5" />
              <span>{errorCount} Error(s) Detected</span>
            </>
          ) : warnCount > 0 ? (
            <>
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{warnCount} Engineering Warning(s)</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--ok)]" />
              <span>All Engine Checks Passed</span>
            </>
          )}
        </span>
      </div>

      {/* Inline Health Check Diagnostics (only expanded if warnings/errors exist, or compact strip) */}
      {(errorCount > 0 || warnCount > 0) && (
        <div className="anomaly-block space-y-1.5">
          <div className="text-xs font-semibold text-[var(--danger)]">
            Active Model Validation Alerts
          </div>
          {healthChecks
            .filter((c) => c.status !== 'pass')
            .map((c) => (
              <div key={c.id} className="text-xs text-[var(--brand)]">
                <strong>{c.label}:</strong> {c.detail}
              </div>
            ))}
        </div>
      )}

      {/* Calculation Engine Sections */}
      {sections.map((sec) => (
        <div key={sec.title} className="saas-card-static overflow-hidden">
          <div className="px-6 py-3.5 border-b border-[var(--border)]">
            <h2 className="section-title text-[18px] font-semibold text-[var(--brand)]">
              {sec.title}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="table-header-cell py-2.5 px-6 min-w-[230px]">Output Metric</th>
                  <th className="table-header-cell py-2.5 px-3 w-20">Unit</th>
                  <th className="table-header-cell py-2.5 px-3 hidden xl:table-cell">Formula</th>
                  {ROCK_CLASSES.map((rc) => (
                    <th key={rc} className="table-header-cell py-2.5 px-3 text-right">
                      Class {rc}
                    </th>
                  ))}
                  <th className="table-header-cell py-2.5 px-6 text-right bg-[var(--accent-06)]">
                    Project Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {sec.rows.map((row) => (
                  <tr
                    key={row.label}
                    className={
                      row.highlight
                        ? 'bg-[var(--brand-04)] font-semibold'
                        : 'hover:bg-[var(--brand-04)] transition-colors'
                    }
                  >
                    <td className="py-2.5 px-6 text-[var(--brand)]">{row.label}</td>
                    <td className="py-2.5 px-3 font-mono text-xs text-[var(--muted)]">
                      {row.unit}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[var(--muted)] hidden xl:table-cell">
                      {row.formulaHint}
                    </td>
                    {ROCK_CLASSES.map((rc) => {
                      const isWarn = row.warnSeg ? row.warnSeg(rc) : false;
                      return (
                        <td
                          key={rc}
                          className={`py-2.5 px-3 text-right tabular-nums ${
                            isWarn
                              ? 'text-[var(--danger)] font-semibold'
                              : s[rc].segmentLength === 0
                                ? 'text-[var(--muted)]'
                                : 'text-[var(--brand)]'
                          }`}
                        >
                          {row.getSegVal(rc)}
                        </td>
                      );
                    })}
                    <td
                      className={`py-2.5 px-6 text-right tabular-nums bg-[var(--accent-06)] ${
                        row.highlight
                          ? 'text-[var(--accent)] font-semibold'
                          : 'text-[var(--brand)] font-semibold'
                      }`}
                    >
                      {row.totalVal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
};
