-- Main tables from section 3 of docs/02-system-design.md.
-- Every table is locked at the end of this file. Later migrations open only what is needed.

-- ---------------------------------------------------------------------------
-- Allowed values
-- ---------------------------------------------------------------------------

create type public.organization_type as enum ('donor', 'recipient');
create type public.organization_status as enum ('pending', 'approved', 'rejected', 'suspended');
create type public.review_decision as enum ('approved', 'rejected');
create type public.eligibility_check as enum ('irs_search', 'church', 'sponsored_program', 'other');
create type public.membership_role as enum ('staff', 'volunteer');
-- not_requested: an invited volunteer, who can drive only for the inviting organization.
create type public.driver_status as enum ('not_requested', 'pending', 'approved', 'rejected', 'suspended');
create type public.food_type as enum ('shelf_stable', 'whole_produce', 'packaged_bread');
create type public.donation_size as enum ('small', 'medium', 'large');
create type public.donation_status as enum (
  'posted', 'accepted', 'driver_assigned', 'picked_up', 'delivered', 'canceled', 'expired'
);
-- closed: another recipient accepted first, or the donation was canceled.
create type public.offer_status as enum ('open', 'accepted', 'declined', 'expired', 'closed');
create type public.pickup_method as enum ('staff', 'driver', 'donor_drop_off');
create type public.pickup_drivers as enum ('own_volunteers', 'any_approved');
create type public.problem_type as enum (
  'unusable_food', 'missed_delivery', 'business_closed', 'missing_food', 'other'
);
create type public.notification_channel as enum ('push', 'email', 'in_app');
create type public.notification_status as enum ('waiting', 'sent', 'failed');

-- ---------------------------------------------------------------------------
-- People and organizations
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  type public.organization_type not null,
  name text not null,
  general_area text not null,
  time_zone text not null,
  approval_status public.organization_status not null default 'pending',
  created_at timestamptz not null default now()
);
comment on column public.organizations.general_area is
  'Neighborhood or city that others may see. Never a street address or map point.';
comment on column public.organizations.time_zone is 'For example America/Los_Angeles.';

create table public.organization_contacts (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  address text not null,
  map_location extensions.geography (point, 4326),
  contact_name text not null,
  phone text not null,
  instructions text
);
comment on table public.organization_contacts is
  'Private. Kept apart from organizations because access rules hide whole rows, not single fields.';
comment on column public.organization_contacts.map_location is
  'Exact point, so as private as the address. Empty until the address is found on the map.';

create table public.organization_reviews (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  eligibility_proof text,
  checked_by_method public.eligibility_check,
  decision public.review_decision,
  reason text,
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint decision_has_date check ((decision is null) = (reviewed_at is null)),
  constraint rejection_has_reason check (
    decision is distinct from 'rejected' or nullif(trim(reason), '') is not null
  )
);
comment on table public.organization_reviews is
  'Private. One row per request for approval, so an organization can apply again.';

create table public.recipient_settings (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  travel_radius_miles numeric(5, 1) not null check (travel_radius_miles > 0),
  weekly_capacity_lb integer not null check (weekly_capacity_lb >= 0),
  accepted_foods public.food_type[] not null default '{}',
  top_needs public.food_type[] not null default '{}',
  paused boolean not null default false,
  constraint top_needs_are_accepted check (top_needs <@ accepted_foods)
);

create table public.organization_hours (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  opens_at time not null,
  closes_at time not null,
  constraint closes_after_opening check (closes_at > opens_at),
  unique (organization_id, weekday, opens_at)
);
comment on table public.organization_hours is
  'Usual pickup hours for donors and receiving hours for recipients, in the organization''s time zone.';
comment on column public.organization_hours.weekday is '0 is Sunday, 6 is Saturday.';

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  role public.membership_role not null,
  created_at timestamptz not null default now(),
  ended_at timestamptz
);
create unique index memberships_one_active
  on public.memberships (profile_id, organization_id) where ended_at is null;
create index memberships_organization_id on public.memberships (organization_id);

create table public.drivers (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  area text,
  map_location extensions.geography (point, 4326),
  travel_radius_miles numeric(5, 1) check (travel_radius_miles > 0),
  vehicle_type text,
  availability text,
  requirements_confirmed_at timestamptz not null,
  approval_status public.driver_status not null,
  created_at timestamptz not null default now(),
  constraint new_drivers_give_details check (
    approval_status not in ('pending', 'approved')
    or (area is not null and vehicle_type is not null and availability is not null)
  )
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  code_hash text not null unique,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz
);
comment on column public.invitations.code_hash is 'Scrambled copy only. Never store the link code itself.';
create index invitations_organization_id on public.invitations (organization_id);

