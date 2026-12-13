import { GolfDayPlan, RentalClubSet, ResortPhoto, SalesInquiryRecord } from '../types/resort';

export const USD_PER_GUEST_NIGHT = 400;
export const JPY_PER_GUEST_NIGHT = 64500;
export const STORAGE_KEY = 'golden_dawn_sales_ledger_v1';

export const RESORT_INFO = {
  name: 'Golden Dawn Golf Resort',
  japaneseName: '暁ヶ丘ゴルフリゾート',
  operator: 'Nishiyama Tourism Co., Ltd.',
  address: '437-1 Kamisaya, Kasumigaura, Ibaraki 315-0065, Japan',
  gps: '36.162606931620125, 140.21041351758336',
  station: 'Ishioka Station (JR Joban Line)',
};

export const RESORT_PHOTOS: ResortPhoto[] = [
  {
    id: 'sunrise-aerial',
    src: '/assets/aistudio/Golden_Dawn_Golf_Resort_02_17b70008.jpeg',
    title: 'Championship Fairways at Sunrise',
    category: '18-Hole Golf Course',
    caption: 'Rolling emerald fairways and twin lakes bathed in early morning Ibaraki sunlight.',
    aspectHint: 'wide',
  },
  {
    id: 'clubhouse-pond',
    src: '/assets/aistudio/Golden_Dawn_Golf_Resort_07_a8212dc3.jpeg',
    title: 'Architectural Clubhouse Pavilion',
    category: 'Clubhouse & Reception',
    caption: 'Timber and glass pavilion overlooking the 18th green and reflecting pond.',
    aspectHint: 'standard',
  },
  {
    id: 'hotel-suite',
    src: '/assets/aistudio/Golden_Dawn_Golf_Resort_09_3cc38c23.jpeg',
    title: 'On-Course Luxury Twin Suite',
    category: 'Hotel Stay',
    caption: 'Spacious contemporary Japanese-modern suites with panoramic hillside views.',
    aspectHint: 'standard',
  },
  {
    id: 'kaiseki-dinner',
    src: '/assets/aistudio/Golden_Dawn_Golf_Resort_10_d7789022.jpeg',
    title: 'Seasonal Wagyu & Kaiseki Dining',
    category: 'Dinner & Breakfast',
    caption: 'Multi-course Ibaraki beef and seasonal Japanese plates curated for evening recovery.',
    aspectHint: 'standard',
  },
  {
    id: 'dawn-mist',
    src: '/assets/aistudio/Golden_Dawn_Golf_Resort_01_f93fc934.jpeg',
    title: 'First Light on the Back Nine',
    category: '18-Hole Golf Course',
    caption: 'Quiet dawn mist settling across sculpted pine-lined tee corridors.',
    aspectHint: 'wide',
  },
  {
    id: 'atrium-lobby',
    src: '/assets/aistudio/Golden_Dawn_Golf_Resort_06_a61dc555.jpeg',
    title: 'Stone & Glass Block Atrium',
    category: 'Clubhouse & Spa',
    caption: 'Serene double-height arrival gallery leading to private locker suites and Japanese spa.',
    aspectHint: 'standard',
  },
  {
    id: 'fireside-lounge',
    src: '/assets/aistudio/Golden_Dawn_Golf_Resort_05_da919315.jpeg',
    title: 'Fireside Reading Lounge',
    category: 'Evening Lounge',
    caption: 'Intimate stone-hearth salon for post-round whisky, espresso, and scorecard recaps.',
    aspectHint: 'standard',
  },
  {
    id: 'pine-fairway',
    src: '/assets/aistudio/Golden_Dawn_Golf_Resort_03_a3027847.jpeg',
    title: 'Cedar-Lined Championship Hole',
    category: '18-Hole Golf Course',
    caption: 'Strategic bunkering and manicured bentgrass greens sculpted into natural hills.',
    aspectHint: 'wide',
  },
  {
    id: 'lake-approach',
    src: '/assets/aistudio/Golden_Dawn_Golf_Resort_04_4bcd8b7b.jpeg',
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

export function buildSuggestedGolfDays(checkInDate: string, nights: number, existing?: GolfDayPlan[]): GolfDayPlan[] {
  const safeNights = Math.max(1, Math.min(14, nights));
  const result: GolfDayPlan[] = [];
  for (let i = 0; i < safeNights; i++) {
    const prev = existing?.[i];
    result.push({
      dayIndex: i + 1,
      playDate: addDaysToIso(checkInDate, i + 1),
      teeTimePreference: prev?.teeTimePreference || '08:30 – 09:30 (Morning Prime)',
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
  if (!rentalRequired || sets.length === 0) return 'None (Bringing Own Clubs)';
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

export const INITIAL_SAMPLE_INQUIRIES: SalesInquiryRecord[] = [
  {
    refId: 'GD-REF-1038',
    createdAt: '2026-11-28T06:14:00.000Z',
    fullName: 'Kenneth Tan',
    email: 'k.tan@pacificcapital.sg',
    phone: '+65 9182 4409',
    country: 'Singapore',
    checkInDate: '2027-04-12',
    checkOutDate: '2027-04-15',
    nights: 3,
    guests: 4,
    accompanyingGuests: ['Marcus Lim', 'David Chua', 'Darren Ng'],
    totalRounds: 12,
    golfDatesSummary: 'Apr 13, Apr 14, Apr 15 (12 rounds total)',
    golfDays: [
      { dayIndex: 1, playDate: '2027-04-13', teeTimePreference: '08:30 – 09:30 (Morning Prime)' },
      { dayIndex: 2, playDate: '2027-04-14', teeTimePreference: '08:30 – 09:30 (Morning Prime)' },
      { dayIndex: 3, playDate: '2027-04-15', teeTimePreference: '07:30 – 08:30 (Early Sunrise)' },
    ],
    golfScheduleNotes: 'Arriving via JR Joban Limited Express Hitachi 15 at Ishioka Station (14:52).',
    rentalRequired: true,
    rentalSets: [
      { id: 's1', gender: "Men's", shaft: 'Stiff', handedness: 'Right-handed' },
      { id: 's2', gender: "Men's", shaft: 'Regular', handedness: 'Right-handed' },
      { id: 's3', gender: "Men's", shaft: 'Regular', handedness: 'Left-handed' },
      { id: 's4', gender: "Men's", shaft: 'Stiff', handedness: 'Right-handed' },
    ],
    rentalBreakdownSummary:
      "4 Sets (Set 1: Men's / Stiff / Right-handed; Set 2: Men's / Regular / Right-handed; Set 3: Men's / Regular / Left-handed; Set 4: Men's / Stiff / Right-handed)",
    specialRequests: 'One guest is pescatarian for Kaiseki dinners. Twin-share rooms requested (2 rooms).',
    quotedUsd: 4800,
    quotedJpy: 774000,
  },
  {
    refId: 'GD-REF-1041',
    createdAt: '2026-12-09T11:42:00.000Z',
    fullName: 'Claire & Harrison Ward',
    email: 'harrison.ward@melbournelegal.com.au',
    phone: '+61 412 889 310',
    country: 'Australia',
    checkInDate: '2027-05-04',
    checkOutDate: '2027-05-06',
    nights: 2,
    guests: 2,
    accompanyingGuests: ['Claire Ward'],
    totalRounds: 4,
    golfDatesSummary: 'May 5, May 6 (4 rounds total)',
    golfDays: [
      { dayIndex: 1, playDate: '2027-05-05', teeTimePreference: '08:30 – 09:30 (Morning Prime)' },
      { dayIndex: 2, playDate: '2027-05-06', teeTimePreference: '08:30 – 09:30 (Morning Prime)' },
    ],
    golfScheduleNotes: 'Prefer back-to-back 08:40 tee times if available.',
    rentalRequired: true,
    rentalSets: [
      { id: 'a1', gender: "Men's", shaft: 'Regular', handedness: 'Right-handed' },
      { id: 'a2', gender: "Ladies'", shaft: 'Regular', handedness: 'Right-handed' },
    ],
    rentalBreakdownSummary:
      "2 Sets (Set 1: Men's / Regular / Right-handed; Set 2: Ladies' / Regular / Right-handed)",
    specialRequests: 'Celebrating 10th wedding anniversary. Requesting early shuttle from Ishioka Station at 14:15.',
    quotedUsd: 1600,
    quotedJpy: 258000,
  },
];

export function loadStoredInquiries(): SalesInquiryRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_INQUIRIES));
      return INITIAL_SAMPLE_INQUIRIES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_INQUIRIES));
    return INITIAL_SAMPLE_INQUIRIES;
  } catch {
    return INITIAL_SAMPLE_INQUIRIES;
  }
}

