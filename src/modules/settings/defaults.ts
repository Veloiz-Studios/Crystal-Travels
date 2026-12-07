import type { PublicSiteSettings } from './types';

export const DEFAULT_PUBLIC_SITE_SETTINGS: PublicSiteSettings = {
  publicProfile: {
    businessName: 'Crystal Tours & Travels',
    isPlaceholder: false,
    tagline: 'Trusted Cab & Outstation Travel Services in Pune',
    address: 'Sadguru Niwas, Agarwal Colony, Bhawani Peth, Pune, Maharashtra 411002',
    officeLat: 18.5098267,
    officeLng: 73.8762021,
    phone: '+91 98903 01338',
    whatsapp: '+91 98903 01338',
    email: '',
    hours: 'Open Daily · Call & WhatsApp Booking Desk',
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
    headline: 'Trusted Cab & Travel Services Across Pune and Beyond',
    subheadline:
      'Submit your pickup, destination, and travel schedule online. Our operations desk confirms availability and your INR fare directly.',
    ctaLabel: 'Book a Ride',
  },
  aboutContent: {
    summary:
      'Crystal Tours & Travels is a Pune-based cab and car rental service located in Bhawani Peth, offering reliable local rides, airport transfers, outstation travel, and custom tour itineraries.',
    mission:
      'To deliver punctual, comfortable, and personally coordinated cab travel with transparent upfront INR fare confirmation.',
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
    experienceNote: 'Serving local, airport, and outstation travellers from Bhawani Peth, Pune.',
  },
};