-- ---------------------------------------------------------------------------
-- A donation's life
-- ---------------------------------------------------------------------------

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid not null references public.organizations (id),
  food_type public.food_type not null,
  size public.donation_size not null,
  max_weight_lb integer not null generated always as (
    case size when 'small' then 25 when 'medium' then 75 when 'large' then 200 end
  ) stored,
  use_by_date date not null,
  pickup_starts_at timestamptz not null,
  pickup_ends_at timestamptz not null,
  drop_off_possible boolean not null default false,
  notes text,
  photo_path text,
  safety_confirmed_at timestamptz not null,
  status public.donation_status not null default 'posted',
  accepted_by uuid references public.organizations (id),
  created_at timestamptz not null default now(),
  constraint pickup_ends_after_start check (pickup_ends_at > pickup_starts_at),
  constraint accepted_by_matches_status check (
    case
      when status = 'posted' then accepted_by is null
      when status in ('accepted', 'driver_assigned', 'picked_up', 'delivered') then accepted_by is not null
      else true
    end
  )
);
create index donations_donor_id on public.donations (donor_id);
create index donations_accepted_by on public.donations (accepted_by);
create index donations_unfinished on public.donations (pickup_ends_at)
  where status in ('posted', 'accepted', 'driver_assigned');

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  donation_id uuid not null references public.donations (id) on delete cascade,
  recipient_id uuid not null references public.organizations (id),
  round integer not null check (round > 0),
  score numeric(4, 1) not null check (score between 0 and 100),
  status public.offer_status not null default 'open',
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (donation_id, recipient_id)
);
create index offers_recipient_id on public.offers (recipient_id);
create index offers_open_by_expiry on public.offers (expires_at) where status = 'open';

create table public.capacity_holds (
  id uuid primary key default gen_random_uuid(),
  donation_id uuid not null references public.donations (id) on delete cascade,
  recipient_id uuid not null references public.organizations (id),
  week_start date not null,
  held_lb integer not null check (held_lb > 0),
  received_lb integer check (received_lb >= 0),
  created_at timestamptz not null default now(),
  released_at timestamptz,
  constraint week_starts_monday check (extract(isodow from week_start) = 1),
  constraint released_or_received check (released_at is null or received_lb is null)
);
create unique index capacity_holds_one_active
  on public.capacity_holds (donation_id) where released_at is null;
create index capacity_holds_room
  on public.capacity_holds (recipient_id, week_start) where released_at is null;

create table public.pickups (
  id uuid primary key default gen_random_uuid(),
  donation_id uuid not null references public.donations (id) on delete cascade,
  recipient_id uuid not null references public.organizations (id),
  method public.pickup_method not null,
  open_to public.pickup_drivers,
  driver_id uuid references public.drivers (profile_id),
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  picked_up_at timestamptz,
  dropped_off_at timestamptz,
  canceled_at timestamptz,
  constraint open_to_drivers_only check ((method = 'driver') = (open_to is not null)),
  constraint driver_trips_only check (method = 'driver' or driver_id is null),
  constraint claim_has_driver check ((driver_id is null) = (claimed_at is null)),
  constraint claimed_before_pickup check (
    method <> 'driver' or picked_up_at is null or driver_id is not null
  ),
  constraint picked_up_before_drop_off check (
    method = 'donor_drop_off' or dropped_off_at is null or picked_up_at is not null
  )
);
create unique index pickups_one_active
  on public.pickups (donation_id) where canceled_at is null;
create index pickups_driver_id on public.pickups (driver_id);
create index pickups_recipient_id on public.pickups (recipient_id);

create table public.problem_reports (
  id uuid primary key default gen_random_uuid(),
  donation_id uuid not null references public.donations (id) on delete cascade,
  reporter_id uuid references public.profiles (id) on delete set null,
  type public.problem_type not null,
  notes text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index problem_reports_donation_id on public.problem_reports (donation_id);

create table public.status_events (
  id bigint generated always as identity primary key,
  donation_id uuid not null references public.donations (id) on delete cascade,
  old_status public.donation_status,
  new_status public.donation_status not null,
  changed_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
comment on column public.status_events.changed_by is 'Empty when the scheduled job made the change.';
create index status_events_donation_id on public.status_events (donation_id);

-- ---------------------------------------------------------------------------
-- Alerts
-- ---------------------------------------------------------------------------

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  message text not null,
  channel public.notification_channel not null,
  status public.notification_status not null default 'waiting',
  attempts smallint not null default 0 check (attempts between 0 and 5),
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index notifications_profile_id on public.notifications (profile_id);
create index notifications_waiting on public.notifications (created_at) where status = 'waiting';

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  endpoint text not null unique,
  p256dh_key text not null,
  auth_key text not null,
  created_at timestamptz not null default now()
);
create index push_subscriptions_profile_id on public.push_subscriptions (profile_id);

-- ---------------------------------------------------------------------------
-- Block all access by default
--
-- Two locks: row level security with no rules lets no rows through, and
-- removing permissions means the website's roles can't reach the tables at all.
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_contacts enable row level security;
alter table public.organization_reviews enable row level security;
alter table public.recipient_settings enable row level security;
alter table public.organization_hours enable row level security;
alter table public.memberships enable row level security;
alter table public.drivers enable row level security;
alter table public.invitations enable row level security;
alter table public.donations enable row level security;
alter table public.offers enable row level security;
alter table public.capacity_holds enable row level security;
alter table public.pickups enable row level security;
alter table public.problem_reports enable row level security;
alter table public.status_events enable row level security;
alter table public.notifications enable row level security;
alter table public.push_subscriptions enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

-- The same for tables added by later migrations.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
