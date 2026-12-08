import React from 'react';
import {
  ProjectInputs,
  ComputedEngine,
  ROCK_CLASSES,
  RockClassId,
  ExcavationMethod,
} from '../types';
import { formatNumber } from '../utils/calculations';

interface ProjectInputsSheetProps {
  inputs: ProjectInputs;
  engine: ComputedEngine;
  onChange: (updated: Partial<ProjectInputs>) => void;
}

const ROCK_CLASS_DESCRIPTIONS: Record<RockClassId, string> = {
  I: 'Very Good / Massive Hard Rock',
  II: 'Good Rock (Wide Joints)',
  III: 'Fair / Moderately Jointed Rock',
  IV: 'Poor / Fractured Rock Mass',
  V: 'Very Poor / Fault & Weak Zone',
};

export const ProjectInputsSheet: React.FC<ProjectInputsSheetProps> = ({
  inputs,
  engine,
  onChange,
}) => {
  const handleNumberChange = (field: keyof ProjectInputs, raw: string, isPercent = false) => {
    const num = parseFloat(raw);
    if (Number.isNaN(num)) {
      onChange({ [field]: 0 } as Partial<ProjectInputs>);
      return;
    }
    onChange({ [field]: isPercent ? num / 100 : num } as Partial<ProjectInputs>);
  };

  const handleSegmentLengthChange = (rc: RockClassId, raw: string) => {
    const val = Math.max(0, parseFloat(raw) || 0);
    onChange({
      segmentLengths: {
        ...inputs.segmentLengths,
        [rc]: val,
      },
    });
  };

  const hoursPerDay = inputs.hoursPerShift * inputs.shiftsPerDay;

  return (
    <div className="space-y-6 animate-view">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Sheet 01 · Input Layer
          </p>
          <h1 className="page-title text-[28px] font-semibold text-[var(--brand)] leading-tight mt-0.5">
            Project Inputs &amp; Geological Segmentation
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-1">
            Single source of truth for tunnel geometry, Rock Class I–V segment lengths, shift schedule, and commercial markups.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-[var(--muted)] shrink-0">
          <span>
            <span className="inline-block w-3 h-3 rounded-xs bg-[var(--input-bg)] border border-[var(--input-border)] align-middle mr-1.5" />
            Editable input
          </span>
          <span>
            <span className="inline-block w-3 h-3 rounded-xs bg-[var(--brand-04)] border border-[var(--border)] align-middle mr-1.5" />
            Formula output
          </span>
        </div>
      </div>

      {/* Top Derived KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Total Tunnel Length
          </div>
          <div className="kpi-value text-[32px] font-semibold text-[var(--accent)] mt-1 leading-none">
            {formatNumber(engine.totalLength, 0)}
            <span className="text-base font-normal text-[var(--muted)] ml-1">m</span>
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            Auto-summed from Classes I–V
          </div>
        </div>

        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Excavation Volume (w/ OB)
          </div>
          <div className="kpi-value text-[32px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatNumber(engine.totals.actualExcavationVolume, 0)}
            <span className="text-base font-normal text-[var(--muted)] ml-1">m³</span>
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            Weighted OB: {formatNumber(engine.totals.weightedOverbreakRate * 100, 1)}%
          </div>
        </div>

        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Effective Production
          </div>
          <div className="kpi-value text-[32px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatNumber(engine.effectiveHoursPerDay, 1)}
            <span className="text-base font-normal text-[var(--muted)] ml-1">hr/day</span>
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            {hoursPerDay} gross hrs × {formatNumber(inputs.equipmentUtilization * 100, 0)}% availability
          </div>
        </div>

        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Estimated Duration
          </div>
          <div className="kpi-value text-[32px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatNumber(engine.totals.totalEstimatedMonths, 1)}
            <span className="text-base font-normal text-[var(--muted)] ml-1">mos</span>
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            {formatNumber(engine.totals.totalWorkingDays, 0)} work days · {formatNumber(engine.totals.avgAdvanceRateMPerDay, 2)} m/day
          </div>
        </div>
      </div>

      {/* Main 2-Column Configuration Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Module 1: Project Identity & Geometry */}
        <div className="saas-card-static p-6 space-y-5">
          <div>
            <h2 className="section-title text-[19px] font-semibold text-[var(--brand)]">
              Project Metadata &amp; Tunnel Geometry
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Baseline identification, cross-section geometry, and excavation method.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="inp-project-name"
                className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand)] mb-1"
              >
                Project Name
              </label>
              <input
                id="inp-project-name"
                type="text"
                value={inputs.projectName}
                onChange={(e) => onChange({ projectName: e.target.value })}
                className="w-full editable-input"
              />
            </div>

            <div>
              <label
                htmlFor="inp-project-code"
                className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand)] mb-1"
              >
                Project Code
              </label>
              <input
                id="inp-project-code"
                type="text"
                value={inputs.projectCode}
                onChange={(e) => onChange({ projectCode: e.target.value })}
                className="w-full editable-input font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="inp-base-date"
                className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand)] mb-1"
              >
                Base Estimate Date
              </label>
              <input
                id="inp-base-date"
                type="date"
                value={inputs.baseDate}
                onChange={(e) => onChange({ baseDate: e.target.value })}
                className="w-full editable-input"
              />
            </div>

            <div>
              <label
                htmlFor="inp-currency"
                className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand)] mb-1"
              >
                Currency Symbol
              </label>
              <select
                id="inp-currency"
                value={inputs.currencyCode}
                onChange={(e) => onChange({ currencyCode: e.target.value })}
                className="w-full editable-input cursor-pointer"
              >
                <option value="$">$ (USD)</option>
                <option value="€">€ (EUR)</option>
                <option value="£">£ (GBP)</option>
                <option value="A$">A$ (AUD)</option>
                <option value="C$">C$ (CAD)</option>
                <option value="CHF ">CHF</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="inp-method"
                className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand)] mb-1"
              >
                Excavation Method
              </label>
              <select
                id="inp-method"
                value={inputs.excavationMethod}
                onChange={(e) =>
                  onChange({ excavationMethod: e.target.value as ExcavationMethod })
                }
                className="w-full editable-input cursor-pointer"
              >
                <option value="Full Face">Full Face</option>
                <option value="Heading & Bench">Heading &amp; Bench</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="inp-area"
                className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand)] mb-1"
              >
                Design Section Area A (m²)
              </label>
              <input
                id="inp-area"
                type="number"
                step="0.5"
                min="1"
                value={inputs.sectionArea}
                onChange={(e) => handleNumberChange('sectionArea', e.target.value)}
                className="w-full editable-input text-right"
              />
            </div>

            <div>
              <label
                htmlFor="inp-perimeter"
                className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand)] mb-1"
              >
                Lined Perimeter P (m)
              </label>
              <input
                id="inp-perimeter"
                type="number"
                step="0.5"
                min="1"
                value={inputs.linedPerimeter}
                onChange={(e) => handleNumberChange('linedPerimeter', e.target.value)}
                className="w-full editable-input text-right"
              />
            </div>
          </div>
        </div>

        {/* Module 2: Shift Schedule & Commercial Parameters */}
        <div className="saas-card-static p-6 space-y-5">
          <div>
            <h2 className="section-title text-[19px] font-semibold text-[var(--brand)]">
              Shift Organization &amp; Commercial Markups
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Drives duration-based equipment/labour costs and three-layer tender pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="inp-hrs-shift"
                className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand)] mb-1"
              >
                Working Hours / Shift
              </label>
              <input
                id="inp-hrs-shift"
                type="number"
                step="0.5"
                min="4"
                max="12"
                value={inputs.hoursPerShift}
                onChange={(e) => handleNumberChange('hoursPerShift', e.target.value)}
                className="w-full editable-input text-right"
              />
            </div>

            <div>
              <label
                htmlFor="inp-shifts-day"
                className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand)] mb-1"
              >
                Shifts / Day
              </label>
              <input
                id="inp-shifts-day"
                type="number"
                step="1"
                min="1"
                max="3"
                value={inputs.shiftsPerDay}
                onChange={(e) => handleNumberChange('shiftsPerDay', e.target.value)}
                className="w-full editable-input text-right"
              />
            </div>

            <div>
              <label
                htmlFor="inp-days-month"
                className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand)] mb-1"
              >
                Working Days / Month
              </label>
              <input
                id="inp-days-month"
                type="number"
                step="1"
                min="15"
                max="31"
                value={inputs.workingDaysPerMonth}
                onChange={(e) => handleNumberChange('workingDaysPerMonth', e.target.value)}
                className="w-full editable-input text-right"
              />
            </div>

            <div>
              <label
                htmlFor="inp-util"
                className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--brand)] mb-1"
              >
                Equipment Availability (%)
              </label>
              <input
                id="inp-util"
                type="number"
                step="1"
                min="40"
                max="100"
                value={Number((inputs.equipmentUtilization * 100).toFixed(1))}
                onChange={(e) => handleNumberChange('equipmentUtilization', e.target.value, true)}
                className="w-full editable-input text-right"
              />
            </div>

            <div className="sm:col-span-2 pt-3 border-t border-[var(--border)]">
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] mb-3">
                Commercial Markups (Applied in Sheet 07 Cost Summary)
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="inp-oh"
                    className="block text-[11px] font-semibold text-[var(--brand)] mb-1"
                  >
                    Overhead (%)
                  </label>
                  <input
                    id="inp-oh"
                    type="number"
                    step="0.5"
                    min="0"
                    value={Number((inputs.overheadRate * 100).toFixed(2))}
                    onChange={(e) => handleNumberChange('overheadRate', e.target.value, true)}
                    className="w-full editable-input text-right"
                  />
                </div>
                <div>
                  <label
                    htmlFor="inp-cont"
                    className="block text-[11px] font-semibold text-[var(--brand)] mb-1"
                  >
                    Contingency (%)
                  </label>
                  <input
                    id="inp-cont"
                    type="number"
                    step="0.5"
                    min="0"
                    value={Number((inputs.contingencyRate * 100).toFixed(2))}
                    onChange={(e) => handleNumberChange('contingencyRate', e.target.value, true)}
                    className="w-full editable-input text-right"
                  />
                </div>
                <div>
                  <label
                    htmlFor="inp-margin"
                    className="block text-[11px] font-semibold text-[var(--brand)] mb-1"
                  >
                    Profit Margin (%)
                  </label>
                  <input
                    id="inp-margin"
                    type="number"
                    step="0.5"
                    min="0"
                    value={Number((inputs.profitMarginRate * 100).toFixed(2))}
                    onChange={(e) => handleNumberChange('profitMarginRate', e.target.value, true)}
                    className="w-full editable-input text-right"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Module 3: Geological Segmentation Table (Rock Class I - V) */}
      <div className="saas-card-static overflow-hidden">
        <div className="p-6 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="section-title text-[19px] font-semibold text-[var(--brand)]">
              Geological Segmentation Matrix (Rock Classes I – V)
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Allocate tunnel length by rock mass class. For uniform geology, enter the full length in a single class and set others to 0.
            </p>
          </div>
          {engine.totalLength <= 0 && (
            <span className="status-pill status-pill-danger">
              Total length must exceed 0 m
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-header-cell py-3 px-6">Rock Class</th>
                <th className="table-header-cell py-3 px-4">Geological Profile</th>
                <th className="table-header-cell py-3 px-4 text-right">Segment Length (m)</th>
                <th className="table-header-cell py-3 px-4 w-44">Length Share</th>
                <th className="table-header-cell py-3 px-4 text-right">Blast Cycles</th>
                <th className="table-header-cell py-3 px-4 text-right">Excavation Vol (m³)</th>
                <th className="table-header-cell py-3 px-6 text-right">Est. Work Days</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {ROCK_CLASSES.map((rc) => {
                const seg = engine.segments[rc];
                const share = engine.totalLength > 0 ? (seg.segmentLength / engine.totalLength) * 100 : 0;
                return (
                  <tr
                    key={rc}
                    className="hover:bg-[var(--brand-04)] transition-colors"
                  >
                    <td className="py-3 px-6 font-semibold text-[var(--brand)] whitespace-nowrap">
                      Class {rc}
                    </td>
                    <td className="py-3 px-4 text-[var(--brand-75)]">
                      {ROCK_CLASS_DESCRIPTIONS[rc]}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <input
                        aria-label={`Rock Class ${rc} length in meters`}
                        type="number"
                        step="10"
                        min="0"
                        value={inputs.segmentLengths[rc]}
                        onChange={(e) => handleSegmentLengthChange(rc, e.target.value)}
                        className="w-28 editable-input text-right"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="data-bar-track flex-1">
                          <div
                            className="data-bar-fill"
                            style={{ width: `${Math.min(100, share)}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium tabular-nums text-[var(--brand)] w-11 text-right">
                          {formatNumber(share, 1)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)]">
                      {formatNumber(seg.blastCycles, 0)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)]">
                      {formatNumber(seg.actualExcavationVolume, 0)}
                    </td>
                    <td className="py-3 px-6 text-right tabular-nums text-[var(--brand)]">
                      {formatNumber(seg.estimatedWorkingDays, 1)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-[var(--brand-04)] font-semibold border-t border-[var(--border-strong)]">
                <td className="py-3.5 px-6 text-[var(--brand)]" colSpan={2}>
                  Project Total (Auto-Summed Across Zones)
                </td>
                <td className="py-3.5 px-4 text-right tabular-nums text-[var(--accent)]">
                  {formatNumber(engine.totalLength, 0)} m
                </td>
                <td className="py-3.5 px-4 text-right tabular-nums text-[var(--brand)]">
                  100.0%
                </td>
                <td className="py-3.5 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatNumber(engine.totals.blastCycles, 0)}
                </td>
                <td className="py-3.5 px-4 text-right tabular-nums text-[var(--brand)]">
                  {formatNumber(engine.totals.actualExcavationVolume, 0)}
                </td>
                <td className="py-3.5 px-6 text-right tabular-nums text-[var(--brand)]">
                  {formatNumber(engine.totals.totalWorkingDays, 1)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Insight Block */}
      <div className="insight-block text-xs text-[var(--brand-75)] leading-relaxed">
        <strong className="text-[var(--brand)] font-semibold">Modeling Principle: </strong>
        Separating the tunnel alignment into Rock Classes I–V prevents uniform-average distortion. Shorter pull lengths and heavier support in Classes IV–V automatically extend project duration and increase duration-driven equipment, labour, and site operating costs downstream.
      </div>
    </div>
  );
};
