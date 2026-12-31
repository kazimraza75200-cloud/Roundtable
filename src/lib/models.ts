import type { Timestamp } from 'firebase/firestore';

export const ROUNDTABLE_FORM_URL = 'https://forms.gle/owzmt6XmzJhHZmR98';
export const QIRAT_FORM_URL = 'https://forms.gle/1xprqQpPdKMrfZSJ8';
export const MANQABAT_FORM_URL = 'https://forms.gle/CtcCmAvQ8tAT52S28';
export const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/Guoc5ZKm5Bb702EuKDuyyI';

export type ClassDiscipline = 'Qirat' | 'Manqabat' | 'Diniyat' | 'Tajweed';
export type RoundtableDiscipline = 'Qirat' | 'Manqabat';
export type AnnouncementCategory = 'Notice' | 'Roundtable' | 'Class Update' | 'Event';
export type RoundtableOutcome = 'Scheduled' | 'Presented' | 'Commended';
export type RegistrationStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Withdrawn';
export type RegistrationWindow = 'Open' | 'Closed';

export interface ClassSession {
  id: string;
  title: string;
  discipline: ClassDiscipline;
  instructor: string;
  dayOfWeek: string;
  timeSlot: string;
  venue: string;
  ageGroup: string;
  notes: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Announcement {
  id: string;
  title: string;
  category: AnnouncementCategory;
  body: string;
  eventDate: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface RoundtableEntry {
  id: string;
  participantLabel: string;
  discipline: RoundtableDiscipline;
  pieceTitle: string;
  sessionLabel: string;
  orderNumber: number;
  outcome: RoundtableOutcome;
  notes: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Registration {
  id: string;
  ownerUid: string;
  participantName: string;
  discipline: RoundtableDiscipline;
  ageGroup: string;
  pieceTitle: string;
  guardianName: string;
  contactPhone: string;
  contactEmail: string;
  notes: string;
  status: RegistrationStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface OrganizationProfile {
  venueAddress: string;
  contactPhone: string;
  contactEmail: string;
  officeHours: string;
  registrationStatus: RegistrationWindow;
  missionStatement: string;
  updatedBy: string;
  updatedAt?: Timestamp;
}

export interface SyllabusItem {
  id: string;
  title: string;
  discipline: ClassDiscipline;
  level: string;
  summary: string;
  resourceUrl: string;
  orderNumber: number;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ResultRecord {
  id: string;
  participantLabel: string;
  discipline: RoundtableDiscipline;
  position: string;
  rankOrder: number;
  sessionLabel: string;
  pieceTitle: string;
  remarks: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface MasalaRecord {
  id: string;
  masalaNumber: number;
  chapter: string;
  title: string;
  body: string;
  marjaNote: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

// Validation constraints mirrored verbatim from firebase-blueprint.json
export const CONSTRAINTS = {
  classTitle: { min: 2, max: 120 },
  instructor: { min: 2, max: 100 },
  dayOfWeek: { min: 3, max: 40 },
  timeSlot: { min: 3, max: 60 },
  venue: { min: 2, max: 120 },
  ageGroup: { min: 1, max: 60 },
  notes: { min: 0, max: 500 },
  announcementTitle: { min: 2, max: 140 },
  announcementBody: { min: 5, max: 2000 },
  eventDate: { min: 0, max: 40 },
  participantLabel: { min: 2, max: 100 },
  pieceTitle: { min: 2, max: 160 },
  sessionLabel: { min: 2, max: 80 },
  roundtableNotes: { min: 0, max: 400 },
  participantName: { min: 2, max: 100 },
  guardianName: { min: 2, max: 100 },
  venueAddress: { min: 0, max: 240 },
  officeHours: { min: 0, max: 120 },
  missionStatement: { min: 0, max: 1200 },
  syllabusTitle: { min: 2, max: 140 },
  syllabusLevel: { min: 1, max: 60 },
  syllabusSummary: { min: 5, max: 1500 },
  syllabusResourceUrl: { min: 0, max: 300 },
  resultPosition: { min: 2, max: 60 },
  resultRemarks: { min: 0, max: 400 },
  masalaChapter: { min: 2, max: 100 },
  masalaTitle: { min: 2, max: 180 },
  masalaBody: { min: 5, max: 8000 },
  masalaNote: { min: 0, max: 200 },
} as const;

export const PHONE_REGEX = /^[0-9+()\-\s]{7,24}$/;
export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const HTTPS_URL_REGEX = /^https:\/\/[^\s]+$/;

export const CLASS_DISCIPLINES: ClassDiscipline[] = ['Qirat', 'Manqabat', 'Diniyat', 'Tajweed'];
export const ROUNDTABLE_DISCIPLINES: RoundtableDiscipline[] = ['Qirat', 'Manqabat'];
export const ANNOUNCEMENT_CATEGORIES: AnnouncementCategory[] = [
  'Notice',
  'Roundtable',
  'Class Update',
  'Event',
];
export const ROUNDTABLE_OUTCOMES: RoundtableOutcome[] = ['Scheduled', 'Presented', 'Commended'];
export const REGISTRATION_STATUSES: RegistrationStatus[] = [
  'Pending',
  'Confirmed',
  'Completed',
  'Withdrawn',
];

export function formatTimestamp(ts?: Timestamp): string {
  if (!ts || typeof ts.toDate !== 'function') return '';
  return ts.toDate().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function cleanText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}
