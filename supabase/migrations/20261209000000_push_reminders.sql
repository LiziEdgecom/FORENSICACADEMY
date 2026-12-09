-- Odbery zariadení sú dostupné len serveru; používateľa overuje Edge Function.
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  last_sent_day date,
  last_attempt_at timestamptz,
  last_test_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;
grant all on public.push_subscriptions to service_role;

-- Zámok bráni súbežnému odoslaniu. Neúspešný pokus sa môže zopakovať po 5 minútach.
create function public.claim_study_reminders() returns setof public.push_subscriptions
language sql security definer set search_path = '' as $$
  update public.push_subscriptions s set last_attempt_at = now()
  where s.id in (
    select p.id from public.push_subscriptions p
    where (now() at time zone 'Europe/Bratislava')::time >= time '18:00'
      and (now() at time zone 'Europe/Bratislava')::time < time '18:15'
      and p.last_sent_day is distinct from (now() at time zone 'Europe/Bratislava')::date
      and (p.last_attempt_at is null or p.last_attempt_at < now() - interval '5 minutes')
    order by p.created_at limit 100 for update skip locked
  ) returning s.*;
$$;
revoke all on function public.claim_study_reminders() from public, anon, authenticated;
grant execute on function public.claim_study_reminders() to service_role;

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;
create extension if not exists supabase_vault with schema vault;
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'study_push_cron_secret');

-- Čas sa posudzuje v Bratislave vrátane zmeny zimného a letného času.
select cron.schedule('forensic-study-reminder', '* * * * *', $cron$
  select net.http_post(
    url := 'https://gnkpgaxqdzyonwrxxiyo.supabase.co/functions/v1/study-push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret',
      (select decrypted_secret from vault.decrypted_secrets where name = 'study_push_cron_secret')),
    body := '{"action":"cron"}'::jsonb
  ) where (now() at time zone 'Europe/Bratislava')::time >= time '18:00'
      and (now() at time zone 'Europe/Bratislava')::time < time '18:15';
$cron$);
