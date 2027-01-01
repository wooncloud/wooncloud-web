import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { insertSql, makeEvents } from "../../scripts/seed.mjs";
import { startStack } from "../../scripts/stack.mjs";
import { appTotals, kstDay, shift, slice, totals, visits, type Row } from "./reference.ts";

let stack: Awaited<ReturnType<typeof startStack>>;
const call = async (text: string) => JSON.parse(await stack.sql(`select ${text}`, { role: "service_role" }));

const A = "a".repeat(32);
const B = "b".repeat(32);
const C = "c".repeat(32);
const D = "d".repeat(32);
const E = "e".repeat(32);

const row = (created_at: string, kind: string, visitor: string, rest: Partial<Row> = {}): Row => ({
  created_at, kind, visitor, path: null, app: null, app_version: null, lang: null, referrer: null,
  utm_source: null, country: null, device: null, os: null, browser: null, ...rest,
});
const mac = { country: "KR", device: "desktop", os: "macos", browser: "chrome", lang: "ko" };
const phone = { country: "US", device: "mobile", os: "ios", browser: "safari", lang: "en" };
const windows = { country: "US", device: "desktop", os: "windows", browser: "edge", lang: "en" };

before(async () => {
  stack = await startStack({ name: `test-${process.pid}` });
});
after(() => stack?.stop());

