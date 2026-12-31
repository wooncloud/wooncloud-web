import { visitDims, type VisitDim, type Visits, type VisitTotals } from "../../shared/types.ts";
import { HourChart, TimeChart } from "../chart.tsx";
import { canCompare, compare, ENOUGH, share } from "../compare.ts";
import { useApi } from "../data.ts";
import { dimLabel, dimValue, num, plainDay } from "../format.ts";
import { go, withQuery } from "../router.ts";
import { BarList, Delta, Empty, Failed, Fresh, Icon, PageHead, PeriodPicker, prevLine, prevName, Section, Skeleton } from "../ui.tsx";

const none: VisitTotals = { visitors: 0, views: 0, pages: 0, single: 0 };

/** 누가, 어디서, 무엇을 보러 오나? */
export function VisitsPage({ url }: { url: URL }) {
  const query = new URLSearchParams(
    [...url.searchParams].filter(([key]) => ["period", "from", "to", ...visitDims].includes(key)),
  );
  const loaded = useApi<Visits>(`/api/visits?${query}`);
  const { data, error, loading } = loaded;
  const picked = visitDims.filter((dim) => url.searchParams.has(dim));
  const toggle = (dim: VisitDim, value: string) =>
    go(withQuery(url, { [dim]: url.searchParams.get(dim) === value ? null : value }));

  return (
    <>
      <PageHead title="방문" />
      <PeriodPicker url={url} range={data?.range} loaded={loaded} />
      {picked.length > 0 && (
        <div class="chips" role="group" aria-label="고른 조건">
          {picked.map((dim) => {
            const value = url.searchParams.get(dim) ?? "";
            return (
              <button key={dim} type="button" class="chip" onClick={() => toggle(dim, value)}>
                <span class="chip-dim">{dimLabel[dim]}</span>
                <span class="chip-value">{dimValue(dim, value)}</span>
                <Icon name="close" size={14} />
                <span class="sr-only">조건 빼기</span>
              </button>
            );
          })}
          {picked.length > 1 && (
            <button
              type="button"
              class="more"
              onClick={() => go(withQuery(url, Object.fromEntries(visitDims.map((dim) => [dim, null]))))}
            >
              모두 빼기
            </button>
          )}
        </div>
      )}
      {error ? (
        <Failed error={error} retry={loaded.reload} />
      ) : !data ? (
        <Skeleton rows={4} height={88} />
      ) : data.since === null ? (
        <Empty title="아직 방문 기록이 없습니다">누군가 wooncloud.com 을 열면 여기에 쌓입니다.</Empty>
      ) : (
        <Fresh loading={loading}>
          <Report url={url} data={data} filtered={picked.length > 0} toggle={toggle} />
        </Fresh>
      )}
    </>
  );
}

function Report({
  url,
  data,
  filtered,
  toggle,
}: {
  url: URL;
  data: Visits;
  filtered: boolean;
  toggle: (dim: VisitDim, value: string) => void;
}) {
  const comparable = canCompare(data.since, data.range);
  const now = data.now ?? none;
  const prev = data.prev ?? none;
  const name = prevName(data.range);

  const nothing = !now.visitors && (
    <Empty title={filtered ? "이 조건에 맞는 방문이 없습니다" : "이 기간에는 방문이 없습니다"}>
      {filtered
        ? "위의 조건을 하나씩 빼 보세요."
        : data.since && `기록은 ${plainDay(data.since)}부터 있습니다. 기간을 넓혀 보세요.`}
    </Empty>
  );
  if (nothing && !(comparable && prev.visitors)) return nothing;

  const list = (dim: VisitDim, show?: number) => {
    const facet = data.dims[dim];
    const chosen = url.searchParams.get(dim);
    const rows = (facet?.rows ?? []).map((row) => ({
      key: row.value,
      label: dimValue(dim, row.value),
      value: row.visitors,
      cells: [num(row.visitors), num(row.views)],
      picked: chosen === row.value,
    }));
    // 다른 조건 때문에 고른 값이 목록에서 사라져도 다시 뺄 수 있게 남긴다
    if (chosen !== null && !rows.some((row) => row.picked))
      rows.unshift({ key: chosen, label: dimValue(dim, chosen), value: 0, cells: ["0", "0"], picked: true });
    return (
      <BarList
        head={[dimLabel[dim], "방문자", "보기"]}
        rows={rows}
        show={show}
        hidden={(facet?.total ?? 0) - (facet?.rows.length ?? 0)}
        onPick={(row) => toggle(dim, row.key)}
        mono={dim === "path"}
      />
    );
  };

  return (
    <>
      {nothing}
      <dl class="figures">
        <div>
          <dt>방문자</dt>
          <dd>{num(now.visitors)}</dd>
          <dd><Delta result={compare(now.visitors, prev.visitors, comparable)} name={name} /></dd>
        </div>
        <div>
          <dt>페이지 보기</dt>
          <dd>{num(now.views)}</dd>
          <dd><Delta result={compare(now.views, prev.views, comparable)} name={name} /></dd>
        </div>
        <div>
          <dt>한 사람이 하루에 본 페이지</dt>
          <dd>{now.visitors ? num(now.pages / now.visitors) : "–"}</dd>
          <dd class="delta">{filtered ? "조건에 맞는 사람의 하루 전체" : "평균"}</dd>
        </div>
        <div>
          <dt>한 장만 보고 나간 사람</dt>
          <dd>{share(now.single, now.visitors)}</dd>
          <dd class="delta">{now.visitors >= ENOUGH ? `${num(now.single)}명` : "수가 적어 비율로 적지 않음"}</dd>
        </div>
      </dl>
      <TimeChart
        series={data.series}
        metric="visitors"
        unit={data.unit}
        label="방문자"
        prevLabel={comparable ? prevLine(data.range) : undefined}
        since={data.since}
        partial={data.range.partial}
      />
      <p class="quiet">
        방문자는 날마다 센 사람을 더한 수입니다. 쿠키를 쓰지 않아 날이 바뀌면 같은 사람인지 알 수 없고, 다시 온 사람도 셀 수 없습니다.
        {!comparable && data.since && ` ${plainDay(data.since)}부터 기록해서 앞 기간과는 아직 견주지 않습니다.`}
      </p>

      <div class="grid-2">
        <Section title="무엇을 보나" note="누르면 나머지도 그 조건으로 걸러집니다">
          {list("path", 10)}
        </Section>
        <Section title="어디서 오나" note="그날 처음 들어온 곳을 그날 본 페이지 전체에 붙였습니다">
          {list("referrer")}
          <div class="gap">{list("utm", 5)}</div>
        </Section>
      </div>
      <Section title="누가 오나">
        <div class="grid-3 who">
          <div>{list("country")}</div>
          <div>
            {list("device")}
            <div class="gap">{list("lang")}</div>
          </div>
          <div>
            {list("os")}
            <div class="gap">{list("browser")}</div>
          </div>
        </div>
      </Section>
      <Section title="언제 오나" note="한국 시간. 고른 기간의 방문자를 시각마다 모았습니다">
        <HourChart hours={data.hours} />
      </Section>
    </>
  );
}
