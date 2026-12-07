# ADR-003: Map Provider Abstraction (`MapProvider`) — Mapbox Selected

- **Status:** Accepted (Mapbox Selected)
- **Date:** 2026-12-02

## Context
The booking flow (`/book`) and contact page (`/contact`) require interactive maps, place search/autocomplete, geocoding, and route previews. The client/team selected **Mapbox** as the maps provider for this project.

## Decision
1. Standardize on **Mapbox** (Mapbox GL JS for browser map/route rendering; Mapbox Search Box / Geocoding v6 + Directions API for server-proxied lookups).
2. Keep all map operations behind `src/integrations/maps/provider.ts` (`MapProvider` interface: `autocomplete`, `geocode`, `route`) and proxy API calls through `/api/maps/*` using `MAPBOX_SERVER_ACCESS_TOKEN`.
3. Use a URL-restricted `NEXT_PUBLIC_MAPBOX_PUBLIC_TOKEN` solely for client-side Mapbox GL JS map rendering.
4. Provide graceful non-blocking fallbacks if tokens are unconfigured or Mapbox experiences an outage:
   - `/contact` renders the verified/preliminary office coordinates and an external Directions link.
   - `/book` continues accepting typed pickup/destination addresses without blocking booking submission.

## Compliance Action (Phase 4)
Verify Mapbox Geocoding v6 `permanent=true` / storage terms before persisting geocoded coordinates in production, and configure usage quotas & billing alerts on both Mapbox tokens.
