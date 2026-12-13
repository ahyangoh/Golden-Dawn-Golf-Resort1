import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, MapPin, Table2, TrainFront } from 'lucide-react';
import { InquiryReceiptModal } from './components/InquiryReceiptModal';
import { HeroShowcase, ResortImage } from './components/ResortMedia';
import { SalesLedgerModal } from './components/SalesLedgerModal';
import { ScorecardDossier } from './components/ScorecardDossier';
import { TripConfiguratorForm } from './components/TripConfiguratorForm';
import {
  buildSuggestedGolfDays,
  formatShortDate,
  generateNextRefId,
  getDefaultDates,
  INITIAL_SAMPLE_INQUIRIES,
  JPY_PER_GUEST_NIGHT,
  loadStoredInquiries,
  RESORT_INFO,
  RESORT_PHOTOS,
  saveStoredInquiries,
  summarizeRentalSets,
  USD_PER_GUEST_NIGHT,
} from './data/resortData';
import { BookingFormState, Currency, SalesInquiryRecord } from './types/resort';

export default function App() {
  const defaults = getDefaultDates();
  const builderRef = useRef<HTMLElement>(null);

  const [currency, setCurrency] = useState<Currency>('USD');
  const [inquiries, setInquiries] = useState<SalesInquiryRecord[]>(() => loadStoredInquiries());
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<SalesInquiryRecord | null>(null);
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

  useEffect(() => {
    saveStoredInquiries(inquiries);
  }, [inquiries]);

  const scrollToBuilder = () => {
    builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleInquirySubmit = () => {
    const refId = generateNextRefId(inquiries);
    const totalRounds = form.guests * form.nights;
    const quotedUsd = totalRounds * USD_PER_GUEST_NIGHT;
    const quotedJpy = totalRounds * JPY_PER_GUEST_NIGHT;
    const golfDatesList = form.golfDays.map((d) => formatShortDate(d.playDate)).join(', ');

    const newRecord: SalesInquiryRecord = {
      refId,
      createdAt: new Date().toISOString(),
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

    setInquiries((prev) => [newRecord, ...prev]);
    setActiveReceipt(newRecord);
  };

  const handleDeleteInquiry = (refId: string) => {
    setInquiries((prev) => prev.filter((item) => item.refId !== refId));
  };

  const handleResetSamples = () => {
    setInquiries(INITIAL_SAMPLE_INQUIRIES);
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
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#resort"
            className="font-serif text-xl sm:text-[22px] font-semibold tracking-tight text-[#12261C] whitespace-nowrap shrink-0"
          >
            Golden Dawn Golf Resort
          </a>

          {/* Zone 2: 4 Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#434F48]">
            <a
              href="#resort"
              className="hover:text-[#12261C] hover:underline underline-offset-4 decoration-[#C8BFA8] transition-colors whitespace-nowrap shrink-0"
            >
              Resort
            </a>
            <a
              href="#package-cycle"
              className="hover:text-[#12261C] hover:underline underline-offset-4 decoration-[#C8BFA8] transition-colors whitespace-nowrap shrink-0"
            >
              Package Cycle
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

          {/* Zone 3: 1 Primary Action — Sales Team Ledger Trigger with Live Count */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setLedgerOpen(true)}
              className="inline-flex items-center gap-2 bg-[#142E22] hover:bg-[#1D3F2F] text-white text-xs font-medium px-4 py-2 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142E22]"
            >
              <Table2 className="w-3.5 h-3.5 text-[#D4AD63]" />
              <span className="tabular-nums">Sales Team Ledger ({inquiries.length})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Showcase & Resort Bento Grid */}
        <HeroShowcase onConfigureClick={scrollToBuilder} />

        {/* Package Logic Overview Strip */}
        <section id="package-cycle" className="border-b border-[#E3DFD3] bg-[#FFFFFF]">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-[#8E6520] mb-1">
                  All-Inclusive Stay &amp; Play Architecture
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#12261C] text-balance">
                  One Seamless Loop Per Guest, Per Night
                </h2>
                <p className="text-sm text-[#434F48] mt-2 leading-relaxed">
                  Every night stayed pairs evening Kaiseki dining and an on-course suite with morning breakfast, 18 holes of championship golf, and post-round lunch—plus round-trip Ishioka Station shuttle service once per stay.
                </p>
              </div>

              <div className="lg:col-span-7 space-y-3">
                {/* Visual Cycle Flow */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {[
                    { num: '01.', title: '① Dinner', sub: 'Wagyu & Kaiseki' },
                    { num: '02.', title: '② Hotel Stay', sub: 'On-Course Suite' },
                    { num: '03.', title: '③ Breakfast', sub: 'Clubhouse Morning' },
                    { num: '04.', title: '④ 18-Hole Golf', sub: 'Championship Play' },
                    { num: '05.', title: '⑤ Lunch', sub: 'Post-Round Dining' },
                  ].map((item) => (
                    <div
                      key={item.num}
                      className="bg-[#F7F6F2] border border-[#E3DFD3] rounded-md p-3"
                    >
                      <p className="font-mono text-[11px] text-[#8E6520]">{item.num}</p>
                      <p className="text-xs font-semibold text-[#12261C] mt-0.5">{item.title}</p>
                      <p className="text-[11px] text-[#5E6962] mt-0.5">{item.sub}</p>
                    </div>
                  ))}
                </div>

                {/* Transparent Pricing Examples */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#434F48] font-mono tabular-nums">
                  <span>1 Guest · 1 Night = $400 USD (¥64,500 JPY)</span>
                  <span aria-hidden="true" className="hidden sm:inline text-[#C8BFA8]">·</span>
                  <span>2 Guests · 1 Night = $800 USD (¥129,000 JPY)</span>
                  <span aria-hidden="true" className="hidden sm:inline text-[#C8BFA8]">·</span>
                  <span>2 Guests · 2 Nights = $1,600 USD (¥258,000 JPY)</span>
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
              <p className="text-xs font-semibold text-[#8E6520] mb-1">
                Private Golf Concierge Desk
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#12261C]">
                Configure Your Custom Trip Dossier
              </h2>
            </div>
            <p className="text-sm text-[#546059] max-w-md">
              Select your group size, dates, and rental club specifications on the left to watch your live Stay &amp; Play Scorecard update on the right.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column (60% -> 7 of 12 cols) */}
            <div className="lg:col-span-7">
              <TripConfiguratorForm
                form={form}
                onChange={setForm}
                onSubmitValid={handleInquirySubmit}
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
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 grid grid-cols-2 gap-4">
                <div className="rounded-lg overflow-hidden border border-[#DCD7CA] min-h-[210px]">
                  <ResortImage
                    src={RESORT_PHOTOS[4].src}
                    alt={RESORT_PHOTOS[4].title}
                    title={RESORT_PHOTOS[4].title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-lg overflow-hidden border border-[#DCD7CA] min-h-[210px]">
                  <ResortImage
                    src={RESORT_PHOTOS[6].src}
                    alt={RESORT_PHOTOS[6].title}
                    title={RESORT_PHOTOS[6].title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#8E6520] mb-1">
                    Access &amp; Private Shuttle Transfer
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#12261C]">
                    Seamless Arrival from Tokyo via JR Joban Line
                  </h2>
                </div>
                <p className="text-sm text-[#434F48] leading-relaxed">
                  Travel effortlessly from central Tokyo (Tokyo or Ueno Station) aboard the JR Joban Line Limited Express to{' '}
                  <strong className="font-semibold text-[#12261C]">Ishioka Station</strong> (approx. 60 minutes). Our private resort shuttle meets your train on arrival and returns you after your final post-round lunch—included once per stay.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EAE6DC] text-xs">
                  <div className="flex items-start gap-2.5">
                    <TrainFront className="w-4 h-4 text-[#142E22] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-[#12261C]">Rail &amp; Shuttle Hub</p>
                      <p className="text-[#546059] mt-0.5">
                        JR Joban Line → Ishioka Station + Complimentary Resort Shuttle
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#142E22] mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#12261C]">Resort Coordinates</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-[11px] text-[#546059] truncate tabular-nums">
                          {RESORT_INFO.gps}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyGps}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#142E22] hover:text-[#8E6520] cursor-pointer shrink-0"
                        >
                          {copiedGps ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Resort Footer */}
      <footer className="border-t border-[#DCD7CA] bg-[#142E22] text-white/85 pb-24 lg:pb-10 pt-10">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-serif text-xl font-semibold text-white">
              {RESORT_INFO.name}{' '}
              <span className="text-sm font-normal text-[#D4AD63] ml-1.5">
                {RESORT_INFO.japaneseName}
              </span>
            </p>
            <p className="text-xs text-white/75">
              Operated by <strong className="font-medium text-white">{RESORT_INFO.operator}</strong>
            </p>
            <p className="text-xs text-white/75">{RESORT_INFO.address}</p>
            <p className="font-mono text-[11px] text-white/65 tabular-nums">
              GPS: {RESORT_INFO.gps}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-white/75">
            <a href="#resort" className="hover:text-white transition-colors">
              Resort Gallery
            </a>
            <a href="#package-cycle" className="hover:text-white transition-colors">
              Stay &amp; Play Cycle
            </a>
            <a href="#trip-builder" className="hover:text-white transition-colors">
              Trip Configurator
            </a>
            <button
              type="button"
              onClick={() => setLedgerOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Sales Team Ledger ({inquiries.length})
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <InquiryReceiptModal
        record={activeReceipt}
        onClose={() => setActiveReceipt(null)}
        onOpenLedger={() => setLedgerOpen(true)}
      />

      <SalesLedgerModal
        isOpen={ledgerOpen}
        inquiries={inquiries}
        onClose={() => setLedgerOpen(false)}
        onInspectReceipt={(rec) => {
          setLedgerOpen(false);
          setActiveReceipt(rec);
        }}
        onDeleteInquiry={handleDeleteInquiry}
        onResetSamples={handleResetSamples}
      />
    </div>
  );
}
