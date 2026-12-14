import React, { useRef, useState } from 'react';
import { ArrowDownRight, Check, Copy, ExternalLink, MapPin, TrainFront } from 'lucide-react';
import { CustomItineraryModal } from './components/CustomItineraryModal';
import { HeroShowcase, ResortImage } from './components/ResortMedia';
import { ScorecardDossier } from './components/ScorecardDossier';
import { TripConfiguratorForm } from './components/TripConfiguratorForm';
import {
  buildSuggestedGolfDays,
  dispatchItineraryToGoogleSheets,
  formatShortDate,
  generateReferenceCode,
  getDefaultDates,
  JPY_PER_GUEST_NIGHT,
  RESORT_INFO,
  RESORT_PHOTOS,
  summarizeRentalSets,
  USD_PER_GUEST_NIGHT,
} from './data/resortData';
import { BookingFormState, Currency, CustomItinerarySubmission } from './types/resort';

export default function App() {
  const defaults = getDefaultDates();
  const builderRef = useRef<HTMLElement>(null);

  const [currency, setCurrency] = useState<Currency>('USD');
  const [activeSubmission, setActiveSubmission] = useState<CustomItinerarySubmission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedGps, setCopiedGps] = useState(false);

  const [form, setForm] = useState<BookingFormState>({
    guests: 2,
    checkInDate: defaults.checkInIso,
    checkOutDate: defaults.checkOutIso,
    nights: defaults.nights,
    golfDays: buildSuggestedGolfDays(defaults.checkInIso, defaults.nights),
    golfScheduleNotes: '',
    accompanyingGuests: [''],
    rentalRequired: false,
    rentalSets: [],
    fullName: '',
    email: '',
    phone: '',
    country: 'United States',
    specialRequests: '',
  });

  const scrollToBuilder = () => {
    builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleInquirySubmit = async () => {
    setSubmitError(null);
    setIsSubmitting(true);

    const refId = generateReferenceCode();
    const totalRounds = form.guests * form.nights;
    const quotedUsd = totalRounds * USD_PER_GUEST_NIGHT;
    const quotedJpy = totalRounds * JPY_PER_GUEST_NIGHT;
    const golfDatesList = form.golfDays.map((d) => formatShortDate(d.playDate)).join(', ');

    const baseSubmission: Omit<CustomItinerarySubmission, 'dispatchStatus'> = {
      refId,
      submittedAt: new Date().toISOString(),
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      country: form.country,
      checkInDate: form.checkInDate,
      checkOutDate: form.checkOutDate,
      nights: form.nights,
      guests: form.guests,
      accompanyingGuests: form.accompanyingGuests.map((g) => g.trim()).filter(Boolean),
      totalRounds,
      golfDatesSummary: `${golfDatesList} (${totalRounds} ${totalRounds === 1 ? 'round' : 'rounds'} total)`,
      golfDays: form.golfDays,
      golfScheduleNotes: form.golfScheduleNotes.trim(),
      rentalRequired: form.rentalRequired,
      rentalSets: form.rentalRequired ? form.rentalSets : [],
      rentalBreakdownSummary: summarizeRentalSets(form.rentalRequired, form.rentalSets),
      specialRequests: form.specialRequests.trim(),
      quotedUsd,
      quotedJpy,
    };

    try {
      const dispatchStatus = await dispatchItineraryToGoogleSheets(baseSubmission);
      setActiveSubmission({
        ...baseSubmission,
        dispatchStatus,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your itinerary request right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyGps = async () => {
    try {
      await navigator.clipboard.writeText(RESORT_INFO.gps);
      setCopiedGps(true);
      setTimeout(() => setCopiedGps(false), 2000);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#17201B]">
      {/* Top Navigation Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-[#F7F6F2]/95 backdrop-blur-sm border-b border-[#E3DFD3]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Stacked Brand Nameplate */}
          <a
            href="#resort"
            className="flex flex-col justify-center leading-none shrink-0"
          >
            <span className="font-serif text-lg sm:text-[21px] font-semibold tracking-tight text-[#12261C] whitespace-nowrap">
              {RESORT_INFO.name}
            </span>
            <span className="text-[10px] tracking-[0.18em] text-[#8E6520] uppercase font-medium mt-0.5 whitespace-nowrap">
              {RESORT_INFO.romajiName}
            </span>
          </a>

          {/* Zone 2: 5 Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#434F48]">
            <a
              href="#resort"
              className="hover:text-[#12261C] hover:underline underline-offset-4 decoration-[#C8BFA8] transition-colors whitespace-nowrap shrink-0"
            >
              Resort
            </a>
            <a
              href="#course-specs"
              className="hover:text-[#12261C] hover:underline underline-offset-4 decoration-[#C8BFA8] transition-colors whitespace-nowrap shrink-0"
            >
              Course Specs
            </a>
            <a
              href="#package-cycle"
              className="hover:text-[#12261C] hover:underline underline-offset-4 decoration-[#C8BFA8] transition-colors whitespace-nowrap shrink-0"
            >
              Stay &amp; Play
            </a>
            <a
              href="#trip-builder"
              className="hover:text-[#12261C] hover:underline underline-offset-4 decoration-[#C8BFA8] transition-colors whitespace-nowrap shrink-0"
            >
              Trip Builder
            </a>
            <a
              href="#access"
              className="hover:text-[#12261C] hover:underline underline-offset-4 decoration-[#C8BFA8] transition-colors whitespace-nowrap shrink-0"
            >
              Access
            </a>
          </nav>

          {/* Zone 3: 1 Guest-Facing Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={scrollToBuilder}
              className="inline-flex items-center gap-2 bg-[#142E22] hover:bg-[#1D3F2F] text-white text-xs font-medium px-4 py-2 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142E22]"
            >
              <span>Request Itinerary</span>
              <ArrowDownRight className="w-3.5 h-3.5 text-[#D4AD63]" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Showcase, Resort Bento Grid & Course Specifications */}
        <HeroShowcase onConfigureClick={scrollToBuilder} />

        {/* Package Logic Overview Strip */}
        <section id="package-cycle" className="border-b border-[#E3DFD3] bg-[#FFFFFF]">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E6520] mb-1.5">
                  All-Inclusive Stay &amp; Play Entitlements
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#12261C] text-balance">
                  Everything Included for Each Night Booked
                </h2>
                <p className="text-sm text-[#434F48] leading-[1.65] mt-2.5 max-w-[46ch] text-pretty">
                  Every night booked per guest includes a Chef’s Seasonal Dinner, a Fairway-View Twin Suite stay, clubhouse breakfast, one 18-hole round with a GPS cart, and post-round lunch.
                </p>
                <p className="mt-2.5 pt-2.5 border-t border-[#EAE6DC] max-w-[46ch] text-xs font-medium text-[#142E22] flex items-start gap-2">
                  <TrainFront className="w-3.5 h-3.5 text-[#8E6520] mt-0.5 shrink-0" />
                  <span>
                    + Complimentary arrival pick-up &amp; final drop-off at JR Ishioka Station (once per stay).
                  </span>
                </p>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {[
                    { num: '01.', title: 'Chef’s Dinner', sub: 'Arrival Evening' },
                    { num: '02.', title: 'Fairway Suite', sub: 'Overnight Stay' },
                    { num: '03.', title: 'Clubhouse Breakfast', sub: 'Next Morning' },
                    { num: '04.', title: '18-Hole Golf', sub: 'With GPS Cart' },
                    { num: '05.', title: 'Clubhouse Lunch', sub: 'Post-Round Dining' },
                  ].map((item) => (
                    <div
                      key={item.num}
                      className="bg-[#F7F6F2] border border-[#E3DFD3] rounded-md px-2.5 py-3 flex flex-col justify-between"
                    >
                      <div>
                        <p className="font-mono text-[11px] text-[#8E6520]">{item.num}</p>
                        <p className="text-xs font-semibold text-[#12261C] mt-0.5 leading-snug tracking-[-0.01em]">
                          {item.title}
                        </p>
                      </div>
                      <p className="text-[11px] text-[#5E6962] mt-1.5">{item.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 tabular-nums">
                  {[
                    { label: '1 Guest · 1 Night', price: '$400 USD (¥64,500 JPY)' },
                    { label: '2 Guests · 1 Night', price: '$800 USD (¥129,000 JPY)' },
                    { label: '2 Guests · 2 Nights', price: '$1,600 USD (¥258,000 JPY)' },
                  ].map((tier) => (
                    <div
                      key={tier.label}
                      className="bg-[#F7F6F2] border border-[#E3DFD3] rounded-md px-3 py-2 flex flex-col gap-0.5"
                    >
                      <span className="text-[11px] text-[#5E6962]">{tier.label}</span>
                      <span className="text-xs font-semibold text-[#12261C] tabular-nums">
                        {tier.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Two-Column Interactive Concierge Workspace */}
        <section
          id="trip-builder"
          ref={builderRef}
          className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 lg:py-14"
        >
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E6520] mb-1.5">
                Private Golf Concierge Desk
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#12261C]">
                Build Your Custom Stay &amp; Play Itinerary
              </h2>
            </div>
            <p className="text-sm text-[#546059] max-w-md">
              Move through the three steps on the left to configure dates, tee times, and rental clubs while your Stay &amp; Play Scorecard updates live on the right.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column (60% -> 7 of 12 cols) */}
            <div className="lg:col-span-7">
              <TripConfiguratorForm
                form={form}
                onChange={setForm}
                onSubmitValid={handleInquirySubmit}
                isSubmitting={isSubmitting}
                submitError={submitError}
              />
            </div>

            {/* Right Column (40% -> 5 of 12 cols, Sticky on Desktop) */}
            <div className="lg:col-span-5">
              <ScorecardDossier
                form={form}
                currency={currency}
                onCurrencyChange={setCurrency}
              />
            </div>
          </div>
        </section>

        {/* Access & Transfer Section */}
        <section id="access" className="border-t border-[#E3DFD3] bg-white">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[#DCD7CA] bg-[#142E22]">
                  <ResortImage
                    src={RESORT_PHOTOS[1].src}
                    fallbackSrc={RESORT_PHOTOS[1].fallbackSrc}
                    alt={RESORT_PHOTOS[1].title}
                    title={RESORT_PHOTOS[1].title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <p className="absolute bottom-3 left-3.5 text-xs font-medium text-white tracking-wide">
                    Arrival Pavilion
                  </p>
                </div>
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[#DCD7CA] bg-[#142E22]">
                  <ResortImage
                    src={RESORT_PHOTOS[5].src}
                    fallbackSrc={RESORT_PHOTOS[5].fallbackSrc}
                    alt={RESORT_PHOTOS[5].title}
                    title={RESORT_PHOTOS[5].title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <p className="absolute bottom-3 left-3.5 text-xs font-medium text-white tracking-wide">
                    Reception Atrium
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E6520] mb-1.5">
                    Access &amp; Private Shuttle Transfer
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#12261C]">
                    Easy Rail Access from Tokyo
                  </h2>
                </div>
                <p className="text-sm leading-[1.65] text-[#434F48] max-w-[54ch] text-pretty">
                  Board a direct JR Joban Line train from Ueno Station to{' '}
                  <strong className="font-semibold text-[#12261C]">Ishioka Station</strong> (about 80 minutes), or connect via Ueno from Tokyo Station. Our private shuttle meets your arrival and returns you after your final lunch—included once per stay.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#EAE6DC] text-xs">
                  <div className="flex items-start gap-2.5">
                    <TrainFront className="w-4 h-4 text-[#142E22] mt-0.5 shrink-0" />
                    <div className="space-y-1">
                      <p className="font-semibold text-[#12261C] leading-snug">
                        Rail &amp; Shuttle Access
                      </p>
                      <p className="text-[#434F48] leading-snug tabular-nums">
                        JR Joban Line · Ueno → Ishioka (80 mins)
                      </p>
                      <p className="text-[#5E6962] leading-snug">
                        Complimentary Resort Shuttle (1 Round-Trip)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#142E22] mt-0.5 shrink-0" />
                    <div className="space-y-1">
                      <p className="font-semibold text-[#12261C] leading-snug">
                        Resort Coordinates
                      </p>
                      <p className="font-mono text-[#434F48] leading-snug whitespace-nowrap tabular-nums">
                        {RESORT_INFO.gps}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 leading-snug">
                        <button
                          type="button"
                          onClick={handleCopyGps}
                          className="inline-flex items-center gap-1 font-medium text-[#142E22] hover:text-[#8E6520] cursor-pointer whitespace-nowrap"
                        >
                          {copiedGps ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Coordinates</span>
                            </>
                          )}
                        </button>
                        <a
                          href="https://www.google.com/maps/search/?api=1&query=36.162607,140.210414"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#142E22] hover:text-[#8E6520] underline underline-offset-2 decoration-[#C8BFA8] hover:decoration-[#8E6520] whitespace-nowrap"
                        >
                          <span>Open in Google Maps</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Resort Footer — Strictly Public Facing */}
      <footer className="border-t border-[#DCD7CA] bg-[#142E22] text-white/85 pb-24 lg:pb-10 pt-10">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-serif text-xl font-semibold text-white">
              {RESORT_INFO.name}{' '}
              <span className="text-sm font-normal text-[#D4AD63] ml-1.5">
                {RESORT_INFO.japaneseName}
              </span>
            </p>
            <p className="text-[10px] tracking-[0.18em] text-[#D4AD63] uppercase font-medium">
              {RESORT_INFO.romajiName}
            </p>
            <p className="text-xs text-white/75 pt-0.5">
              Operated by <strong className="font-medium text-white">{RESORT_INFO.operator}</strong>
            </p>
            <p className="text-xs text-white/75">{RESORT_INFO.address}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-white/75">
            <a href="#resort" className="hover:text-white transition-colors">
              Resort Gallery
            </a>
            <a href="#course-specs" className="hover:text-white transition-colors">
              Course Specs
            </a>
            <a href="#package-cycle" className="hover:text-white transition-colors">
              Stay &amp; Play
            </a>
            <a href="#trip-builder" className="hover:text-white transition-colors">
              Trip Builder
            </a>
            <a href="#access" className="hover:text-white transition-colors">
              Access
            </a>
          </div>
        </div>
      </footer>

      {/* Custom Itinerary Confirmation Modal */}
      <CustomItineraryModal
        submission={activeSubmission}
        onClose={() => setActiveSubmission(null)}
      />
    </div>
  );
}
