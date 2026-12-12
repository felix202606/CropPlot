-- Affiliates sign in with the email stored on their agent row.
-- The desk reads that row, their referrals, and their commission ledger.
-- Payout details they save are the same columns the CRM edits.

alter table public.agent_payouts
  add column if not exists created_at timestamptz not null default now();

create or replace function public.affiliate_home()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  me_email text := lower(btrim(coalesce(auth.jwt() ->> 'email', '')));
  agent public.agents%rowtype;
begin
  if me_email = '' then
    return null;
  end if;
  select * into agent
  from public.agents
  where lower(btrim(coalesce(email, ''))) = me_email
  order by created_at
  limit 1;
  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'name', agent.name,
    'email', agent.email,
    'code', agent.code,
    'status', agent.status,
    'commission_percent', agent.commission_percent,
    'payout_method', agent.payout_method,
    'paypal_email', agent.paypal_email,
    'earned_cents',
      coalesce((
        select sum(commission_cents) from public.referrals
        where agent_id = agent.id and commission_cents > 0
      ), 0)
      + coalesce((
        select sum(amount_cents) from public.agent_payouts
        where agent_id = agent.id and status = 'pending'
      ), 0),
    'paid_cents', coalesce((
      select sum(amount_cents) from public.agent_payouts
      where agent_id = agent.id and status = 'paid'
    ), 0),
    'due_cents',
      coalesce((
        select sum(commission_cents) from public.referrals
        where agent_id = agent.id and commission_cents > 0
      ), 0)
      + coalesce((
        select sum(amount_cents) from public.agent_payouts
        where agent_id = agent.id and status = 'pending'
      ), 0)
      - coalesce((
        select sum(amount_cents) from public.agent_payouts
        where agent_id = agent.id and status = 'paid'
      ), 0),
    'referrals', coalesce((
      select jsonb_agg(jsonb_build_object(
        'email', profile.email,
        'name', profile.display_name,
        'plan', profile.subscription_status,
        'joined_at', referral.created_at
      ) order by referral.created_at desc)
      from public.referrals as referral
      join public.profiles as profile on profile.id = referral.referred_id
      where referral.agent_id = agent.id
    ), '[]'::jsonb),
    'commissions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'amount_cents', payout.amount_cents,
        'gross_cents', payout.gross_cents,
        'rate_percent', payout.rate_percent,
        'status', payout.status,
        'provider', payout.provider,
        'at', coalesce(payout.paid_at, payout.created_at),
        'note', payout.note
      ) order by coalesce(payout.paid_at, payout.created_at) desc)
      from public.agent_payouts as payout
      where payout.agent_id = agent.id
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.update_affiliate_payout(p_method text, p_account text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me_email text := lower(btrim(coalesce(auth.jwt() ->> 'email', '')));
  method text := lower(btrim(coalesce(p_method, '')));
  account text := nullif(btrim(coalesce(p_account, '')), '');
begin
  if me_email = '' then
    raise exception 'Sign in required';
  end if;
  if method not in ('paypal', 'bank', 'other') then
    raise exception 'Choose PayPal, bank, or other';
  end if;
  update public.agents
  set payout_method = method,
      paypal_email = account
  where lower(btrim(coalesce(email, ''))) = me_email;
  if not found then
    raise exception 'This account is not an affiliate';
  end if;
  return public.affiliate_home();
end;
$$;

revoke all on function public.affiliate_home() from public;
revoke all on function public.update_affiliate_payout(text, text) from public;
grant execute on function public.affiliate_home() to authenticated;
grant execute on function public.update_affiliate_payout(text, text) to authenticated;
