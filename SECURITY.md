# Security Policy

The security of this platform matters because it handles contact submissions, personal information, administrator sessions, and private customer communications.

## Supported versions

| Version | Security updates |
|---|---|
| Latest code on `main` | Supported |
| Older commits, snapshots, and forks | Not guaranteed |

There are no separate long-term support branches. Please verify a finding against the latest code on `main` before reporting it.

## Scope

Security reports are welcome for vulnerabilities in components maintained in this repository, including:

- Public contact and institutional inquiry flows.
- Admin authentication, session handling, authorization, and CRM routes.
- Database access controls, migrations, and server-side RPC functions.
- Outbound email handling and message-history workflows.
- Follow-up scheduling, rescheduling, completion, and private CRM history.
- Automated notification outbox processing, cron-worker authorization, retry state, and GitHub Actions scheduling.
- Application dependencies or GitHub Actions workflows where a practical impact on this project can be demonstrated.

Issues belonging solely to Supabase, Resend, Vercel, GitHub, or another third-party service should be reported to that provider as well. A third-party issue is in scope here only when this project introduces a separate, demonstrable vulnerability.

## Reporting a vulnerability

**Please do not open a public GitHub issue or pull request for an undisclosed vulnerability.**

Use the repository's private vulnerability reporting channel:

1. Open the repository's **Security** tab.
2. Choose **Report a vulnerability** if GitHub makes private vulnerability reporting available for this repository.
3. Submit the report with enough detail for the maintainer to reproduce and assess the issue.

If that private reporting option is unavailable, contact the maintainer privately through the contact options on the [GitHub profile](https://github.com/yehia-official). Do not publish exploit details while arranging private contact.

A useful report should include, where possible:

- A concise description of the vulnerability and its potential impact.
- The affected route, component, workflow, or commit.
- Reproduction steps and a minimal proof of concept.
- Any required configuration or assumptions.
- Suggested mitigation, if known.

Please redact credentials, access tokens, personal information, real customer messages, and other sensitive data from reports and proof-of-concept material.

## Responsible testing

Please:

- Test only accounts, data, and environments you own or are explicitly authorized to assess.
- Avoid accessing, changing, or deleting another person's data.
- Avoid service disruption, denial-of-service testing, spam, social engineering, or actions that degrade the experience for real users.
- Stop testing and report privately as soon as you confirm a vulnerability.
- Allow the maintainer a reasonable opportunity to investigate and address the issue before public disclosure. Coordinate disclosure timing privately.

Do not include live secrets, session cookies, personal data, or full exploit payloads in a public discussion.

## Response and disclosure

The maintainer will make a reasonable effort to acknowledge valid private reports, investigate the reported behavior, and communicate meaningful updates. Response and remediation times depend on severity, reproducibility, and the work required; no fixed response-time or remediation SLA is promised.

If a report is confirmed, the maintainer will work toward an appropriate fix and coordinate public disclosure with the reporter where practical.

## Security expectations for deployments

Anyone deploying a copy of this project is responsible for:

- Keeping Supabase Secret API keys, Resend API keys, and other credentials in server-side environment variables.
- Disabling public Supabase Auth sign-ups for the admin workspace and maintaining a minimal `ADMIN_EMAILS` allowlist.
- Applying all database migrations and preserving their access-control grants, including the private follow-up and automation outbox tables and service-role-only RPC permissions.
- Keeping `AUTOMATION_CRON_SECRET` server-side in Vercel and in GitHub Actions repository secrets. Use the same high-entropy value in both places, rotate it after suspected exposure, and never place it in client-side variables, source control, URLs, or logs.
- Restricting access to inquiry, message, follow-up, and notification data and defining an appropriate retention policy.
- Keeping dependencies and deployment infrastructure updated.

The repository's security controls reduce risk but do not guarantee that every deployment or third-party integration is secure.
