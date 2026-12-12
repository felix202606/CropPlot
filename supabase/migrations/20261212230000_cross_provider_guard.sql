-- Already-applied databases need this replace. Fresh installs also run
-- 20261212120000, which defines the same guard; this keeps both in sync.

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
