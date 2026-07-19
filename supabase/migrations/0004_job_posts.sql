create table public.job_posts (
  id uuid primary key default gen_random_uuid(),
  posted_by uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  company text not null,
  opportunity_type public.opportunity_type not null,
  description text not null,
  required_skills text[] not null default '{}',
  location text,
  is_remote boolean not null default false,
  salary_min numeric,
  salary_max numeric,
  salary_currency text not null default 'USD',
  is_unpaid boolean not null default false,
  application_deadline date,
  apply_link text,
  target_departments uuid[] not null default '{}',
  target_batch_year_min int,
  target_batch_year_max int,
  status public.job_post_status not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index job_posts_status_idx on public.job_posts (status);
create index job_posts_posted_by_idx on public.job_posts (posted_by);
create index job_posts_target_departments_idx on public.job_posts using gin (target_departments);
create index job_posts_required_skills_idx on public.job_posts using gin (required_skills);

create trigger job_posts_set_updated_at
before update on public.job_posts
for each row execute function public.set_updated_at();

alter table public.job_posts enable row level security;

create policy "job_posts_select_published_or_owner_or_admin" on public.job_posts
  for select to authenticated
  using (
    status = 'published'
    or posted_by = public.current_profile_id()
    or public.is_admin()
  );

create policy "job_posts_insert_alumni_or_admin" on public.job_posts
  for insert to authenticated
  with check (
    posted_by = public.current_profile_id()
    and exists (
      select 1 from public.profiles p
      where p.id = public.current_profile_id() and p.role in ('alumni', 'admin')
    )
  );

create policy "job_posts_update_owner_or_admin" on public.job_posts
  for update to authenticated
  using (posted_by = public.current_profile_id() or public.is_admin())
  with check (posted_by = public.current_profile_id() or public.is_admin());

create policy "job_posts_delete_owner_or_admin" on public.job_posts
  for delete to authenticated
  using (posted_by = public.current_profile_id() or public.is_admin());
