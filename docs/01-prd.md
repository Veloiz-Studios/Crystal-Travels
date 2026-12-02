# Crystal Tours & Travels — Booking & Management System: Product Requirements Document

Dec 2, 2026 · @Moiz Shaikh

## 1. Document control and executive summary

Crystal Tours & Travels needs a secure web system where customers submit cab and travel booking requests and the business verifies, quotes, confirms and operates those trips manually from an admin dashboard. This PRD consolidates every requirement in the Veloiz Studios master prompt into one reviewable baseline before any application code is written.

| Item | Detail |
| --- | --- |
| Product | Crystal Tours & Travels Booking & Management System |
| Client | Crystal Tours & Travels, Bhawani Peth, Pune, Maharashtra (address to be verified by owner) |
| Developer | Veloiz Studios |
| Project type | Full-stack web application, customer website plus admin dashboard |
| Architecture | Modular monolith, single Next.js repository |
| Stack | Next.js App Router, React, strict TypeScript, Tailwind CSS, Lucide React, Supabase (PostgreSQL, Auth, Storage, RLS), Zod, Playwright, Vitest, k6 |
| Hosting target | Cloudflare (via OpenNext on Workers, to be verified by proof of concept) |
| Document status | Draft v0.1 for review; Phase 0 and Phase 1 deliverable |
| Ownership | Veloiz Studios manages development; the client owns production data, accounts and the operational system |

**Core principle.** Customers submit requests; the business confirms them. There is no automated ride matching, automatic dispatch, automatic fare calculation, payment gateway or live driver tracking in the initial release.

**Engineering philosophy.** Build properly, design before coding, secure the data, test every workflow, measure actual performance, document every important decision. Only measured facts appear in performance or business reporting.

## 2. Business context and problem statement

Crystal Tours & Travels is a travel and cab business listed publicly as a car rental / car leasing service at Sadguru Niwas, Agarwal Colony, Bhawani Peth, Pune 411002. That listing is preliminary: the owner must confirm the address, exact map pin, phone numbers and the services actually offered before any of them go live.

**Problem.** Booking requests are handled without a structured digital intake. The business needs one place to capture requests with full trip details, track each request through verification, quoting, confirmation, assignment and completion, and manage drivers and vehicles without double-booking.

**Three purposes of the project**

1. A useful booking and management system for Crystal Tours & Travels.
2. A strong real-world engineering project for Veloiz Studios.
3. A detailed technical case study demonstrating Veloiz Studios' capabilities.

**Rules for unconfirmed client information.** Until the owner supplies it:

- Use clearly labelled placeholder content.
- Do not invent company history, credentials, vehicle specifications or prices.
- Do not create fictional testimonials that look genuine.
- Do not publish unverified contact details.
- Do not assume every travel service is offered.
- All business information (name, logo, colours, contacts, address, coordinates, services, categories, prices) is configurable without code changes.

## 3. Product vision, goals and scope

**Vision.** A premium, trustworthy, mobile-first travel website whose primary conversion is a booking request, backed by an operations dashboard that takes each request from PENDING to COMPLETED with a full audit trail.

**Goals**

- Let customers submit a complete, validated booking request with map-selected pickup and drop-off in a few minutes on a phone.
- Give the business one dashboard for requests, customers, drivers, vehicles, assignments, content and manual payment records.
- Enforce security server-side and in the database (Zod validation, RBAC, RLS), never through hidden UI.
- Prevent duplicate bookings, invalid status transitions and overlapping assignments.
- Produce measured performance and security evidence for the Veloiz case study.
- Keep business details configurable so the product is reusable for future Veloiz clients.

**In scope for the initial release**

- Public website: Home, About, Services, Fleet, Packages and Destinations, Gallery, Contact.
- Booking form with interactive map, route preview and estimated distance and duration.
- Admin dashboard under `/admin` with overview, bookings, customers, drivers, vehicles, assignments, services, packages, CMS, gallery, testimonials, settings and analytics.
- Manual payment recording (UNPAID, PARTIALLY\_PAID, PAID).
- Audit logging, rate limiting, idempotency, structured logs.
- Public demonstration deployment with synthetic data.

**Explicit non-goals**

| Not included | Reason |
| --- | --- |
| Uber/Ola-style ride matching, auto dispatch | Business manually verifies every booking |
| Live driver tracking, driver app or driver login | Not required initially |
| Automatic fare calculation | Admin records the quoted fare manually (INR) |
| Payment gateway | Payments are manually recorded, not verified transactions |
| Customer accounts | Guest booking only in release one |
| Multi-tenant SaaS | Reuse through configuration is sufficient |
| Microservices or distributed infrastructure | No demonstrated need |

**Deferred module.** NFC Google review cards (section 16) start only after the core platform is stable and must not delay booking.

## 4. User roles and permission matrix

There are four actors. The matrix below is a proposal for owner approval; the final version is documented in `/docs` and enforced in both the service layer and RLS policies.

**Actors**

- **Customer (anonymous):** browses the site, submits booking and contact requests. No account, no access to any stored record after submission.
- **OWNER:** the business owner; full control including users, settings and destructive overrides.
- **ADMIN:** day-to-day manager of bookings, fleet, content and payments.
- **OPERATIONS:** handles bookings and assignments; no content, settings or user management.

There is no public admin registration. The first owner account is created securely during production setup.

| Capability | Customer | OPERATIONS | ADMIN | OWNER |
| --- | --- | --- | --- | --- |
| Browse public site, submit booking and enquiry | Yes | n/a | n/a | n/a |
| View published content | Yes | Yes | Yes | Yes |
| View bookings and customers | No | Yes | Yes | Yes |
| Add notes, record quote, change status | No | Yes | Yes | Yes |
| Cancel or reject a booking | No | Yes | Yes | Yes |
| Assign driver and vehicle | No | Yes | Yes | Yes |
| Override scheduling-conflict warning | No | No | Yes | Yes |
| Record manual payment status | No | Yes | Yes | Yes |
| Manage drivers and vehicles | No | View only | Yes | Yes |
| Manage services, packages, gallery, CMS, testimonials | No | No | Yes | Yes |
| Edit business settings | No | No | No | Yes |
| Manage admin users and roles | No | No | No | Yes |
| View audit logs | No | No | Yes | Yes |
| View analytics | No | Basic | Yes | Yes |

