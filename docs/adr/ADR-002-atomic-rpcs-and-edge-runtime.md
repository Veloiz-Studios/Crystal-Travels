# ADR-002: PostgreSQL RPCs for Atomic Multi-Table Writes & Edge-Safe Runtime

- **Status:** Accepted
- **Date:** 2026-12-02

## Context
1. `supabase-js` communicates over PostgREST HTTP and does not expose multi-statement client transactions.
2. Cloudflare Workers runs on V8 isolates without Node native addons (e.g., `sharp`) and enforces strict per-request CPU limits on the Free tier.

## Decision
1. Implement all multi-table atomic mutations (`create_booking_with_idempotency`, `transition_booking_status`, `assign_booking_resources`) as PostgreSQL functions invoked via `supabase.rpc(...)`.
2. Keep server-side code Edge/Workers compatible: validate uploads via magic-byte inspection in TypeScript instead of `sharp`, and design rate limiting around Cloudflare Turnstile + Workers/Supabase-safe abstractions instead of in-memory `Map` objects.
3. Evaluate OpenNext vs Cloudflare's recommended Next.js Workers adapter in Phase 1/2 before production deployment.

## Consequences
- **Positive:** True ACID guarantees for bookings, status history, assignments, and idempotency keys; zero Node-native runtime breakage on Cloudflare Workers.
- **Negative:** Business transitions live in both TypeScript (`state-machine.ts` for fast unit testing & UX) and SQL (`transition_booking_status` + DB trigger for tamper-proof integrity), requiring both to stay aligned via integration tests.
