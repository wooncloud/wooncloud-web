import { useCallback, useEffect, useId, useRef, useState } from "preact/hooks";
import { shiftDay, type Range } from "../shared/period.ts";
import type { Unit } from "../shared/types.ts";
import { canCompare, ENOUGH } from "./compare.ts";
import { axisDay, fullDay, num, slotHour, span } from "./format.ts";
import type { Point } from "./points.ts";
import { ticks } from "./ticks.ts";
import { hideTip, showTip, type Tip } from "./tip.tsx";
import { IconButton, Pane } from "./ui.tsx";

type Values = (number | null)[];
type Mark = [index: number, text: string];
type Span = [from: number, to: number];

const TOP = 22;
const BOTTOM = 28;
const RIGHT = 4;

/** 이어진 곳끼리 나눈 [처음, 끝]. 모르는 자리에서는 선을 끊는다 */
function runs(values: Values, from: number, to: number): Span[] {
  const out: Span[] = [];
  for (let index = from; index < to; index += 1) {
    if (values[index] === null) continue;
    const last = out.at(-1);
    if (last && last[1] === index - 1) last[1] = index;
    else out.push([index, index]);
  }
  return out;
}

/** 위쪽만 둥근 막대 */
function column(left: number, top: number, base: number, thick: number) {
  const r = Math.min(4, thick / 2, base - top);
  const right = left + thick;
  return `M${left} ${base}V${top + r}Q${left} ${top} ${left + r} ${top}H${right - r}Q${right} ${top} ${right} ${top + r}V${base}`;
}

/**
 * 그래프 하나. 이어지는 흐름은 선으로, 띄엄띄엄한 횟수는 막대로 그린다. 지금은 잉크, 앞 기간은 회색이다.
 * 마우스, 손가락, 화살표 키로 한 칸씩 읽는다.
 */