**Hard rule.** A customer can never set status, quoted fare, admin notes, assigned driver, assigned vehicle or payment status. The public booking endpoint accepts only an approved allow-list of customer and trip fields.

## 5. Workflows and booking state machine

### 5.1 Customer booking workflow

1. Customer opens the website and explores services and vehicles.
2. Customer opens Book a Ride and selects a trip type (Local, One-way, Round trip, Airport transfer, Outstation, plus any business-configured type).
3. Customer enters name, mobile number, optional email, pickup and destination, date, time, passenger count, optional vehicle category, return date and time (round trip), flight number (airport), and extra requirements.
4. Customer searches and selects pickup and destination on the map; the system shows markers, a route preview and estimated distance and duration, labelled as estimates.
5. Customer submits. The server validates, rate-limits, checks idempotency, generates a unique booking reference, stores the booking as PENDING and returns the reference.
6. Customer sees this notice: "Your booking request has been received. Our team will contact you to verify the trip details, vehicle availability and fare. Your ride is not confirmed until our team confirms it."

If the map provider fails, the form still submits with typed addresses; coordinates and route are optional fallbacks, not blockers.

### 5.2 Admin booking workflow

1. Admin signs in and sees the new PENDING request on the dashboard.
2. Admin reviews trip details, locations and route preview, then contacts the customer manually by phone or WhatsApp.
3. Admin checks vehicle and driver availability and agrees the fare; records the quoted fare (INR) and discussion notes. Status moves to CONTACTED.
4. Admin confirms or rejects the request (rejection and cancellation require a reason).
5. After confirmation, admin assigns a driver and vehicle; the system checks for overlapping assignments and warns, and only ADMIN or OWNER may override.
6. Admin updates the trip to COMPLETED and records manual payment status.
7. Every status change writes old status, new status, admin, timestamp and reason to history.

### 5.3 Booking state transitions (proposed)

| From | Allowed next states |
| --- | --- |
| PENDING | CONTACTED, REJECTED, CANCELLED |
| CONTACTED | CONFIRMED, REJECTED, CANCELLED |
| CONFIRMED | ASSIGNED, CANCELLED |
| ASSIGNED | COMPLETED, CANCELLED, CONFIRMED (if assignment is withdrawn) |
| COMPLETED, REJECTED, CANCELLED | Terminal; no further transitions |

Any other transition is rejected by the service layer and by a database constraint or trigger. Terminal-state reversal, if the owner wants it, is an owner-only action recorded in the audit log.

&#91;embedded content: booking state diagram · 7 states\]

Only the forward path, the assignment-withdrawn step back to CONFIRMED, rejection and cancellation are legal; every change writes a history row.

## 6. Functional requirements

Each requirement has an ID for traceability into tests and the case study.

### 6.1 Public website (FR-WEB)

- **FR-WEB-01 Homepage:** navigation, hero, Book a Ride CTA, short introduction, services, featured vehicle categories, Why Choose Us, packages or destinations (if offered), genuine testimonials (only if supplied), contact section, footer. Booking is the primary conversion action.
- **FR-WEB-02 About:** introduction, background, company information, verified experience, mission and values, contact details.
- **FR-WEB-03 Services:** configurable categories (local, outstation, one-way, round trip, airport transfer, corporate, tour packages); only owner-confirmed services are enabled.
- **FR-WEB-04 Fleet:** vehicle name, category, photo, seating, luggage capacity, AC/non-AC if confirmed, description, approved public availability. Registration numbers and driver details are never public.
- **FR-WEB-05 Packages and destinations:** name, destination, description, duration, images, starting price or enquiry-only, publication status.
- **FR-WEB-06 Gallery:** approved vehicle, tour, destination and business photos; optimised, responsive.
- **FR-WEB-07 Contact:** address, phone, WhatsApp, optional email, interactive office map, directions link, enquiry form. Location comes from business settings, not hardcoded.
- **FR-WEB-08 SEO and performance:** metadata, structured data, sitemap, image optimisation, accessible navigation.

### 6.2 Booking (FR-BKG)

- **FR-BKG-01 Fields:** customer (name, mobile, optional email); trip (type, pickup, destination, date, time, passengers, optional vehicle category, return date and time, flight number, requirements).
- **FR-BKG-02 Validation:** required fields, phone format, date and time in the future, passenger limits, return after pickup for round trips, valid location, maximum lengths, with clear messages. Server-side validation with Zod is mandatory; browser validation is a convenience only.
- **FR-BKG-03 Submission pipeline:** validate, rate-limit, deduplicate, generate unique reference, persist, set PENDING, return reference.
- **FR-BKG-04 Idempotency:** repeated submits or retries with the same idempotency key return the original booking rather than creating another.
- **FR-BKG-05 No auto-confirmation:** the confirmation screen states the ride is not confirmed.
- **FR-BKG-06 Stored data:** reference, customer link, trip details, addresses and coordinates, dates, passengers, vehicle preference, route estimates, status, quoted fare, customer and admin notes, timestamps. Customers are stored once and linked, not duplicated per booking without reason.
- **FR-BKG-07 Fare:** no automatic fare calculation; admin records quoted fare in INR.
- **FR-BKG-08 Configurable trip types:** the business can add trip categories.

### 6.3 Maps (FR-MAP)

- **FR-MAP-01 Contact map:** verified office location with a directions link.
- **FR-MAP-02 Booking map:** pickup and destination search with suggestions, markers, route preview, estimated distance and duration (labelled as estimates).
- **FR-MAP-03 Persistence:** pickup and destination address, latitude and longitude, estimated distance and duration.
- **FR-MAP-04 Admin view:** both locations and the route preview in booking detail.
- **FR-MAP-05 Abstraction and resilience:** provider hidden behind a reusable interface; restricted browser keys, server-side secrets; graceful degradation on provider errors.
- **FR-MAP-06 Out of scope:** no live driver tracking.

### 6.4 Admin dashboard (FR-ADM)

