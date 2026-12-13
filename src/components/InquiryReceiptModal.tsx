import React, { useState } from 'react';
import { Check, Copy, Printer, Table2, X } from 'lucide-react';
import { formatJpy, formatReadableDate, formatUsd, RESORT_INFO } from '../data/resortData';
import { SalesInquiryRecord } from '../types/resort';

interface InquiryReceiptModalProps {
  record: SalesInquiryRecord | null;
  onClose: () => void;
  onOpenLedger: () => void;
}

export const InquiryReceiptModal: React.FC<InquiryReceiptModalProps> = ({
  record,
  onClose,
  onOpenLedger,
}) => {
  const [copied, setCopied] = useState(false);

  if (!record) return null;

  const cycleQty = record.guests * record.nights;

  const buildPlainTextReceipt = () => {
    const lines = [
      `GOLDEN DAWN GOLF RESORT (${RESORT_INFO.japaneseName})`,
      `BOOKING INQUIRY RECEIPT — ${record.refId}`,
      `Operator: ${RESORT_INFO.operator}`,
      `Address: ${RESORT_INFO.address}`,
      `--------------------------------------------------`,
      `Lead Traveller: ${record.fullName} (${record.country})`,
      `Email: ${record.email} | Phone: ${record.phone}`,
      `Party Size: ${record.guests} Guest(s)${
        record.accompanyingGuests.filter(Boolean).length > 0
          ? ` | Accompanying: ${record.accompanyingGuests.filter(Boolean).join(', ')}`
          : ''
      }`,
      `Stay Dates: ${formatReadableDate(record.checkInDate)} to ${formatReadableDate(
        record.checkOutDate
      )} (${record.nights} Night(s))`,
      `Included Transfers: Arrival Pick-up & Final Drop-off at ${RESORT_INFO.station}`,
      `Stay & Play Package Cycle (${cycleQty}x):`,
      `  - ${cycleQty} Dinners, ${cycleQty} Hotel Guest-Nights, ${cycleQty} Breakfasts, ${cycleQty}x 18-Hole Golf Rounds, ${cycleQty} Lunches`,
      `Golf Schedule: ${record.golfDatesSummary}`,
      record.golfScheduleNotes ? `Golf Notes: ${record.golfScheduleNotes}` : '',
      `Rental Clubs: ${record.rentalBreakdownSummary}`,
      record.specialRequests ? `Special Requests: ${record.specialRequests}` : '',
      `--------------------------------------------------`,
      `Quoted Total: ${formatUsd(record.quotedUsd)} (${formatJpy(record.quotedJpy)})`,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextReceipt());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-title"
      onClick={onClose}
    >
      <div
        id="printable-receipt"
        className="w-full max-w-2xl bg-white border border-[#DCD7CA] rounded-lg shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#142E22] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#D4AD63]">
              Booking Inquiry Receipt · Confirmed in Sales Ledger
            </p>
            <h2 id="receipt-title" className="font-serif text-2xl font-semibold mt-0.5">
              {RESORT_INFO.name}
            </h2>
            <p className="text-xs text-white/75 mt-1">
              {RESORT_INFO.operator} · {RESORT_INFO.address}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <p className="text-[11px] text-white/70">Reference Code</p>
              <p className="font-mono text-base font-semibold text-[#D4AD63] tabular-nums">
                {record.refId}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt"
              className="no-print p-1.5 text-white/75 hover:text-white rounded hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 text-sm text-[#12261C] max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#EAE6DC]">
            <div>
              <p className="text-xs text-[#5E6962]">Lead Traveller</p>
              <p className="font-semibold text-[#12261C] mt-0.5">{record.fullName}</p>
              <p className="text-xs text-[#434F48] mt-0.5">{record.country}</p>
              <p className="font-mono text-xs text-[#5E6962] mt-1">
                {record.email} · {record.phone}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5E6962]">Stay &amp; Group</p>
              <p className="font-mono text-xs font-semibold text-[#12261C] mt-0.5 tabular-nums">
                {formatReadableDate(record.checkInDate)} → {formatReadableDate(record.checkOutDate)}
              </p>
              <p className="text-xs text-[#434F48] mt-0.5 tabular-nums">
                {record.guests} {record.guests === 1 ? 'Guest' : 'Guests'} · {record.nights}{' '}
                {record.nights === 1 ? 'Night' : 'Nights'} · {record.totalRounds} Rounds
              </p>
              {record.accompanyingGuests.filter(Boolean).length > 0 && (
                <p className="text-xs text-[#5E6962] mt-1">
                  Accompanying: {record.accompanyingGuests.filter(Boolean).join(', ')}
                </p>
              )}
            </div>
          </div>

          <div className="pb-4 border-b border-[#EAE6DC]">
            <p className="text-xs font-semibold text-[#142E22] mb-2">
              Stay &amp; Play Package Inclusions
            </p>
            <div className="bg-[#FAF9F6] border border-[#E5E0D4] rounded-md p-3.5 text-xs space-y-1.5">
              <div className="flex justify-between gap-4">
                <span className="text-[#434F48]">Station Transfers (Ishioka Station Pick-up &amp; Drop-off)</span>
                <span className="font-mono font-medium text-[#12261C]">1 Round-Trip</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#434F48]">
                  Repeating Cycle (① Dinner · ② Hotel Stay · ③ Breakfast · ④ 18-Hole Golf · ⑤ Lunch)
                </span>
                <span className="font-mono font-medium text-[#12261C] tabular-nums">
                  {cycleQty}× Each
                </span>
              </div>
              <div className="flex justify-between gap-4 pt-1 border-t border-[#EAE6DC]">
                <span className="text-[#434F48]">Golf Dates</span>
                <span className="font-mono text-[#12261C] text-right">{record.golfDatesSummary}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#434F48]">Rental Clubs</span>
                <span className="text-[#12261C] text-right max-w-xs">{record.rentalBreakdownSummary}</span>
              </div>
            </div>
          </div>

          {(record.golfScheduleNotes || record.specialRequests) && (
            <div className="pb-4 border-b border-[#EAE6DC] text-xs space-y-1.5">
              {record.golfScheduleNotes && (
                <p>
                  <span className="font-semibold text-[#142E22]">Golf Notes:</span>{' '}
                  <span className="text-[#434F48]">{record.golfScheduleNotes}</span>
                </p>
              )}
              {record.specialRequests && (
                <p>
                  <span className="font-semibold text-[#142E22]">Special Requests:</span>{' '}
                  <span className="text-[#434F48]">{record.specialRequests}</span>
                </p>
              )}
            </div>
          )}

          {/* Total Box */}
          <div className="flex items-center justify-between bg-[#F7F6F2] border border-[#DCD7CA] rounded-md p-4">
            <div>
              <p className="text-xs font-semibold text-[#142E22]">Total Package Quote</p>
              <p className="text-xs text-[#5E6962]">
                Calculated at $400 USD / ¥64,500 JPY per guest per night
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-xl font-semibold text-[#12261C] tabular-nums">
                {formatUsd(record.quotedUsd)}
              </p>
              <p className="font-mono text-xs text-[#5E6962] tabular-nums">
                {formatJpy(record.quotedJpy)}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="no-print px-6 py-4 bg-[#FAF9F6] border-t border-[#EAE6DC] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#D4CFC2] rounded-md text-[#12261C] hover:border-[#142E22] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#142E22]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Dossier' : 'Copy Receipt'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#D4CFC2] rounded-md text-[#12261C] hover:border-[#142E22] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLedger();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#142E22] text-white rounded-md hover:bg-[#1D3F2F] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Table2 className="w-3.5 h-3.5 text-[#D4AD63]" />
              <span>Open Sales Team Ledger</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
