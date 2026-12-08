import React, { useRef } from 'react';
import { ActiveTab, TunnelProjectState } from '../types';
import {
  FileText,
  Sliders,
  Database,
  Cpu,
  FileSpreadsheet,
  Users,
  TrendingUp,
  GitCompare,
  LayoutDashboard,
  Download,
  Upload,
  RotateCcw,
  X,
} from 'lucide-react';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  state: TunnelProjectState;
  onOpenBulkCsv: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onRequestReset: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

interface NavGroup {
  groupLabel: string;
  items: {
    id: ActiveTab;
    num: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    groupLabel: 'Input & Rate Layers',
    items: [
      { id: '01_project_inputs', num: '01', label: 'Project Inputs', icon: FileText },
      { id: '02_eng_assumptions', num: '02', label: 'Eng Assumptions', icon: Sliders },
      { id: '03_rate_database', num: '03', label: 'Rate Database', icon: Database },
    ],
  },
  {
    groupLabel: 'Engine & Cost Outputs',
    items: [
      { id: '04_db_calc_engine', num: '04', label: 'DB Calc Engine', icon: Cpu },
      { id: '05_material_boq', num: '05', label: 'Material BOQ', icon: FileSpreadsheet },
      { id: '06_equip_labour', num: '06', label: 'Equip & Labour', icon: Users },
      { id: '07_cost_summary', num: '07', label: 'Cost Summary', icon: TrendingUp },
    ],
  },
  {
    groupLabel: 'Analysis & Decision',
    items: [
      { id: '08_scenario_analysis', num: '08', label: 'Scenario Analysis', icon: GitCompare },
      { id: '09_dashboard', num: '09', label: 'Executive Dashboard', icon: LayoutDashboard },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  state,
  onOpenBulkCsv,
  onExportBackup,
  onImportBackup,
  onRequestReset,
  isOpenMobile,
  onCloseMobile,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const formatLastSaved = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
    } catch {
      return 'Just now';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportBackup(file);
      e.target.value = '';
    }
  };

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-[var(--backdrop)] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Worksheet navigation"
        className={`fixed top-0 bottom-0 left-0 z-50 w-68 bg-[var(--surface)] text-[var(--brand)] flex flex-col justify-between border-r border-[var(--border)] transition-transform duration-200 lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Brand Area */}
        <div className="px-5 py-4 border-b border-[var(--border)]">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="font-editorial text-[21px] font-semibold text-[var(--brand)] leading-tight">
                Theseus Workshop
              </div>
              <div className="text-[11px] font-medium text-[var(--muted)] mt-0.5 leading-snug">
                Tunnel Drill-and-Blast Cost &amp; BOQ Engine
              </div>
            </div>

            <button
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-md text-[var(--muted)] hover:text-[var(--brand)] hover:bg-[var(--brand-04)] lg:hidden cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Last Saved Status Strip */}
          <div className="mt-3.5 pt-3 border-t border-[var(--border)] flex items-center justify-between text-[11px]">
            <span className="text-[var(--muted)]">Last saved</span>
            <span className="font-mono font-medium text-[var(--brand)] tabular-nums">
              {formatLastSaved(state.lastSaved)}
            </span>
          </div>
        </div>

        {/* 9-Sheet Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.groupLabel} className="space-y-1">
              <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
                {group.groupLabel}
              </div>
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    id={`nav-${item.id}`}
                    onClick={() => {
                      setActiveTab(item.id);
                      onCloseMobile();
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[var(--accent-10)] text-[var(--accent)] font-semibold'
                        : 'text-[var(--brand-75)] hover:bg-[var(--brand-04)] hover:text-[var(--brand)]'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] w-5 shrink-0 ${
                        isActive ? 'text-[var(--accent)] font-semibold' : 'text-[var(--muted)]'
                      }`}
                    >
                      {item.num}
                    </span>
                    <span className="text-[13px] truncate flex-1">{item.label}</span>
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? 'text-[var(--accent)]' : 'text-[var(--muted)]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Data Persistence Controls */}
        <div className="p-4 border-t border-[var(--border)] bg-[var(--surface-subtle)] space-y-2.5">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json,application/json"
            className="hidden"
          />

          <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
            Data Management
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onOpenBulkCsv}
              className="py-1.5 px-2.5 rounded-md text-[11px] font-medium bg-[var(--surface)] text-[var(--brand)] border border-[var(--border-strong)] hover:bg-[var(--brand-04)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Bulk CSV</span>
            </button>

            <button
              onClick={onExportBackup}
              className="py-1.5 px-2.5 rounded-md text-[11px] font-medium bg-[var(--surface)] text-[var(--brand)] border border-[var(--border-strong)] hover:bg-[var(--brand-04)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[var(--brand)]" />
              <span>Export</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="py-1.5 px-2.5 rounded-md text-[11px] font-medium bg-[var(--surface)] text-[var(--brand)] border border-[var(--border-strong)] hover:bg-[var(--brand-04)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[var(--brand)]" />
              <span>Import</span>
            </button>

            <button
              onClick={onRequestReset}
              className="py-1.5 px-2.5 rounded-md text-[11px] font-medium bg-[var(--surface)] text-[var(--danger)] border border-[var(--border-strong)] hover:bg-[var(--danger-06)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
