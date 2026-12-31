import { visitDims, type VisitDim, type Visits, type VisitTotals } from "../../shared/types.ts";
import { HourChart, Spark, TimeChart } from "../chart.tsx";
import { canCompare, compare, compareRatio, ENOUGH, share, type Comparison } from "../compare.ts";
import { useApi } from "../data.ts";
import { average, dimLabel, dimValue, num } from "../format.ts";
import { Icon } from "../icons.tsx";
import { counted, perVisitor, points } from "../points.ts";
import { go, withQuery } from "../router.ts";
import { hover } from "../tip.tsx";
import { Cell, Empty, Failed, Fresh, PageTitle, PeriodBar, Skeleton, TabPane, Track, useMore } from "../ui.tsx";

const none: VisitTotals = { visitors: 0, views: 0, pages: 0, single: 0 };
const metrics = [
  { id: "visitors", label: "방문자", read: counted("visitors") },
  { id: "views", label: "조회", read: counted("views") },
  { id: "per", label: "1인당 조회", read: perVisitor },
] as const;

/** 누가, 어디서, 무엇을 보러 오나? */
export function VisitsPage({ url }: { url: URL }) {
  const query = new URLSearchParams(
    [...url.searchParams].filter(([key]) => ["period", "from", "to", ...visitDims].includes(key)),
  );
  const loaded = useApi<Visits>(`/api/visits?${query}`);
  const { data, error, loading } = loaded;
  const picked = visitDims.filter((dim) => url.searchParams.has(dim));

  return (
    <>
      <PageTitle title="방문" />
      <PeriodBar url={url} loaded={loaded}>
        {picked.map((dim) => {
          const name = dimValue(dim, url.searchParams.get(dim) ?? "");
          return (
            <button
              key={dim}
              type="button"
              class="chip"
              aria-label={`${dimLabel[dim]} ${name} 조건 빼기`}
              onClick={() => go(withQuery(url, { [dim]: null }))}
            >
              <span>{name}</span>
              <Icon name="close" size={15} />
            </button>
          );
        })}
        {picked.length > 1 && (
          <button type="button" class="more" onClick={() => go(withQuery(url, Object.fromEntries(picked.map((dim) => [dim, null]))))}>
            모두 빼기
          </button>
        )}
      </PeriodBar>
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
          <Report url={url} data={data} filtered={picked.length > 0} />
        </Fresh>
      )}
    </>
  );
}

function Report({ url, data, filtered }: { url: URL; data: Visits; filtered: boolean }) {
  const { range, since } = data;
  const comparable = canCompare(since, range);
  const now = data.now ?? none;
  const prev = data.prev ?? none;
  const picked = metrics.find(({ id }) => id === url.searchParams.get("metric")) ?? metrics[0];

  if (!now.visitors && !(comparable && prev.visitors))
    return (
      <section class="board is-empty">
        <Empty>{filtered ? "조건에 맞는 방문이 없습니다" : "방문이 없습니다"}</Empty>
      </section>
    );

  const cells: Record<string, { value: string; result: Comparison; write?: (value: number) => string }> = {
    visitors: { value: num(now.visitors), result: compare(now.visitors, prev.visitors, comparable) },
    views: { value: num(now.views), result: compare(now.views, prev.views, comparable) },
    // 그래프와 같은 것을 세도록 조건에 맞는 조회만 나눈다
    per: {
      value: now.visitors ? (now.views / now.visitors).toFixed(1) : "–",
      result: compareRatio({ part: now.views, whole: now.visitors }, { part: prev.views, whole: prev.visitors }, comparable, "mean"),
      write: (value) => value.toFixed(1),
    },
  };
  const single = compareRatio({ part: now.single, whole: now.visitors }, { part: prev.single, whole: prev.visitors }, comparable, "share");
  // 비율의 차이는 퍼센트포인트로 적는다
  const bounce = single.kind === "none" ? single : { ...single, prev: single.prev * 100, diff: single.diff * 100 };

  return (
    <>
      <section class="board">
        <div class="cells" role="group" aria-label="그래프에 놓을 수">
          {metrics.map(({ id, label, read }) => (
            <Cell
              key={id}
              name={label}
              info={id === "visitors" && range.days > 1 ? "날마다 센 사람을 더한 수" : undefined}
              {...cells[id]}
              range={range}
              on={picked.id === id}
              onPick={() => go(withQuery(url, { metric: id === "visitors" ? null : id }), { replace: true })}
            >
              {data.unit === "day" && <Spark points={points(data, read)} partial={range.partial} />}
            </Cell>
          ))}
          <Cell
            name="이탈률"
            info="그날 한 장만 보고 나간 사람"
            value={share(now.single, now.visitors)}
            result={bounce}
            range={range}
            write={(value) => `${num(average(value))}%`}
            upIsGood={false}
            unit="%p"
          />
        </div>
        <TimeChart points={points(data, picked.read)} range={range} unit={data.unit} since={since} label={picked.label} whole={picked.id !== "per"} />
      </section>
      <div class="pair">
        <Facets url={url} data={data} name="what" label="무엇을 보고 어디서 왔나" dims={["path", "referrer", "utm"]} />
        <Facets url={url} data={data} name="who" label="누가 왔나" dims={["country", "device", "os", "browser", "lang"]} short />
      </div>
      {/* 하루만 볼 때는 위의 그래프가 이미 시간대별이다 */}
      {data.unit === "day" && <HourChart hours={data.hours} />}
    </>
  );
}

