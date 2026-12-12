-- S5. 귀가 시간에 살 것 알림을 받는다

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  item_count integer not null,
  sent_at timestamptz not null default now(),
  -- 하루 2번 이상 갈 수 없다 (PRD 지킬 것 3).
  unique (user_id, date)
);

-- 권한: 본인 기록을 보기만 한다. 만드는 건 서버의 예약 작업뿐이다.
alter table public.notifications enable row level security;

revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;

create policy "본인 것만 본다" on public.notifications
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- 지금 보낼 사람을 찾으면서 "오늘 보냄"을 먼저 적는다.
-- 먼저 적어야 작업이 겹쳐 돌아도 두 번 가지 않는다.
create function public.claim_due_notifications()
returns table (
  notification_id uuid,
  owner_id uuid,
  total integer,
  first_names text[]
)
language sql
security invoker
set search_path = ''
as $$
  with clock as (
    select now() at time zone 'Asia/Seoul' as kst
  ),
  due as (
    select
      p.user_id,
      count(*)::integer as total,
      (array_agg(i.name order by i.created_at))[1:2] as first_names
    from public.profiles p
    join public.items i on i.user_id = p.user_id and i.bought_at is null
    cross join clock
    where p.notify_enabled
      and p.return_time =
        date_bin('10 minutes', clock.kst, timestamp '2000-01-01')::time
      and exists (
        select 1 from public.push_subscriptions s
        where s.user_id = p.user_id
      )
    group by p.user_id
  ),
  claimed as (
    insert into public.notifications (user_id, date, item_count)
    select due.user_id, clock.kst::date, due.total
    from due cross join clock
    on conflict (user_id, date) do nothing
    returning id, user_id
  )
  select claimed.id, due.user_id, due.total, due.first_names
  from claimed join due on due.user_id = claimed.user_id;
$$;

revoke all on function public.claim_due_notifications()
  from public, anon, authenticated;
grant execute on function public.claim_due_notifications() to service_role;
