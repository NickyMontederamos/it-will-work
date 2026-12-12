# It Will Work

**Find Your Ground. Build Your Way Forward.**

It Will Work is an English-language digital publication exploring faith, philosophy, wisdom, clear thinking, and practical human development.

## Editorial pillars

- **The Ground** — faith, identity, values, and first principles.
- **The Thinking Room** — philosophy, reasoning, discernment, and intellectual honesty.
- **The Blueprint** — practical systems, habits, and deliberate growth.
- **The Fire** — courage, discipline, resilience, and meaningful action.
- **The Crossroads** — decisions, relationships, responsibility, and change.

## Product direction

A calm, editorial reading experience with a journal, source transparency, editorial standards, and a governed publishing workflow. The long-term Studio is private and must remain disabled until authentication and row-level security are verified.

## Stack

- Next.js App Router
- React + TypeScript
- Supabase PostgreSQL / Auth (provisioning required)
- Vercel deployment

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Verification

```bash
npm run typecheck
npm test
npm run build
```

## Launch safety

The public site must not collect newsletter addresses until consent, double opt-in, unsubscribe, and delivery are implemented. Never expose a Supabase service-role key in a browser variable. Sample editorial content must be researched, sourced, reviewed, and approved before publication.

See `IMPLEMENTATION-STATUS.md` and `docs/` for implementation boundaries and architecture.
