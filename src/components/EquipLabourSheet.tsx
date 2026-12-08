import React from 'react';
import {
  ComputedEquipLabour,
  ComputedEngine,
  EquipmentScheduleItem,
  LabourScheduleItem,
  CycleActivityDriver,
} from '../types';
import { formatCurrency, formatNumber } from '../utils/calculations';

interface EquipLabourSheetProps {
  equipLabour: ComputedEquipLabour;
  engine: ComputedEngine;
  currency: string;
  onUpdateEquipSchedule: (equipCode: string, updated: Partial<EquipmentScheduleItem>) => void;
  onUpdateLabourSchedule: (roleCode: string, updated: Partial<LabourScheduleItem>) => void;
}

export const EquipLabourSheet: React.FC<EquipLabourSheetProps> = ({
  equipLabour,
  engine,
  currency,
  onUpdateEquipSchedule,
  onUpdateLabourSchedule,
}) => {
  return (
    <div className="space-y-6 animate-view">
      {/* Header */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
          Sheet 06 · Resource Costing Layer
        </p>
        <h1 className="page-title text-[28px] font-semibold text-[var(--brand)] leading-tight mt-0.5">
          Equipment Fleet &amp; Underground Crew Schedule
        </h1>
        <p className="text-[13px] text-[var(--muted)] mt-1">
          Dual-driver resource allocation: cycle-driven plant hours follow blast rounds while duration-driven plant and shift crews track total project schedule.
        </p>
      </div>

      {/* Resource KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Cycle-Driven Plant
          </div>
          <div className="kpi-value text-[28px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatCurrency(equipLabour.cycleEquipmentCost, currency, 0)}
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            Jumbo, LHD, Trucks, Shotcrete Rig
          </div>
        </div>

        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Duration-Driven Plant
          </div>
          <div className="kpi-value text-[28px] font-semibold text-[var(--brand)] mt-1 leading-none">
            {formatCurrency(equipLabour.durationEquipmentCost, currency, 0)}
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            Ventilation, Pumps, Portal Power ({formatNumber(engine.totals.totalEstimatedMonths, 1)} mos)
          </div>
        </div>

        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Total Equipment Cost
          </div>
          <div className="kpi-value text-[28px] font-semibold text-[var(--accent)] mt-1 leading-none">
            {formatCurrency(equipLabour.totalEquipmentCost, currency, 0)}
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            {formatNumber(equipLabour.totalEquipmentHours, 0)} est. machine hours
          </div>
        </div>

        <div className="saas-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Total Crew Labour Cost
          </div>
          <div className="kpi-value text-[28px] font-semibold text-[var(--accent)] mt-1 leading-none">
            {formatCurrency(equipLabour.totalLabourCost, currency, 0)}
          </div>
          <div className="text-[11px] text-[var(--muted)] mt-2">
            {equipLabour.totalHeadcount} total headcount across shifts
          </div>
        </div>
      </div>

      {/* Module A: Equipment Schedule */}
      <div className="saas-card-static overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="section-title text-[18px] font-semibold text-[var(--brand)]">
              Module A · Equipment Fleet &amp; Operating Cost Schedule
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              All-in rates are dynamically looked up from Sheet 03 Table B by equipment code.
            </p>
          </div>
          <span className="text-xs text-[var(--muted)] tabular-nums">
            Total Cycles: <strong className="text-[var(--brand)]">{formatNumber(engine.totals.blastCycles, 0)}</strong> · Est. Duration:{' '}
            <strong className="text-[var(--brand)]">{formatNumber(engine.totals.totalEstimatedMonths, 2)} mos</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-header-cell py-3 px-4">Code</th>
                <th className="table-header-cell py-3 px-3 min-w-[200px]">Equipment Name</th>
                <th className="table-header-cell py-3 px-3">Driver Type</th>
                <th className="table-header-cell py-3 px-3">Activity Mapping</th>
                <th className="table-header-cell py-3 px-3 text-right">Fleet Qty</th>
                <th className="table-header-cell py-3 px-3 text-right">Required Units</th>
                <th className="table-header-cell py-3 px-3 text-right">All-In Rate</th>
                <th className="table-header-cell py-3 px-3 text-right">Total Cost</th>
                <th className="table-header-cell py-3 px-4 w-32">Share %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {equipLabour.equipmentRows.map((row) => {
                const share =
                  equipLabour.totalEquipmentCost > 0
                    ? (row.totalCost / equipLabour.totalEquipmentCost) * 100
                    : 0;
                return (
                  <tr key={row.equipCode} className="hover:bg-[var(--brand-04)] transition-colors">
                    <td className="py-2.5 px-4 font-mono text-xs font-semibold text-[var(--brand)] whitespace-nowrap">
                      {row.equipCode}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[var(--brand)]">
                      {row.equipmentName}
                      <span className="block text-[11px] font-normal text-[var(--muted)]">
                        {row.ownershipType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-[var(--brand-75)] whitespace-nowrap">
                      {row.costDriver}
                    </td>
                    <td className="py-2.5 px-3">
                      {row.costDriver === 'Cycle-Driven' ? (
                        <select
                          aria-label={`Cycle activity for ${row.equipCode}`}
                          value={row.cycleActivity}
                          onChange={(e) =>
                            onUpdateEquipSchedule(row.equipCode, {
                              cycleActivity: e.target.value as CycleActivityDriver,
                            })
                          }
                          className="editable-input text-xs cursor-pointer"
                        >
                          <option value="drilling">Drilling Phase</option>
                          <option value="charging">Charging &amp; Blasting</option>
                          <option value="mucking">Scaling &amp; Mucking</option>
                          <option value="support">Support Installation</option>
                          <option value="full_cycle">Full Cycle Hours</option>
                        </select>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                          <span>Project Duration</span>
                          {row.rateUnit === 'hr' && (
                            <input
                              aria-label={`Daily run hours for ${row.equipCode}`}
                              type="number"
                              min="1"
                              max="24"
                              value={row.dailyRunHours}
                              onChange={(e) =>
                                onUpdateEquipSchedule(row.equipCode, {
                                  dailyRunHours: Math.max(0, parseFloat(e.target.value) || 0),
                                })
                              }
                              className="w-16 editable-input text-right text-xs"
                              title="Daily run hours"
                            />
                          )}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <input
                        aria-label={`Fleet quantity for ${row.equipCode}`}
                        type="number"
                        step="1"
                        min="0"
                        value={row.fleetQty}
                        onChange={(e) =>
                          onUpdateEquipSchedule(row.equipCode, {
                            fleetQty: Math.max(0, parseInt(e.target.value, 10) || 0),
                          })
                        }
                        className="w-16 editable-input text-right"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[var(--brand)] whitespace-nowrap">
                      {formatNumber(row.requiredUnits, row.rateUnit === 'hr' ? 0 : 2)} {row.rateUnit}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[var(--brand-75)] whitespace-nowrap">
                      {formatCurrency(row.allInRate, currency, 0)}/{row.rateUnit}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[var(--brand)] whitespace-nowrap">
                      {formatCurrency(row.totalCost, currency, 0)}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="data-bar-track flex-1">
                          <div
                            className="data-bar-fill"
                            style={{ width: `${Math.min(100, share)}%` }}
                          />
                        </div>
                        <span className="text-xs tabular-nums text-[var(--brand)] w-9 text-right">
                          {formatNumber(share, 0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-[var(--brand-04)] font-semibold border-t border-[var(--border-strong)]">
                <td colSpan={7} className="py-3 px-4 text-[var(--brand)]">
                  Total Equipment &amp; Haulage Plant Cost
                </td>
                <td className="py-3 px-3 text-right tabular-nums text-[var(--accent)]">
                  {formatCurrency(equipLabour.totalEquipmentCost, currency, 0)}
                </td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)]">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Module B: Crew & Labour Cost */}
      <div className="saas-card-static overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border)]">
          <h2 className="section-title text-[18px] font-semibold text-[var(--brand)]">
            Module B · Underground Crew Staffing &amp; Labour Cost
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Bridges manpower-supply shift staffing directly to tunnel duration using loaded wage rates from Sheet 03 Table C.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-header-cell py-3 px-4">Code</th>
                <th className="table-header-cell py-3 px-3 min-w-[210px]">Role Title</th>
                <th className="table-header-cell py-3 px-3 text-right">Crew / Shift</th>
                <th className="table-header-cell py-3 px-3 text-right">Shifts / Day</th>
                <th className="table-header-cell py-3 px-3 text-right">Total Headcount</th>
                <th className="table-header-cell py-3 px-3">Pay Basis</th>
                <th className="table-header-cell py-3 px-3 text-right">Duration Units</th>
                <th className="table-header-cell py-3 px-3 text-right">Loaded Rate</th>
                <th className="table-header-cell py-3 px-3 text-right">Total Labour Cost</th>
                <th className="table-header-cell py-3 px-4 w-32">Share %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {equipLabour.labourRows.map((row) => {
                const share =
                  equipLabour.totalLabourCost > 0
                    ? (row.totalCost / equipLabour.totalLabourCost) * 100
                    : 0;
                return (
                  <tr key={row.roleCode} className="hover:bg-[var(--brand-04)] transition-colors">
                    <td className="py-2.5 px-4 font-mono text-xs font-semibold text-[var(--brand)] whitespace-nowrap">
                      {row.roleCode}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[var(--brand)]">
                      {row.roleTitle}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <input
                        aria-label={`Crew per shift for ${row.roleCode}`}
                        type="number"
                        step="1"
                        min="0"
                        value={row.crewPerShift}
                        onChange={(e) =>
                          onUpdateLabourSchedule(row.roleCode, {
                            crewPerShift: Math.max(0, parseInt(e.target.value, 10) || 0),
                          })
                        }
                        className="w-16 editable-input text-right"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[var(--muted)]">
                      {row.shiftsPerDay}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[var(--brand)]">
                      {row.totalHeadcount}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-[var(--brand-75)]">{row.payBasis}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[var(--brand-75)] whitespace-nowrap">
                      {formatNumber(row.durationUnits, row.payBasis === 'Monthly' ? 2 : 0)}{' '}
                      <span className="text-[11px] text-[var(--muted)]">
                        {row.payBasis === 'Hourly'
                          ? 'hrs'
                          : row.payBasis === 'Daily'
                            ? 'days'
                            : 'mos'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[var(--brand-75)] whitespace-nowrap">
                      {formatCurrency(row.loadedRate, currency, 2)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[var(--brand)] whitespace-nowrap">
                      {formatCurrency(row.totalCost, currency, 0)}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="data-bar-track flex-1">
                          <div
                            className="data-bar-fill"
                            style={{ width: `${Math.min(100, share)}%` }}
                          />
                        </div>
                        <span className="text-xs tabular-nums text-[var(--brand)] w-9 text-right">
                          {formatNumber(share, 0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-[var(--brand-04)] font-semibold border-t border-[var(--border-strong)]">
                <td colSpan={4} className="py-3 px-4 text-[var(--brand)]">
                  Total Underground Labour Force &amp; Cost
                </td>
                <td className="py-3 px-3 text-right tabular-nums text-[var(--brand)]">
                  {equipLabour.totalHeadcount}
                </td>
                <td colSpan={3} />
                <td className="py-3 px-3 text-right tabular-nums text-[var(--accent)]">
                  {formatCurrency(equipLabour.totalLabourCost, currency, 0)}
                </td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--brand)]">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
