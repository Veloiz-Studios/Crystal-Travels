# ADR-001: Modular Monolith in Next.js App Router

- **Status:** Accepted
- **Date:** 2026-12-02

## Context
Crystal Tours & Travels needs a public marketing + booking website and a secure internal operations dashboard backed by PostgreSQL, Auth, and Storage.

## Decision
Build the entire application as a **Modular Monolith** within one Next.js App Router repository (`src/app/(public)`, `src/app/(admin)`, `src/app/api`, `src/modules/*`, `src/integrations/*`), backed by a single Supabase project per environment.

## Consequences
- **Positive:** Single CI/CD pipeline, shared Zod validation between client and server, atomic database transactions across booking/assignment/audit tables, zero inter-service network latency, and low hosting cost.
- **Negative:** Requires discipline to avoid cross-module spaghetti imports or DB queries inside React components. Mitigated by enforcing `repository.ts` / `service.ts` boundaries per module.