export function saveStoredInquiries(records: SalesInquiryRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function generateNextRefId(existing: SalesInquiryRecord[]): string {
  let maxNum = 1041;
  for (const rec of existing) {
    const match = rec.refId.match(/GD-REF-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `GD-REF-${maxNum + 1}`;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportInquiriesToCsv(records: SalesInquiryRecord[]): void {
  const headers = [
    'Ref ID',
    'Submitted At',
    'Full Name',
    'Email',
    'Phone',
    'Country',
    'Check-in',
    'Check-out',
    'Nights',
    'Guests',
    'Accompanying Guests',
    'Total Rounds',
    'Golf Dates / Schedule',
    'Rental Clubs Breakdown',
    'Special Requests',
    'Quoted USD',
    'Quoted JPY',
  ];

  const rows = records.map((r) => [
    r.refId,
    r.createdAt,
    r.fullName,
    r.email,
    r.phone,
    r.country,
    r.checkInDate,
    r.checkOutDate,
    r.nights,
    r.guests,
    r.accompanyingGuests.filter(Boolean).join('; ') || '—',
    r.totalRounds,
    `${r.golfDatesSummary}${r.golfScheduleNotes ? ` | Notes: ${r.golfScheduleNotes}` : ''}`,
    r.rentalBreakdownSummary,
    r.specialRequests || '—',
    r.quotedUsd,
    r.quotedJpy,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `golden-dawn-sales-ledger-${toIsoDate(new Date())}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
