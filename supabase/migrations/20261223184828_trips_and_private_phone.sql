-- Private phone numbers, one active trip per driver, and saved trip miles.
-- See sections 3 and 8 of docs/02-system-design.md.

-- ---------------------------------------------------------------------------
-- Private phone numbers
--
-- Access rules hide whole rows, not single fields. Keeping the number apart
-- lets a recipient still see a driver's name after the number is hidden.
-- ---------------------------------------------------------------------------

create table public.profile_contacts (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  phone text not null
);
comment on table public.profile_contacts is
  'Private. Others can see a driver''s phone only while the trip is active.';

-- Blocked by default, like every other table.
alter table public.profile_contacts enable row level security;
revoke all on public.profile_contacts from anon, authenticated;

-- Keep any numbers already saved.
insert into public.profile_contacts (profile_id, phone)
select id, phone from public.profiles where phone is not null;

alter table public.profiles drop column phone;

-- ---------------------------------------------------------------------------
-- One active trip per driver
--
-- A trip is active from claim until it is dropped off or canceled. Releasing a
-- trip clears driver_id. Two claims at the same moment can't both succeed.
-- ---------------------------------------------------------------------------

create unique index pickups_one_active_trip_per_driver
  on public.pickups (driver_id)
  where driver_id is not null and dropped_off_at is null and canceled_at is null;

-- ---------------------------------------------------------------------------
-- Estimated miles
-- ---------------------------------------------------------------------------

alter table public.pickups
  add column estimated_miles numeric(5, 1) check (estimated_miles >= 0);
comment on column public.pickups.estimated_miles is
  'Straight line from donor to recipient, saved at claim so history stays the same if an address changes.';
