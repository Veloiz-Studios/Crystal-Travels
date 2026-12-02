# ADR-004: Cloudflare Workers Deployment via `@opennextjs/cloudflare`

- **Status:** Accepted (POC Verified Locally)
- **Date:** 2026-12-02

## Context
Cloudflare is the target hosting provider for the Next.js App Router application. Per project guidelines, server-side Next.js features and the OpenNext/Workers build pipeline must be verified early before building application features.

## POC Verification Results
- **Versions Tested:** `next@16.4.6`, `react@19.3.1`, `@opennextjs/cloudflare@1.20.19`, `wrangler@4.148.0`.
- **Required Configuration:**
  - `next.config.ts` must specify `output: 'standalone'` for OpenNext to trace server manifests.
  - `images.unoptimized: true` avoids Node native image-optimizer dependencies in the Workers runtime.
  - `wrangler.jsonc` uses `compatibility_flags: ["nodejs_compat"]`.
  - Next.js webpack build (`next build --webpack`) + `opennextjs-cloudflare build --skipNextBuild` produced `.open-next/worker.js` cleanly.
- **Observed Windows Nuances:**
  - Paths containing `&` break `npm` `.cmd` shims under `cmd.exe`, so `package.json` invokes `node ./node_modules/...` directly (cross-platform across Windows and Linux CI).
  - OpenNext warns that Windows builds are not officially recommended; production builds and deploys should run on Linux (GitHub Actions / WSL).

## Decision
Use `@opennextjs/cloudflare` with `output: 'standalone'` and `next build --webpack`, validating the Cloudflare Worker bundle in GitHub Actions Linux CI on every push. Keep `Workers Paid ($5/month)` budgeted for production if SSR + Supabase requests exceed the Free plan's 10 ms CPU cap (to be measured in Phase 8).
