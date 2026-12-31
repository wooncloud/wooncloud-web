-- 어드민(admin/)이 문의, 방문, 오류를 읽고 고치는 함수들.
-- 어드민 서버가 service_role 로만 부른다. 함수는 모두 부른 사람의 권한으로 돌아서(security invoker),
-- 실행 권한이 잘못 열려도 anon 과 authenticated 는 테이블에서 한 번 더 막힌다.
-- 날짜는 언제나 한국 시간으로 자른다.

alter table public.app_inquiries
  add constraint app_inquiries_status_check
    check (status in ('new', 'replied', 'closed')),
  -- 답함으로 바꾼 시각. 다시 답할 것으로 돌리면 비운다
  add column replied_at timestamptz,
  -- 운영자만 보는 메모
  add column memo text not null default '' check (char_length(memo) <= 2000);

-- 새 테이블의 권한을 저절로 주지 않는 프로젝트에서도 돌도록 쓰는 만큼만 적어 준다
grant select on public.app_inquiries, public.site_events, public.site_errors
  to service_role;
grant update (status, replied_at, memo) on public.app_inquiries to service_role;
grant update (resolved_at) on public.site_errors to service_role;

-- ---------------------------------------------------------------------------
-- 기간

-- 고른 기간과, 그만큼 앞선 기간의 시작과 끝.
-- 오늘이 들어 있으면 지금까지만 세고 앞 기간도 같은 시각까지만 센다. 그래야 하루가 덜 찬 만큼 줄어 보이지 않는다.
create function public.admin_window(p_from date, p_to date)
returns table (
  from_at timestamptz,
  to_at timestamptz,
  prev_from timestamptz,
  prev_to timestamptz,
  days integer,
  unit text,
  last_slot timestamp
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    b.from_at,
    b.to_at,
    b.from_at - make_interval(days => b.days),
    b.to_at - make_interval(days => b.days),
    b.days,
    b.unit,
    date_trunc(b.unit, (b.to_at - interval '1 microsecond') at time zone 'Asia/Seoul')
  from (
    select
      p_from::timestamp at time zone 'Asia/Seoul' as from_at,
      least((p_to + 1)::timestamp at time zone 'Asia/Seoul', now()) as to_at,
      p_to - p_from + 1 as days,
      -- 하루만 볼 때는 한 시간씩, 그 밖에는 하루씩 묶는다
      case when p_from = p_to then 'hour' else 'day' end as unit
  ) b
$$;

-- 고른 기간(cur)과 앞 기간의 기록. slot 은 그래프의 자리이고, 앞 기간은 같은 자리에 겹치도록 옮겨 둔다.
-- rows 를 적지 않으면 1000 줄로 짐작해 admin_app 의 조인이 사람 수의 제곱으로 느려진다.
-- 100000 으로 적으면 가벼운 함수까지 JIT 를 거쳐 도리어 느려진다.
create function public.admin_events(p_from date, p_to date)
returns table (
  id bigint,
  cur boolean,
  day date,
  slot timestamp,
  hour integer,
  kind text,
  visitor text,
  path text,
  app text,
  app_version text,
  lang text,
  referrer text,
  utm_source text,
  country text,
  device text,
  os text,
  browser text
)
language sql
stable
rows 10000
security invoker
set search_path = ''
as $$
  select
    e.id,
    c.cur,
    t.at::date,
    date_trunc(w.unit, t.at)
      + make_interval(days => case when c.cur then 0 else w.days end),
    extract(hour from t.at)::integer,
    e.kind, e.visitor, e.path, e.app, e.app_version, e.lang,
    e.referrer, e.utm_source, e.country, e.device, e.os, e.browser
  from public.admin_window(p_from, p_to) w
  join public.site_events e
    on (e.created_at >= w.from_at and e.created_at < w.to_at)
    or (e.created_at >= w.prev_from and e.created_at < w.prev_to)
  cross join lateral (select e.created_at at time zone 'Asia/Seoul' as at) t
  cross join lateral (select e.created_at >= w.from_at as cur) c
$$;

-- ---------------------------------------------------------------------------
-- 지금 손이 필요한 것

create function public.admin_todo()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'inquiries', (
      select jsonb_build_object(
        'count', count(*),
        'oldest', min(created_at),
        'rows', coalesce((
          select jsonb_agg(to_jsonb(r) order by r.created_at, r.id)
          from (
            select id, created_at, app, kind, name, left(message, 160) as preview
            from public.app_inquiries
            where status = 'new'
            order by created_at, id
            limit 3
          ) r
        ), '[]')
      )
      from public.app_inquiries
      where status = 'new'
    ),
    'errors', (
      select jsonb_build_object(
        'error', count(*) filter (where kind = 'error'),
        'security', count(*) filter (where kind = 'security'),
        'rows', coalesce((
          select jsonb_agg(to_jsonb(r) order by r.last_seen desc, r.fingerprint)
          from (
            select fingerprint, kind, source, name, path, count, last_seen
            from public.site_errors
            where resolved_at is null
            order by last_seen desc, fingerprint
            limit 3
          ) r
        ), '[]')
      )
      from public.site_errors
      where resolved_at is null
    )
  )
