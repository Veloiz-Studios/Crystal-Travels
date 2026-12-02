# Crystal Tours & Travels — Booking & Management System

**Developed by:** Veloiz Studios  
**Client:** Crystal Tours & Travels (Bhawani Peth, Pune, Maharashtra, India)  
**Architecture:** Modular Monolith (Next.js App Router, TypeScript, Tailwind CSS, Supabase, Cloudflare)

---

## Overview

A production-minded cab and travel booking request platform paired with a role-protected operations dashboard:

- **Customer Website (`/`):** Service discovery, fleet showcase, tour packages, gallery, contact map, and interactive booking request form with route preview.
- **Admin Operations (`/admin`):** Manual verification, INR fare quoting, status transitions with full audit history, driver/vehicle assignment with DB-level conflict prevention, CMS, manual payment tracking, and analytics.

> **Important Product Boundary:** Customers submit booking requests; the business manually verifies, quotes, and confirms every trip. There is no automated dispatch, automatic fare calculation, live driver tracking, or payment gateway in v1.

## Documentation

All architecture, database design, security/RLS specs, ADRs, benchmarks, and the final technical case study live in [`/docs`](./docs):

- [Product Requirements Document](./docs/01-prd.md)

## Development Phases

Work proceeds milestone-by-milestone following the [PRD](./docs/01-prd.md):
- **Phase 0–1:** Requirements, System Architecture, Database Schema, Security/RLS, Cloudflare & Maps POC
- **Phase 2:** Next.js Foundation, Supabase Migrations, CI
- **Phase 3–4:** Public Website, Booking Flow & Interactive Maps
- **Phase 5–6:** Auth/RBAC/RLS Verification & Admin Dashboard
- **Phase 7–11:** E2E Integration, Security/Load Testing, Demo, Production Launch & Case Study
