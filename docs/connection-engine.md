# It Will Work Connection Engine

## Current implementation

- Public-source discovery through Google News RSS queries focused on founders, startups, creator communities, personal growth, leadership, business builders, and podcasts.
- Source-attributed records and simple explainable relevance scoring.
- Supabase tables for leads, discovery runs, outreach drafts, and suppression hashes.
- Private operator console at `/studio/connection-engine`.
- Protected API using a bearer token.
- Draft creation stores an internal message for review. It does not infer a recipient or send email.

## Required Vercel environment variables

- `SUPABASE_URL`: project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only Supabase service-role key. Never prefix with `NEXT_PUBLIC_`.
- `ENGINE_ADMIN_TOKEN`: long random secret for operator and manual discovery API access.

Apply `supabase/migrations/202612120002_connection_engine.sql` in the correct Supabase project before using the operator console.

## Schedule

The included Vercel Cron runs daily at 13:00 UTC. Vercel Hobby plans restrict cron frequency; this is not minute-by-minute continuous discovery. Higher-frequency execution requires a plan and scheduler that support it, or an external scheduler calling the protected endpoint. The endpoint has a 60-second function budget and is not a durable job queue.

## Data and messaging boundaries

- Discovery stores public organizations, creators, publications, communities, events, and source URLs. News results are discovery signals, not verified person profiles.
- Do not scrape personal email addresses or infer sensitive personal attributes.
- A public email address is not automatically consent to marketing.
- Outreach drafts are internal drafts with `consent_basis=not_verified`.
- No automatic send endpoint exists in this implementation.
- Before any email is sent, verify lawful basis, recipient expectations, sender identity, truthful personalization, unsubscribe/suppression handling, and applicable laws and provider terms.
- Keep a suppression record for every opt-out. Never re-import a suppressed address into an active campaign.

## Known gaps before production use

1. Apply the migration and configure environment variables.
2. Add authentication and owner-scoped authorization for multiple operators; current bearer token is a single-operator bootstrap gate.
3. Add a stronger search/enrichment provider (e.g. Apollo) after the user connects an authorized account.
4. Add entity resolution and review because RSS headlines are not always the actual organization name or domain.
5. Add deduplication by canonical domain, source freshness, and an audit trail for human qualification.
6. Add email provider integration only after sender identity, compliance, and opt-in/approved-contact workflows are configured.
7. Run build, typecheck, migration, security, and public access tests before treating the feature as production-ready.
