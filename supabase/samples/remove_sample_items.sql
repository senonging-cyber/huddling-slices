-- add_sample_items.sql로 넣은 예시만 한 번에 지운다.
-- 사람이 앱에서 직접 남긴 것은 지우지 않는다.
--
-- 쓰는 방법
--   Supabase의 SQL Editor에 이 파일 내용을 전부 붙여 넣고 Run을 누른다.

delete from public.items
where id::text like '5eed0000-0000-4000-8000-%';

-- 다 지워졌으면 0이 보인다.
select count(*) as "남은 예시"
from public.items
where id::text like '5eed0000-0000-4000-8000-%';
