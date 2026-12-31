import { useEffect, useId, useRef, useState } from "preact/hooks";
import type { Slot, Unit } from "../shared/types.ts";
import { ENOUGH } from "./compare.ts";
import { axisDay, fullDay, num, slotHour } from "./format.ts";
import { ticks } from "./ticks.ts";

const HEIGHT = 220;
const PAD = { top: 12, right: 10, bottom: 24, left: 40 };

/**
 * 날짜별(하루만 볼 때는 시간별) 그래프. 띄엄띄엄한 건수는 막대로, 이어지는 흐름은 선으로 그린다.
 * 앞 기간은 회색으로 같은 자리에 겹친다. 마우스, 손가락, 화살표 키로 한 칸씩 읽고, 표로도 볼 수 있다.
 */
export function TimeChart({
  series,
  metric,
  unit,
  label,
  prevLabel,
  since,
  partial,
  shape = "line",
}: {
  series: Slot[];
  metric: string;
  unit: Unit;
  label: string;
  /** 비우면 앞 기간을 그리지 않는다 */
  prevLabel?: string;
  /** 기록을 시작한 날. 그 앞은 0 이 아니라 모르는 것이므로 그리지 않는다 */
  since: string | null;
  /** 마지막 칸이 아직 다 차지 않았는지 */
  partial: boolean;
  shape?: "line" | "bar";
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const id = useId();

  useEffect(() => {
    if (!box.current) return;
    const watch = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [table]);

  const now = series.map((slot) => slot[metric] ?? 0);
  const prev = prevLabel ? series.map((slot) => slot[`prev_${metric}`] ?? 0) : [];
  // 하루를 볼 때는 아직 오지 않은 시간도 자리를 비워 둔다
  const slots = unit === "hour" ? 24 : series.length;
  const scale = ticks(Math.max(...now, ...prev, 0));
  const top = scale[scale.length - 1];
  const inner = Math.max(0, width - PAD.left - PAD.right);
  const band = inner / slots;
  const x = (index: number) =>
    shape === "bar" || slots === 1
      ? PAD.left + band * (index + 0.5)
      : PAD.left + (inner * index) / (slots - 1);
  const y = (value: number) => PAD.top + (HEIGHT - PAD.top - PAD.bottom) * (1 - value / top);
  const base = y(0);

  const slotName = (slot: Slot) => (unit === "hour" ? slotHour(slot.at) : fullDay(slot.at));
  const isNow = (index: number) => partial && index === series.length - 1;
  const known = (index: number) => since !== null && series[index].at.slice(0, 10) >= since;
  const first = Math.max(0, series.findIndex((_, index) => known(index)));
  const every = Math.max(1, Math.ceil(slots / Math.max(2, Math.floor(inner / 64))));
  /** from 부터 to 앞까지 잇는 선 */
  const line = (values: number[], from = 0, to = values.length) =>
    values
      .slice(from, to)
      .map((value, index) => `${index ? "L" : "M"}${x(from + index).toFixed(1)} ${y(value).toFixed(1)}`)
      .join("");
  const thick = Math.min(24, Math.max(2, band - 2));

  // 양 끝의 글자가 잘리지 않게 안쪽으로 붙인다
  const anchor = (index: number) =>
    shape === "bar" || slots === 1 ? "middle" : index === 0 ? "start" : index === slots - 1 ? "end" : "middle";
  // 아직 다 차지 않은 마지막 칸으로 가는 선은 점선으로 그어, 줄어든 것으로 읽히지 않게 한다
  const whole = partial && now.length - first > 1 ? now.length - 1 : now.length;

  const pick = (clientX: number) => {
    const left = box.current?.getBoundingClientRect().left ?? 0;
    const spot = clientX - left - PAD.left;
    const index = shape === "bar" ? Math.floor(spot / band) : Math.round((spot / inner) * (slots - 1));
    setAt(Math.min(Math.max(index, 0), series.length - 1));
  };
  const chosen = at !== null && at < series.length ? at : null;
  const total = now.reduce((sum, value) => sum + value, 0);

  return (
    <figure class="chart">
      <figcaption class="chart-head">
        <span class="legend">
          <span class={`key key-${shape}`} aria-hidden="true" /> {label}
          {prevLabel && (
            <>
              <span class="key key-prev" aria-hidden="true" /> {prevLabel}
            </>
          )}
        </span>
        <button type="button" class="more" aria-pressed={table} onClick={() => setTable(!table)}>
          {table ? "그래프로 보기" : "표로 보기"}
        </button>
      </figcaption>
      {table ? (
        <div class="scroll-box" tabIndex={0} role="region" aria-label={`${label} 표`}>
          <table class="plain-table">
            <thead>
              <tr>
                <th scope="col">{unit === "hour" ? "시각" : "날짜"}</th>
                <th scope="col">{label}</th>
                {prevLabel && <th scope="col">{prevLabel}</th>}
              </tr>
            </thead>
            <tbody>
              {series.map((slot, index) => (
                <tr key={slot.at}>
                  <th scope="row">
                    {slotName(slot)}
                    {isNow(index) && " (지금까지)"}
                  </th>
                  <td>{known(index) ? num(now[index]) : "기록 전"}</td>
                  {prevLabel && <td>{num(prev[index])}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          ref={box}
          class="plot"
          style={{ height: `${HEIGHT}px` }}
          tabIndex={0}
          role="group"
          aria-label={`${label} 그래프. 좌우 화살표 키로 한 칸씩 읽습니다.`}
          aria-describedby={id}
          onPointerMove={(event) => pick(event.clientX)}
          onPointerDown={(event) => pick(event.clientX)}
          onPointerLeave={() => setAt(null)}
          onBlur={() => setAt(null)}
          onKeyDown={(event) => {
            const moves: Record<string, number> = {
              ArrowLeft: (chosen ?? series.length) - 1,
              ArrowRight: (chosen ?? -1) + 1,
              Home: 0,
              End: series.length - 1,
            };
            if (event.key === "Escape") setAt(null);
            if (!(event.key in moves)) return;
            event.preventDefault();
            setAt(Math.min(Math.max(moves[event.key], 0), series.length - 1));
          }}
        >
          {width > 0 && (
            <svg width={width} height={HEIGHT} aria-hidden="true">
              {scale.map((value) => (
                <g key={value}>
                  <line class={value ? "grid" : "axis"} x1={PAD.left} x2={width - PAD.right} y1={y(value)} y2={y(value)} />
                  <text class="tick" x={PAD.left - 8} y={y(value)} dy="0.32em" text-anchor="end">
                    {num(value)}
                  </text>
                </g>
              ))}
              {Array.from({ length: slots }, (_, index) =>
                index % every === 0 ? (
                  <text key={index} class="tick" x={x(index)} y={HEIGHT - 6} text-anchor={anchor(index)}>
                    {unit === "hour" ? `${index}시` : axisDay(series[index].at)}
                  </text>
                ) : null,
              )}
              {shape === "bar" ? (
                <>
                  {now.map((value, index) =>
                    value > 0 ? (
                      <path
                        key={index}
                        class={chosen === index ? "column is-on" : "column"}
                        d={column(x(index), y(value), base, thick)}
                      />
                    ) : null,
                  )}
                  {prev.map((value, index) => (
                    <g key={index}>
                      <line class="prev-case" x1={x(index) - thick / 2 - 3} x2={x(index) + thick / 2 + 3} y1={y(value)} y2={y(value)} />
                      <line class="prev-mark" x1={x(index) - thick / 2 - 3} x2={x(index) + thick / 2 + 3} y1={y(value)} y2={y(value)} />
                    </g>
                  ))}
                </>
              ) : (
                <>
                  {prevLabel && <path class="prev-line" d={line(prev)} />}
                  {now.length - first > 1 && <path class="wash" d={`${line(now, first)}L${x(now.length - 1)} ${base}L${x(first)} ${base}Z`} />}
                  <path class="now-line" d={line(now, first, whole)} />
                  {whole < now.length && (
                    <path
                      class="now-line is-open"
                      d={line(now, whole - 1)}
                    />
                  )}
                  <circle class="dot" cx={x(now.length - 1)} cy={y(now[now.length - 1])} r={4} />
                </>
              )}
              {chosen !== null && shape === "line" && (
                <>
                  <line class="crosshair" x1={x(chosen)} x2={x(chosen)} y1={PAD.top} y2={base} />
                  {prevLabel && <circle class="dot dot-prev" cx={x(chosen)} cy={y(prev[chosen])} r={4} />}
                  {known(chosen) && <circle class="dot" cx={x(chosen)} cy={y(now[chosen])} r={5} />}
                </>
              )}
            </svg>
          )}
          {total === 0 && !prev.some(Boolean) && <p class="plot-empty">이 기간에는 없습니다.</p>}
          {chosen !== null && width > 0 && (
            <div class="tooltip" style={{ left: `${Math.min(Math.max(x(chosen), 84), width - 84)}px` }}>
              <p>
                {slotName(series[chosen])}
                {isNow(chosen) && " (지금까지)"}
              </p>
              <p>
                <span class={`key key-${shape}`} /> <strong>{known(chosen) ? num(now[chosen]) : "기록 전"}</strong> {label}
              </p>
              {prevLabel && (
                <p>
                  <span class="key key-prev" /> <strong>{num(prev[chosen])}</strong> {prevLabel}
                </p>
              )}
            </div>
          )}
          <p id={id} class="sr-only" aria-live="polite">
            {chosen !== null &&
              `${slotName(series[chosen])} ${label} ${known(chosen) ? num(now[chosen]) : "기록 전"}${prevLabel ? `, ${prevLabel} ${num(prev[chosen])}` : ""}`}
          </p>
        </div>
      )}
    </figure>
  );
}

/** 위쪽만 둥근 막대 */
function column(center: number, top: number, base: number, thick: number) {
  const r = Math.min(4, thick / 2, base - top);
  const left = center - thick / 2;
  const right = center + thick / 2;
  return `M${left} ${base}V${top + r}Q${left} ${top} ${left + r} ${top}H${right - r}Q${right} ${top} ${right} ${top + r}V${base}Z`;
}

/** 하루 가운데 언제 오는지. 스물네 칸짜리 작은 막대 */
export function HourChart({ hours }: { hours: number[] }) {
  const top = Math.max(1, ...hours);
  // 몇 명 안 될 때 "가장 많은 시각"은 우연이라 말하지 않는다
  const enough = hours.reduce((sum, value) => sum + value, 0) >= ENOUGH;
  const peak = enough ? hours.indexOf(Math.max(...hours)) : -1;
  if (!hours.some(Boolean)) return <p class="quiet">이 기간에는 없습니다.</p>;
  return (
    <div class="hours">
      {enough && (
        <p class="note">
          {peak}시 무렵에 가장 많습니다 ({num(hours[peak])}명).
        </p>
      )}
      <ol>
        {hours.map((value, hour) => (
          <li key={hour} title={`${hour}시 ${num(value)}명`}>
            <span class={hour === peak ? "hour-bar is-peak" : "hour-bar"} style={{ height: `${(value / top) * 100}%` }} aria-hidden="true" />
            <span class="sr-only">
              {hour}시 {num(value)}명
            </span>
          </li>
        ))}
      </ol>
      <div class="hours-axis" aria-hidden="true">
        {[0, 6, 12, 18].map((hour) => (
          <span key={hour}>{hour}시</span>
        ))}
      </div>
    </div>
  );
}
