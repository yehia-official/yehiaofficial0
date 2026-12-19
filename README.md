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
- **Private CRM workspace:** allowlisted Supabase Auth sign-in, inquiry search and filters, workflow status and priority, internal notes, audit events, CSV export, bilingual outbound replies, idempotent sending, and per-inquiry message history.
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

Create a Supabase project, then configure these server-side environment variables in Vercel and locally:

- `SUPABASE_URL`: the project's API URL.
- `SUPABASE_SECRET_KEY`: the Secret API key beginning with `sb_secret_`. It grants elevated server-side access, so keep it out of browser bundles and never prefix it with `NEXT_PUBLIC_`.
- `SUPABASE_PUBLISHABLE_KEY`: the Publishable API key beginning with `sb_publishable_`. The application uses it only from server-side Supabase Auth requests.
- `ADMIN_EMAILS`: a comma-separated allowlist of verified administrator email addresses.
- `RATE_LIMIT_HASH_SECRET`: optional dedicated random secret used to HMAC proxy-provided client IP values. If omitted, the Supabase Secret API key is used as the HMAC key.

Apply all three SQL migrations in order using the Supabase SQL Editor, or apply them through the Supabase CLI:

1. [`20261219000000_create_inquiries.sql`](./supabase/migrations/20261219000000_create_inquiries.sql)
2. [`20261219010000_create_admin_crm.sql`](./supabase/migrations/20261219010000_create_admin_crm.sql)
3. [`20261219020000_create_admin_messaging.sql`](./supabase/migrations/20261219020000_create_admin_messaging.sql)

The first migration creates durable inquiry storage and shared public-form rate limiting. The second adds CRM statuses, priorities, internal notes, a private audit trail, admin-login rate limiting, and server-only RPC functions. The third adds private outbound-message history and service-role-only RPCs for idempotent message preparation, provider-result recording, and history retrieval. The reply composer restores the original content and idempotency key for pending or uncertain sends after a reload, and stops automatic retries after 23 hours so the provider's 24-hour idempotency window is not exceeded.

```bash
supabase db push
```

#### Create the first administrator

1. In Supabase Auth, create an administrator user manually and confirm its email.
2. Add that exact email address to `ADMIN_EMAILS` in Vercel.
3. Disable public sign-ups in Supabase Auth. Do not expose an admin registration route.
4. Deploy the environment variables and all three migrations before sharing the admin URL.

The private workspace is available at `/admin`. Its inquiry detail panel supports bilingual email replies with editable quick-reply templates and a private per-inquiry message history. A `sent` message status means Resend accepted the request; it does not guarantee inbox delivery. Supabase Auth verifies the signed-in user on the server; only email addresses in `ADMIN_EMAILS` are accepted. Access and refresh tokens are stored in HttpOnly cookies (Secure in production, SameSite=Strict). CRM data is read and updated only through authenticated server routes and restricted database RPC functions. The admin pages are excluded from search indexing; this is not an access-control mechanism by itself.

### 4. Configure email (optional)

Set the following variables to forward stored inquiry notifications and enable outbound CRM replies:

- `RESEND_API_KEY`
- `CONTACT_EMAIL`
- `RESEND_FROM_EMAIL` — required when email is enabled; use a sender/domain verified with Resend.

New inquiry notifications require all three values. Outbound CRM replies require `RESEND_API_KEY` and `RESEND_FROM_EMAIL`; `CONTACT_EMAIL` is optional and is used as the reply-to address when valid.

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
2. Configure `NEXT_PUBLIC_SITE_URL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_PUBLISHABLE_KEY`, and `ADMIN_EMAILS` in the production environment.
3. Apply all three Supabase migrations before enabling inquiry forms or the CRM workspace.
4. Create an email-confirmed administrator in Supabase Auth, add the exact address to `ADMIN_EMAILS`, and disable public sign-ups.
5. Optionally configure the Resend variables and verify the sender domain.
6. Deploy, submit a contact request and institutional request, then verify that both appear in the CRM.
7. Sign in at `/admin`, verify that an unapproved account is rejected, update a test inquiry, send a test reply to an address you control, confirm its private message history, and export a filtered CSV.

The public forms remain unavailable until durable storage is configured. The CRM remains unavailable until the administrator allowlist, Supabase Auth, the secret key, and all three database migrations are configured. This prevents false success states and unauthorised access.

## Security and data handling

- Supabase Secret API keys are server-only credentials and must never be exposed to browser code.
- Raw client IP addresses are not stored; a keyed HMAC is used for shared rate limiting.
- Rate-limit increments happen in Postgres, not in process memory, so they remain consistent across serverless instances.
- Request payloads are size-limited, validated on the server, protected by a honeypot, and checked for same-origin browser submissions.
- Inquiry records and private outbound-message history contain personal contact details, message content, and administrator identity. Restrict database access, define a retention period that fits your privacy obligations, and remove records when they are no longer needed.
- Do not publish real testimonials, statistics, portraits, or organization logos without verification and permission.

## Content and authentic assets

See [`ASSETS_CHECKLIST.md`](./ASSETS_CHECKLIST.md) for the exact file paths used for portraits, workshop photography, verified metrics, testimonials, and social links.

## Quality gates

Every pull request and push to `main` runs:

1. `npm ci`
2. `npm run lint`
3. `npm run typecheck`
4. `npm run build`

