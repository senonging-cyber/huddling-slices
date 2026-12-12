-- S7. 그날 외출 결과를 기록한다

create table public.outing_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  result text not null check (result in ('all_bought', 'missed', 'went_back')),
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

-- 권한: 본인 기록만 만들고 본다. 만든 뒤에는 바꾸거나 지울 수 없다 (D14).
alter table public.outing_logs enable row level security;

revoke all on public.outing_logs from anon, authenticated;
grant select on public.outing_logs to authenticated;
grant insert (user_id, date, result) on public.outing_logs to authenticated;

create policy "본인 것만 본다" on public.outing_logs
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- 오늘(한국 날짜) 알림을 받은 사람만, 오늘 것만 기록할 수 있다.
create policy "알림 받은 날 본인 것만 만든다" on public.outing_logs
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and date = (now() at time zone 'Asia/Seoul')::date
    and exists (
      select 1 from public.notifications n
      where n.user_id = outing_logs.user_id and n.date = outing_logs.date
    )
  );