function Plot({ label, now, prev = [], slots, shape, height, open = false, whole = true, peak = true, weekends = [], marks, read }: {
  label: string;
  now: Values;
  prev?: Values;
  slots: number;
  shape: "line" | "bar";
  height: number;
  /** 마지막 칸이 아직 다 차지 않았는지. 점선으로 그어 줄어든 것으로 읽히지 않게 한다 */
  open?: boolean;
  whole?: boolean;
  /** 가장 높은 곳에 수를 적을지 */
  peak?: boolean;
  weekends?: Span[];
  marks: (gap: number) => Mark[];
  read: (index: number) => Omit<Tip, "x" | "y"> & { said: string };
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  const gone = useCallback(() => setAt(null), []);
  const id = useId();
  useEffect(() => {
    if (!box.current) return;
    const watch = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    watch.observe(box.current);
    return () => {
      watch.disconnect();
      hideTip();
    };
  }, []);

  const bar = shape === "bar";
  const two = prev.some((value) => value !== null);
  const last = now.length - 1;
  const highest = Math.max(0, ...now.map((value) => value ?? 0));
  const scale = ticks(Math.max(highest, ...prev.map((value) => value ?? 0)), whole);
  const top = scale[scale.length - 1];
  const left = Math.max(26, num(top).length * 8 + 12);
  const inner = Math.max(0, width - left - RIGHT);
  const band = inner / slots;
  const gap = bar ? band : inner / Math.max(1, slots - 1);
  const x = (index: number) => (bar ? left + band * (index + 0.5) : left + gap * index);
  const base = height - BOTTOM;
  const y = (value: number) => base - (base - TOP) * (value / top);
  const spot = (values: Values, index: number) => `${x(index).toFixed(1)} ${y(values[index] ?? 0).toFixed(1)}`;
  // h0 은 홀로 떨어진 한 점도 둥근 점으로 보이게 한다
  const line = (values: Values, [from, to]: Span) =>
    `M${spot(values, from)}h0${Array.from({ length: to - from }, (_, index) => `L${spot(values, from + index + 1)}`).join("")}`;
  const full = open && last > 0 ? last : now.length;
  const thick = Math.max(2, Math.min(two ? 14 : 24, (band - 4) / (two ? 2 : 1) - 1));

  const chosen = at !== null && at <= last ? at : null;
  const move = (index: number, clientY?: number) => {
    const next = Math.min(Math.max(index, 0), last);
    const { said: _, ...tip } = read(next);
    const { left: edge, top: ceiling } = box.current!.getBoundingClientRect();
    setAt(next);
    showTip({ x: edge + x(next), y: clientY ?? ceiling + y(now[next] ?? 0) + 20, gone, ...tip });
  };
  const point = (event: PointerEvent) => {
    const across = event.clientX - box.current!.getBoundingClientRect().left - left;
    move(bar ? Math.floor(across / band) : Math.round(across / gap), event.clientY);
  };
  const best = peak && highest > 0 ? now.indexOf(highest) : -1;
  // 끝에 걸려 하루만 보이는 주말보다 온전한 주말에 이름을 단다
  const named = weekends.find(([from, to]) => to > from) ?? weekends[0];
  // 오른쪽 끝의 글자가 잘리지 않게 안쪽으로 붙인다. 왼쪽은 눈금 자리가 있어 넉넉하다
  const anchor = (index: number) => (!bar && index === slots - 1 ? "end" : "middle");

  return (
    <div
      ref={box}
      class="plot"
      style={{ height: `${height}px` }}
      tabIndex={0}
      role="group"
      aria-label={`${label} 그래프. 좌우 화살표 키로 읽습니다`}
      aria-describedby={id}
      onPointerMove={point}
      onPointerDown={point}
      // 손가락은 떼어도 값을 남긴다. 다른 곳을 누르면 닫힌다
      onPointerLeave={(event) => event.pointerType !== "touch" && hideTip()}
      onPointerCancel={hideTip}
      onBlur={hideTip}
      onKeyDown={(event) => {
        const moves: Record<string, number> = {
          ArrowLeft: (chosen ?? last + 1) - 1,
          ArrowRight: (chosen ?? -1) + 1,
          Home: 0,
          End: last,
        };
        if (!(event.key in moves)) return;
        event.preventDefault();
        move(moves[event.key]);
      }}
    >
      {width > 0 && (
        <svg width={width} height={height} aria-hidden="true">
          {weekends.map((days) => {
            const start = Math.max(left, x(days[0]) - gap / 2);
            const end = Math.min(width - RIGHT, x(days[1]) + gap / 2);
            return (
              <g key={days[0]}>
                <rect class="weekend" x={start} y={TOP} width={end - start} height={base - TOP} />
                {days === named && (
                  <text x={(start + end) / 2} y={TOP - 7} text-anchor="middle">
                    주말
                  </text>
                )}
              </g>
            );
          })}
          {scale.map((value) => (
            <g key={value}>
              <path class={value ? "grid" : "axis"} d={`M${left} ${Math.round(y(value)) + 0.5}H${width - RIGHT}`} />
              <text x={left - 10} y={y(value) + 4.5} text-anchor="end">
                {num(value)}
              </text>
            </g>
          ))}
          {marks(gap).map(([index, text]) => (
            <text key={index} x={x(index)} y={height - 6} text-anchor={anchor(index)}>
              {text}
            </text>
          ))}
          {bar ? (
            <>
              {chosen !== null && <rect class="wash" x={x(chosen) - band / 2} y={TOP} width={band} height={base - TOP} />}
              {now.map((value, index) => (
                <g key={index}>
                  {Boolean(prev[index]) && <path class="column is-prev" d={column(x(index) - thick - 1, y(prev[index]!), base, thick)} />}
                  {Boolean(value) && (
                    <path
                      class={open && index === last ? "column is-open" : "column"}
                      d={column(x(index) + (two ? 1 : -thick / 2), y(value!), base, thick)}
                    />
                  )}
                </g>
              ))}
            </>
          ) : (
            <>
              {runs(now, 0, full).map((run) => (
                <path key={run[0]} class="wash" d={`${line(now, run)}L${x(run[1])} ${base}L${x(run[0])} ${base}Z`} />
              ))}
              {runs(prev, 0, prev.length).map((run) => <path key={run[0]} class="line is-prev" d={line(prev, run)} />)}
              {runs(now, 0, full).map((run) => <path key={run[0]} class="line" d={line(now, run)} />)}
              {full <= last && runs(now, last - 1, last + 1).filter(([from, to]) => to > from).map((run) => <path key="open" class="line is-open" d={line(now, run)} />)}
              {chosen !== null && <path class="cross" d={`M${Math.round(x(chosen)) + 0.5} ${TOP}V${base}`} />}
              {typeof now[last] === "number" && <circle class={open ? "dot is-open" : "dot"} cx={x(last)} cy={y(now[last])} r={4} />}
              {chosen !== null && typeof prev[chosen] === "number" && <circle class="dot is-ring is-prev" cx={x(chosen)} cy={y(prev[chosen])} r={4} />}
              {chosen !== null && typeof now[chosen] === "number" && <circle class="dot is-ring" cx={x(chosen)} cy={y(now[chosen])} r={5} />}
            </>
          )}
          {best >= 0 && (
            <text
              class="peak"
              x={best === last && !bar ? x(best) + 4 : Math.max(left + 10, x(best) + (bar && two ? 8 : 0))}
              y={y(highest) - 9}
              text-anchor={best === last && !bar ? "end" : "middle"}
            >
              {num(highest)}
            </text>
          )}
        </svg>
      )}
      {!highest && !prev.some(Boolean) && <p class="plot-empty">없음</p>}
      <p id={id} class="sr-only" aria-live="polite">
        {chosen !== null && read(chosen).said}
      </p>
    </div>
  );
}

const HOURS: Mark[] = [0, 6, 12, 18, 23].map((hour) => [hour, `${hour}시`]);

const TableButton = ({ on, onPick }: { on: boolean; onPick: (on: boolean) => void }) => (
  <IconButton icon={on ? "chart" : "table"} label="표로 보기" title={on ? "그래프로 보기" : "표로 보기"} pressed={on} onClick={() => onPick(!on)} />
);

/** 그래프와 같은 자리에 놓는 표. 첫 칸이 줄의 이름이다 */
const Table = ({ label, height, head, rows }: { label: string; height: number; head: string[]; rows: string[][] }) => (
  <div class="scroll-box" style={{ height: `${height}px` }} tabIndex={0} role="region" aria-label={`${label} 표`}>
    <table>
      <thead>
        <tr>
          {head.map((name) => (
            <th key={name} scope="col">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...values]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {values.map((value, index) => (
              <td key={index}>{value}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** 고른 기간의 추세와 앞 기간. 날짜별로, 하루만 볼 때는 시간별로 그린다. 표로도 볼 수 있다 */
export function TimeChart({ points, range, unit, since, label, shape: daily = "line", whole = true, height = 300 }: {
  points: Point[];
  range: Range;
  unit: Unit;
  since: string | null;
  label: string;
  shape?: "line" | "bar";
  whole?: boolean;
  height?: number;
}) {
  const [table, setTable] = useState(false);
  const hourly = unit === "hour";
  // 한 시간에 몇 명뿐인 수를 선으로 이으면 없는 오르내림이 보인다
  const shape = hourly ? "bar" : daily;
  const now = points.map((point) => point.now);
  const prev = points.map((point) => point.prev);
  const two = canCompare(since, range);
  const last = points.length - 1;
  const small = innerWidth < 768;
  const tall = small ? 220 : height;

  const day = (index: number) => points[index].at.slice(0, 10);
  const prevDay = (index: number) => shiftDay(day(index), -range.days);
  const until = (index: number) => (range.partial && index === last ? " 지금까지" : "");
  const text = (index: number) => (now[index] === null ? (since && day(index) < since ? "기록 전" : "–") : num(now[index]));
  const before = (index: number) => (prev[index] === null ? "–" : num(prev[index]));
  const name = (index: number) => (hourly ? slotHour(points[index].at) : fullDay(day(index))) + until(index);
  const read = (index: number) => ({
    title: hourly ? name(index) : undefined,
    rows: [
      { key: "now" as const, value: text(index), label: hourly ? fullDay(day(index)) : name(index) },
      ...(two ? [{ key: "prev" as const, value: before(index), label: fullDay(prevDay(index)) }] : []),
    ],
    said: `${name(index)} ${label} ${text(index)}${two ? `, 이전 기간 ${before(index)}` : ""}`,
  });

  // 날짜 눈금은 월요일에 맞춘다. 자리가 넉넉하면 날마다 적는다
  const marks = (gap: number): Mark[] => {
    if (hourly) return HOURS;
    const end: Mark = [last, range.partial ? "오늘" : axisDay(day(last))];
    const every = gap >= 50 || last < 7 ? 1 : 7 * Math.max(1, Math.ceil(52 / (gap * 7)));
    const first = every === 1 ? 0 : (8 - weekday(day(0))) % 7;
    const out: Mark[] = [];
    for (let index = first; index < last; index += every)
      if (shape === "bar" ? every === 1 || (last - index) * gap > 40 : (last - index) * gap > (range.partial ? 46 : 58)) out.push([index, axisDay(day(index))]);
    return [...out, end];
  };
  const weekends = hourly || points.length > 31 ? [] : runs(points.map((_, index) => (weekday(day(index)) % 6 ? null : 0)), 0, points.length);

  const box = shape === "bar" ? "key is-box" : "key";
  return (
    <figure class="chart">
      <figcaption class="legend">
        <span class={box}>{span(range.from, range.to)}</span>
        {two ? (
          <span class={`${box} is-prev`}>{span(range.prevFrom, range.prevTo)}</span>
        ) : (
          <span>이전 기간 기록 없음</span>
        )}
        <TableButton on={table} onPick={setTable} />
      </figcaption>
      {table ? (
        <Table
          label={label}
          height={tall}
          head={[hourly ? "시각" : "날짜", label, ...(two ? ["이전 기간"] : [])]}
          rows={points.map((_, index) => [name(index), text(index), ...(two ? [before(index)] : [])])}
        />
      ) : (
        <Plot
          key={`${label}${unit}`}
          label={label}
          now={now}
          prev={two ? prev : []}
          slots={hourly ? 24 : points.length}
          shape={shape}
          height={tall}
          open={range.partial}
          whole={whole}
          weekends={weekends}
          marks={marks}
          read={read}
        />
      )}
    </figure>
  );
}

const weekday = (day: string) => new Date(day).getUTCDay();

/** 하루 가운데 언제 오는지. 몇 명 안 될 때 "가장 많은 시각"은 우연이라 적지 않는다 */
export function HourChart({ hours }: { hours: number[] }) {
  const [table, setTable] = useState(false);
  return (
    <Pane
      title="시간대"
      class="is-wide"
      caps={
        <>
          방문자
          <TableButton on={table} onPick={setTable} />
        </>
      }
    >
      {table ? (
        <Table label="시간대별 방문자" height={180} head={["시각", "방문자"]} rows={hours.map((value, hour) => [`${hour}시`, num(value)])} />
      ) : (
        <Plot
          label="시간대별 방문자"
          now={hours}
          slots={24}
          shape="bar"
          height={180}
          peak={hours.reduce((sum, value) => sum + value, 0) >= ENOUGH}
          marks={() => HOURS}
          read={(hour) => ({
            rows: [{ value: num(hours[hour]), label: `${hour}시` }],
            said: `${hour}시 ${num(hours[hour])}명`,
          })}
        />
      )}
    </Pane>
  );
}

/** 칸 안의 작은 추세선. 아직 다 차지 않은 마지막 칸은 뺀다 */
export function Spark({ points, partial }: { points: Point[]; partial: boolean }) {
  const all = points.map((point) => point.now);
  const now = partial && all.length > 2 ? all.slice(0, -1) : all;
  const top = Math.max(1, ...now.map((value) => value ?? 0));
  const x = (index: number) => ((index / Math.max(1, now.length - 1)) * 100).toFixed(1);
  const d = runs(now, 0, now.length)
    .map(([from, to]) =>
      now.slice(from, to + 1).map((value, index) => `${index ? "L" : "M"}${x(from + index)} ${(39 - ((value ?? 0) / top) * 37).toFixed(1)}`).join(""),
    )
    .join("");
  return (
    <svg class="spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
