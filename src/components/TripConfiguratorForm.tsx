import React, { useState } from 'react';
import { Minus, Plus, Send } from 'lucide-react';
import {
  addDaysToIso,
  buildSuggestedGolfDays,
  COUNTRY_OPTIONS,
  diffDaysBetweenIso,
  TEE_TIME_OPTIONS,
  toIsoDate,
} from '../data/resortData';
import {
  BookingFormState,
  ClubGender,
  Handedness,
  RentalClubSet,
  ShaftFlex,
} from '../types/resort';

interface TripConfiguratorFormProps {
  form: BookingFormState;
  onChange: React.Dispatch<React.SetStateAction<BookingFormState>>;
  onSubmitValid: () => void;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  checkInDate?: string;
  checkOutDate?: string;
}

export const TripConfiguratorForm: React.FC<TripConfiguratorFormProps> = ({
  form,
  onChange,
  onSubmitValid,
}) => {
  const [errors, setErrors] = useState<FormErrors>({});
  const todayIso = toIsoDate(new Date());

  const updateGuests = (nextGuests: number) => {
    const clamped = Math.max(1, Math.min(16, nextGuests));
    onChange((prev) => {
      const targetAccLen = Math.max(0, clamped - 1);
      const nextAcc = Array.from({ length: targetAccLen }, (_, i) => prev.accompanyingGuests[i] || '');

      let nextSets = prev.rentalSets;
      if (prev.rentalRequired) {
        if (prev.rentalSets.length === 0) {
          nextSets = Array.from({ length: clamped }, (_, i) => ({
            id: `set-${Date.now()}-${i}`,
            gender: "Men's" as ClubGender,
            shaft: 'Regular' as ShaftFlex,
            handedness: 'Right-handed' as Handedness,
          }));
        }
      }

      return {
        ...prev,
        guests: clamped,
        accompanyingGuests: nextAcc,
        rentalSets: nextSets,
      };
    });
  };

  const updateNights = (nextNights: number) => {
    const clamped = Math.max(1, Math.min(14, nextNights));
    onChange((prev) => {
      const nextCheckOut = addDaysToIso(prev.checkInDate, clamped);
      return {
        ...prev,
        nights: clamped,
        checkOutDate: nextCheckOut,
        golfDays: buildSuggestedGolfDays(prev.checkInDate, clamped, prev.golfDays),
      };
    });
  };

  const handleCheckInChange = (nextCheckIn: string) => {
    if (!nextCheckIn) return;
    onChange((prev) => {
      const nextCheckOut = addDaysToIso(nextCheckIn, prev.nights);
      return {
        ...prev,
        checkInDate: nextCheckIn,
        checkOutDate: nextCheckOut,
        golfDays: buildSuggestedGolfDays(nextCheckIn, prev.nights, prev.golfDays),
      };
    });
    setErrors((e) => ({ ...e, checkInDate: undefined, checkOutDate: undefined }));
  };

  const handleCheckOutChange = (nextCheckOut: string) => {
    if (!nextCheckOut) return;
    onChange((prev) => {
      if (nextCheckOut <= prev.checkInDate) {
        const minOut = addDaysToIso(prev.checkInDate, 1);
        return {
          ...prev,
          checkOutDate: minOut,
          nights: 1,
          golfDays: buildSuggestedGolfDays(prev.checkInDate, 1, prev.golfDays),
        };
      }
      const computedNights = Math.min(14, diffDaysBetweenIso(prev.checkInDate, nextCheckOut));
      const syncedOut = addDaysToIso(prev.checkInDate, computedNights);
      return {
        ...prev,
        checkOutDate: syncedOut,
        nights: computedNights,
        golfDays: buildSuggestedGolfDays(prev.checkInDate, computedNights, prev.golfDays),
      };
    });
    setErrors((e) => ({ ...e, checkOutDate: undefined }));
  };

  const updateGolfDay = (dayIndex: number, field: 'playDate' | 'teeTimePreference', value: string) => {
    onChange((prev) => ({
      ...prev,
      golfDays: prev.golfDays.map((d) =>
        d.dayIndex === dayIndex ? { ...d, [field]: value } : d
      ),
    }));
  };

  const toggleRentalRequired = (required: boolean) => {
    onChange((prev) => {
      if (!required) {
        return { ...prev, rentalRequired: false };
      }
      const initialCount = prev.rentalSets.length > 0 ? prev.rentalSets.length : prev.guests;
      const sets: RentalClubSet[] =
        prev.rentalSets.length > 0
          ? prev.rentalSets
          : Array.from({ length: initialCount }, (_, i) => ({
              id: `set-${Date.now()}-${i}`,
              gender: "Men's",
              shaft: 'Regular',
              handedness: 'Right-handed',
            }));
      return { ...prev, rentalRequired: true, rentalSets: sets };
    });
  };

  const updateRentalSetCount = (nextCount: number) => {
    const clamped = Math.max(1, Math.min(16, nextCount));
    onChange((prev) => {
      const nextSets: RentalClubSet[] = Array.from({ length: clamped }, (_, i) => {
        if (prev.rentalSets[i]) return prev.rentalSets[i];
        return {
          id: `set-${Date.now()}-${i}`,
          gender: "Men's",
          shaft: 'Regular',
          handedness: 'Right-handed',
        };
      });
      return { ...prev, rentalSets: nextSets };
    });
  };

  const updateSingleRentalSet = <K extends keyof Omit<RentalClubSet, 'id'>>(
    idx: number,
    key: K,
    val: RentalClubSet[K]
  ) => {
    onChange((prev) => ({
      ...prev,
      rentalSets: prev.rentalSets.map((s, i) => (i === idx ? { ...s, [key]: val } : s)),
    }));
  };

  const applyFirstSetToAll = () => {
    onChange((prev) => {
      if (prev.rentalSets.length <= 1) return prev;
      const first = prev.rentalSets[0];
      return {
        ...prev,
        rentalSets: prev.rentalSets.map((s) => ({
          ...s,
          gender: first.gender,
          shaft: first.shaft,
          handedness: first.handedness,
        })),
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter the lead traveller’s full name.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address for your dossier.';
    }
    const digitsOnly = form.phone.replace(/[^\d+]/g, '');
    if (digitsOnly.length < 7) {
      nextErrors.phone = 'Please enter a valid contact phone number with country code.';
    }
    if (!form.checkInDate) {
      nextErrors.checkInDate = 'Select a check-in date.';
    }
    if (!form.checkOutDate || form.checkOutDate <= form.checkInDate) {
      nextErrors.checkOutDate = 'Check-out must be after check-in.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmitValid();
  };

  const totalRounds = form.guests * form.nights;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#DCD7CA] rounded-lg p-6 sm:p-8 space-y-10"
    >
      {/* STEP 01: STAY & GOLF PARAMETERS */}
      <section aria-labelledby="step-01-heading">
        <div className="pb-4 border-b border-[#EAE6DC]">
          <h2 id="step-01-heading" className="font-serif text-2xl sm:text-[26px] font-semibold text-[#12261C]">
            01. Stay &amp; Golf Parameters
          </h2>
          <p className="text-sm text-[#546059] mt-1">
            Configure your group size, resort dates, and tee-off days. Every adjustment updates your Stay &amp; Play Scorecard live.
          </p>
        </div>

        <div className="pt-6 space-y-6">
          {/* Guests & Nights Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Number of Guests */}
            <div>
              <label className="block text-xs font-semibold text-[#142E22] mb-2">
                Number of Guests
              </label>
              <div className="flex items-center justify-between border border-[#D4CFC2] rounded-md bg-[#FAF9F6] px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => updateGuests(form.guests - 1)}
                  disabled={form.guests <= 1}
                  aria-label="Decrease guests"
                  className="w-9 h-9 flex items-center justify-center rounded text-[#142E22] hover:bg-[#EAE6DC] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="text-center">
                  <span className="font-mono text-lg font-semibold text-[#12261C] tabular-nums">
                    {form.guests}
                  </span>
                  <span className="text-xs text-[#5E6962] ml-1.5">
                    {form.guests === 1 ? 'Guest' : 'Guests'}
                    {form.guests >= 8 ? ' (Group 8+)' : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => updateGuests(form.guests + 1)}
                  disabled={form.guests >= 16}
                  aria-label="Increase guests"
                  className="w-9 h-9 flex items-center justify-center rounded text-[#142E22] hover:bg-[#EAE6DC] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                {[1, 2, 4, 8].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => updateGuests(preset)}
                    className={`px-2.5 py-1 text-xs font-mono rounded border transition-colors cursor-pointer whitespace-nowrap ${
                      form.guests === preset || (preset === 8 && form.guests >= 8)
                        ? 'bg-[#142E22] text-white border-[#142E22]'
                        : 'bg-white text-[#434F48] border-[#D4CFC2] hover:border-[#142E22]'
                    }`}
                  >
                    {preset === 8 ? '8+' : `${preset}G`}
                  </button>
                ))}
              </div>
            </div>

            {/* Number of Nights */}
            <div>
              <label className="block text-xs font-semibold text-[#142E22] mb-2">
                Number of Nights (Synced with Dates)
              </label>
              <div className="flex items-center justify-between border border-[#D4CFC2] rounded-md bg-[#FAF9F6] px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => updateNights(form.nights - 1)}
                  disabled={form.nights <= 1}
                  aria-label="Decrease nights"
                  className="w-9 h-9 flex items-center justify-center rounded text-[#142E22] hover:bg-[#EAE6DC] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="text-center">
                  <span className="font-mono text-lg font-semibold text-[#12261C] tabular-nums">
                    {form.nights}
                  </span>
                  <span className="text-xs text-[#5E6962] ml-1.5">
                    {form.nights === 1 ? 'Night' : 'Nights'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => updateNights(form.nights + 1)}
                  disabled={form.nights >= 14}
                  aria-label="Increase nights"
                  className="w-9 h-9 flex items-center justify-center rounded text-[#142E22] hover:bg-[#EAE6DC] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                {[1, 2, 3, 5].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => updateNights(preset)}
                    className={`px-2.5 py-1 text-xs font-mono rounded border transition-colors cursor-pointer whitespace-nowrap ${
                      form.nights === preset
                        ? 'bg-[#142E22] text-white border-[#142E22]'
                        : 'bg-white text-[#434F48] border-[#D4CFC2] hover:border-[#142E22]'
                    }`}
                  >
                    {preset}N
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Check-in & Check-out Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="checkInDate" className="block text-xs font-semibold text-[#142E22] mb-1.5">
                Check-in Date (Evening Arrival &amp; Dinner)
              </label>
              <input
                id="checkInDate"
                type="date"
                min={todayIso}
                value={form.checkInDate}
                onChange={(e) => handleCheckInChange(e.target.value)}
                aria-invalid={Boolean(errors.checkInDate)}
                className="w-full h-11 px-3 text-sm font-mono bg-white border border-[#D4CFC2] rounded-md text-[#12261C] focus:outline-none focus:border-[#142E22]"
              />
              {errors.checkInDate && (
                <p className="text-xs text-[#9E2A2B] mt-1">{errors.checkInDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="checkOutDate" className="block text-xs font-semibold text-[#142E22] mb-1.5">
                Check-out Date (After Final Round &amp; Lunch)
              </label>
              <input
                id="checkOutDate"
                type="date"
                min={addDaysToIso(form.checkInDate, 1)}
                value={form.checkOutDate}
                onChange={(e) => handleCheckOutChange(e.target.value)}
                aria-invalid={Boolean(errors.checkOutDate)}
                className="w-full h-11 px-3 text-sm font-mono bg-white border border-[#D4CFC2] rounded-md text-[#12261C] focus:outline-none focus:border-[#142E22]"
              />
              {errors.checkOutDate && (
                <p className="text-xs text-[#9E2A2B] mt-1">{errors.checkOutDate}</p>
              )}
            </div>
          </div>

          {/* Auto-calculated Golf Dates & Number of Rounds */}
          <div className="pt-4 border-t border-[#EFECE4]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-[#142E22]">
                  Golf Dates &amp; Number of Rounds
                </h3>
                <p className="text-xs text-[#5E6962]">
                  Auto-calculated at <span className="font-mono font-medium text-[#12261C]">{form.guests} Guests × {form.nights} Nights = {totalRounds} Rounds</span> (18-hole championship play). Adjust play dates or preferred tee times below.
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-[#8E6520] tabular-nums">
                {totalRounds} {totalRounds === 1 ? 'Round' : 'Rounds'} Total
              </span>
            </div>

            <div className="space-y-2.5">
              {form.golfDays.map((day) => (
                <div
                  key={day.dayIndex}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-[#FAF9F6] border border-[#E5E0D4] rounded-md p-3"
                >
                  <div className="sm:col-span-3">
                    <span className="text-xs font-semibold text-[#142E22]">
                      Round Day {day.dayIndex}
                    </span>
                    <span className="block text-[11px] font-mono text-[#5E6962] tabular-nums">
                      {form.guests} {form.guests === 1 ? 'round' : 'rounds'}
                    </span>
                  </div>
                  <div className="sm:col-span-4">
                    <label className="sr-only" htmlFor={`golf-date-${day.dayIndex}`}>
                      Golf Play Date Day {day.dayIndex}
                    </label>
                    <input
                      id={`golf-date-${day.dayIndex}`}
                      type="date"
                      value={day.playDate}
                      onChange={(e) => updateGolfDay(day.dayIndex, 'playDate', e.target.value)}
                      className="w-full h-9 px-2.5 text-xs font-mono bg-white border border-[#D4CFC2] rounded text-[#12261C] focus:outline-none focus:border-[#142E22]"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="sr-only" htmlFor={`tee-time-${day.dayIndex}`}>
                      Tee Time Preference Day {day.dayIndex}
                    </label>
                    <select
                      id={`tee-time-${day.dayIndex}`}
                      value={day.teeTimePreference}
                      onChange={(e) => updateGolfDay(day.dayIndex, 'teeTimePreference', e.target.value)}
                      className="w-full h-9 px-2.5 text-xs bg-white border border-[#D4CFC2] rounded text-[#12261C] focus:outline-none focus:border-[#142E22]"
                    >
                      {TEE_TIME_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3">
              <label htmlFor="golfScheduleNotes" className="block text-xs font-medium text-[#546059] mb-1">
                Optional Golf Schedule Notes (e.g., two-group pairing, extra caddie request)
              </label>
              <input
                id="golfScheduleNotes"
                type="text"
                value={form.golfScheduleNotes}
                onChange={(e) => onChange((p) => ({ ...p, golfScheduleNotes: e.target.value }))}
                placeholder="e.g., Prefer consecutive morning tee times on Day 2"
                className="w-full h-10 px-3 text-sm bg-white border border-[#D4CFC2] rounded-md text-[#12261C] placeholder:text-[#969F99] focus:outline-none focus:border-[#142E22]"
              />
            </div>
          </div>

          {/* Optional Accompanying Guest Names (Dynamic when Guests > 1) */}
          {form.guests > 1 && (
            <div className="pt-4 border-t border-[#EFECE4]">
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <h3 className="text-sm font-semibold text-[#142E22]">
                  Accompanying Guest Names (Optional)
                </h3>
                <span className="text-xs text-[#5E6962]">
                  Helpful for tee-sheet &amp; room allocation
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {form.accompanyingGuests.map((guestName, index) => (
                  <div key={index}>
                    <label
                      htmlFor={`accompanying-guest-${index}`}
                      className="block text-[11px] font-medium text-[#5E6962] mb-1"
                    >
                      Guest {index + 2} Full Name
                    </label>
                    <input
                      id={`accompanying-guest-${index}`}
                      type="text"
                      value={guestName}
                      onChange={(e) => {
                        const val = e.target.value;
                        onChange((prev) => ({
                          ...prev,
                          accompanyingGuests: prev.accompanyingGuests.map((g, i) =>
                            i === index ? val : g
                          ),
                        }));
                      }}
                      placeholder={`Guest ${index + 2} name (optional)`}
                      className="w-full h-10 px-3 text-sm bg-white border border-[#D4CFC2] rounded-md text-[#12261C] placeholder:text-[#969F99] focus:outline-none focus:border-[#142E22]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* STEP 02: RENTAL CLUB SET-UP */}
      <section aria-labelledby="step-02-heading" className="pt-8 border-t border-[#DCD7CA]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EAE6DC]">
          <div>
            <h2 id="step-02-heading" className="font-serif text-2xl sm:text-[26px] font-semibold text-[#12261C]">
              02. Rental Club Set-Up
            </h2>
            <p className="text-sm text-[#546059] mt-1">
              Travel light on the Shinkansen—specify bespoke rental sets prepared at our bag drop.
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#F2EFE8] border border-[#DCD7CA] rounded-md shrink-0"
            role="group"
            aria-label="Rental clubs required"
          >
            <button
              type="button"
              onClick={() => toggleRentalRequired(false)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                !form.rentalRequired
                  ? 'bg-white text-[#12261C] shadow-sm'
                  : 'text-[#546059] hover:text-[#12261C]'
              }`}
            >
              No (Own Clubs)
            </button>
            <button
              type="button"
              onClick={() => toggleRentalRequired(true)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                form.rentalRequired
                  ? 'bg-[#142E22] text-white shadow-sm'
                  : 'text-[#546059] hover:text-[#12261C]'
              }`}
            >
              Yes, Reserve Sets
            </button>
          </div>
        </div>

        {form.rentalRequired && (
          <div className="pt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#142E22]">
                  Number of Rental Sets
                </label>
                <p className="text-xs text-[#5E6962]">
                  Configure player type, shaft flex, and handedness for each set.
                </p>
              </div>
              <div className="flex items-center gap-3">
                {form.rentalSets.length > 1 && (
                  <button
                    type="button"
                    onClick={applyFirstSetToAll}
                    className="text-xs font-medium text-[#142E22] hover:text-[#8E6520] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Match Set 1 to All
                  </button>
                )}
                <div className="flex items-center border border-[#D4CFC2] rounded-md bg-[#FAF9F6] px-1.5 py-1">
                  <button
                    type="button"
                    onClick={() => updateRentalSetCount(form.rentalSets.length - 1)}
                    disabled={form.rentalSets.length <= 1}
                    aria-label="Decrease rental sets"
                    className="w-8 h-8 flex items-center justify-center rounded text-[#142E22] hover:bg-[#EAE6DC] disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-sm font-semibold text-[#12261C] px-3 tabular-nums">
                    {form.rentalSets.length} {form.rentalSets.length === 1 ? 'Set' : 'Sets'}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateRentalSetCount(form.rentalSets.length + 1)}
                    disabled={form.rentalSets.length >= 16}
                    aria-label="Increase rental sets"
                    className="w-8 h-8 flex items-center justify-center rounded text-[#142E22] hover:bg-[#EAE6DC] disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#EAE6DC] border border-[#DCD7CA] rounded-md overflow-hidden">
              {form.rentalSets.map((set, idx) => (
                <div
                  key={set.id}
                  className="bg-[#FAF9F6] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="shrink-0">
                    <span className="font-mono text-xs font-semibold text-[#142E22]">
                      Set {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="block text-[11px] text-[#5E6962]">Full 14-Club Bag</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                    {/* Men's / Ladies' */}
                    <div>
                      <span className="block text-[11px] text-[#5E6962] mb-1">Player Spec</span>
                      <div className="grid grid-cols-2 p-0.5 bg-white border border-[#D4CFC2] rounded">
                        {(["Men's", "Ladies'"] as ClubGender[]).map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => updateSingleRentalSet(idx, 'gender', g)}
                            className={`py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                              set.gender === g
                                ? 'bg-[#142E22] text-white'
                                : 'text-[#434F48] hover:text-[#12261C]'
                            }`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Regular / Stiff */}
                    <div>
                      <span className="block text-[11px] text-[#5E6962] mb-1">Shaft Flex</span>
                      <div className="grid grid-cols-2 p-0.5 bg-white border border-[#D4CFC2] rounded">
                        {(['Regular', 'Stiff'] as ShaftFlex[]).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => updateSingleRentalSet(idx, 'shaft', s)}
                            className={`py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                              set.shaft === s
                                ? 'bg-[#142E22] text-white'
                                : 'text-[#434F48] hover:text-[#12261C]'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Right-handed / Left-handed */}
                    <div>
                      <span className="block text-[11px] text-[#5E6962] mb-1">Handedness</span>
                      <div className="grid grid-cols-2 p-0.5 bg-white border border-[#D4CFC2] rounded">
                        {(['Right-handed', 'Left-handed'] as Handedness[]).map((h) => (
                          <button
                            key={h}
                            type="button"
                            onClick={() => updateSingleRentalSet(idx, 'handedness', h)}
                            className={`py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                              set.handedness === h
                                ? 'bg-[#142E22] text-white'
                                : 'text-[#434F48] hover:text-[#12261C]'
                            }`}
                          >
                            {h === 'Right-handed' ? 'Right' : 'Left'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* STEP 03: LEAD TRAVELLER DETAILS & SPECIAL REQUESTS */}
      <section aria-labelledby="step-03-heading" className="pt-8 border-t border-[#DCD7CA]">
        <div className="pb-4 border-b border-[#EAE6DC]">
          <h2 id="step-03-heading" className="font-serif text-2xl sm:text-[26px] font-semibold text-[#12261C]">
            03. Lead Traveller Details &amp; Special Requests
          </h2>
          <p className="text-sm text-[#546059] mt-1">
            Receive an instant booking inquiry receipt with a unique reference code for our Nishiyama Tourism sales concierge.
          </p>
        </div>

        <div className="pt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="fullName" className="block text-xs font-semibold text-[#142E22] mb-1.5">
                Full Name <span className="text-[#9E2A2B]">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => {
                  onChange((p) => ({ ...p, fullName: e.target.value }));
                  if (errors.fullName) setErrors((er) => ({ ...er, fullName: undefined }));
                }}
                aria-invalid={Boolean(errors.fullName)}
                placeholder="e.g., Alistair Montgomery"
                className={`w-full h-11 px-3 text-sm bg-white border rounded-md text-[#12261C] placeholder:text-[#969F99] focus:outline-none ${
                  errors.fullName
                    ? 'border-[#9E2A2B] focus:border-[#9E2A2B]'
                    : 'border-[#D4CFC2] focus:border-[#142E22]'
                }`}
              />
              {errors.fullName && <p className="text-xs text-[#9E2A2B] mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-[#142E22] mb-1.5">
                Email Address <span className="text-[#9E2A2B]">*</span>
              </label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => {
                  onChange((p) => ({ ...p, email: e.target.value }));
                  if (errors.email) setErrors((er) => ({ ...er, email: undefined }));
                }}
                aria-invalid={Boolean(errors.email)}
                placeholder="name@company.com"
                className={`w-full h-11 px-3 text-sm bg-white border rounded-md text-[#12261C] placeholder:text-[#969F99] focus:outline-none ${
                  errors.email
                    ? 'border-[#9E2A2B] focus:border-[#9E2A2B]'
                    : 'border-[#D4CFC2] focus:border-[#142E22]'
                }`}
              />
              {errors.email && <p className="text-xs text-[#9E2A2B] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-semibold text-[#142E22] mb-1.5">
                Phone Number (with Country Code) <span className="text-[#9E2A2B]">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => {
                  onChange((p) => ({ ...p, phone: e.target.value }));
                  if (errors.phone) setErrors((er) => ({ ...er, phone: undefined }));
                }}
                aria-invalid={Boolean(errors.phone)}
                placeholder="+1 415 555 0192"
                className={`w-full h-11 px-3 text-sm font-mono bg-white border rounded-md text-[#12261C] placeholder:text-[#969F99] focus:outline-none ${
                  errors.phone
                    ? 'border-[#9E2A2B] focus:border-[#9E2A2B]'
                    : 'border-[#D4CFC2] focus:border-[#142E22]'
                }`}
              />
              {errors.phone && <p className="text-xs text-[#9E2A2B] mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="country" className="block text-xs font-semibold text-[#142E22] mb-1.5">
                Country of Residence
              </label>
              <select
                id="country"
                value={form.country}
                onChange={(e) => onChange((p) => ({ ...p, country: e.target.value }))}
                className="w-full h-11 px-3 text-sm bg-white border border-[#D4CFC2] rounded-md text-[#12261C] focus:outline-none focus:border-[#142E22]"
              >
                {COUNTRY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="specialRequests" className="block text-xs font-semibold text-[#142E22] mb-1.5">
              Message &amp; Special Requests
            </label>
            <textarea
              id="specialRequests"
              rows={4}
              value={form.specialRequests}
              onChange={(e) => onChange((p) => ({ ...p, specialRequests: e.target.value }))}
              placeholder="Share dietary requirements for Kaiseki dinners, preferred tee times, room configurations, or JR Joban Line train arrival times at Ishioka Station..."
              className="w-full p-3 text-sm bg-white border border-[#D4CFC2] rounded-md text-[#12261C] placeholder:text-[#969F99] focus:outline-none focus:border-[#142E22]"
            />
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-[#5E6962]">
              No payment is charged now. Submitting logs your custom dossier and issues an instant reference code.
            </p>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 bg-[#142E22] hover:bg-[#1D3F2F] text-white text-sm font-semibold px-6 py-3 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142E22]"
            >
              <Send className="w-4 h-4 text-[#D4AD63]" />
              <span>Submit Inquiry</span>
            </button>
          </div>
        </div>
      </section>
    </form>
  );
};
