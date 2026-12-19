# Yehia Mohammed — Personal Brand & AI in Education Platform

A bilingual personal platform built around one idea: make practical AI education easier to discover, understand, and bring into real learning environments.

The platform brings together Yehia Mohammed's work as an **AI in Education Trainer**, a learning resource library, training pathways, selected projects, and a private workspace for handling institutional and individual inquiries.

<p align="center">
  <a href="https://yehiaofficial0.vercel.app"><strong>Visit the live platform →</strong></a>
  <br />
  <sub>Arabic-first · English-ready · RTL / LTR · Built with Next.js</sub>
</p>

<p align="center">
  <a href="https://github.com/yehia-official/yehiaofficial0/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/yehia-official/yehiaofficial0/actions/workflows/ci.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/yehia-official/yehiaofficial0/actions/workflows/codeql.yml"><img alt="CodeQL" src="https://github.com/yehia-official/yehiaofficial0/actions/workflows/codeql.yml/badge.svg?branch=main" /></a>
  <a href="./LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-green.svg" /></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript&logoColor=white" /></a>
  <a href="https://nextjs.org/"><img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white" /></a>
</p>

<p align="center">
  <a href="#what-the-platform-includes">Features</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#security-and-privacy">Security</a> ·
  <a href="#license">License</a>
</p>

---

## What the platform includes

This is more than a static portfolio. It combines public-facing educational content with the operational workflows needed to receive, manage, and respond to real inquiries.

### Public experience

| Area | What it does |
|---|---|
| **Personal profile** | Presents Yehia's work, background, selected projects, and educational focus. |
| **Audience journeys** | Gives students, educators, and institutions relevant entry points. |
| **Training catalogue** | Describes workshop concepts through audience, level, delivery format, outcomes, and topics. |
| **Learning library** | Offers searchable educational guides, category filters, reusable prompt templates, and sharing. |
| **Project portfolio** | Showcases selected software and GenAI projects without presenting unverified claims as facts. |
| **Contact and inquiries** | Collects structured requests from individuals and educational organizations. |

### Private operations workspace

