import React, { useState, useRef } from 'react';
import { MaterialRateItem } from '../types';
import { parseMaterialRatesCsv, exportMaterialRatesCsv } from '../utils/storage';
import { X, Upload, Download, CheckCircle2, AlertCircle } from 'lucide-react';

interface BulkCsvModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: MaterialRateItem[];
  currency: string;
  onImportItems: (newItems: MaterialRateItem[]) => void;
}

const SAMPLE_CSV = `Item_Code,Category,Material_Name,Unit,Unit_Rate,Wastage_Percent,Supplier_Ref,Last_Updated,BOQ_Driver_Key
MAT-001,Blasting,Emulsion Explosive (Bulk / Cartridge),kg,4.65,3.0,Orica / Dyno,2026-10-01,explosives
MAT-002,Blasting,Electronic Delay Detonators,pcs,14.50,2.0,Orica i-kon,2026-10-01,detonators
MAT-003,Drilling,Button Drill Bits (45mm Carbide),pcs,102.00,5.0,Sandvik GT45,2026-10-01,drill_bits
MAT-004,Drilling,Drifter Drill Rods (R32 4.3m),pcs,355.00,5.0,Epiroc Secoroc,2026-10-01,drill_rods
MAT-005,Support,Wet-Mix Fiber Shotcrete (C30/37),m³,184.00,5.0,Batch Plant Q4,2026-10-01,shotcrete
MAT-006,Support,Grouted Rock Bolts (HRB500 Ø25mm),pcs,36.00,4.0,DSI Underground,2026-10-01,rock_bolts
MAT-007,Support,Welded Wire Mesh (Ø8mm 150x150),m²,9.60,5.0,Steel Mill Direct,2026-10-01,wire_mesh
MAT-008,Support,Steel Arch Ribs (S355 Lattice),ton,1640.00,4.0,Fabrication B,2026-10-01,steel_arches
MAT-009,Concrete,Secondary Lining Concrete (C35/45),m³,148.00,4.0,Batch Plant Q4,2026-10-01,lining_concrete`;

export const BulkCsvModal: React.FC<BulkCsvModalProps> = ({
  isOpen,
  onClose,
  items,
  currency,
  onImportItems,
}) => {
  const [csvText, setCsvText] = useState('');
  const [parsedPreview, setParsedPreview] = useState<MaterialRateItem[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleParse = (text: string) => {
    setCsvText(text);
    setErrorMsg(null);
    if (!text.trim()) {
      setParsedPreview(null);
      return;
    }
    try {
      const parsed = parseMaterialRatesCsv(text);
      setParsedPreview(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to parse CSV input.';
      setErrorMsg(message);
      setParsedPreview(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      handleParse((evt.target?.result as string) || '');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleApply = () => {
    if (parsedPreview && parsedPreview.length > 0) {
      onImportItems(parsedPreview);
      setCsvText('');
      setParsedPreview(null);
      setErrorMsg(null);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-csv-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--backdrop)] p-4 animate-view"
    >
      <div className="bg-[var(--surface)] rounded-[var(--radius-lg)] shadow-[var(--shadow-modal)] max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <h3 id="bulk-csv-title" className="section-title text-[20px] font-semibold text-[var(--brand)]">
              Bulk CSV Import &amp; Export (Sheet 03 Material Rates)
            </h3>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Upload a CSV file or paste spreadsheet rows to replace Table A Material Rates.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close CSV dialog"
            className="p-1.5 rounded-md text-[var(--muted)] hover:text-[var(--brand)] hover:bg-[var(--brand-04)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--muted)]">
              Columns: Item_Code, Category, Material_Name, Unit, Unit_Rate, Wastage_Percent, Supplier_Ref, Last_Updated, BOQ_Driver_Key
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => exportMaterialRatesCsv(items)}
                className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--surface-subtle)] text-[var(--brand)] border border-[var(--border-strong)] hover:bg-[var(--brand-04)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Export Current CSV</span>
              </button>
              <button
                onClick={() => handleParse(SAMPLE_CSV)}
                className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--accent-10)] text-[var(--accent)] hover:opacity-85 cursor-pointer"
              >
                Load Sample CSV
              </button>
            </div>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".csv,text/csv"
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border border-dashed border-[var(--border-strong)] hover:border-[var(--accent)] bg-[var(--surface-subtle)] rounded-lg p-4 text-center cursor-pointer transition-colors"
          >
            <Upload className="w-5 h-5 text-[var(--muted)] mx-auto mb-1" />
            <div className="text-xs font-semibold text-[var(--brand)]">
              Select a .csv file from your computer
            </div>
            <div className="text-[11px] text-[var(--muted)] mt-0.5">
              Or paste CSV text directly below
            </div>
          </div>

          <div>
            <label
              htmlFor="bulk-csv-textarea"
              className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--brand)] mb-1"
            >
              CSV Content
            </label>
            <textarea
              id="bulk-csv-textarea"
              rows={5}
              value={csvText}
              onChange={(e) => handleParse(e.target.value)}
              placeholder="Paste comma-separated material rates here..."
              className="w-full editable-input font-mono text-xs p-3 leading-relaxed"
            />
          </div>

          {errorMsg && (
            <div className="anomaly-block flex items-center gap-2 text-xs text-[var(--danger)]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {parsedPreview && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--ok)]" />
                <span>Validated {parsedPreview.length} material rate records ready to apply:</span>
              </div>
              <div className="max-h-44 overflow-y-auto border border-[var(--border)] rounded-lg">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr>
                      <th className="table-header-cell py-2 px-3">Code</th>
                      <th className="table-header-cell py-2 px-3">Category</th>
                      <th className="table-header-cell py-2 px-3">Material Name</th>
                      <th className="table-header-cell py-2 px-2 text-center">Unit</th>
                      <th className="table-header-cell py-2 px-3 text-right">Rate</th>
                      <th className="table-header-cell py-2 px-3 text-right">Wastage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {parsedPreview.map((item) => (
                      <tr key={item.itemCode}>
                        <td className="py-1.5 px-3 font-mono font-semibold">{item.itemCode}</td>
                        <td className="py-1.5 px-3 text-[var(--muted)]">{item.category}</td>
                        <td className="py-1.5 px-3 font-medium">{item.materialName}</td>
                        <td className="py-1.5 px-2 text-center font-mono">{item.unit}</td>
                        <td className="py-1.5 px-3 text-right tabular-nums">
                          {currency}
                          {item.unitRate.toFixed(2)}
                        </td>
                        <td className="py-1.5 px-3 text-right tabular-nums">
                          {(item.wastageRate * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md text-xs font-medium text-[var(--brand)] hover:bg-[var(--brand-04)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={!parsedPreview || parsedPreview.length === 0}
            className={`px-4 py-2 rounded-md text-xs font-medium text-[var(--surface)] transition-opacity ${
              parsedPreview && parsedPreview.length > 0
                ? 'bg-[var(--accent)] hover:opacity-90 cursor-pointer'
                : 'bg-[var(--muted)] opacity-50 cursor-not-allowed'
            }`}
          >
            Replace Material Rates
          </button>
        </div>
      </div>
    </div>
  );
};