$$;

-- ---------------------------------------------------------------------------
-- 한눈에

-- visitors, devices 는 날마다 센 수를 더한 것이다. 지문이 하루마다 바뀌어 날을 넘어 같은 사람인지 알 수 없다.
create function public.admin_overview(p_from date, p_to date)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with e as materialized (
    select * from public.admin_events(p_from, p_to)
  ),
  totals as (
    select
      cur,
      count(distinct (day, visitor)) filter (where kind = 'view') as visitors,
      count(*) filter (where kind = 'view') as views,
      count(*) filter (where kind = 'download') as downloads,
      count(distinct (day, app, visitor)) filter (where kind = 'update_check') as devices
    from e
    group by cur
  ),
  slots as (
    select
      cur,
      slot,
      count(distinct visitor) filter (where kind = 'view') as visitors,
      count(*) filter (where kind = 'view') as views,
      count(*) filter (where kind = 'download') as downloads,
      count(distinct (app, visitor)) filter (where kind = 'update_check') as devices
    from e
    group by cur, slot
  )
  select jsonb_build_object(
    -- 기록을 시작한 날. 앞 기간이 이날이나 그 앞에서 시작하면 견줄 수 없다
    'since', (
      select (min(created_at) at time zone 'Asia/Seoul')::date from public.site_events
    ),
    'unit', w.unit,
    'now', (select to_jsonb(t) - 'cur' from totals t where t.cur),
    'prev', (select to_jsonb(t) - 'cur' from totals t where not t.cur),
    'series', (
      select jsonb_agg(
        jsonb_build_object(
          'at', to_char(g.slot, 'YYYY-MM-DD"T"HH24'),
          'visitors', coalesce(n.visitors, 0),
          'views', coalesce(n.views, 0),
          'downloads', coalesce(n.downloads, 0),
          'devices', coalesce(n.devices, 0),
          'prev_visitors', coalesce(p.visitors, 0),
          'prev_views', coalesce(p.views, 0),
          'prev_downloads', coalesce(p.downloads, 0),
          'prev_devices', coalesce(p.devices, 0)
        )
        order by g.slot
      )
      from generate_series(p_from::timestamp, w.last_slot, ('1 ' || w.unit)::interval) g(slot)
      left join slots n on n.slot = g.slot and n.cur
      left join slots p on p.slot = g.slot and not p.cur
    )
  )
  from public.admin_window(p_from, p_to) w
$$;

-- ---------------------------------------------------------------------------
-- 방문

