import type { ComponentChildren } from "preact";
import { useEffect, useId, useState } from "preact/hooks";
import { DEFAULT_PERIOD, kstToday, presets, shiftDay, type Range } from "../shared/period.ts";
import type { Comparison } from "./compare.ts";
import { LoggedOut, type Loaded } from "./data.ts";
import { average, clock, num, span } from "./format.ts";
import { Icon, type IconName } from "./icons.tsx";
import { go, withQuery } from "./router.ts";
import { hideTip, hoverUnder, Info } from "./tip.tsx";

/** 화면 이름은 메뉴에 이미 보이므로 제목은 창과 스크린 리더에만 둔다 */
export const PageTitle = ({ title }: { title: string }) => {
  useEffect(() => {
    document.title = `${title} | 운구름 어드민`;
  }, [title]);
  return <h1 class="sr-only">{title}</h1>;
};

export const IconButton = ({ icon, label, title = label, ...rest }: {
  icon: IconName;
  label: string;
  title?: string;
  pressed?: boolean;
  onClick: () => void;
}) => (
  <button type="button" class="icon-button" aria-label={label} title={title} aria-pressed={rest.pressed} onClick={rest.onClick}>
    <Icon name={icon} />
  </button>
);

/** 기간과 새로 불러오기. 그 화면의 조건은 children 으로 같은 줄에 놓는다 */
export function PeriodBar({ url, loaded, children }: {
  url: URL;
  loaded: Pick<Loaded<unknown>, "at" | "reload">;
  children?: ComponentChildren;
}) {
  const custom = url.searchParams.has("from") || url.searchParams.has("to");
  const picked = custom ? "custom" : (url.searchParams.get("period") ?? DEFAULT_PERIOD);
  const [open, setOpen] = useState(custom);
  useEffect(() => setOpen(custom), [custom]);

  const today = kstToday(Date.now());
  const [from, setFrom] = useState(url.searchParams.get("from") ?? shiftDay(today, -6));
  const [to, setTo] = useState(url.searchParams.get("to") ?? today);
  const wrong = !from || !to ? "두 날짜를 모두 골라 주세요." : from > to ? "시작이 끝보다 늦습니다." : to > today ? "아직 오지 않은 날입니다." : "";
  const id = useId();

  return (
    <div class="bar">
      <div class="seg" role="group" aria-label="기간">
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
      <IconButton
        icon="refresh"
        label="새로 불러오기"
        title={loaded.at ? `새로 불러오기 (${clock(loaded.at)}에 받음)` : "새로 불러오기"}
        onClick={loaded.reload}
      />
      {open && (
        <form
          id={id}
          class="dates"
          onSubmit={(event) => {
            event.preventDefault();
            if (!wrong) go(withQuery(url, { period: null, from, to }));
          }}
        >
          <input type="date" aria-label="시작하는 날" value={from} max={today} onInput={(event) => setFrom(event.currentTarget.value)} />
          <input type="date" aria-label="끝나는 날" value={to} max={today} onInput={(event) => setTo(event.currentTarget.value)} />
          <button type="submit" class="button" disabled={Boolean(wrong)}>
            보기
          </button>
          {wrong && <p class="field-error" role="alert">{wrong}</p>}
        </form>
      )}
      {children}
    </div>
  );
}

/** 앞 기간의 수. 우연으로 보기 어려운 차이일 때만 그 앞에 화살표와 색을 붙인다 */
function Delta({ result, write, upIsGood, unit }: {
  result: Exclude<Comparison, { kind: "none" }>;
  write: (value: number) => string;
  upIsGood: boolean;
  unit: string;
}) {
  const up = result.diff > 0;
  const by = result.kind === "same" ? 0 : (result.percent ?? average(result.diff));
  return (
    <p class="delta">
      {by !== 0 && (
        <span class={up === upIsGood ? "is-good" : "is-bad"}>
          <span aria-hidden="true">{up ? "▲" : "▼"} </span>
          {num(Math.abs(by))}
          {result.kind === "changed" && result.percent !== null ? "%" : unit}
          <span class="sr-only">{up ? " 늘어남," : " 줄어듦,"}</span>
        </span>
      )}{" "}
      이전 {write(result.prev)}
    </p>
  );
}

/**
 * 판 위의 칸 하나. onPick 이 있으면 누르는 칸이고, 누르면 아래 그래프와 이어진다.
 * 없으면 상자도 추세선도 없는 맨 글자로 두어 눌러지는 칸과 헷갈리지 않게 한다.
 */
