# ADR-003: Map Provider Abstraction (`MapProvider`) & Graceful Fallback

- **Status:** Proposed (Pending Phase 1 Benchmark with Pune Queries)
- **Date:** 2026-12-02

## Context
The booking flow and contact page require location search, geocoding, and route previews, while licensing terms (coordinate persistence) and Pune address quality must be compared between Google Maps Platform and Mapbox.

## Decision
Hide all map operations behind `src/integrations/maps/provider.ts` (`MapProvider` interface: `autocomplete`, `geocode`, `route`) and proxy calls through `/api/maps/*`. If no map key is configured or the provider fails, the booking form falls back gracefully to manual address entry without blocking booking submission.

## Consequences
- **Positive:** Allows swapping Google Maps, Mapbox, or OpenStreetMap/Nominatim+OSRM adapters with zero changes to booking domain logic; keeps server API keys out of browser bundles.
- **Negative:** Small adapter maintenance overhead.
