# Authentication, RBAC & RLS Security Design

**Security Principle:** Zero reliance on frontend visibility. Every protected mutation and private read is verified at three boundaries:
1. Next.js Route / Server Action session & role check
2. Domain Service Layer permission guard
3. PostgreSQL Row Level Security (RLS)

---

## 1. User Roles & Finalized Permission Matrix

| Capability | Customer (Anon) | OPERATIONS | ADMIN | OWNER |
| --- | --- | --- | --- | --- |
| View published CMS content & `public_vehicles` | Yes | Yes | Yes | Yes |
| Submit booking (`POST /api/bookings`) & enquiry (`POST /api/enquiries`) | Yes | n/a | n/a | n/a |
| Read bookings, customers, status history, enquiries | No | Yes | Yes | Yes |
| Add booking notes, INR quote, change booking status | No | Yes | Yes | Yes |
| Assign driver & vehicle (no conflict) | No | Yes | Yes | Yes |
| Override driver/vehicle scheduling conflict | No | No | Yes | Yes |
| Record manual payment (`payment_records`) | No | Yes | Yes | Yes |
| View drivers & vehicles (including private reg. no.) | No | Yes | Yes | Yes |
| Create / edit / deactivate drivers & vehicles | No | No | Yes | Yes |
| Manage CMS (services, destinations, packages, gallery, testimonials) | No | No | Yes | Yes |
| View audit logs | No | No | Yes | Yes |
| View analytics (operational vs financial/business summary) | No | Operational | Full | Full |
| Edit `business_settings` & manage `admin_profiles` | No | No | No | Yes |

> **Note on Terminal States:** `COMPLETED`, `REJECTED`, and `CANCELLED` are immutable in v1 for all roles to preserve operational audit integrity. Any correction requires a new booking or documented `OWNER`-level SQL/support procedure.

---

## 2. Authentication & Session Handling

- **Admin-Only Auth:** Supabase Auth (`email` + `password`, MFA recommended for production `OWNER`) with **public signup disabled** in Supabase Auth settings.
- **Server-Side Cookie Sessions:** Managed via `@supabase/ssr` with `httpOnly`, `SameSite=Lax`, `Secure` cookies.
- **Active Profile Check:** Every `/admin` request and Server Action fetches the current `auth.uid()` AND confirms `admin_profiles.is_active = true`. Deactivated admins are immediately rejected and signed out.
- **Service Role Isolation:** `SUPABASE_SERVICE_ROLE_KEY` is isolated in `src/lib/supabase/admin.ts` with `import 'server-only'`, used strictly for public `POST /api/bookings`, `POST /api/enquiries`, and owner user-provisioning actions—never imported by client components or exposed in `NEXT_PUBLIC_*` vars.

---

## 3. Row Level Security (RLS) Policy Matrix

Helper SQL functions (`public.current_admin_role()`, `public.is_active_admin()`) inspect `admin_profiles` for `auth.uid()` with `SECURITY DEFINER SET search_path = public`.

- **Default Deny:** `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` on all 17 tables.
- **`anon` Role:**
  - `SELECT` allowed ONLY on `services`, `destinations`, `tour_packages`, `gallery_items`, `testimonials` where `is_published = true`, and `public_vehicles` view (excludes `registration_no`), plus sanitized public `business_settings` keys.
  - `INSERT` / `UPDATE` / `DELETE` denied on all tables for `anon` (public bookings/enquiries enter exclusively via validated server Route Handlers).
- **`authenticated` Active Admin Roles:**
  - `bookings`, `customers`, `booking_status_history`, `booking_assignments`, `payment_records`, `enquiries`: `SELECT`/`INSERT`/`UPDATE` for `OPERATIONS`, `ADMIN`, `OWNER` (with conflict override & deletes restricted to `ADMIN`/`OWNER`).
  - `drivers`, `vehicles`, CMS tables: `SELECT` for all active admins; `INSERT`/`UPDATE`/`DELETE` for `ADMIN`, `OWNER`.
  - `audit_logs`: `SELECT` for `ADMIN`, `OWNER`; `INSERT` via service/RPC only (never `UPDATE` or `DELETE`).
  - `business_settings`: public-safe keys readable by `anon`; all keys readable by active admins; `INSERT`/`UPDATE` restricted to `OWNER`.
  - `admin_profiles`: users can `SELECT` own row; `OWNER` can `SELECT`/`INSERT`/`UPDATE` all rows.

---

## 4. Threat Model Summary

| Threat | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Automated booking/enquiry spam flood | High | Medium | Cloudflare Turnstile + IP/phone rate limiting + `classification = 'SPAM'` |
| Mass assignment (forging `status=CONFIRMED` or `quoted_fare_inr=1`) | Medium | High | Strict Zod allow-list in `POST /api/bookings` + server RPC forces `PENDING` + `anon` RLS insert blocked |
| Unauthenticated `/admin` or API access | High | Critical | Server session guard + active `admin_profiles` check + RLS default deny |
| Privilege escalation (`OPERATIONS` editing settings or overriding conflicts) | Medium | High | Service-layer `requireRole()` + Postgres RLS role predicates + SQL role tests |
| Double-booking a driver or vehicle | Medium | High | Postgres GiST exclusion constraints on active non-overridden `tstzrange` |
| Duplicate bookings on double-click / network retry | High | Medium | Client UUID `Idempotency-Key` + `idempotency_keys` hash check inside atomic RPC |
| Malicious file upload (SVG XSS, oversized image, disguised binary) | Medium | High | Allow-list JPEG/PNG/WebP only, 5 MB max, magic-byte validation, randomized UUID keys, RLS on Storage |
| Map API key billing abuse | Medium | Medium | Server-side `/api/maps/*` proxy with rate limits, HTTP-referrer restrictions, and Cloud budget alerts |
| PII exposure in logs or public fleet | Medium | High | Logger redacts phone/email/address fields; `public_vehicles` view strips `registration_no` |
