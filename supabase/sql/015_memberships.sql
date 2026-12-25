-- Prepped Pro: one row per person who has started a checkout or been given
-- free Pro time. No row means the free plan. Written only by the server
-- (src/features/billing/). Safe to re-run.

create table if not exists public.memberships (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text,
  -- Stripe's own word for the subscription: active, past_due, canceled, ...
  subscription_status text,
  current_period_end timestamptz,
  -- Set when someone has canceled but still has paid time left.
  cancels_at timestamptz,
  -- False while Stripe is in test mode, so test purchases never count as
  -- real ones after switching to live keys.
  livemode boolean not null default false,
  -- Pro given for free until this date (no card involved).
  free_pro_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS on with NO policies: a signed-in user can't read or change this table
-- from the browser, so nobody can give themselves Pro.
alter table public.memberships enable row level security;
