import type { PublicSiteSettings } from './types';

export const DEFAULT_PUBLIC_SITE_SETTINGS: PublicSiteSettings = {
  publicProfile: {
    businessName: 'Crystal Tours & Travels',
    isPlaceholder: true,
    tagline: 'Reliable Cab & Travel Requests in Pune (Demo Placeholder)',
    address:
      'Sadguru Niwas, Agarwal Colony, Bhawani Peth, Pune, Maharashtra 411002 (Preliminary — To Be Verified by Owner)',
    officeLat: 18.5098267,
    officeLng: 73.8762021,
    phone: '+91 00000 00000 (Placeholder)',
    whatsapp: '+91 00000 00000 (Placeholder)',
    email: 'placeholder-contact@example.com',
    hours: 'Operating hours to be confirmed by owner',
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
  ],
  homepageHero: {
    headline: 'Trusted Cab & Travel Requests Across Pune and Beyond',
    subheadline:
      'Submit your pickup, route, and schedule online. Our operations team personally verifies availability and confirms your fare directly.',
    ctaLabel: 'Book a Ride',
  },
  aboutContent: {
    summary:
      'Crystal Tours & Travels is a Pune-based car rental and travel service listed in Bhawani Peth. Detailed company history and credentials will be published once confirmed by the business owner.',
    mission:
      'To make trip requests clear, transparent, and personally coordinated—giving travellers dependable vehicles without guesswork.',
    values: [
      {
        title: 'Personal Verification',
        description:
          'Every booking request is reviewed directly by our operations desk before confirmation.',
      },
      {
        title: 'Transparent Fare Discussion',
        description:
          'Fares are discussed and agreed upfront in INR with no surprise automated surges.',
      },
      {
        title: 'Clean & Maintained Fleet',
        description:
          'Vehicles and drivers are scheduled carefully to prevent overlaps and keep trips punctual.',
      },
    ],
    experienceNote: 'Verified years in operation and credentials pending owner confirmation.',
  },
};
