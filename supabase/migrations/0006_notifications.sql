create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link_url text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index notifications_user_unread_idx on public.notifications (user_id, is_read);

alter table public.notifications enable row level security;

create policy "notifications_select_own" on public.notifications
  for select to authenticated
  using (user_id = public.current_profile_id());

create policy "notifications_update_own" on public.notifications
  for update to authenticated
  using (user_id = public.current_profile_id())
  with check (user_id = public.current_profile_id());

-- Notifications are only ever created by these triggers, never app-layer writes.
create or replace function public.notify_referral_requested()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (user_id, type, title, body, link_url)
  values (
    new.alumni_id,
    'referral_requested',
    'New referral request',
    'A student requested a referral for ' || new.job_title_snapshot || ' at ' || new.company_snapshot,
    '/referrals'
  );
  return new;
end;
$$;

create trigger referral_requests_notify_alumni
after insert on public.referral_requests
for each row execute function public.notify_referral_requested();

create or replace function public.notify_referral_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_title text;
  v_body text;
begin
  if new.status = old.status then
    return new;
  end if;

  v_title := case new.status
    when 'approved' then 'Referral approved'
    when 'rejected' then 'Referral declined'
    when 'hired' then 'Marked as hired'
    else 'Referral update'
  end;

  v_body := case new.status
    when 'approved' then 'Your referral request for ' || new.job_title_snapshot || ' was approved.'
    when 'rejected' then 'Your referral request for ' || new.job_title_snapshot || ' was declined.'
    when 'hired' then 'Congrats! You were marked as hired for ' || new.job_title_snapshot || '.'
    else null
  end;

  insert into public.notifications (user_id, type, title, body, link_url)
  values (new.student_id, 'referral_' || new.status::text, v_title, v_body, '/referrals');

  return new;
end;
$$;

create trigger referral_requests_notify_student
after update on public.referral_requests
for each row
when (old.status is distinct from new.status)
execute function public.notify_referral_status_change();
