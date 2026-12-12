-- Affiliates request a withdrawal of the current due balance.
-- The CRM marks that request paid, which is also a paid agent_payouts row.

create table if not exists public.affiliate_withdrawals (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents (id) on delete cascade,
  amount_cents integer not null check (amount_cents > 0),
  status text not null default 'requested' check (status in ('requested', 'paid', 'rejected')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

alter table public.affiliate_withdrawals enable row level security;

drop policy if exists "admin withdrawals" on public.affiliate_withdrawals;
create policy "admin withdrawals" on public.affiliate_withdrawals
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, update on public.affiliate_withdrawals to authenticated;

create or replace function public.affiliate_due(agent uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select (
    coalesce((
      select sum(commission_cents)::integer from public.referrals
      where agent_id = agent and commission_cents > 0
    ), 0)
    + coalesce((
      select sum(amount_cents)::integer from public.agent_payouts
      where agent_id = agent and status = 'pending'
    ), 0)
    - coalesce((
      select sum(amount_cents)::integer from public.agent_payouts
      where agent_id = agent and status = 'paid'
    ), 0)
  );
$$;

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
  due integer;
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
  due := public.affiliate_due(agent.id);

  return jsonb_build_object(
    'name', agent.name,
    'email', agent.email,
    'code', agent.code,
    'status', agent.status,
    'commission_percent', agent.commission_percent,
    'earned_cents', due + coalesce((
      select sum(amount_cents)::integer from public.agent_payouts
      where agent_id = agent.id and status = 'paid'
    ), 0),
    'paid_cents', coalesce((
      select sum(amount_cents)::integer from public.agent_payouts
      where agent_id = agent.id and status = 'paid'
    ), 0),
    'due_cents', due,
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
        and payout.note is distinct from 'Withdrawal'
    ), '[]'::jsonb),
    'withdrawals', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', withdrawal.id,
        'amount_cents', withdrawal.amount_cents,
        'status', withdrawal.status,
        'created_at', withdrawal.created_at,
        'paid_at', withdrawal.paid_at
      ) order by withdrawal.created_at desc)
      from public.affiliate_withdrawals as withdrawal
      where withdrawal.agent_id = agent.id
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.request_affiliate_withdrawal()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me_email text := lower(btrim(coalesce(auth.jwt() ->> 'email', '')));
  agent public.agents%rowtype;
  due integer;
begin
  if me_email = '' then
    raise exception 'Sign in required';
  end if;
  select * into agent
  from public.agents
  where lower(btrim(coalesce(email, ''))) = me_email
    and status = 'active'
  order by created_at
  limit 1;
  if not found then
    raise exception 'This account is not an active affiliate';
  end if;
  if exists (
    select 1 from public.affiliate_withdrawals
    where agent_id = agent.id and status = 'requested'
  ) then
    raise exception 'A withdrawal is already waiting';
  end if;
  due := public.affiliate_due(agent.id);
  if due <= 0 then
    raise exception 'Nothing to withdraw';
  end if;
  insert into public.affiliate_withdrawals (agent_id, amount_cents)
  values (agent.id, due);
  return public.affiliate_home();
end;
$$;

revoke all on function public.affiliate_due(uuid) from public;
revoke all on function public.affiliate_home() from public;
revoke all on function public.request_affiliate_withdrawal() from public;
grant execute on function public.affiliate_home() to authenticated;
grant execute on function public.request_affiliate_withdrawal() to authenticated;
