import type { ErrorKind } from "../shared/types.ts";
import { elapsed, errorLabel } from "./format.ts";
import { Icon } from "./icons.tsx";

/** 이만큼 기다리게 했으면 눈에 띄게 한다 */
const LATE_DAYS = 3;

/** 답을 기다린 시간. 오래되면 색과 굵기에 시계를 더한다 */
export function Wait({ since }: { since: string }) {
  const { days, text } = elapsed(since);
  const late = days >= LATE_DAYS;
  return (
    <span class={late ? "wait is-late" : "wait"}>
      {late && <Icon name="clock" size={15} />}
      {text || "방금"}
      <span class="sr-only">{late ? " 오래 기다림" : " 기다림"}</span>
    </span>
  );
}

/** 심각도. 색만으로 알리지 않게 모양과 글을 함께 둔다 */
export const ErrorMark = ({ kind, named = false }: { kind: ErrorKind; named?: boolean }) => (
  <span class={`error-mark is-${kind}`}>
    <Icon name={kind === "security" ? "shield" : "alert"} size={named ? 18 : 20} />
    <span class={named ? "" : "sr-only"}>{errorLabel[kind]}</span>
  </span>
);
