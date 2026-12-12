-- S2. 귀가 시간을 정해 둔다
-- 게스트 1명당 1줄. return_time은 한국 시간 기준이다 (decisions.md D15).

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  return_time time not null,
  notify_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint return_time_every_10_minutes check (
    extract(minute from return_time)::int % 10 = 0
    and extract(second from return_time) = 0
    and return_time < time '24:00'
  )
);

-- 권한: 본인 줄만 보고, 만들고, 바꿀 수 있다 (decisions.md D2).
alter table public.profiles enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select, insert, update on public.profiles to authenticated;

create policy "본인 것만 본다" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "본인 것만 만든다" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "본인 것만 바꾼다" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
