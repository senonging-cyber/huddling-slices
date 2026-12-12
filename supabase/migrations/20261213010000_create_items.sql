-- S4, S6, S8. 살 것을 남기고, 산 것을 체크하고, 잘못 남긴 것을 지운다

create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  bought_at timestamptz,
  constraint name_1_to_50 check (
    char_length(name) between 1 and 50 and name = btrim(name)
  )
);

create index items_user_id_created_at_idx
  on public.items (user_id, created_at);

-- 권한: 본인 줄만 (decisions.md D2).
-- 이름과 남긴 시각은 나중에 못 바꾸고, 산 시각만 바꿀 수 있다.
alter table public.items enable row level security;

revoke all on public.items from anon, authenticated;
grant select, delete on public.items to authenticated;
grant insert (user_id, name) on public.items to authenticated;
grant update (bought_at) on public.items to authenticated;

create policy "본인 것만 본다" on public.items
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "본인 것만 만든다" on public.items
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "본인 것만 바꾼다" on public.items
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "본인 것만 지운다" on public.items
  for delete to authenticated
  using ((select auth.uid()) = user_id);
