create table public.referral_requests (
  id uuid primary key default gen_random_uuid(),
  job_post_id uuid references public.job_posts(id) on delete set null,
  job_title_snapshot text not null,
  company_snapshot text not null,
  student_id uuid not null references public.profiles(id) on delete cascade,
  alumni_id uuid not null references public.profiles(id) on delete cascade,
  message text,
  resume_url text,
  status public.referral_status not null default 'pending',
  referral_code text unique,
  decision_note text,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Only one outstanding pending request per student per job post.
create unique index referral_requests_one_pending_idx
  on public.referral_requests (job_post_id, student_id)
  where status = 'pending';

create index referral_requests_student_idx on public.referral_requests (student_id);
create index referral_requests_alumni_idx on public.referral_requests (alumni_id);
create index referral_requests_job_post_idx on public.referral_requests (job_post_id);

create trigger referral_requests_set_updated_at
before update on public.referral_requests
for each row execute function public.set_updated_at();

-- Enforces the referral state machine: pending -> approved|rejected, approved -> hired.
-- RLS (below) governs *who* can update a row; this trigger governs *which* transitions
-- are legal, since a row-level policy alone can't inspect the prior status value.
create or replace function public.enforce_referral_transition()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if not (
      (old.status = 'pending' and new.status in ('approved', 'rejected'))
      or (old.status = 'approved' and new.status = 'hired')
    ) then
      raise exception 'Illegal referral status transition: % -> %', old.status, new.status;
    end if;
  end if;

  if new.status = 'approved' and old.status <> 'approved' and new.referral_code is null then
    new.referral_code := upper(substr(md5(gen_random_uuid()::text), 1, 8));
  end if;

  new.decided_at := now();
  return new;
end;
$$;

create trigger referral_requests_enforce_transition
before update on public.referral_requests
for each row
when (old.status is distinct from new.status)
execute function public.enforce_referral_transition();

-- Credits the alumni once a referral is confirmed hired.
create or replace function public.increment_referral_helped_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set referral_helped_count = referral_helped_count + 1
  where id = new.alumni_id;
  return new;
end;
$$;

create trigger referral_requests_increment_helped_count
after update on public.referral_requests
for each row
when (new.status = 'hired' and old.status is distinct from 'hired')
execute function public.increment_referral_helped_count();

alter table public.referral_requests enable row level security;

create policy "referral_requests_select_parties_or_admin" on public.referral_requests
  for select to authenticated
  using (
    student_id = public.current_profile_id()
    or alumni_id = public.current_profile_id()
    or public.is_admin()
  );

create policy "referral_requests_insert_student" on public.referral_requests
  for insert to authenticated
  with check (
    student_id = public.current_profile_id()
    and exists (
      select 1 from public.profiles p
      where p.id = public.current_profile_id() and p.role = 'student'
    )
    and exists (
      select 1 from public.job_posts jp
      where jp.id = job_post_id and jp.status = 'published' and jp.posted_by = alumni_id
    )
  );

create policy "referral_requests_update_alumni_or_admin" on public.referral_requests
  for update to authenticated
  using (alumni_id = public.current_profile_id() or public.is_admin())
  with check (alumni_id = public.current_profile_id() or public.is_admin());
