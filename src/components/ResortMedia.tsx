import React, { useState } from 'react';
import { ArrowDownRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import {
  COURSE_HIGHLIGHT_CARDS,
  RESORT_INFO,
  RESORT_PHOTOS,
} from '../data/resortData';
import { ResortPhoto } from '../types/resort';

interface ResortImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  title?: string;
  className?: string;
}

export const ResortImage: React.FC<ResortImageProps> = ({
  src,
  fallbackSrc,
  alt,
  title,
  className = '',
}) => {
  const [activeSrc, setActiveSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (fallbackSrc && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
      return;
    }
    setHasError(true);
  };

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1B3A2B] via-[#142E22] to-[#0E2018] text-[#EDE8DA] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="w-8 h-8 mb-2 text-[#C89F53] opacity-80"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="16" cy="12" r="5" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M5 24c4-4 8-5 11-5s7 1 11 5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <p className="font-serif text-base font-medium tracking-wide">
          {title || RESORT_INFO.name}
        </p>
        <p className="text-xs text-[#C7C1B2] mt-1">{RESORT_INFO.japaneseName}</p>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
};

interface HeroShowcaseProps {
  onConfigureClick: () => void;
}

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({ onConfigureClick }) => {
  const [activeGalleryIndex, setActiveGalleryIndex] = useState<number | null>(null);

  const heroPrimary = RESORT_PHOTOS[0];
  const bentoCards = [
    RESORT_PHOTOS[1],
    RESORT_PHOTOS[2],
    RESORT_PHOTOS[3],
    RESORT_PHOTOS[5],
  ];

  const openPhoto = (photo: ResortPhoto) => {
    const idx = RESORT_PHOTOS.findIndex((p) => p.id === photo.id);
    setActiveGalleryIndex(idx >= 0 ? idx : 0);
  };

  const handlePrev = () => {
    if (activeGalleryIndex === null) return;
    setActiveGalleryIndex((activeGalleryIndex - 1 + RESORT_PHOTOS.length) % RESORT_PHOTOS.length);
  };

  const handleNext = () => {
    if (activeGalleryIndex === null) return;
    setActiveGalleryIndex((activeGalleryIndex + 1) % RESORT_PHOTOS.length);
  };

  const activePhoto = activeGalleryIndex !== null ? RESORT_PHOTOS[activeGalleryIndex] : null;

  return (
    <section id="resort" className="border-b border-[#E3DFD3] bg-[#F7F6F2]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8 lg:py-12">
        {/* Top Editorial Proposition + Access Metadata */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-8 border-b border-[#E3DFD3]">
          <div className="lg:col-span-8">
            <h1
              className="font-serif font-semibold text-[#12261C] tracking-[-0.015em] leading-[1.06] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
            >
              Experience the Golden Glow of Sunrise Across Rolling Fairways
            </h1>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-4">
            <p className="text-[15px] leading-relaxed text-[#434F48]">
              An unforgettable golf retreat for discerning international travellers in the tranquil countryside of Ibaraki. Championship 18-hole golf, fairway-view suites, seasonal Japanese dining, and complimentary shuttle transfers from JR Ishioka Station via the JR Joban Line—starting from{' '}
              <span className="font-semibold text-[#12261C] tabular-nums">
                $400 USD (¥64,500 JPY)
              </span>{' '}
              per guest per night.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onConfigureClick}
                className="inline-flex items-center gap-2 bg-[#142E22] hover:bg-[#1D3F2F] text-white text-sm font-medium px-5 py-2.5 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142E22]"
              >
                <span>Build Custom Itinerary</span>
                <ArrowDownRight className="w-4 h-4 text-[#D4AD63]" />
              </button>
              <button
                type="button"
                onClick={() => setActiveGalleryIndex(0)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#142E22] hover:text-[#8E6520] underline underline-offset-4 decoration-[#C8BFA8] hover:decoration-[#8E6520] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>View All {RESORT_PHOTOS.length} Resort Photos</span>
              </button>
            </div>
          </div>
        </div>

        {/* Compact Asymmetric Bento Gallery */}
        <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <button
            type="button"
            onClick={() => openPhoto(heroPrimary)}
            className="lg:col-span-6 group relative overflow-hidden rounded-lg border border-[#DCD7CA] bg-[#142E22] text-left cursor-pointer min-h-[280px] sm:min-h-[360px] lg:min-h-[400px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142E22]"
          >
            <ResortImage
              src={heroPrimary.src}
              fallbackSrc={heroPrimary.fallbackSrc}
              alt={heroPrimary.title}
              title={heroPrimary.title}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/55 text-white p-2 rounded-md">
              <Expand className="w-4 h-4" />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white">
              <p className="text-xs font-medium text-[#E4C27D] mb-1">
                {heroPrimary.category} · Kasumigaura, Ibaraki
              </p>
              <h2 className="font-serif text-2xl sm:text-[26px] font-semibold leading-tight">
                {heroPrimary.title}
              </h2>
              <p className="text-xs sm:text-sm text-white/85 mt-1.5 max-w-lg leading-relaxed">
                {heroPrimary.caption}
              </p>
            </div>
          </button>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {bentoCards.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => openPhoto(photo)}
                className="group relative overflow-hidden rounded-lg border border-[#DCD7CA] bg-[#142E22] text-left cursor-pointer min-h-[190px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142E22]"
              >
                <ResortImage
                  src={photo.src}
                  fallbackSrc={photo.fallbackSrc}
                  alt={photo.title}
                  title={photo.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <p className="text-[11px] font-medium text-[#E4C27D]">{photo.category}</p>
                  <p className="font-serif text-lg font-semibold leading-snug mt-0.5">
                    {photo.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 4 Qualitative Course & Resort Highlight Cards */}
        <div id="course-specs" className="mt-8 pt-6 border-t border-[#E3DFD3]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <p className="text-xs font-semibold text-[#8E6520]">
                Club Standards &amp; Grounds Overview
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#12261C] mt-0.5">
                Designed for Unhurried International Golf Retreats
              </h2>
            </div>
            <p className="text-xs text-[#5E6962]">
              Collared golf attire &amp; soft-spike footwear required · Dawn &amp; morning tee windows available
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {COURSE_HIGHLIGHT_CARDS.map((card) => (
              <article
                key={card.id}
                className="bg-white border border-[#DCD7CA] rounded-lg p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-medium text-[#8E6520]">
                      {card.index}.
                    </span>
                    <span className="text-[11px] text-[#5E6962] truncate">{card.subtitle}</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#12261C]">
                    {card.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#434F48] mt-2">
                    {card.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Full Resort Gallery Lightbox */}
      {activePhoto && activeGalleryIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Golden Dawn Golf Resort Photo Gallery"
          onClick={() => setActiveGalleryIndex(null)}
        >
          <div
            className="relative max-w-5xl w-full bg-[#111E17] border border-white/15 rounded-lg overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
              <div className="flex items-center gap-2 text-xs text-white/75">
                <span className="font-mono tabular-nums text-[#E4C27D]">
                  {String(activeGalleryIndex + 1).padStart(2, '0')} /{' '}
                  {String(RESORT_PHOTOS.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activePhoto.category}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveGalleryIndex(null)}
                aria-label="Close gallery"
                className="p-1.5 text-white/75 hover:text-white rounded-md hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-[16/10] bg-black">
              <ResortImage
                src={activePhoto.src}
                fallbackSrc={activePhoto.fallbackSrc}
                alt={activePhoto.title}
                title={activePhoto.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2.5 rounded-full transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2.5 rounded-full transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white">
              <div>
                <h3 className="font-serif text-xl font-semibold">{activePhoto.title}</h3>
                <p className="text-sm text-white/75 mt-0.5">{activePhoto.caption}</p>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {RESORT_PHOTOS.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveGalleryIndex(idx)}
                    aria-label={`View ${p.title}`}
                    className={`w-12 h-8 rounded overflow-hidden border transition-opacity cursor-pointer shrink-0 ${
                      idx === activeGalleryIndex
                        ? 'border-[#E4C27D] opacity-100'
                        : 'border-white/20 opacity-55 hover:opacity-85'
                    }`}
                  >
                    <ResortImage
                      src={p.src}
                      fallbackSrc={p.fallbackSrc}
                      alt={p.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
