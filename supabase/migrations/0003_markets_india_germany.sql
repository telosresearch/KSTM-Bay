-- Markets: KSTM Bay now runs in India and Germany, not only South India.

-- Profiles: a country instead of a South-Indian state list, and more languages.
alter table public.profiles add column if not exists country text not null default 'IN' check (country in ('IN','DE'));
alter table public.profiles drop constraint if exists profiles_state_check;
alter table public.profiles drop constraint if exists profiles_preferred_language_check;
alter table public.profiles add constraint profiles_preferred_language_check
  check (preferred_language in ('en','hi','ta','ml','kn','te','de'));

-- Vehicles: optional trim / edition, e.g. "SX(O) Turbo" or "Competition".
alter table public.vehicles add column if not exists variant text;

-- Jobs and bids: the market and its currency. Amounts stay whole units of that currency
-- (rupees for INR, euros for EUR); the old *_inr names are kept so nothing breaks.
alter table public.jobs add column if not exists country text not null default 'IN' check (country in ('IN','DE'));
alter table public.jobs add column if not exists currency text not null default 'INR' check (currency in ('INR','EUR'));
alter table public.shops add column if not exists country text not null default 'IN' check (country in ('IN','DE'));
comment on column public.jobs.budget_min_inr is 'Whole units of jobs.currency (INR or EUR).';
comment on column public.jobs.budget_max_inr is 'Whole units of jobs.currency (INR or EUR).';
comment on column public.bids.price_inr is 'Whole units of the job''s currency (INR or EUR).';
