-- Initial Seed Data for Development Environment
-- Note: Never fabricates customer testimonials or public registration numbers.

INSERT INTO public.business_settings (key, value)
VALUES
  (
    'public_profile',
    '{
      "businessName": "Crystal Tours & Travels",
      "isPlaceholder": false,
      "tagline": "Trusted Cab & Outstation Travel Services in Pune",
      "address": "Sadguru Niwas, Agarwal Colony, Bhawani Peth, Pune, Maharashtra 411002",
      "officeLat": 18.5098267,
      "officeLng": 73.8762021,
      "phone": "+91 98903 01338",
      "whatsapp": "+91 98903 01338",
      "email": "",
      "hours": "Open Daily · Call & WhatsApp Booking Desk"
    }'::jsonb
  ),
  (
    'brand_tokens',
    '{
      "primaryColor": "#0c2d48",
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
      "headline": "Trusted Cab & Travel Services Across Pune and Beyond",
      "subheadline": "Submit your pickup, destination, and travel schedule online. Our operations desk confirms availability and your INR fare directly.",
      "ctaLabel": "Book a Ride"
    }'::jsonb
  )
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.services (name, slug, short_description, description, icon_name, is_published, sort_order)
VALUES
  ('Local Pune Travel', 'local-travel', 'Point-to-point rides and hourly cab packages across Pune & PCMC.', 'Flexible cab requests for city commutes, business meetings, family visits, and day errands across Pune.', 'MapPin', true, 1),
  ('Outstation Travel', 'outstation', 'Intercity highway cabs across Maharashtra and neighbouring states.', 'Comfortable multi-city and weekend highway trips from Pune to Mumbai, Lonavala, Mahabaleshwar, Shirdi, and beyond.', 'Compass', true, 2),
  ('Airport Transfers', 'airport-transfer', 'Scheduled pickups and drops for Pune (PNQ) & Mumbai (BOM) airports.', 'Share your flight number and arrival schedule so our team can coordinate timely airport pickup.', 'Plane', true, 3),
  ('One-Way & Round Trips', 'round-trip', 'Single-direction drops or multi-day round-trip itineraries.', 'Choose one-way or multi-day round trips with transparent INR fare quotes discussed upfront.', 'Repeat', true, 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.vehicles (name, category, seats, luggage_capacity, has_ac, registration_no, status, is_public, description, sort_order)
VALUES
  ('Sedan (Dzire / Etios Class)', 'SEDAN', 4, '2–3 bags', true, NULL, 'AVAILABLE', true, 'Comfortable AC sedans ideal for Pune city travel, airport transfers, and short outstation trips.', 1),
  ('SUV / MUV (Ertiga / Innova Class)', 'SUV', 6, '4 bags', true, NULL, 'AVAILABLE', true, 'Spacious 6-seater AC SUVs suited for family outstation journeys, airport luggage, and highway comfort.', 2),
  ('Tempo Traveller (12-Seater)', 'TEMPO_TRAVELLER', 12, '10+ bags', true, NULL, 'AVAILABLE', true, 'Group travel minibus for corporate outings, pilgrimages, weddings, and weekend tours.', 3);

INSERT INTO public.destinations (name, slug, description, is_published, sort_order)
VALUES
  ('Lonavala & Khandala', 'lonavala-khandala', 'Popular Sahyadri hill station getaway just 65 km from Pune.', true, 1),
  ('Mahabaleshwar & Panchgani', 'mahabaleshwar', 'Scenic hill station and strawberry-valley weekend retreat from Pune.', true, 2),
  ('Shirdi & Shani Shingnapur', 'shirdi', 'Comfortable family pilgrimage trip from Pune with flexible stopovers.', true, 3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.tour_packages (destination_id, name, slug, description, duration_label, starting_price_inr, is_published, sort_order)
SELECT d.id, v.name, v.slug, v.description, v.duration_label, NULL, true, v.sort_order
FROM (
  VALUES
    ('lonavala-khandala', 'Pune to Lonavala & Khandala Day Trip', 'lonavala-day-trip', 'Same-day round trip covering Tiger Point, Bhushi Dam, and Karla/Bhaja Caves.', '1 Day (Same-Day Return)', 1),
    ('mahabaleshwar', 'Mahabaleshwar Weekend Getaway', 'mahabaleshwar-weekend', 'Relaxed multi-day cab itinerary covering Panchgani Table Land, Mapro Garden, and Mahabaleshwar viewpoints.', '2 Days · 1 Night', 2),
    ('shirdi', 'Shirdi Family Pilgrimage Trip', 'shirdi-pilgrimage', 'Dedicated AC cab for Sai Baba Temple Darshan with optional Shani Shingnapur visit.', '1 Day / Custom Schedule', 3)
) AS v(dest_slug, name, slug, description, duration_label, sort_order)
JOIN public.destinations d ON d.slug = v.dest_slug
ON CONFLICT (slug) DO NOTHING;
