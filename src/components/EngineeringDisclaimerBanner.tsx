import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export const EngineeringDisclaimerBanner: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="insight-block mb-6 no-print">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
        <p className="text-xs text-[var(--brand-75)] leading-relaxed">
          <strong className="text-[var(--brand)] font-semibold">
            Engineering Scope Boundary:{' '}
          </strong>
          This tool serves strictly as a standardized cost estimation and Bill of Quantities (BOQ) calculation engine. It does not replace the professional judgment of qualified{' '}
          <strong className="text-[var(--brand)]">Tunnel Engineers</strong>,{' '}
          <strong className="text-[var(--brand)]">Blasting Engineers</strong>, or{' '}
          <strong className="text-[var(--brand)]">Geotechnical Engineers</strong> in determining blast patterns, explosive loading schemes, rock mass classification, or ground support classes.
        </p>

        <button
          onClick={() => setExpanded((prev) => !prev)}
          className="text-[11px] font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <span>{expanded ? 'Hide details' : 'Scope details'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-[var(--border)] grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px] text-[var(--brand-75)]">
          <div>
            <div className="font-semibold text-[var(--brand)] mb-0.5">
              1. Blast Pattern &amp; Safety
            </div>
            <p>
              Powder factor, hole burden/spacing, delay timing, and PPV vibration limits must be engineered and approved for site rock mechanics.
            </p>
          </div>
          <div>
            <div className="font-semibold text-[var(--brand)] mb-0.5">
              2. Ground Support Design
            </div>
            <p>
              Shotcrete thickness, bolt spacing, wire mesh, and steel rib profiles must be certified under applicable geotechnical and structural tunnel codes.
            </p>
          </div>
          <div>
            <div className="font-semibold text-[var(--brand)] mb-0.5">
              3. Commercial Verification
            </div>
            <p>
              Unit rates, wastage allowances, and cycle times are parametric inputs; final bid commitments require verified supplier quotes and field trials.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
