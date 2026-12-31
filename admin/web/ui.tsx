import type { ComponentChildren } from "preact";
import { useEffect, useId, useState } from "preact/hooks";
import { kstToday, presets, DEFAULT_PERIOD, shiftDay, type Range } from "../shared/period.ts";
import type { Comparison } from "./compare.ts";
import { average, clock, num, span } from "./format.ts";
import { LoggedOut, type Loaded } from "./data.ts";
import { go, withQuery } from "./router.ts";

const icons = {
  home: "M3 10.5 12 3l9 7.5M5.5 9v11h13V9M10 20v-6h4v6",
  inbox: "M3 13h5l1.5 3h5L16 13h5M3 13v6h18v-6M3 13l3-8h12l3 8",
  chart: "M4 20V10M10 20V4M16 20v-7M21 20H3",
  apps: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  alert: "M12 3 2.5 20h19zM12 10v4M12 17v.01",
  shield: "M12 3 4 6v6c0 4.5 3.3 7.6 8 9 4.7-1.4 8-4.5 8-9V6z",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5",
  device: "M3 5h18v11H3zM9 20h6M12 16v4",
  refresh: "M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6",
  close: "M6 6l12 12M18 6 6 18",
  back: "M15 5l-7 7 7 7",
  check: "M5 12.5 10 17.5 19.5 7",
  out: "M14 5h5v5M19 5l-9 9M17 14v5H5V7h5",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  leave: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
};
export type IconName = keyof typeof icons;

export const Icon = ({ name, size = 18 }: { name: IconName; size?: number }) => (
  <svg class="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d={icons[name]} />
  </svg>
);

/** 화면 맨 위. 이 화면이 답하는 물음은 aside 의 기간과 함께 읽힌다 */
export const PageHead = ({ title, children }: { title: string; children?: ComponentChildren }) => {
  useEffect(() => {
    document.title = `${title} · 운구름 어드민`;
  }, [title]);
  return (
    <header class="page-head">
      <h1>{title}</h1>
      {children}
    </header>
  );
};

export function PeriodPicker({ url, range, loaded }: { url: URL; range?: Range; loaded: Pick<Loaded<unknown>, "at" | "reload"> }) {
  const custom = url.searchParams.has("from") || url.searchParams.has("to");
  const picked = custom ? "custom" : (url.searchParams.get("period") ?? DEFAULT_PERIOD);
  const [open, setOpen] = useState(custom);
  useEffect(() => setOpen(custom), [custom]);

  const today = kstToday(Date.now());
  const [from, setFrom] = useState(url.searchParams.get("from") ?? shiftDay(today, -6));
  const [to, setTo] = useState(url.searchParams.get("to") ?? today);
  const wrong = !from || !to ? "두 날짜를 모두 골라 주세요." : from > to ? "시작하는 날이 끝나는 날보다 늦습니다." : to > today ? "아직 오지 않은 날은 고를 수 없습니다." : "";
  const id = useId();

  return (
    <section class="period" aria-label="기간">
      <div class="period-row">
        <div class="segmented" role="group" aria-label="기간 고르기">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              aria-pressed={picked === preset.id && !open}
              onClick={() => {
                setOpen(false);
                go(withQuery(url, { period: preset.id === DEFAULT_PERIOD ? null : preset.id, from: null, to: null }));
              }}
            >
              {preset.label}
            </button>
          ))}
          <button type="button" aria-pressed={open} aria-expanded={open} aria-controls={id} onClick={() => setOpen(true)}>
            직접
          </button>
        </div>
        <button type="button" class="icon-button" aria-label="새로 불러오기" title="새로 불러오기" onClick={loaded.reload}>
          <Icon name="refresh" />
        </button>
      </div>
      {open && (
        <form
          id={id}
          class="period-custom"
          onSubmit={(event) => {
            event.preventDefault();
            if (!wrong) go(withQuery(url, { period: null, from, to }));
          }}
        >
          <label>
            <span class="sr-only">시작하는 날</span>
            <input type="date" value={from} max={today} onInput={(event) => setFrom(event.currentTarget.value)} />
          </label>
          <span aria-hidden="true">–</span>
          <label>
            <span class="sr-only">끝나는 날</span>
            <input type="date" value={to} max={today} onInput={(event) => setTo(event.currentTarget.value)} />
          </label>
          <button type="submit" class="button" disabled={Boolean(wrong)}>
            보기
          </button>
          {wrong && <p class="field-error" role="alert">{wrong}</p>}
        </form>
      )}
      {range && (
        <p class="period-text">
          {span(range.from, range.to)}
          {range.partial && loaded.at && ` · ${clock(loaded.at)}까지`}
        </p>
      )}
    </section>
  );
}

/** 앞 기간을 부르는 말. "어제", "앞 7일" */
export const prevName = (range: Range) =>
  range.days === 1 ? (range.partial ? "어제 이 시각" : "앞날") : `앞 ${range.days}일`;

/** 그래프에 겹친 앞 기간의 이름. 칸마다 견주므로 "이 시각"을 붙이지 않는다 */
export const prevLine = (range: Range) => (range.days === 1 && range.partial ? "어제" : prevName(range));

