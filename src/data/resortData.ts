import {
  CourseHighlightCard,
  CustomItinerarySubmission,
  GolfDayPlan,
  RentalClubSet,
  ResortPhoto,
} from '../types/resort';

export const USD_PER_GUEST_NIGHT = 400;
export const JPY_PER_GUEST_NIGHT = 64500;

export const RESORT_INFO = {
  name: 'Golden Dawn Golf Resort',
  japaneseName: '暁ヶ丘ゴルフリゾート',
  operator: 'Nishiyama Tourism Co., Ltd.',
  address: '437-1 Kamisaya, Kasumigaura, Ibaraki 315-0065, Japan',
  gps: '36.162606931620125, 140.21041351758336',
  station: 'Ishioka Station (JR Joban Line Limited Express)',
};

export const COURSE_HIGHLIGHT_CARDS: CourseHighlightCard[] = [
  {
    id: 'course-character',
    index: '01',
    title: 'Course Character',
    subtitle: '18 Holes · Parkland & Lakeside Layout',
    description:
      'Sculpted into the rolling hills of Kasumigaura with mature cedar-lined fairways, strategic bunkering, and signature lakeside approaches bathed in morning light.',
  },
  {
    id: 'on-course-comfort',
    index: '02',
    title: 'On-Course Comfort',
    subtitle: 'GPS Golf Carts · Locker Suites & Japanese Bath',
    description:
      'Navigate every round in 4-seater GPS-equipped Golf Carts with optional caddie service, then unwind in spacious private locker suites and our traditional Japanese spa bath.',
  },
  {
    id: 'fairway-view-living',
    index: '03',
    title: 'Fairway-View Living',
    subtitle: 'Fairway-View Twin Suites · Fireside Lounge',
    description:
      'Step directly from contemporary Japanese-modern suites overlooking the greens into the stone-hearth Fireside Reading Lounge for evening whisky and scorecard recaps.',
  },
  {
    id: 'seasonal-gastronomy',
    index: '04',
    title: 'Seasonal Gastronomy',
    subtitle: 'Chef’s Dinner · Clubhouse Breakfast & Lunch',
    description:
      'Savor multi-course seasonal dinners featuring regional Ibaraki beef, alongside freshly prepared clubhouse breakfasts and post-round lunches.',
  },
];

export const RESORT_PHOTOS: ResortPhoto[] = [
  {
    id: 'sunrise-aerial',
    src: '/assets/optimized/Golden_Dawn_Golf_Resort_02_17b70008.webp',
    fallbackSrc: '/assets/aistudio/Golden_Dawn_Golf_Resort_02_17b70008.jpeg',
    title: 'Championship Fairways at Sunrise',
    category: '18-Hole Golf Course',
    caption: 'Rolling fairways and twin lakes bathed in early morning Ibaraki sunlight.',
    aspectHint: 'wide',
  },
  {
    id: 'clubhouse-pond',
    src: '/assets/optimized/Golden_Dawn_Golf_Resort_07_a8212dc3.webp',
    fallbackSrc: '/assets/aistudio/Golden_Dawn_Golf_Resort_07_a8212dc3.jpeg',
    title: 'Architectural Clubhouse Pavilion',
    category: 'Clubhouse & Reception',
    caption: 'Timber and glass pavilion overlooking the 18th green and reflecting pond.',
    aspectHint: 'standard',
  },
  {
    id: 'hotel-suite',
    src: '/assets/optimized/Golden_Dawn_Golf_Resort_09_3cc38c23.webp',
    fallbackSrc: '/assets/aistudio/Golden_Dawn_Golf_Resort_09_3cc38c23.jpeg',
    title: 'Fairway-View Twin Suite',
    category: 'Suite Accommodation',
    caption: 'Spacious contemporary Japanese-modern suites with panoramic hillside views.',
    aspectHint: 'standard',
  },
  {
    id: 'kaiseki-dinner',
    src: '/assets/optimized/Golden_Dawn_Golf_Resort_10_d7789022.webp',
    fallbackSrc: '/assets/aistudio/Golden_Dawn_Golf_Resort_10_d7789022.jpeg',
    title: 'Culinary Craft of Ibaraki',
    category: 'Dinner & Breakfast',
    caption: 'Multi-course Ibaraki beef and seasonal Japanese plates curated for evening recovery.',
    aspectHint: 'standard',
  },
  {
    id: 'dawn-mist',
    src: '/assets/optimized/Golden_Dawn_Golf_Resort_01_f93fc934.webp',
    fallbackSrc: '/assets/aistudio/Golden_Dawn_Golf_Resort_01_f93fc934.jpeg',
    title: 'First Light on the Back Nine',
    category: '18-Hole Golf Course',
    caption: 'Quiet dawn mist settling across sculpted pine-lined tee corridors.',
    aspectHint: 'wide',
  },
  {
    id: 'atrium-lobby',
    src: '/assets/optimized/Golden_Dawn_Golf_Resort_06_a61dc555.webp',
    fallbackSrc: '/assets/aistudio/Golden_Dawn_Golf_Resort_06_a61dc555.jpeg',
    title: 'Stone & Glass Block Atrium',
    category: 'Clubhouse & Spa',
    caption: 'Serene double-height arrival gallery leading to private locker suites and Japanese bath.',
    aspectHint: 'standard',
  },
  {
    id: 'fireside-lounge',
    src: '/assets/optimized/Golden_Dawn_Golf_Resort_05_da919315.webp',
    fallbackSrc: '/assets/aistudio/Golden_Dawn_Golf_Resort_05_da919315.jpeg',
    title: 'Fireside Reading Lounge',
    category: 'Evening Lounge',
    caption: 'Intimate stone-hearth salon for post-round whisky, espresso, and scorecard recaps.',
    aspectHint: 'standard',
  },
  {
    id: 'pine-fairway',
    src: '/assets/optimized/Golden_Dawn_Golf_Resort_03_a3027847.webp',
    fallbackSrc: '/assets/aistudio/Golden_Dawn_Golf_Resort_03_a3027847.jpeg',
    title: 'Cedar-Lined Championship Hole',
    category: '18-Hole Golf Course',
    caption: 'Strategic bunkering and manicured greens sculpted into natural hills.',
    aspectHint: 'wide',
  },
  {
    id: 'lake-approach',
    src: '/assets/optimized/Golden_Dawn_Golf_Resort_04_4bcd8b7b.webp',
    fallbackSrc: '/assets/aistudio/Golden_Dawn_Golf_Resort_04_4bcd8b7b.jpeg',
    title: 'Golden Hour Lake Approach',
    category: '18-Hole Golf Course',
    caption: 'Signature water carry demanding precision before returning to the clubhouse terrace.',
    aspectHint: 'wide',
  },
];

