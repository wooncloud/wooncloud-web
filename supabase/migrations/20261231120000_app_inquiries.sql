-- 앱 문의를 담는 테이블. 사이트의 /api/support 가 anon 키로 넣기만 한다.
-- 값의 규칙은 src/lib/support.ts 와 맞춰 둔다.

create table public.app_inquiries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  -- 앱 slug 또는 앱과 무관한 문의를 뜻하는 'general'
  app text not null check (app ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  app_version text check (app_version ~ '^[0-9A-Za-z.+-]{1,32}$'),
  os text check (char_length(os) between 1 and 80),
  kind text not null check (kind in ('question', 'bug', 'idea')),
  name text not null check (char_length(btrim(name)) > 0 and char_length(name) <= 60),
  email text not null check (
    char_length(email) <= 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ),
  message text not null check (
    char_length(btrim(message)) > 0 and char_length(message) <= 5000
  ),
  status text not null default 'new'
);

create index app_inquiries_created_at_idx
  on public.app_inquiries (created_at desc);

alter table public.app_inquiries enable row level security;

-- Supabase 는 public 스키마의 새 테이블에 모든 권한을 미리 준다. 거둔 뒤 필요한 열의 insert 만 연다.
-- id, created_at, status 는 열지 않아 언제나 기본값으로 들어간다.
revoke all on public.app_inquiries from anon, authenticated;
grant insert (app, app_version, os, kind, name, email, message)
  on public.app_inquiries to anon;

-- select, update, delete 정책은 두지 않는다. RLS 가 켜져 있으면 정책이 없는 동작은 막힌다.
create policy "anon can only add new inquiries"
  on public.app_inquiries
  for insert
  to anon
  with check (status = 'new');
