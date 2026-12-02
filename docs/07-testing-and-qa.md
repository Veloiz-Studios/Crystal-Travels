# Testing Strategy, Security Results & Performance Benchmark Plan

## 1. Test Pyramid & Executed Results (Development)

| Layer | Tool | Coverage | Measured Status |
| --- | --- | --- | --- |
| **Unit & RBAC Security** | Vitest (`npm test`) | Phone normalization, booking reference, error masking, state machine transitions, strict Zod booking/enquiry allow-lists, idempotency hash & key validation, RBAC role & deactivated-admin guards, rate limiter, assignment conflict math, image magic-byte validation, CMS fallback readers | **11 files, 28/28 tests passing** |
| **Static Analysis** | TypeScript & ESLint | `tsc --noEmit` (`strict: true`, `noUncheckedIndexedAccess: true`), `eslint .` | **0 errors, 0 warnings** |
| **Production Build** | Next.js + OpenNext | `next build --webpack` across all 31 App Router & API routes; `opennextjs-cloudflare build` POC | **Passed** |
| **Live Supabase Integration & RLS** | Live HTTP probes | Verified `POST /api/bookings` (`201 Created`, `replayed: true` on `200`), `/api/public/vehicles` omitting `registration_no`, unauthenticated `/admin` returning `307 -> /admin/login`, and `anon` reads denied (`401 42501`) on all private tables | **Verified against Dev Supabase** |
| **E2E Browser Suite** | Playwright (`tests/e2e/`) | Public navigation, booking request submission, unauthenticated `/admin` redirect, mass-assignment rejection, and optional full admin workflow | Implemented (`playwright.config.ts`) |
| **Load Testing** | k6 (`load/staging-smoke.js`) | Controlled 10 → 25 → 50 VU stages against staging | Script ready; **to be measured on staging** |

---

## 2. Staging Load & Core Web Vitals Measurement Protocol

Before production launch (Phase 8/9 staging):
1. Deploy to isolated Cloudflare + Supabase staging environment (never load-test production).
2. Capture Lighthouse Mobile/Desktop Core Web Vitals (`LCP`, `INP`, `CLS`).
3. Run `k6 run -e BASE_URL=<staging-url> load/staging-smoke.js` and record p50, p95, RPS, error rate, and `EXPLAIN ANALYZE` query times.
4. Record only actually observed measurements in this report.
