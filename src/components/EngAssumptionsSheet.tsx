import React from 'react';
import {
  RockClassAssumption,
  RockClassId,
  ROCK_CLASSES,
  ComputedEngine,
  ExplosiveMode,
} from '../types';
import { formatNumber } from '../utils/calculations';

interface EngAssumptionsSheetProps {
  assumptions: Record<RockClassId, RockClassAssumption>;
  engine: ComputedEngine;
  onUpdateRockClass: (rc: RockClassId, updated: Partial<RockClassAssumption>) => void;
}

interface NumericRowDef {
  label: string;
  unit: string;
  field: keyof RockClassAssumption;
  step: number;
  min?: number;
  isPercent?: boolean;
  decimals?: number;
}

export const EngAssumptionsSheet: React.FC<EngAssumptionsSheetProps> = ({
  assumptions,
  engine,
  onUpdateRockClass,
}) => {
  const handleNumericChange = (
    rc: RockClassId,
    field: keyof RockClassAssumption,
    raw: string,
    isPercent = false
  ) => {
    const parsed = parseFloat(raw);
    const val = Number.isNaN(parsed) ? 0 : isPercent ? parsed / 100 : parsed;
    onUpdateRockClass(rc, { [field]: Math.max(0, val) } as Partial<RockClassAssumption>);
  };

  const drillBlastRows: NumericRowDef[] = [
    { label: 'Design Hole Depth', unit: 'm', field: 'holeDepth', step: 0.1, min: 0.5, decimals: 2 },
    { label: 'Effective Pull Length', unit: 'm/round', field: 'pullLength', step: 0.1, min: 0.3, decimals: 2 },
    { label: 'Blastholes per Round', unit: 'holes', field: 'holesPerRound', step: 2, min: 1, decimals: 0 },
    { label: 'Powder Factor (q)', unit: 'kg/m³', field: 'powderFactor', step: 0.05, min: 0.1, decimals: 2 },
    { label: 'Charge per Hole (Alt. Mode)', unit: 'kg/hole', field: 'chargePerHole', step: 0.1, min: 0.1, decimals: 2 },
    { label: 'Detonators per Hole (w/ spare)', unit: 'pcs/hole', field: 'detonatorsPerHole', step: 0.01, min: 1.0, decimals: 2 },
    { label: 'Drill Bit Service Life', unit: 'm/bit', field: 'bitLifeMeters', step: 10, min: 10, decimals: 0 },
    { label: 'Drill Rod Service Life', unit: 'm/rod', field: 'rodLifeMeters', step: 50, min: 50, decimals: 0 },
  ];

  const volumeRows: NumericRowDef[] = [
    { label: 'Overbreak Allowance', unit: '%', field: 'overbreakRate', step: 1, isPercent: true, decimals: 1 },
    { label: 'Rock Swell / Bulking Factor', unit: 'ratio', field: 'swellFactor', step: 0.05, min: 1.0, decimals: 2 },
  ];

  const supportRows: NumericRowDef[] = [
    { label: 'Shotcrete Design Thickness', unit: 'm', field: 'shotcreteThickness', step: 0.01, decimals: 2 },
    { label: 'Shotcrete Rebound Loss', unit: '%', field: 'reboundLossRate', step: 1, isPercent: true, decimals: 1 },
    { label: 'Rock Bolt Length', unit: 'm', field: 'rockBoltLength', step: 0.5, decimals: 1 },
    { label: 'Rock Bolts per Ring', unit: 'pcs/ring', field: 'boltsPerRing', step: 1, decimals: 0 },
    { label: 'Bolt Longitudinal Spacing', unit: 'm', field: 'boltLongSpacing', step: 0.1, decimals: 2 },
    { label: 'Wire Mesh Coverage Ratio', unit: '%', field: 'meshCoverageRate', step: 5, isPercent: true, decimals: 0 },
    { label: 'Wire Mesh Lap Allowance', unit: '%', field: 'meshLapAllowance', step: 1, isPercent: true, decimals: 1 },
    { label: 'Steel Arch Weight per Set', unit: 'kg/set', field: 'steelArchWeightPerSet', step: 20, decimals: 0 },
    { label: 'Steel Arch Longitudinal Spacing', unit: 'm (0=off)', field: 'steelArchSpacing', step: 0.1, decimals: 2 },
    { label: 'Secondary Lining Thickness', unit: 'm (0=off)', field: 'secondaryLiningThickness', step: 0.05, decimals: 2 },
  ];

  const cycleTimeRows: NumericRowDef[] = [
    { label: 'Marking & Jumbo Positioning', unit: 'hr/cycle', field: 'timeMarkingPositioning', step: 0.1, decimals: 1 },
    { label: 'Drilling Operations', unit: 'hr/cycle', field: 'timeDrilling', step: 0.1, decimals: 1 },
    { label: 'Charging & Blasting', unit: 'hr/cycle', field: 'timeChargingBlasting', step: 0.1, decimals: 1 },
    { label: 'Blast Ventilation & Clearing', unit: 'hr/cycle', field: 'timeVentilation', step: 0.1, decimals: 1 },
    { label: 'Scaling & Mucking Haulage', unit: 'hr/cycle', field: 'timeScalingMucking', step: 0.1, decimals: 1 },
    { label: 'Initial Support Installation', unit: 'hr/cycle', field: 'timeSupportInstall', step: 0.1, decimals: 1 },
    { label: 'Unforeseen Cycle Delay Factor', unit: '%', field: 'unforeseenDelayRate', step: 1, isPercent: true, decimals: 1 },
  ];

  const renderSection = (
    title: string,
    subtitle: string,
    rows: NumericRowDef[],
    extraTopRow?: React.ReactNode,
    extraBottomRow?: React.ReactNode
  ) => (
    <div className="saas-card-static overflow-hidden">
      <div className="px-6 py-4 border-b border-[var(--border)]">
        <h2 className="section-title text-[18px] font-semibold text-[var(--brand)]">{title}</h2>
        <p className="text-xs text-[var(--muted)] mt-0.5">{subtitle}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="table-header-cell py-2.5 px-6 min-w-[230px]">Parameter</th>
              <th className="table-header-cell py-2.5 px-3 w-24">Unit</th>
              {ROCK_CLASSES.map((rc) => {
                const segLen = engine.segments[rc].segmentLength;
                return (
                  <th key={rc} className="table-header-cell py-2.5 px-3 text-right min-w-[116px]">
                    <div>Class {rc}</div>
                    <div className="text-[10px] font-normal text-[var(--muted)] normal-case tracking-normal">
                      {formatNumber(segLen, 0)} m
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {extraTopRow}
            {rows.map((row) => (
              <tr key={String(row.field)} className="hover:bg-[var(--brand-04)] transition-colors">
                <td className="py-2.5 px-6 font-medium text-[var(--brand)]">{row.label}</td>
                <td className="py-2.5 px-3 text-xs text-[var(--muted)] font-mono">{row.unit}</td>
                {ROCK_CLASSES.map((rc) => {
                  const rawVal = assumptions[rc][row.field] as number;
                  const displayVal = row.isPercent ? Number((rawVal * 100).toFixed(2)) : rawVal;
                  return (
                    <td key={rc} className="py-2 px-3 text-right">
                      <input
                        aria-label={`${row.label} Class ${rc}`}
                        type="number"
                        step={row.step}
                        min={row.min ?? 0}
                        value={displayVal}
                        onChange={(e) =>
                          handleNumericChange(rc, row.field, e.target.value, row.isPercent)
                        }
                        className="w-24 editable-input text-right"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
            {extraBottomRow}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-view">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
          Sheet 02 · Input Layer
        </p>
        <h1 className="page-title text-[28px] font-semibold text-[var(--brand)] leading-tight mt-0.5">
          Engineering Assumptions Matrix (Rock Classes I – V)
        </h1>
        <p className="text-[13px] text-[var(--muted)] mt-1">
          Engineer-verified drill-and-blast parameters, overbreak/bulking factors, support specs, and cycle time breakdown per geological class.
        </p>
      </div>

      {/* Section 1: Drill & Blast Parameters */}
      {renderSection(
        '1. Drill & Blast Cycle Parameters',
        'Control advance per round, drilling pattern, explosive calculation mode, and consumable wear rates.',
        drillBlastRows,
        <tr className="bg-[var(--surface-subtle)]">
          <td className="py-2.5 px-6 font-medium text-[var(--brand)]">Explosive Estimation Mode</td>
          <td className="py-2.5 px-3 text-xs text-[var(--muted)] font-mono">mode</td>
          {ROCK_CLASSES.map((rc) => (
            <td key={rc} className="py-2 px-3 text-right">
              <select
                aria-label={`Explosive mode Class ${rc}`}
                value={assumptions[rc].explosiveMode}
                onChange={(e) =>
                  onUpdateRockClass(rc, { explosiveMode: e.target.value as ExplosiveMode })
                }
                className="w-full editable-input text-xs cursor-pointer"
              >
                <option value="By Powder Factor">By PF</option>
                <option value="By Charge per Hole">By Hole</option>
              </select>
            </td>
          ))}
        </tr>,
        <tr className="bg-[var(--brand-04)] font-semibold">
          <td className="py-2.5 px-6 text-[var(--brand)]">
            Auto-Check: Hole Utilization (L_pull / H_depth)
          </td>
          <td className="py-2.5 px-3 text-xs text-[var(--muted)] font-mono">80–95%</td>
          {ROCK_CLASSES.map((rc) => {
            const util = engine.segments[rc].holeUtilizationRate;
            const isBad = util > 1.0 || (util > 0 && util < 0.7);
            return (
              <td key={rc} className="py-2.5 px-3 text-right tabular-nums">
                <span
                  className={`status-pill ${
                    isBad ? 'status-pill-danger' : 'status-pill-ok'
                  }`}
                >
                  {formatNumber(util * 100, 1)}%
                </span>
              </td>
            );
          })}
        </tr>
      )}

      {/* Section 2: Volume Factors */}
      {renderSection(
        '2. Excavation Volume & Bulking Factors',
        'Overbreak inflates excavated rock volume and shotcrete area; swell factor converts bank m³ into loose muck haulage m³.',
        volumeRows
      )}

      {/* Section 3: Ground Support Assumptions */}
      {renderSection(
        '3. Ground Support & Lining Assumptions',
        'Set spacing or thickness to 0 where an element (such as steel arches or secondary lining) is excluded for a rock class.',
        supportRows
      )}

      {/* Section 4: Single-Cycle Time Breakdown */}
      {renderSection(
        '4. Single-Cycle Time Breakdown',
        'Cycle duration directly governs total project days, monthly advance rate, and duration-driven fleet/crew costs.',
        cycleTimeRows,
        undefined,
        <>
          <tr className="bg-[var(--brand-04)] font-semibold">
            <td className="py-3 px-6 text-[var(--brand)]">Total Cycle Time (incl. Unforeseen Delay)</td>
            <td className="py-3 px-3 text-xs text-[var(--muted)] font-mono">hr/cycle</td>
            {ROCK_CLASSES.map((rc) => (
              <td key={rc} className="py-3 px-3 text-right tabular-nums text-[var(--accent)]">
                {formatNumber(engine.segments[rc].totalCycleTimeHours, 2)} hr
              </td>
            ))}
          </tr>
          <tr className="bg-[var(--surface-subtle)]">
            <td className="py-2.5 px-6 font-medium text-[var(--muted)]">Implied Advance Rate</td>
            <td className="py-2.5 px-3 text-xs text-[var(--muted)] font-mono">m/day</td>
            {ROCK_CLASSES.map((rc) => (
              <td key={rc} className="py-2.5 px-3 text-right tabular-nums text-[var(--brand)] font-medium">
                {engine.segments[rc].segmentLength > 0
                  ? `${formatNumber(engine.segments[rc].expectedAdvanceRateMPerDay, 2)} m/d`
                  : '—'}
              </td>
            ))}
          </tr>
        </>
      )}
    </div>
  );
};