- **FR-ADM-01 Overview:** total, pending, contacted, confirmed, assigned, completed and cancelled bookings; available vehicles; active drivers; date filters and charts, using real data only.
- **FR-ADM-02 Booking management:** list, search by reference, name or phone, filter by date, trip type and status, full detail, map view, notes, quoted fare, confirm, reject, cancel, assign, status updates, history; efficient pagination.
- **FR-ADM-03 Status control:** defined transitions, invalid ones rejected, each change recorded (old, new, admin, timestamp, reason).
- **FR-ADM-04 Customers:** name, phone, optional email, booking history, previous trips; protected data.
- **FR-ADM-05 Drivers:** add, edit, view, activate or deactivate, availability, assigned trips, history; fields such as name, contact number, internal ID, licence info only if necessary, active flag, internal notes. No driver login.
- **FR-ADM-06 Vehicles:** add, edit, photos, category, seating, luggage capacity, registration details, status, availability, assigned trips; private details never public.
- **FR-ADM-07 Assignments:** assign driver and vehicle after confirmation, keep assignment history, detect overlapping time windows, block unless an authorised admin explicitly overrides.
- **FR-ADM-08 Audit:** important administrative actions are logged.

### 6.5 Content management (FR-CMS)

- **FR-CMS-01:** manage homepage banners, about text, services, fleet, destinations, tour packages, gallery, contact details, testimonials and public pricing information.
- **FR-CMS-02:** upload, replace and delete images in Supabase Storage with file type and size validation and access policies.
- **FR-CMS-03:** only authorised roles can publish or modify; publication status controls public visibility.

### 6.6 Manual payment tracking (FR-PAY)

- **FR-PAY-01:** record UNPAID, PARTIALLY\_PAID or PAID, with optional amount received, date, method and notes.
- **FR-PAY-02:** the UI labels these as manually recorded, not verified gateway transactions.

### 6.7 Contact enquiries (FR-ENQ)

- **FR-ENQ-01:** the contact form validates server-side, is rate-limited, and stores enquiries for admin review.

## 7. Non-functional requirements

Numeric targets below are proposed goals to be validated by measurement; they are not results. Core Web Vitals thresholds use Google's published "good" bands.

| ID | Category | Requirement |
| --- | --- | --- |
| NFR-01 | Security | Server-side validation, authorisation and RLS on every exposed table; service-role key never in the browser; secrets in environment variables; secure headers; origin/CSRF protection; upload restrictions; safe error messages |
| NFR-02 | Privacy | Customer, driver, vehicle and payment data protected; no sensitive customer data in logs; private vehicle and driver details never public |
| NFR-03 | Performance | Public pages meet Core Web Vitals good bands (LCP up to 2.5 s, INP up to 200 ms, CLS up to 0.1); API p50 and p95 latency and error rate measured and reported, not assumed |
| NFR-04 | Scalability | Sized for a single small business; tested in controlled stages of 10, 25 and 50 simulated users on staging, subject to hosting and database limits |
| NFR-05 | Reliability | Idempotent submission; transactions for related writes; graceful degradation when the map provider fails |
| NFR-06 | Data integrity | Foreign keys, unique booking references, check constraints, enforced state transitions, assignment conflict prevention |
| NFR-07 | Availability | Depends on Cloudflare and Supabase plan limits; no uptime SLA promised until plan terms are verified |
| NFR-08 | Usability | Mobile-first, accessible forms and navigation (target WCAG 2.2 AA), loading, empty and error states, clear CTAs |
| NFR-09 | Maintainability | Modular monolith, layered architecture, strict TypeScript, no DB access or substantial logic in UI components, minimal dependencies |
| NFR-10 | Observability | Structured logs, error reporting, request latency capture, no PII in logs |
| NFR-11 | Caching | Public content cached where safe; private records never cached publicly |
| NFR-12 | Portability | All business values configurable; Supabase migrations version-controlled |
| NFR-13 | Environment separation | Separate development, staging and production projects, credentials and data; no real customer data outside production |
| NFR-14 | Documentation | `/docs` maintained throughout; only measured facts reported |
| NFR-15 | SEO | Server-rendered public pages, metadata, sitemap, structured data |
| NFR-16 | Browser support | Current evergreen browsers on mobile and desktop |
| NFR-17 | Cost | Low-cost initial deployment; costs and free-tier limits verified before launch; zero cost never promised indefinitely |

## 8. System architecture

The system is a modular monolith: one Next.js repository containing a public site, an admin app and shared backend modules, talking to one Supabase project per environment.

&#91;embedded content: high-level architecture and component view · 4 layers, 2 external services\]

Requests flow top to bottom: a browser reaches the Next.js app, actions and handlers call the service layer, and only the data access layer reaches Supabase. The map provider is reached through the integration adapter.

### 8.1 Why a modular monolith, and why not microservices

- **One small team, one small business.** A single deployable unit means one pipeline, one set of logs and no network hops between services.
- **Transactional integrity.** Booking, status history, assignment and audit writes belong in one database transaction; splitting them across services would force distributed transactions or eventual consistency for no benefit.
- **Cost and operations.** Microservices add service discovery, inter-service auth, tracing and multiple deployments, all of which cost money and time on a free or low-cost tier.
- **Clear module boundaries still exist.** Domains (bookings, customers, vehicles, drivers, services, packages, analytics) are isolated modules with explicit public interfaces, so one can be extracted later if a measured need appears.
- **Demonstrated need is the gate.** Microservices or distributed infrastructure are introduced only if measurements show a bottleneck that modularity cannot solve.

### 8.2 Layers and responsibilities

| Layer | Responsibility | Rule |
| --- | --- | --- |
| Presentation | React Server Components, client components, route groups for customer and admin | No DB queries or substantial business logic in components |
| Application / service | Business rules: booking creation, transitions, assignment conflicts, payments | Single place for rules; called by actions and route handlers |
| Validation | Zod schemas shared by client and server | Server validation is authoritative |
| Data access | Repositories using Supabase clients | Only layer that touches the database |
| Auth and authorisation | Supabase Auth sessions, role checks, RLS | Checked server-side on every admin operation |
| Integrations | Maps provider adapter, storage, rate limiter | Behind interfaces so providers can be swapped |
| Shared utilities | Logging, errors, config, date and money helpers | No business rules |

Server Actions handle form mutations, Route Handlers handle public APIs and integrations, and React Server Components handle data-reading pages. There is no separate Express, Spring Boot or .NET backend.

### 8.3 Recommended folder structure

