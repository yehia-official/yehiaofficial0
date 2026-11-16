# Yehia Mohammed — Personal Brand & AI in Education Platform

A bilingual (`ar` / `en`, RTL / LTR) personal brand and educational platform built for **Yehia Mohammed — AI in Education Trainer**.

## Core Capabilities
- **Hybrid Dark + Light Editorial Design**: Inspired by modern product and editorial systems (`#0B1120`, `#101827`, `#FFFFFF`, `#F7F8FA`, `#2563EB`, `#93C5FD`).
- **Full Bilingual Architecture (`next-intl`)**:
  - Arabic (`ar`, RTL, `IBM Plex Sans Arabic`) as default locale for first-time visitors.
  - English (`en`, LTR, `Inter`) with route-preserving language switching across every page and slug.
- **Dedicated Audience Journeys**:
  - `/[locale]` — Complete 10-section Homepage
  - `/[locale]/students` — Ethical AI study workflows & university skills
  - `/[locale]/educators` — Lesson planning, rubrics & classroom AI literacy
  - `/[locale]/institutions` — Institutional training solutions & partnership inquiry form
- **Training & Educational Resources Systems**:
  - `/[locale]/training` & `/[locale]/training/[slug]` — 6 customizable workshop program concepts with category filtering
  - `/[locale]/resources` & `/[locale]/resources/[slug]` — 6 practical educational guides with live search, category filters, copyable prompt templates, and sharing
- **About & Contact Conversion System**:
  - `/[locale]/about` — Authentic story, selected projects (`Geno`, `Spark`, `Quizzy`, `AI Trends Pipeline`), and `GDG on Campus Al-Azhar`
  - `/[locale]/contact` & `/api/inquiries` — Zod validation, honeypot & rate-limit spam protection, Drizzle ORM + PostgreSQL persistence, and Resend email integration with transparent status reporting
- **SEO & Accessibility**:
  - Localized metadata, canonical URLs, `hreflang` alternates, `sitemap.xml`, `robots.txt`, Schema.org JSON-LD (`Person`, `Article`, `LearningResource`), keyboard navigation, and `prefers-reduced-motion` support.

---

## Local Setup & Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and set your PostgreSQL `DATABASE_URL` (and optional `RESEND_API_KEY` + `CONTACT_EMAIL`):
   ```bash
   cp .env.example .env
   ```

3. **Push database schema**:
   ```bash
   npx drizzle-kit push
   ```

4. **Run development server**:
   ```bash
   npm run dev
   ```

5. **Typecheck & Production Build**:
   ```bash
   npx next typegen
   npm exec tsc -- --noEmit
   npm run build
   ```

---

## Deploying to Vercel

1. Push the repository to GitHub / GitLab / Bitbucket and import the project into **Vercel**.
2. Configure the following Environment Variables in the Vercel Project Settings:
   - `DATABASE_URL` — Managed PostgreSQL connection string (e.g., Neon, Supabase, or Vercel Postgres)
   - `NEXT_PUBLIC_SITE_URL` — Production domain (e.g., `https://yehiamohammed.com`)
   - `RESEND_API_KEY` — Resend API key for outbound inquiry notifications
   - `CONTACT_EMAIL` — Destination inbox for inquiries
   - `RESEND_FROM_EMAIL` — Verified sender address in Resend
3. Run `npx drizzle-kit push` against the production database (or include schema migration in your release pipeline).
4. Deploy. All localized routes, dynamic sitemap, and API handlers work out of the box on Vercel.

---

## Updating Personal Assets & Verified Content
See [`ASSETS_CHECKLIST.md`](./ASSETS_CHECKLIST.md) for exact file paths in `src/content/profile/` to add real portraits, workshop photos, verified metrics, and social links.
