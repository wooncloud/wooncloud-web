import type { AppTotals, Overview, OverviewTotals, Todo } from "../../shared/types.ts";
import { apps as known, appName } from "../../shared/apps.ts";
import { TimeChart } from "../chart.tsx";
import { canCompare, compare, countedDays } from "../compare.ts";
import { useApi, type Loaded } from "../data.ts";
import { ago, average, elapsed, errorLabel, kindLabel, num, plainDay } from "../format.ts";
import { go, pageHref, withQuery } from "../router.ts";
import { Delta, Empty, Failed, Fresh, Icon, PageHead, PeriodPicker, prevLine, prevName, Section, Skeleton } from "../ui.tsx";

const metrics = [
  { id: "visitors", label: "방문자", note: "날마다 센 사람을 더한 수", shape: "line" },
  { id: "views", label: "페이지 보기", note: "페이지가 열린 횟수", shape: "line" },
  { id: "downloads", label: "내려받기", note: "내려받기를 누른 횟수", shape: "bar" },
  { id: "devices", label: "쓰이는 앱", note: "하루 평균, 새 버전을 물어본 설치본", shape: "line" },
] as const;

/** 하루만 볼 때는 더하거나 고르게 나눈 수가 아니다 */
const oneDay: Partial<Record<string, string>> = {
  visitors: "그날 온 사람",
  devices: "그날 새 버전을 물어본 설치본",
};

const none: OverviewTotals = { visitors: 0, views: 0, downloads: 0, devices: 0 };
const noApp: AppTotals = { viewers: 0, downloads: 0, downloaders: 0, converted: 0, devices: 0 };

/** 지금 손댈 것이 있나? 앞 기간보다 나아졌나? */
export function OverviewPage({ url, todo }: { url: URL; todo: Loaded<Todo> }) {
  const query = new URLSearchParams([...url.searchParams].filter(([key]) => ["period", "from", "to"].includes(key)));
  const loaded = useApi<Overview>(`/api/overview?${query}`);
  const { data, error, loading } = loaded;
  const metric = metrics.find(({ id }) => id === url.searchParams.get("metric")) ?? metrics[0];

  return (
    <>
      <PageHead title="한눈에" />
      <TodoPanel url={url} todo={todo} />
      <PeriodPicker url={url} range={data?.range} loaded={loaded} />
      {error ? (
        <Failed error={error} retry={loaded.reload} />
      ) : !data ? (
        <Skeleton rows={3} height={88} />
      ) : data.since === null ? (
        <Empty title="아직 기록이 없습니다">
          누군가 wooncloud.com 을 열거나, 앱을 내려받거나, 설치한 앱이 새 버전을 물으면 여기에 쌓입니다.
        </Empty>
      ) : (
        <Fresh loading={loading}>
          <Numbers url={url} data={data} picked={metric.id} />
          <TimeChart
            series={data.series}
            metric={metric.id}
            unit={data.unit}
            label={metric.id === "devices" ? "쓰인 설치본" : metric.label}
            prevLabel={canCompare(data.since, data.range) ? prevLine(data.range) : undefined}
            since={data.since}
            partial={data.range.partial}
            shape={metric.shape}
          />
          <AppRows url={url} data={data} />
        </Fresh>
      )}
    </>
  );
}

