import { useRef } from "preact/hooks";
import type { AppDetail, AppList, AppTotals, Releases } from "../../shared/types.ts";
import { apps as known, appName, isWeb } from "../../shared/apps.ts";
import { shiftDay } from "../../shared/period.ts";
import { Spark, TimeChart } from "../chart.tsx";
import { canCompare, compare, countedDays, ENOUGH, share } from "../compare.ts";
import { useApi, type Loaded } from "../data.ts";
import { average, averages, dimValue, newerFirst, num } from "../format.ts";
import { AppIcon, Icon } from "../icons.tsx";
import { counted, points } from "../points.ts";
import { go, withQuery } from "../router.ts";
import { Info } from "../tip.tsx";
import { Cell, Empty, Failed, Fresh, PageTitle, Pane, PeriodBar, Skeleton, TabPane, Track, useMore } from "../ui.tsx";

const none: AppTotals = { viewers: 0, downloads: 0, downloaders: 0, converted: 0, devices: 0 };

/** 게임은 다운로드하지 않고 연다. 같은 수를 다른 말로 적는다 */
const words = (web: boolean) =>
  web ? { count: "바로 하기", did: "연", people: "연 사람" } : { count: "다운로드", did: "받은", people: "받은 사람" };

/** 어느 앱의 소개가 다운로드로 이어지나? 쓰는 사람은 새 버전으로 옮겨 갔나? */
export function AppsPage({ url }: { url: URL }) {
  const query = new URLSearchParams([...url.searchParams].filter(([key]) => ["period", "from", "to"].includes(key)));
  const list = useApi<AppList>(`/api/apps?${query}`);
  const { data } = list;

  const slugs = [...new Set([...known.map(({ slug }) => slug), ...(data?.apps ?? []).map(({ app }) => app)])];
  const viewers = (slug: string) => data?.apps.find(({ app }) => app === slug)?.now?.viewers ?? 0;
  // 고르지 않았으면 소개를 가장 많이 본 앱을 편다
  const picked =
    url.searchParams.get("app") ?? (data ? slugs.reduce((best, slug) => (viewers(slug) > viewers(best) ? slug : best)) : null);

  const empty = data?.since === null;
  const detail = useApi<AppDetail>(picked && !empty ? `/api/app?${new URLSearchParams([...query, ["app", picked]])}` : null);
  const repo = empty ? undefined : known.find((app) => app.slug === picked)?.releases;
  const files = useApi<Releases>(repo ? `/api/releases?app=${picked}` : null, { keep: false });
  const reload = () => {
    list.reload();
    detail.reload();
    files.reload();
  };

  // 칸의 수와 그래프는 따로 온다. 둘 다 올 때까지 앞서 함께 받은 것을 두어 서로 다른 기간이 섞이지 않게 한다
  const loading = list.loading || detail.loading;
  const shown = useRef<{ web: boolean; totals?: AppList["apps"][number]; detail: AppDetail }>(undefined);
  if (!loading && data && detail.data && picked)
    shown.current = { web: isWeb(picked), totals: data.apps.find(({ app }) => app === picked), detail: detail.data };
  const web = shown.current?.web ?? false;
  const error = list.error ?? detail.error;

  return (
    <>
      <PageTitle title="앱" />
      <PeriodBar url={url} loaded={{ at: list.at, reload }}>
        {data && !empty && (
          <div class="seg picker" role="group" aria-label="앱">
            {slugs.map((slug) => (
              <button
                key={slug}
                type="button"
                aria-pressed={slug === picked}
                onClick={() => go(withQuery(url, { app: slug }))}
              >
                <AppIcon slug={slug} named={false} />
                <span>{appName(slug)}</span>
              </button>
            ))}
          </div>
        )}
      </PeriodBar>
      {error ? (
        <Failed error={error} retry={reload} />
      ) : empty ? (
        <section class="board is-empty">
          <Empty>아직 기록이 없습니다</Empty>
        </section>
      ) : !shown.current ? (
        <Skeleton height={500} />
      ) : (
        <Fresh loading={loading}>
          <Board url={url} web={web} data={shown.current.detail} now={shown.current.totals?.now ?? none} prev={shown.current.totals?.prev ?? none} />
          <div class="pair">
            <Sources rows={shown.current.detail.sources} web={web} />
            <Lists url={url} data={shown.current.detail} web={web} />
          </div>
          {repo && <Github repo={repo} files={files} />}
        </Fresh>
      )}
    </>
  );
}

