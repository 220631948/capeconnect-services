# CapeConnect Services 🏔️

> Cape Town's first township-first micro-service marketplace

**Live:** https://capeconnect.vercel.app (deploying...)

---

## The Problem We Solve

Cape Town's 1.9M informal micro-service providers (plumbers, electricians, tutors, cleaners) operate in **cash-only, WhatsApp-chaos, load-shedding** reality:

- **74%** run their entire business on WhatsApp (Standard Bank Township Report 2025)
- **70–80%** micro-business failure rate within 2 years (Ebrahim & van den Berg, SAJIM 2024)
- No digital presence = no trust signals = no growth
- Stage 8 load shedding kills internet = offline-first is non-negotiable

## Our Solution

A true multitenant SaaS marketplace with:
- ✅ WhatsApp-native UX (74% adoption means we meet providers where they are)
- ✅ Offline-first PWA (works in Stage 1–8 load shedding)
- ✅ Stripe Connect test-mode payments (R50 minimum booking, 5% platform fee)
- ✅ POPIA compliant (soft-delete, 30-day audit purge, consent tracking)
- ✅ 2MB data envelope — accessible on prepaid data bundles

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router) + Tailwind CSS + shadcn/ui |
| Auth & Multi-tenancy | Clerk (Organisations) + `org_id` JWT claim |
| Database | Supabase (PostgreSQL + RLS — every table hardened) |
| Payments | Stripe Connect (TEST MODE ONLY — R0/R99/R299/R999 tiers) |
| Deployment | Vercel Edge |
| Monitoring | Sentry |
| Load Shedding | EskomSePush API |

## Brand Palette

| Name | Hex | Meaning |
|------|-----|---------|
| Table Mountain Blue | `#003366` | Trust, stability |
| Khayelitsha Orange | `#FF6B35` | Energy, warmth |
| Ubuntu Green | `#2D8A4E` | Community, growth |
| Cape Sand | `#F5E6D3` | Warmth, earth |

## Getting Started

```bash
# 1. Clone and install
git clone https://github.com/your-org/capeconnect-services
cd capeconnect-services
npm install

# 2. Set up environment
cp .env.example .env.local
# Fill in Clerk, Supabase, Stripe TEST keys

# 3. Run Supabase migrations
supabase db push

# 4. Start dev server
npm run dev
```

## ⚠️ Critical Rules

1. **STRIPE_SECRET_KEY must ALWAYS start with `sk_test_`** — no live money ever
2. **Auth decisions use `getUser()` NEVER `getSession()`** (server-authoritative)
3. **`Database` generic removed from Supabase client** — use explicit interface casts (`TenantRow`, `ProviderRow`, `ClientRow`)
4. **All monetary values in ZAR cents** (integer) — no floats
5. **Every table has RLS** — migration raises exception if any table is unprotected

## Research Sources

- Ebrahim & van den Berg (2024) — *SAJIM* — township micro-business digital barriers
- Stats SA Q4 2024 — informal sector employment data
- Standard Bank Township Economy Report 2025 — WhatsApp adoption, fintech growth
- Eskom Annual Report 2024 — load shedding impact data
- NotebookLM Research Synthesis 2025–26 (12x Paystack surge, 1.9M informal businesses)

---

Built with ❤️ in Cape Town 🇿🇦
