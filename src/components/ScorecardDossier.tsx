import React, { useState } from 'react';
import { ChevronUp, TrainFront, X } from 'lucide-react';
import {
  formatJpy,
  formatReadableDate,
  formatShortDate,
  formatUsd,
  JPY_PER_GUEST_NIGHT,
  RESORT_INFO,
  USD_PER_GUEST_NIGHT,
} from '../data/resortData';
import { BookingFormState, Currency } from '../types/resort';

interface ScorecardDossierProps {
  form: BookingFormState;
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
}

const CYCLE_STEPS = [
  { num: '①', label: 'Dinner', detail: 'Seasonal Kaiseki & Wagyu' },
  { num: '②', label: 'Hotel Stay', detail: 'On-Course Luxury Suite' },
  { num: '③', label: 'Breakfast', detail: 'Clubhouse Morning Dining' },
  { num: '④', label: '18-Hole Golf Play', detail: 'Championship Course & Cart' },
  { num: '⑤', label: 'Lunch', detail: 'Post-Round Clubhouse Meal' },
];

const ScorecardContent: React.FC<ScorecardDossierProps> = ({
  form,
  currency,
  onCurrencyChange,
}) => {
  const unitMultiplier = form.guests * form.nights;
  const totalUsd = unitMultiplier * USD_PER_GUEST_NIGHT;
  const totalJpy = unitMultiplier * JPY_PER_GUEST_NIGHT;

  const primaryTotal = currency === 'USD' ? formatUsd(totalUsd) : formatJpy(totalJpy);
  const secondaryTotal = currency === 'USD' ? formatJpy(totalJpy) : formatUsd(totalUsd);
  const unitRateLabel =
    currency === 'USD'
      ? `${formatUsd(USD_PER_GUEST_NIGHT)} / guest / night`
      : `${formatJpy(JPY_PER_GUEST_NIGHT)} / guest / night`;

  const namedAccompanying = form.accompanyingGuests.filter((n) => n.trim().length > 0);

  return (
    <div className="bg-white border border-[#DCD7CA] rounded-lg shadow-sm overflow-hidden">
      {/* Scorecard Header */}
      <div className="bg-[#142E22] text-white px-5 py-4 border-b border-[#0E2219]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Bespoke Club Crest SVG */}
            <svg
              className="w-8 h-8 text-[#D4AD63] shrink-0"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="18" cy="18" r="16.5" stroke="currentColor" strokeWidth="1.2" />
              <path
                d="M18 7v15m0-15l7 3.5-7 3.5"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9 24.5c2.8-2 5.9-3 9-3s6.2 1 9 3"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <p className="text-[11px] font-medium text-[#D4AD63] tracking-wide">
                Stay &amp; Play Scorecard · Trip Dossier
              </p>
              <h3 className="font-serif text-xl font-semibold leading-tight text-white">
                {RESORT_INFO.name}
              </h3>
            </div>
          </div>

          {/* USD / JPY Switcher */}
          <div
            className="inline-flex items-center bg-[#0C1E15] p-0.5 rounded-md border border-white/15 shrink-0"
            role="group"
            aria-label="Select display currency"
          >
            <button
              type="button"
              onClick={() => onCurrencyChange('USD')}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                currency === 'USD'
                  ? 'bg-[#D4AD63] text-[#112219]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              USD $
            </button>
            <button
              type="button"
              onClick={() => onCurrencyChange('JPY')}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                currency === 'JPY'
                  ? 'bg-[#D4AD63] text-[#112219]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              JPY ¥
            </button>
          </div>
        </div>

        {/* Live Total Strip */}
        <div className="mt-4 pt-3.5 border-t border-white/15 flex items-baseline justify-between gap-4">
          <div>
            <p className="text-xs text-white/70">Estimated Package Total</p>
            <p className="text-[11px] font-mono text-[#D4AD63] mt-0.5 tabular-nums">
              {form.guests} {form.guests === 1 ? 'Guest' : 'Guests'} × {form.nights}{' '}
              {form.nights === 1 ? 'Night' : 'Nights'} · {unitRateLabel}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-2xl font-semibold text-white tabular-nums">
              {primaryTotal}
            </p>
            <p className="font-mono text-xs text-white/70 tabular-nums">{secondaryTotal}</p>
          </div>
        </div>
      </div>

      {/* Scorecard Body */}
      <div className="p-5 space-y-5 text-sm">
        {/* Stay Window & Party */}
        <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#EAE6DC]">
          <div>
            <p className="text-xs text-[#5E6962]">Stay Dates</p>
            <p className="font-medium text-[#12261C] mt-0.5 tabular-nums">
              {formatShortDate(form.checkInDate)} → {formatShortDate(form.checkOutDate)}
            </p>
            <p className="text-xs text-[#5E6962] mt-0.5 tabular-nums">
              {formatReadableDate(form.checkInDate)} ({form.nights}{' '}
              {form.nights === 1 ? 'night' : 'nights'})
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5E6962]">Traveller Party</p>
            <p className="font-medium text-[#12261C] mt-0.5 tabular-nums">
              {form.guests} {form.guests === 1 ? 'Golfer' : 'Golfers'}
            </p>
            <p className="text-xs text-[#5E6962] mt-0.5 truncate">
              {form.fullName.trim()
                ? `${form.fullName.trim()}${
                    namedAccompanying.length > 0 ? ` + ${namedAccompanying.length} named` : ''
                  }`
                : 'Lead traveller pending'}
            </p>
          </div>
        </div>

        {/* Included Once Per Stay */}
        <div className="pb-4 border-b border-[#EAE6DC]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-[#142E22]">Included Once Per Stay</p>
            <span className="font-mono text-xs text-[#5E6962] tabular-nums">1 Round-Trip</span>
          </div>
          <div className="bg-[#F7F6F2] border border-[#E5E0D4] rounded-md p-3 space-y-1.5 text-xs text-[#2C3A32]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <TrainFront className="w-3.5 h-3.5 text-[#8E6520] shrink-0" />
                Arrival Pick-up from Ishioka Station
              </span>
              <span className="font-mono text-[#5E6962]">Included</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <TrainFront className="w-3.5 h-3.5 text-[#8E6520] shrink-0" />
                Final Drop-off at Ishioka Station
              </span>
              <span className="font-mono text-[#5E6962]">Included</span>
            </div>
          </div>
        </div>

        {/* Repeating Stay & Play Cycle */}
        <div className="pb-4 border-b border-[#EAE6DC]">
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <p className="text-xs font-semibold text-[#142E22]">
              Repeating Stay &amp; Play Scorecard Cycle
            </p>
            <span className="font-mono text-xs text-[#8E6520] font-medium tabular-nums">
              {unitMultiplier}× Cycle Total
            </span>
          </div>
          <p className="text-xs text-[#5E6962] mb-3">
            Steps ①–⑤ repeat for each night and guest booked ({form.guests} × {form.nights} ={' '}
            <span className="font-mono font-medium text-[#12261C] tabular-nums">
              {unitMultiplier}
            </span>{' '}
            each).
          </p>

          {/* Compact Horizontal Cycle Ribbon */}
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] font-medium text-[#142E22] bg-[#F7F6F2] border border-[#E5E0D4] rounded-md px-3 py-2 mb-3">
            <span>① Dinner</span>
            <span className="text-[#9E9788]" aria-hidden="true">→</span>
            <span>② Hotel Stay</span>
            <span className="text-[#9E9788]" aria-hidden="true">→</span>
            <span>③ Breakfast</span>
            <span className="text-[#9E9788]" aria-hidden="true">→</span>
            <span>④ 18-Hole Golf</span>
            <span className="text-[#9E9788]" aria-hidden="true">→</span>
            <span>⑤ Lunch</span>
          </div>

          {/* Scorecard Line-Item Ledger Table */}
          <div className="border border-[#E5E0D4] rounded-md overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F6F2] border-b border-[#E5E0D4] text-[#5E6962]">
                  <th className="py-2 px-3 font-medium">Cycle Item</th>
                  <th className="py-2 px-3 font-medium">Formula</th>
                  <th className="py-2 px-3 font-medium text-right">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {CYCLE_STEPS.map((step) => (
                  <tr key={step.num} className="bg-white">
                    <td className="py-2 px-3">
                      <span className="font-medium text-[#12261C]">
                        {step.num} {step.label}
                      </span>
                      <span className="block text-[11px] text-[#66736B]">{step.detail}</span>
                    </td>
                    <td className="py-2 px-3 font-mono text-[11px] text-[#5E6962] tabular-nums">
                      {form.guests}G × {form.nights}N
                    </td>
                    <td className="py-2 px-3 font-mono font-semibold text-[#12261C] text-right tabular-nums">
                      {unitMultiplier}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tee-Time / Golf Dates Schedule */}
        <div className="pb-4 border-b border-[#EAE6DC]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-[#142E22]">Scheduled Golf Rounds</p>
            <span className="font-mono text-xs text-[#12261C] font-semibold tabular-nums">
              {unitMultiplier} {unitMultiplier === 1 ? 'Round' : 'Rounds'} (18-Hole)
            </span>
          </div>
          <ul className="space-y-1.5 text-xs">
            {form.golfDays.map((day) => (
              <li
                key={day.dayIndex}
                className="flex items-center justify-between gap-2 text-[#2C3A32]"
              >
                <span className="font-mono tabular-nums">
                  Day {day.dayIndex} · {formatShortDate(day.playDate)}
                </span>
                <span className="text-[#5E6962] truncate">
                  {form.guests} {form.guests === 1 ? 'round' : 'rounds'} · {day.teeTimePreference}
                </span>
              </li>
            ))}
          </ul>
          {form.golfScheduleNotes.trim() && (
            <p className="mt-2 text-[11px] text-[#5E6962] italic">
              Note: {form.golfScheduleNotes.trim()}
            </p>
          )}
        </div>

        {/* Rental Club Specs */}
        <div className="pb-4 border-b border-[#EAE6DC]">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-xs font-semibold text-[#142E22]">Rental Club Set-Up</p>
            <span className="font-mono text-xs text-[#5E6962] tabular-nums">
              {form.rentalRequired ? `${form.rentalSets.length} Set(s)` : 'Not Required'}
            </span>
          </div>
          {!form.rentalRequired ? (
            <p className="text-xs text-[#5E6962]">Travellers bringing personal golf bags.</p>
          ) : (
            <ul className="space-y-1 text-xs text-[#2C3A32]">
              {form.rentalSets.map((set, idx) => (
                <li
                  key={set.id}
                  className="flex items-center justify-between font-mono text-[11px] bg-[#F7F6F2] px-2.5 py-1.5 rounded border border-[#EAE6DC]"
                >
                  <span className="font-semibold text-[#142E22]">Set {idx + 1}</span>
                  <span>
                    {set.gender} · {set.shaft} · {set.handedness}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Accompanying Guests (if > 1 and any filled) */}
        {form.guests > 1 && (
          <div>
            <p className="text-xs font-semibold text-[#142E22] mb-1">
              Group Roster ({form.guests} Guests)
            </p>
            <p className="text-xs text-[#5E6962] leading-relaxed">
              {form.fullName.trim() || 'Lead Traveller'}
              {namedAccompanying.length > 0 ? `, ${namedAccompanying.join(', ')}` : ''}
              {form.guests - 1 - namedAccompanying.length > 0
                ? ` (+ ${form.guests - 1 - namedAccompanying.length} guest${
                    form.guests - 1 - namedAccompanying.length > 1 ? 's' : ''
                  } TBA)`
                : ''}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export const ScorecardDossier: React.FC<ScorecardDossierProps> = (props) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { form, currency, onCurrencyChange } = props;
  const unitMultiplier = form.guests * form.nights;
  const totalUsd = unitMultiplier * USD_PER_GUEST_NIGHT;
  const totalJpy = unitMultiplier * JPY_PER_GUEST_NIGHT;
  const primaryTotal = currency === 'USD' ? formatUsd(totalUsd) : formatJpy(totalJpy);

  return (
    <>
      {/* Desktop Sticky Scorecard */}
      <aside className="hidden lg:block lg:sticky lg:top-6" aria-label="Live Trip Dossier Scorecard">
        <ScorecardContent {...props} />
      </aside>

      {/* Mobile Compact Bottom Bar (<= 15% mobile viewport height) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#142E22] text-white border-t border-white/15 px-4 py-2.5 shadow-lg">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] text-[#D4AD63] font-mono tabular-nums truncate">
              {form.guests}G × {form.nights}N · {unitMultiplier} {unitMultiplier === 1 ? 'Round' : 'Rounds'}
            </p>
            <p className="font-mono text-base font-semibold text-white tabular-nums">
              {primaryTotal}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onCurrencyChange(currency === 'USD' ? 'JPY' : 'USD')}
              className="px-2.5 py-2 text-xs font-mono bg-[#0C1E15] border border-white/20 rounded text-white/90 cursor-pointer"
            >
              {currency}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex items-center gap-1.5 bg-[#D4AD63] text-[#112219] text-xs font-semibold px-3.5 py-2 rounded cursor-pointer whitespace-nowrap"
            >
              <span>Scorecard</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Full Scorecard Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/70 flex items-end justify-center p-2 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Stay and Play Scorecard"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-lg relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex justify-end p-2 bg-transparent pointer-events-none">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close scorecard"
                className="pointer-events-auto bg-[#0C1E15] text-white p-2 rounded-full border border-white/20 shadow"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="-mt-10">
              <ScorecardContent {...props} />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
