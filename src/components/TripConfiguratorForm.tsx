import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2, Minus, Plus, Send } from 'lucide-react';
import {
  addDaysToIso,
  buildSuggestedGolfDays,
  COUNTRY_OPTIONS,
  diffDaysBetweenIso,
  formatReadableDate,
  formatShortDate,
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
  onSubmitValid: () => Promise<void>;
  isSubmitting: boolean;
  submitError: string | null;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  checkInDate?: string;
  checkOutDate?: string;
}

type WizardStep = 1 | 2 | 3;

const WIZARD_STEPS: { step: WizardStep; label: string; title: string }[] = [
  { step: 1, label: '01', title: 'Stay & Tee Times' },
  { step: 2, label: '02', title: 'Rental Clubs' },
  { step: 3, label: '03', title: 'Guest Details' },
];

export const TripConfiguratorForm: React.FC<TripConfiguratorFormProps> = ({
  form,
  onChange,
  onSubmitValid,
  isSubmitting,
  submitError,
}) => {
  const [activeStep, setActiveStep] = useState<WizardStep>(1);
  const [startOnArrivalDay, setStartOnArrivalDay] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const todayIso = toIsoDate(new Date());

  const updateGuests = (nextGuests: number) => {
    const clamped = Math.max(1, Math.min(16, nextGuests));
    onChange((prev) => {
      const targetAccLen = Math.max(0, clamped - 1);
      const nextAcc = Array.from(
        { length: targetAccLen },
        (_, i) => prev.accompanyingGuests[i] || ''
      );

      let nextSets = prev.rentalSets;
      if (prev.rentalRequired && prev.rentalSets.length === 0) {
        nextSets = Array.from({ length: clamped }, (_, i) => ({
          id: `set-${Date.now()}-${i}`,
          gender: "Men's" as ClubGender,
          shaft: 'Regular' as ShaftFlex,
          handedness: 'Right-handed' as Handedness,
        }));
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
        golfDays: buildSuggestedGolfDays(
          prev.checkInDate,
          clamped,
          prev.golfDays,
          startOnArrivalDay
        ),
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
        golfDays: buildSuggestedGolfDays(
          nextCheckIn,
          prev.nights,
          prev.golfDays,
          startOnArrivalDay
        ),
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
          golfDays: buildSuggestedGolfDays(
            prev.checkInDate,
            1,
            prev.golfDays,
            startOnArrivalDay
          ),
        };
      }
      const computedNights = Math.min(14, diffDaysBetweenIso(prev.checkInDate, nextCheckOut));
      const syncedOut = addDaysToIso(prev.checkInDate, computedNights);
      return {
        ...prev,
        checkOutDate: syncedOut,
        nights: computedNights,
        golfDays: buildSuggestedGolfDays(
          prev.checkInDate,
          computedNights,
          prev.golfDays,
          startOnArrivalDay
        ),
      };
    });
    setErrors((e) => ({ ...e, checkOutDate: undefined }));
  };

  const handleSchedulePatternChange = (arrivalDayStart: boolean) => {
    setStartOnArrivalDay(arrivalDayStart);
    onChange((prev) => ({
      ...prev,
      golfDays: buildSuggestedGolfDays(prev.checkInDate, prev.nights, undefined, arrivalDayStart),
    }));
  };

  const updateGolfDay = (
    dayIndex: number,
    field: 'playDate' | 'teeTimePreference',
    value: string
  ) => {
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

  const validateStepOne = (): boolean => {
    const stepErrors: FormErrors = {};
    if (!form.checkInDate) {
      stepErrors.checkInDate = 'Select a check-in date.';
    }
    if (!form.checkOutDate || form.checkOutDate <= form.checkInDate) {
      stepErrors.checkOutDate = 'Check-out must be after check-in.';
    }
    if (Object.keys(stepErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...stepErrors }));
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (activeStep === 1 && !validateStepOne()) return;
    setActiveStep((prev) => (prev < 3 ? ((prev + 1) as WizardStep) : prev));
  };

  const handleStepTabClick = (target: WizardStep) => {
    if (target > 1 && !validateStepOne()) return;
    setActiveStep(target);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter the lead traveller’s full name.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address for your itinerary.';
    }
    const digitsOnly = form.phone.replace(/[^\d+]/g, '');
    if (digitsOnly.length < 7) {
      nextErrors.phone = 'Please enter a valid phone number with country code.';
    }
    if (!form.checkInDate) {
      nextErrors.checkInDate = 'Select a check-in date.';
    }
    if (!form.checkOutDate || form.checkOutDate <= form.checkInDate) {
      nextErrors.checkOutDate = 'Check-out must be after check-in.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.checkInDate || nextErrors.checkOutDate) {
        setActiveStep(1);
      } else {
        setActiveStep(3);
      }
      return;
    }

    setErrors({});
    await onSubmitValid();
  };

  const totalRounds = form.guests * form.nights;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#DCD7CA] rounded-lg overflow-hidden"
    >
      {/* Multi-Step Wizard Navigation Bar */}
      <div
        className="grid grid-cols-3 border-b border-[#DCD7CA] bg-[#FAF9F6]"
        role="tablist"
        aria-label="Trip configuration steps"
      >
        {WIZARD_STEPS.map((item) => {
          const isActive = activeStep === item.step;
          const isCompleted = activeStep > item.step;
          return (
            <button
              key={item.step}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleStepTabClick(item.step)}
              className={`px-3 sm:px-5 py-3.5 text-left border-b-2 transition-colors cursor-pointer flex items-center gap-2.5 ${
                isActive
                  ? 'border-[#142E22] bg-white text-[#12261C]'
                  : 'border-transparent text-[#5E6962] hover:text-[#12261C] hover:bg-white/60'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-[11px] font-semibold shrink-0 ${
                  isActive
                    ? 'bg-[#142E22] text-white'
                    : isCompleted
                    ? 'bg-[#E5E0D4] text-[#142E22]'
                    : 'bg-[#ECE8DD] text-[#5E6962]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : item.label}
              </span>
              <span className="text-xs font-semibold truncate">{item.title}</span>
            </button>
          );
        })}
      </div>

      <div className="p-6 sm:p-8">
        {/* STEP 01: STAY & TEE TIMES */}
        {activeStep === 1 && (
          <section aria-labelledby="step-01-heading" className="space-y-6">
            <div className="pb-4 border-b border-[#EAE6DC]">
              <h2
                id="step-01-heading"
                className="font-serif text-2xl sm:text-[26px] font-semibold text-[#12261C]"
              >
                01. Stay &amp; Tee-Time Preferences
              </h2>
              <p className="text-sm text-[#546059] mt-1">
                Configure your group size, resort dates, and preferred morning tee times. Your scorecard updates live on the right.
              </p>
            </div>

            {/* Guests & Nights Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-[#142E22] mb-2">
                  Number of Golfers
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
                      {form.guests >= 8 ? ' (8+)' : ''}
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
                <label
                  htmlFor="checkInDate"
                  className="block text-xs font-semibold text-[#142E22] mb-1.5"
                >
                  Check-in Date (Afternoon Arrival &amp; Dinner)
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
                <label
                  htmlFor="checkOutDate"
                  className="block text-xs font-semibold text-[#142E22] mb-1.5"
                >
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

            {/* Tee-Off Schedule & Rounds */}
            <div className="pt-4 border-t border-[#EFECE4]">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#142E22]">
                    Tee-Off Dates &amp; Championship Rounds
                  </h3>
                  <p className="text-xs text-[#5E6962]">
                    Includes{' '}
                    <span className="font-mono font-medium text-[#12261C]">
                      {totalRounds} {totalRounds === 1 ? 'Round' : 'Rounds'}
                    </span>{' '}
                    with GPS Golf Carts. Choose morning play after each night or tee off on your arrival afternoon.
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#8E6520] tabular-nums">
                  {totalRounds} {totalRounds === 1 ? 'Round' : 'Rounds'} Total
                </span>
              </div>

              <div
                className="inline-flex flex-wrap items-center p-1 bg-[#F2EFE8] border border-[#DCD7CA] rounded-md mb-3"
                role="group"
                aria-label="Play schedule pattern"
              >
                <button
                  type="button"
                  onClick={() => handleSchedulePatternChange(false)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    !startOnArrivalDay
                      ? 'bg-white text-[#12261C] shadow-sm'
                      : 'text-[#546059] hover:text-[#12261C]'
                  }`}
                >
                  Morning After Each Night
                </button>
                <button
                  type="button"
                  onClick={() => handleSchedulePatternChange(true)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    startOnArrivalDay
                      ? 'bg-[#142E22] text-white shadow-sm'
                      : 'text-[#546059] hover:text-[#12261C]'
                  }`}
                >
                  Start Golf on Arrival Day
                </button>
              </div>

              {startOnArrivalDay && (
                <div className="bg-[#FDF9F0] border border-[#E6D3A8] rounded-md px-3.5 py-2.5 text-xs text-[#4A3B1B] leading-relaxed mb-3">
                  Your{' '}
                  <strong className="font-semibold text-[#2E220B] tabular-nums">
                    {form.nights}-night
                  </strong>{' '}
                  package still includes{' '}
                  <strong className="font-semibold text-[#2E220B] tabular-nums">
                    {form.nights} {form.nights === 1 ? 'round' : 'rounds'} per guest
                  </strong>{' '}
                  ({totalRounds} {totalRounds === 1 ? 'round' : 'rounds'} total), shifted forward to begin on your arrival afternoon. Check-out day (
                  <span className="font-mono tabular-nums">{formatShortDate(form.checkOutDate)}</span>
                  ) includes clubhouse breakfast and shuttle transfer to JR Ishioka Station only—no golf is scheduled on departure day.
                </div>
              )}

              <p className="text-[11px] text-[#5E6962] mb-2.5">
                Select your preferred tee-off window for each round (18-hole round takes approx. 4.5 hrs).
              </p>

              <div className="space-y-2.5">
                {form.golfDays.map((day) => (
                  <div
                    key={day.dayIndex}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-[#FAF9F6] border border-[#E5E0D4] rounded-md p-3"
                  >
                    <div className="sm:col-span-3">
                      <span className="text-xs font-semibold text-[#142E22]">
                        Round {day.dayIndex} Tee Off
                      </span>
                      <span className="block text-[11px] font-mono text-[#5E6962] tabular-nums">
                        {form.guests} {form.guests === 1 ? 'player' : 'players'}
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
                        onChange={(e) =>
                          updateGolfDay(day.dayIndex, 'teeTimePreference', e.target.value)
                        }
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

                {startOnArrivalDay && (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-[#FDF9F0]/60 border border-dashed border-[#D4CFC2] rounded-md p-3">
                    <div className="sm:col-span-3">
                      <span className="text-xs font-semibold text-[#142E22]">
                        Check-Out Day
                      </span>
                      <span className="block text-[11px] text-[#5E6962]">
                        Departure morning
                      </span>
                    </div>
                    <div className="sm:col-span-4">
                      <span className="inline-flex items-center h-9 px-2.5 text-xs font-mono text-[#434F48] tabular-nums">
                        {form.checkOutDate}
                      </span>
                    </div>
                    <div className="sm:col-span-5">
                      <p className="text-xs font-medium text-[#4A3B1B]">
                        Clubhouse Breakfast &amp; Ishioka Station Shuttle (No Golf)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-3">
                <label
                  htmlFor="golfScheduleNotes"
                  className="block text-xs font-medium text-[#546059] mb-1"
                >
                  Optional Tee-Sheet Notes (e.g., two-foursome pairing, caddie request)
                </label>
                <input
                  id="golfScheduleNotes"
                  type="text"
                  value={form.golfScheduleNotes}
                  onChange={(e) =>
                    onChange((p) => ({ ...p, golfScheduleNotes: e.target.value }))
                  }
                  placeholder="e.g., Requesting caddie service and consecutive morning tee times"
                  className="w-full h-10 px-3 text-sm bg-white border border-[#D4CFC2] rounded-md text-[#12261C] placeholder:text-[#969F99] focus:outline-none focus:border-[#142E22]"
                />
              </div>
            </div>

            {/* Optional Accompanying Guest Names */}
            {form.guests > 1 && (
              <div className="pt-4 border-t border-[#EFECE4]">
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-[#142E22]">
                    Accompanying Guest Names (Optional)
                  </h3>
                  <span className="text-xs text-[#5E6962]">
                    Helpful for tee-sheet &amp; suite allocation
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

            <div className="pt-4 border-t border-[#EAE6DC] flex justify-end">
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex items-center gap-2 bg-[#142E22] hover:bg-[#1D3F2F] text-white text-sm font-medium px-5 py-2.5 rounded-md transition-colors cursor-pointer"
              >
                <span>Continue to Rental Clubs</span>
                <ArrowRight className="w-4 h-4 text-[#D4AD63]" />
              </button>
            </div>
          </section>
        )}

        {/* STEP 02: RENTAL CLUB SET-UP */}
        {activeStep === 2 && (
          <section aria-labelledby="step-02-heading" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EAE6DC]">
              <div>
                <h2
                  id="step-02-heading"
                  className="font-serif text-2xl sm:text-[26px] font-semibold text-[#12261C]"
                >
                  02. Rental Club Set-Up
                </h2>
                <p className="text-sm text-[#546059] mt-1">
                  Forward your personal bag ahead via Yamato Takkyubin or reserve bespoke rental sets staged at our bag drop—so you can travel hands-free on the JR Joban Line.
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

            {!form.rentalRequired ? (
              <div className="bg-[#FAF9F6] border border-[#E5E0D4] rounded-md p-6 text-sm text-[#434F48]">
                <p className="font-medium text-[#12261C]">
                  Travelling with Personal Golf Bags or Takkyubin Courier
                </p>
                <p className="mt-1 text-xs text-[#5E6962] leading-relaxed">
                  You may send your golf bag ahead directly to our clubhouse via Yamato Takkyubin courier, or bring travel cases aboard our private shuttle van from Ishioka Station. If anyone in your group prefers rental clubs, select “Yes, Reserve Sets” above.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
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

            <div className="pt-4 border-t border-[#EAE6DC] flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#434F48] hover:text-[#12261C] px-3 py-2 rounded border border-[#D4CFC2] hover:border-[#142E22] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex items-center gap-2 bg-[#142E22] hover:bg-[#1D3F2F] text-white text-sm font-medium px-5 py-2.5 rounded-md transition-colors cursor-pointer"
              >
                <span>Continue to Guest Details</span>
                <ArrowRight className="w-4 h-4 text-[#D4AD63]" />
              </button>
            </div>
          </section>
        )}

        {/* STEP 03: LEAD TRAVELLER DETAILS & SPECIAL REQUESTS */}
        {activeStep === 3 && (
          <section aria-labelledby="step-03-heading" className="space-y-6">
            <div className="pb-4 border-b border-[#EAE6DC]">
              <h2
                id="step-03-heading"
                className="font-serif text-2xl sm:text-[26px] font-semibold text-[#12261C]"
              >
                03. Lead Traveller Details &amp; Special Requests
              </h2>
              <p className="text-sm text-[#546059] mt-1">
                Submit your preferences directly to our Nishiyama Tourism concierge desk. Our team verifies tee times and suites within 1 business day.
              </p>
            </div>

            {/* Compact Pre-Submission Trip Snapshot */}
            <div className="bg-[#FAF9F6] border border-[#E5E0D4] rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#434F48] tabular-nums">
                <strong className="text-[#12261C]">
                  {formatReadableDate(form.checkInDate)} → {formatReadableDate(form.checkOutDate)}
                </strong>{' '}
                · {form.guests} {form.guests === 1 ? 'Golfer' : 'Golfers'} · {form.nights}{' '}
                {form.nights === 1 ? 'Night' : 'Nights'} · {totalRounds} Rounds
              </span>
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className="text-[#142E22] underline underline-offset-4 hover:text-[#8E6520] cursor-pointer"
              >
                Edit Dates
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-xs font-semibold text-[#142E22] mb-1.5"
                >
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
                {errors.fullName && (
                  <p className="text-xs text-[#9E2A2B] mt-1">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[#142E22] mb-1.5"
                >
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
                <label
                  htmlFor="phone"
                  className="block text-xs font-semibold text-[#142E22] mb-1.5"
                >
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
                <label
                  htmlFor="country"
                  className="block text-xs font-semibold text-[#142E22] mb-1.5"
                >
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
              <label
                htmlFor="specialRequests"
                className="block text-xs font-semibold text-[#142E22] mb-1.5"
              >
                Message &amp; Special Requests
              </label>
              <textarea
                id="specialRequests"
                rows={4}
                value={form.specialRequests}
                onChange={(e) => onChange((p) => ({ ...p, specialRequests: e.target.value }))}
                placeholder="Share dietary requirements for Chef’s Seasonal Dinners, preferred tee times, Fairway-View Twin Suite requests, or JR Joban Line arrival times at Ishioka Station..."
                className="w-full p-3 text-sm bg-white border border-[#D4CFC2] rounded-md text-[#12261C] placeholder:text-[#969F99] focus:outline-none focus:border-[#142E22]"
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="p-3 bg-[#FDF4F4] border border-[#E7B5B5] rounded-md text-xs text-[#9E2A2B]"
              >
                {submitError}
              </div>
            )}

            <div className="pt-4 border-t border-[#EAE6DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#434F48] hover:text-[#12261C] px-3 py-2 rounded border border-[#D4CFC2] hover:border-[#142E22] transition-colors cursor-pointer self-start sm:self-auto"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <p className="text-xs text-[#5E6962]">
                  No charge now. Concierge confirms within 1 business day.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 bg-[#142E22] hover:bg-[#1D3F2F] disabled:opacity-60 text-white text-sm font-semibold px-6 py-3 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142E22]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#D4AD63]" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#D4AD63]" />
                      <span>Request Custom Itinerary</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </form>
  );
};
