import React from 'react';
import { ActiveTab, ComputedEngine, HealthCheckItem, TunnelProjectState } from '../types';
import { formatNumber } from '../utils/calculations';
import { Menu, Download, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

interface TopBarProps {
  activeTab: ActiveTab;
  state: TunnelProjectState;
  engine: ComputedEngine;
  healthChecks: HealthCheckItem[];
  onOpenMobileMenu: () => void;
  onExportBackup: () => void;
  onNavigateDashboard: () => void;
}

const SHEET_META: Record<ActiveTab, { num: string; title: string }> = {
  '01_project_inputs': { num: '01', title: 'Project Inputs' },
  '02_eng_assumptions': { num: '02', title: 'Engineering Assumptions' },
  '03_rate_database': { num: '03', title: 'Rate Database' },
  '04_db_calc_engine': { num: '04', title: 'Drill & Blast Calc Engine' },
  '05_material_boq': { num: '05', title: 'Material BOQ' },
  '06_equip_labour': { num: '06', title: 'Equipment & Labour' },
  '07_cost_summary': { num: '07', title: 'Cost Summary' },
  '08_scenario_analysis': { num: '08', title: 'Scenario Analysis' },
  '09_dashboard': { num: '09', title: 'Executive Dashboard' },
};

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  state,
  engine,
  healthChecks,
  onOpenMobileMenu,
  onExportBackup,
  onNavigateDashboard,
}) => {
  const current = SHEET_META[activeTab];
  const errorCount = healthChecks.filter((h) => h.status === 'error').length;
  const warnCount = healthChecks.filter((h) => h.status === 'warn').length;

  return (
    <header className="sticky top-0 z-30 h-14 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
      {/* Left: Mobile Toggle + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Open worksheet navigation"
          className="p-1.5 rounded-md text-[var(--brand)] hover:bg-[var(--brand-04)] lg:hidden cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs min-w-0 truncate">
          <span className="font-mono font-semibold text-[var(--accent)] shrink-0">
            Sheet {current.num}
          </span>
          <span className="text-[var(--muted)]" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-[var(--brand)] truncate">{current.title}</span>
          <span className="hidden md:inline text-[var(--muted)]" aria-hidden="true">
            ·
          </span>
          <span className="hidden md:inline text-[var(--muted)] truncate">
            {state.projectInputs.projectName}
          </span>
        </div>
      </div>

      {/* Right: Quiet Live Context + Health Pill + Primary Export Action */}
      <div className="flex items-center gap-4 shrink-0">
        <div className="hidden xl:flex items-center gap-2 text-xs text-[var(--muted)] tabular-nums whitespace-nowrap">
          <span>
            Length: <strong className="text-[var(--brand)]">{formatNumber(engine.totalLength, 0)} m</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Duration:{' '}
            <strong className="text-[var(--brand)]">
              {formatNumber(engine.totals.totalEstimatedMonths, 1)} mos
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Currency: <strong className="text-[var(--brand)]">{state.projectInputs.currencyCode}</strong>
          </span>
        </div>

        <button
          onClick={onNavigateDashboard}
          title="View Model Health Checks on Sheet 09 Executive Dashboard"
          className={`status-pill cursor-pointer transition-opacity hover:opacity-85 ${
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
              <span>{errorCount} Error</span>
            </>
          ) : warnCount > 0 ? (
            <>
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{warnCount} Warn</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--ok)]" />
              <span className="hidden sm:inline">Checks Passed</span>
            </>
          )}
        </button>

        <button
          onClick={onExportBackup}
          className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-[var(--brand)] text-[var(--surface)] hover:opacity-90 transition-opacity inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export Backup</span>
        </button>
      </div>
    </header>
  );
};