-- p_filters 는 {"country": "KR", "referrer": ""} 처럼 고른 것만 담는다. 빈 글자는 "값이 없음"이다.
-- 들어온 곳은 그날 처음 들어올 때 한 번만 남으므로, 그날 그 사람이 본 모든 페이지에 붙인다.
create function public.admin_visits(p_from date, p_to date, p_filters jsonb default '{}')
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with v as materialized (
    select * from public.admin_events(p_from, p_to) where kind = 'view'
  ),
  people as (
    select
      day,
      visitor,
      count(*) as pages,
      (array_agg(referrer order by id) filter (where referrer is not null))[1] as referrer,
      (array_agg(utm_source order by id) filter (where utm_source is not null))[1] as utm
    from v
    group by day, visitor
  ),
  r as (
    select
      v.cur, v.day, v.slot, v.hour, v.visitor, p.pages,
      jsonb_build_object(
        'path', coalesce(v.path, ''),
        'referrer', coalesce(p.referrer, ''),
        'utm', coalesce(p.utm, ''),
        'country', coalesce(v.country, ''),
        'lang', coalesce(v.lang, ''),
        'device', coalesce(v.device, ''),
        'os', coalesce(v.os, ''),
        'browser', coalesce(v.browser, '')
      ) as dims
    from v
    join people p using (day, visitor)
  ),
  -- 고른 조건 가운데 맞지 않는 것의 이름
  m as materialized (
    select
      r.*,
      array(
        select f.key from jsonb_each_text(p_filters) f
        where r.dims ->> f.key is distinct from f.value
      ) as missed
    from r
  ),
  hit as materialized (
    select * from m where missed = '{}'
  ),
  totals as (
    select
      h.cur,
      count(*) as visitors,
      sum(h.views) as views,
      -- 조건에 맞는 사람이 그날 본 페이지 전체
      sum(h.pages) as pages,
      count(*) filter (where h.pages = 1) as single
    from (
      select cur, day, visitor, pages, count(*) as views
      from hit
      group by cur, day, visitor, pages
    ) h
    group by h.cur
  ),
  slots as (
    select cur, slot, count(distinct visitor) as visitors, count(*) as views
    from hit
    group by cur, slot
  ),
  hours as (
    select hour, count(distinct (day, visitor)) as visitors
    from hit
    where cur
    group by hour
  ),
  -- 한 갈래의 목록에는 그 갈래에서 고른 것만 빼고 나머지 조건을 건다. 그래야 다른 값으로 옮겨 갈 수 있다
  facets as (
    select
      d.key as dim,
      d.value,
      count(distinct (m.day, m.visitor)) as visitors,
      count(*) as views
    from m
    cross join lateral jsonb_each_text(m.dims) d
    where m.cur and m.missed <@ array[d.key]
    group by d.key, d.value
  ),
  ranked as (
    select
      *,
      row_number() over (partition by dim order by visitors desc, views desc, value) as place
    from facets
  )
  select jsonb_build_object(
    'since', (
      select (min(created_at) at time zone 'Asia/Seoul')::date from public.site_events
    ),
    'unit', w.unit,
    'now', (select to_jsonb(t) - 'cur' from totals t where t.cur),
    'prev', (select to_jsonb(t) - 'cur' from totals t where not t.cur),
    'series', (
      select jsonb_agg(
        jsonb_build_object(
          'at', to_char(g.slot, 'YYYY-MM-DD"T"HH24'),
          'visitors', coalesce(n.visitors, 0),
          'views', coalesce(n.views, 0),
          'prev_visitors', coalesce(p.visitors, 0),
          'prev_views', coalesce(p.views, 0)
        )
        order by g.slot
      )
      from generate_series(p_from::timestamp, w.last_slot, ('1 ' || w.unit)::interval) g(slot)
      left join slots n on n.slot = g.slot and n.cur
      left join slots p on p.slot = g.slot and not p.cur
    ),
    'hours', (
      select jsonb_agg(coalesce(h.visitors, 0) order by g.hour)
      from generate_series(0, 23) g(hour)
      left join hours h on h.hour = g.hour
    ),
    'dims', (
      select coalesce(jsonb_object_agg(d.dim, d.body), '{}')
      from (
        select
          dim,
          jsonb_build_object(
            'total', count(*),
            'rows', jsonb_agg(
              jsonb_build_object('value', value, 'visitors', visitors, 'views', views)
              order by place
            ) filter (where place <= 100)
          ) as body
        from ranked
        group by dim
      ) d
    )
  )
  from public.admin_window(p_from, p_to) w
$$;

-- ---------------------------------------------------------------------------
-- 앱

