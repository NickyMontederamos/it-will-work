create extension if not exists pgcrypto;

create table if not exists public.connection_leads (
  id uuid primary key default gen_random_uuid(),
  entity_name text not null,
  entity_type text not null check (entity_type in ('founder','company','creator','community','publication','podcast','organization','event','other')),
  website_url text not null unique,
  source_url text not null,
  source_title text,
  summary text,
  alignment_tags text[] not null default '{}',
  relevance_score integer not null default 0 check (relevance_score between 0 and 100),
  region text,
  status text not null default 'discovered' check (status in ('discovered','qualified','researching','connected','not_relevant','suppressed')),
  contact_email text,
  contact_basis text not null default 'none' check (contact_basis in ('none','opt_in','existing_relationship','public_business_contact_reviewed')),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.connection_outreach_drafts (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.connection_leads(id) on delete cascade,
  channel text not null default 'email' check (channel in ('email','linkedin','community','other')),
  recipient text,
  subject text,
  body text not null,
  personalization_evidence text not null,
  status text not null default 'draft' check (status in ('draft','approved','sent','rejected','cancelled')),
  consent_basis text not null default 'not_verified' check (consent_basis in ('not_verified','opt_in','existing_relationship','public_business_contact_reviewed')),
  approved_at timestamptz,
  sent_at timestamptz,
  external_message_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.connection_suppressions (
  id uuid primary key default gen_random_uuid(),
  email_hash text not null unique,
  reason text not null default 'unsubscribe',
  created_at timestamptz not null default now()
);

create table if not exists public.connection_engine_runs (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  query_label text not null,
  discovered_count integer not null default 0,
  inserted_count integer not null default 0,
  error_count integer not null default 0,
  status text not null default 'running' check (status in ('running','completed','failed')),
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create index if not exists connection_leads_score_idx on public.connection_leads (relevance_score desc, last_seen_at desc);
create index if not exists connection_leads_status_idx on public.connection_leads (status, created_at desc);
create index if not exists connection_drafts_status_idx on public.connection_outreach_drafts (status, created_at desc);

alter table public.connection_leads enable row level security;
alter table public.connection_outreach_drafts enable row level security;
alter table public.connection_suppressions enable row level security;
alter table public.connection_engine_runs enable row level security;

-- No public policies. Only server-side service_role access is allowed until
-- Supabase Auth and owner-scoped policies are explicitly configured.
comment on table public.connection_leads is 'Public organizations, creators, publications and communities with source attribution; not a harvested personal-email database.';
comment on table public.connection_outreach_drafts is 'Human-reviewed drafts. Sending must remain disabled until lawful contact basis and approval are recorded.';