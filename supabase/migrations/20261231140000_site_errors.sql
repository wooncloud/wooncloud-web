-- 사이트에서 난 오류와 보안 신호. 같은 것은 한 줄에 모으고 횟수만 늘린다.
-- 사이트 서버가 anon 키로 record_error 만 부르고, 읽기와 해결 표시는 어드민만 한다.
-- 저장소가 공개라 GitHub 이슈에는 message 를 옮기지 않는다. 자세한 내용은 이 테이블에만 둔다.

create table public.site_errors (
  fingerprint text primary key check (fingerprint ~ '^[0-9a-f]{16}$'),
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  count integer not null default 1,
  -- error: 고장, security: 막아 낸 이상한 요청이나 보안 점검에서 나온 것
  kind text not null check (kind in ('error', 'security')),
  -- 어디서 났는지. server: 서버, browser: 보는 사람의 브라우저
  source text not null check (source in ('server', 'browser')),
  name text not null check (char_length(name) between 1 and 120),
  message text not null default '' check (char_length(message) <= 1000),
  path text check (char_length(path) <= 200),
  -- 배포한 커밋
  release text check (release ~ '^[0-9a-f]{7,40}$'),
  resolved_at timestamptz
);

create index site_errors_last_seen_idx on public.site_errors (last_seen desc);

alter table public.site_errors enable row level security;
revoke all on public.site_errors from anon, authenticated;

create function public.record_error(
  p_kind text,
  p_source text,
  p_name text,
  p_message text default '',
  p_path text default null,
  p_release text default null
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := left(coalesce(nullif(btrim(p_name), ''), 'Error'), 120);
  v_message text := left(coalesce(p_message, ''), 1000);
  v_path text := left(p_path, 200);
  v_print text;
begin
  -- 숫자와 긴 16진수는 번호나 id 이기 쉬워 지문에서 뺀다. 그래야 같은 고장이 하나로 모인다
  v_print := left(
    encode(
      sha256(convert_to(
        concat_ws(
          '|', p_kind, p_source, v_name,
          regexp_replace(v_message, '[0-9a-fA-F-]{8,}|[0-9]+', '#', 'g'),
          v_path
        ),
        'UTF8'
      )),
      'hex'
    ),
    16
  );

  update public.site_errors
  set
    count = count + 1,
    last_seen = now(),
    message = v_message,
    release = coalesce(p_release, release),
    -- 해결했다고 표시한 뒤 다시 나면 다시 연다
    resolved_at = null
  where fingerprint = v_print;
  if found then
    return;
  end if;

  -- 누가 지어낸 오류를 마구 보내도 저장 공간을 채우지 못하게 한다
  if (
    select count(*) from public.site_errors
    where first_seen > now() - interval '1 hour'
  ) >= 100 then
    return;
  end if;

  insert into public.site_errors (fingerprint, kind, source, name, message, path, release)
  values (v_print, p_kind, p_source, v_name, v_message, v_path, p_release)
  on conflict (fingerprint) do update
    set count = public.site_errors.count + 1, last_seen = now();
end;
$$;

revoke all on function public.record_error from public, authenticated;
grant execute on function public.record_error to anon;