-- converted 는 소개 페이지를 본 바로 그날 내려받은 사람이다. 날을 넘겨 내려받으면 이어 볼 수 없다.
create function public.admin_apps(p_from date, p_to date)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with e as materialized (
    select * from public.admin_events(p_from, p_to) where app is not null
  ),
  people as (
    select
      app, cur, day, visitor,
      bool_or(kind = 'view') as viewed,
      count(*) filter (where kind = 'download') as downloads,
      bool_or(kind = 'update_check') as used
    from e
    group by app, cur, day, visitor
  ),
  totals as (
    select
      app, cur,
      count(*) filter (where viewed) as viewers,
      sum(downloads) as downloads,
      count(*) filter (where downloads > 0) as downloaders,
      count(*) filter (where viewed and downloads > 0) as converted,
      count(*) filter (where used) as devices
    from people
    group by app, cur
  ),
  -- 가장 많이 쓰이는 버전. 마지막 이레만 보아 이미 갈아탄 옛 버전이 앞서지 않게 한다
  versions as (
    select distinct on (app) app, app_version
    from (
      select app, app_version, count(distinct (day, visitor)) as devices, max(day) as last_day
      from e
      where cur and kind = 'update_check' and app_version is not null and day > p_to - 7
      group by app, app_version
    ) x
    order by app, devices desc, last_day desc, app_version desc
  )
  select jsonb_build_object(
    'since', (
      select (min(created_at) at time zone 'Asia/Seoul')::date from public.site_events
    ),
    'apps', coalesce(
      jsonb_agg(
        jsonb_build_object(
          'app', a.app,
          'now', (select to_jsonb(t) - 'cur' - 'app' from totals t where t.app = a.app and t.cur),
          'prev', (select to_jsonb(t) - 'cur' - 'app' from totals t where t.app = a.app and not t.cur),
          'version', (select v.app_version from versions v where v.app = a.app)
        )
        order by a.app
      ),
      '[]'
    )
  )
  from (select distinct app from e) a
$$;

create function public.admin_app(p_from date, p_to date, p_app text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with every as materialized (
    select * from public.admin_events(p_from, p_to)
  ),
  e as materialized (
    select * from every where app = p_app
  ),
  slots as (
    select
      cur, slot,
      count(distinct visitor) filter (where kind = 'view') as viewers,
      count(*) filter (where kind = 'download') as downloads,
      count(distinct visitor) filter (where kind = 'update_check') as devices
    from e
    group by cur, slot
  ),
  -- 그날 사이트에 처음 들어온 곳. 앱 페이지가 아닌 다른 페이지로 들어왔을 수도 있어 모든 방문에서 찾는다
  source as (
    select
      day, visitor,
      (array_agg(referrer order by id) filter (where referrer is not null))[1] as referrer,
      (array_agg(utm_source order by id) filter (where utm_source is not null))[1] as utm
    from every
    where cur and kind = 'view'
    group by day, visitor
  ),
  viewers as (
    select day, visitor, bool_or(kind = 'download') as downloaded
    from e
    where cur and kind in ('view', 'download')
    group by day, visitor
    having bool_or(kind = 'view')
  ),
  sources as (
    select
      -- 직접 붙인 utm_source 가 있으면 그것을 앞세운다
      case when s.utm is not null then 'utm' when s.referrer is not null then 'referrer' else 'none' end as via,
      coalesce(s.utm, s.referrer, '') as value,
      count(*) as viewers,
      count(*) filter (where v.downloaded) as converted
    from viewers v
    join source s using (day, visitor)
    group by 1, 2
    order by viewers desc, converted desc, value
    limit 50
  ),
  versions as (
    select
      coalesce(app_version, '') as version,
      count(distinct (day, visitor)) as devices,
      count(distinct (day, visitor)) filter (where day > p_to - 7) as recent,
      max(day) as last_day
    from e
    where cur and kind = 'update_check'
    group by 1
    order by recent desc, devices desc, version desc
    limit 50
  ),
  device_countries as (
    select coalesce(country, '') as value, count(distinct (day, visitor)) as people
    from e
    where cur and kind = 'update_check'
    group by 1
    order by people desc, value
    limit 50
  ),
  download_countries as (
    select coalesce(country, '') as value, count(distinct (day, visitor)) as people
    from e
    where cur and kind = 'download'
    group by 1
    order by people desc, value
    limit 50
  ),
  download_os as (
    select coalesce(os, '') as value, count(distinct (day, visitor)) as people
    from e
    where cur and kind = 'download'
    group by 1
    order by people desc, value
  )
  select jsonb_build_object(
    'since', (
      select (min(created_at) at time zone 'Asia/Seoul')::date from public.site_events
    ),
    'unit', w.unit,
    'series', (
      select jsonb_agg(
        jsonb_build_object(
          'at', to_char(g.slot, 'YYYY-MM-DD"T"HH24'),
          'viewers', coalesce(n.viewers, 0),
          'downloads', coalesce(n.downloads, 0),
          'devices', coalesce(n.devices, 0),
          'prev_viewers', coalesce(p.viewers, 0),
          'prev_downloads', coalesce(p.downloads, 0),
          'prev_devices', coalesce(p.devices, 0)
        )
        order by g.slot
      )
      from generate_series(p_from::timestamp, w.last_slot, ('1 ' || w.unit)::interval) g(slot)
      left join slots n on n.slot = g.slot and n.cur
      left join slots p on p.slot = g.slot and not p.cur
    ),
    'sources', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from sources x),
    'versions', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from versions x),
    'device_countries', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from device_countries x),
    'download_countries', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from download_countries x),
    'download_os', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from download_os x)
  )
  from public.admin_window(p_from, p_to) w
