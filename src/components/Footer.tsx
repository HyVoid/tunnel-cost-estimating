import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-14 border-t border-[var(--border)] bg-[var(--surface)] py-5 no-print">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] text-[var(--muted)]">
        <p className="text-center md:text-left">
          All data in this tool is stored in your browser&apos;s localStorage. The page itself does not retain any user data.
        </p>
        <div className="font-medium text-[var(--brand)] whitespace-nowrap shrink-0">
          Theseus Workshop · Tunnel Drill-and-Blast Cost Estimation &amp; BOQ Engine
        </div>
      </div>
    </footer>
  );
};
