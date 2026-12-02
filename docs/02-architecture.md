# System Architecture — Crystal Tours & Travels

**Phase:** 1 — System Design  
**Architecture Style:** Modular Monolith (Single Next.js App Router Repository)

---

## 1. Why a Modular Monolith (and Why Not Microservices)

1. **Right-Sized for Business & Team Scale:** Crystal Tours & Travels is a single travel business in Bhawani Peth, Pune, operated by a small admin/operations team. A single deployable Next.js application eliminates distributed deployment overhead, service discovery, and inter-service network latency.
2. **ACID Transactional Integrity:** Booking creation (`customers` + `bookings` + `booking_status_history` + `idempotency_keys`) and resource assignment (`booking_assignments` + `bookings.status` + `audit_logs`) must commit atomically. A modular monolith backed by a single PostgreSQL database achieves this via ACID transactions without sagas or eventual consistency.
3. **Cloudflare & Low-Cost Alignment:** Running one Next.js Worker + one Supabase project keeps infrastructure within low-cost/free-tier boundaries without duplicating compute or monitoring stacks.
4. **Domain Isolation Without Network Boundaries:** Business domains (`bookings`, `customers`, `drivers`, `vehicles`, `assignments`, `payments`, `services`, `packages`, `cms`, `analytics`, `audit`) are strictly separated under `src/modules/` with clean service interfaces, preserving future extractability if a measured bottleneck ever emerges.

---

## 2. System Context Diagram

```mermaid
flowchart LR
    Customer["Customer Browser (Mobile / Desktop)"]
    Admin["Admin / Operations Browser"]
    App["Crystal Tours & Travels System (Next.js Modular Monolith on Cloudflare Workers)"]
    Supabase["Supabase (PostgreSQL, Auth, Storage, RLS)"]
    Maps["External Maps Provider (Google Maps / Mapbox via MapProvider Adapter)"]
    Turnstile["Cloudflare Turnstile (Bot Protection)"]

    Customer -->|"Browse fleet/services, submit booking & enquiries (HTTPS)"| App
    Admin -->|"Manage bookings, fleet, drivers, CMS, payments (HTTPS + Auth)"| App
    Customer -->|"Bot challenge token"| Turnstile
    App -->|"Verify Turnstile token"| Turnstile
    App -->|"Queries, Auth, RLS, Storage, Atomic RPCs"| Supabase
    App -->|"Autocomplete, Geocoding, Route Preview"| Maps
```

---

## 3. High-Level & Component Architecture

```mermaid
flowchart TB
    subgraph Presentation["Presentation Layer (src/app & src/components)"]
        PublicUI["(public) Route Group: Home, Services, Fleet, Packages, Gallery, Contact, Book"]
        AdminUI["(admin) Route Group: Login, Dashboard, Bookings, Fleet, Drivers, CMS, Settings"]
        API["API Route Handlers (/api/bookings, /api/enquiries, /api/maps/*, /api/public/*)"]
    end

    subgraph AuthAndValidation["Validation & Access Boundary"]
        Zod["Zod Schemas (Strict Allow-lists)"]
        AuthGuard["Session & Role Guard (OWNER / ADMIN / OPERATIONS)"]
        RateLimit["Rate Limiter & Turnstile Verifier"]
    end

    subgraph Domain["Domain / Service Layer (src/modules/*)"]
        BkgSvc["bookings (state machine + ref generator)"]
        AsgnSvc["assignments (conflict checks + overrides)"]
        PaySvc["payments (manual INR records)"]
        CmsSvc["services, packages, destinations, gallery, testimonials, settings"]
        OpsSvc["customers, drivers, vehicles, enquiries, analytics, audit"]
    end

    subgraph Infra["Data Access & Integrations"]
        Repos["Repositories (Supabase Server/Admin Clients + RPC Calls)"]
        MapAdapter["integrations/maps (MapProvider Interface)"]
        StorageAdapter["integrations/storage (MIME/Size/Magic-Byte Checks)"]
    end

    PublicUI -->|"Server render reads"| CmsSvc
    PublicUI -->|"Form POST"| API
    AdminUI -->|"Server Actions / RSC"| AuthGuard
    API --> RateLimit --> Zod --> BkgSvc
    API --> MapAdapter
    AuthGuard --> Zod --> Domain
    Domain --> Repos
    CmsSvc --> StorageAdapter
```

### Layer Rules (Enforced via Code Review & Structure)
- **Presentation (`src/app`, `src/components`):** Never imports Supabase clients directly and never contains SQL/PostgREST queries or state-transition logic.
- **Validation (`schemas.ts` per module):** Zod runs on every untrusted input on the server; client validation is strictly UX convenience.
- **Service (`service.ts` per module):** Owns business rules, RBAC assertions, state-machine validation, and audit emission.
- **Data Access (`repository.ts` per module):** Sole layer permitted to call Supabase clients or `.rpc(...)`.
- **Integrations (`src/integrations/*`):** Wraps maps, storage, and rate limiting behind interfaces so providers can be swapped without rewriting domain logic.

---

## 4. Booking Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING : Customer submits valid request
    PENDING --> CONTACTED : Admin contacts customer
    PENDING --> REJECTED : Admin rejects (reason required)
    PENDING --> CANCELLED : Cancelled (reason required)
    CONTACTED --> CONFIRMED : Quote agreed & confirmed
    CONTACTED --> REJECTED : Admin rejects (reason required)
    CONTACTED --> CANCELLED : Cancelled (reason required)
    CONFIRMED --> ASSIGNED : Driver & vehicle assigned
    CONFIRMED --> CANCELLED : Cancelled (reason required)
    ASSIGNED --> COMPLETED : Trip finished
    ASSIGNED --> CONFIRMED : Assignment released/withdrawn (reason required)
    ASSIGNED --> CANCELLED : Cancelled (reason required)
    COMPLETED --> [*]
    REJECTED --> [*]
    CANCELLED --> [*]
```

---

## 5. Booking Submission & Admin Fulfillment Sequence

```mermaid
sequenceDiagram
    actor C as Customer
    participant UI as /book UI
    participant API as POST /api/bookings
    participant Map as /api/maps/route
    participant DB as Supabase Postgres RPC
    actor A as Admin / Operations

    C->>UI: Enter pickup, destination, dates, passenger count
    UI->>Map: Request route preview (non-blocking)
    Map-->>UI: Route polyline + estimated distance/duration (or soft fallback)
    C->>UI: Click Submit (with client UUID Idempotency-Key)
    UI->>API: POST payload + Idempotency-Key + Turnstile token
    API->>API: Verify Turnstile, Rate Limit, Zod allow-list
    API->>DB: create_booking_with_idempotency(payload, key, hash)
    DB-->>API: { reference: "CTT-XXXXXX", status: "PENDING" }
    API-->>UI: 201 Created + Reference + Unconfirmed Notice

    A->>DB: View PENDING booking & map preview in /admin
    A->>C: Call/WhatsApp customer manually to verify trip & agree INR fare
    A->>DB: Record quoted_fare_inr + notes -> CONTACTED -> CONFIRMED
    A->>DB: Assign driver & vehicle (conflict check) -> ASSIGNED
    A->>DB: Mark trip COMPLETED & record manual payment status
```
