/** 어드민이 보는 기간. 날짜는 모두 한국 시간의 하루이고 양 끝을 포함한다 */

const DAY = 86_400_000;
const KST = 9 * 3_600_000;

export const presets = [
  { id: "today", label: "오늘", days: 1 },
  { id: "7d", label: "7일", days: 7 },
  { id: "30d", label: "30일", days: 30 },
  { id: "90d", label: "90일", days: 90 },
] as const;

export const DEFAULT_PERIOD = "7d";
export const MAX_DAYS = 366;

export interface Range {
  from: string;
  to: string;
  days: number;
  prevFrom: string;
  prevTo: string;
  /** 오늘이 들어 있어 아직 다 차지 않은 기간 */
  partial: boolean;
}

export const kstToday = (now: number) =>
  new Date(now + KST).toISOString().slice(0, 10);

export const shiftDay = (day: string, days: number) =>
  new Date(Date.parse(day) + days * DAY).toISOString().slice(0, 10);

const isDay = (value: string | null): value is string =>
  value !== null &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(Date.parse(value)).toISOString().slice(0, 10) === value;

/** 주소의 period 또는 from, to 를 읽는다. 읽을 수 없으면 까닭을 돌려준다 */
export function readRange(
  query: URLSearchParams,
  now: number,
): { ok: true; range: Range } | { ok: false; error: string } {
  const today = kstToday(now);
  const make = (from: string, to: string) => {
    const days = Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1;
    return {
      ok: true as const,
      range: {
        from,
        to,
        days,
        prevFrom: shiftDay(from, -days),
        prevTo: shiftDay(from, -1),
        partial: to === today,
      },
    };
  };

  if (query.has("from") || query.has("to")) {
    const from = query.get("from");
    const to = query.get("to");
    if (!isDay(from) || !isDay(to))
      return { ok: false, error: "날짜를 읽을 수 없습니다." };
    if (from > to)
      return { ok: false, error: "시작하는 날이 끝나는 날보다 늦습니다." };
    if (to > today)
      return { ok: false, error: "아직 오지 않은 날은 고를 수 없습니다." };
    const result = make(from, to);
    return result.range.days > MAX_DAYS
      ? { ok: false, error: `${MAX_DAYS}일까지 고를 수 있습니다.` }
      : result;
  }

  const preset = presets.find(
    ({ id }) => id === (query.get("period") ?? DEFAULT_PERIOD),
  );
  return preset
    ? make(shiftDay(today, 1 - preset.days), today)
    : { ok: false, error: "모르는 기간입니다." };
}
