import type { Range } from "../shared/period.ts";
import type { Slot } from "../shared/types.ts";
import { canCompare } from "./compare.ts";

/** 그래프의 한 자리. null 은 0 이 아니라 모르는 것이라 그리지 않는다 */
export interface Point {
  at: string;
  now: number | null;
  prev: number | null;
}
type Read = (slot: Slot, side: "" | "prev_") => number | null;

export const counted = (metric: string): Read => (slot, side) => slot[side + metric] ?? 0;
export const perVisitor: Read = (slot, side) =>
  slot[`${side}visitors`] ? slot[`${side}views`] / slot[`${side}visitors`] : null;

/** 기록을 시작하기 전과, 견줄 수 없는 앞 기간은 비운다 */
export function points(data: { series: Slot[]; since: string | null; range: Range }, read: Read): Point[] {
  const { series, since, range } = data;
  const comparable = canCompare(since, range);
  return series.map((slot) => ({
    at: slot.at,
    now: since !== null && slot.at.slice(0, 10) >= since ? read(slot, "") : null,
    prev: comparable ? read(slot, "prev_") : null,
  }));
}
