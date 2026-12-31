import type { Range } from "../shared/period.ts";

/**
 * 앞 기간과 견주는 규칙.
 * - 앞 기간의 기록이 온전하지 않으면 견주지 않는다.
 * - 차이가 우연히 생길 만한 크기면 "비슷함"이라고 한다. 건수는 제곱근만큼 흔들리므로
 *   차이가 2 × √(지금 + 앞) 을 넘어야 달라졌다고 본다.
 * - 앞 기간이 30 이 안 되면 비율은 커 보이기만 하므로 차이를 수로만 적는다.
 */
export type Comparison =
  | { kind: "none" }
  | { kind: "same"; prev: number; diff: number }
  | { kind: "changed"; prev: number; diff: number; percent: number | null };

export const ENOUGH = 30;

export const canCompare = (since: string | null, range: Range) =>
  since !== null && since <= range.prevFrom;

export function compare(now: number, prev: number, comparable: boolean): Comparison {
  if (!comparable) return { kind: "none" };
  const diff = now - prev;
  if (diff === 0 || Math.abs(diff) <= 2 * Math.sqrt(now + prev)) return { kind: "same", prev, diff };
  return {
    kind: "changed",
    prev,
    diff,
    percent: prev >= ENOUGH ? Math.round((diff / prev) * 100) : null,
  };
}

/** 가운데 몇인지. 30 이 안 되면 비율로 바꾸지 않고 수를 그대로 보이고, 아무도 없으면 짓지 않는다 */
export function share(part: number, whole: number): string {
  if (whole <= 0) return "–";
  if (whole < ENOUGH) return `${whole}명 중 ${part}명`;
  const percent = (part / whole) * 100;
  if (part > 0 && percent < 0.1) return "0.1% 미만";
  return `${percent < 10 ? Number(percent.toFixed(1)) : Math.round(percent)}%`;
}

/** 기간 가운데 기록이 있는 날 수. 기록을 막 시작했을 때 평균이 작아 보이지 않게 한다 */
export function countedDays(range: { from: string; to: string }, since: string | null): number {
  const from = since && since > range.from ? since : range.from;
  return from > range.to ? 0 : Math.round((Date.parse(range.to) - Date.parse(from)) / 86_400_000) + 1;
}
