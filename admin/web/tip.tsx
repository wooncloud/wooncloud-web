import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { Icon } from "./icons.tsx";

/** 화면에 하나뿐인 풍선. 그래프의 값, 막대 한 줄의 값, 짧은 뜻풀이가 함께 쓴다 */
export interface Tip {
  /** 가리키는 자리(창 기준) */
  x: number;
  y: number;
  /** 가리키는 자리의 아래에 둔다 */
  below?: boolean;
  title?: string;
  rows?: { value: string; label: string; key?: "now" | "prev" }[];
  text?: string;
  /** 풍선이 닫히거나 남의 것으로 바뀔 때 부른다. 그래프가 고른 점을 함께 지운다 */
  gone?: () => void;
}

let draw: (tip: Tip | null) => void = () => {};
let shown: Tip | null = null;
const put = (tip: Tip | null) => {
  const before = shown;
  shown = tip;
  if (before?.gone !== tip?.gone) before?.gone?.();
  draw(tip);
};
export const showTip = (tip: Tip) => put(tip);
export const hideTip = () => put(null);

export function TipHost() {
  const [tip, setTip] = useState<Tip | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    draw = setTip;
    const escape = (event: KeyboardEvent) => event.key === "Escape" && hideTip();
    addEventListener("keydown", escape);
    addEventListener("urlchange", hideTip);
    // 터치에서는 다른 곳을 눌러 닫는다
    addEventListener("pointerdown", hideTip, true);
    return () => {
      removeEventListener("keydown", escape);
      removeEventListener("urlchange", hideTip);
      removeEventListener("pointerdown", hideTip, true);
    };
  }, []);
  // 그린 뒤에 크기를 재서 창 밖으로 나가지 않게 둔다
  useLayoutEffect(() => {
    if (!tip || !box.current) return;
    const { width, height } = box.current.getBoundingClientRect();
    const wide = document.documentElement.clientWidth;
    const right = tip.x + 14 + width <= wide - 8;
    const left = Math.max(8, Math.min(right ? tip.x + 14 : tip.x - 14 - width, wide - width - 8));
    const above = tip.y - height - 10;
    const top = tip.below ? tip.y + 8 : above < 8 ? tip.y + 22 : above;
    box.current.style.transform = `translate(${Math.round(left + scrollX)}px, ${Math.round(top + scrollY)}px)`;
  }, [tip]);

  // 같은 내용을 읽어 주는 글은 띄운 쪽에 따로 있다
  return (
    <div ref={box} class={tip?.text ? "tip is-text" : "tip"} hidden={!tip} aria-hidden="true">
      {tip?.title && <p>{tip.title}</p>}
      {tip?.rows?.map((row) => (
        <p key={row.label + row.key}>
          {row.key && <span class={`tip-key is-${row.key}`} />}
          <strong>{row.value}</strong>
          {row.label}
        </p>
      ))}
      {tip?.text}
    </div>
  );
}

/** 누르거나 가리키거나 초점을 두면 한 줄 뜻이 나온다 */
export function Info({ name, text }: { name: string; text: string }) {
  const open = (event: { currentTarget: HTMLElement }) => {
    const { left, top } = event.currentTarget.getBoundingClientRect();
    showTip({ x: left - 14, y: top + 4, text });
  };
  return (
    <button
      type="button"
      class="info"
      aria-label={`${name}: ${text}`}
      onPointerEnter={(event) => event.pointerType === "mouse" && open(event)}
      onPointerLeave={(event) => event.pointerType === "mouse" && hideTip()}
      // 바깥 칸의 풍선이 덮지 않게 한다
      onPointerMove={(event) => event.stopPropagation()}
      onFocus={open}
      onBlur={hideTip}
      onClick={open}
    >
      <Icon name="info" size={15} />
    </button>
  );
}

type Make = () => Omit<Tip, "x" | "y">;

/** 막대 한 줄에 붙이는 풍선. 마우스로 가리키거나 키보드로 옮겨 왔을 때만 띄운다 */
export const hover = (make: Make) => ({
  onPointerMove: (event: PointerEvent) =>
    event.pointerType === "mouse" && showTip({ x: event.clientX, y: event.clientY, ...make() }),
  onPointerLeave: hideTip,
  onFocus: (event: { currentTarget: HTMLElement }) => {
    if (!event.currentTarget.matches(":focus-visible")) return;
    const { left, top, width } = event.currentTarget.getBoundingClientRect();
    showTip({ x: left + width / 2, y: top, ...make() });
  },
  onBlur: hideTip,
});

/** 칸에 붙이는 풍선. 옆 칸의 수를 가리지 않게 칸의 바로 아래에 둔다 */
export const hoverUnder = (make: Make) => {
  const open = (box: HTMLElement) => {
    const { left, bottom } = box.getBoundingClientRect();
    showTip({ x: left, y: bottom, below: true, ...make() });
  };
  return {
    ...hover(make),
    onPointerMove: (event: PointerEvent & { currentTarget: HTMLElement }) => event.pointerType === "mouse" && open(event.currentTarget),
    onFocus: (event: { currentTarget: HTMLElement }) => event.currentTarget.matches(":focus-visible") && open(event.currentTarget),
  };
};