$$;

-- ---------------------------------------------------------------------------
-- 문의

-- 고르지 않은 조건은 null 로 둔다. 답할 것은 오래 기다린 순서로, 나머지는 새것부터 놓는다.
create function public.admin_inquiries(
  p_status text default null,
  p_app text default null,
  p_kind text default null,
  p_query text default null,
  p_limit integer default 50,
  p_offset integer default 0
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with m as materialized (
    select
      i.*,
      array_remove(array[
        case when i.status <> p_status then 'status' end,
        case when i.app <> p_app then 'app' end,
        case when i.kind <> p_kind then 'kind' end
      ], null) as missed
    from public.app_inquiries i
    where coalesce(p_query, '') = ''
      or strpos(
        lower(concat_ws(' ', i.name, i.email, i.message, i.memo)),
        lower(p_query)
      ) > 0
  ),
  page as (
    select
      id, created_at, app, app_version, kind, name, status, replied_at,
      left(message, 160) as preview,
      memo <> '' as has_memo,
      row_number() over (
        order by
          case when p_status = 'new' then created_at end,
          created_at desc,
          id desc
      ) as place
    from m
    where missed = '{}'
    order by place
    limit least(greatest(p_limit, 1), 100)
    offset greatest(p_offset, 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from m where missed = '{}'),
    -- 갈래마다의 수에는 그 갈래에서 고른 것만 빼고 나머지 조건을 건다
    'status', (
      select coalesce(jsonb_object_agg(x.status, x.n), '{}')
      from (select status, count(*) as n from m where missed <@ array['status'] group by status) x
    ),
    'app', (
      select coalesce(jsonb_object_agg(x.app, x.n), '{}')
      from (select app, count(*) as n from m where missed <@ array['app'] group by app) x
    ),
    'kind', (
      select coalesce(jsonb_object_agg(x.kind, x.n), '{}')
      from (select kind, count(*) as n from m where missed <@ array['kind'] group by kind) x
    ),
    'rows', (select coalesce(jsonb_agg(to_jsonb(p) - 'place' order by p.place), '[]') from page p)
  )
$$;

create function public.admin_inquiry(p_id bigint)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'id', id, 'created_at', created_at, 'app', app, 'app_version', app_version,
    'os', os, 'kind', kind, 'name', name, 'email', email, 'message', message,
    'status', status, 'replied_at', replied_at, 'memo', memo
  )
  from public.app_inquiries
  where id = p_id
$$;

