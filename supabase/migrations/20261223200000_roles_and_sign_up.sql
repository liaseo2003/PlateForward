-- One role per login, and a profile created at sign-up.
-- See sections 3 and 8 of docs/02-system-design.md.

-- ---------------------------------------------------------------------------
-- One role per login
-- ---------------------------------------------------------------------------

create type public.account_role as enum ('donor', 'recipient', 'driver', 'admin');

-- Nobody has signed up yet, so no existing profile needs a role.
alter table public.profiles add column role public.account_role not null;
comment on column public.profiles.role is
  'Chosen at sign-up. People can''t change it themselves.';

alter table public.profiles drop column is_admin;

-- ---------------------------------------------------------------------------
-- Create a profile when someone signs up
--
-- The name and role come from the browser, so anyone could send anything. Only
-- donor and recipient are accepted. An error here also cancels the sign-up, so
-- there is never a login without a profile.
-- ---------------------------------------------------------------------------

create function public.create_profile_at_sign_up()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  chosen_name text := btrim(coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  chosen_role text := coalesce(new.raw_user_meta_data ->> 'role', '');
begin
  if chosen_role not in ('donor', 'recipient') then
    raise exception 'Choose donor or recipient';
  end if;
  if chosen_name = '' or length(chosen_name) > 100 then
    raise exception 'Enter a name of 100 characters or fewer';
  end if;

  insert into public.profiles (id, full_name, role)
  values (new.id, chosen_name, chosen_role::public.account_role);
  return new;
end;
$$;

-- Only the trigger below runs this.
revoke all on function public.create_profile_at_sign_up() from public, anon, authenticated;

create trigger create_profile_at_sign_up
  after insert on auth.users
  for each row execute function public.create_profile_at_sign_up();

-- ---------------------------------------------------------------------------
-- People can read their own profile, and nothing else
--
-- Reading only. No one can change a profile, including its role, from the site.
-- ---------------------------------------------------------------------------

grant select on public.profiles to authenticated;

create policy "People can read their own profile"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));
