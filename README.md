# Yehia Mohammed — Personal Brand & AI in Education Platform

A bilingual (`ar` / `en`, RTL / LTR) personal brand and educational platform for **Yehia Mohammed — AI in Education Trainer**.

The platform serves three audiences through dedicated journeys: students, educators, and educational institutions. It combines practical learning resources, customizable training concepts, an editorial portfolio, and production-oriented inquiry handling.

## Product capabilities

- **Bilingual experience:** Arabic is the default locale for first-time visitors; English is available with route-preserving language switching.
- **Audience-specific journeys:** dedicated pages for students, educators, and institutions.
- **Training catalogue:** configurable workshop concepts with audience, level, delivery, outcomes, and topics.
- **Learning library:** searchable educational guides, category filters, reusable prompt templates, and sharing.
- **Personal portfolio:** selected software and GenAI projects, verified feedback, and clearly marked media placeholders.
- **Institutional lead capture:** structured requests for universities, schools, academies, training centers, and student organizations.
- **Contact workflow:** validated contact and institutional requests with reference codes, persistent storage, shared abuse controls, and optional email notifications.
- **Privacy by design:** bilingual privacy notice, explicit form consent, and a stored privacy-notice version and consent timestamp for each inquiry. The notice is informational and should receive a jurisdiction-specific legal review before launch.
- **Private CRM workspace:** allowlisted Supabase Auth sign-in, inquiry search and filters, workflow status and priority, internal notes, audit events, and CSV export.
- **Search and accessibility:** localized metadata, canonical URLs, `hreflang`, sitemap, robots rules, Schema.org JSON-LD, keyboard navigation, and reduced-motion support.

## Technology

| Layer | Technology |
|---|---|
| Application | Next.js 16 App Router, React 19, TypeScript |
| Internationalization | next-intl |
| UI | Tailwind CSS 4, Framer Motion, Lucide |
| Validation | Zod |
| Inquiry storage | Supabase Postgres via the server-side Data REST API |
| Email notifications | Resend (optional) |
| Quality gates | ESLint, TypeScript, GitHub Actions |

The current inquiry backend uses native server-side `fetch` and Supabase's REST/RPC endpoints. It does not add a database client dependency to the browser bundle.

## Local setup

### 1. Requirements

- Node.js 26 LTS (the version used in CI and Vercel deployments)
- npm
- A Supabase project for inquiry storage
- A Resend account only if outbound email notifications are required

### 2. Install

```bash
npm ci
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### 3. Configure Supabase

Create a Supabase project, then set these server-side environment variables:

- `SUPABASE_URL`: the project's API URL.
- `SUPABASE_SECRET_KEY`: a Secret API key beginning with `sb_secret_`. Keep it server-only; never use a `NEXT_PUBLIC_` prefix.
- `SUPABASE_PUBLISHABLE_KEY`: the Supabase Publishable API key used by server-side Auth requests.
- `ADMIN_EMAILS`: comma-separated email allowlist for manually created, email-verified Supabase Auth users. Never enable public sign-ups for this private workspace.
- `RATE_LIMIT_HASH_SECRET`: optional dedicated random secret used to HMAC the proxy-provided client IP before rate limiting. If omitted, the Supabase Secret API key is used as the HMAC key.

Apply both SQL migrations in order using the Supabase SQL Editor, or apply them through the Supabase CLI:

1. [`20261219000000_create_inquiries.sql`](./supabase/migrations/20261219000000_create_inquiries.sql)
2. [`20261219010000_create_admin_crm.sql`](./supabase/migrations/20261219010000_create_admin_crm.sql)

The first creates durable inquiry storage. The second adds private CRM workflow fields, admin audit events, and a separate login rate limiter. Apply the migrations before enabling the corresponding features.

```bash
supabase db push
```

For the admin workspace, create an email-confirmed user manually in Supabase Auth, add that exact email to `ADMIN_EMAILS`, and keep public user sign-ups disabled. The dashboard is available at `/admin`; sign-in is handled by Supabase Auth and protected with HttpOnly, Secure (in production), SameSite=Strict cookies. All CRM reads and writes go through authenticated server routes and restricted database RPC functions.



The migration creates:

- `public.inquiries` for validated contact and institutional requests, including consent version and server-recorded consent time.
- `public.inquiry_rate_limit_buckets` for shared, atomic rate-limit counters.
- `public.consume_inquiry_rate_limit(...)` to enforce a fixed-window limit consistently across serverless instances.

Both tables have Row Level Security enabled and no browser-facing policies. The application uses the server-only Secret API key; inquiry data is never exposed through a public client query.

### 4. Configure email (optional)

Set the following variables to forward stored inquiry notifications:

- `RESEND_API_KEY`
- `CONTACT_EMAIL`
- `RESEND_FROM_EMAIL` — required when email is enabled; use a sender/domain verified with Resend. Email notifications remain disabled unless all three values are present.

Email is a notification channel, not the system of record. A request is reported as received only after the database insert succeeds. If Resend is not configured or temporarily fails, the inquiry remains stored and the response clearly reports that no email was dispatched.

### 5. Run and validate

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
```

## Production deployment

1. Import the repository into Vercel (or another compatible Next.js host).
2. Configure `NEXT_PUBLIC_SITE_URL`, `SUPABASE_URL`, and `SUPABASE_SECRET_KEY` in the production environment.
3. Apply the Supabase migration before enabling public inquiry forms.
4. Optionally configure the Resend variables and verify the sender domain.
5. Deploy and submit one contact request and one institutional request as end-to-end smoke tests.
6. Confirm the records appear in the Supabase dashboard and that email status matches actual delivery.

The forms are intentionally unavailable when durable storage is not configured. This avoids showing a false success state or silently losing a potential client's request.

## Security and data handling

- Supabase Secret API keys are server-only credentials and must never be exposed to browser code.
- Raw client IP addresses are not stored; a keyed HMAC is used for shared rate limiting.
- Rate-limit increments happen in Postgres, not in process memory, so they remain consistent across serverless instances.
- Request payloads are size-limited, validated on the server, protected by a honeypot, and checked for same-origin browser submissions.
- Inquiry records contain personal contact details and messages. Restrict database access, define a retention period that fits your privacy obligations, and remove records when they are no longer needed.
- Do not publish real testimonials, statistics, portraits, or organization logos without verification and permission.

## Content and authentic assets

See [`ASSETS_CHECKLIST.md`](./ASSETS_CHECKLIST.md) for the exact file paths used for portraits, workshop photography, verified metrics, testimonials, and social links.

## Quality gates

Every pull request and push to `main` runs:

1. `npm ci`
2. `npm run lint`
3. `npm run typecheck`
4. `npm run build`

