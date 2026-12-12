-- The affiliates admin writes payout_method and stripe_coupon_id.
-- Every affiliate uses the shared web coupon AGENT_10_OFF (annual 9折).
-- App purchases stay full price; the same code is only an attribution key.

alter table public.agents
  add column if not exists stripe_coupon_id text,
  add column if not exists payout_method text not null default 'paypal';

alter table public.agents
  drop constraint if exists agents_payout_method_check;
alter table public.agents
  add constraint agents_payout_method_check
  check (payout_method in ('paypal', 'bank', 'other'));

update public.agents
set stripe_coupon_id = 'AGENT_10_OFF'
where stripe_coupon_id is null;

alter table public.referrals
  add column if not exists commission_status text not null default 'pending';

alter table public.referrals
  drop constraint if exists referrals_commission_status_check;
alter table public.referrals
  add constraint referrals_commission_status_check
  check (commission_status in ('pending', 'approved', 'paid', 'refunded'));

notify pgrst, 'reload schema';