export const COUNTRY_OPTIONS = [
  'United States',
  'Australia',
  'Singapore',
  'United Kingdom',
  'Hong Kong',
  'Taiwan',
  'South Korea',
  'Canada',
  'Germany',
  'Thailand',
  'Malaysia',
  'New Zealand',
  'Switzerland',
  'Other',
];

export const TEE_TIME_OPTIONS = [
  '07:30 – 08:30 (Early Sunrise)',
  '08:30 – 09:30 (Morning Prime)',
  '09:30 – 10:30 (Mid-Morning)',
  '12:30 – 13:30 (Afternoon Arrival)',
  'Flexible / Best Available',
];

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToIso(isoDate: string, days: number): string {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}

export function diffDaysBetweenIso(startIso: string, endIso: string): number {
  const start = new Date(`${startIso}T12:00:00`);
  const end = new Date(`${endIso}T12:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const ms = end.getTime() - start.getTime();
  return Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)));
}

export function formatReadableDate(isoDate: string): string {
  if (!isoDate) return '—';
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function buildSuggestedGolfDays(
  checkInDate: string,
  nights: number,
  existing?: GolfDayPlan[],
  startOnArrivalDay = false
): GolfDayPlan[] {
  const safeNights = Math.max(1, Math.min(14, nights));
  const offset = startOnArrivalDay ? 0 : 1;
  const result: GolfDayPlan[] = [];
  for (let i = 0; i < safeNights; i++) {
    const prev = existing?.[i];
    const defaultTee =
      startOnArrivalDay && i === 0
        ? '12:30 – 13:30 (Afternoon Arrival)'
        : '08:30 – 09:30 (Morning Prime)';
    result.push({
      dayIndex: i + 1,
      playDate: addDaysToIso(checkInDate, i + offset),
      teeTimePreference: prev?.teeTimePreference || defaultTee,
    });
  }
  return result;
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US')} USD`;
}

export function formatJpy(amount: number): string {
  return `¥${amount.toLocaleString('en-US')} JPY`;
}

export function summarizeRentalSets(rentalRequired: boolean, sets: RentalClubSet[]): string {
  if (!rentalRequired || sets.length === 0) return 'None (Personal Bag / Takkyubin Courier)';
  const details = sets.map(
    (s, idx) => `Set ${idx + 1}: ${s.gender} / ${s.shaft} / ${s.handedness}`
  );
  return `${sets.length} Set${sets.length > 1 ? 's' : ''} (${details.join('; ')})`;
}

export function getDefaultDates() {
  const today = new Date();
  const checkIn = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 21, 12, 0, 0);
  const checkInIso = toIsoDate(checkIn);
  const nights = 2;
  const checkOutIso = addDaysToIso(checkInIso, nights);
  return { checkInIso, checkOutIso, nights };
}

export function generateReferenceCode(): string {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `GD-REF-${randomSuffix}`;
}

export async function dispatchItineraryToWeb3Forms(
  submission: Omit<CustomItinerarySubmission, 'dispatchStatus'>
): Promise<'delivered' | 'preview'> {
  const accessKey = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim();
  if (!accessKey) {
    return 'preview';
  }

  const teeScheduleText = submission.golfDays
    .map((d) => `Day ${d.dayIndex} (${d.playDate}): ${d.teeTimePreference}`)
    .join(' | ');

  const payload = {
    access_key: accessKey,
    subject: `[Golden Dawn Inquiry] ${submission.refId} - ${submission.fullName}`,
    from_name: 'Golden Dawn Golf Resort Concierge',
    replyto: submission.email,
    reference_code: submission.refId,
    lead_traveller: submission.fullName,
    email: submission.email,
    phone: submission.phone,
    country: submission.country,
    check_in_date: submission.checkInDate,
    check_out_date: submission.checkOutDate,
    nights: submission.nights,
    guests: submission.guests,
    accompanying_guests: submission.accompanyingGuests.join(', ') || 'None specified',
    total_rounds: submission.totalRounds,
    golf_schedule: teeScheduleText,
    golf_notes: submission.golfScheduleNotes || 'None',
    rental_clubs: submission.rentalBreakdownSummary,
    special_requests: submission.specialRequests || 'None',
    quoted_usd: formatUsd(submission.quotedUsd),
    quoted_jpy: formatJpy(submission.quotedJpy),
    station_transfers:
      'Arrival Pick-up & Final Drop-off at Ishioka Station (JR Joban Line Limited Express)',
  };

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Unable to reach concierge dispatch service. Please try again shortly.');
  }

  const data = (await response.json()) as { success?: boolean; message?: string };
  if (!data.success) {
    throw new Error(data.message || 'Concierge inquiry submission failed.');
  }

  return 'delivered';
}
