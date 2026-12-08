import React, { useState } from 'react';
import {
  RateDatabase,
  MaterialRateItem,
  EquipmentRateItem,
  LabourRateItem,
  SiteOperatingRateItem,
  MaterialCategory,
  EquipmentCostDriver,
  OwnershipType,
  EquipmentRateUnit,
  PayBasis,
  SiteOpUnit,
  BOQDriverKey,
} from '../types';
import { formatCurrency } from '../utils/calculations';
import { Plus, Trash2, FileSpreadsheet } from 'lucide-react';

interface RateDatabaseSheetProps {
  rateDatabase: RateDatabase;
  currency: string;
  onUpdateMaterial: (itemCode: string, updated: Partial<MaterialRateItem>) => void;
  onAddMaterial: (item: MaterialRateItem) => void;
  onDeleteMaterial: (itemCode: string) => void;
  onUpdateEquipment: (equipCode: string, updated: Partial<EquipmentRateItem>) => void;
  onAddEquipment: (item: EquipmentRateItem) => void;
  onDeleteEquipment: (equipCode: string) => void;
  onUpdateLabour: (roleCode: string, updated: Partial<LabourRateItem>) => void;
  onAddLabour: (item: LabourRateItem) => void;
  onDeleteLabour: (roleCode: string) => void;
  onUpdateSiteOp: (opCode: string, updated: Partial<SiteOperatingRateItem>) => void;
  onAddSiteOp: (item: SiteOperatingRateItem) => void;
  onDeleteSiteOp: (opCode: string) => void;
  onOpenBulkCsv: () => void;
}

type RateSubTab = 'materials' | 'equipment' | 'labour' | 'site_operating';