-- null 로 준 것은 그대로 둔다. 없는 문의면 null 을 돌려준다.
create function public.admin_update_inquiry(
  p_id bigint,
  p_status text default null,
  p_memo text default null
)
returns jsonb
language sql
volatile
security invoker
set search_path = ''
as $$
  update public.app_inquiries
  set
    status = coalesce(p_status, status),
    replied_at = case
      when p_status = 'new' then null
      when p_status = 'replied' then coalesce(replied_at, now())
      else replied_at
    end,
    memo = coalesce(p_memo, memo)
  where id = p_id
  returning jsonb_build_object(
    'id', id, 'created_at', created_at, 'app', app, 'app_version', app_version,
    'os', os, 'kind', kind, 'name', name, 'email', email, 'message', message,
    'status', status, 'replied_at', replied_at, 'memo', memo
  )
$$;

-- ---------------------------------------------------------------------------
-- 오류

-- p_state: open(열림), resolved(해결함), null(모두)
create function public.admin_errors(
  p_state text default null,
  p_kind text default null,
  p_limit integer default 200
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with m as materialized (
    select
      fingerprint, first_seen, last_seen, count, kind, source, name, message,
      path, release, resolved_at,
      case when resolved_at is null then 'open' else 'resolved' end as state
    from public.site_errors
  )
  select jsonb_build_object(
    'total', (
      select count(*) from m
      where (p_state is null or state = p_state) and (p_kind is null or kind = p_kind)
    ),
    'state', (
      select coalesce(jsonb_object_agg(x.state, x.n), '{}')
      from (
        select state, count(*) as n from m
        where p_kind is null or kind = p_kind
        group by state
      ) x
    ),
    'kind', (
      select coalesce(jsonb_object_agg(x.kind, x.n), '{}')
      from (
        select kind, count(*) as n from m
        where p_state is null or state = p_state
        group by kind
      ) x
    ),
    'rows', (
      select coalesce(jsonb_agg(to_jsonb(x) - 'state' order by x.last_seen desc, x.fingerprint), '[]')
      from (
        select * from m
        where (p_state is null or state = p_state) and (p_kind is null or kind = p_kind)
        order by last_seen desc, fingerprint
        limit least(greatest(p_limit, 1), 500)
      ) x
    )
  )
$$;

-- 화면에서 본 횟수(p_count)와 지금 횟수가 다르면 그사이 또 난 것이다. 그때는 해결로 덮지 않고 null 을 돌려준다.
create function public.admin_resolve_error(
  p_fingerprint text,
  p_resolved boolean,
  p_count integer
)
returns jsonb
language sql
volatile
security invoker
set search_path = ''
as $$
  update public.site_errors
  set resolved_at = case when p_resolved then coalesce(resolved_at, now()) end
  where fingerprint = p_fingerprint and (not p_resolved or count = p_count)
  returning jsonb_build_object('fingerprint', fingerprint, 'resolved_at', resolved_at)
$$;

-- ---------------------------------------------------------------------------
-- 권한

-- Supabase 는 public 의 새 함수를 누구나 부를 수 있게 만든다. 모두 거두고 어드민 서버에만 연다.
revoke all on function
  public.admin_window(date, date),
  public.admin_events(date, date),
  public.admin_todo(),
  public.admin_overview(date, date),
  public.admin_visits(date, date, jsonb),
  public.admin_apps(date, date),
  public.admin_app(date, date, text),
  public.admin_inquiries(text, text, text, text, integer, integer),
  public.admin_inquiry(bigint),
  public.admin_update_inquiry(bigint, text, text),
  public.admin_errors(text, text, integer),
  public.admin_resolve_error(text, boolean, integer)
from public, anon, authenticated;

grant execute on function
  public.admin_window(date, date),
  public.admin_events(date, date),
  public.admin_todo(),
  public.admin_overview(date, date),
  public.admin_visits(date, date, jsonb),
  public.admin_apps(date, date),
  public.admin_app(date, date, text),
  public.admin_inquiries(text, text, text, text, integer, integer),
  public.admin_inquiry(bigint),
  public.admin_update_inquiry(bigint, text, text),
  public.admin_errors(text, text, integer),
  public.admin_resolve_error(text, boolean, integer)
to service_role;
