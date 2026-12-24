-- Hiring application system (additive). New hiring_* tables only; no existing
-- table is altered. All access goes through server code using the service
-- role; anon/authenticated roles have no grants, and RLS is enabled with no
-- policies, so the public cannot read or write any row directly.
begin;

create table public.hiring_staff_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  display_name text not null,
  role text not null check (role in ('admin', 'pipeline_admin', 'schedule_report', 'lane_head')),
  lane text check (lane in ('sdr', 'installer_content', 'ambassador_field')),
  owner_head text check (owner_head in ('Wade', 'McCloud', 'Miller', 'Stewart', 'Hurst')),
  notify_mode text not null default 'instant' check (notify_mode in ('instant', 'digest', 'off')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (role <> 'lane_head' or lane is not null)
);

create table public.hiring_confirmation_counters (
  year int primary key,
  last_value int not null default 0
);

create table public.hiring_applications (
  id uuid primary key default gen_random_uuid(),
  confirmation_number text unique check (confirmation_number ~ '^TE-[0-9]{4}-[0-9]{4,}$'),
  status text not null default 'interest' check (status in (
    'interest', 'applied', 'screening', 'interview', 'bench',
    'campaign_ready', 'assigned', 'not_now', 'unresponsive'
  )),
  source text not null default 'direct',
  source_history jsonb not null default '[]'::jsonb,
  kiosk boolean not null default false,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  completed boolean not null default false,
  consent_at timestamptz,
  consent_version text,
  owner_head text check (owner_head in ('Wade', 'McCloud', 'Miller', 'Stewart', 'Hurst')),
  next_step text,
  next_step_date date,
  duplicate_of uuid references public.hiring_applications(id) on delete set null,
  possible_duplicate boolean not null default false,
  legal_name text,
  preferred_name text,
  mobile text check (mobile is null or mobile ~ '^[0-9]{10}$'),
  text_ok boolean,
  email text check (email is null or email = lower(email)),
  city text,
  zip text,
  roles text[] not null default '{}',
  availability jsonb not null default '{}'::jsonb,
  earliest_start date,
  transportation boolean,
  referral_source text,
  referral_detail text,
  why_think_easy text,
  supplements jsonb not null default '{}'::jsonb,
  notes text,
  hubspot_synced_at timestamptz,
  resume_token_hash text unique,
  resume_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index hiring_applications_mobile_idx on public.hiring_applications (mobile);
create index hiring_applications_email_idx on public.hiring_applications (email);
create index hiring_applications_status_idx on public.hiring_applications (status);
create index hiring_applications_source_idx on public.hiring_applications (source);
create index hiring_applications_submitted_idx on public.hiring_applications (submitted_at desc);

create table public.hiring_application_events (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.hiring_applications(id) on delete cascade,
  event_type text not null check (event_type in (
    'started', 'submitted', 'stage_change', 'note', 'assignment', 'notification_sent',
    'duplicate_flagged', 'merged', 'resume_link_sent', 'booking', 'hubspot_synced'
  )),
  from_stage text,
  to_stage text,
  actor text not null default 'system',
  detail text,
  created_at timestamptz not null default now()
);
create index hiring_application_events_app_idx on public.hiring_application_events (application_id, created_at);

create table public.hiring_rate_cards (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  role_label text not null,
  worker_day_rate numeric(10, 2) not null check (worker_day_rate > 0),
  client_day_rate numeric(10, 2) not null check (client_day_rate > 0),
  effective_from date not null,
  active boolean not null default true,
  created_by text not null default 'system',
  created_at timestamptz not null default now()
);
create unique index hiring_rate_cards_one_active on public.hiring_rate_cards (role) where active;

create table public.hiring_bookings (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.hiring_applications(id) on delete cascade,
  role text not null,
  booking_type text not null check (booking_type in ('day', 'half_day', 'weekly_retainer', 'monthly_retainer')),
  status text not null default 'draft' check (status in ('draft', 'confirmed')),
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  scheduled_days int not null default 0 check (scheduled_days >= 0),
  retainer_periods int not null default 0 check (retainer_periods >= 0),
  hours_on_site numeric(6, 2) not null default 0 check (hours_on_site >= 0),
  overtime_hours numeric(6, 2) not null default 0 check (overtime_hours >= 0),
  rate_card_id uuid not null references public.hiring_rate_cards(id),
  worker_day_rate_snapshot numeric(10, 2) not null,
  client_day_rate_snapshot numeric(10, 2) not null,
  worker_pay_total numeric(12, 2) not null,
  client_charge_total numeric(12, 2) not null,
  agreement_clause_version text not null default 'DRAFT-pending-attorney-review',
  confirmed_at timestamptz,
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index hiring_bookings_app_idx on public.hiring_bookings (application_id);

create table public.hiring_rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (key, window_start)
);

create or replace function public.hiring_next_confirmation_number()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  y int := extract(year from (now() at time zone 'America/New_York'))::int;
  n int;
begin
  insert into public.hiring_confirmation_counters (year, last_value)
  values (y, 1)
  on conflict (year) do update
    set last_value = public.hiring_confirmation_counters.last_value + 1
  returning last_value into n;
  return 'TE-' || y::text || '-' || lpad(n::text, 4, '0');
end;
$$;

create or replace function public.hiring_rate_limit_hit(p_key text, p_window_seconds int, p_max int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  c int;
begin
  delete from public.hiring_rate_limits where window_start < now() - interval '1 day';
  insert into public.hiring_rate_limits (key, window_start, hits)
  values (p_key, w, 1)
  on conflict (key, window_start) do update set hits = public.hiring_rate_limits.hits + 1
  returning hits into c;
  return c <= p_max;
end;
$$;

alter table public.hiring_staff_users enable row level security;
alter table public.hiring_confirmation_counters enable row level security;
alter table public.hiring_applications enable row level security;
alter table public.hiring_application_events enable row level security;
alter table public.hiring_rate_cards enable row level security;
alter table public.hiring_bookings enable row level security;
alter table public.hiring_rate_limits enable row level security;

revoke all on public.hiring_staff_users, public.hiring_confirmation_counters, public.hiring_applications,
  public.hiring_application_events, public.hiring_rate_cards, public.hiring_bookings, public.hiring_rate_limits
  from anon, authenticated, public;
grant select, insert, update, delete on public.hiring_staff_users, public.hiring_confirmation_counters,
  public.hiring_applications, public.hiring_application_events, public.hiring_rate_cards,
  public.hiring_bookings, public.hiring_rate_limits to service_role;

revoke all on function public.hiring_next_confirmation_number() from public, anon, authenticated;
revoke all on function public.hiring_rate_limit_hit(text, int, int) from public, anon, authenticated;
grant execute on function public.hiring_next_confirmation_number() to service_role;
grant execute on function public.hiring_rate_limit_hit(text, int, int) to service_role;

-- LOCKED Dec 24 day-rate structure (Zay approved). Worker / client per day, up to 8 hours.
insert into public.hiring_rate_cards (role, role_label, worker_day_rate, client_day_rate, effective_from, created_by) values
  ('event_ambassador', 'Event Ambassador', 200, 350, '2026-12-24', 'seed: locked Dec 24'),
  ('brand_ambassador', 'Brand Ambassador', 225, 425, '2026-12-24', 'seed: locked Dec 24'),
  ('premium_ambassador', 'Premium Ambassador', 275, 500, '2026-12-24', 'seed: locked Dec 24'),
  ('team_lead', 'Ambassador Team Lead', 325, 600, '2026-12-24', 'seed: locked Dec 24'),
  ('content_creator', 'Content Creator / UGC', 250, 450, '2026-12-24', 'seed: locked Dec 24');

insert into public.hiring_staff_users (email, display_name, role, owner_head) values
  ('xavier@thinkeasyagency.com', 'Zay', 'admin', null),
  ('bratisha@thinkeasyagency.com', 'Mrs. Wade', 'pipeline_admin', 'Wade');

commit;
