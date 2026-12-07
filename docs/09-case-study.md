# Technical Case Study — Crystal Tours & Travels Booking & Management System

**Engineered by:** Veloiz Studios  
**Client:** Crystal Tours & Travels (Bhawani Peth, Pune, Maharashtra, India)  
**Architecture:** Modular Monolith (Next.js App Router, TypeScript, Tailwind CSS, Supabase, Cloudflare Workers)

---

## 1. Executive Summary
Crystal Tours & Travels needed to replace unstructured phone/WhatsApp trip intake with a reliable digital booking request and operations management platform—without turning into an automated Uber-style ride-hailing marketplace. Veloiz Studios designed and engineered a security-first Modular Monolith that separates public trip discovery and idempotent booking intake from role-protected administrative operations, database-enforced scheduling conflict prevention, and configuration-driven branding.

## 2. Business Problem & Scope Boundaries
- **Problem:** Unstructured booking requests risk lost trip details, unrecorded fare quotes, double-booked vehicles/drivers, and manual coordination bottlenecks.
- **Explicit Boundaries:** Customers submit requests (`PENDING`); the business manually contacts customers, agrees fares in INR, confirms bookings, assigns drivers/vehicles, and records manual payments. Automated dispatch, live GPS driver tracking, and payment gateways were intentionally excluded in v1.

## 3. System Architecture & Key Engineering Decisions
- **Modular Monolith (`ADR-001`):** Single Next.js App Router codebase separating `(public)`, `(admin)`, `api/`, `modules/`, `integrations/`, and `lib/` layers, preventing DB queries inside UI components.
- **Atomic PostgreSQL RPCs (`ADR-002`):** Because `supabase-js` executes over HTTP PostgREST without multi-statement client transactions, critical multi-table writes (`create_booking_with_idempotency`, `transition_booking_status`, `assign_booking_resources`) run atomically inside PostgreSQL functions.
- **Mapbox Behind `MapProvider` (`ADR-003`):** Decouples autocomplete, geocoding, and route previews behind a uniform adapter with non-blocking fallback so map outages never block customer bookings.
- **Cloudflare Workers Compatibility (`ADR-004`):** Verified `@opennextjs/cloudflare` standalone bundling (`next build --webpack`) early, kept upload magic-byte inspection pure TypeScript (no native `sharp`), and enforced strict environment separation.

## 4. Database & Security Architecture
- **17 Relational Tables + `public_vehicles` View:** Enforces referential integrity, unique non-sequential references (`CTT-XXXXXX`), `pg_trgm` fuzzy customer search, keyset pagination indexes, `btree_gist` exclusion constraints preventing double-booking, and trigger-validated state transitions.
- **3-Layer Authorization:** Next.js Server Layout/Action session check (`getUser()` + `admin_profiles.is_active`), domain `requireRole()`, and default-deny PostgreSQL RLS verified against `anon` and role boundaries.
- **Abuse Controls:** Strict Zod `.strict()` allow-lists rejecting mass-assignment, `Idempotency-Key` SHA-256 request deduplication, rate limiting, Turnstile verification hooks, and PII-redacted structured logs.

## 5. Testing Methodology & Measured Status
- **Verified in Development:** 28/28 Vitest unit & RBAC security tests passing, strict `tsc --noEmit` & ESLint passing, 31-route Next.js production build passing, live Supabase `create_booking_with_idempotency` (`201 Created` + `200` replay) verified, and `anon` RLS denial (`401 42501`) verified on all private tables.
- **Pending Staging & Client Sign-Off (Phases 8–10):** Staged k6 load-test numbers (`10/25/50` VUs), Lighthouse Core Web Vitals on staging, owner verification of Bhawani Peth address/pin/contacts/fleet, and production Supabase Pro launch.

## 6. Limitations & Future Improvements
- **Current Limitations:** Manual fare quoting and manual payment tracking only; English-only UI; process-local fallback rate limiter should be paired with Cloudflare WAF Rate Limiting rules in production.
- **Planned Future Enhancements:** Pilot of 5–10 branded **NFC + QR Google Review Cards** (honest voluntary reviews, no review gating), optional Marathi/Hindi localization, and WhatsApp/SMS status alerts once approved by the owner.