```text
crystal-tours/
  docs/                      PRD, ADRs, ER diagram, threat model, test and load reports
  supabase/
    migrations/              version-controlled SQL
    seed.sql                 synthetic data only
    tests/                   RLS and database tests
  src/
    app/
      (public)/              home, about, services, fleet, packages, gallery, contact
      (public)/book/         booking page and confirmation
      (admin)/admin/         login, dashboard, bookings, customers, drivers,
                             vehicles, assignments, content, settings, analytics
      api/                   route handlers (bookings, enquiries, maps, health)
    modules/
      bookings/              service, repository, schemas, types, state-machine
      customers/
      vehicles/
      drivers/
      assignments/
      services/
      packages/
      destinations/
      gallery/
      testimonials/
      settings/              business_settings access
      payments/              manual payment records
      analytics/
      audit/
    integrations/
      maps/                  MapProvider interface + adapter
      storage/
      rate-limit/
    lib/                     auth, supabase clients, config, logger, errors, utils
    components/              ui, forms, maps, layout
  tests/
    unit/  integration/  e2e/  security/
  load/                      k6 scripts
```

## 9. Database design (Supabase PostgreSQL)

The 14 tables from the brief are kept, with three evaluated additions marked below. The ER diagram and full data dictionary are Phase 1 deliverables; this section fixes the proposed structure. Seed data is synthetic only.

&#91;embedded content: entity relationship overview · core tables\]

The overview shows the operational tables; the full ER diagram and data dictionary in `/docs` will include every column, type and constraint.

### 9.1 Proposed tables

| Table | Purpose | Key fields | Main relationships |
| --- | --- | --- | --- |
| admin\_profiles | Admin identity and role | id (= auth.users id), full\_name, role (OWNER, ADMIN, OPERATIONS), is\_active | 1:1 with Supabase auth user |
| customers | One record per person | id, full\_name, phone, email (optional), created\_at | 1:N bookings |
| bookings | Core request record | id, reference (unique), customer\_id, trip\_type, pickup\_address, pickup\_lat, pickup\_lng, dest\_address, dest\_lat, dest\_lng, pickup\_at, return\_at, passengers, vehicle\_category, flight\_number, est\_distance\_m, est\_duration\_s, status, quoted\_fare\_inr, payment\_status, customer\_notes, admin\_notes, created\_at, updated\_at | N:1 customers; 1:N status history, assignments, payments |
| booking\_status\_history | Transition log | id, booking\_id, old\_status, new\_status, changed\_by, reason, changed\_at | N:1 bookings, admin\_profiles |
| drivers | Driver records (internal) | id, full\_name, phone, internal\_code, licence\_info (only if needed), is\_active, is\_available, notes | 1:N assignments |
| vehicles | Fleet | id, name, category, seats, luggage\_capacity, has\_ac, registration\_no (private), photo\_path, status, is\_public, description | 1:N assignments |
| booking\_assignments (replaces driver\_vehicle\_assignments) | Which driver and vehicle serve which trip, with time window | id, booking\_id, driver\_id, vehicle\_id, window (tstzrange), override\_by, override\_reason, created\_by, released\_at | N:1 bookings, drivers, vehicles |
| services | Public service categories | id, name, slug, description, is\_published, sort\_order | none |
| destinations | Public destinations | id, name, description, image\_path, is\_published | 1:N tour\_packages |
| tour\_packages | Public packages | id, destination\_id, name, description, duration\_days, starting\_price\_inr (nullable = enquiry only), is\_published | N:1 destinations |
| gallery\_items | Public images | id, storage\_path, caption, category, sort\_order, is\_published | none |
| testimonials | Genuine testimonials only | id, author\_name, body, source, is\_published | none |
| business\_settings | Config key-values | key, value (jsonb), updated\_by | none |
| audit\_logs | Admin action log | id, actor\_id, action, entity, entity\_id, metadata (no PII), created\_at | N:1 admin\_profiles |
| payment\_records (addition) | Manual payment entries; justified by partial payments | id, booking\_id, amount\_inr, method, paid\_on, notes, recorded\_by | N:1 bookings |
| enquiries (addition) | Contact form submissions | id, name, phone, email, message, status, created\_at | none |
| idempotency\_keys (addition) | Duplicate-submission protection | key, request\_hash, booking\_id, created\_at, expires\_at | N:1 bookings |

The `bookings.payment_status` column (UNPAID, PARTIALLY\_PAID, PAID) is derived or synced from payment\_records so the list view stays fast.

### 9.2 Integrity rules

- Foreign keys everywhere; unique `bookings.reference`; check constraints on status values, passengers greater than 0, return after pickup, non-negative money.
- Valid status transitions enforced in the service layer and by a database trigger.
- Overlapping assignments prevented by a Postgres exclusion constraint (requires the `btree_gist` extension) on driver and window, and on vehicle and window, for active assignments. An authorised override is recorded explicitly with a reason.
- Booking creation, status history and audit entry are written in one transaction; the same applies to assignment plus status update.
- Booking references are generated server-side, short, non-sequential and collision-checked.

### 9.3 Indexes based on real query patterns

| Query pattern | Index |
| --- | --- |
| Admin list filtered by status, newest first | bookings (status, created\_at desc) |
| Filter by trip type and date | bookings (trip\_type, pickup\_at) |
| Lookup by reference | unique index on bookings.reference |
| Search by phone | customers (phone) |
| Search by name | trigram index on customers.full\_name (pg\_trgm) |
| Booking history for a customer | bookings (customer\_id, created\_at desc) |
| History for a booking | booking\_status\_history (booking\_id, changed\_at) |
| Assignment conflict check | GiST exclusion indexes on (driver\_id, window) and (vehicle\_id, window) |
| Public content lists | partial indexes where is\_published is true |
| Idempotency lookup and cleanup | primary key on key; index on expires\_at |

Pagination uses keyset (created\_at, id) for the booking list so deep pages stay fast; offset pagination is acceptable for small tables. Index choices will be re-validated with EXPLAIN ANALYZE and documented in the indexing decisions record.

## 10. Authentication, RLS and security strategy

Security must not depend on frontend visibility or hidden buttons. Every protected operation is checked three times: in the route or action, in the service layer, and by Row Level Security in the database.

### 10.1 Authentication and sessions

