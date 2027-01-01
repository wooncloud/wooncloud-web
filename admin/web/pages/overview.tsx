import type { AppTotals, Overview, OverviewTotals, Todo } from "../../shared/types.ts";
import { apps as known, appName, isWeb } from "../../shared/apps.ts";
import { Spark, TimeChart } from "../chart.tsx";
import { canCompare, compare, countedDays, ENOUGH, share } from "../compare.ts";
import { useApi, type Loaded } from "../data.ts";
import { ago, average, averages, kindLabel, num } from "../format.ts";
import { AppIcon, Icon } from "../icons.tsx";
import { counted, points } from "../points.ts";
import { go, pageHref, withQuery } from "../router.ts";
import { hover } from "../tip.tsx";
import { Cell, Empty, Failed, Fresh, PageTitle, Pane, PeriodBar, Skeleton, TabPane } from "../ui.tsx";
import { ErrorMark, Wait } from "../marks.tsx";

const metrics = [
  { id: "visitors", label: "방문자", shape: "line" },
  { id: "views", label: "조회", shape: "line" },
  { id: "downloads", label: "다운로드", shape: "bar" },
  { id: "devices", label: "사용 중", shape: "line" },
] as const;

const none: OverviewTotals = { visitors: 0, views: 0, downloads: 0, devices: 0 };
const noApp: AppTotals = { viewers: 0, downloads: 0, downloaders: 0, converted: 0, devices: 0 };

/** 지금 손댈 것이 있나? 앞 기간보다 나아졌나? */
export function OverviewPage({ url, todo }: { url: URL; todo: Loaded<Todo> }) {
  const query = new URLSearchParams([...url.searchParams].filter(([key]) => ["period", "from", "to"].includes(key)));
  const loaded = useApi<Overview>(`/api/overview?${query}`);
  const { data, error, loading } = loaded;
  const reload = () => {
    loaded.reload();
    todo.reload();
  };

  return (
    <>
      <PageTitle title="한눈에" />
      <PeriodBar url={url} loaded={{ at: loaded.at, reload }} />
      {error ? (
        <Failed error={error} retry={loaded.reload} />
      ) : !data ? (
        <Skeleton height={460} />
      ) : data.since === null ? (
        <section class="board is-empty">
          <Empty>아직 기록이 없습니다</Empty>
        </section>
      ) : (
        <Fresh loading={loading}>
          <Board url={url} data={data} />
        </Fresh>
      )}
      <div class="pair">
        <TodoPane url={url} todo={todo} />
        {data && data.since !== null && (
          <Fresh loading={loading}>
            <AppsPane url={url} data={data} />
          </Fresh>
        )}
      </div>
    </>
  );
}

function Board({ url, data }: { url: URL; data: Overview }) {
  const picked = metrics.find(({ id }) => id === url.searchParams.get("metric")) ?? metrics[0];
  const { range, since } = data;
  const comparable = canCompare(since, range);
  const now = data.now ?? none;
  const prev = data.prev ?? none;
  const days = Math.max(countedDays(range, since), 1);
  const info: Partial<Record<string, string>> = {
    downloads: "앱을 다운로드하거나 게임을 연 횟수",
    visitors: range.days > 1 ? "날마다 센 사람을 더한 수" : undefined,
    devices: `업데이트를 확인한 기기${range.days > 1 ? ", 하루 평균" : ""}`,
  };
  return (
    <section class="board">
      <div class="cells" role="group" aria-label="그래프에 놓을 수">
        {metrics.map(({ id, label }) => {
          const per = id === "devices" ? days : 1;
          return (
            <Cell
              key={id}
              name={label}
              info={info[id]}
              value={num(average(now[id] / per))}
              result={compare(now[id], prev[id], comparable, per)}
              range={range}
              on={picked.id === id}
              onPick={() => go(withQuery(url, { metric: id === "visitors" ? null : id }), { replace: true })}
            >
              {data.unit === "day" && <Spark points={points(data, counted(id))} partial={range.partial} />}
            </Cell>
          );
        })}
      </div>
      <TimeChart points={points(data, counted(picked.id))} range={range} unit={data.unit} since={since} label={picked.label} shape={picked.shape} />
    </section>
  );
}

function TodoPane({ url, todo }: { url: URL; todo: Loaded<Todo> }) {
  const { data, error } = todo;
  if (error) return <Failed error={error} retry={todo.reload} />;
  if (!data) return <Skeleton height={228} />;
  const { inquiries, errors } = data;
  const broken = errors.error + errors.security;
  if (!inquiries.count && !broken)
    return (
      <Pane title="할 일">
        <Empty>
          <Icon name="check" /> 남은 일이 없습니다
        </Empty>
      </Pane>
    );

  const asked = url.searchParams.get("todo");
  const picked = asked === "errors" || (asked !== "inquiries" && !inquiries.count) ? "errors" : "inquiries";
  const [total, path, rows] = picked === "errors" ? [broken, "/errors", errors.rows] : [inquiries.count, "/inquiries", inquiries.rows];
  return (
    <TabPane
      label="할 일"
      tabs={[
        { id: "inquiries", label: `답할 문의 ${num(inquiries.count)}` },
        { id: "errors", label: `열린 오류 ${num(broken)}` },
      ]}
      picked={picked}
      onPick={(id) => go(withQuery(url, { todo: id }), { replace: true })}
    >
      {!total && <Empty>없습니다</Empty>}
      {picked === "inquiries"
        ? inquiries.rows.map((row) => (
            <a key={row.id} class="row todo" href={pageHref(url, "/inquiries", { id: String(row.id) })}>
              <AppIcon slug={row.app} />
              <span class="t">{row.preview}</span>
              <span class="m">{kindLabel[row.kind]}</span>
              <Wait since={row.created_at} />
            </a>
          ))
        : errors.rows.map((row) => (
            <a key={row.fingerprint} class="row todo is-error" href={pageHref(url, "/errors")}>
              <ErrorMark kind={row.kind} />
              <span class="t">
                {row.name} {row.path && <span class="m">{row.path}</span>}
              </span>
              <span class="n">{num(row.count)}회</span>
              <span class="m">{ago(row.last_seen)}</span>
            </a>
          ))}
      {total > rows.length && (
        <a class="more" href={pageHref(url, path)}>
          {num(total - rows.length)}건 더
        </a>
      )}
    </TabPane>
  );
}