export function Delta({ result, name, upIsGood = true }: { result: Comparison; name: string; upIsGood?: boolean }) {
  // 견줄 기록이 없다는 말은 화면마다 한 번만 한다
  if (result.kind === "none") return null;
  const before = <span class="delta-prev">{name} {num(average(result.prev))}</span>;
  if (result.kind === "same")
    return (
      <span class="delta">
        <span class="delta-same">{result.diff ? "비슷함" : "같음"}</span> {before}
      </span>
    );
  const up = result.diff > 0;
  return (
    <span class="delta">
      <span class={up === upIsGood ? "delta-good" : "delta-bad"}>
        <span aria-hidden="true">{up ? "▲" : "▼"}</span>
        <span class="sr-only">{up ? "늘어남" : "줄어듦"}</span>{" "}
        {result.percent === null ? num(average(Math.abs(result.diff))) : `${num(Math.abs(result.percent))}%`}
      </span>{" "}
      {before}
    </span>
  );
}

export const Section = ({
  title,
  note,
  aside,
  children,
  class: extra = "",
}: {
  title: string;
  note?: ComponentChildren;
  aside?: ComponentChildren;
  children: ComponentChildren;
  class?: string;
}) => {
  const id = useId();
  return (
    <section class={`section ${extra}`} aria-labelledby={id}>
      <div class="section-head">
        <div>
          <h2 id={id}>{title}</h2>
          {note && <p class="note">{note}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
};

export const Empty = ({ title, children }: { title: string; children?: ComponentChildren }) => (
  <div class="empty">
    <p class="empty-title">{title}</p>
    {children && <div class="empty-text">{children}</div>}
  </div>
);

export const Failed = ({ error, retry }: { error: Error; retry: () => void }) => (
  <div class="failed" role="alert">
    <Icon name="alert" />
    <p>{error.message}</p>
    <button type="button" class="button" onClick={error instanceof LoggedOut ? () => location.reload() : retry}>
      {error instanceof LoggedOut ? "새로 고치기" : "다시 해 보기"}
    </button>
  </div>
);

export const Skeleton = ({ rows = 5, height = 20 }: { rows?: number; height?: number }) => (
  <div class="skeleton" role="status">
    <span class="sr-only">불러오는 중</span>
    {Array.from({ length: rows }, (_, index) => (
      <span key={index} class="bone" style={{ height: `${height}px` }} />
    ))}
  </div>
);

/** 다시 받는 동안에는 앞서 받은 것을 흐리게 둔다 */
export const Fresh = ({ loading, children }: { loading: boolean; children: ComponentChildren }) => (
  <div class={loading ? "fresh is-loading" : "fresh"} aria-busy={loading}>
    {children}
  </div>
);

export interface BarRow {
  key: string;
  label: string;
  title?: string;
  /** 막대의 길이 */
  value: number;
  /** 오른쪽에 놓는 글자. 첫 번째가 막대의 값이다 */
  cells: string[];
  picked?: boolean;
}

/** 이름과 막대, 수를 한 줄씩. onPick 이 있으면 눌러서 거를 수 있다 */
export function BarList({
  head,
  rows,
  empty = "이 기간에는 없습니다.",
  show = 8,
  hidden = 0,
  onPick,
  mono = false,
}: {
  head: string[];
  rows: BarRow[];
  empty?: string;
  show?: number;
  /** DB 가 돌려주지 않은 나머지의 수 */
  hidden?: number;
  onPick?: (row: BarRow) => void;
  mono?: boolean;
}) {
  const [all, setAll] = useState(false);
  if (!rows.length) return <p class="quiet">{empty}</p>;
  const top = Math.max(1, ...rows.map((row) => row.value));
  const seen = all ? rows : rows.filter((row, index) => index < show || row.picked);
  return (
    <div class={`bars cols-${head.length}`}>
      <div class="bars-head" aria-hidden="true">
        {head.map((text) => (
          <span key={text}>{text}</span>
        ))}
      </div>
      <ul>
        {seen.map((row) => {
          const body = (
            <>
              <span class="bar" style={{ width: `${(row.value / top) * 100}%` }} aria-hidden="true" />
              <span class={mono ? "bar-label path" : "bar-label"} title={row.title ?? row.label}>
                {row.picked && <Icon name="check" size={14} />}
                <span>{row.label}</span>
              </span>
              {row.cells.map((cell, index) => (
                <span key={index} class="bar-value">
                  <span class="sr-only">{head[index + 1]} </span>
                  {cell}
                </span>
              ))}
            </>
          );
          return (
            <li key={row.key}>
              {onPick ? (
                <button type="button" class="bar-row" aria-pressed={row.picked ?? false} onClick={() => onPick(row)}>
                  {body}
                </button>
              ) : (
                <div class="bar-row">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      {rows.length > show && (
        <button type="button" class="more" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? "접기" : `모두 보기 (${num(rows.length + hidden)})`}
        </button>
      )}
      {all && hidden > 0 && <p class="quiet">나머지 {num(hidden)}개는 수가 적어 뺐습니다.</p>}
    </div>
  );
}
