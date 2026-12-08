import {
  TunnelProjectState,
  MaterialRateItem,
  MaterialCategory,
  BOQDriverKey,
  ComputedBOQRow,
} from '../types';
import { DEFAULT_PROJECT_STATE } from './defaultData';

const LOCAL_STORAGE_KEY = 'theseus_tunnel_boq_engine_v3';

export function loadProjectState(): TunnelProjectState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_PROJECT_STATE;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.projectInputs &&
      parsed.engAssumptions &&
      parsed.rateDatabase &&
      parsed.resourceSchedule &&
      parsed.scenarios
    ) {
      return {
        ...DEFAULT_PROJECT_STATE,
        ...parsed,
        projectInputs: {
          ...DEFAULT_PROJECT_STATE.projectInputs,
          ...parsed.projectInputs,
          segmentLengths: {
            ...DEFAULT_PROJECT_STATE.projectInputs.segmentLengths,
            ...(parsed.projectInputs.segmentLengths || {}),
          },
        },
        scenarios: {
          adverse: {
            ...DEFAULT_PROJECT_STATE.scenarios.adverse,
            ...(parsed.scenarios?.adverse || {}),
          },
          highEfficiency: {
            ...DEFAULT_PROJECT_STATE.scenarios.highEfficiency,
            ...(parsed.scenarios?.highEfficiency || {}),
          },
        },
      };
    }
    return DEFAULT_PROJECT_STATE;
  } catch (err) {
    console.error('Error loading project state from localStorage:', err);
    return DEFAULT_PROJECT_STATE;
  }
}

export function saveProjectState(state: TunnelProjectState): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Error saving project state to localStorage:', err);
  }
}

export function exportProjectBackupJson(state: TunnelProjectState): void {
  const dateStr = new Date().toISOString().slice(0, 10);
  const safeCode = (state.projectInputs.projectCode || 'project').replace(/[^a-zA-Z0-9_-]/g, '-');
  const filename = `tunnel-boq-engine-backup-${safeCode}-${dateStr}.json`;
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.setAttribute('href', url);
  anchor.setAttribute('download', filename);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function parseProjectBackupJson(jsonString: string): TunnelProjectState {
  let parsed: any;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new Error('File is not valid JSON.');
  }
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !parsed.projectInputs ||
    !parsed.engAssumptions ||
    !parsed.rateDatabase ||
    !Array.isArray(parsed.rateDatabase.materials)
  ) {
    throw new Error(
      'Invalid backup format. Expected Theseus Workshop 9-sheet Tunnel BOQ backup JSON.'
    );
  }
  return {
    ...DEFAULT_PROJECT_STATE,
    ...parsed,
    version: DEFAULT_PROJECT_STATE.version,
    lastSaved: new Date().toISOString(),
  };
}

export function exportMaterialRatesCsv(items: MaterialRateItem[]): void {
  const headers = [
    'Item_Code',
    'Category',
    'Material_Name',
    'Unit',
    'Unit_Rate',
    'Wastage_Percent',
    'Supplier_Ref',
    'Last_Updated',
    'BOQ_Driver_Key',
  ];
  const rows = items.map((i) => [
    `"${i.itemCode}"`,
    `"${i.category}"`,
    `"${i.materialName.replace(/"/g, '""')}"`,
    `"${i.unit}"`,
    i.unitRate.toFixed(2),
    (i.wastageRate * 100).toFixed(2),
    `"${(i.supplierRef || '').replace(/"/g, '""')}"`,
    `"${i.lastUpdated || ''}"`,
    `"${i.boqDriverKey || 'manual'}"`,
  ]);
  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  downloadCsvBlob(csvContent, `tunnel-material-rates-${new Date().toISOString().slice(0, 10)}.csv`);
}

const VALID_CATEGORIES: MaterialCategory[] = ['Blasting', 'Drilling', 'Support', 'Concrete'];
const VALID_DRIVERS: BOQDriverKey[] = [
  'explosives',
  'detonators',
  'drill_bits',
  'drill_rods',
  'shotcrete',
  'rock_bolts',
  'wire_mesh',
  'steel_arches',
  'lining_concrete',
  'manual',
];

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseMaterialRatesCsv(csvText: string): MaterialRateItem[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one material row.');
  }

  const items: MaterialRateItem[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length < 5) continue;

    const itemCode = cols[0] || `MAT-${String(i).padStart(3, '0')}`;
    const rawCat = cols[1] as MaterialCategory;
    const category: MaterialCategory = VALID_CATEGORIES.includes(rawCat) ? rawCat : 'Support';
    const materialName = cols[2] || 'Unnamed Material';
    const unit = cols[3] || 'pcs';
    const unitRate = parseFloat(cols[4]);
    if (Number.isNaN(unitRate) || unitRate < 0) {
      throw new Error(`Invalid unit rate on row ${i + 1} (${itemCode}).`);
    }

    let wastageRate = 0.05;
    if (cols[5]) {
      const rawW = parseFloat(cols[5].replace('%', ''));
      if (!Number.isNaN(rawW)) {
        wastageRate = rawW > 1 ? rawW / 100 : rawW;
      }
    }

    const supplierRef = cols[6] || 'Imported CSV';
    const lastUpdated = cols[7] || new Date().toISOString().slice(0, 10);
    const rawDriver = (cols[8] || '').toLowerCase() as BOQDriverKey;
    const boqDriverKey: BOQDriverKey = VALID_DRIVERS.includes(rawDriver) ? rawDriver : 'manual';

    items.push({
      itemCode,
      category,
      materialName,
      unit,
      unitRate,
      wastageRate,
      supplierRef,
      lastUpdated,
      boqDriverKey,
      manualQty: boqDriverKey === 'manual' ? 100 : undefined,
    });
  }

  if (items.length === 0) {
    throw new Error('No valid material records could be parsed from the CSV input.');
  }
  return items;
}

export function exportBOQCsv(rows: ComputedBOQRow[], currency: string): void {
  const headers = [
    'Item_Code',
    'Category',
    'BOQ_Item_Description',
    'Unit',
    'Net_Quantity',
    'Procurement_Wastage_Percent',
    'Procurement_Quantity',
    `Unit_Rate_${currency}`,
    `Total_Amount_${currency}`,
    `Cost_Per_Meter_${currency}`,
    'Share_Percent',
  ];
  const csvRows = rows.map((r) => [
    `"${r.itemCode}"`,
    `"${r.category}"`,
    `"${r.description.replace(/"/g, '""')}"`,
    `"${r.unit}"`,
    r.netQuantity.toFixed(2),
    (r.wastageRate * 100).toFixed(2),
    r.procurementQty.toFixed(0),
    r.unitRate.toFixed(2),
    r.totalAmount.toFixed(2),
    r.costPerMeter.toFixed(2),
    r.sharePercent.toFixed(2),
  ]);
  const csvContent = [headers.join(','), ...csvRows.map((r) => r.join(','))].join('\n');
  downloadCsvBlob(csvContent, `tunnel-material-boq-${new Date().toISOString().slice(0, 10)}.csv`);
}

function downloadCsvBlob(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