function TodoPanel({ url, todo }: { url: URL; todo: Loaded<Todo> }) {
  const { data, error } = todo;
  if (error) return <Failed error={error} retry={todo.reload} />;
  if (!data)
    return (
      <div class="todo is-waiting" role="status">
        <span class="sr-only">손댈 것을 불러오는 중</span>
      </div>
    );
  const { inquiries, errors } = data;
  const broken = errors.error + errors.security;
  if (!inquiries.count && !broken)
    return (
      <p class="todo-clear">
        <Icon name="check" /> 답할 문의도 열린 오류도 없습니다.
      </p>
    );
  return (
    <section class="todo" aria-label="지금 손댈 것">
      <div class="todo-half">
        <h2>
          <a href={pageHref(url, "/inquiries")}>
            <strong>{num(inquiries.count)}</strong> 답할 문의
          </a>
        </h2>
        {inquiries.oldest ? (
          <p class="todo-note">가장 오래된 것은 {elapsed(inquiries.oldest).text || "방금"}{elapsed(inquiries.oldest).text && "째 기다립니다"}</p>
        ) : (
          <p class="todo-note">모두 답했습니다</p>
        )}
        <ul>
          {inquiries.rows.map((row) => (
            <li key={row.id}>
              <a href={pageHref(url, "/inquiries", { id: String(row.id) })}>
                <span class="todo-title">
                  {appName(row.app)} · {kindLabel[row.kind]}
                </span>
                <span class="todo-text">{row.preview}</span>
                <span class="todo-time">{ago(row.created_at)}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div class="todo-half">
        <h2>
          <a href={pageHref(url, "/errors")}>
            <strong>{num(broken)}</strong> 열린 오류
          </a>
        </h2>
        <p class="todo-note">
          {broken ? `오류 ${num(errors.error)} · 보안 신호 ${num(errors.security)}` : "모두 해결했습니다"}
        </p>
        <ul>
          {errors.rows.map((row) => (
            <li key={row.fingerprint}>
              <a href={pageHref(url, "/errors")}>
                <span class="todo-title">
                  {errorLabel[row.kind]} · {num(row.count)}번
                </span>
                <span class="todo-text">
                  {row.name}
                  {row.path && ` · ${row.path}`}
                </span>
                <span class="todo-time">{ago(row.last_seen)}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Numbers({ url, data, picked }: { url: URL; data: Overview; picked: string }) {
  const comparable = canCompare(data.since, data.range);
  const now = data.now ?? none;
  const prev = data.prev ?? none;
  const days = countedDays(data.range, data.since);
  const value = (totals: OverviewTotals, id: keyof OverviewTotals, count: number) =>
    id === "devices" ? average(totals.devices / Math.max(count, 1)) : totals[id];
  return (
    <>
      <div class="tiles" role="group" aria-label="그래프에 놓을 수 고르기">
        {metrics.map(({ id, label, note }) => {
          const current = value(now, id, days);
          return (
            <button
              key={id}
              type="button"
              class="tile"
              aria-pressed={picked === id}
              onClick={() => go(withQuery(url, { metric: id === "visitors" ? null : id }), { replace: true })}
            >
              <span class="tile-label">{label}</span>
              <span class="tile-value">{num(current)}</span>
              <Delta result={compare(current, value(prev, id, data.range.days), comparable)} name={prevName(data.range)} />
              <span class="tile-note">{data.range.days === 1 ? (oneDay[id] ?? note) : note}</span>
            </button>
          );
        })}
      </div>
      {!comparable && data.since && (
        <p class="quiet">
          {plainDay(data.since)}부터 기록해서 앞 기간과는 아직 견주지 않습니다.
        </p>
      )}
    </>
  );
}

function AppRows({ url, data }: { url: URL; data: Overview }) {
  const days = countedDays(data.range, data.since);
  const slugs = [...new Set([...known.map(({ slug }) => slug), ...data.apps.map(({ app }) => app)])];
  return (
    <Section title="앱" note="이 기간에 앱마다 소개를 보고, 내려받고, 쓴 수">
      <table class="table stack">
        <thead>
          <tr>
            <th scope="col">앱</th>
            <th scope="col">소개 본 사람</th>
            <th scope="col">내려받기</th>
            <th scope="col">쓰이는 앱{data.range.days > 1 && " (하루 평균)"}</th>
          </tr>
        </thead>
        <tbody>
          {slugs.map((slug) => {
            const now = data.apps.find(({ app }) => app === slug)?.now ?? noApp;
            return (
              <tr key={slug}>
                <th scope="row">
                  <a href={pageHref(url, "/apps", { app: slug })}>{appName(slug)}</a>
                </th>
                <td data-label="소개 본 사람">{num(now.viewers)}</td>
                <td data-label="내려받기">{num(now.downloads)}</td>
                <td data-label="쓰이는 앱">{num(average(now.devices / Math.max(days, 1)))}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Section>
  );
}
