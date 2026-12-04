-- CRM refine. Extends the live tables with the useful parts of the
-- suggested parallel schema. Does not create profiles/subscriptions/affiliates/
-- app_modals/ai_diagnosis_logs/crops_catalog duplicates:
--   unit + last active        -> profiles
--   coupon + payout method    -> agents
--   commission lifecycle      -> referrals
--   hemisphere + frequency    -> banners
--   user feedback             -> diagnoses
--   seasonal broadcast        -> message_logs
-- Crop facts stay in crop_library (richer than a second crops_catalog).
-- Entitlements stay on subscriptions. No is_pro flag that can drift from them.

alter table public.profiles
  add column if not exists unit_system text not null default 'imperial',
  add column if not exists last_active_at timestamptz;

alter table public.profiles
  drop constraint if exists profiles_unit_system_check;
alter table public.profiles
  add constraint profiles_unit_system_check
  check (unit_system in ('imperial', 'metric'));

-- Agents already store the promo code and a percent rate. Add the Stripe
-- coupon that code maps to, and how the affiliate gets paid.
alter table public.agents
  add column if not exists stripe_coupon_id text,
  add column if not exists payout_method text not null default 'paypal';

alter table public.agents
  drop constraint if exists agents_payout_method_check;
alter table public.agents
  add constraint agents_payout_method_check
  check (payout_method in ('paypal', 'bank', 'other'));

-- Commission moves pending -> approved (paid invoice) -> paid (payout recorded)
-- or refunded (charge reversed). Refunded rows drop out of earned totals.
alter table public.referrals
  add column if not exists commission_status text not null default 'pending';

alter table public.referrals
  drop constraint if exists referrals_commission_status_check;
alter table public.referrals
  add constraint referrals_commission_status_check
  check (commission_status in ('pending', 'approved', 'paid', 'refunded'));

update public.referrals
set commission_status = 'paid'
where paid_at is not null;

update public.referrals
set commission_status = 'approved'
where commission_cents > 0 and paid_at is null and commission_status = 'pending';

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
    and commission_status in ('approved', 'paid')
  group by agent_id
) e on e.agent_id = a.id
left join (
  select agent_id, sum(amount_cents) as paid_cents
  from public.agent_payouts
  group by agent_id
) p on p.agent_id = a.id;

grant select on public.affiliate_balances to authenticated;

alter table public.banners
  add column if not exists name text,
  add column if not exists target_hemisphere text not null default 'ALL',
  add column if not exists show_frequency text not null default 'once';

alter table public.banners
  drop constraint if exists banners_target_hemisphere_check;
alter table public.banners
  add constraint banners_target_hemisphere_check
  check (target_hemisphere in ('ALL', 'N', 'S'));

alter table public.banners
  drop constraint if exists banners_show_frequency_check;
alter table public.banners
  add constraint banners_show_frequency_check
  check (show_frequency in ('once', 'daily', 'every_launch'));

alter table public.diagnoses
  add column if not exists user_feedback text;

alter table public.diagnoses
  drop constraint if exists diagnoses_user_feedback_check;
alter table public.diagnoses
  add constraint diagnoses_user_feedback_check
  check (user_feedback is null or user_feedback in ('helpful', 'inaccurate'));

alter table public.message_logs
  add column if not exists hemisphere text not null default 'ALL';

alter table public.message_logs
  drop constraint if exists message_logs_hemisphere_check;
alter table public.message_logs
  add constraint message_logs_hemisphere_check
  check (hemisphere in ('ALL', 'N', 'S'));
