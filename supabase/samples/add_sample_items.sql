-- 화면 확인용 예시 살 것 5개를 넣는다. (안 산 것 3개, 오늘 산 것 2개)
--
-- 쓰는 방법
--   1. 앱에서 "예시 넣기"라고 한 줄 남긴다. 그 게스트의 목록에 들어간다.
--   2. Supabase의 SQL Editor에 이 파일 내용을 전부 붙여 넣고 Run을 누른다.
--
-- 빈 목록은 따로 넣을 것이 없다. 다른 브라우저에서 새 게스트로 시작하면 된다.
-- 4주차 지표를 세기 전에 remove_sample_items.sql로 꼭 지운다.

do $$
declare
  owners uuid[];
begin
  select array_agg(distinct user_id) into owners
  from public.items
  where name = '예시 넣기';

  if owners is null then
    raise exception '앱에서 "예시 넣기"를 먼저 남겨 주세요. 아무것도 바뀌지 않았어요.';
  end if;

  if cardinality(owners) > 1 then
    raise exception '"예시 넣기"를 남긴 사람이 여러 명이에요. 한 명만 남겨 주세요. 아무것도 바뀌지 않았어요.';
  end if;

  -- 다시 넣을 때 겹치지 않게 전에 넣은 예시와 표시를 지운다.
  delete from public.items
  where id::text like '5eed0000-0000-4000-8000-%'
    or (user_id = owners[1] and name = '예시 넣기');

  insert into public.items (id, user_id, name, created_at, bought_at)
  values
    ('5eed0000-0000-4000-8000-000000000001', owners[1], '바디로션', now() - interval '5 minutes', null),
    ('5eed0000-0000-4000-8000-000000000002', owners[1], '휴지', now() - interval '4 minutes', null),
    ('5eed0000-0000-4000-8000-000000000003', owners[1], '무향 대용량 주방 세제 리필 1.2L 두 개', now() - interval '3 minutes', null),
    ('5eed0000-0000-4000-8000-000000000004', owners[1], '토마토', now() - interval '2 minutes', now()),
    ('5eed0000-0000-4000-8000-000000000005', owners[1], '치약', now() - interval '1 minute', now());
end
$$;

-- 잘 들어갔으면 5줄이 보인다.
select name as "살 것", bought_at is not null as "샀나요"
from public.items
where id::text like '5eed0000-0000-4000-8000-%'
order by created_at;