function Board({ url, web, data, now, prev }: { url: URL; web: boolean; data: AppDetail; now: AppTotals; prev: AppTotals }) {
  const word = words(web);
  const { range, since } = data;
  const comparable = canCompare(since, range);
  const days = Math.max(countedDays(range, since), 1);
  const metrics = [
    { id: "viewers", label: "본 사람", shape: "line", per: 1, info: `앱 소개를 본 사람${range.days > 1 ? ", 날마다 더한 수" : ""}` },
    { id: "downloads", label: word.count, shape: "bar", per: 1, info: undefined },
    { id: "devices", label: "사용 중", shape: "line", per: days, info: `업데이트를 확인한 기기${range.days > 1 ? ", 하루 평균" : ""}` },
  ] as const;
  const asked = metrics.find(({ id }) => id === url.searchParams.get("metric"));
  const picked = asked && !(web && asked.id === "devices") ? asked : metrics[0];
  const cell = ({ id, label, per, info }: (typeof metrics)[number]) => (
    <Cell
      name={label}
      info={info}
      value={num(average(now[id] / per))}
      result={compare(now[id], prev[id], comparable, per)}
      range={range}
      on={picked.id === id}
      onPick={() => go(withQuery(url, { metric: id === "viewers" ? null : id }), { replace: true })}
    >
      {data.unit === "day" && <Spark points={points(data, counted(id))} partial={range.partial} />}
    </Cell>
  );
  const direct = now.downloaders - now.converted;
  const [viewers, downloads, devices] = metrics;
  return (
    <section class="board">
      <div class="cells" role="group" aria-label="그래프에 놓을 수">
        {cell(viewers)}
        {/* 날마다의 사람 수는 DB 가 돌려주지 않아 그래프로 그릴 수 없다. 횟수로 대신 그리지 않고 누르지 않는 칸으로 둔다 */}
        <Cell
          name={word.people}
          info={`소개를 본 그날 ${word.people}${direct > 0 ? `. 보지 않고 ${word.did} ${num(direct)}명은 뺌` : ""}`}
          value={num(now.converted)}
          result={compare(now.converted, prev.converted, comparable)}
          range={range}
        >
          {now.viewers > 0 && (
            <div class="cell-rate">
              {now.viewers >= ENOUGH && <p>전환 {share(now.converted, now.viewers)}</p>}
              <Part whole={now.viewers} part={now.converted} top={now.viewers} />
            </div>
          )}
        </Cell>
        {cell(downloads)}
        {!web && cell(devices)}
      </div>
      <TimeChart
        points={points(data, counted(picked.id))}
        range={range}
        unit={data.unit}
        since={since}
        label={picked.label}
        shape={picked.shape}
        height={260}
      />
    </section>
  );
}

/** 회색이 소개를 본 사람, 그 안의 잉크가 그날 받은 사람 */
const Part = ({ whole, part, top }: { whole: number; part: number; top: number }) => (
  <span class="track" aria-hidden="true">
    <i class="is-quiet" style={{ width: `${(whole / top) * 100}%`, minWidth: "2px" }} />
    {part > 0 && <i class={part < whole ? "is-inner" : ""} style={{ width: `${(part / top) * 100}%`, minWidth: "2px" }} />}
  </span>
);

/** 어디서 온 사람이 다운로드하나 */
function Sources({ rows, web }: { rows: AppDetail["sources"]; web: boolean }) {
  const { people } = words(web);
  const { seen, button } = useMore(rows, 6);
  const top = Math.max(1, ...rows.map((row) => row.viewers));
  const rate = rows.some((row) => row.viewers >= ENOUGH);
  return (
    <section class={rate ? "pane sources has-rate" : "pane sources"} aria-labelledby="sources">
      <div class="pane-head">
        <h2 id="sources">유입</h2>
        <span class="key is-box is-prev">본 사람</span>
        <span class="key is-box">{people}</span>
        {rate && <span>전환</span>}
      </div>
      {!rows.length && <Empty>없습니다</Empty>}
      {seen.map((row) => {
        const name = row.via === "utm" ? row.value : dimValue("referrer", row.value);
        return (
          <div key={`${row.via} ${row.value}`} class="row">
            <span class="named">
              <span class="t" title={name}>
                {name}
              </span>
              {row.via === "utm" && <span class="m">캠페인</span>}
            </span>
            <Part whole={row.viewers} part={row.converted} top={top} />
            <span class="m">
              <span class="sr-only">본 사람 </span>
              {num(row.viewers)}
            </span>
            <span class="n">
              <span class="sr-only">{people} </span>
              {num(row.converted)}
            </span>
            {rate && (
              <span class="m">
                {row.viewers >= ENOUGH && (
                  <>
                    <span class="sr-only">전환 </span>
                    {share(row.converted, row.viewers)}
                  </>
                )}
              </span>
            )}
          </div>
        );
      })}
      {button}
    </section>
  );
}

const lists = [
  { id: "version", label: "버전" },
  { id: "using", label: "쓰는 나라" },
  { id: "loaded", label: "받은 나라" },
  { id: "os", label: "받은 OS" },
] as const;

