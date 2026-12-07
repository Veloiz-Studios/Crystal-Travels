# API & Server Action Specification

## 1. Conventions

- **Public HTTP Endpoints:** Next.js Route Handlers under `src/app/api/**`.
- **Admin Mutations:** Server Actions in `src/modules/*/actions.ts` (calling the exact same `service.ts` functions), with Route Handlers only for `/api/health` or export/client needs.
- **Standard Error Envelope:**
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Please check the highlighted booking details.",
      "fieldErrors": { "pickupAt": ["Pickup time must be in the future"] }
    }
  }
  ```
- **HTTP Statuses:** `200`/`201` success, `400`/`422` validation failure, `401` unauthenticated, `403` forbidden, `409` conflict (idempotency hash mismatch, invalid state transition, or assignment overlap), `429` rate limited, `500` unexpected server error (never leaks stack traces or DB internals).

---

## 2. Public Route Handlers

| Endpoint | Method | Auth | Rate Limit | Purpose & Rules |
| --- | --- | --- | --- | --- |
| `/api/health` | `GET` | Public | Low | Returns `{ status: "ok", mode }` without DB secrets |
| `/api/public/content` | `GET` | Public | Standard | Published services, packages, gallery, testimonials, public settings |
| `/api/public/vehicles` | `GET` | Public | Standard | Queries `public_vehicles` view (no registration numbers) |
| `/api/maps/autocomplete` | `GET` | Public | Strict | `?q=...&sessionToken=...`; proxied through `MapProvider`; soft error on failure |
| `/api/maps/geocode` | `GET` | Public | Strict | `?address=...` or `?placeId=...`; returns `{ address, lat, lng }` |
| `/api/maps/route` | `POST` | Public | Strict | `{ origin, destination }`; returns `{ distanceMeters, durationSeconds, polyline }` labelled as estimates |
| `/api/bookings` | `POST` | Public | Strict | Requires `Idempotency-Key` header (UUID) + Turnstile token; strict Zod allow-list; calls `create_booking_with_idempotency` RPC; forces `PENDING` |
| `/api/enquiries` | `POST` | Public | Strict | Validates `name`, `phone`, optional `email`, `message`; stores in `enquiries` |

### Idempotency Semantics (`POST /api/bookings`)
1. Missing `Idempotency-Key` → `400 Bad Request`.
2. Key exists + same SHA-256 request hash → `200 OK` returning original `{ reference, status, createdAt }` (no duplicate created).
3. Key exists + different request hash → `409 Conflict` (`IDEMPOTENCY_CONFLICT`).
4. New key → atomic RPC creates/links customer, inserts booking (`PENDING`), inserts initial `booking_status_history`, stores key, returns `201 Created`.

---

## 3. Admin Operations (Server Actions + Service Layer)

All admin operations run `requireAdminSession(minRoles)`:
- **Bookings:** `listBookings(filters, cursor)`, `getBookingDetail(id)`, `updateBookingNotesAndQuote(id, quoteInr, adminNotes)`, `transitionBookingStatus(id, nextStatus, reason)`, `classifyBooking(id, classification)`.
- **Assignments:** `checkAssignmentConflicts(driverId, vehicleId, window)`, `assignBookingResources(bookingId, driverId, vehicleId, window, overrideReason?)`, `releaseAssignment(assignmentId, reason)`.
- **Payments:** `recordManualPayment(bookingId, amountInr, method, paidOn, notes)`.
- **Fleet & Drivers (`ADMIN`/`OWNER` write, `OPERATIONS` read):** `upsertDriver`, `toggleDriverStatus`, `upsertVehicle`, `uploadVehiclePhoto`.
- **CMS (`ADMIN`/`OWNER`):** CRUD + publish toggles for `services`, `destinations`, `tour_packages`, `gallery_items`, `testimonials`.
- **Settings & Users (`OWNER` only):** `updateBusinessSettings(key, value)`, `inviteAdminUser`, `updateAdminRole`, `deactivateAdmin`.
- **Analytics & Audit:** `getDashboardOverview(dateRange)`, `getAnalyticsSummary(dateRange)`, `listAuditLogs(filters, cursor)`.
