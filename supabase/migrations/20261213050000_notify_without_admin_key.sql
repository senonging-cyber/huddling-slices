-- S5. 관리자 키 없이 알림을 보낸다
-- 서버는 예약 작업이 건네준 비밀 값을 그대로 DB 함수에 넘긴다.
-- 비밀 값이 맞을 때만 함수가 동작하고, 보낼 때 필요한 것만 돌려준다.

drop function public.claim_due_notifications();
revoke all on function public.is_cron_secret(text) from service_role;

-- 지금 보낼 사람을 찾으면서 "오늘 보냄"을 먼저 적는다.
-- 먼저 적어야 작업이 겹쳐 돌아도 두 번 가지 않는다.
create function public.claim_due_notifications(secret text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  if not public.is_cron_secret(secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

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
  select jsonb_agg(jsonb_build_object(
    'id', claimed.id,
    'total', due.total,
    'names', due.first_names,
    'targets', (
      select jsonb_agg(jsonb_build_object(
        'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth
      ))
      from public.push_subscriptions s
      where s.user_id = due.user_id
    )
  ))
  into result
  from claimed join due on due.user_id = claimed.user_id;

  return coalesce(result, '[]'::jsonb);
end;
$$;

-- 보낸 뒤 정리한다. 못 쓰는 휴대폰 주소를 지우고,
-- 한 대도 못 받았으면 "오늘 보냄" 기록도 지운다.
create function public.finish_notification(
  secret text,
  notification uuid,
  delivered boolean,
  gone_endpoints text[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_cron_secret(secret) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  delete from public.push_subscriptions s
  using public.notifications n
  where n.id = notification
    and s.user_id = n.user_id
    and s.endpoint = any (gone_endpoints);

  if not delivered then
    delete from public.notifications n where n.id = notification;
  end if;
end;
$$;

revoke all on function public.claim_due_notifications(text)
  from public, anon, authenticated, service_role;
revoke all on function public.finish_notification(text, uuid, boolean, text[])
  from public, anon, authenticated, service_role;
grant execute on function public.claim_due_notifications(text) to anon;
grant execute on function public.finish_notification(text, uuid, boolean, text[])
  to anon;