- Supabase Auth for administrators only; no public admin registration. Admin accounts are created by the OWNER (or the secure first-owner bootstrap).
- Session cookies handled server-side; protected `/admin` routes verify the session and the active admin profile on every request; logout invalidates the session.
- Role is read from `admin_profiles`, never from client-supplied data.

### 10.2 RLS strategy

- RLS enabled on every exposed table; default is deny.
- Anonymous role: read-only on published public content (services, destinations, packages, gallery, testimonials, public settings, public vehicle fields through a view that omits registration numbers).
- Anonymous bookings and enquiries are not written directly from the browser. The public Route Handler validates, rate-limits and inserts through a narrow server path that accepts only allow-listed fields and forces status PENDING.
- Authenticated admin roles get table-level policies matching the permission matrix in section 4.
- Policies are tested with SQL tests per role: anonymous, OPERATIONS, ADMIN, OWNER, and a deactivated admin.
- The service-role key exists only in server environment variables, is used only where RLS bypass is unavoidable, and never reaches the browser or logs.

### 10.3 Protection controls

| Control | Approach |
| --- | --- |
| Input validation | Zod on every public and admin input; maximum lengths; allow-listed fields |
| Mass-assignment | Customer payload cannot contain status, fare, notes, assignments or payment fields |
| Rate limiting and abuse | Per-IP and per-phone limits on booking and enquiry endpoints; bot protection such as a CAPTCHA or Cloudflare Turnstile evaluated |
| CSRF and origin | Origin checks on mutating requests; Server Actions' built-in protections; SameSite cookies |
| Uploads | Allow-listed image types, size limits, content-type sniffing, randomised storage names, private buckets for admin-only files |
| Headers | CSP, HSTS, X-Content-Type-Options, frame protection, referrer policy |
| Output safety | React escaping; no raw HTML from user input; sanitised notes |
| Errors and logging | Generic client errors; structured server logs without phone numbers, emails or addresses |
| Secrets | Environment variables per environment; separate credentials for development, staging and production |
| Audit | Status changes, assignments, overrides, setting changes, role changes, deletions logged |

### 10.4 Threat model summary

| Threat | Mitigation |
| --- | --- |
| Spam or flood of fake bookings | Rate limit, bot challenge, duplicate detection, admin rejects with reason |
| Customer forging status or fare | Server allow-list, RLS, tests for mass assignment |
| Unauthenticated admin access | Server session check, RLS, tests |
| Privilege escalation (OPERATIONS to ADMIN or OWNER) | Role checks in service layer and RLS; tests |
| Reading other customers' data | No customer accounts; no public read policies on bookings or customers |
| Malicious upload | Type, size and content checks; storage policies |
| Injection and XSS | Parameterised queries via Supabase client, Zod, escaped output, CSP |
| Map key abuse | Restricted browser keys (referrer limits), server-side secrets, usage quotas |
| Credential or key leakage | No service-role key in client bundle; secret scanning in CI |
| Double submission | Idempotency keys |

The full threat model and security test results will be maintained in `/docs`.

## 11. API endpoint inventory

Public APIs are Route Handlers. Admin mutations are primarily Server Actions that call the same service layer; equivalent admin Route Handlers exist only where an integration or export needs them. Paths are proposed and will be finalised in the API documentation.

### 11.1 Public endpoints

| Method and path | Purpose | Notes |
| --- | --- | --- |
| POST /api/bookings | Create booking request | Zod allow-list, rate limit, Idempotency-Key header, returns reference; status forced to PENDING |
| POST /api/enquiries | Submit contact enquiry | Validation and rate limit |
| GET /api/maps/autocomplete | Place suggestions | Server proxy, rate limited, provider abstraction |
| GET /api/maps/geocode | Address to coordinates | Server proxy |
| POST /api/maps/route | Route distance, duration, geometry | Server proxy; failure returns a soft error |
| GET /api/public/content | Published services, packages, gallery, settings | Cacheable |
| GET /api/public/vehicles | Public fleet fields only | Cacheable; no registration data |
| GET /api/health | Health check | No sensitive output |

### 11.2 Admin endpoints (all require a valid session and role)

| Area | Operations | Minimum role |
| --- | --- | --- |
| Auth | Sign in, sign out, current admin | Public sign-in; session for the rest |
| Bookings | List with search, filters and pagination; get detail; update notes; record quote; change status with reason; cancel | OPERATIONS |
| Assignments | Check conflicts; assign driver and vehicle; release; override with reason | OPERATIONS (override: ADMIN) |
| Payments | Add, edit and list manual payment records | OPERATIONS |
| Customers | List, search, view with booking history | OPERATIONS |
| Drivers | Create, update, activate or deactivate, list, view trips | ADMIN (view: OPERATIONS) |
| Vehicles | Create, update, upload photo, set status, list, view trips | ADMIN (view: OPERATIONS) |
| Content | CRUD for services, destinations, packages, gallery, testimonials, banners; publish or unpublish | ADMIN |
| Enquiries | List, mark handled | OPERATIONS |
| Settings | Read and update business settings | OWNER |
| Admin users | Invite, change role, deactivate | OWNER |
| Analytics | Business and technical metrics | OPERATIONS (basic), ADMIN |
| Audit | Search audit log | ADMIN |

### 11.3 API conventions

- JSON responses with a consistent error shape (code, safe message, field errors).
- Standard HTTP statuses: 400 or 422 validation, 401 unauthenticated, 403 forbidden, 409 conflict (invalid transition or assignment overlap), 429 rate limited.
- Idempotent create: same key and payload returns the original result; same key with different payload returns 409.
- No private data in cacheable responses.

## 12. Maps provider evaluation

Recommendation: build the map layer behind a `MapProvider` interface (autocomplete, geocode, route, map renderer) and prototype Google Maps Platform and Mapbox against it in Phase 1, then decide with owner input. Neither choice is final until the licensing questions below are answered. Figures come from provider pages found on 2026-12-02 and must be re-verified before launch.

