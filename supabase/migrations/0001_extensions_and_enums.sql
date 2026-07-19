-- Extensions
create extension if not exists "pgcrypto";

-- Enums
create type public.user_role as enum ('student', 'alumni', 'admin');
create type public.opportunity_type as enum ('full_time', 'internship', 'freelance', 'hackathon', 'workshop');
create type public.job_post_status as enum ('draft', 'published', 'closed', 'expired');
create type public.referral_status as enum ('pending', 'approved', 'rejected', 'hired');

-- Shared trigger to keep updated_at columns fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