export function Cell({ name, info, value, result, range, write = (prev) => num(average(prev)), upIsGood = true, unit = "", on, onPick, children }: {
  name: string;
  info?: string;
  value: string;
  result: Comparison;
  range: Range;
  /** 앞 기간의 수를 적는 법 */
  write?: (value: number) => string;
  upIsGood?: boolean;
  /** 차이에 붙이는 단위 */
  unit?: string;
  on?: boolean;
  onPick?: () => void;
  children?: ComponentChildren;
}) {
  const id = useId();
  const tip =
    result.kind === "none"
      ? {}
      : hoverUnder(() => ({
          rows: [
            { key: "now", value, label: span(range.from, range.to) },
            { key: "prev", value: write(result.prev), label: span(range.prevFrom, range.prevTo) + (range.partial ? " 같은 시각까지" : "") },
          ],
        }));
  return (
    <div class={onPick ? "cell" : "cell is-still"} data-on={on || undefined} {...(onPick ? {} : tip)}>
      {onPick && <button type="button" class="hit" aria-pressed={Boolean(on)} aria-labelledby={`${id}n ${id}v`} onClick={onPick} {...tip} />}
      <p class="cell-name">
        <span id={`${id}n`}>{name}</span>
        {info && <Info name={name} text={info} />}
      </p>
      <p id={`${id}v`} class={value.length > 7 || value.includes(" ") ? "cell-value is-words" : "cell-value"}>
        {value}
      </p>
      {result.kind !== "none" && <Delta result={result} write={write} upIsGood={upIsGood} unit={unit} />}
      {children}
    </div>
  );
}

export const Pane = ({ title, caps, children, class: extra = "" }: {
  title: string;
  caps?: ComponentChildren;
  children: ComponentChildren;
  class?: string;
}) => {
  const id = useId();
  return (
    <section class={`pane ${extra}`} aria-labelledby={id}>
      <div class="pane-head">
        <h2 id={id}>{title}</h2>
        {caps && <div class="caps">{caps}</div>}
      </div>
      {children}
    </section>
  );
};

/** 같은 자리를 나눠 쓰는 목록. 좌우 화살표 키로도 옮긴다 */
export function TabPane<T extends string>({ label, tabs, picked, onPick, caps, children }: {
  label: string;
  tabs: readonly { id: T; label: string }[];
  picked: T;
  onPick: (id: T) => void;
  caps?: ComponentChildren;
  children: ComponentChildren;
}) {
  const id = useId();
  const step = (event: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const next = tabs[(tabs.findIndex((tab) => tab.id === picked) + by + tabs.length) % tabs.length];
    document.getElementById(`${id}${next.id}`)?.focus();
    onPick(next.id);
  };
  return (
    <section class="pane">
      <div class="pane-head">
        <div role="tablist" aria-label={label} onKeyDown={step}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              id={`${id}${tab.id}`}
              type="button"
              role="tab"
              aria-selected={tab.id === picked}
              aria-controls={`${id}panel`}
              tabIndex={tab.id === picked ? 0 : -1}
              onClick={() => onPick(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {caps && <div class="caps">{caps}</div>}
      </div>
      <div id={`${id}panel`} role="tabpanel" aria-labelledby={id + picked}>
        {children}
      </div>
    </section>
  );
}

export const Track = ({ value, top, quiet }: { value: number; top: number; quiet?: boolean }) => (
  <span class="track" aria-hidden="true">
    <i class={quiet ? "is-quiet" : ""} style={{ width: `${(value / Math.max(top, 1)) * 100}%`, minWidth: value ? "2px" : 0 }} />
  </span>
);

/** 처음에는 앞의 몇 줄만 보이는 목록 */
export function useMore<T>(rows: T[], show: number, keep: (row: T) => boolean = () => false) {
  const [all, setAll] = useState(false);
  const seen = all ? rows : rows.filter((row, index) => index < show || keep(row));
  const button = rows.length > show && (
    <button type="button" class="more" aria-expanded={all} onClick={() => setAll(!all)}>
      {all ? "접기" : `${num(rows.length - seen.length)}개 더`}
    </button>
  );
  return { seen, all, button };
}

export const Empty = ({ children }: { children: ComponentChildren }) => <p class="empty">{children}</p>;

export const Failed = ({ error, text, retry }: { error: Error; text?: string; retry: () => void }) => (
  <div class="failed" role="alert">
    <Icon name="alert" />
    <p>{error instanceof LoggedOut ? error.message : (text ?? error.message)}</p>
    <button type="button" class="button" onClick={error instanceof LoggedOut ? () => location.reload() : retry}>
      {error instanceof LoggedOut ? "새로 고치기" : "다시"}
    </button>
  </div>
);

export const Skeleton = ({ height }: { height: number }) => (
  <div class="bone" role="status" style={{ height: `${height}px` }}>
    <span class="sr-only">불러오는 중</span>
  </div>
);

/** 다시 받는 동안에는 앞서 받은 것을 흐리게 둔다 */
export function Fresh({ loading, children }: { loading: boolean; children: ComponentChildren }) {
  // 새 자료에 없는 줄의 풍선이 허공에 남지 않게 한다
  useEffect(() => hideTip, [loading]);
  return (
    <div class={loading ? "fresh is-loading" : "fresh"} aria-busy={loading}>
      {children}
    </div>
  );
}
