-- Subscription state lives on profiles. RevenueCat and Stripe never talk to each
-- other; both webhooks write this row, and the app and website read it.
-- agent_payouts already records money that was paid out (status defaults to
-- 'paid'). Pending commissions are new rows with status 'pending'.

alter table public.profiles
  add column if not exists subscription_status text not null default 'free',
  add column if not exists plan_interval text,
  add column if not exists payment_provider text,
  add column if not exists current_period_end timestamptz,
  add column if not exists referred_by_code text,
  add column if not exists stripe_customer_id text;

alter table public.profiles drop constraint if exists profiles_subscription_status_check;
alter table public.profiles
  add constraint profiles_subscription_status_check
  check (subscription_status in ('free', 'trialing', 'active', 'canceled', 'expired'));

alter table public.profiles drop constraint if exists profiles_plan_interval_check;
alter table public.profiles
  add constraint profiles_plan_interval_check
  check (plan_interval is null or plan_interval in ('monthly', 'annual'));

alter table public.profiles drop constraint if exists profiles_payment_provider_check;
alter table public.profiles
  add constraint profiles_payment_provider_check
  check (payment_provider is null or payment_provider in ('apple', 'google', 'stripe'));

alter table public.agents add column if not exists slug text;
update public.agents set slug = code where slug is null;

create unique index if not exists agents_slug_key on public.agents (lower(slug));

create or replace function public.protect_agent_code()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.code = lower(btrim(new.code));
  new.slug = new.code;
  if new.code !~ '^[a-z0-9]{3,16}$' then
    raise exception 'Agent code must be 3 to 16 letters or numbers';
  end if;
  if exists (
    select 1 from public.profiles
    where lower(referral_code) = new.code
  ) then
    raise exception 'That code is already a member invite code';
  end if;
  return new;
end;
$$;

-- A member may edit their own name and garden settings. Billing columns stay
-- with the service role (the webhooks) and claim_referral.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  -- auth.role() follows the JWT. current_user is the function owner here, so it
  -- cannot tell a member apart from the billing service. claim_referral sets
  -- cropplot.internal for the one column it is allowed to write.
  privileged boolean := current_setting('cropplot.internal', true) = 'on'
    or coalesce(auth.role(), '') = 'service_role'
    or auth.uid() is null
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
  if not privileged and (
    new.subscription_status is distinct from old.subscription_status
    or new.plan_interval is distinct from old.plan_interval
    or new.payment_provider is distinct from old.payment_provider
    or new.current_period_end is distinct from old.current_period_end
    or new.stripe_customer_id is distinct from old.stripe_customer_id
    or new.referred_by_code is distinct from old.referred_by_code
  ) then
    raise exception 'Only the billing service can change subscription status';
  end if;
  -- Refuse a canceled or expired write from a different payment_provider.
  -- That includes a still-open period on the other channel, such as an App
  -- Store year that a late Stripe "expired" event must not erase.
  if new.subscription_status in ('canceled', 'expired')
     and old.payment_provider is not null
     and new.payment_provider is not null
     and new.payment_provider is distinct from old.payment_provider
  then
    raise warning 'ignored cross-provider downgrade for % incoming % stored % until %',
      new.id, new.payment_provider, old.payment_provider, old.current_period_end;
    new.subscription_status := old.subscription_status;
    new.plan_interval := old.plan_interval;
    new.payment_provider := old.payment_provider;
    new.current_period_end := old.current_period_end;
    new.stripe_customer_id := old.stripe_customer_id;
  end if;
  return new;
end;
$$;

create table if not exists public.webhook_events (
  event_id text primary key,
  provider text not null,
  event_type text,
  created_at timestamptz not null default now()
);

alter table public.webhook_events enable row level security;

alter table public.agent_payouts alter column paid_at drop not null;
alter table public.agent_payouts add column if not exists status text not null default 'paid';
alter table public.agent_payouts add column if not exists user_id uuid references public.profiles (id) on delete set null;
alter table public.agent_payouts add column if not exists provider text;
alter table public.agent_payouts add column if not exists event_id text;
alter table public.agent_payouts add column if not exists gross_cents integer;
alter table public.agent_payouts add column if not exists rate_percent numeric;

alter table public.agent_payouts drop constraint if exists agent_payouts_status_check;
alter table public.agent_payouts
  add constraint agent_payouts_status_check
  check (status in ('pending', 'paid'));

-- Null event_id stays allowed for the older "marked paid" rows. A real charge
-- uses a non-null event_id, and that value cannot be inserted twice.
create unique index if not exists agent_payouts_event_id_key on public.agent_payouts (event_id);

