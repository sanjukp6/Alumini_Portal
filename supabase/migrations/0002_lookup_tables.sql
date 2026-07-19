create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  code text,
  created_at timestamptz not null default now()
);

create table public.industries (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

alter table public.departments enable row level security;
alter table public.industries enable row level security;

create policy "departments_select_authenticated" on public.departments
  for select to authenticated using (true);

create policy "industries_select_authenticated" on public.industries
  for select to authenticated using (true);

-- Admin write policies are added in 0003_profiles.sql once public.is_admin() exists.