| Criterion | Google Maps Platform | Mapbox | OpenStreetMap-based stack (MapLibre plus a hosted geocoder and router) |
| --- | --- | --- | --- |
| Maps | Maps SDK and Embed are listed as unlimited free usage | GL JS: 50,000 web map loads per month free, then about $5 per 1,000 | Free renderer; tiles from a hosted provider, usage terms vary |
| Geocoding | Essentials SKU; free cap per SKU per month (10,000 globally; 70,000 for accounts billed at India pricing) | Temporary geocoding free tier reported at 100,000 requests per month | Depends on provider; the public Nominatim service has strict usage rules |
| Autocomplete | Autocomplete Requests SKU; session-based billing possible | Search Box API with session billing; free tier appears small and pricing is described as introductory | Depends on provider |
| Directions | Routes Essentials; same per-SKU free caps | Directions API free tier reported at 100,000 requests per month | OpenRouteService or similar; rate limits apply |
| Indian address quality | Generally strongest local data (to be tested with Pune samples) | To be tested | To be tested |
| Billing set-up | Billing account required; budget alerts and quotas available | Credit card reported as required from day one | Varies |
| API key security | Browser keys restricted by HTTP referrer; server keys restricted by IP | Public tokens restricted by URL | Varies |

The expected volume (a small cab business) is well inside the free caps of both commercial providers, so cost is unlikely to decide this; data quality in Pune and licensing terms are more likely to.

**Decision tests for Phase 1**

- Run 30 to 50 real-style Pune pickup and drop-off queries (landmarks, society names, airport, railway stations) through each provider and compare suggestion and geocode accuracy.
- Confirm in each provider's terms whether the pickup and destination coordinates and addresses may be stored in our database for booking records, and for how long. Some providers distinguish temporary from permanent geocoding.
- Confirm commercial-use terms and attribution rules.
- Confirm the provider works from the Cloudflare Workers runtime for server-side proxy calls.
- Set per-key quotas and budget alerts before any public demo.

**Resilience design**

- Autocomplete, geocode and route calls go through our own server routes, so keys stay secret and we can rate-limit and cache where terms allow.
- If a call fails, the form falls back to typed addresses and the booking still submits; the admin sees addresses without a route preview.
- Distance and duration are always labelled as estimates and never used to calculate a fare in this release.

## 13. Deployment, environments and infrastructure costs

Cloudflare is the intended host, but full Next.js server features on Cloudflare must be proven early with a small deployment before any feature work depends on it. Do not assume static-only hosting supports Server Actions, Route Handlers or SSR.

### 13.1 Cloudflare compatibility plan

Findings from Cloudflare's documentation (checked 2026-12-02):

