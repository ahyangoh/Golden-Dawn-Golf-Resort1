import React, { useMemo, useState } from 'react';
import { Download, Eye, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { exportInquiriesToCsv, formatJpy, formatUsd } from '../data/resortData';
import { SalesInquiryRecord } from '../types/resort';

interface SalesLedgerModalProps {
  isOpen: boolean;
  inquiries: SalesInquiryRecord[];
  onClose: () => void;
  onInspectReceipt: (record: SalesInquiryRecord) => void;
  onDeleteInquiry: (refId: string) => void;
  onResetSamples: () => void;
}

export const SalesLedgerModal: React.FC<SalesLedgerModalProps> = ({
  isOpen,
  inquiries,
  onClose,
  onInspectReceipt,
  onDeleteInquiry,
  onResetSamples,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter(
      (r) =>
        r.refId.toLowerCase().includes(q) ||
        r.fullName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q) ||
        r.specialRequests.toLowerCase().includes(q)
    );
  }, [inquiries, query]);

  if (!isOpen) return null;

  const totalPipelineUsd = filtered.reduce((sum, r) => sum + r.quotedUsd, 0);
  const totalPipelineJpy = filtered.reduce((sum, r) => sum + r.quotedJpy, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sales-ledger-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1320px] max-h-[90vh] bg-white border border-[#DCD7CA] rounded-lg shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#142E22] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-medium text-[#D4AD63]">
              Nishiyama Tourism Co., Ltd. · Sales Handover Database
            </p>
            <h2 id="sales-ledger-title" className="font-serif text-2xl font-semibold">
              Sales Team Inquiry Ledger ({inquiries.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportInquiriesToCsv(filtered)}
              className="inline-flex items-center gap-2 bg-[#D4AD63] hover:bg-[#DFBC79] text-[#112219] text-xs font-semibold px-4 py-2 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export to CSV</span>
            </button>
            <button
              type="button"
              onClick={onResetSamples}
              title="Restore default sample inquiries"
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-3 py-2 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Samples</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close ledger"
              className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-3.5 bg-[#FAF9F6] border-b border-[#EAE6DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#5E6962] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by Ref ID, name, country, or email..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-[#D4CFC2] rounded-md text-[#12261C] placeholder:text-[#8B948E] focus:outline-none focus:border-[#142E22]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#546059]">
            <span className="tabular-nums">
              Showing <strong className="text-[#12261C]">{filtered.length}</strong> of{' '}
              {inquiries.length} inquiries
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Pipeline: <strong className="text-[#12261C]">{formatUsd(totalPipelineUsd)}</strong> (
              {formatJpy(totalPipelineJpy)})
            </span>
          </div>
        </div>

        {/* Spreadsheet Table */}
        <div className="flex-1 overflow-auto">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#5E6962]">
              No booking inquiries match your filter.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs min-w-[1220px]">
              <thead className="sticky top-0 z-10 bg-[#F2EFE8] border-b border-[#DCD7CA] text-[#434F48]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Ref ID</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Full Name</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Email</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Phone</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Country</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Check-in</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Check-out</th>
                  <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Nights</th>
                  <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Guests</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Golf Dates / Rounds</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Rental Clubs Breakdown</th>
                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Requests</th>
                  <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Quoted USD / JPY</th>
                  <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6DC]">
                {filtered.map((rec) => (
                  <tr key={rec.refId} className="hover:bg-[#FAF9F6] transition-colors align-top">
                    <td className="py-3 px-3 font-mono font-semibold text-[#142E22] whitespace-nowrap tabular-nums">
                      {rec.refId}
                    </td>
                    <td className="py-3 px-3 font-medium text-[#12261C] whitespace-nowrap">
                      <div>{rec.fullName}</div>
                      {rec.accompanyingGuests.filter(Boolean).length > 0 && (
                        <div className="text-[11px] text-[#66736B] font-normal max-w-[180px] truncate">
                          +{rec.accompanyingGuests.filter(Boolean).join(', ')}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-[#434F48] whitespace-nowrap">
                      {rec.email}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-[#434F48] whitespace-nowrap tabular-nums">
                      {rec.phone}
                    </td>
                    <td className="py-3 px-3 text-[#2C3A32] whitespace-nowrap">{rec.country}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-[#2C3A32] whitespace-nowrap tabular-nums">
                      {rec.checkInDate}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-[#2C3A32] whitespace-nowrap tabular-nums">
                      {rec.checkOutDate}
                    </td>
                    <td className="py-3 px-3 font-mono text-right text-[#12261C] whitespace-nowrap tabular-nums">
                      {rec.nights}
                    </td>
                    <td className="py-3 px-3 font-mono text-right text-[#12261C] whitespace-nowrap tabular-nums">
                      {rec.guests}
                    </td>
                    <td className="py-3 px-3 text-[#2C3A32] max-w-[200px]">
                      <div className="font-medium tabular-nums">{rec.golfDatesSummary}</div>
                      {rec.golfScheduleNotes && (
                        <div className="text-[11px] text-[#66736B] mt-0.5 line-clamp-2">
                          {rec.golfScheduleNotes}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-[#2C3A32] max-w-[240px]">
                      <div className="line-clamp-3">{rec.rentalBreakdownSummary}</div>
                    </td>
                    <td className="py-3 px-3 text-[#434F48] max-w-[220px]">
                      <div className="line-clamp-3">{rec.specialRequests || '—'}</div>
                    </td>
                    <td className="py-3 px-3 font-mono text-right whitespace-nowrap tabular-nums">
                      <div className="font-semibold text-[#12261C]">{formatUsd(rec.quotedUsd)}</div>
                      <div className="text-[11px] text-[#5E6962]">{formatJpy(rec.quotedJpy)}</div>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onInspectReceipt(rec)}
                          title="View Inquiry Receipt"
                          className="p-1.5 text-[#142E22] hover:bg-[#EAE6DC] rounded transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteInquiry(rec.refId)}
                          title="Delete Inquiry"
                          className="p-1.5 text-[#8A3B3B] hover:bg-[#F5E6E6] rounded transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
