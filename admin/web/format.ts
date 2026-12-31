import type { VisitDim } from "../shared/types.ts";

const plain = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat("ko-KR", { notation: "compact", maximumFractionDigits: 1 });

export const num = (value: number) =>
  Math.abs(value) >= 100_000 ? compact.format(value) : plain.format(value);
/** 하루 평균. 한 자리 수일 때만 소수점을 남긴다 */
export const average = (value: number) =>
  Math.abs(value) >= 9.95 ? Math.round(value) : Math.round(value * 10) / 10;
/** 한 줄로 늘어선 하루 평균. 자릿수를 맞춘다 */
export const averages = (values: number[]): ((value: number) => string) => {
  if (Math.max(...values) < 9.95 && values.some((value) => !Number.isInteger(value))) return (value) => (value ? value.toFixed(1) : "0");
  return (value) => (value > 0 && value < 0.5 ? "<1" : num(Math.round(value)));
};

const TZ = "Asia/Seoul";
const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("ko-KR", { timeZone: TZ, ...options });
const dayLong = format({ month: "long", day: "numeric", weekday: "short" });
const moment = format({ month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
const momentYear = format({ year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
const clockOnly = format({ hour: "numeric", minute: "2-digit" });
const yearOf = format({ year: "numeric" });

const noon = (day: string) => new Date(`${day.slice(0, 10)}T12:00:00+09:00`);
const thisYear = (date: Date) => yearOf.format(date) === yearOf.format(new Date());

export const fullDay = (day: string) => dayLong.format(noon(day));
export const axisDay = (day: string) => `${Number(day.slice(5, 7))}.${Number(day.slice(8, 10))}`;
/** 한 해쯤 지난 날에만 연도를 붙인다 */
export const shortDay = (day: string) =>
  Date.now() - noon(day).getTime() > 330 * 86_400_000 ? `${day.slice(0, 4)}.${axisDay(day)}` : axisDay(day);
export const slotHour = (at: string) => `${Number(at.slice(11, 13))}시`;
export const when = (iso: string) => {
  const date = new Date(iso);
  return (thisYear(date) ? moment : momentYear).format(date);
};
export const clock = (ms: number) => clockOnly.format(ms);

export const span = (from: string, to: string) =>
  from === to ? fullDay(from) : `${shortDay(from)} – ${shortDay(to)}`;

/** 시각에서 지금까지 흐른 시간 */
export function elapsed(iso: string, now = Date.now()): { days: number; text: string } {
  const minutes = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  const days = Math.floor(minutes / 1440);
  const text =
    days > 0
      ? `${num(days)}일`
      : minutes >= 60
        ? `${Math.floor(minutes / 60)}시간`
        : minutes > 0
          ? `${minutes}분`
          : "";
  return { days, text };
}
export const ago = (iso: string) => {
  const { text } = elapsed(iso);
  return text ? `${text} 전` : "방금";
};

/** 새 버전이 앞에 오는 순서. 1.3.0-beta 는 1.3.0 보다 앞선 것이다 */
export function newerFirst(a: string, b: string): number {
  const [[main, beta], [other, otherBeta]] = [a, b].map((version) => version.split(/-(.*)/s));
  const by = (x: string, y: string) => y.localeCompare(x, "en", { numeric: true });
  return by(main, other) || Number(beta !== undefined) - Number(otherBeta !== undefined) || by(beta ?? "", otherBeta ?? "");
}

const regions = new Intl.DisplayNames("ko", { type: "region" });
const names: Partial<Record<VisitDim, Record<string, string>>> = {
  lang: { ko: "한국어", en: "영어" },
  device: { desktop: "컴퓨터", mobile: "휴대폰", tablet: "태블릿" },
  os: { macos: "macOS", windows: "Windows", linux: "Linux", ios: "iOS", android: "Android", other: "그 밖" },
  browser: { chrome: "Chrome", safari: "Safari", edge: "Edge", firefox: "Firefox", samsung: "삼성 인터넷", other: "그 밖" },
};
const missing: Partial<Record<VisitDim, string>> = {
  referrer: "직접 또는 모름",
  utm: "없음",
};

/** 갈래의 값을 사람 말로. 주소와 들어온 곳은 남이 정한 글자라 그대로 둔다 */
export function dimValue(dim: VisitDim, value: string): string {
  if (!value) return missing[dim] ?? "알 수 없음";
  if (dim === "country") {
    try {
      return regions.of(value) ?? value;
    } catch {
      return value;
    }
  }
  const known = names[dim];
  return known && Object.hasOwn(known, value) ? known[value] : value;
}

export const dimLabel: Record<VisitDim, string> = {
  path: "페이지",
  referrer: "유입",
  utm: "캠페인",
  country: "나라",
  lang: "언어",
  device: "기기",
  os: "OS",
  browser: "브라우저",
};

export const kindLabel = { question: "질문", bug: "버그", idea: "제안" } as const;
export const statusLabel = { new: "답할 것", replied: "답함", closed: "닫음" } as const;
export const errorLabel = { error: "오류", security: "보안" } as const;
export const sourceLabel = { server: "서버", browser: "브라우저" } as const;