/** 앱끼리 견준다. 앱 색은 여기에서만 쓴다. 막대의 눈금은 앞 기간의 자리다 */
function AppsPane({ url, data }: { url: URL; data: Overview }) {
  const { range, since } = data;
  const comparable = canCompare(since, range);
  const days = Math.max(countedDays(range, since), 1);
  const slugs = [...new Set([...known.map(({ slug }) => slug), ...data.apps.map(({ app }) => app)])];
  const rows = slugs.map((slug) => {
    const app = data.apps.find(({ app }) => app === slug);
    return { slug, now: app?.now ?? noApp, prev: comparable ? (app?.prev ?? noApp) : null };
  });
  const column = (id: keyof AppTotals, label: string, per = 1) => {
    const values = rows.map(({ now }) => now[id] / per);
    return { id, label, per, write: averages(values), top: Math.max(...values, ...rows.map(({ prev }) => (prev?.[id] ?? 0) / per), 1 / per) };
  };
  const rate = rows.some(({ now }) => now.viewers >= ENOUGH);
  const columns = [column("viewers", "본 사람"), column("converted", "받기·열기"), column("devices", "사용 중", days)];
  const [viewers, converted, devices] = columns;
  // 한 줄에 앱과 게임이 함께 있어 제목은 둘을 아우르고, 줄마다는 그 줄에 맞는 말로 적는다
  const named = (id: keyof AppTotals, label: string, slug: string) => (id === "converted" ? (isWeb(slug) ? "연 사람" : "받은 사람") : label);
  const meter = ({ id, label, per, write, top }: (typeof columns)[number], { slug, now, prev }: (typeof rows)[number]) => (
    <span class="meter">
      <span class="track">
        <i class={`is-${slug}`} style={{ width: `${(now[id] / per / top) * 100}%`, minWidth: now[id] ? "2px" : 0 }} />
        {prev !== null && prev[id] > 0 && <i class="was" style={{ left: `${(prev[id] / per / top) * 100}%` }} />}
      </span>
      <span class="sr-only">{named(id, label, slug)} </span>
      <span class="n">{write(now[id] / per)}</span>
    </span>
  );
  return (
    <section class={rate ? "pane app-table has-rate" : "pane app-table"} aria-labelledby="apps">
      <div class="app-row is-head">
        <div class="app-title">
          <h2 id="apps">앱</h2>
          {comparable && <span class="key is-was">이전</span>}
        </div>
        <span aria-hidden="true">{viewers.label}</span>
        <span aria-hidden="true">{converted.label}</span>
        {rate && (
          <span class="rate" aria-hidden="true">
            전환
          </span>
        )}
        <span aria-hidden="true">{devices.label}</span>
      </div>
      {rows.map((row) => (
        <a
          key={row.slug}
          class="row app-row"
          href={pageHref(url, "/apps", { app: row.slug })}
          {...hover(() => ({
            title: appName(row.slug),
            rows: [
              ...columns
                .filter(({ id }) => id !== "devices" || !isWeb(row.slug))
                .map(({ id, label, per, write }) => ({
                  value: write(row.now[id] / per),
                  label: named(id, label, row.slug) + (row.prev ? `, 이전 ${write(row.prev[id] / per)}` : ""),
                })),
              // 홈의 "바로 하기"처럼 소개를 거치지 않은 사람은 위의 수에 들지 않는다
              ...(row.now.downloaders > row.now.converted
                ? [{ value: num(row.now.downloaders - row.now.converted), label: `소개를 보지 않고 ${isWeb(row.slug) ? "연" : "받은"} 사람` }]
                : []),
            ],
          }))}
        >
          <AppIcon slug={row.slug} named={false} />
          <span class="t">{appName(row.slug)}</span>
          {meter(viewers, row)}
          {meter(converted, row)}
          {rate && (
            <span class="rate m">
              {row.now.viewers >= ENOUGH && (
                <>
                  <span class="sr-only">전환 </span>
                  {share(row.now.converted, row.now.viewers)}
                </>
              )}
            </span>
          )}
          {/* 게임에는 쓰는 기기를 세는 것이 없다 */}
          {!isWeb(row.slug) && meter(devices, row)}
        </a>
      ))}
    </section>
  );
}
