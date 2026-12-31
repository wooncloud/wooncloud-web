-- 누가 마구 보내도 DB 가 차지 않게 한다. 이 프로젝트의 디스크가 차면 문의뿐 아니라 함께 쓰는 게임의 저장도 멈춘다.
-- anon 키로 바로 넣는 길도 막아야 하므로 사이트가 아니라 여기에 둔다.

-- 줄 수가 아니라 크기를 본다. 넣다가 되돌린 줄도 자리를 차지하기 때문이다.
-- 상한에 닿으면 필요 없는 줄을 지우고 vacuum full 을 해야 다시 받는다.
create function private.is_full(p_table regclass, p_mb integer) returns boolean
language sql
stable
set search_path = ''
as $$
  select pg_total_relation_size(p_table) > p_mb * 1024::bigint * 1024;
$$;
revoke all on function private.is_full from public;

-- PostgREST 는 PT429 를 HTTP 429(잠깐 많음), PT507 을 HTTP 507(가득 참)로 답한다.
-- 가득 찬 것은 기다려도 풀리지 않으므로, 사이트가 오류로 남겨 이슈가 열리게 한다.
create function private.stop_when_full() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if private.is_full(tg_relid, tg_argv[0]::integer) then
    raise exception '% is full', tg_table_name using errcode = 'PT507';
  end if;
  return new;
end;
$$;
revoke all on function private.stop_when_full from public;

create trigger a_stop_when_full before insert on public.app_inquiries
  for each row execute function private.stop_when_full('100');
create trigger a_stop_when_full before insert on public.site_errors
  for each row execute function private.stop_when_full('50');
-- site_events 는 record_event 만 넣으므로 그 안에서 본다. 트리거로 막으면 그 함수가 지운 오래된 기록까지 되돌아온다.

-- 문의는 모두 합쳐 10분에 60건까지 받는다. 한 사람이 보내는 수는 /api/support 가 따로 막는다
create function private.slow_inquiries() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*) from (
      select 1 from public.app_inquiries
      where created_at > now() - interval '10 minutes'
      limit 60
    ) recent
  ) >= 60 then
    raise exception 'too many inquiries' using errcode = 'PT429';
  end if;
  return new;
end;
$$;
revoke all on function private.slow_inquiries from public;

create trigger b_slow_inquiries before insert on public.app_inquiries
  for each row execute function private.slow_inquiries();

-- 방문 기록: 1분에 1,000건이던 한도를 300건으로 낮추고, 하루 20,000건 한도, 크기 상한, 400일 보관을 더했다.
-- 나머지는 20261231130000_site_events.sql 과 같고, create or replace 라서 권한도 그대로다.
create or replace function public.record_event(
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
  -- 그날의 첫 기록일 때만 오래된 것을 지운다
  if found then
    delete from private.visit_salts where day < v_day - 1;
    delete from public.site_events where created_at < now() - interval '400 days';
  end if;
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
      limit 300
    ) every
  ) >= 300 or (
    select count(*) from (
      select 1 from public.site_events
      where created_at > now() - interval '1 day'
      limit 20000
    ) today
  ) >= 20000 then
    return;
  end if;

  if private.is_full('public.site_events', 150) then
    perform public.record_error(
      'error', 'server', 'TableFull', 'site_events is full', '/api/visit'
    );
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