-- Real money only. Stripe passes 35, RevenueCat passes 25. A free trial is 0 cents
-- and inserts nothing. event_id stops the same invoice or store transaction paying twice.
create or replace function public.record_agent_payout(
  p_user_id uuid,
  p_provider text,
  p_event_id text,
  p_gross_cents integer,
  p_rate_percent numeric
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  referral text;
  agent uuid;
  commission integer;
begin
  if p_user_id is null or p_event_id is null or p_gross_cents is null or p_gross_cents <= 0 then
    return;
  end if;
  select referred_by_code into referral from public.profiles where id = p_user_id;
  if referral is null or btrim(referral) = '' then
    return;
  end if;
  select id into agent
  from public.agents
  where status = 'active'
    and (
      lower(agents.code) = lower(btrim(referral))
      or lower(coalesce(agents.slug, '')) = lower(btrim(referral))
    )
  limit 1;
  if agent is null then
    return;
  end if;
  commission := round(p_gross_cents * p_rate_percent / 100.0)::integer;
  if commission <= 0 then
    return;
  end if;
  insert into public.agent_payouts (
    agent_id, user_id, provider, event_id, gross_cents, amount_cents, rate_percent, status, paid_at, note
  )
  values (
    agent, p_user_id, p_provider, p_event_id, p_gross_cents, commission, p_rate_percent, 'pending', null, 'accrued'
  )
  on conflict (event_id) do nothing;
end;
$$;

revoke all on function public.record_agent_payout(uuid, text, text, integer, numeric) from public;
grant execute on function public.record_agent_payout(uuid, text, text, integer, numeric) to service_role;

-- Keep the first agent code that brought this account in.
create or replace function public.claim_referral(referral_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  normalized text := lower(btrim(coalesce(referral_code, '')));
  found_agent uuid;
  found_referrer uuid;
begin
  if me is null or normalized = '' then
    return;
  end if;
  if exists (select 1 from public.referrals where referred_id = me) then
    return;
  end if;

  select id into found_agent
  from public.agents
  where lower(code) = normalized and status = 'active'
  limit 1;

  if found_agent is not null then
    insert into public.referrals (agent_id, referred_id, code, reward_status)
    values (found_agent, me, normalized, 'none');
    perform set_config('cropplot.internal', 'on', true);
    update public.profiles
    set referred_by_code = normalized
    where id = me and referred_by_code is null;
    return;
  end if;

  select id into found_referrer
  from public.profiles
  where lower(profiles.referral_code) = normalized and id <> me
  limit 1;

  if found_referrer is not null then
    insert into public.referrals (referrer_id, referred_id, code, reward_status)
    values (found_referrer, me, normalized, 'pending');
  end if;
end;
$$;

revoke all on function public.claim_referral(text) from public;
grant execute on function public.claim_referral(text) to authenticated;

update public.profiles as profile
set referred_by_code = referral.code
from public.referrals as referral
where referral.referred_id = profile.id
  and referral.agent_id is not null
  and profile.referred_by_code is null;

-- Copy the newest subscription onto the profile so existing Pro accounts stay
-- Pro when the app starts reading profiles.
update public.profiles as profile
set
  subscription_status = case
    when latest.status = 'trialing' then 'trialing'
    when latest.status = 'active' then 'active'
    when latest.status = 'canceled' and latest.current_period_end > now() then 'canceled'
    when latest.status in ('canceled', 'expired', 'past_due', 'unpaid') then 'expired'
    else profile.subscription_status
  end,
  payment_provider = case latest.provider
    when 'apple' then 'apple'
    when 'google' then 'google'
    when 'stripe' then 'stripe'
    else profile.payment_provider
  end,
  current_period_end = coalesce(latest.current_period_end, profile.current_period_end),
  stripe_customer_id = coalesce(profile.stripe_customer_id, latest.stripe_customer_id),
  plan_interval = case
    when latest.plan_id ilike '%month%' then 'monthly'
    when latest.plan_id ilike '%year%' or latest.plan_id ilike '%annual%' then 'annual'
    else profile.plan_interval
  end
from (
  select distinct on (lower(email))
    email, status, provider, current_period_end, stripe_customer_id, plan_id
  from public.subscriptions
  order by lower(email), updated_at desc nulls last
) as latest
where lower(latest.email) = lower(profile.email);

-- Paid totals ignore pending commissions. Pending commissions count as earned.
create or replace view public.affiliate_balances
with (security_invoker = on) as
select
  agent.id as agent_id,
  agent.name,
  agent.code,
  agent.commission_percent,
  agent.paypal_email,
  coalesce(earned.earned_cents, 0) + coalesce(pending.pending_cents, 0) as earned_cents,
  coalesce(paid.paid_cents, 0) as paid_cents,
  coalesce(earned.earned_cents, 0) + coalesce(pending.pending_cents, 0) - coalesce(paid.paid_cents, 0) as due_cents
from public.agents as agent
left join (
  select agent_id, sum(commission_cents) as earned_cents
  from public.referrals
  where agent_id is not null and commission_cents > 0
  group by agent_id
) as earned on earned.agent_id = agent.id
left join (
  select agent_id, sum(amount_cents) as pending_cents
  from public.agent_payouts
  where status = 'pending'
  group by agent_id
) as pending on pending.agent_id = agent.id
left join (
  select agent_id, sum(amount_cents) as paid_cents
  from public.agent_payouts
  where status = 'paid'
  group by agent_id
) as paid on paid.agent_id = agent.id;

grant select on public.affiliate_balances to authenticated;
