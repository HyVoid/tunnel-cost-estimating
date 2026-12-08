import React, { useState, useEffect, useMemo } from 'react';
import {
  ActiveTab,
  TunnelProjectState,
  ProjectInputs,
  RockClassId,
  RockClassAssumption,
  MaterialRateItem,
  EquipmentRateItem,
  LabourRateItem,
  SiteOperatingRateItem,
  EquipmentScheduleItem,
  LabourScheduleItem,
  ScenarioPreset,
} from './types';
import {
  loadProjectState,
  saveProjectState,
  exportProjectBackupJson,
  parseProjectBackupJson,
} from './utils/storage';
import { DEFAULT_PROJECT_STATE } from './utils/defaultData';
import {
  computeEngineMetrics,
  computeMaterialBOQ,
  computeEquipLabour,
  computeCostSummary,
  computeHealthChecks,
} from './utils/calculations';

import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { EngineeringDisclaimerBanner } from './components/EngineeringDisclaimerBanner';
import { ProjectInputsSheet } from './components/ProjectInputsSheet';
import { EngAssumptionsSheet } from './components/EngAssumptionsSheet';
import { RateDatabaseSheet } from './components/RateDatabaseSheet';
import { DBCalcEngineSheet } from './components/DBCalcEngineSheet';
import { MaterialBOQSheet } from './components/MaterialBOQSheet';
import { EquipLabourSheet } from './components/EquipLabourSheet';
import { CostSummarySheet } from './components/CostSummarySheet';
import { ScenarioAnalysisSheet } from './components/ScenarioAnalysisSheet';
import { DashboardSheet } from './components/DashboardSheet';
import { BulkCsvModal } from './components/BulkCsvModal';
import { Footer } from './components/Footer';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

const VALID_TABS: ActiveTab[] = [
  '01_project_inputs',
  '02_eng_assumptions',
  '03_rate_database',
  '04_db_calc_engine',
  '05_material_boq',
  '06_equip_labour',
  '07_cost_summary',
  '08_scenario_analysis',
  '09_dashboard',
];

