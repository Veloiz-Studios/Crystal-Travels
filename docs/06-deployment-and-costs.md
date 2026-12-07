# Deployment Architecture & Infrastructure Cost Analysis

## 1. Environments & Ownership

| Environment | Purpose | Data Policy | Owner |
| --- | --- | --- | --- |
| **Development** | Local build, migrations, unit/integration checks | Synthetic only | Veloiz Studios |
| **Staging** | E2E, security tests, k6 staged load tests | Synthetic only | Veloiz Studios |
| **Public Demo** | Client walkthrough (`NEXT_PUBLIC_APP_MODE=demo`) | Synthetic + placeholder contacts | Veloiz Studios |
| **Production** | Live Crystal Tours & Travels operations | Real customer data | Crystal Tours & Travels |

---

## 2. Deployment Stack

- **Compute:** Cloudflare Workers via `@opennextjs/cloudflare` (`output: 'standalone'`, `next build --webpack`).
- **Database, Auth, Storage:** Supabase PostgreSQL (migrations `supabase/migrations/0001`–`0008`), Supabase Auth (admin-only, public signup disabled), Supabase Storage (`public-media` bucket).
- **DNS & Protection:** Cloudflare DNS + Turnstile + WAF rate limiting.

### First OWNER Bootstrap (Production & Dev)
Run locally with server credentials in `.env.local` (never exposed as a public endpoint):
```bash
node scripts/bootstrap-owner.mjs --email owner@domain.com --password "StrongPassword!" --name "Owner Name"
```

---

## 3. Infrastructure Cost & Limit Summary (To Re-Verify Before Launch)

| Component | Free Tier Limits | Paid Baseline | Production Recommendation |
| --- | --- | --- | --- |
| **Cloudflare Workers** | 100k req/day, **10 ms CPU/invocation** | Workers Paid from $5/mo | Use Paid plan if SSR + Supabase exceeds 10 ms CPU |
| **Supabase** | 500 MB DB, 1 GB storage, 5 GB egress, **pauses after 7 days inactivity**, no auto backups | Pro from $25/mo (8 GB DB, 100 GB storage, no pausing, backups) | **Pro plan required** for production uptime & backups |
| **Mapbox** | Free tier caps on GL JS loads, Geocoding, Directions | Pay-as-you-go above free caps | Set hard token quotas, URL restrictions, and budget alerts |
| **Domain** | n/a | Registrar annual fee | Registered under Crystal Tours & Travels ownership |
