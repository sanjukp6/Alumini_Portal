-- Fix: handle re-registration when a claimed profile already exists for the email.
-- Previously, the trigger only matched unclaimed profiles (is_claimed = false).
-- If a claimed profile existed, it fell through to INSERT, violating the
-- unique constraint on profiles.email.
--
-- Now: match ANY existing profile with that email (claimed or unclaimed) and
-- just re-link it to the new auth user.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing_id uuid;
begin
  -- First try to find an unclaimed (admin-imported) profile
  select id into v_existing_id
  from public.profiles
  where email = new.email and is_claimed = false
  limit 1;

  if v_existing_id is not null then
    update public.profiles
    set auth_user_id = new.id,
        is_claimed = true
    where id = v_existing_id;
  else
    -- Check if a claimed profile already exists (re-registration)
    select id into v_existing_id
    from public.profiles
    where email = new.email
    limit 1;

    if v_existing_id is not null then
      -- Re-link existing profile to the new auth user
      update public.profiles
      set auth_user_id = new.id
      where id = v_existing_id;
    else
      insert into public.profiles (auth_user_id, email, role, is_claimed)
      values (new.id, new.email, 'student', true);
    end if;
  end if;

  return new;
end;
$$;