function getInitialTabFromHash(): ActiveTab {
  const hash = window.location.hash.replace(/^#\/?/, '') as ActiveTab;
  return VALID_TABS.includes(hash) ? hash : '01_project_inputs';
}

export default function App() {
  const [state, setState] = useState<TunnelProjectState>(() => loadProjectState());
  const [activeTab, setActiveTabState] = useState<ActiveTab>(getInitialTabFromHash);
  const [isBulkCsvOpen, setIsBulkCsvOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'error'; message: string } | null>(null);

  const showToast = (type: 'ok' | 'error', message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Hash-based view routing (compatible with GitHub Pages subpaths)
  const setActiveTab = (tab: ActiveTab) => {
    setActiveTabState(tab);
    if (window.location.hash !== `#${tab}`) {
      window.location.hash = tab;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialTabFromHash();
      setActiveTabState(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Auto-save to localStorage on every state update
  useEffect(() => {
    saveProjectState(state);
  }, [state]);

  // Real-time reactive calculation chain (Sheet 04 -> 05 -> 06 -> 07 -> Health)
  const engine = useMemo(() => computeEngineMetrics(state), [state]);
  const boq = useMemo(() => computeMaterialBOQ(state, engine), [state, engine]);
  const equipLabour = useMemo(() => computeEquipLabour(state, engine), [state, engine]);
  const costSummary = useMemo(
    () => computeCostSummary(state, engine, boq, equipLabour),
    [state, engine, boq, equipLabour]
  );
  const healthChecks = useMemo(
    () => computeHealthChecks(state, engine, boq, equipLabour, costSummary),
    [state, engine, boq, equipLabour, costSummary]
  );

  const mutateState = (updater: (prev: TunnelProjectState) => TunnelProjectState) => {
    setState((prev) => ({
      ...updater(prev),
      lastSaved: new Date().toISOString(),
    }));
  };

  // Sheet 01 handler
  const handleUpdateInputs = (updated: Partial<ProjectInputs>) => {
    mutateState((prev) => ({
      ...prev,
      projectInputs: { ...prev.projectInputs, ...updated },
    }));
  };

  // Sheet 02 handler
  const handleUpdateRockClass = (rc: RockClassId, updated: Partial<RockClassAssumption>) => {
    mutateState((prev) => ({
      ...prev,
      engAssumptions: {
        ...prev.engAssumptions,
        [rc]: { ...prev.engAssumptions[rc], ...updated },
      },
    }));
  };

  // Sheet 03 handlers (Materials)
  const handleUpdateMaterial = (itemCode: string, updated: Partial<MaterialRateItem>) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        materials: prev.rateDatabase.materials.map((m) =>
          m.itemCode === itemCode
            ? { ...m, ...updated, lastUpdated: new Date().toISOString().slice(0, 10) }
            : m
        ),
      },
    }));
  };

  const handleAddMaterial = (item: MaterialRateItem) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        materials: [...prev.rateDatabase.materials, item],
      },
    }));
  };

  const handleDeleteMaterial = (itemCode: string) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        materials: prev.rateDatabase.materials.filter((m) => m.itemCode !== itemCode),
      },
    }));
  };

  const handleBulkImportMaterials = (items: MaterialRateItem[]) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        materials: items,
      },
    }));
    showToast('ok', `Imported ${items.length} material rate records from CSV.`);
  };

  // Sheet 03 handlers (Equipment — synced with Sheet 06 schedule)
  const handleUpdateEquipment = (equipCode: string, updated: Partial<EquipmentRateItem>) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        equipment: prev.rateDatabase.equipment.map((e) =>
          e.equipCode === equipCode ? { ...e, ...updated } : e
        ),
      },
    }));
  };

  const handleAddEquipment = (item: EquipmentRateItem) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        equipment: [...prev.rateDatabase.equipment, item],
      },
      resourceSchedule: {
        ...prev.resourceSchedule,
        equipment: [
          ...prev.resourceSchedule.equipment,
          {
            equipCode: item.equipCode,
            fleetQty: 1,
            cycleActivity: item.costDriver === 'Cycle-Driven' ? 'full_cycle' : 'duration',
            dailyRunHours: 16,
          },
        ],
      },
    }));
  };

  const handleDeleteEquipment = (equipCode: string) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        equipment: prev.rateDatabase.equipment.filter((e) => e.equipCode !== equipCode),
      },
      resourceSchedule: {
        ...prev.resourceSchedule,
        equipment: prev.resourceSchedule.equipment.filter((s) => s.equipCode !== equipCode),
      },
    }));
  };

  // Sheet 03 handlers (Labour — synced with Sheet 06 schedule)
  const handleUpdateLabour = (roleCode: string, updated: Partial<LabourRateItem>) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        labour: prev.rateDatabase.labour.map((l) =>
          l.roleCode === roleCode ? { ...l, ...updated } : l
        ),
      },
    }));
  };

  const handleAddLabour = (item: LabourRateItem) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        labour: [...prev.rateDatabase.labour, item],
      },
      resourceSchedule: {
        ...prev.resourceSchedule,
        labour: [...prev.resourceSchedule.labour, { roleCode: item.roleCode, crewPerShift: 1 }],
      },
    }));
  };

  const handleDeleteLabour = (roleCode: string) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        labour: prev.rateDatabase.labour.filter((l) => l.roleCode !== roleCode),
      },
      resourceSchedule: {
        ...prev.resourceSchedule,
        labour: prev.resourceSchedule.labour.filter((s) => s.roleCode !== roleCode),
      },
    }));
  };

  // Sheet 03 handlers (Site Operating)
  const handleUpdateSiteOp = (opCode: string, updated: Partial<SiteOperatingRateItem>) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        siteOperating: prev.rateDatabase.siteOperating.map((o) =>
          o.opCode === opCode ? { ...o, ...updated } : o
        ),
      },
    }));
  };

  const handleAddSiteOp = (item: SiteOperatingRateItem) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        siteOperating: [...prev.rateDatabase.siteOperating, item],
      },
    }));
  };

  const handleDeleteSiteOp = (opCode: string) => {
    mutateState((prev) => ({
      ...prev,
      rateDatabase: {
        ...prev.rateDatabase,
        siteOperating: prev.rateDatabase.siteOperating.filter((o) => o.opCode !== opCode),
      },
    }));
  };

  // Sheet 06 handlers
  const handleUpdateEquipSchedule = (
    equipCode: string,
    updated: Partial<EquipmentScheduleItem>
  ) => {
    mutateState((prev) => ({
      ...prev,
      resourceSchedule: {
        ...prev.resourceSchedule,
        equipment: prev.resourceSchedule.equipment.map((e) =>
          e.equipCode === equipCode ? { ...e, ...updated } : e
        ),
      },
    }));
  };

  const handleUpdateLabourSchedule = (roleCode: string, updated: Partial<LabourScheduleItem>) => {
    mutateState((prev) => ({
      ...prev,
      resourceSchedule: {
        ...prev.resourceSchedule,
        labour: prev.resourceSchedule.labour.map((l) =>
          l.roleCode === roleCode ? { ...l, ...updated } : l
        ),
      },
    }));
  };

  // Sheet 08 handler
  const handleUpdateScenario = (
    key: 'adverse' | 'highEfficiency',
    updated: Partial<ScenarioPreset>
  ) => {
    mutateState((prev) => ({
      ...prev,
      scenarios: {
        ...prev.scenarios,
        [key]: { ...prev.scenarios[key], ...updated },
      },
    }));
  };

  // Backup / Restore / Reset handlers
  const handleExportBackup = () => {
    exportProjectBackupJson(state);
    showToast('ok', 'Project backup JSON exported successfully.');
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = parseProjectBackupJson((e.target?.result as string) || '');
        setState(parsed);
        showToast('ok', 'Backup restored successfully across all 9 worksheets.');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Invalid backup JSON file.';
        showToast('error', `Import failed: ${msg}`);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmReset = () => {
    setState({
      ...DEFAULT_PROJECT_STATE,
      lastSaved: new Date().toISOString(),
    });
    setIsResetModalOpen(false);
    showToast('ok', 'All 9 worksheets restored to baseline engineering defaults.');
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--brand)] flex">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        state={state}
        onOpenBulkCsv={() => setIsBulkCsvOpen(true)}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onRequestReset={() => setIsResetModalOpen(true)}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 lg:ml-68 flex flex-col min-h-screen print-full">
        <TopBar
          activeTab={activeTab}
          state={state}
          engine={engine}
          healthChecks={healthChecks}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onExportBackup={handleExportBackup}
          onNavigateDashboard={() => setActiveTab('09_dashboard')}
        />

        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-6">
          <EngineeringDisclaimerBanner />

          {activeTab === '01_project_inputs' && (
            <ProjectInputsSheet
              inputs={state.projectInputs}
              engine={engine}
              onChange={handleUpdateInputs}
            />
          )}

          {activeTab === '02_eng_assumptions' && (
            <EngAssumptionsSheet
              assumptions={state.engAssumptions}
              engine={engine}
              onUpdateRockClass={handleUpdateRockClass}
            />
          )}

          {activeTab === '03_rate_database' && (
            <RateDatabaseSheet
              rateDatabase={state.rateDatabase}
              currency={state.projectInputs.currencyCode}
              onUpdateMaterial={handleUpdateMaterial}
              onAddMaterial={handleAddMaterial}
              onDeleteMaterial={handleDeleteMaterial}
              onUpdateEquipment={handleUpdateEquipment}
              onAddEquipment={handleAddEquipment}
              onDeleteEquipment={handleDeleteEquipment}
              onUpdateLabour={handleUpdateLabour}
              onAddLabour={handleAddLabour}
              onDeleteLabour={handleDeleteLabour}
              onUpdateSiteOp={handleUpdateSiteOp}
              onAddSiteOp={handleAddSiteOp}
              onDeleteSiteOp={handleDeleteSiteOp}
              onOpenBulkCsv={() => setIsBulkCsvOpen(true)}
            />
          )}

          {activeTab === '04_db_calc_engine' && (
            <DBCalcEngineSheet engine={engine} healthChecks={healthChecks} />
          )}

          {activeTab === '05_material_boq' && (
            <MaterialBOQSheet
              boq={boq}
              engine={engine}
              currency={state.projectInputs.currencyCode}
            />
          )}

          {activeTab === '06_equip_labour' && (
            <EquipLabourSheet
              equipLabour={equipLabour}
              engine={engine}
              currency={state.projectInputs.currencyCode}
              onUpdateEquipSchedule={handleUpdateEquipSchedule}
              onUpdateLabourSchedule={handleUpdateLabourSchedule}
            />
          )}

          {activeTab === '07_cost_summary' && (
            <CostSummarySheet
              costSummary={costSummary}
              engine={engine}
              projectInputs={state.projectInputs}
              onUpdateInputs={handleUpdateInputs}
            />
          )}

          {activeTab === '08_scenario_analysis' && (
            <ScenarioAnalysisSheet
              state={state}
              onUpdateScenario={handleUpdateScenario}
            />
          )}

          {activeTab === '09_dashboard' && (
            <DashboardSheet
              projectInputs={state.projectInputs}
              engine={engine}
              boq={boq}
              costSummary={costSummary}
              healthChecks={healthChecks}
              onNavigate={setActiveTab}
            />
          )}
        </main>

        <Footer />
      </div>

      {/* Bulk CSV Modal */}
      <BulkCsvModal
        isOpen={isBulkCsvOpen}
        onClose={() => setIsBulkCsvOpen(false)}
        items={state.rateDatabase.materials}
        currency={state.projectInputs.currencyCode}
        onImportItems={handleBulkImportMaterials}
      />

      {/* Two-Step Reset Confirmation Modal */}
      {isResetModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--backdrop)] p-4 animate-view"
        >
          <div className="bg-[var(--surface)] rounded-[var(--radius-lg)] shadow-[var(--shadow-modal)] max-w-md w-full p-6 space-y-4">
            <h3
              id="reset-dialog-title"
              className="section-title text-[20px] font-semibold text-[var(--brand)]"
            >
              Reset All Worksheet Data?
            </h3>
            <p className="text-xs text-[var(--brand-75)] leading-relaxed">
              This will restore all 9 worksheets (geological segmentation, Rock Class I–V assumptions, rate databases, resource schedules, and scenarios) to their default engineering baseline. Any unsaved changes not exported as JSON will be replaced.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setIsResetModalOpen(false)}
                className="px-4 py-2 rounded-md text-xs font-medium text-[var(--brand)] hover:bg-[var(--brand-04)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-md text-xs font-medium bg-[var(--danger)] text-[var(--surface)] hover:opacity-90 cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[var(--surface)] shadow-[var(--shadow-modal)] rounded-lg px-4 py-3 flex items-center gap-2.5 text-xs border border-[var(--border-strong)] animate-view max-w-sm"
        >
          {toast.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-[var(--ok)] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />
          )}
          <span className="text-[var(--brand)] font-medium">{toast.message}</span>
          <button
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="p-0.5 text-[var(--muted)] hover:text-[var(--brand)] cursor-pointer ml-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
