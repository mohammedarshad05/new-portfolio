-- Run this once in your Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor)

create extension if not exists pgcrypto;

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  external_id text,
  url text unique not null,
  title text not null,
  company text,
  location text,
  remote boolean,
  description text,
  tags text[] not null default '{}',
  contact_email text,
  kind text not null default 'job',
  budget text,
  status text not null default 'new',
  score integer,
  score_reason text,
  posted_at timestamptz,
  discovered_at timestamptz not null default now(),
  scored_at timestamptz,
  applied_at timestamptz
);

create index if not exists jobs_status_score_idx on public.jobs (status, score desc);
create index if not exists jobs_kind_status_idx on public.jobs (kind, status, score desc);
create index if not exists jobs_discovered_idx on public.jobs (discovered_at desc);

-- If upgrading an existing database, run:
-- alter table public.jobs add column if not exists kind text not null default 'job';
-- alter table public.jobs add column if not exists budget text;
-- create index if not exists jobs_kind_status_idx on public.jobs (kind, status, score desc);

create table if not exists public.runs (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  ok boolean,
  found integer not null default 0,
  inserted integer not null default 0,
  errors jsonb not null default '[]'::jsonb
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid unique not null references public.jobs(id) on delete cascade,
  to_email text,
  subject text,
  body text,
  status text not null default 'draft',
  note text,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.emails_sent (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references public.applications(id) on delete set null,
  to_email text not null,
  subject text,
  provider_id text,
  sent_at timestamptz not null default now()
);

-- Lock down all tables from public browser access (your Cloudflare backend uses service_role, which bypasses RLS)
alter table public.jobs enable row level security;
alter table public.runs enable row level security;
alter table public.applications enable row level security;
alter table public.emails_sent enable row level security;

-- Grant backend service_role full access to public schema tables
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
