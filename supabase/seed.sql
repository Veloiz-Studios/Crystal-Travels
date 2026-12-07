-- Synthetic Seed Data for Development & Public Demo ONLY
-- Never run against Production. Contains clearly labelled placeholder information.

INSERT INTO public.business_settings (key, value)
VALUES
  (
    'public_profile',
    '{
      "businessName": "Crystal Tours & Travels",
      "isPlaceholder": true,
      "tagline": "Placeholder Demo — Cab & Travel Booking System",
      "address": "Sadguru Niwas, Agarwal Colony, Bhawani Peth, Pune, Maharashtra 411002 (Preliminary — To Be Verified)",
      "officeLat": 18.5098267,
      "officeLng": 73.8762021,
      "phone": "+91 00000 00000 (Placeholder)",
      "whatsapp": "+91 00000 00000 (Placeholder)",
      "email": "demo-placeholder@example.com",
      "hours": "Hours to be confirmed by owner"
    }'::jsonb
  ),
  (
    'brand_tokens',
    '{
      "primaryColor": "#0f3d5e",
      "accentColor": "#d97706"
    }'::jsonb
  ),
  (
    'trip_types',
    '[
      {"code": "LOCAL", "label": "Local Travel", "enabled": true},
      {"code": "ONE_WAY", "label": "One-Way Trip", "enabled": true},
      {"code": "ROUND_TRIP", "label": "Round Trip", "enabled": true},
      {"code": "AIRPORT", "label": "Airport Transfer", "enabled": true},
      {"code": "OUTSTATION", "label": "Outstation Travel", "enabled": true}
    ]'::jsonb
  ),
  (
    'homepage_hero',
    '{
      "headline": "Reliable Cab & Travel Requests in Pune",
      "subheadline": "Submit your trip details online. Our operations team confirms availability and fare directly with you.",
      "ctaLabel": "Book a Ride"
    }'::jsonb
  )
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.services (name, slug, short_description, icon_name, is_published, sort_order)
VALUES
  ('Local Pune Travel (Placeholder)', 'local-travel', 'Point-to-point and hourly local cab requests within Pune.', 'MapPin', true, 1),
  ('Outstation Trips (Placeholder)', 'outstation', 'Intercity travel requests across Maharashtra and neighbouring states.', 'Compass', true, 2),
  ('Airport Transfers (Placeholder)', 'airport-transfer', 'Scheduled pickups and drops for Pune & Mumbai airports.', 'Plane', true, 3),
  ('Round & One-Way Trips (Placeholder)', 'round-trip', 'Flexible single or multi-day itineraries confirmed manually.', 'Repeat', true, 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.vehicles (name, category, seats, luggage_capacity, has_ac, registration_no, status, is_public, description, sort_order)
VALUES
  ('Synthetic Sedan Example', 'SEDAN', 4, '2 medium bags', true, 'DEMO-MH12-0001', 'AVAILABLE', true, 'Placeholder sedan record for system demonstration.', 1),
  ('Synthetic SUV Example', 'SUV', 6, '4 large bags', true, 'DEMO-MH12-0002', 'AVAILABLE', true, 'Placeholder SUV record for family or outstation trips.', 2),
  ('Synthetic Traveller Example', 'TEMPO_TRAVELLER', 12, '10 bags', true, 'DEMO-MH12-0003', 'AVAILABLE', true, 'Placeholder group travel vehicle record.', 3)
ON CONFLICT (registration_no) DO NOTHING;

INSERT INTO public.drivers (full_name, phone, internal_code, is_active, is_available, notes)
VALUES
  ('Demo Driver One', '+919000000001', 'DRV-DEMO-01', true, true, 'Synthetic driver record for testing.'),
  ('Demo Driver Two', '+919000000002', 'DRV-DEMO-02', true, true, 'Synthetic driver record for testing.')
ON CONFLICT (phone) DO NOTHING;
