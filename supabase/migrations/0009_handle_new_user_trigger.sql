-- Links a self-signup to a matching admin-imported (unclaimed) profile by email,
-- or creates a fresh profile if no such row exists. Security definer so it can
-- write to profiles despite there being no client-facing INSERT policy.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing_id uuid;
begin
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
    insert into public.profiles (auth_user_id, email, role, is_claimed)
    values (new.id, new.email, 'student', true);
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