describe("손으로 센 작은 자료 (6월 10~11일, 앞 기간 8~9일)", () => {
  before(async () => {
    await stack.sql(insertSql("site_events", [
      row("2026-06-07T14:59:59Z", "view", C, { path: "/", ...mac }), // 7일. 어느 기간도 아님
      row("2026-06-07T15:00:00Z", "view", B, { path: "/", ...phone }), // 8일 0시
      row("2026-06-09T14:59:59Z", "download", B, { app: "commitfold", country: "US", os: "ios" }), // 9일 마지막 1초
      row("2026-06-09T15:00:00Z", "view", A, { path: "/", referrer: "google.com", ...mac }), // 10일 0시
      row("2026-06-09T15:05:00Z", "view", A, { path: "/apps/sorifold", app: "sorifold", ...mac }),
      row("2026-06-09T15:06:00Z", "download", A, { app: "sorifold", country: "KR", os: "macos" }),
      row("2026-06-10T14:59:59Z", "view", B, { path: "/apps/sorifold", app: "sorifold", utm_source: "newsletter", ...phone }), // 10일 마지막 1초
      row("2026-06-10T15:00:00Z", "view", A, { path: "/", ...mac }), // 11일 0시. 같은 지문이어도 다른 날이면 새 사람
      row("2026-06-11T01:00:00Z", "view", C, { path: "/en", referrer: "google.com", ...windows }),
      row("2026-06-11T02:00:00Z", "update_check", D, { app: "sorifold", app_version: "1.0.0", country: "KR" }),
      row("2026-06-11T03:00:00Z", "update_check", D, { app: "sorifold", app_version: "1.0.0", country: "KR" }),
      row("2026-06-11T03:00:00Z", "update_check", E, { app: "sorifold", app_version: "1.1.0", country: "JP" }),
      row("2026-06-11T04:00:00Z", "update_check", D, { app: "nemokan", country: "KR" }),
      row("2026-06-11T15:00:00Z", "view", C, { path: "/", ...mac }), // 12일 0시. 어느 기간도 아님
    ]));
  });
  after(() => stack.sql("truncate public.site_events"));

  it("한눈에: 한국 시간으로 날을 자르고 앞 기간을 같은 자리에 겹친다", async () => {
    const got = await call("public.admin_overview('2026-06-10', '2026-06-11')");
    assert.deepEqual(got.now, { visitors: 4, views: 5, downloads: 1, devices: 3 });
    assert.deepEqual(got.prev, { visitors: 1, views: 1, downloads: 1, devices: 0 });
    assert.equal(got.since, "2026-06-07");
    assert.deepEqual(got.series, [
      { at: "2026-06-10T00", visitors: 2, views: 3, downloads: 1, devices: 0, prev_visitors: 1, prev_views: 1, prev_downloads: 0, prev_devices: 0 },
      { at: "2026-06-11T00", visitors: 2, views: 2, downloads: 0, devices: 3, prev_visitors: 0, prev_views: 0, prev_downloads: 1, prev_devices: 0 },
    ]);
  });

  it("하루만 고르면 한 시간씩 묶는다", async () => {
    const got = await call("public.admin_overview('2026-06-10', '2026-06-10')");
    assert.equal(got.unit, "hour");
    assert.equal(got.series.length, 24);
    assert.equal(got.series[0].at, "2026-06-10T00");
    assert.equal(got.series[0].views, 2);
    assert.equal(got.series[23].views, 1);
    // 앞날(9일)의 마지막 시간에 다운로드가 하나 있었다
    assert.equal(got.series[23].prev_downloads, 1);
  });

  it("방문: 들어온 곳을 그날 본 페이지 전체에 붙인다", async () => {
    const all = await call("public.admin_visits('2026-06-10', '2026-06-11')");
    assert.deepEqual(all.now, { visitors: 4, views: 5, pages: 5, single: 3 });
    assert.deepEqual(all.dims.referrer.rows, [
      { value: "google.com", visitors: 2, views: 3 },
      { value: "", visitors: 2, views: 2 },
    ]);
    const google = await call(`public.admin_visits('2026-06-10', '2026-06-11', '{"referrer":"google.com"}')`);
    assert.deepEqual(google.now, { visitors: 2, views: 3, pages: 3, single: 1 });
    // 고른 갈래의 목록은 그대로여서 다른 값으로 옮겨 갈 수 있다
    assert.equal(google.dims.referrer.total, 2);
    assert.deepEqual(google.dims.path.rows.map((item: { value: string }) => item.value), ["/", "/apps/sorifold", "/en"]);
    assert.equal(google.hours[0], 1);
    assert.equal(google.hours[10], 1);
  });

  it("방문: 두 가지를 함께 고르고, 값이 없는 것도 고른다", async () => {
    const got = await call(`public.admin_visits('2026-06-10', '2026-06-11', '{"country":"KR","referrer":""}')`);
    assert.deepEqual(got.now, { visitors: 1, views: 1, pages: 1, single: 1 });
    assert.deepEqual(got.dims.country.rows.map((item: { value: string }) => item.value), ["KR", "US"]);
    const none = await call(`public.admin_visits('2026-06-10', '2026-06-11', '{"country":"FR"}')`);
    assert.equal(none.now, null);
    assert.equal(none.series[0].visitors, 0);
  });

  it("앱: 소개를 본 그날 다운로드한 사람만 이어서 센다", async () => {
    const got = await call("public.admin_apps('2026-06-10', '2026-06-11')");
    const by = Object.fromEntries(got.apps.map((item: { app: string }) => [item.app, item]));
    assert.deepEqual(by.sorifold.now, { viewers: 2, downloads: 1, downloaders: 1, converted: 1, devices: 2 });
    assert.equal(by.sorifold.version, "1.1.0");
    assert.equal(by.commitfold.now, null);
    assert.deepEqual(by.commitfold.prev, { viewers: 0, downloads: 1, downloaders: 1, converted: 0, devices: 0 });
    assert.equal(by.nemokan.version, null);

    const app = await call("public.admin_app('2026-06-10', '2026-06-11', 'sorifold')");
    assert.deepEqual(app.sources, [
      { via: "referrer", value: "google.com", viewers: 1, converted: 1 },
      { via: "utm", value: "newsletter", viewers: 1, converted: 0 },
    ]);
    assert.deepEqual(app.versions, [
      { version: "1.1.0", devices: 1, recent: 1, last_day: "2026-06-11" },
      { version: "1.0.0", devices: 1, recent: 1, last_day: "2026-06-11" },
    ]);
    assert.deepEqual(app.download_os, [{ value: "macos", people: 1 }]);
  });
});

