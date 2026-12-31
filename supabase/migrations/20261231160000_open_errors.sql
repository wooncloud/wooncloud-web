-- 아직 풀리지 않은 오류의 요약. /api/health 가 anon 키로 부르고, .github/workflows/watch.yml 이 그것을 보고 이슈를 만든다.
-- 누구나 볼 수 있는 값이라 지문, 종류, 어디서 났는지, 횟수, 시각만 준다.
-- name, message, path, release 는 어드민에서만 본다.

create index site_errors_open_idx
  on public.site_errors (source desc, last_seen desc)
  where resolved_at is null;

create function public.open_errors()
returns table (
  fingerprint text,
  kind text,
  source text,
  count integer,
  first_seen timestamptz,
  last_seen timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select e.fingerprint, e.kind, e.source, e.count, e.first_seen, e.last_seen
  from public.site_errors e
  where e.resolved_at is null
    -- 이슈가 되지 않는 한두 번짜리 브라우저 오류가 자리를 채우지 않게 한다.
    -- 3 은 scripts/watch.mjs 의 LEAST.browser 와 맞춰 둔다
    and (e.source = 'server' or e.count >= 3)
  -- 브라우저 오류는 남이 지어내기 쉽다. 쏟아져도 서버 오류가 밀려나지 않게 'server' 를 앞에 둔다
  order by e.source desc, e.last_seen desc
  -- 이 수만큼 꽉 차면 뒤가 잘린 것으로 본다. scripts/watch.mjs 의 LIST_LIMIT 과 맞춰 둔다
  limit 100;
$$;

revoke all on function public.open_errors() from public, authenticated;
grant execute on function public.open_errors() to anon;
