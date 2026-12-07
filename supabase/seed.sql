-- Initial Seed Data for Development Environment
-- Aligned with Crystal Tours & Travels public listing details (Bhawani Peth, Pune).

INSERT INTO public.business_settings (key, value)
VALUES
  (
    'public_profile',
    '{
      "businessName": "Crystal Tours & Travels",
      "isPlaceholder": false,
      "tagline": "24/7 Car Rental, Outstation & Corporate Travel Services in Pune",
      "address": "4, Sadguru Niwas, Agarwal Colony, Near Ambedkar Hall, Bhawani Peth, Pune 411042, Maharashtra",
      "officeLat": 18.5098267,
      "officeLng": 73.8762021,
      "phone": "+91 98903 01338",
      "whatsapp": "+91 98903 01338",
      "email": "",
      "hours": "Open 24 Hours (Monday – Sunday)"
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
      {"code": "OUTSTATION", "label": "Outstation Travel", "enabled": true},
      {"code": "CORPORATE", "label": "Corporate / Monthly", "enabled": true}
    ]'::jsonb
  ),
  (
    'homepage_hero',
    '{
      "headline": "24/7 Car Rental & Outstation Travel in Pune",
      "subheadline": "Hatchbacks, Sedans, 7-Seater SUVs/MUVs, and Force Travellers for local rides, airport transfers, outstation trips, and corporate rentals. Every booking is confirmed directly in INR.",
      "ctaLabel": "Book a Ride"
    }'::jsonb
  )
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.services (name, slug, short_description, description, icon_name, is_published, sort_order)
VALUES
  ('Local & Intracity Taxi', 'local-travel', '24-hour point-to-point rides and local car rentals across Pune & PCMC.', 'Flexible cab requests for city commutes, business meetings, family visits, and day errands across Pune.', 'MapPin', true, 1),
  ('Outstation Car Rental', 'outstation', 'Intercity travel to Mumbai, Lonavala, Mahabaleshwar, Shirdi, Nashik & Goa.', 'Comfortable multi-city and weekend highway trips from Pune with experienced drivers.', 'Compass', true, 2),
  ('Airport Transfers', 'airport-transfer', 'Scheduled 24/7 pickups and drops for Pune (PNQ) & Mumbai (BOM) airports.', 'Share your flight number and arrival schedule so our team can coordinate timely airport pickup.', 'Plane', true, 3),
  ('Corporate & Monthly Rentals', 'corporate-monthly', 'Short-term and long-term corporate travel, client visits & employee transport.', 'Dedicated chauffeur-driven Sedans, Innova/MUVs, and Force Travellers for corporate events and monthly contracts.', 'Repeat', true, 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.vehicles (name, category, seats, luggage_capacity, has_ac, registration_no, status, is_public, description, sort_order)
VALUES
  ('Hatchback (4-Seater)', 'HATCHBACK', 4, '2 small bags', true, NULL, 'AVAILABLE', true, 'Compact, economical AC hatchbacks for daily city travel and short Pune trips.', 1),
  ('Sedan (4–5 Seater)', 'SEDAN', 4, '2–3 bags', true, NULL, 'AVAILABLE', true, 'Comfortable AC sedans ideal for Pune city travel, airport transfers, and business visits.', 2),
  ('SUV / MUV (7-Seater Innova / Xylo Class)', 'SUV', 7, '4–5 bags', true, NULL, 'AVAILABLE', true, 'Spacious 7-seater AC MUVs and SUVs suited for family outstation journeys and highway comfort.', 3),
  ('Force / Tempo Traveller (12+ Seater)', 'TEMPO_TRAVELLER', 12, '10+ bags', true, NULL, 'AVAILABLE', true, 'Group travel minibus for corporate outings, pilgrimages, weddings, and outstation group tours.', 4);

INSERT INTO public.destinations (name, slug, description, is_published, sort_order)
VALUES
  ('Lonavala & Khandala', 'lonavala-khandala', 'Popular Sahyadri hill station getaway just 65 km from Pune.', true, 1),
  ('Mahabaleshwar & Panchgani', 'mahabaleshwar', 'Scenic hill station and strawberry-valley weekend retreat from Pune.', true, 2),
  ('Shirdi & Shani Shingnapur', 'shirdi', 'Comfortable family pilgrimage trip from Pune with flexible stopovers.', true, 3),
  ('Mumbai', 'mumbai', 'One-way, round-trip, corporate, and Mumbai Airport (BOM) transfers from Pune.', true, 4),
  ('Nashik', 'nashik', 'Outstation family, pilgrimage, and vineyard weekend travel from Pune.', true, 5),
  ('Goa', 'goa', 'Multi-day highway trips from Pune in spacious SUVs, MUVs, and Travellers.', true, 6)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.tour_packages (destination_id, name, slug, description, duration_label, starting_price_inr, is_published, sort_order)
SELECT d.id, v.name, v.slug, v.description, v.duration_label, NULL, true, v.sort_order
FROM (
  VALUES
    ('lonavala-khandala', 'Pune to Lonavala & Khandala Day Trip', 'lonavala-day-trip', 'Same-day round trip covering Tiger Point, Bhushi Dam, and Karla/Bhaja Caves.', '1 Day (Same-Day Return)', 1),
    ('mahabaleshwar', 'Mahabaleshwar Weekend Getaway', 'mahabaleshwar-weekend', 'Relaxed multi-day cab itinerary covering Panchgani Table Land, Mapro Garden, and Mahabaleshwar viewpoints.', '2 Days · 1 Night', 2),
    ('shirdi', 'Shirdi Family Pilgrimage Trip', 'shirdi-pilgrimage', 'Dedicated AC cab for Sai Baba Temple Darshan with optional Shani Shingnapur visit.', '1 Day / Custom Schedule', 3),
    ('mumbai', 'Pune to Mumbai & Airport Transfers', 'mumbai-transfer', 'Direct one-way, round-trip, or Mumbai Airport (BOM) chauffeur-driven car rental.', 'One-Way / Same-Day', 4),
    ('nashik', 'Pune to Nashik Outstation Trip', 'nashik-trip', 'Comfortable highway cab for Trimbakeshwar, Panchavati, and business visits.', '1–2 Days', 5),
    ('goa', 'Pune to Goa Group & Family Tour', 'goa-tour', '7-seater Innova/MUV or Force Traveller highway package for coastal getaways.', '3–5 Days Custom', 6)
) AS v(dest_slug, name, slug, description, duration_label, sort_order)
JOIN public.destinations d ON d.slug = v.dest_slug
ON CONFLICT (slug) DO NOTHING;