describe("90일치 자료를 따로 센 값과 견준다", () => {
  const now = Date.now();
  const rows: Row[] = makeEvents({ days: 90, now });
  const today = kstDay(now);

  before(() => stack.sql(insertSql("site_events", rows)));
  after(() => stack.sql("truncate public.site_events"));

  for (const days of [1, 7, 30, 90])
    it(`${days}일`, async () => {
      const from = shift(today, 1 - days);
      const range = `'${from}', '${today}'`;
      const { cur, prev } = slice(rows, from, today, now);

      const [overview, all, filtered, apps] = await Promise.all([
        call(`public.admin_overview(${range})`),
        call(`public.admin_visits(${range})`),
        call(`public.admin_visits(${range}, '{"referrer":"google.com","country":"KR","device":"desktop"}')`),
        call(`public.admin_apps(${range})`),
      ]);
      // 자정 바로 뒤에는 오늘 자료가 아직 없다
      const got = overview.now ?? totals([]);
      assert.deepEqual(got, totals(cur));
      assert.deepEqual(overview.prev, prev.length ? totals(prev) : null);
      // 날마다의 수를 더하면 기간의 수와 같다. 시간마다의 방문자는 겹칠 수 있어 하루짜리에서는 빼고 본다
      const sum = (key: string) => overview.series.reduce((total: number, item: Record<string, number>) => total + item[key], 0);
      assert.equal(sum("views"), got.views);
      assert.equal(sum("prev_downloads"), overview.prev?.downloads ?? 0);
      if (days > 1) {
        assert.equal(overview.series.length, days);
        assert.equal(sum("visitors"), got.visitors);
        assert.equal(sum("prev_visitors"), overview.prev?.visitors ?? 0);
      }

      for (const [got, filters] of [
        [all, {}],
        [filtered, { referrer: "google.com", country: "KR", device: "desktop" }],
      ] as const) {
        const want = visits(cur, filters);
        assert.deepEqual(got.now ?? { visitors: 0, views: 0, pages: 0, single: 0 }, want.totals);
        for (const dim of ["path", "referrer", "utm", "country", "lang", "device", "os", "browser"]) {
          const list = got.dims[dim]?.rows ?? [];
          assert.deepEqual(
            Object.fromEntries(list.map((item: { value: string; visitors: number; views: number }) => [item.value, { visitors: item.visitors, views: item.views }])),
            want.facet(dim),
          );
        }
      }

      for (const item of apps.apps) {
        const want = appTotals(cur, item.app);
        assert.deepEqual(item.now ?? { viewers: 0, downloads: 0, downloaders: 0, converted: 0, devices: 0 }, want, item.app);
      }
      const detail = await call(`public.admin_app(${range}, 'sorifold')`);
      const want = appTotals(cur, "sorifold");
      const add = (list: Record<string, number>[], key: string) => list.reduce((total, item) => total + item[key], 0);
      assert.equal(add(detail.sources, "viewers"), want.viewers);
      assert.equal(add(detail.sources, "converted"), want.converted);
      assert.equal(add(detail.download_os, "people"), want.downloaders);
      assert.equal(add(detail.device_countries, "people"), want.devices);
      assert.equal(add(detail.series, "downloads"), want.downloads);
    });
});

describe("자료가 하나도 없는 첫날", () => {
  it("비어 있어도 모양이 같다", async () => {
    const [overview, visit, apps, app, todo, inquiries, errors] = await Promise.all([
      call("public.admin_overview('2026-06-10', '2026-06-16')"),
      call("public.admin_visits('2026-06-10', '2026-06-16')"),
      call("public.admin_apps('2026-06-10', '2026-06-16')"),
      call("public.admin_app('2026-06-10', '2026-06-16', 'sorifold')"),
      call("public.admin_todo()"),
      call("public.admin_inquiries()"),
      call("public.admin_errors()"),
    ]);
    assert.equal(overview.since, null);
    assert.equal(overview.now, null);
    assert.equal(overview.series.length, 7);
    assert.deepEqual(visit.dims, {});
    assert.equal(visit.hours.length, 24);
    assert.deepEqual(apps, { since: null, apps: [] });
    assert.deepEqual(app.versions, []);
    assert.deepEqual(todo.inquiries, { count: 0, oldest: null, rows: [] });
    assert.deepEqual(inquiries, { total: 0, status: {}, app: {}, kind: {}, rows: [] });
    assert.deepEqual(errors.rows, []);
  });
});