The admin workspace at \`/admin\` supports the work behind the public experience:

- **Inquiry CRM:** search, filters, workflow status, priority, internal notes, and audit events.
- **Follow-up pipeline:** schedule the next customer touchpoint, track overdue and upcoming follow-ups, complete or reschedule reminders, and keep a per-inquiry history.
- **Access control:** Supabase Auth sign-in restricted to an explicit administrator email allowlist.
- **Customer communication:** bilingual Arabic and English replies, editable response templates, and a private message timeline per inquiry.
- **Reliable sending:** stable Resend idempotency keys for retries and clear handling of uncertain provider responses.
- **Operations:** filtered CSV export and email notifications when the relevant provider configuration is present.

A message marked \`sent\` means that Resend accepted the send request. It is not a guarantee that the message reached the recipient's inbox.

## Architecture

The application keeps privileged operations on the server. The browser does not receive Supabase secret credentials or choose the recipient address for CRM replies.

\`\`\`mermaid
flowchart TB
    Visitor["Public visitor"] --> Web["Next.js App Router"]
    Admin["Allowlisted administrator"] --> Web

    Web --> Public["Localized pages · learning library · portfolio"]
    Web --> Forms["Validated inquiry routes"]
    Web --> Workspace["Private CRM workspace"]

    Forms --> Store[("Supabase Postgres")]
    Workspace --> Auth["Supabase Auth"]
    Workspace --> CRM["Authenticated server routes"]
    CRM --> Store
    CRM --> Mail["Resend API"]

    CI["GitHub Actions · CI"] -.-> Web
    Scan["CodeQL analysis"] -.-> Web
\`\`\`

### Technology

| Layer | Technology |
|---|---|
| Application | Next.js 16 App Router, React 19, TypeScript |
| Internationalization | next-intl |
| UI and motion | Tailwind CSS 4, Framer Motion, Lucide |
| Validation | Zod |
| Inquiry persistence | Supabase Postgres through the server-side Data REST API and restricted RPC functions |
| Authentication | Supabase Auth |
| Email | Resend (optional) |
| Quality and security automation | ESLint, TypeScript, GitHub Actions, npm audit, CodeQL, Dependabot |

The inquiry backend uses native server-side \`fetch\` and Supabase REST/RPC endpoints. It does not add a database client dependency to the browser bundle.

## Getting started

### Requirements

- Node.js **26.x** (matches the repository's \`engines\` setting and CI configuration).
- npm.
- A Supabase project for persistent inquiry storage and the private CRM.
- A Resend account only when email notifications or outbound CRM replies are needed.

### 1. Install dependencies

\`\`\`bash
npm ci
\`\`\`

Create your local environment file:

\`\`\`bash
cp .env.example .env
\`\`\`

On Windows PowerShell:

\`\`\`powershell
Copy-Item .env.example .env
\`\`\`

### 2. Configure environment variables

Set the values in \`.env\` for local development and in the deployment provider for production.

| Variable | Required | Purpose |
|---|---:|---|
| \`NEXT_PUBLIC_SITE_URL\` | Yes | Canonical site URL used for metadata, canonical links, sitemap, and Open Graph. |
| \`SUPABASE_URL\` | Yes | Supabase project API URL. |
| \`SUPABASE_SECRET_KEY\` | Yes | Server-only key for privileged database operations. Never expose it to client code. |
| \`SUPABASE_PUBLISHABLE_KEY\` | Yes | Used by the application only in server-side Supabase Auth requests. |
| \`ADMIN_EMAILS\` | Yes for CRM | Comma-separated allowlist of verified administrator email addresses. |
| \`RATE_LIMIT_HASH_SECRET\` | No | Dedicated HMAC secret for rate-limit identifiers. When omitted, the application derives the HMAC key from the Supabase Secret API key. |
| \`RESEND_API_KEY\` | No | Enables Resend-backed email. |
| \`CONTACT_EMAIL\` | For inquiry notifications | Receives new-inquiry alerts; it is optional as the reply-to address for CRM replies. |
| \`RESEND_FROM_EMAIL\` | When email is enabled | Sender address on a domain verified with Resend. |

Keep every secret out of source control. Do not prefix privileged keys with \`NEXT_PUBLIC_\`, commit a real \`.env\` file, or paste credentials into issues or pull requests.

### 3. Set up Supabase

Apply the SQL migrations in this exact order using the Supabase SQL Editor or the Supabase CLI:

1. [\`20261219000000_create_inquiries.sql\`](./supabase/migrations/20261219000000_create_inquiries.sql) — durable inquiry storage and shared public-form rate limiting.
2. [\`20261219010000_create_admin_crm.sql\`](./supabase/migrations/20261219010000_create_admin_crm.sql) — CRM workflow fields, internal notes, audit events, admin-login rate limiting, and server-only RPC functions.
3. [\`20261219020000_create_admin_messaging.sql\`](./supabase/migrations/20261219020000_create_admin_messaging.sql) — private outbound-message history and service-role-only RPC functions for message preparation, provider-result recording, and history retrieval.
4. [\`20261219030000_create_admin_follow_ups.sql\`](./supabase/migrations/20261219030000_create_admin_follow_ups.sql) — private follow-up scheduling, rescheduling history, completion tracking, and overdue / next-24-hour CRM indicators.

When the Supabase CLI is linked to the intended project, the migrations can be applied with:

\`\`\`bash
supabase db push
\`\`\`

#### Create the first administrator

1. Create the administrator account manually in Supabase Auth and confirm its email.
2. Add the exact verified email address to \`ADMIN_EMAILS\`.
3. Disable public sign-ups in Supabase Auth.
4. Deploy the required environment variables and all four migrations before sharing the admin URL.

Do not create a public admin-registration route. The CRM accepts only authenticated users whose email addresses are in the configured allowlist.

### 4. Configure email (optional)

To enable new-inquiry notifications, configure \`RESEND_API_KEY\`, \`CONTACT_EMAIL\`, and a verified \`RESEND_FROM_EMAIL\`.

To enable outbound CRM replies, configure \`RESEND_API_KEY\` and \`RESEND_FROM_EMAIL\`. \`CONTACT_EMAIL\` is optional for replies and is used as the reply-to address when valid.

Email is a notification channel, not the system of record. An inquiry is considered received only after its database insert succeeds. If email is unavailable or fails, the stored inquiry remains available in the CRM.

### 5. Run locally

\`\`\`bash
npm run dev
\`\`\`

The public pages can be explored locally. Persistent inquiry handling and the private CRM require the Supabase setup above.

## Security and privacy

Security controls are part of the application design, not a substitute for careful deployment and operational practices.

- **Server-only credentials:** the Supabase Secret API key is used only in server-side code.
- **Restricted administrator access:** Supabase Auth sessions are verified on the server, and access is limited by \`ADMIN_EMAILS\`.
- **Private data operations:** CRM records, outbound-message history, and follow-up schedules are accessed through authenticated server routes and restricted database RPC functions. Direct access to private messaging and follow-up tables is revoked.
- **Auditable follow-ups:** each inquiry has at most one active scheduled follow-up. Rescheduling preserves the previous entry as history, while completion records the administrator and timestamp.
- **Request validation:** server routes validate incoming data, enforce payload limits, and use same-origin checks where applicable.
- **Abuse controls:** public form submissions use a honeypot and shared Postgres-backed rate limiting. Raw client IP addresses are not stored; a keyed HMAC is used for rate-limit identifiers.
- **Safer email retries:** outbound replies use stable provider idempotency keys. Uncertain outcomes are represented explicitly rather than silently treated as successful delivery.
- **Data minimization:** inquiry, message, and follow-up records contain personal contact details, message content, scheduled dates, internal notes, and administrator identity. Restrict access, define a retention period appropriate to your obligations, and remove records when they are no longer needed.

Read the [Security Policy](./SECURITY.md) for vulnerability reporting instructions. The privacy notice in the application is informational and should receive a jurisdiction-specific legal review before production use.

## Content authenticity and assets

The platform is designed not to fabricate personal achievements, testimonials, event photography, or institutional affiliations. Before publishing personal or social-proof content, verify the details and obtain permission where needed.

See [ASSETS_CHECKLIST.md](./ASSETS_CHECKLIST.md) for the exact asset paths and content fields used for portraits, workshop photography, metrics, testimonials, and social links.

## Quality checks and automation

Run the local checks before submitting a change:

\`\`\`bash
npm run lint
npm run typecheck
npm run build
\`\`\`

GitHub Actions runs the following checks on pull requests targeting \`main\` and pushes to \`main\`:

1. Install the locked dependencies with \`npm ci\`.
2. Generate an npm audit report and block builds with high or critical dependency advisories.
3. Run ESLint.
4. Run TypeScript type checking.
5. Build the production application.

CodeQL analyzes JavaScript and TypeScript on pushes, pull requests, and a weekly schedule. Dependabot checks npm packages and GitHub Actions dependencies weekly.

## Production deployment

1. Import the repository into Vercel or another compatible Next.js hosting provider.
2. Configure the production environment variables listed above.
3. Apply all four Supabase migrations before enabling inquiry forms or the CRM.
4. Create an email-confirmed administrator, add the address to \`ADMIN_EMAILS\`, and disable public sign-ups.
5. Configure Resend and verify the sender domain if email functionality is required.
6. Deploy and submit a test contact request and an institutional inquiry.
7. Sign in at \`/admin\`, verify that an unapproved account is rejected, update a test inquiry, schedule and complete a test follow-up, send a reply to an address you control, confirm both histories, and test CSV export.
8. Verify inbox delivery using the provider's delivery logs. A successful API response alone confirms provider acceptance, not inbox delivery.

The public forms remain unavailable until durable storage is configured. The CRM remains unavailable until Supabase Auth, the administrator allowlist, the server-side secret key, and all database migrations are configured.

## License

The original software source code in this repository is released under the [MIT License](./LICENSE).

The MIT license does not automatically grant rights to personal photographs, names and likenesses, logos, trademarks, testimonials, third-party materials, or other content that may be subject to separate rights or permissions. Those materials remain with their respective rights holders unless explicitly stated otherwise.

## Security reporting

Please do not report vulnerabilities in public issues. Follow the private reporting process in [SECURITY.md](./SECURITY.md).

---

<p align="center">
  Built by <a href="https://github.com/yehia-official">Yehia Mohammed</a>
</p>
