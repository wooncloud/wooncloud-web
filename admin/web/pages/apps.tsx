import type { AppDetail, AppList, AppTotals, Releases } from "../../shared/types.ts";
import { apps as known, appName } from "../../shared/apps.ts";
import { TimeChart } from "../chart.tsx";
import { canCompare, compare, countedDays, ENOUGH, share } from "../compare.ts";
import { useApi } from "../data.ts";
import { average, dimValue, num, plainDay } from "../format.ts";
import { go, withQuery } from "../router.ts";
import { BarList, Delta, Empty, Failed, Fresh, Icon, PageHead, PeriodPicker, prevLine, prevName, Section, Skeleton } from "../ui.tsx";

const none: AppTotals = { viewers: 0, downloads: 0, downloaders: 0, converted: 0, devices: 0 };
const metrics = [
  { id: "downloads", label: "내려받기", shape: "bar" },
  { id: "viewers", label: "소개 본 사람", shape: "line" },
  { id: "devices", label: "쓰인 설치본", shape: "line" },
] as const;

/** 어느 앱의 소개가 내려받기로 이어지나? 쓰는 사람은 새 버전으로 옮겨 갔나? */
export function AppsPage({ url }: { url: URL }) {
  const query = new URLSearchParams([...url.searchParams].filter(([key]) => ["period", "from", "to"].includes(key)));
  const loaded = useApi<AppList>(`/api/apps?${query}`);
  const { data, error, loading } = loaded;

  const slugs = [...new Set([...known.map(({ slug }) => slug), ...(data?.apps ?? []).map(({ app }) => app)])];
  const totals = (slug: string) => data?.apps.find(({ app }) => app === slug)?.now ?? none;
  const asked = url.searchParams.get("app");
  // 고르지 않았으면 소개를 가장 많이 본 앱을 편다
  const picked = asked ?? slugs.reduce((best, slug) => (totals(slug).viewers > totals(best).viewers ? slug : best));
  const days = data ? countedDays(data.range, data.since) : 1;

  return (
    <>
      <PageHead title="앱" />
      <PeriodPicker url={url} range={data?.range} loaded={loaded} />
      {error ? (
        <Failed error={error} retry={loaded.reload} />
      ) : !data ? (
        <Skeleton rows={6} height={40} />
      ) : data.since === null ? (
        <Empty title="아직 앱 기록이 없습니다">
          누군가 앱 소개를 보거나 내려받거나, 설치한 앱이 새 버전을 물으면 여기에 쌓입니다.
        </Empty>
      ) : (
        <Fresh loading={loading}>
          <table class="table stack">
            <thead>
              <tr>
                <th scope="col">앱</th>
                <th scope="col">소개 본 사람</th>
                <th scope="col">그날 내려받은 비율</th>
                <th scope="col">내려받기</th>
                <th scope="col">쓰이는 앱{data.range.days > 1 && " (하루 평균)"}</th>
                <th scope="col">많이 쓰는 버전</th>
              </tr>
            </thead>
            <tbody>
              {slugs.map((slug) => {
                const now = totals(slug);
                return (
                  <tr key={slug} class={slug === picked ? "is-picked" : ""}>
                    <th scope="row">
                      <a href={withQuery(url, { app: slug })} aria-current={slug === picked ? "true" : undefined}>
                        {appName(slug)}
                      </a>
                    </th>
                    <td data-label="소개 본 사람">{num(now.viewers)}</td>
                    <td data-label="그날 내려받은 비율">{share(now.converted, now.viewers)}</td>
                    <td data-label="내려받기">{num(now.downloads)}</td>
                    <td data-label="쓰이는 앱">{num(average(now.devices / Math.max(days, 1)))}</td>
                    <td data-label="많이 쓰는 버전">{data.apps.find(({ app }) => app === slug)?.version ?? "–"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p class="quiet">
            비율은 소개를 본 바로 그날 내려받은 사람만 셉니다. 날을 넘겨 내려받은 사람은 이어 볼 수 없습니다. 본 사람이 30명이 안 되면 비율 대신 사람 수를 적습니다.
          </p>
        </Fresh>
      )}
      {data && data.since !== null && !error && (
        <Detail
          key={picked}
          url={url}
          slug={picked}
          query={query}
          now={totals(picked)}
          prev={data.apps.find(({ app }) => app === picked)?.prev ?? none}
        />
      )}
    </>
  );
}

function Detail({ url, slug, query, now, prev }: { url: URL; slug: string; query: URLSearchParams; now: AppTotals; prev: AppTotals }) {
  const loaded = useApi<AppDetail>(`/api/app?${new URLSearchParams([...query, ["app", slug]])}`);
  const { data, error, loading } = loaded;
  const metric = metrics.find(({ id }) => id === url.searchParams.get("metric")) ?? metrics[0];

  return (
    <section class="detail" aria-labelledby="app-detail">
      <h2 id="app-detail" class="detail-title">{appName(slug)}</h2>
      {error ? (
        <Failed error={error} retry={loaded.reload} />
      ) : !data ? (
        <Skeleton rows={3} height={72} />
      ) : (
        <Fresh loading={loading}>
          <Path now={now} />
          <div class="chart-tools">
            <div class="segmented" role="group" aria-label="그래프에 놓을 수 고르기">
              {metrics.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={metric.id === id}
                  onClick={() => go(withQuery(url, { metric: id === "downloads" ? null : id }), { replace: true })}
                >
                  {label}
                </button>
              ))}
            </div>
            {metric.id !== "devices" && (
              <p class="chart-sum">
                <strong>{num(now[metric.id])}</strong>{" "}
                <Delta result={compare(now[metric.id], prev[metric.id], canCompare(data.since, data.range))} name={prevName(data.range)} />
              </p>
            )}
          </div>
          <TimeChart
            series={data.series}
            metric={metric.id}
            unit={data.unit}
            label={metric.label}
            prevLabel={canCompare(data.since, data.range) ? prevLine(data.range) : undefined}
            since={data.since}
            partial={data.range.partial}
            shape={metric.shape}
          />

          {!canCompare(data.since, data.range) && data.since && (
            <p class="quiet">{plainDay(data.since)}부터 기록해서 앞 기간과는 아직 견주지 않습니다.</p>
          )}

          <div class="grid-2">
            <Section title="어디서 온 사람이 내려받나" note="그날 사이트에 처음 들어온 곳">
              <BarList
                head={["들어온 곳", "소개 본 사람", "내려받은 사람"]}
                rows={data.sources.map((row) => ({
                  key: `${row.via} ${row.value}`,
                  label: row.via === "utm" ? `${row.value} (utm_source)` : dimValue("referrer", row.value),
                  value: row.viewers,
                  cells: [
                    num(row.viewers),
                    num(row.converted) + (row.viewers >= ENOUGH ? ` (${share(row.converted, row.viewers)})` : ""),
                  ],
                }))}
                empty="이 기간에 소개를 본 사람이 없습니다."
              />
            </Section>
            <Section
              title="쓰이는 버전"
              note={data.range.days > 7 ? "막대는 마지막 7일. 옛 버전이 줄어드는지 봅니다" : "이 기간에 새 버전을 물어본 설치본. 날마다 센 수를 더했습니다"}
            >
              <BarList
                head={["버전", data.range.days > 7 ? "마지막 7일" : "이 기간", "마지막으로 본 날"]}
                rows={data.versions.map((row) => ({
                  key: row.version,
                  label: row.version || "버전을 알리지 않음",
                  value: row.recent,
                  cells: [num(row.recent), plainDay(row.last_day)],
                }))}
                empty="이 기간에 새 버전을 물어본 앱이 없습니다."
              />
            </Section>
          </div>
          <div class="grid-3">
            <Section title="내려받은 기기">
              <BarList
                head={["OS", "사람"]}
                rows={data.download_os.map((row) => ({ key: row.value, label: dimValue("os", row.value), value: row.people, cells: [num(row.people)] }))}
                empty="이 기간에 내려받은 사람이 없습니다."
              />
              {data.download_os.some((row) => row.people > 0 && row.value !== "macos" && row.value !== "") && (
                <p class="note after-bars">맥이 아닌 기기에서는 앱을 열 수 없습니다.</p>
              )}
            </Section>
            <Section title="내려받은 나라">
              <Countries rows={data.download_countries} head="사람" empty="이 기간에 내려받은 사람이 없습니다." />
            </Section>
            <Section title="쓰는 나라">
              <Countries rows={data.device_countries} head="설치본" empty="이 기간에 새 버전을 물어본 앱이 없습니다." />
            </Section>
          </div>
          <Github slug={slug} />
        </Fresh>
      )}
    </section>
  );
}

const Countries = ({ rows, head, empty }: { rows: { value: string; people: number }[]; head: string; empty: string }) => (
  <BarList
    head={["나라", head]}
    show={5}
    rows={rows.map((row) => ({ key: row.value, label: dimValue("country", row.value), value: row.people, cells: [num(row.people)] }))}
    empty={empty}
  />
);

/** 소개를 본 사람에서 내려받은 사람까지 */
function Path({ now }: { now: AppTotals }) {
  const direct = now.downloaders - now.converted;
  if (!now.viewers && !now.downloaders) return <p class="path-text">이 기간에는 소개를 본 사람도 내려받은 사람도 없습니다.</p>;
  return (
    <div class="path-block">
      <p class="path-text">
        {now.viewers ? (
          <>
            소개를 본 <strong>{num(now.viewers)}명</strong> 가운데 <strong>{num(now.converted)}명</strong>이 그날 내려받았습니다
            {now.viewers >= ENOUGH && ` (${share(now.converted, now.viewers)})`}.
          </>
        ) : (
          "소개를 본 사람은 없습니다."
        )}
        {direct > 0 && ` 소개를 거치지 않고 내려받은 사람이 ${num(direct)}명 더 있습니다.`}
      </p>
      {now.viewers > 0 && (
        <span class="meter" aria-hidden="true">
          <span style={{ width: `${(now.converted / now.viewers) * 100}%` }} />
        </span>
      )}
    </div>
  );
}

/** GitHub 가 세는 수. 저장소가 아직 없으면 아무것도 그리지 않는다 */
function Github({ slug }: { slug: string }) {
  const repo = known.find((app) => app.slug === slug)?.releases;
  const { data, error } = useApi<Releases>(repo ? `/api/releases?app=${slug}` : null);
  if (!repo || (!error && !data?.found)) return null;
  return (
    <Section
      title="GitHub 가 센 내려받기"
      note="올린 뒤로 지금까지의 합. 고른 기간과 상관없고, 앱이 스스로 받은 것도 섞일 수 있습니다"
      aside={
        <a class="more" href={`https://github.com/${repo}/releases`} target="_blank" rel="noopener noreferrer">
          GitHub 에서 보기 <Icon name="out" size={14} />
        </a>
      }
    >
      {error ? (
        <p class="quiet">{error.message}</p>
      ) : (
        <BarList
          head={["파일", "내려받기"]}
          mono
          rows={(data?.releases ?? []).flatMap((release) =>
            release.files.map((file) => ({
              key: `${release.tag}/${file.name}`,
              label: `${release.tag} ${file.name}`,
              value: file.downloads,
              cells: [num(file.downloads)],
            })),
          )}
          empty="아직 올린 파일이 없습니다."
        />
      )}
    </Section>
  );
}