export const RateDatabaseSheet: React.FC<RateDatabaseSheetProps> = ({
  rateDatabase,
  currency,
  onUpdateMaterial,
  onAddMaterial,
  onDeleteMaterial,
  onUpdateEquipment,
  onAddEquipment,
  onDeleteEquipment,
  onUpdateLabour,
  onAddLabour,
  onDeleteLabour,
  onUpdateSiteOp,
  onAddSiteOp,
  onDeleteSiteOp,
  onOpenBulkCsv,
}) => {
  const [subTab, setSubTab] = useState<RateSubTab>('materials');
  const [searchQuery, setSearchQuery] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const handleAddNewMaterial = () => {
    const nextNum = rateDatabase.materials.length + 1;
    onAddMaterial({
      itemCode: `MAT-${String(nextNum).padStart(3, '0')}`,
      category: 'Support',
      materialName: 'Custom Support Consumable',
      unit: 'pcs',
      unitRate: 25,
      wastageRate: 0.05,
      supplierRef: 'Supplier Quote',
      lastUpdated: new Date().toISOString().slice(0, 10),
      boqDriverKey: 'manual',
      manualQty: 100,
    });
  };

  const handleAddNewEquipment = () => {
    const nextNum = rateDatabase.equipment.length + 1;
    onAddEquipment({
      equipCode: `EQP-${String(nextNum).padStart(3, '0')}`,
      equipmentName: 'Auxiliary Tunnel Equipment',
      costDriver: 'Cycle-Driven',
      ownershipType: 'Rented',
      rateUnit: 'hr',
      baseRate: 90,
      fuelPowerRate: 30,
      maintRate: 20,
    });
  };

  const handleAddNewLabour = () => {
    const nextNum = rateDatabase.labour.length + 1;
    onAddLabour({
      roleCode: `LAB-${String(nextNum).padStart(3, '0')}`,
      roleTitle: 'Tunnel Specialist Technician',
      payBasis: 'Hourly',
      baseRate: 32,
      burdenRate: 0.25,
    });
  };

  const handleAddNewSiteOp = () => {
    const nextNum = rateDatabase.siteOperating.length + 1;
    onAddSiteOp({
      opCode: `OP-${String(nextNum).padStart(3, '0')}`,
      item: 'Additional Site Operating Expense',
      unit: 'Per Month',
      unitRate: 4500,
    });
  };

  const filteredMaterials = rateDatabase.materials.filter(
    (m) =>
      !q ||
      m.itemCode.toLowerCase().includes(q) ||
      m.materialName.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.supplierRef.toLowerCase().includes(q)
  );

  const filteredEquipment = rateDatabase.equipment.filter(
    (e) =>
      !q ||
      e.equipCode.toLowerCase().includes(q) ||
      e.equipmentName.toLowerCase().includes(q) ||
      e.costDriver.toLowerCase().includes(q)
  );

  const filteredLabour = rateDatabase.labour.filter(
    (l) =>
      !q ||
      l.roleCode.toLowerCase().includes(q) ||
      l.roleTitle.toLowerCase().includes(q) ||
      l.payBasis.toLowerCase().includes(q)
  );

  const filteredSiteOps = rateDatabase.siteOperating.filter(
    (o) => !q || o.opCode.toLowerCase().includes(q) || o.item.toLowerCase().includes(q)
  );

  const tabs: { id: RateSubTab; label: string; count: number }[] = [
    { id: 'materials', label: 'Table A: Material Rates', count: rateDatabase.materials.length },
    { id: 'equipment', label: 'Table B: Equipment Rates', count: rateDatabase.equipment.length },
    { id: 'labour', label: 'Table C: Labour Rates', count: rateDatabase.labour.length },
    { id: 'site_operating', label: 'Table D: Site Operating Rates', count: rateDatabase.siteOperating.length },
  ];

  return (
    <div className="space-y-6 animate-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
            Sheet 03 · Unified Rate Database
          </p>
          <h1 className="page-title text-[28px] font-semibold text-[var(--brand)] leading-tight mt-0.5">
            Commercial Rate Database (Materials, Plant, Crew &amp; Site Ops)
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-1">
            Quantity–Rate decoupling: update procurement quotes or hourly rates here once to propagate dynamically via code lookup across Sheets 05–09.
          </p>
        </div>

        <button
          onClick={onOpenBulkCsv}
          className="px-3.5 py-2 rounded-md text-xs font-medium bg-[var(--surface)] text-[var(--brand)] shadow-xs border border-[var(--border-strong)] hover:bg-[var(--brand-04)] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Bulk CSV Import / Export</span>
        </button>
      </div>

      {/* Sub-navigation Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-[var(--border-strong)] pb-3">
        <div className="flex flex-wrap items-center gap-1">
          {tabs.map((t) => {
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id)}
                className={`px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border-b-2 -mb-[13px] ${
                  active
                    ? 'border-[var(--accent)] text-[var(--accent)]'
                    : 'border-transparent text-[var(--muted)] hover:text-[var(--brand)]'
                }`}
              >
                {t.label}
                <span className="ml-1.5 text-[11px] font-normal opacity-75">({t.count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="search"
            aria-label="Filter rate table rows"
            placeholder="Filter by code, name, category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-md bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--brand)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] w-56"
          />
          <button
            onClick={
              subTab === 'materials'
                ? handleAddNewMaterial
                : subTab === 'equipment'
                  ? handleAddNewEquipment
                  : subTab === 'labour'
                    ? handleAddNewLabour
                    : handleAddNewSiteOp
            }
            className="px-3 py-1.5 rounded-md text-xs font-medium bg-[var(--accent)] text-[var(--surface)] hover:opacity-95 transition-opacity inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Row</span>
          </button>
        </div>
      </div>

      {/* Table A: Material Rates */}
      {subTab === 'materials' && (
        <div className="saas-card-static overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="table-header-cell py-3 px-4">Item Code</th>
                  <th className="table-header-cell py-3 px-3">Category</th>
                  <th className="table-header-cell py-3 px-3 min-w-[210px]">Material Name</th>
                  <th className="table-header-cell py-3 px-3">BOQ Link</th>
                  <th className="table-header-cell py-3 px-3">Unit</th>
                  <th className="table-header-cell py-3 px-3 text-right">Unit Rate ({currency})</th>
                  <th className="table-header-cell py-3 px-3 text-right">Wastage (%)</th>
                  <th className="table-header-cell py-3 px-3">Supplier Ref</th>
                  <th className="table-header-cell py-3 px-3">Updated</th>
                  <th className="table-header-cell py-3 px-3 text-center">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredMaterials.map((m) => (
                  <tr key={m.itemCode} className="hover:bg-[var(--brand-04)]">
                    <td className="py-2 px-4 font-mono text-xs font-semibold text-[var(--brand)] whitespace-nowrap">
                      {m.itemCode}
                    </td>
                    <td className="py-2 px-3">
                      <select
                        aria-label={`Category for ${m.itemCode}`}
                        value={m.category}
                        onChange={(e) =>
                          onUpdateMaterial(m.itemCode, {
                            category: e.target.value as MaterialCategory,
                          })
                        }
                        className="editable-input text-xs cursor-pointer"
                      >
                        <option value="Blasting">Blasting</option>
                        <option value="Drilling">Drilling</option>
                        <option value="Support">Support</option>
                        <option value="Concrete">Concrete</option>
                      </select>
                    </td>
                    <td className="py-2 px-3">
                      <input
                        aria-label={`Material name for ${m.itemCode}`}
                        type="text"
                        value={m.materialName}
                        onChange={(e) =>
                          onUpdateMaterial(m.itemCode, { materialName: e.target.value })
                        }
                        className="w-full editable-input text-xs"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <select
                        aria-label={`Engine link for ${m.itemCode}`}
                        value={m.boqDriverKey}
                        onChange={(e) =>
                          onUpdateMaterial(m.itemCode, {
                            boqDriverKey: e.target.value as BOQDriverKey,
                          })
                        }
                        className="editable-input text-xs cursor-pointer"
                      >
                        <option value="explosives">Explosives (kg)</option>
                        <option value="detonators">Detonators (pcs)</option>
                        <option value="drill_bits">Drill Bits (pcs)</option>
                        <option value="drill_rods">Drill Rods (pcs)</option>
                        <option value="shotcrete">Shotcrete (m³)</option>
                        <option value="rock_bolts">Rock Bolts (pcs)</option>
                        <option value="wire_mesh">Wire Mesh (m²)</option>
                        <option value="steel_arches">Steel Arches (ton)</option>
                        <option value="lining_concrete">Lining Concrete (m³)</option>
                        <option value="manual">Manual Qty</option>
                      </select>
                      {m.boqDriverKey === 'manual' && (
                        <input
                          aria-label={`Manual quantity for ${m.itemCode}`}
                          type="number"
                          min="0"
                          value={m.manualQty ?? 0}
                          onChange={(e) =>
                            onUpdateMaterial(m.itemCode, {
                              manualQty: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          placeholder="Qty"
                          className="w-20 editable-input text-right text-xs mt-1 block"
                        />
                      )}
                    </td>
                    <td className="py-2 px-3">
                      <input
                        aria-label={`Unit for ${m.itemCode}`}
                        type="text"
                        value={m.unit}
                        onChange={(e) => onUpdateMaterial(m.itemCode, { unit: e.target.value })}
                        className="w-16 editable-input text-center text-xs font-mono"
                      />
                    </td>
                    <td className="py-2 px-3 text-right">
                      <input
                        aria-label={`Unit rate for ${m.itemCode}`}
                        type="number"
                        step="0.5"
                        min="0"
                        value={m.unitRate}
                        onChange={(e) =>
                          onUpdateMaterial(m.itemCode, {
                            unitRate: Math.max(0, parseFloat(e.target.value) || 0),
                          })
                        }
                        className="w-24 editable-input text-right"
                      />
                    </td>
                    <td className="py-2 px-3 text-right">
                      <input
                        aria-label={`Wastage percent for ${m.itemCode}`}
                        type="number"
                        step="0.5"
                        min="0"
                        value={Number((m.wastageRate * 100).toFixed(1))}
                        onChange={(e) =>
                          onUpdateMaterial(m.itemCode, {
                            wastageRate: Math.max(0, (parseFloat(e.target.value) || 0) / 100),
                          })
                        }
                        className="w-20 editable-input text-right"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        aria-label={`Supplier reference for ${m.itemCode}`}
                        type="text"
                        value={m.supplierRef}
                        onChange={(e) =>
                          onUpdateMaterial(m.itemCode, { supplierRef: e.target.value })
                        }
                        className="w-36 editable-input text-xs"
                      />
                    </td>
                    <td className="py-2 px-3 font-mono text-[11px] text-[var(--muted)] whitespace-nowrap">
                      {m.lastUpdated}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        aria-label={`Delete ${m.itemCode}`}
                        onClick={() => onDeleteMaterial(m.itemCode)}
                        className="p-1.5 rounded text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-06)] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Table B: Equipment Rates */}
      {subTab === 'equipment' && (
        <div className="saas-card-static overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="table-header-cell py-3 px-4">Code</th>
                  <th className="table-header-cell py-3 px-3 min-w-[220px]">Equipment Name</th>
                  <th className="table-header-cell py-3 px-3">Cost Driver</th>
                  <th className="table-header-cell py-3 px-3">Ownership</th>
                  <th className="table-header-cell py-3 px-3">Unit</th>
                  <th className="table-header-cell py-3 px-3 text-right">Base Rate</th>
                  <th className="table-header-cell py-3 px-3 text-right">Fuel / Power</th>
                  <th className="table-header-cell py-3 px-3 text-right">Maintenance</th>
                  <th className="table-header-cell py-3 px-3 text-right">All-In Rate</th>
                  <th className="table-header-cell py-3 px-3 text-center">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredEquipment.map((eq) => {
                  const allIn = eq.baseRate + eq.fuelPowerRate + eq.maintRate;
                  return (
                    <tr key={eq.equipCode} className="hover:bg-[var(--brand-04)]">
                      <td className="py-2 px-4 font-mono text-xs font-semibold text-[var(--brand)] whitespace-nowrap">
                        {eq.equipCode}
                      </td>
                      <td className="py-2 px-3">
                        <input
                          aria-label={`Equipment name ${eq.equipCode}`}
                          type="text"
                          value={eq.equipmentName}
                          onChange={(e) =>
                            onUpdateEquipment(eq.equipCode, { equipmentName: e.target.value })
                          }
                          className="w-full editable-input text-xs"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <select
                          aria-label={`Cost driver ${eq.equipCode}`}
                          value={eq.costDriver}
                          onChange={(e) =>
                            onUpdateEquipment(eq.equipCode, {
                              costDriver: e.target.value as EquipmentCostDriver,
                            })
                          }
                          className="editable-input text-xs cursor-pointer"
                        >
                          <option value="Cycle-Driven">Cycle-Driven</option>
                          <option value="Duration-Driven">Duration-Driven</option>
                        </select>
                      </td>
                      <td className="py-2 px-3">
                        <select
                          aria-label={`Ownership ${eq.equipCode}`}
                          value={eq.ownershipType}
                          onChange={(e) =>
                            onUpdateEquipment(eq.equipCode, {
                              ownershipType: e.target.value as OwnershipType,
                            })
                          }
                          className="editable-input text-xs cursor-pointer"
                        >
                          <option value="Rented">Rented</option>
                          <option value="Owned">Owned</option>
                        </select>
                      </td>
                      <td className="py-2 px-3">
                        <select
                          aria-label={`Rate unit ${eq.equipCode}`}
                          value={eq.rateUnit}
                          onChange={(e) =>
                            onUpdateEquipment(eq.equipCode, {
                              rateUnit: e.target.value as EquipmentRateUnit,
                            })
                          }
                          className="editable-input text-xs font-mono cursor-pointer"
                        >
                          <option value="hr">/ hr</option>
                          <option value="day">/ day</option>
                          <option value="month">/ month</option>
                        </select>
                      </td>
                      <td className="py-2 px-3 text-right">
                        <input
                          aria-label={`Base rate ${eq.equipCode}`}
                          type="number"
                          step="5"
                          min="0"
                          value={eq.baseRate}
                          onChange={(e) =>
                            onUpdateEquipment(eq.equipCode, {
                              baseRate: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          className="w-24 editable-input text-right"
                        />
                      </td>
                      <td className="py-2 px-3 text-right">
                        <input
                          aria-label={`Fuel rate ${eq.equipCode}`}
                          type="number"
                          step="5"
                          min="0"
                          value={eq.fuelPowerRate}
                          onChange={(e) =>
                            onUpdateEquipment(eq.equipCode, {
                              fuelPowerRate: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          className="w-24 editable-input text-right"
                        />
                      </td>
                      <td className="py-2 px-3 text-right">
                        <input
                          aria-label={`Maintenance rate ${eq.equipCode}`}
                          type="number"
                          step="5"
                          min="0"
                          value={eq.maintRate}
                          onChange={(e) =>
                            onUpdateEquipment(eq.equipCode, {
                              maintRate: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          className="w-24 editable-input text-right"
                        />
                      </td>
                      <td className="py-2 px-3 text-right font-semibold tabular-nums text-[var(--accent)] whitespace-nowrap">
                        {formatCurrency(allIn, currency, 0)}/{eq.rateUnit}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <button
                          aria-label={`Delete ${eq.equipCode}`}
                          onClick={() => onDeleteEquipment(eq.equipCode)}
                          className="p-1.5 rounded text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-06)] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Table C: Labour Rates */}
      {subTab === 'labour' && (
        <div className="saas-card-static overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="table-header-cell py-3 px-4">Role Code</th>
                  <th className="table-header-cell py-3 px-3 min-w-[240px]">Role Title</th>
                  <th className="table-header-cell py-3 px-3">Pay Basis</th>
                  <th className="table-header-cell py-3 px-3 text-right">Base Rate ({currency})</th>
                  <th className="table-header-cell py-3 px-3 text-right">Burden &amp; Allowances (%)</th>
                  <th className="table-header-cell py-3 px-4 text-right">Loaded Rate ({currency})</th>
                  <th className="table-header-cell py-3 px-3 text-center">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredLabour.map((lab) => {
                  const loaded = lab.baseRate * (1 + lab.burdenRate);
                  return (
                    <tr key={lab.roleCode} className="hover:bg-[var(--brand-04)]">
                      <td className="py-2 px-4 font-mono text-xs font-semibold text-[var(--brand)] whitespace-nowrap">
                        {lab.roleCode}
                      </td>
                      <td className="py-2 px-3">
                        <input
                          aria-label={`Role title ${lab.roleCode}`}
                          type="text"
                          value={lab.roleTitle}
                          onChange={(e) =>
                            onUpdateLabour(lab.roleCode, { roleTitle: e.target.value })
                          }
                          className="w-full editable-input text-xs"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <select
                          aria-label={`Pay basis ${lab.roleCode}`}
                          value={lab.payBasis}
                          onChange={(e) =>
                            onUpdateLabour(lab.roleCode, { payBasis: e.target.value as PayBasis })
                          }
                          className="editable-input text-xs cursor-pointer"
                        >
                          <option value="Hourly">Hourly</option>
                          <option value="Daily">Daily</option>
                          <option value="Monthly">Monthly</option>
                        </select>
                      </td>
                      <td className="py-2 px-3 text-right">
                        <input
                          aria-label={`Base rate ${lab.roleCode}`}
                          type="number"
                          step="1"
                          min="0"
                          value={lab.baseRate}
                          onChange={(e) =>
                            onUpdateLabour(lab.roleCode, {
                              baseRate: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          className="w-28 editable-input text-right"
                        />
                      </td>
                      <td className="py-2 px-3 text-right">
                        <input
                          aria-label={`Burden rate ${lab.roleCode}`}
                          type="number"
                          step="1"
                          min="0"
                          value={Number((lab.burdenRate * 100).toFixed(1))}
                          onChange={(e) =>
                            onUpdateLabour(lab.roleCode, {
                              burdenRate: Math.max(0, (parseFloat(e.target.value) || 0) / 100),
                            })
                          }
                          className="w-24 editable-input text-right"
                        />
                      </td>
                      <td className="py-2 px-4 text-right font-semibold tabular-nums text-[var(--accent)] whitespace-nowrap">
                        {formatCurrency(loaded, currency, 2)} / {lab.payBasis.toLowerCase()}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <button
                          aria-label={`Delete ${lab.roleCode}`}
                          onClick={() => onDeleteLabour(lab.roleCode)}
                          className="p-1.5 rounded text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-06)] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Table D: Site Operating Rates */}
      {subTab === 'site_operating' && (
        <div className="saas-card-static overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="table-header-cell py-3 px-4">Op Code</th>
                  <th className="table-header-cell py-3 px-3 min-w-[280px]">Site Operating Cost Item</th>
                  <th className="table-header-cell py-3 px-3">Billing Basis</th>
                  <th className="table-header-cell py-3 px-4 text-right">Unit Rate ({currency})</th>
                  <th className="table-header-cell py-3 px-3 text-center">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredSiteOps.map((op) => (
                  <tr key={op.opCode} className="hover:bg-[var(--brand-04)]">
                    <td className="py-2 px-4 font-mono text-xs font-semibold text-[var(--brand)] whitespace-nowrap">
                      {op.opCode}
                    </td>
                    <td className="py-2 px-3">
                      <input
                        aria-label={`Operating item ${op.opCode}`}
                        type="text"
                        value={op.item}
                        onChange={(e) => onUpdateSiteOp(op.opCode, { item: e.target.value })}
                        className="w-full editable-input text-xs"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <select
                        aria-label={`Operating unit ${op.opCode}`}
                        value={op.unit}
                        onChange={(e) =>
                          onUpdateSiteOp(op.opCode, { unit: e.target.value as SiteOpUnit })
                        }
                        className="editable-input text-xs cursor-pointer"
                      >
                        <option value="Per Month">Per Month</option>
                        <option value="Per Day">Per Day</option>
                        <option value="Per m">Per m</option>
                      </select>
                    </td>
                    <td className="py-2 px-4 text-right">
                      <input
                        aria-label={`Operating rate ${op.opCode}`}
                        type="number"
                        step="100"
                        min="0"
                        value={op.unitRate}
                        onChange={(e) =>
                          onUpdateSiteOp(op.opCode, {
                            unitRate: Math.max(0, parseFloat(e.target.value) || 0),
                          })
                        }
                        className="w-28 editable-input text-right"
                      />
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        aria-label={`Delete ${op.opCode}`}
                        onClick={() => onDeleteSiteOp(op.opCode)}
                        className="p-1.5 rounded text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-06)] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
