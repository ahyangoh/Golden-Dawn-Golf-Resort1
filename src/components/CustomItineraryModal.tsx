import React, { useState } from 'react';
import { Check, Clock, Copy, Printer, X } from 'lucide-react';
import { formatJpy, formatReadableDate, formatUsd, RESORT_INFO } from '../data/resortData';
import { CustomItinerarySubmission } from '../types/resort';

interface CustomItineraryModalProps {
  submission: CustomItinerarySubmission | null;
  onClose: () => void;
}

export const CustomItineraryModal: React.FC<CustomItineraryModalProps> = ({
  submission,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!submission) return null;

  const nightlyUnitCount = submission.guests * submission.nights;

  const buildPlainTextSummary = () => {
    const lines = [
      `GOLDEN DAWN GOLF RESORT · ${RESORT_INFO.romajiName} (${RESORT_INFO.japaneseName})`,
      `CUSTOM ITINERARY SUMMARY — PENDING CONCIERGE CONFIRMATION`,
      `Reference Code: ${submission.refId}`,
      `Operator: ${RESORT_INFO.operator}`,
      `Address: ${RESORT_INFO.address}`,
      `--------------------------------------------------`,
      `Lead Traveller: ${submission.fullName} (${submission.country})`,
      `Email: ${submission.email} | Phone: ${submission.phone}`,
      `Party Size: ${submission.guests} Guest(s)${
        submission.accompanyingGuests.length > 0
          ? ` | Accompanying: ${submission.accompanyingGuests.join(', ')}`
          : ''
      }`,
      `Stay Dates: ${formatReadableDate(submission.checkInDate)} to ${formatReadableDate(
        submission.checkOutDate
      )} (${submission.nights} Night(s))`,
      `Transfers (Once Per Stay): Arrival Pick-up & Final Drop-off at ${RESORT_INFO.station}`,
      `Nightly Stay & Play Entitlements (${nightlyUnitCount} Guest-Night(s)):`,
      `  - ${nightlyUnitCount} Chef's Seasonal Dinner(s), ${nightlyUnitCount} Fairway-View Twin Suite Night(s), ${nightlyUnitCount} Clubhouse Breakfast(s), ${nightlyUnitCount}x 18-Hole Championship Round(s) with GPS Golf Cart, ${nightlyUnitCount} Clubhouse Lunch(es)`,
      `Golf Tee-Off Schedule: ${submission.golfDatesSummary}`,
      submission.golfScheduleNotes ? `Golf Notes: ${submission.golfScheduleNotes}` : '',
      `Rental Club Set-Up: ${submission.rentalBreakdownSummary}`,
      submission.specialRequests ? `Special Requests: ${submission.specialRequests}` : '',
      `--------------------------------------------------`,
      `Estimated Package Total: ${formatUsd(submission.quotedUsd)} (${formatJpy(
        submission.quotedJpy
      )})`,
      `Note: Our concierge specialists will confirm tee times and suite allocation within 1 business day.`,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextSummary());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="itinerary-summary-title"
      onClick={onClose}
    >
      <div
        id="printable-itinerary"
        className="w-full max-w-2xl bg-white border border-[#DCD7CA] rounded-lg shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#142E22] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#D4AD63]">
              Custom Itinerary Summary · Pending Concierge Confirmation
            </p>
            <h2 id="itinerary-summary-title" className="font-serif text-2xl font-semibold mt-0.5">
              {RESORT_INFO.name}
            </h2>
            <p className="text-[10px] tracking-[0.16em] text-[#D4AD63] uppercase font-medium mt-0.5">
              {RESORT_INFO.romajiName} · {RESORT_INFO.japaneseName}
            </p>
            <p className="text-xs text-white/75 mt-1">
              {RESORT_INFO.operator} · {RESORT_INFO.address}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <p className="text-[11px] text-white/70">Reference Code</p>
              <p className="font-mono text-base font-semibold text-[#D4AD63] tabular-nums">
                {submission.refId}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close summary"
              className="no-print p-1.5 text-white/75 hover:text-white rounded hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Concierge Confirmation Window Banner */}
        <div
          className={`px-6 py-3.5 border-b flex items-start gap-3 ${
            submission.dispatchStatus === 'preview'
              ? 'bg-[#FDF8EE] border-[#E6D3A8]'
              : 'bg-[#F7F6F2] border-[#E3DFD3]'
          }`}
        >
          <Clock className="w-4 h-4 text-[#8E6520] mt-0.5 shrink-0" />
          {submission.dispatchStatus === 'delivered' ? (
            <p className="text-xs text-[#2C3A32] leading-relaxed">
              <strong className="font-semibold text-[#12261C]">
                Pending Concierge Confirmation:
              </strong>{' '}
              Your custom itinerary request has been dispatched to our golf concierge team. A specialist will verify tee-time availability and Fairway-View Twin Suite allocation and reply to{' '}
              <span className="font-mono text-[#12261C]">{submission.email}</span> within{' '}
              <strong className="font-semibold text-[#12261C]">24 hours</strong>.
            </p>
          ) : (
            <p className="text-xs text-[#4A3B1B] leading-relaxed">
              <strong className="font-semibold text-[#2E220B]">
                Local Preview Mode (Email Not Dispatched):
              </strong>{' '}
              Direct email delivery to the concierge inbox is currently inactive in preview mode. Please use{' '}
              <strong className="font-semibold">Copy Itinerary</strong> or{' '}
              <strong className="font-semibold">Print Summary</strong> below to save your itinerary, and allow 24 hours once live concierge dispatch is enabled.
            </p>
          )}
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 text-sm text-[#12261C] max-h-[68vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#EAE6DC]">
            <div>
              <p className="text-xs text-[#5E6962]">Lead Traveller</p>
              <p className="font-semibold text-[#12261C] mt-0.5">{submission.fullName}</p>
              <p className="text-xs text-[#434F48] mt-0.5">{submission.country}</p>
              <p className="font-mono text-xs text-[#5E6962] mt-1">
                {submission.email} · {submission.phone}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5E6962]">Stay &amp; Party</p>
              <p className="font-mono text-xs font-semibold text-[#12261C] mt-0.5 tabular-nums">
                {formatReadableDate(submission.checkInDate)} →{' '}
                {formatReadableDate(submission.checkOutDate)}
              </p>
              <p className="text-xs text-[#434F48] mt-0.5 tabular-nums">
                {submission.guests} {submission.guests === 1 ? 'Guest' : 'Guests'} ·{' '}
                {submission.nights} {submission.nights === 1 ? 'Night' : 'Nights'} ·{' '}
                {submission.totalRounds} Championship Rounds
              </p>
              {submission.accompanyingGuests.length > 0 && (
                <p className="text-xs text-[#5E6962] mt-1">
                  Accompanying: {submission.accompanyingGuests.join(', ')}
                </p>
              )}
            </div>
          </div>

          <div className="pb-4 border-b border-[#EAE6DC]">
            <p className="text-xs font-semibold text-[#142E22] mb-2">
              Stay &amp; Play Package Inclusions
            </p>
            <div className="bg-[#FAF9F6] border border-[#E5E0D4] rounded-md p-3.5 text-xs space-y-2">
              <div className="flex justify-between gap-4">
                <span className="text-[#434F48]">
                  Private Transfers ({RESORT_INFO.station})
                </span>
                <span className="font-mono font-medium text-[#12261C] shrink-0">
                  1 Round-Trip
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#434F48]">
                  Nightly Entitlements (Chef’s Seasonal Dinner, Fairway-View Twin Suite, Clubhouse Breakfast, 18-Hole Round with GPS Golf Cart &amp; Clubhouse Lunch)
                </span>
                <span className="font-mono font-medium text-[#12261C] shrink-0 tabular-nums">
                  {nightlyUnitCount} Guest-{nightlyUnitCount === 1 ? 'Night' : 'Nights'}
                </span>
              </div>
              <div className="flex justify-between gap-4 pt-2 border-t border-[#EAE6DC]">
                <span className="text-[#434F48]">Scheduled Tee-Off Dates</span>
                <span className="font-mono text-[#12261C] text-right">
                  {submission.golfDatesSummary}
                </span>
              </div>
              <div className="flex justify-between items-start gap-4">
                <span className="text-[#434F48] shrink-0">Rental Club Set-Up</span>
                {submission.rentalRequired && submission.rentalSets.length > 0 ? (
                  <div className="flex flex-wrap justify-end gap-1.5 max-w-sm">
                    {Array.from(
                      submission.rentalSets
                        .reduce((acc, s) => {
                          const hand = s.handedness === 'Right-handed' ? 'RH' : 'LH';
                          const key = `${s.gender} · ${s.shaft} · ${hand}`;
                          acc.set(key, (acc.get(key) || 0) + 1);
                          return acc;
                        }, new Map<string, number>())
                        .entries()
                    ).map(([spec, count]) => (
                      <span
                        key={spec}
                        className="inline-flex items-center px-2 py-0.5 rounded bg-[#F7F6F2] border border-[#DCD7CA] text-[11px] text-[#12261C] font-medium"
                      >
                        {count}× {spec}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-[#12261C] text-right max-w-xs">
                    {submission.rentalBreakdownSummary}
                  </span>
                )}
              </div>
            </div>
          </div>

          {(submission.golfScheduleNotes || submission.specialRequests) && (
            <div className="pb-4 border-b border-[#EAE6DC] text-xs space-y-1.5">
              {submission.golfScheduleNotes && (
                <p>
                  <span className="font-semibold text-[#142E22]">Tee-Time Notes:</span>{' '}
                  <span className="text-[#434F48]">{submission.golfScheduleNotes}</span>
                </p>
              )}
              {submission.specialRequests && (
                <p>
                  <span className="font-semibold text-[#142E22]">Special Requests:</span>{' '}
                  <span className="text-[#434F48]">{submission.specialRequests}</span>
                </p>
              )}
            </div>
          )}

          {/* Total Box */}
          <div className="flex items-center justify-between bg-[#F7F6F2] border border-[#DCD7CA] rounded-md p-4">
            <div>
              <p className="text-xs font-semibold text-[#142E22]">Estimated Package Total</p>
              <p className="text-xs text-[#5E6962]">
                Calculated at $400 USD / ¥64,500 JPY per guest per night (excludes optional add-ons such as caddie fees or club rentals, confirmed in final quote)
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-xl font-semibold text-[#12261C] tabular-nums">
                {formatUsd(submission.quotedUsd)}
              </p>
              <p className="font-mono text-xs text-[#5E6962] tabular-nums">
                {formatJpy(submission.quotedJpy)}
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
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#142E22]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? 'Copied Summary' : 'Copy Itinerary'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#D4CFC2] rounded-md text-[#12261C] hover:border-[#142E22] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Summary</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[#142E22] text-white rounded-md hover:bg-[#1D3F2F] transition-colors cursor-pointer whitespace-nowrap"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
