-- record_error 의 지문을 바깥에서 맞혀 볼 수 없게 하고, 한 시간에 받는 수를 source 마다 따로 센다.
-- create or replace 라서 권한은 20261231140000_site_errors.sql 에서 준 그대로다.

-- 지문은 이슈에 나오고 만드는 법도 공개되어 있다. 무작위 값을 섞지 않으면 흔한 오류의 글과 경로를 맞혀 볼 수 있다.
-- 이 값이 바뀌면 같은 오류도 새 지문이 된다.
create table private.error_salt (
  only_row boolean primary key default true check (only_row),
  salt uuid not null default gen_random_uuid()
);
alter table private.error_salt enable row level security;
insert into private.error_salt default values;

create or replace function public.record_error(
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
  v_salt uuid;
  v_print text;
begin
  select salt into strict v_salt from private.error_salt;

  -- 숫자와 긴 16진수는 번호나 id 이기 쉬워 지문에서 뺀다. 그래야 같은 고장이 하나로 모인다
  v_print := left(
    encode(
      sha256(convert_to(
        concat_ws(
          '|', v_salt, p_kind, p_source, v_name,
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

  -- 누가 지어낸 오류를 마구 보내도 저장 공간을 채우지 못하게 한다.
  -- 지어낼 수 있는 것은 browser 뿐이라, 그것에 밀려 server 오류가 버려지지 않게 따로 센다
  if (
    select count(*) from public.site_errors
    where source = p_source and first_seen > now() - interval '1 hour'
  ) >= 100 then
    return;
  end if;

  insert into public.site_errors (fingerprint, kind, source, name, message, path, release)
  values (v_print, p_kind, p_source, v_name, v_message, v_path, p_release)
  on conflict (fingerprint) do update
    set count = public.site_errors.count + 1, last_seen = now();
end;
$$;
