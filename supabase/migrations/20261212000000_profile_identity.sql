-- The CRM user list selects unit_system and last_active_at. Those columns
-- were specified in 20261116000000_crm_refine.sql; this adds them on its own
-- so the users page can load if that migration was not applied.
-- Google and Apple names live on auth.users, not profiles. Copy them at signup
-- and backfill accounts that were created with an empty display_name.

alter table public.profiles
  add column if not exists unit_system text not null default 'imperial',
  add column if not exists last_active_at timestamptz;

alter table public.profiles
  drop constraint if exists profiles_unit_system_check;
alter table public.profiles
  add constraint profiles_unit_system_check
  check (unit_system in ('imperial', 'metric'));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  address text := coalesce(new.email, meta->>'email');
  full_name text := nullif(btrim(coalesce(meta->>'full_name', meta->>'name', '')), '');
begin
  insert into public.profiles (id, email, display_name, role, referral_code)
  values (
    new.id,
    address,
    full_name,
    case
      when lower(coalesce(address, '')) = 'cropplotapp@gmail.com' then 'admin'
      else 'user'
    end,
    lower(substr(replace(new.id::text, '-', ''), 1, 8))
  );

  update public.subscriptions
  set user_id = new.id
  where user_id is null and lower(email) = lower(address);

  return new;
end;
$$;

update public.profiles as profile
set display_name = nullif(btrim(coalesce(account.raw_user_meta_data->>'full_name', account.raw_user_meta_data->>'name', '')), '')
from auth.users as account
where profile.id = account.id
  and profile.display_name is null;
