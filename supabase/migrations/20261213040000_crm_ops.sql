-- CRM ops: one send log for broadcasts and Resend lifecycle mail.
-- Existing rows stay broadcasts. New columns are optional on old inserts.

alter table public.message_logs
  add column if not exists kind text not null default 'broadcast',
  add column if not exists provider text,
  add column if not exists recipient_email text,
  add column if not exists user_id uuid references public.profiles (id) on delete set null,
  add column if not exists scheduled_at timestamptz,
  add column if not exists detail text;

alter table public.message_logs drop constraint if exists message_logs_kind_check;
alter table public.message_logs
  add constraint message_logs_kind_check
  check (kind in ('broadcast', 'welcome', 'winback', 'billing'));

alter table public.message_logs drop constraint if exists message_logs_provider_check;
alter table public.message_logs
  add constraint message_logs_provider_check
  check (provider is null or provider in ('fcm', 'brevo', 'resend'));

create index if not exists message_logs_created_idx
  on public.message_logs (created_at desc);

create index if not exists message_logs_recipient_idx
  on public.message_logs (lower(recipient_email))
  where recipient_email is not null;
