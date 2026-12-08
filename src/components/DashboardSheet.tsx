import React from 'react';
import {
  ComputedEngine,
  ComputedBOQ,
  ComputedCostSummary,
  HealthCheckItem,
  ProjectInputs,
  ActiveTab,
} from '../types';
import { formatCurrency, formatNumber } from '../utils/calculations';
import { CheckCircle2, AlertTriangle, XCircle, Printer, ArrowUpRight } from 'lucide-react';

interface DashboardSheetProps {
  projectInputs: ProjectInputs;
  engine: ComputedEngine;
  boq: ComputedBOQ;
  costSummary: ComputedCostSummary;
  healthChecks: HealthCheckItem[];
  onNavigate: (tab: ActiveTab) => void;
}

export const DashboardSheet: React.FC<DashboardSheetProps> = ({
  projectInputs,
  engine,
  boq,
  costSummary,
  healthChecks,
  onNavigate,
}) => {
  const c = projectInputs.currencyCode;
  const errorCount = healthChecks.filter((h) => h.status === 'error').length;
  const warnCount = healthChecks.filter((h) => h.status === 'warn').length;

  const costLayers = [
    {
      label: 'Materials (BOQ)',
      amount: costSummary.totalMaterialCost,
      share: costSummary.shares.material,
      opacityClass: 'opacity-100',
    },
    {
      label: 'Underground Labour',
      amount: costSummary.labourCost,
      share: costSummary.shares.labour,
      opacityClass: 'opacity-80',
    },
    {
      label: 'Equipment & Haulage',
      amount: costSummary.equipmentCost,
      share: costSummary.shares.equipment,
      opacityClass: 'opacity-60',
    },
    {
      label: 'Site Operating',
      amount: costSummary.siteOperatingCost,
      share: costSummary.shares.siteOperating,
      opacityClass: 'opacity-40',
    },
    {
      label: 'Overhead, Contingency & Margin',
      amount:
        costSummary.overheadCost + costSummary.contingencyCost + costSummary.profitMarginCost,
      share: costSummary.shares.commercial,
      opacityClass: 'opacity-25',
    },
  ];

  // Key Material Procurement Summary (6 headline materials)
  const keyProcurement = [
    {
      label: 'Commercial Explosives',
      qty: engine.totals.explosiveQtyKg,
      unit: 'kg',
      decimals: 0,
    },
    {
      label: 'Detonators',
      qty: engine.totals.detonatorsQty,
      unit: 'pcs',
      decimals: 0,
    },
    {
      label: 'Wet-Mix Shotcrete',
      qty: engine.totals.shotcreteVolume,
      unit: 'm³',
      decimals: 0,
    },
    {
      label: 'Grouted Rock Bolts',
      qty: engine.totals.rockBoltsQty,
      unit: 'pcs',
      decimals: 0,
    },
    {
      label: 'Steel Arch Ribs',
      qty: engine.totals.steelArchWeightTon,
      unit: 'ton',
      decimals: 1,
    },
    {
      label: 'Drill Bits & Rods',
      qty: engine.totals.drillBitsQty + engine.totals.drillRodsQty,
      unit: 'pcs',
      decimals: 0,
    },
  ];

  const maxDriver = costSummary.topCostDrivers[0]?.amount || 1;

  return (
    <div className="space-y-6 animate-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Sheet 09 · Executive Decision Dashboard
          </p>
          <h1 className="page-title text-[28px] font-semibold text-[var(--brand)] leading-tight mt-0.5">
            {projectInputs.projectName}
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-1">
            {projectInputs.projectCode} · {projectInputs.excavationMethod} · Estimate Date{' '}
            {projectInputs.baseDate}
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="no-print px-3.5 py-2 rounded-md text-xs font-medium bg-[var(--surface)] text-[var(--brand)] border border-[var(--border-strong)] hover:bg-[var(--brand-04)] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Printer className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Print Executive Summary</span>
        </button>
      </div>

      {/* 6 Top Executive KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="saas-card p-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Tunnel Length
          </div>
          <div className="kpi-value text-[28px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatNumber(engine.totalLength, 0)}
            <span className="text-sm font-normal text-[var(--muted)] ml-1">m</span>
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-1.5">
            Section {formatNumber(projectInputs.sectionArea, 0)} m²
          </div>
        </div>

        <div className="saas-card p-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Excavation Vol
          </div>
          <div className="kpi-value text-[28px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatNumber(engine.totals.actualExcavationVolume, 0)}
            <span className="text-sm font-normal text-[var(--muted)] ml-1">m³</span>
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-1.5">
            Loose {formatNumber(engine.totals.looseMuckVolume, 0)} m³
          </div>
        </div>

        <div className="saas-card p-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Blast Cycles
          </div>
          <div className="kpi-value text-[28px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatNumber(engine.totals.blastCycles, 0)}
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-1.5">
            Avg {formatNumber(engine.totals.weightedAvgCycleTimeHours, 1)} hr/cycle
          </div>
        </div>

        <div className="saas-card p-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Est. Duration
          </div>
          <div className="kpi-value text-[28px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatNumber(engine.totals.totalEstimatedMonths, 1)}
            <span className="text-sm font-normal text-[var(--muted)] ml-1">mos</span>
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-1.5">
            {formatNumber(engine.totals.avgAdvanceRateMPerDay, 2)} m/day avg
          </div>
        </div>

        <div className="saas-card p-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Total Estimate
          </div>
          <div className="kpi-value text-[26px] font-semibold text-[var(--accent)] mt-1 leading-none">
            {formatCurrency(costSummary.totalProjectPrice, c, 0)}
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-1.5">
            Direct {formatNumber(costSummary.shares.material + costSummary.shares.labour + costSummary.shares.equipment, 0)}%
          </div>
        </div>

        <div className="saas-card p-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Unit Economics
          </div>
          <div className="kpi-value text-[26px] font-semibold text-[var(--accent)] mt-1 leading-none">
            {formatCurrency(costSummary.costPerMeter, c, 0)}
            <span className="text-xs font-normal text-[var(--muted)] ml-0.5">/m</span>
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-1.5">
            {formatCurrency(costSummary.costPerCubicMeter, c, 2)} / m³
          </div>
        </div>
      </div>

      {/* Main 2-Column Executive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Columns: Cost Structure + Top 5 Cost Drivers */}
        <div className="lg:col-span-7 space-y-6">
          {/* Cost Structure Breakdown */}
          <div className="saas-card-static p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="section-title text-[19px] font-semibold text-[var(--brand)]">
                  Full-Scope Cost Structure Breakdown
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Proportional exposure across materials, crew, plant, site operations, and commercial layers.
                </p>
              </div>
              <button
                onClick={() => onNavigate('07_cost_summary')}
                className="no-print text-xs font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>Sheet 07</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Stacked Horizontal Bar */}
            <div className="w-full h-4 rounded-md overflow-hidden flex bg-[var(--brand-10)]">
              {costLayers.map((layer) => (
                <div
                  key={layer.label}
                  title={`${layer.label}: ${formatNumber(layer.share, 1)}%`}
                  className={`h-full bg-[var(--accent)] ${layer.opacityClass} border-r border-[var(--surface)] last:border-r-0`}
                  style={{ width: `${Math.max(0, layer.share)}%` }}
                />
              ))}
            </div>

            <div className="divide-y divide-[var(--border)]">
              {costLayers.map((layer) => (
                <div
                  key={layer.label}
                  className="py-2.5 flex items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-xs bg-[var(--accent)] shrink-0 ${layer.opacityClass}`}
                    />
                    <span className="font-medium text-[var(--brand)] truncate">{layer.label}</span>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 tabular-nums">
                    <span className="font-semibold text-[var(--brand)]">
                      {formatCurrency(layer.amount, c, 0)}
                    </span>
                    <span className="text-[var(--muted)] w-12 text-right">
                      {formatNumber(layer.share, 1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top 5 Cost Drivers */}
          <div className="saas-card-static p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="section-title text-[19px] font-semibold text-[var(--brand)]">
                  Top 5 Direct &amp; Operating Cost Drivers
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Highest-impact procurement, fleet, and crew items driving total bid exposure.
                </p>
              </div>
              <button
                onClick={() => onNavigate('08_scenario_analysis')}
                className="no-print text-xs font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>Stress Test</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3.5">
              {costSummary.topCostDrivers.map((d, idx) => (
                <div key={d.name} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0 truncate">
                      <span className="font-mono text-[11px] text-[var(--muted)] mr-2">
                        0{idx + 1}
                      </span>
                      <span className="font-medium text-[var(--brand)]">{d.name}</span>
                      <span className="text-[var(--muted)] ml-2">· {d.group}</span>
                    </div>
                    <div className="shrink-0 tabular-nums font-semibold text-[var(--brand)]">
                      {formatCurrency(d.amount, c, 0)}{' '}
                      <span className="font-normal text-[var(--muted)]">
                        ({formatNumber(d.shareOfTotal, 1)}%)
                      </span>
                    </div>
                  </div>
                  <div className="data-bar-track">
                    <div
                      className="data-bar-fill"
                      style={{ width: `${Math.min(100, (d.amount / maxDriver) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Core Material BOQ Summary + Model Health Check */}
        <div className="lg:col-span-5 space-y-6">
          {/* Core Material BOQ Procurement Summary */}
          <div className="saas-card-static p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="section-title text-[19px] font-semibold text-[var(--brand)]">
                  Core Material BOQ Summary
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Net engineering quantities across all active rock classes.
                </p>
              </div>
              <button
                onClick={() => onNavigate('05_material_boq')}
                className="no-print text-xs font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>Full BOQ</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[var(--border)]">
              {keyProcurement.map((item) => (
                <div key={item.label} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="text-[var(--brand-75)]">{item.label}</span>
                  <span className="font-semibold tabular-nums text-[var(--brand)]">
                    {formatNumber(item.qty, item.decimals)}{' '}
                    <span className="font-mono font-normal text-[var(--muted)]">{item.unit}</span>
                  </span>
                </div>
              ))}
              <div className="pt-3 flex items-center justify-between text-xs font-semibold">
                <span className="text-[var(--brand)]">Total Material BOQ Cost</span>
                <span className="tabular-nums text-[var(--accent)]">
                  {formatCurrency(boq.totalMaterialCost, c, 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Model Health Check Status Panel */}
          <div className="saas-card-static p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="section-title text-[19px] font-semibold text-[var(--brand)]">
                Model Health Check
              </h2>
              <span
                className={`status-pill ${
                  errorCount > 0
                    ? 'status-pill-danger'
                    : warnCount > 0
                      ? 'status-pill-neutral'
                      : 'status-pill-ok'
                }`}
              >
                {errorCount > 0
                  ? `${errorCount} Error(s)`
                  : warnCount > 0
                    ? `${warnCount} Warning(s)`
                    : 'ALL CHECKS PASSED'}
              </span>
            </div>

            <div className="divide-y divide-[var(--border)]">
              {healthChecks.map((chk) => (
                <div key={chk.id} className="py-2.5 flex items-start gap-2.5 text-xs">
                  {chk.status === 'pass' ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--ok)] shrink-0 mt-0.5" />
                  ) : chk.status === 'warn' ? (
                    <AlertTriangle className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--brand)]">{chk.label}</div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5 leading-snug">
                      {chk.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
