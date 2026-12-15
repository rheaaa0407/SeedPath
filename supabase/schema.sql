-- SeedPath database schema. Run once in the Supabase SQL editor of a new project.
-- All money columns are whole cents.
--
-- Who can do what:
--   Founders   create ventures, and read only their own ventures and results.
--   Investors  read every venture and result, and manage their own preferences and matches.
--   Server     (secret key) writes plans, forecasts and scores, so nobody can edit their own score.

begin;

-- Tables ---------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('founder', 'investor')),
  full_name text,
  created_at timestamptz not null default now()
);

create table public.ventures (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (btrim(name) <> ''),
  sector text not null check (btrim(sector) <> ''),
  description text not null check (btrim(description) <> ''),
  customers text not null check (btrim(customers) <> ''),
  startup_cost bigint not null check (startup_cost >= 0),
  price bigint not null check (price >= 0),
  unit_cost bigint not null check (unit_cost >= 0),
  monthly_sales integer not null check (monthly_sales >= 0), -- units, not money
  monthly_costs bigint not null check (monthly_costs >= 0),
  funding bigint not null check (funding >= 0),
  repayment_months integer not null check (repayment_months > 0),
  demand_proof text, -- optional: leaving it out lowers the funding score
  household_income bigint not null check (household_income >= 0), -- per month
  jobs integer not null default 0 check (jobs >= 0),
  women_led boolean not null default false,
  underserved boolean not null default false,
  benefit text, -- community or environmental benefit
  sdgs integer[] not null default '{}'
    check (sdgs <@ array[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]),
  created_at timestamptz not null default now()
);

create index ventures_founder_id_idx on public.ventures (founder_id);

-- Text written by the AI. It never holds figures we rely on.
create table public.plans (
  venture_id uuid primary key references public.ventures (id) on delete cascade,
  target_customer text not null,
  risks text[] not null default '{}',
  next_steps text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- One row per scenario, so three rows per venture.
create table public.forecasts (
  venture_id uuid not null references public.ventures (id) on delete cascade,
  scenario text not null check (scenario in ('best', 'normal', 'worst')),
  sales_factor numeric(3, 2) not null,
  revenue bigint[] not null check (cardinality(revenue) = 12),
  costs bigint[] not null check (cardinality(costs) = 12),
  cash bigint[] not null check (cardinality(cash) = 12),
  breakeven_month integer check (breakeven_month between 1 and 12), -- null: not within 12 months
  can_repay boolean not null,
  primary key (venture_id, scenario)
);

create table public.scores (
  venture_id uuid primary key references public.ventures (id) on delete cascade,
  funding_score integer not null check (funding_score between 0 and 100),
  funding_tips text[] not null default '{}',
  risk_level text not null check (risk_level in ('low', 'medium', 'high')),
  impact_score integer check (impact_score between 0 and 100), -- null until task 12 exists
  created_at timestamptz not null default now()
);

create table public.investor_preferences (
  investor_id uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  sectors text[] not null default '{}',
  funding_min bigint not null default 0 check (funding_min >= 0),
  funding_max bigint not null,
  max_risk text not null check (max_risk in ('low', 'medium', 'high')),
  impact_focus text[] not null default '{}',
  updated_at timestamptz not null default now(),
  check (funding_max >= funding_min)
);

create table public.matches (
  investor_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  venture_id uuid not null references public.ventures (id) on delete cascade,
  score integer check (score between 0 and 100),
  reasons text[] not null default '{}',
  status text check (status in ('reviewing', 'shortlisted', 'declined')), -- null: no decision yet
  updated_at timestamptz not null default now(),
  primary key (investor_id, venture_id)
);

create index matches_venture_id_idx on public.matches (venture_id);

-- Helper functions -----------------------------------------------------------
-- These live outside "public" so the Supabase API does not expose them.

create schema private;
grant usage on schema private to authenticated;

create function private.has_role(wanted text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = wanted
  );
$$;

-- Creates the profile at sign-up. The login page sends role and full_name as user metadata.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, role, full_name)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'investor' then 'investor' else 'founder' end,
    new.raw_user_meta_data ->> 'full_name'
  );
  return new;
end;
$$;

revoke execute on all functions in schema private from public;
grant execute on function private.has_role(text) to authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Table permissions ----------------------------------------------------------

revoke all on
  public.profiles, public.ventures, public.plans, public.forecasts,
  public.scores, public.investor_preferences, public.matches
from anon, authenticated;

grant select on
  public.profiles, public.ventures, public.plans, public.forecasts,
  public.scores, public.investor_preferences, public.matches
to authenticated;

grant insert on public.ventures to authenticated;
grant insert, update on public.investor_preferences, public.matches to authenticated;

grant all on
  public.profiles, public.ventures, public.plans, public.forecasts,
  public.scores, public.investor_preferences, public.matches
to service_role;

-- Row level security ---------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.ventures enable row level security;
alter table public.plans enable row level security;
alter table public.forecasts enable row level security;
alter table public.scores enable row level security;
alter table public.investor_preferences enable row level security;
alter table public.matches enable row level security;

create policy "Read own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy "Founders read own ventures, investors read all" on public.ventures
  for select to authenticated
  using (founder_id = (select auth.uid()) or (select private.has_role('investor')));

create policy "Founders create own ventures" on public.ventures
  for insert to authenticated
  with check (founder_id = (select auth.uid()) and (select private.has_role('founder')));

-- Results follow the venture: if you can read the venture, you can read its results.
create policy "Read plans of visible ventures" on public.plans
  for select to authenticated
  using (exists (select 1 from public.ventures v where v.id = venture_id));

create policy "Read forecasts of visible ventures" on public.forecasts
  for select to authenticated
  using (exists (select 1 from public.ventures v where v.id = venture_id));

create policy "Read scores of visible ventures" on public.scores
  for select to authenticated
  using (exists (select 1 from public.ventures v where v.id = venture_id));

create policy "Investors manage own preferences" on public.investor_preferences
  for all to authenticated
  using (investor_id = (select auth.uid()) and (select private.has_role('investor')))
  with check (investor_id = (select auth.uid()) and (select private.has_role('investor')));

create policy "Investors manage own matches" on public.matches
  for all to authenticated
  using (investor_id = (select auth.uid()) and (select private.has_role('investor')))
  with check (investor_id = (select auth.uid()) and (select private.has_role('investor')));

commit;