- The OpenNext adapter for Cloudflare Workers supports the App Router, Route Handlers, React Server Components, SSR, SSG, ISR and image optimisation (through Cloudflare Images). Node.js middleware is listed as not yet supported.
- Cloudflare's current docs recommend a newer option called vinext for new Next.js applications and position OpenNext for maintaining existing ones. Both must be evaluated in the proof of concept, with the choice and its risks recorded in an ADR.
- The Workers Free plan allows 100,000 requests per day and 10 ms of CPU time per invocation; static asset requests are free and unlimited. Server-rendered pages and Supabase client work may exceed 10 ms of CPU, so the Workers Paid plan (a $5 per month subscription in Cloudflare's published example) is the likely production baseline.

**Proof-of-concept checklist (Phase 1)**

1. Deploy a minimal Next.js app with one SSR page, one Server Action and one Route Handler to Workers.
2. Connect to the Supabase development project and perform an authenticated read and write.
3. Verify cookie-based Supabase session handling in server components and middleware.
4. Verify image optimisation, environment variables and secrets handling.
5. Verify the rate limiter works (Workers KV, Durable Objects or a Supabase-backed limiter) and record trade-offs.
6. Measure cold-start and CPU time for a typical page and record against the free-plan CPU limit.
7. Record limitations and fallbacks; do not use experimental infrastructure in production without documented risk.

### 13.2 Environments

| Environment | Purpose | Data | Owner |
| --- | --- | --- | --- |
| Development | Building, migrations, seed data, dummy bookings, internal demo | Synthetic only | Veloiz Studios |
| Staging | Load testing, security testing, pre-release checks | Synthetic only | Veloiz Studios |
| Public demo | Presentation of the full customer-to-admin workflow; clearly labelled demo | Synthetic only, placeholder branding | Veloiz Studios |
| Production | Real bookings | Real customer data | Crystal Tours & Travels |

Each environment has its own Supabase project, credentials, keys and configuration. Real customer records never enter development, staging or demo.

**Production launch steps (after owner approval):** create the Supabase project under the client's ownership; apply version-controlled migrations; configure Auth and RLS; create the first owner account securely; configure Storage; deploy; connect the business domain and DNS; run production smoke tests; hand over account ownership and documentation. Real booking submissions are enabled only after owner approval.

### 13.3 Infrastructure cost analysis (to be completed with verified figures before launch)

| Item | Known limits and costs | Open item |
| --- | --- | --- |
| Cloudflare Workers | Free: 100,000 requests per day, 10 ms CPU per invocation. Paid plan from $5 per month with usage-based requests and CPU | Measure CPU per request in the POC |
| Supabase Free | 500 MB database per project, 1 GB file storage, 5 GB egress, 50,000 monthly active users, 2 active projects; projects pause after a week of inactivity; automatic backups not included | Suitable for development and demo only; a paused production site would be unacceptable |
| Supabase Pro | From $25 per organisation per month plus usage; 8 GB database, 100 GB storage, no pausing | Confirm backup and retention terms; production plan is likely Pro |
| Image storage and bandwidth | Counts against Supabase storage and egress | Estimate from planned fleet and gallery images; use compression and responsive sizes |
| Map provider | Free caps per provider (section 12) | Set quotas and budget alerts |
| Domain | Registration and annual renewal | Obtain a quote from the registrar the client chooses; DNS can run on Cloudflare |
| Backups | Free plan has no automatic backups; paid retention to be confirmed | Define a backup and restore test in the production runbook |

The goal is a low-cost initial deployment, but zero cost is never promised indefinitely. Terms and free-tier restrictions are re-verified immediately before launch.

**Sources (pages consulted 2026-12-02):** [Cloudflare OpenNext adapter](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Supabase pricing](https://supabase.com/pricing) · [Supabase billing](https://supabase.com/docs/guides/platform/billing-on-supabase) · [Google Maps pricing categories](https://developers.google.com/maps/billing-and-pricing/pricing-categories) · [Mapbox pricing](https://www.mapbox.com/pricing/) · [Mapbox usage summary (third party)](https://www.usagepricing.com/blueprint/mapbox)

## 14. Testing, performance and load measurement plan

Testing is mandatory for every major feature. Results are recorded in `/docs` as measured facts only; no figure is estimated and presented as measured.

### 14.1 Test layers

| Layer | Tool | Scope |
| --- | --- | --- |
| Unit | Vitest | Zod schemas, booking rules, state transitions, idempotency logic, permission checks, assignment conflict logic, reference generation |
| Integration | Vitest against the development or a local Supabase | Booking submission and persistence, authentication, RLS per role, driver and vehicle assignment, image upload, status transitions, transactions |
| End to end | Playwright | Customer opens site, completes form, selects pickup and drop-off, views route, submits, booking saved; admin logs in, sees request, records quote, confirms, assigns driver and vehicle, completes trip; plus failure paths |
| Security | Vitest, Playwright, SQL tests | See 14.2 |
| Performance | Lighthouse, Web Vitals, EXPLAIN ANALYZE | Page speed and query timing |
| Load | k6 | Staged concurrency on staging |

The admin walk-through in the end-to-end suite follows the 13 steps in the project brief, including unauthorised-access and map-failure variants.

### 14.2 Security test cases

- Unauthenticated access to every `/admin` route and admin API.
- Anonymous reads of bookings, customers, drivers, vehicles, payments, settings and admin profiles must fail.
- Customer payload containing status, fare, notes, assignments or payment fields must be ignored or rejected.
- OPERATIONS attempting ADMIN or OWNER actions; deactivated admin sessions.
- Invalid status transitions and overlapping assignments without override.
- Malicious input (script tags, SQL fragments, oversized bodies, unicode edge cases).
- File upload abuse (wrong type, oversize, double extension, disguised content).
- Duplicate submissions and replayed idempotency keys with a different body.
- Rate-limit enforcement and error responses that leak no internal detail.

### 14.3 Performance and load methodology

1. Use a separate staging environment with synthetic data; never load-test production.
2. Record the test environment: hosting plan, region, database plan, data volume, client location, tool versions.
3. Capture a baseline before any optimisation.
4. Run k6 in controlled stages of 10, 25 and 50 simulated users (higher only if hosting and database limits allow), covering: homepage, public content API, booking submission, admin booking list with filters.
5. Record per stage: requests per second, API p50 and p95 latency, error rate, booking submission success rate, database query time, and resource consumption where observable.
6. Measure Core Web Vitals with Lighthouse and field data where available.
7. Identify bottlenecks, apply optimisations (indexes, caching, query changes, image sizes), re-test, and document before-and-after numbers.
8. Respect free-tier request limits during tests (for example the Workers Free daily request cap); note any throttling as a result, not a failure of the app.

The load test report states the environment, method, baseline, bottlenecks, optimisations and final measurements. Technical benchmarks are never presented as business outcomes.

## 15. Analytics and metrics definitions

The admin analytics section shows only metrics backed by real data. Synthetic demo analytics are labelled as demo data, and technical benchmarks are kept separate from business outcomes.

### 15.1 Business metrics

| Metric | Definition | Data source |
| --- | --- | --- |
| Total booking requests | Count of bookings in the selected period | bookings |
| Requests by trip type | Count grouped by trip\_type | bookings |
| Status counts | Pending, confirmed, rejected, cancelled, completed | bookings, booking\_status\_history |
| Booking trend | Requests per day, week or month | bookings.created\_at |
| Popular pickup locations and destinations | Top addresses or areas by count (normalised) | bookings |
| Vehicle utilisation | Assigned hours divided by available hours, shown only when enough assignment data exists | booking\_assignments, vehicles |
| Average admin response time | Mean time from created\_at to first move to CONTACTED, shown only when status history is reliably tracked | booking\_status\_history |

Definitions of the headline rates:

```latex
\text{Confirmation Rate} = \frac{\text{Confirmed Bookings}}{\text{Eligible Booking Requests}} \times 100
```

```latex
\text{Cancellation Rate} = \frac{\text{Cancelled Confirmed Bookings}}{\text{Confirmed Booking Requests}} \times 100
```

```latex
\text{Booking Success Rate} = \frac{\text{Successful Valid Submissions}}{\text{Valid Submission Attempts}} \times 100
```

"Eligible Booking Requests" excludes duplicates, spam and test entries; the exact exclusion rule is documented once the status for spam or duplicate handling is decided (see open decisions).

### 15.2 Technical metrics

| Metric | Definition | Where measured |
| --- | --- | --- |
| Request latency | Time from request received to response sent | Structured logs, k6 |
| API p95 response time | 95th percentile of API latency over a period | k6, log analysis |
| Booking submission success rate | See formula above | Application logs |
| API error rate | Responses with status 5xx divided by all responses | Logs, k6 |
| Database query time | Execution time of key queries | EXPLAIN ANALYZE, Supabase logs |
| Load-test throughput | Requests per second at each stage | k6 |
| Core Web Vitals | LCP, INP, CLS for key pages | Lighthouse, field data |

No business-improvement claim (for example faster response or more bookings) is made without before-and-after evidence from real operation.

## 16. Documentation, reusability and future NFC module

### 16.1 Documentation deliverables (`/docs`)

Maintained throughout development, not written at the end:

1. Product Requirements Document (this document).
2. Functional Requirements and 3. Non-Functional Requirements.
3. User Roles and Permission Matrix.
4. System Context Diagram, 6. High-Level Architecture Diagram, 7. Component Diagram.
5. Database ER Diagram and 9. Data Dictionary.
6. Booking Sequence Diagram and 11. Booking State Diagram.
7. API Documentation.
8. Authentication and RLS Design.
9. Threat Model.
10. Architecture Decision Records (including maps provider, Cloudflare path, rate limiter, pagination).
11. Database Indexing Decisions.
12. Deployment Architecture.
13. Testing Strategy, 19. Security Test Results, 20. Load Test Results, 21. Performance Benchmark Report.
14. Infrastructure Cost Analysis.
15. User Guide and 24. Admin Guide.
16. Final Technical Case Study.

**Final case study outline:** Executive Summary; Business Problem; Proposed Solution; Functional and Non-Functional Requirements; System Architecture; Database Design; API Design; Security Architecture; Important Engineering Decisions; Testing Methodology; Performance Results; Load Testing; Business Metrics; Deployment; Infrastructure Costs; Limitations; Future Improvements. Only measured facts are reported.

### 16.2 Reusability for future Veloiz clients

- Business name, logo, brand colours, contact details, office address, map coordinates, services, vehicle categories, pricing information, tour packages and website content come from `business_settings` and content tables, not code.
- Brand values are exposed as design tokens (CSS variables) set from settings.
- No Crystal-specific strings in business logic; the demo uses clearly labelled placeholders.
- Multi-tenant SaaS is not built in this version unless explicitly approved; reuse is by configuration and a fresh deployment per client.

### 16.3 Future module: NFC Google review cards

Starts only after the core platform is stable and must not delay the booking system.

- Pilot of about 5 to 10 branded cards, each with a unique link and a QR code backup.
- Links to the business's official Google review page; optional aggregate scan counts only.
- Reviews must be honest and voluntary. No review gating, no incentives for positive reviews, and no pressure on customers.

## 17. Development roadmap

&#91;embedded content: development roadmap · 12 phases, 2 gates\]

Work proceeds one milestone at a time. Nothing past phase 1 starts until the design deliverables in this PRD are reviewed, and real bookings stay off until the owner approves in phase 10. The brief gives no dates, so none are set here; dates are agreed after the phase 1 review.

**Phase exit criteria**

| Phase | Exit criteria |
| --- | --- |
| 0 Requirements | PRD, requirements, roles and assumptions reviewed |
| 1 System design | Architecture, ER diagram, schema, folder structure, permission matrix, security model, maps decision, Cloudflare proof of concept result |
| 2 Foundation | App runs locally and on the dev deployment; migrations apply cleanly; CI runs lint, types and tests |
| 3 Customer website | All public pages responsive and accessible, content from configuration |
| 4 Booking and maps | A booking submits, persists as PENDING, returns a reference; idempotency and rate limiting tested |
| 5 Auth and security | Admin sign-in works; RLS tests pass for every role; audit log writes |
| 6 Admin dashboard | Booking lifecycle, assignments with conflict checks, fleet, content and manual payments usable |
| 7 Integration | The 13-step end-to-end scenario passes on staging |
| 8 Engineering quality | Security tests and staged load tests run; results documented |
| 9 Demo deployment | Public demo live, labelled, synthetic data only |
| 10 Production launch | Owner approval, production accounts, real content, domain and smoke tests |
| 11 Case study | Final report with diagrams, screenshots and measured metrics |

**End-of-milestone report.** Every milestone closes with: completed work; files created or modified; tests performed; test results; outstanding issues; technical decisions; next milestone.

## 18. Assumptions, required client information, risks and open decisions

### 18.1 Working assumptions

- The business takes bookings by phone and WhatsApp today and will keep confirming every ride manually.
- Customers book as guests; mobile number is the primary contact channel.
- Currency is INR; times are India Standard Time (UTC+05:30), stored as UTC.
- Public site language is English initially; localisation (for example Marathi or Hindi) is a possible later addition.
- Expected traffic is small; a single region and low-cost plans are sufficient for launch.
- Placeholder content is used wherever the owner has not supplied confirmed information, and development is not blocked on non-critical gaps.

### 18.2 Information required from Crystal Tours & Travels

| Item | Needed for | Business-critical? |
| --- | --- | --- |
| Confirmed business name, logo, brand colours | Visual identity | Yes, before launch |
| Verified address and exact map pin | Contact page, map | Yes |
| Phone, WhatsApp and email to publish | Contact page, CTAs | Yes |
| Services actually offered (local, outstation, airport, corporate, tours) | Services page, trip types | Yes |
| Vehicle list with categories, seats, luggage, AC, photos | Fleet page and booking categories | Yes |
| Whether prices are shown publicly or enquiry-only | Fleet and packages | Yes |
| Tour packages and destinations, if offered | Packages page | No |
| Genuine testimonials with permission | Testimonials | No |
| About text, experience, years in business | About page | No |
| Business hours and service area | Contact, validation | No |
| Who the admin users are and their roles | Auth setup | Yes |
| Preferred domain and registrar account | Production | Yes |
| Approval to use the business name in the public demo | Demo | Yes |
| Cancellation and refund rules, if any | Customer-facing text | No |

### 18.3 Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Next.js server features not fully working on the chosen Cloudflare path | Redesign of hosting | Early proof of concept; documented fallback host; ADR |
| Workers Free CPU limit too low for SSR | Errors under load | Measure early; plan for the Workers Paid plan |
| Supabase Free pauses inactive projects and lacks automatic backups | Downtime or data loss in production | Production on a paid plan; tested backup and restore |
| Map provider terms restrict storing coordinates | Data model or compliance rework | Resolve in Phase 1 before schema freeze |
| Spam or fake bookings | Admin time wasted | Rate limits, bot challenge, reject with reason |
| Unverified client details published | Credibility and legal risk | Placeholder labelling; owner sign-off checklist before launch |
| Scope creep toward a ride-hailing product | Delay | Explicit non-goals in section 3 |
| Mistaken real bookings on the demo site | Lost customers | Demo banner, separate domain, no real contact details |
| Assignment conflicts missed | Double-booked vehicle | Database exclusion constraint plus tests |

### 18.4 Open decisions for owner and team review

- Final permission matrix (section 4), especially whether OPERATIONS may see payment records and whether COMPLETED can ever be reopened.
- Maps provider choice after the Phase 1 comparison.
- Cloudflare path: OpenNext or Cloudflare's newer recommended option, based on the proof of concept.
- Rate limiter and bot-protection mechanism.
- Whether customer email is collected, and whether SMS or WhatsApp notifications are wanted later.
- How spam and duplicate requests are marked (for example a status or a flag) and excluded from "Eligible Booking Requests".
- Trip duration rule used for assignment windows (for example a default per trip type, overridable by admin).
- Data retention period for customer records and a basic privacy notice, including consideration of India's data protection obligations; legal review is recommended before launch.
- Whether the public demo uses the Crystal name only in the presentation or on the live demo site.
