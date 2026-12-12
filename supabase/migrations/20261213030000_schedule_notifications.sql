-- S5. 10분마다 알림 보내는 서버 주소를 부른다
-- 비밀 값은 DB 안에서 만들어 Vault(금고)에만 둔다. 이 파일에는 값이 없다.

create extension if not exists pg_cron;
create extension if not exists pg_net;

select vault.create_secret(
  encode(extensions.gen_random_bytes(32), 'hex'),
  'cron_secret'
);

-- 서버가 "예약 작업이 부른 게 맞는지" 확인할 때 쓴다.
create function public.is_cron_secret(candidate text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from vault.decrypted_secrets
    where name = 'cron_secret' and decrypted_secret = candidate
  );
$$;

revoke all on function public.is_cron_secret(text)
  from public, anon, authenticated;
grant execute on function public.is_cron_secret(text) to service_role;

select cron.schedule(
  'send-return-time-notifications',
  '*/10 * * * *',
  $$
  select net.http_post(
    url := 'https://huddling-slices-tau.vercel.app/api/cron/notify',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        select decrypted_secret from vault.decrypted_secrets
        where name = 'cron_secret'
      )
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);