function Facets({ url, data, name, label, dims, short }: {
  url: URL;
  data: Visits;
  /** 고른 갈래를 적어 두는 주소의 이름 */
  name: string;
  label: string;
  dims: VisitDim[];
  short?: boolean;
}) {
  const dim = dims.find((id) => id === url.searchParams.get(name)) ?? dims[0];
  return (
    <TabPane
      label={label}
      tabs={dims.map((id) => ({ id, label: dimLabel[id] }))}
      picked={dim}
      onPick={(id) => go(withQuery(url, { [name]: id === dims[0] ? null : id }), { replace: true })}
      caps={url.searchParams.get("metric") === "views" ? "조회" : "방문자"}
    >
      <Facet key={dim} url={url} data={data} dim={dim} short={short} />
    </TabPane>
  );
}

/** 한 갈래의 목록. 누르면 나머지도 그 조건으로 걸러진다 */
function Facet({ url, data, dim, short }: { url: URL; data: Visits; dim: VisitDim; short?: boolean }) {
  const by = url.searchParams.get("metric") === "views" ? "views" : "visitors";
  const chosen = url.searchParams.get(dim);
  const facet = data.dims[dim];
  const rows = [...(facet?.rows ?? [])].sort((a, b) => b[by] - a[by]);
  // 다른 조건 때문에 고른 값이 목록에서 사라져도 다시 뺄 수 있게 남긴다
  if (chosen !== null && !rows.some((row) => row.value === chosen)) rows.unshift({ value: chosen, visitors: 0, views: 0 });
  const { seen, all, button } = useMore(rows, 8, (row) => row.value === chosen);
  const top = Math.max(1, ...rows.map((row) => row[by]));
  const whole = data.now?.[by] ?? 0;
  const hidden = (facet?.total ?? 0) - (facet?.rows.length ?? 0);
  if (!rows.length) return <Empty>없습니다</Empty>;
  return (
    <>
      {seen.map((row) => {
        const name = dimValue(dim, row.value);
        const picked = chosen === row.value;
        return (
          <button
            key={row.value}
            type="button"
            class={`row facet${short ? " is-short" : ""}`}
            aria-pressed={picked}
            onClick={() => go(withQuery(url, { [dim]: picked ? null : row.value }))}
            {...hover(() => ({
              title: name,
              rows: [
                { value: num(row.visitors), label: "방문자" },
                { value: num(row.views), label: "조회" },
                ...(whole >= ENOUGH && chosen === null ? [{ value: share(row[by], whole), label: "비중" }] : []),
              ],
            }))}
          >
            <span class="t">{name}</span>
            <Track value={row[by]} top={top} quiet={chosen !== null && !picked} />
            <span class="n">{num(row[by])}</span>
          </button>
        );
      })}
      {button}
      {all && hidden > 0 && <p class="rest">그 밖에 {num(hidden)}개</p>}
    </>
  );
}
