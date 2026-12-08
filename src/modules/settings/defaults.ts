import type { PublicSiteSettings } from './types';
import { DEFAULT_GOOGLE_REVIEW_URL } from '@/lib/utils/whatsapp';

export const DEFAULT_PUBLIC_SITE_SETTINGS: PublicSiteSettings = {
  publicProfile: {
    businessName: 'Crystal Tours & Travels',
    isPlaceholder: false,
    tagline: '24/7 Car Rental, Outstation & Corporate Travel Services in Pune',
    address: '4, Sadguru Niwas, Agarwal Colony, Near Ambedkar Hall, Bhawani Peth, Pune 411042, Maharashtra',
    officeLat: 18.5098267,
    officeLng: 73.8762021,
    phone: '+91 98903 01338',
    whatsapp: '+91 98903 01338',
    email: '',
    hours: 'Open 24 Hours (Monday – Sunday)',
    googleReviewUrl: DEFAULT_GOOGLE_REVIEW_URL,
  },
  brandTokens: {
    primaryColor: '#0c2d48',
    accentColor: '#d97706',
  },
  tripTypes: [
    { code: 'LOCAL', label: 'Local Travel', enabled: true },
    { code: 'ONE_WAY', label: 'One-Way Trip', enabled: true },
    { code: 'ROUND_TRIP', label: 'Round Trip', enabled: true },
    { code: 'AIRPORT', label: 'Airport Transfer', enabled: true },
    { code: 'OUTSTATION', label: 'Outstation Travel', enabled: true },
    { code: 'CORPORATE', label: 'Corporate / Monthly', enabled: true },
  ],
  homepageHero: {
    headline: '24/7 Car Rental & Outstation Travel in Pune',
    subheadline:
      'Hatchbacks, Sedans, 7-Seater SUVs/MUVs, and Force Travellers for local rides, airport transfers, outstation trips, and corporate rentals. Every booking is confirmed directly in INR.',
    ctaLabel: 'Book a Ride',
  },
  aboutContent: {
    summary:
      'Crystal Tours & Travels (listed in Bhawani Peth, Pune since 2012) provides 24-hour car rental, tourist taxi, outstation travel, and monthly/corporate transportation services.',
    mission:
      'To deliver punctual, comfortable, and personally coordinated cab travel across Pune, Maharashtra, and Goa with transparent upfront INR fare confirmation.',
    values: [
      {
        title: '24/7 Availability',
        description:
          'Round-the-clock booking request intake for early-morning airport drops, corporate schedules, and weekend trips.',
      },
      {
        title: 'Transparent Fare Discussion',
        description:
          'Fares are discussed and agreed upfront in INR with no surprise automated surges.',
      },
      {
        title: 'Diverse Fleet Options',
        description:
          'From compact hatchbacks and sedans to 7-seater Innova/MUVs and Force Travellers, matched cleanly to your trip.',
      },
    ],
    experienceNote: 'Established 2012 (per public Justdial listing; subject to owner verification).',
  },
};
