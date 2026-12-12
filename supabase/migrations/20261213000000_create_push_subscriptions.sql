-- S3. 알림을 허용한다
-- 휴대폰 1대당 1줄. 한 사람이 여러 대를 쓰면 여러 줄이 생긴다.

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  constraint endpoint_is_https check (
    endpoint like 'https://%' and length(endpoint) <= 2000
  ),
  constraint keys_not_too_long check (
    length(p256dh) <= 200 and length(auth) <= 100
  )
);

create index push_subscriptions_user_id_idx
  on public.push_subscriptions (user_id);

-- 권한: 본인 줄만 보고, 만들고, 지울 수 있다 (decisions.md D2).
alter table public.push_subscriptions enable row level security;

revoke all on public.push_subscriptions from anon, authenticated;
grant select, insert, delete on public.push_subscriptions to authenticated;

create policy "본인 것만 본다" on public.push_subscriptions
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "본인 것만 만든다" on public.push_subscriptions
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "본인 것만 지운다" on public.push_subscriptions
  for delete to authenticated
  using ((select auth.uid()) = user_id);
