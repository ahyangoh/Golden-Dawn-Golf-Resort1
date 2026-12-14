export type Currency = 'USD' | 'JPY';

export type ClubGender = "Men's" | "Ladies'";
export type ShaftFlex = 'Regular' | 'Stiff';
export type Handedness = 'Right-handed' | 'Left-handed';

export interface RentalClubSet {
  id: string;
  gender: ClubGender;
  shaft: ShaftFlex;
  handedness: Handedness;
}

export interface GolfDayPlan {
  dayIndex: number;
  playDate: string;
  teeTimePreference: string;
}

export interface BookingFormState {
  guests: number;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  golfDays: GolfDayPlan[];
  golfScheduleNotes: string;
  accompanyingGuests: string[];
  rentalRequired: boolean;
  rentalSets: RentalClubSet[];
  fullName: string;
  email: string;
  phone: string;
  country: string;
  specialRequests: string;
}

export interface CustomItinerarySubmission {
  refId: string;
  submittedAt: string;
  dispatchStatus: 'delivered' | 'preview';
  fullName: string;
  email: string;
  phone: string;
  country: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  guests: number;
  accompanyingGuests: string[];
  totalRounds: number;
  golfDatesSummary: string;
  golfDays: GolfDayPlan[];
  golfScheduleNotes: string;
  rentalRequired: boolean;
  rentalSets: RentalClubSet[];
  rentalBreakdownSummary: string;
  specialRequests: string;
  quotedUsd: number;
  quotedJpy: number;
}

export interface ResortPhoto {
  id: string;
  src: string;
  fallbackSrc: string;
  title: string;
  category: string;
  caption: string;
  aspectHint: 'wide' | 'standard';
}

export interface CourseHighlightCard {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
}
