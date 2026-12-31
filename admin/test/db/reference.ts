// DB 함수와 따로 짠 집계. 같은 자료를 두 길로 세어 견준다.

export interface Row {
  created_at: string;
  kind: string;
  visitor: string;
  path: string | null;
  app: string | null;
  app_version: string | null;
  lang: string | null;
  referrer: string | null;
  utm_source: string | null;
  country: string | null;
  device: string | null;
  os: string | null;
  browser: string | null;
}

const DAY = 86_400_000;
const KST = 9 * 3_600_000;

export const kstDay = (ms: number) =>
  new Date(ms + KST).toISOString().slice(0, 10);
export const midnight = (day: string) => Date.parse(`${day}T00:00:00+09:00`);
export const shift = (day: string, days: number) =>
  new Date(Date.parse(day) + days * DAY).toISOString().slice(0, 10);

const size = (rows: Row[], key: (row: Row) => string) =>
  new Set(rows.map(key)).size;
const person = (row: Row) =>
  `${kstDay(Date.parse(row.created_at))} ${row.visitor}`;

export function slice(rows: Row[], from: string, to: string, now: number) {
  const start = midnight(from);
  const end = Math.min(midnight(shift(to, 1)), now);
  const span = midnight(shift(to, 1)) - start;
  const inside = (a: number, b: number) =>
    rows.filter((row) => {
      const at = Date.parse(row.created_at);
      return at >= a && at < b;
    });
  return { cur: inside(start, end), prev: inside(start - span, end - span) };
}

export function totals(rows: Row[]) {
  const of = (kind: string) => rows.filter((row) => row.kind === kind);
  return {
    visitors: size(of("view"), person),
    views: of("view").length,
    downloads: of("download").length,
    devices: size(of("update_check"), (row) => `${person(row)} ${row.app}`),
  };
}

/** 그날 처음 들어온 곳을 그 사람의 그날 방문 전체에 붙인다 */
export function visits(rows: Row[], filters: Record<string, string>) {
  const views = rows.filter((row) => row.kind === "view");
  const days = new Map<string, { referrer: string; utm: string; pages: number }>();
  for (const row of views) {
    const day = days.get(person(row)) ?? { referrer: "", utm: "", pages: 0 };
    day.referrer ||= row.referrer ?? "";
    day.utm ||= row.utm_source ?? "";
    day.pages += 1;
    days.set(person(row), day);
  }
  const dims = (row: Row): Record<string, string> => ({
    path: row.path ?? "",
    referrer: days.get(person(row))!.referrer,
    utm: days.get(person(row))!.utm,
    country: row.country ?? "",
    lang: row.lang ?? "",
    device: row.device ?? "",
    os: row.os ?? "",
    browser: row.browser ?? "",
  });
  const match = (row: Row, except?: string) =>
    Object.entries(filters).every(
      ([key, value]) => key === except || dims(row)[key] === value,
    );
  const hit = views.filter((row) => match(row));
  const people = [...new Set(hit.map(person))].map((key) => days.get(key)!);
  const facet = (dim: string) => {
    const groups = Map.groupBy(
      views.filter((row) => match(row, dim)),
      (row) => dims(row)[dim],
    );
    return Object.fromEntries(
      [...groups].map(([value, list]) => [
        value,
        { visitors: size(list, person), views: list.length },
      ]),
    );
  };
  return {
    totals: {
      visitors: people.length,
      views: hit.length,
      pages: people.reduce((sum, day) => sum + day.pages, 0),
      single: people.filter((day) => day.pages === 1).length,
    },
    facet,
  };
}

export function appTotals(rows: Row[], app: string) {
  const mine = rows.filter((row) => row.app === app);
  const of = (kind: string) => mine.filter((row) => row.kind === kind);
  const viewers = new Set(of("view").map(person));
  const downloaders = new Set(of("download").map(person));
  return {
    viewers: viewers.size,
    downloads: of("download").length,
    downloaders: downloaders.size,
    converted: [...viewers].filter((key) => downloaders.has(key)).length,
    devices: size(of("update_check"), person),
  };
}
