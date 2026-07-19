create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  email text not null unique,
  role public.user_role not null default 'student',
  full_name text,
  avatar_url text,
  batch_year int,
  department_id uuid references public.departments(id),
  industry_id uuid references public.industries(id),
  current_company text,
  job_title text,
  location_city text,
  location_country text,
  bio text,
  skills text[] not null default '{}',
  phone text,
  linkedin_url text,
  show_email boolean not null default false,
  show_phone boolean not null default false,
  show_location boolean not null default true,
  show_company boolean not null default true,
  show_job_title boolean not null default true,
  referral_helped_count int not null default 0,
  is_claimed boolean not null default false,
  onboarding_completed boolean not null default false,
  search_vector tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(full_name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(current_company, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(job_title, '')), 'B')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_role_idx on public.profiles (role);
create index profiles_department_idx on public.profiles (department_id);
create index profiles_batch_year_idx on public.profiles (batch_year);
create index profiles_skills_idx on public.profiles using gin (skills);
create index profiles_search_vector_idx on public.profiles using gin (search_vector);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Resolves the caller's own profile row regardless of RLS (security definer),
-- since profiles.id is independent from auth.users.id in this design.
create or replace function public.current_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.profiles where auth_user_id = auth.uid();
$$;

-- Also treats the service-role key (used by the admin CSV import Server Action)
-- as admin. Service role already bypasses RLS at the Postgres level, but the
-- BEFORE UPDATE guard trigger below fires regardless of RLS, so without this
-- it would see auth.uid() as null and wrongly treat service-role writes as an
-- unprivileged self-service edit.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce(auth.role(), '') = 'service_role'
    or exists (
      select 1 from public.profiles
      where auth_user_id = auth.uid() and role = 'admin'
    );
$$;

alter table public.profiles enable row level security;

create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using (auth_user_id = auth.uid() or public.is_admin());

create policy "profiles_update_own_or_admin" on public.profiles
  for update to authenticated
  using (auth_user_id = auth.uid() or public.is_admin())
  with check (auth_user_id = auth.uid() or public.is_admin());

-- No INSERT policy: rows are only ever created by handle_new_user() (security definer
-- trigger, 0009) or the admin-import Server Action (service-role client, bypasses RLS).

-- Prevent self-service edits to sensitive columns; admins are exempt.
-- `role` is only settable by the user while onboarding_completed is still
-- false (the one-time onboarding step where they pick student vs alumni).
-- Once onboarding_completed flips to true it can never be reverted to false
-- by a non-admin, which permanently locks `role` from that point on -- this
-- closes the loophole of un-completing onboarding to re-open the role field.
create or replace function public.guard_profile_protected_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if old.onboarding_completed then
    new.role := old.role;
    new.onboarding_completed := true;
  end if;

  new.is_claimed := old.is_claimed;
  new.referral_helped_count := old.referral_helped_count;
  new.auth_user_id := old.auth_user_id;
  new.email := old.email;
  return new;
end;
$$;

create trigger profiles_guard_protected_columns
before update on public.profiles
for each row execute function public.guard_profile_protected_columns();

-- Admin write access to lookup tables, now that is_admin() exists.
create policy "departments_admin_write" on public.departments
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "industries_admin_write" on public.industries
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());
