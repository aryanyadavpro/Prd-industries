# implementation.md
> This is the LIVING plan. Unlike `context.md` (static facts), this file tracks *progress* and *decisions*.
> Rule for the AI agent: before starting any task, read this file's "Current State" section only (skip "Log" unless debugging a regression). After finishing a task, update "Current State" and append one line to "Log". Keep both terse — this file is re-read every session, so bloat costs tokens every time.

## Build Approach
1. Scaffold Next.js (TS, App Router, ESLint, Tailwind) with the folder structure fixed in `context.md`.
2. Wire Supabase project: create schema (`PRD.md §10`), enable RLS, generate typed client.
3. Build UI primitives (`/components/ui`) before feature components — reuse aggressively to keep LOC low.
4. Build product listing/detail pages against Supabase (SSG + ISR, `revalidate` on a sane interval, e.g. 3600s).
5. Build the Enquiry form + `/api/enquiry` route (validation → rate limit → Supabase insert → SMTP email).
6. Add WhatsApp click-to-chat button (contact page + product detail page).
7. SEO pass: metadata API per page, sitemap.ts, robots.ts, JSON-LD (Organization, Product).
8. Security pass (checklist below).
9. Performance pass: image optimization, font strategy, bundle analysis.
10. Deploy to Vercel, verify env vars, smoke-test enquiry email end-to-end.

## Coding Standards
- TypeScript strict mode; no `any` unless justified with a comment.
- Prefer composition over duplication — shared UI primitives, shared `zod` schemas between client/server validation.
- Keep functions small and single-purpose; avoid deeply nested conditionals.
- Minimize client-side JS: Server Components by default, `"use client"` only where state/interactivity is required.
- Responsive layout: use fluid units — `vw`, `vh`, `clamp()`, `min()/max()` — instead of relying solely on fixed Tailwind breakpoints, so scaling is continuous across phone → tablet → desktop.
- No unused imports/exports/dead code — treat lint warnings as build blockers.
- Every exported function/component gets a one-line doc comment only if its purpose isn't obvious from its name/signature.

## Security Standards (must-follow, not optional)
- **Input validation**: `zod` schema shared by client + server for the enquiry form; server route re-validates (never trust client-side checks alone).
- **Rate limiting**: IP-based limiter on `/api/enquiry` (e.g. token bucket in-memory or Supabase-backed) to block spam/abuse.
- **Spam protection**: honeypot field at minimum; consider hCaptcha/Turnstile in phase 2.
- **Secrets**: all credentials via environment variables only; `SUPABASE_SERVICE_ROLE_KEY` and `SMTP_APP_PASSWORD` are server-only, never sent to the client bundle (verify via build output).
- **RLS**: Supabase Row Level Security enabled on every table; anon role gets least-privilege (read active products/categories, insert-only on enquiries).
- **Transport**: HTTPS enforced (handled by host); HSTS header set.
- **Headers**: Set `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` via `next.config.js` headers.
- **Email safety**: sanitize/escape all user input before interpolating into the notification email body (prevent header injection / HTML injection).
- **Dependency hygiene**: `npm audit` / Dependabot on; pin major versions; no unmaintained packages for anything security-relevant.
- **Error handling**: never leak stack traces or internal errors to the client response; log server-side only.
- **No SQL string concatenation** — use Supabase client's parameterized query builder only.

