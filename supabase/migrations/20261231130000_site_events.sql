-- 방문, 내려받기, 업데이트 확인을 쌓는 테이블. 쿠키와 IP 주소는 남기지 않는다.
-- 사이트 서버(src/lib/track.ts)가 anon 키로 record_event 만 부르고, 읽기는 어드민만 한다.

create table public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  -- view: 페이지를 봄, download: 내려받기를 누름, update_check: 설치된 앱이 새 버전을 물음
  kind text not null check (kind in ('view', 'download', 'update_check')),
  -- 하루(한국 시간)마다 바뀌는 소금으로 만든 지문. 같은 날 같은 사람인지만 알 수 있다.
  -- 날이 바뀌면 이어지지 않으므로 여러 날의 방문자 수는 날마다의 수를 더한 것이다.
  visitor text not null check (visitor ~ '^[0-9a-f]{32}$'),
  -- 주소의 경로만. 물음표 뒤는 담지 않는다
  path text check (char_length(path) <= 200),
  app text check (app ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  app_version text check (app_version ~ '^[0-9A-Za-z.+-]{1,32}$'),
  lang text check (lang in ('ko', 'en')),
  -- 들어온 곳의 호스트 이름만
  referrer text check (char_length(referrer) <= 120),
  utm_source text check (char_length(utm_source) <= 60),
  country text check (country ~ '^[A-Z]{2}$'),
  device text check (device in ('desktop', 'mobile', 'tablet')),
  os text check (os in ('macos', 'windows', 'linux', 'ios', 'android', 'other')),
  browser text check (browser in ('chrome', 'safari', 'edge', 'firefox', 'samsung', 'other'))
);

create index site_events_created_at_idx on public.site_events (created_at desc);
create index site_events_kind_idx on public.site_events (kind, created_at desc);
create index site_events_visitor_idx on public.site_events (visitor, created_at desc);

alter table public.site_events enable row level security;
revoke all on public.site_events from anon, authenticated;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.visit_salts (
  day date primary key,
  salt uuid not null default gen_random_uuid()
);
alter table private.visit_salts enable row level security;

-- IP 와 브라우저 정보는 지문을 만드는 데만 쓰고 버린다. 소금도 하루가 지나면 지워 되짚을 수 없게 한다.
create function public.record_event(
  p_kind text,
  p_ip text,
  p_agent text,
  p_path text default null,
  p_app text default null,
  p_app_version text default null,
  p_lang text default null,
  p_referrer text default null,
  p_utm_source text default null,
  p_country text default null,
  p_device text default null,
  p_os text default null,
  p_browser text default null
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day date := (now() at time zone 'Asia/Seoul')::date;
  v_salt uuid;
  v_visitor text;
begin
  insert into private.visit_salts (day) values (v_day) on conflict (day) do nothing;
  delete from private.visit_salts where day < v_day - 1;
  select salt into v_salt from private.visit_salts where day = v_day;

  v_visitor := left(
    encode(
      sha256(convert_to(
        v_salt::text || '|' || coalesce(p_ip, '') || '|' || coalesce(p_agent, ''),
        'UTF8'
      )),
      'hex'
    ),
    32
  );

  -- 누가 마구 불러도 저장 공간을 채우지 못하게 1분에 받는 수를 막는다
  if (
    select count(*) from (
      select 1 from public.site_events
      where visitor = v_visitor and created_at > now() - interval '1 minute'
      limit 60
    ) mine
  ) >= 60 or (
    select count(*) from (
      select 1 from public.site_events
      where created_at > now() - interval '1 minute'
      limit 1000
    ) every
  ) >= 1000 then
    return;
  end if;

  insert into public.site_events (
    kind, visitor, path, app, app_version, lang,
    referrer, utm_source, country, device, os, browser
  ) values (
    p_kind, v_visitor, p_path, p_app, p_app_version, p_lang,
    p_referrer, p_utm_source, p_country, p_device, p_os, p_browser
  );
end;
$$;

revoke all on function public.record_event from public, authenticated;
grant execute on function public.record_event to anon;
