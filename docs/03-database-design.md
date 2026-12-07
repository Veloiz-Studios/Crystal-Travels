# Database Design & Data Dictionary — Crystal Tours & Travels

**Database:** Supabase PostgreSQL 15+  
**Extensions Required:** `pgcrypto`, `pg_trgm`, `btree_gist`

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    admin_profiles ||--o{ booking_status_history : "changed_by"
    admin_profiles ||--o{ booking_assignments : "created_by / override_by"
    admin_profiles ||--o{ payment_records : "recorded_by"
    admin_profiles ||--o{ audit_logs : "actor_id"

    customers ||--o{ bookings : "places"
    bookings ||--o{ booking_status_history : "tracks"
    bookings ||--o{ booking_assignments : "assigned_to"
    bookings ||--o{ payment_records : "has_payments"
    bookings ||--o{ idempotency_keys : "deduplicates"

    drivers ||--o{ booking_assignments : "assigned"
    vehicles ||--o{ booking_assignments : "assigned"
    destinations ||--o{ tour_packages : "contains"
```

---

## 2. Complete Data Dictionary (17 Tables + 1 Public View)

### 2.1 `admin_profiles`
Maps 1:1 to `auth.users` for administrative RBAC (no public admin signup).

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE` | Matches Supabase Auth UID |
| `full_name` | `text` | `NOT NULL` | Display name in audit/history |
| `role` | `text` | `NOT NULL CHECK (role IN ('OWNER', 'ADMIN', 'OPERATIONS'))` | Authorization role |
| `is_active` | `boolean` | `NOT NULL DEFAULT true` | Deactivated admins blocked at RLS + app layer |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

### 2.2 `customers`
Deduplicated customer directory keyed by normalized mobile number.

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | |
| `full_name` | `text` | `NOT NULL` | Initial/latest verified name |
| `phone` | `text` | `NOT NULL UNIQUE` | Normalized E.164 (e.g. `+9198XXXXXXXX`) |
| `email` | `text` | `NULL` | Optional |
| `notes` | `text` | `NULL` | Internal admin notes |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

### 2.3 `bookings`
Core customer cab/travel request and operational lifecycle state.

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | |
| `reference` | `text` | `NOT NULL UNIQUE` | Non-sequential e.g. `CTT-8K4P2M` |
| `customer_id` | `uuid` | `NOT NULL REFERENCES customers(id) ON DELETE RESTRICT` | Customer snapshot preserved via `booked_by_name` |
| `booked_by_name` | `text` | `NOT NULL` | Name entered on this specific booking |
| `trip_type` | `text` | `NOT NULL` | e.g. `LOCAL`, `ONE_WAY`, `ROUND_TRIP`, `AIRPORT`, `OUTSTATION`, or configured |
| `pickup_address` | `text` | `NOT NULL` | |
| `pickup_lat` | `double precision` | `NULL` | Optional fallback if map provider fails |
| `pickup_lng` | `double precision` | `NULL` | |
| `dest_address` | `text` | `NOT NULL` | |
| `dest_lat` | `double precision` | `NULL` | |
| `dest_lng` | `double precision` | `NULL` | |
| `pickup_at` | `timestamptz` | `NOT NULL` | Stored in UTC, validated/displayed in IST (`Asia/Kolkata`) |
| `return_at` | `timestamptz` | `NULL CHECK (return_at IS NULL OR return_at > pickup_at)` | Required for round trips |
| `passengers` | `integer` | `NOT NULL CHECK (passengers > 0 AND passengers <= 50)` | |
| `preferred_vehicle_category` | `text` | `NULL` | Customer preference |
| `flight_number` | `text` | `NULL` | Optional for airport transfers |
| `est_distance_m` | `integer` | `NULL CHECK (est_distance_m IS NULL OR est_distance_m >= 0)` | Map estimate only |
| `est_duration_s` | `integer` | `NULL CHECK (est_duration_s IS NULL OR est_duration_s >= 0)` | Map estimate only |
| `route_polyline` | `text` | `NULL` | Encoded polyline or GeoJSON summary |
| `status` | `text` | `NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','CONTACTED','CONFIRMED','ASSIGNED','COMPLETED','REJECTED','CANCELLED'))` | Enforced by transition trigger |
| `classification` | `text` | `NOT NULL DEFAULT 'VALID' CHECK (classification IN ('VALID','SPAM','DUPLICATE','TEST'))` | Separates analytics eligibility from status |
| `quoted_fare_inr` | `integer` | `NULL CHECK (quoted_fare_inr IS NULL OR quoted_fare_inr >= 0)` | Manual INR quote entered by admin |
| `payment_status` | `text` | `NOT NULL DEFAULT 'UNPAID' CHECK (payment_status IN ('UNPAID','PARTIALLY_PAID','PAID'))` | Synced from `payment_records` |
| `customer_notes` | `text` | `NULL` | Customer special requirements |
| `admin_notes` | `text` | `NULL` | Internal verification & fare notes |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

### 2.4 `booking_status_history`
Immutable log of every booking status change.

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | |
| `booking_id` | `uuid` | `NOT NULL REFERENCES bookings(id) ON DELETE CASCADE` | |
| `old_status` | `text` | `NULL` | `NULL` on initial creation (`PENDING`) |
| `new_status` | `text` | `NOT NULL` | |
| `changed_by` | `uuid` | `NULL REFERENCES admin_profiles(id) ON DELETE SET NULL` | `NULL` for initial public submission |
| `reason` | `text` | `NULL` | Mandatory for `REJECTED`, `CANCELLED`, withdrawal |
| `changed_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

### 2.5 `drivers`
Internal driver records (never exposed publicly).

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | |
| `full_name` | `text` | `NOT NULL` | |
| `phone` | `text` | `NOT NULL UNIQUE` | |
| `internal_code` | `text` | `NULL UNIQUE` | Optional internal badge/code |
| `licence_info` | `text` | `NULL` | Stored only if operationally needed |
| `is_active` | `boolean` | `NOT NULL DEFAULT true` | |
| `is_available` | `boolean` | `NOT NULL DEFAULT true` | Operational toggle |
| `notes` | `text` | `NULL` | |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

### 2.6 `vehicles` & `public_vehicles` View
Fleet inventory; private fields (`registration_no`, internal `status`) are excluded from the public view.

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | |
| `name` | `text` | `NOT NULL` | e.g. `Toyota Innova Crysta (Placeholder)` |
| `category` | `text` | `NOT NULL` | e.g. `SEDAN`, `SUV`, `HATCHBACK`, `TEMPO_TRAVELLER` |
| `seats` | `integer` | `NOT NULL CHECK (seats > 0)` | |
| `luggage_capacity` | `text` | `NULL` | e.g. `3 large bags` |
| `has_ac` | `boolean` | `NULL` | Nullable until confirmed by owner |
| `registration_no` | `text` | `NULL UNIQUE` | Private; omitted from `public_vehicles` |
| `photo_path` | `text` | `NULL` | Supabase Storage path |
| `status` | `text` | `NOT NULL DEFAULT 'AVAILABLE' CHECK (status IN ('AVAILABLE','MAINTENANCE','INACTIVE'))` | |
| `is_public` | `boolean` | `NOT NULL DEFAULT false` | Controls fleet page visibility |
| `description` | `text` | `NULL` | |
| `sort_order` | `integer` | `NOT NULL DEFAULT 0` | |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

### 2.7 `booking_assignments`
Assigns a driver and vehicle over an explicit `tstzrange` window with DB-level overlap protection.

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | |
| `booking_id` | `uuid` | `NOT NULL REFERENCES bookings(id) ON DELETE CASCADE` | |
| `driver_id` | `uuid` | `NOT NULL REFERENCES drivers(id) ON DELETE RESTRICT` | |
| `vehicle_id` | `uuid` | `NOT NULL REFERENCES vehicles(id) ON DELETE RESTRICT` | |
| `assignment_window` | `tstzrange` | `NOT NULL CHECK (NOT isempty(assignment_window))` | Computed from pickup + return or trip-type default |
| `override_by` | `uuid` | `NULL REFERENCES admin_profiles(id) ON DELETE SET NULL` | Set only by `ADMIN`/`OWNER` on conflict override |
| `override_reason` | `text` | `NULL` | Required if `override_by IS NOT NULL` |
| `created_by` | `uuid` | `NOT NULL REFERENCES admin_profiles(id) ON DELETE RESTRICT` | |
| `released_at` | `timestamptz` | `NULL` | Set when assignment is withdrawn/released |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

**Exclusion Constraints:**
- `EXCLUDE USING gist (driver_id WITH =, assignment_window WITH &&) WHERE (released_at IS NULL AND override_by IS NULL)`
- `EXCLUDE USING gist (vehicle_id WITH =, assignment_window WITH &&) WHERE (released_at IS NULL AND override_by IS NULL)`

### 2.8 `payment_records`
Manual INR payment ledger entries (explicitly non-gateway).

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | |
| `booking_id` | `uuid` | `NOT NULL REFERENCES bookings(id) ON DELETE CASCADE` | |
| `amount_inr` | `integer` | `NOT NULL CHECK (amount_inr > 0)` | |
| `method` | `text` | `NOT NULL` | e.g. `CASH`, `UPI`, `BANK_TRANSFER`, `OTHER` |
| `paid_on` | `date` | `NOT NULL DEFAULT CURRENT_DATE` | |
| `notes` | `text` | `NULL` | |
| `recorded_by` | `uuid` | `NOT NULL REFERENCES admin_profiles(id) ON DELETE RESTRICT` | |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

### 2.9 CMS, Configuration & Infrastructure Tables
- **`services`**: `id`, `name`, `slug` (unique), `short_description`, `description`, `icon_name`, `is_published`, `sort_order`, `created_at`, `updated_at`.
- **`destinations`**: `id`, `name`, `slug` (unique), `description`, `image_path`, `is_published`, `sort_order`, `created_at`, `updated_at`.
- **`tour_packages`**: `id`, `destination_id` (`REFERENCES destinations(id) ON DELETE SET NULL`), `name`, `slug` (unique), `description`, `duration_label`, `starting_price_inr` (`NULL` = enquiry-only), `image_path`, `is_published`, `sort_order`, `created_at`, `updated_at`.
- **`gallery_items`**: `id`, `storage_path`, `caption`, `category` (`VEHICLE` | `TOUR` | `DESTINATION` | `BUSINESS`), `sort_order`, `is_published`, `created_at`.
- **`testimonials`**: `id`, `author_name`, `body`, `source`, `is_published`, `sort_order`, `created_at` (never seeded with fake genuine-looking reviews).
- **`business_settings`**: `key` (`PRIMARY KEY`), `value` (`jsonb NOT NULL`), `updated_by` (`REFERENCES admin_profiles(id)`), `updated_at`. Stores business profile, verified office pin, contacts, enabled trip types, brand tokens, and `demo_mode`.
- **`enquiries`**: `id`, `name`, `phone`, `email`, `message`, `status` (`NEW` | `CONTACTED` | `ARCHIVED`), `admin_notes`, `created_at`, `updated_at`.
- **`audit_logs`**: `id`, `actor_id` (`REFERENCES admin_profiles(id)`), `action`, `entity`, `entity_id`, `metadata` (`jsonb`, PII-free), `created_at`.
- **`idempotency_keys`**: `key` (`PRIMARY KEY`), `request_hash` (`text NOT NULL`), `booking_id` (`uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE`), `created_at` (`timestamptz NOT NULL DEFAULT now()`), `expires_at` (`timestamptz NOT NULL`).

---

## 3. Indexing Decisions

| Query Pattern | Index | Rationale |
| --- | --- | --- |
| Admin bookings filtered by status + keyset page | `idx_bookings_status_created (status, created_at DESC, id DESC)` | Avoids offset scan on growing booking lists |
| Admin bookings filtered by trip type & pickup date | `idx_bookings_trip_pickup (trip_type, pickup_at DESC)` | Supports operational daily schedule views |
| Customer booking history | `idx_bookings_customer_created (customer_id, created_at DESC)` | Fast customer detail drawer |
| Booking reference lookup | `UNIQUE (reference)` | Instant single-row lookup |
| Phone search / customer dedup | `UNIQUE (phone)` on `customers` | O(log N) upsert & lookup |
| Name fuzzy search | `GIN (full_name gin_trgm_ops)` on `customers` | Fast `ILIKE '%name%'` queries |
| Status timeline per booking | `idx_status_history_booking (booking_id, changed_at ASC)` | Ordered audit trail |
| Conflict detection | GiST exclusion indexes on `booking_assignments` | Enforced natively in Postgres |
| Public CMS reads | Partial indexes `WHERE is_published = true` | Keeps public read indexes tiny |
| Idempotency cleanup | `idx_idempotency_expires (expires_at)` | Fast periodic pruning |