const webLists = [
  { id: "loaded", label: "연 나라" },
  { id: "os", label: "연 OS" },
] as const;

function Lists({ url, data, web }: { url: URL; data: AppDetail; web: boolean }) {
  const tabs = web ? webLists : lists;
  const { id } = tabs.find((list) => list.id === url.searchParams.get("list")) ?? tabs[0];
  const { range, since } = data;
  const country = (row: { value: string; people: number }) => ({ key: row.value, name: dimValue("country", row.value), value: row.people });
  const rows: Record<typeof id, ListRow[]> = {
    // 새 버전부터 놓고 가장 새것만 진하게 그려, 옮겨 갔는지 한눈에 보이게 한다
    version: [...data.versions].sort((a, b) => newerFirst(a.version, b.version)).map((row, index) => ({
      key: row.version,
      name: row.version || "알 수 없음",
      value: row.recent,
      quiet: index > 0,
    })),
    using: data.device_countries.map(country),
    loaded: data.download_countries.map(country),
    os: data.download_os.map((row) => ({ key: row.value, name: dimValue("os", row.value), value: row.people })),
  };
  // 버전과 쓰는 나라는 날마다 센 기기를 더해 온다. 위의 "사용 중"과 맞도록 하루 평균으로 나눈다. 버전은 마지막 이레만 센다
  const week = shiftDay(range.to, -6);
  const days = { version: countedDays({ from: range.from > week ? range.from : week, to: range.to }, since), using: countedDays(range, since), loaded: 1, os: 1 }[id];
  return (
    <TabPane
      label={web ? "연 나라와 기기" : "쓰는 버전과 받은 기기"}
      tabs={tabs}
      picked={id}
      onPick={(next) => go(withQuery(url, { list: next === tabs[0].id ? null : next }), { replace: true })}
      caps={days > 1 && `${days}일 평균`}
    >
      <List key={id} rows={rows[id]} days={Math.max(days, 1)} />
    </TabPane>
  );
}

interface ListRow {
  key: string;
  name: string;
  value: number;
  quiet?: boolean;
}

function List({ rows, days }: { rows: ListRow[]; days: number }) {
  const { seen, button } = useMore(rows, 7);
  const top = Math.max(1, ...rows.map((row) => row.value));
  const whole = rows.reduce((sum, row) => sum + row.value, 0);
  const rate = whole >= ENOUGH;
  const write = averages(rows.map((row) => row.value / days));
  if (!rows.length) return <Empty>없습니다</Empty>;
  return (
    <>
      {seen.map((row) => (
        <div key={row.key} class={rate ? "row facet is-short has-share" : "row facet is-short"}>
          <span class="t" title={row.name}>
            {row.name}
          </span>
          <Track value={row.value} top={top} quiet={row.quiet} />
          <span class="n">{write(row.value / days)}</span>
          {rate && <span class="m">{share(row.value, whole)}</span>}
        </div>
      ))}
      {button}
    </>
  );
}

/** GitHub 가 세는 수. 저장소가 아직 없으면 아무것도 그리지 않는다 */
function Github({ repo, files }: { repo: string; files: Loaded<Releases> }) {
  const { data, error } = files;
  if (!error && !data?.found) return null;
  const rows = (data?.releases ?? []).flatMap((release) =>
    release.files.map((file) => ({ key: `${release.tag}/${file.name}`, name: `${release.tag} ${file.name}`, value: file.downloads })),
  );
  return (
    <Pane
      title="GitHub"
      class="is-wide"
      caps={
        <>
          <Info name="GitHub 가 센 다운로드" text="올린 뒤로 지금까지의 합. 앱이 스스로 받은 것도 섞일 수 있다" />
          <a class="icon-button" href={`https://github.com/${repo}/releases`} target="_blank" rel="noopener noreferrer" aria-label="GitHub 에서 보기" title="GitHub 에서 보기">
            <Icon name="out" />
          </a>
        </>
      }
    >
      {error ? <Failed error={error} text="가져오지 못했습니다" retry={files.reload} /> : <Files rows={rows} />}
    </Pane>
  );
}

function Files({ rows }: { rows: { key: string; name: string; value: number }[] }) {
  const { seen, button } = useMore(rows, 6);
  const top = Math.max(1, ...rows.map((row) => row.value));
  if (!rows.length) return <Empty>없습니다</Empty>;
  return (
    <>
      {seen.map((row) => (
        <div key={row.key} class="row facet">
          <span class="t" title={row.name}>
            {row.name}
          </span>
          <Track value={row.value} top={top} />
          <span class="n">{num(row.value)}</span>
        </div>
      ))}
      {button}
    </>
  );
}
