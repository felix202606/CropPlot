-- CRM extension for CropPlot.
-- Extends the existing live tables instead of creating parallel ones:
--   profiles          acts as the spec's "users"
--   subscriptions     gains provider/plan/amount for RevenueCat (Apple/Google/Stripe)
--   agents            acts as "affiliates" (its `code` is the promo code)
--   referrals         acts as "affiliate_referrals" (now tied to a subscription + commission)
--   banners           acts as "app_modals"
--   diagnoses         acts as "ai_usage_logs"
-- RevenueCat is the source of truth for entitlements; Stripe + store webhooks mirror in.
-- Admin access is enforced by RLS via public.is_admin(); there is no middleware on a
-- static export, so RLS is the server-side lock.

-- ---------------------------------------------------------------------------
-- profiles  (the "users" table)
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists usda_zone text,
  add column if not exists hemisphere text,
  add column if not exists ai_credits integer not null default 3,
  add column if not exists fcm_token text;

alter table public.profiles
  drop constraint if exists profiles_hemisphere_check;
alter table public.profiles
  add constraint profiles_hemisphere_check
  check (hemisphere is null or hemisphere in ('N', 'S'));

-- A user may set their own zone/hemisphere/device token, but never their own
-- role, invite code, or AI credits. Only an admin or the service role can.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  privileged boolean := current_user in ('postgres', 'supabase_admin')
    or coalesce(auth.role(), '') = 'service_role'
    or public.is_admin();
begin
  if new.role is distinct from old.role and not privileged then
    raise exception 'Only an admin can change roles';
  end if;
  if new.referral_code is distinct from old.referral_code and not privileged then
    raise exception 'Only an admin can change invite codes';
  end if;
  if new.ai_credits is distinct from old.ai_credits and not privileged then
    raise exception 'Only an admin can change AI credits';
  end if;
  return new;
end;
$$;

-- Atomic credit spend used by the diagnosis endpoint. Returns true when a
-- credit was available and consumed, false when the user is out of credits.
create or replace function public.consume_ai_credit(target uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  remaining integer;
begin
  update public.profiles
  set ai_credits = ai_credits - 1
  where id = target and ai_credits > 0
  returning ai_credits into remaining;
  return remaining is not null;
end;
$$;

revoke all on function public.consume_ai_credit(uuid) from public;
grant execute on function public.consume_ai_credit(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- subscriptions  (RevenueCat mirror: Apple / Google / Stripe all land here)
-- ---------------------------------------------------------------------------
alter table public.subscriptions
  add column if not exists provider text,
  add column if not exists plan_id text,
  add column if not exists amount_usd numeric(10, 2),
  add column if not exists provider_subscription_id text,
  add column if not exists rc_app_user_id text;

-- Backfill provider from the older `source` column, then widen the allowed set.
update public.subscriptions
set provider = case when source = 'manual' then 'manual' else 'stripe' end
where provider is null;

alter table public.subscriptions
  alter column provider set default 'stripe';

alter table public.subscriptions
  drop constraint if exists subscriptions_provider_check;
alter table public.subscriptions
  add constraint subscriptions_provider_check
  check (provider in ('stripe', 'apple', 'google', 'manual'));

-- One row per store subscription for the non-Stripe providers.
create unique index if not exists subscriptions_provider_sub_key
  on public.subscriptions (provider, provider_subscription_id)
  where provider_subscription_id is not null;

create index if not exists subscriptions_rc_app_user_idx
  on public.subscriptions (rc_app_user_id)
  where rc_app_user_id is not null;

-- ---------------------------------------------------------------------------
-- agents  (the "affiliates" table; `code` is the promo code)
-- ---------------------------------------------------------------------------
-- commission_percent already exists (e.g. 30 means 30%); we keep it as the one
-- source of truth rather than adding a second rate column.
alter table public.agents
  add column if not exists paypal_email text;

-- ---------------------------------------------------------------------------
-- referrals  (the "affiliate_referrals" table: now tied to a real subscription)
-- ---------------------------------------------------------------------------
alter table public.referrals
  add column if not exists subscription_id uuid references public.subscriptions (id) on delete set null,
  add column if not exists commission_cents integer not null default 0,
  add column if not exists paid_at timestamptz;

-- Per-agent running totals, computed from paid commissions and recorded payouts.
-- security_invoker keeps RLS in force: only an admin can read all rows.
create or replace view public.affiliate_balances
with (security_invoker = on) as
select
  a.id as agent_id,
  a.name,
  a.code,
  a.commission_percent,
  a.paypal_email,
  coalesce(e.earned_cents, 0) as earned_cents,
  coalesce(p.paid_cents, 0) as paid_cents,
  coalesce(e.earned_cents, 0) - coalesce(p.paid_cents, 0) as due_cents
from public.agents a
left join (
  select agent_id, sum(commission_cents) as earned_cents
  from public.referrals
  where agent_id is not null
  group by agent_id
) e on e.agent_id = a.id
left join (
  select agent_id, sum(amount_cents) as paid_cents
  from public.agent_payouts
  group by agent_id
) p on p.agent_id = a.id;

grant select on public.affiliate_balances to authenticated;

-- ---------------------------------------------------------------------------
-- banners  (the "app_modals" table)
-- ---------------------------------------------------------------------------
alter table public.banners
  add column if not exists image_url text,
  add column if not exists action_route text,
  add column if not exists plan_audience text not null default 'all',
  add column if not exists created_at timestamptz not null default now();

alter table public.banners
  drop constraint if exists banners_plan_audience_check;
alter table public.banners
  add constraint banners_plan_audience_check
  check (plan_audience in ('all', 'free', 'pro'));

-- ---------------------------------------------------------------------------
-- diagnoses  (the "ai_usage_logs" table)
-- ---------------------------------------------------------------------------
alter table public.diagnoses
  add column if not exists diagnosed_disease text,
  add column if not exists confidence_score numeric,
  add column if not exists omri_solution jsonb,
  add column if not exists tokens_used integer,
  add column if not exists cost_usd numeric(10, 4);

drop policy if exists "admin read diagnoses" on public.diagnoses;
create policy "admin read diagnoses" on public.diagnoses
  for select to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- message_logs  (Push & Email send history)
-- ---------------------------------------------------------------------------
create table if not exists public.message_logs (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('push', 'email')),
  audience text not null default 'all',
  title text not null,
  body text not null default '',
  recipient_count integer,
  status text not null default 'sent',
  created_at timestamptz not null default now()
);

alter table public.message_logs enable row level security;

drop policy if exists "admin read messages" on public.message_logs;
create policy "admin read messages" on public.message_logs
  for select to authenticated using (public.is_admin());

-- Inserts come from the admin Cloudflare Functions using the service role,
-- which bypasses RLS; admins may also insert directly.
drop policy if exists "admin write messages" on public.message_logs;
create policy "admin write messages" on public.message_logs
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert on public.message_logs to authenticated;

-- ---------------------------------------------------------------------------
-- Admin read coverage for tables the CRM dashboard lists
-- (agents/referrals/attributions already have admin policies from the growth
-- migration; subscriptions has admin read/insert/update there too.)
-- ---------------------------------------------------------------------------