## Current State
- [x] Scaffold complete — Next.js 16 (App Router, TS strict, Tailwind v4, ESLint).
- [x] UI primitives built: `Button`, `Card`, `SectionHeading` (fluid `clamp()` sizing).
- [x] Layout components: `Navbar` (glassmorphism, mobile hamburger), `Footer` (4-column grid).
- [x] All 5 pages built with mock data: Home (hero, categories, stats, CTA), About, Products (category filter), Product Detail (specs table, breadcrumb), Contact (enquiry form, WhatsApp, direct contact).
- [x] Product components: `ProductCard`, `ProductGrid`, `SpecTable`.
- [x] Form components: `EnquiryForm` (honeypot, success state), `WhatsAppButton`.
- [x] `siteConfig.ts` + `mockData.ts` (8 products, 4 categories).
- [x] Dark navy + gold accent design, Inter font, 17 routes build clean.
- [x] Email SMTP integration: `mailer.ts` (Nodemailer + Gmail App Password), `validation.ts` (zod), `rate-limit.ts` (IP token bucket), `/api/enquiry` route fully wired, `EnquiryForm` POSTs to API with loading/error states.
- [x] Supabase wired: schema (3 tables) + RLS + seed script in `scripts/supabase-schema.sql`. Server client (`supabaseAdmin`), browser client, query helpers (`lib/supabase/queries.ts`). All pages fetch from Supabase (ISR 3600s). Products page split into server wrapper + `ProductsFilter` client component. Enquiry route inserts into `enquiries` table. `mockData.ts` deleted. Sitemap generates per-product URLs.
- [x] Generated high-quality industrial product images for all 8 products (`public/images/`), updated `ProductCard` & `ProductDetailPage` to render using `next/image`, updated database records via Supabase service key.
- [x] SEO & Security Pass: OWASP security headers in `next.config.ts` (HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy), OpenGraph & Twitter metadata, JSON-LD Organization schema on layout, JSON-LD Product schema on detail page, Metadata exports on all routes.
- [x] Performance Pass: Next.js image optimization configured (AVIF/WebP formats, 30-day cache TTL, device/image sizes), React `cache()` wrapped around Supabase query functions to deduplicate per-request queries.
- [x] Neumorphism (Soft UI) Redesign Pass: Integrated soft clay theme (#E0E5EC background, #3D4852 high contrast text, #6C63FF accent), loaded Plus Jakarta Sans & DM Sans fonts, dual RGBA extruded & inset shadow system, refactored UI primitives (Button, Card, SectionHeading), layout (Navbar, Footer), feature components (ProductCard, ProductsFilter, SpecTable, EnquiryForm), and all 5 pages.
- [x] Home Page Hero Bento Grid & Visual Refactor: Generated high-resolution industrial facility hero background (`public/images/hero-bg.png`), restructured Home Page hero into an asymmetric Bento Grid (8-col main card + 4-col metric cards), fixed font inheritance for `Plus Jakarta Sans` and `DM Sans` in `globals.css`.
- [x] Supabase Resilience & Fallback: Added `formatSupabaseError` (summarizes HTML/Cloudflare 526 hibernation responses cleanly), `try/catch` + `console.warn` + seeded catalog fallback in `lib/supabase/queries.ts`, and non-blocking `try/catch` on enquiry DB inserts in `app/api/enquiry/route.ts`.
- [ ] Next task: Restore paused Supabase project (`igftwbpstdreixoloeok`) in Supabase Dashboard, then Vercel deployment & production verification.

## Log
_(One line per completed milestone — append only, oldest first)_
- `YYYY-MM-DD` — Initial PRD, context.md, implementation.md, agent.md authored.
- `2026-07-29` — Milestone 1: Project scaffold complete. Next.js 16 + TS strict + Tailwind v4 + ESLint. All pages/routes build clean.
- `2026-07-29` — Milestones 3–6 (UI): All pages, components, forms built with mock data. 17 routes, zero build errors.
- `2026-08-03` — Email gateway complete: nodemailer + zod + rate-limit + API route + form wired. Build clean, 17 routes.
- `2026-08-04` — Supabase wired: 3 tables + RLS + seed, all pages on live queries (ISR), enquiry inserts, mockData deleted.
- `2026-08-04` — Generated product images for all 8 products, integrated `next/image` in product listing & detail pages.
- `2026-08-04` — SEO & Security pass: security headers in `next.config.ts`, OpenGraph metadata, JSON-LD Organization & Product schemas. Build clean (17 routes).
- `2026-08-04` — Performance pass: image optimization in `next.config.ts` (AVIF/WebP, 30d TTL), React request caching on database queries.
- `2026-08-04` — Neumorphism (Soft UI) redesign: complete theme overhaul with dual RGBA shadows, Plus Jakarta Sans & DM Sans fonts, soft clay components across all 5 pages.
- `2026-08-04` — Home Page Bento Grid & Hero image: generated industrial background image, restructured hero into 8+4 bento grid layout, resolved font inheritance.
- `2026-12-09` — Supabase resilience pass: summarized Cloudflare/HTML errors cleanly, added fallback catalog data for paused/unreachable Supabase, and hardened enquiry insert error handling.
