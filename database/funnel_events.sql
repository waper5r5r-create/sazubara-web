-- 적용함 2026-12-21 (대표님 지시 "이탈 기록 표 만들어", Supabase 마이그레이션 create_funnel_events)
-- 결제 흐름 단계 기록: 어디서 나가는지 보려고 단계 이름과 시각만 남긴다.
-- 개인정보 없음: 이름·생일·연락처는 넣지 않는다. device_id는 이미 다른 표에 쓰는 익명 기기 번호.
-- 쓰기는 서버(api, 서버 키)로만. 브라우저에서 직접 읽거나 쓰지 못하게 RLS를 켜고 정책은 두지 않는다.
create table if not exists public.funnel_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  device_id text,
  step text not null check (char_length(step) <= 40),      -- 예: intro_start, saju_done, offer_view, pay_click, pay_done
  content text check (char_length(content) <= 40),          -- 상품 이름(짧게), 없으면 null
  ref text check (char_length(ref) <= 40)                   -- 들어온 곳(threads, blog, insta …), 없으면 null
);
create index if not exists funnel_events_created_at on public.funnel_events (created_at desc);
create index if not exists funnel_events_step on public.funnel_events (step, created_at desc);
alter table public.funnel_events enable row level security;

-- 90일 지난 기록은 지운다 (오래 쌓아 둘 이유가 없음)
-- delete from public.funnel_events where created_at < now() - interval '90 days';

-- 단계별 사람 수 (지난 7일):
-- select step, count(distinct device_id) from funnel_events where created_at > now() - interval '7 days' group by step order by 2 desc;
