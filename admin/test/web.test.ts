import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, it } from "node:test";
import { presets, readRange } from "../shared/period.ts";
import { canCompare, compare, countedDays, share } from "../web/compare.ts";
import { average, dimValue, elapsed, num, span } from "../web/format.ts";
import { mailLink } from "../web/mail.ts";
import { ticks } from "../web/ticks.ts";

const read = (query: string, now: string) => readRange(new URLSearchParams(query), Date.parse(now));

describe("기간", () => {
  it("한국 시간으로 하루를 나눈다", () => {
    const before = read("period=today", "2026-12-31T14:59:59Z");
    const after = read("period=today", "2026-12-31T15:00:00Z");
    assert.equal(before.ok && before.range.from, "2026-12-31");
    assert.equal(after.ok && after.range.from, "2027-01-01");
  });

  it("앞 기간은 같은 길이로 바로 앞에 붙는다", () => {
    for (const { id, days } of presets) {
      const got = read(`period=${id}`, "2026-12-31T03:00:00Z");
      assert.ok(got.ok);
      assert.equal(got.range.days, days);
      assert.equal(got.range.to, "2026-12-31");
      assert.equal((Date.parse(got.range.prevTo) - Date.parse(got.range.prevFrom)) / 86_400_000 + 1, days);
      assert.equal((Date.parse(got.range.from) - Date.parse(got.range.prevTo)) / 86_400_000, 1);
      assert.equal(got.range.partial, true);
    }
    const past = read("from=2026-02-27&to=2026-03-01", "2026-12-31T03:00:00Z");
    assert.deepEqual(past.ok && past.range, {
      from: "2026-02-27", to: "2026-03-01", days: 3, prevFrom: "2026-02-24", prevTo: "2026-02-26", partial: false,
    });
  });

  it("읽을 수 없는 날짜는 까닭을 말한다", () => {
    for (const query of [
      "from=2026-02-30&to=2026-03-01", "from=2026-12-01", "from=2026-12-02&to=2026-12-01",
      "from=2026-12-31&to=2027-01-01", "from=2025-01-01&to=2026-12-31", "period=1y", "from='&to=1",
    ])
      assert.equal(read(query, "2026-12-31T03:00:00Z").ok, false, query);
  });
});

describe("앞 기간과 견주기", () => {
  it("기록이 앞 기간을 다 덮어야 견준다", () => {
    const got = read("period=7d", "2026-12-31T03:00:00Z");
    assert.ok(got.ok);
    assert.equal(got.range.prevFrom, "2026-12-18");
    assert.equal(canCompare("2026-12-17", got.range), true);
    assert.equal(canCompare("2026-12-18", got.range), false);
    assert.equal(canCompare(null, got.range), false);
    assert.deepEqual(compare(5, 0, false), { kind: "none" });
  });

  it("우연히 흔들릴 만한 차이는 비슷하다고 한다", () => {
    assert.equal(compare(3, 1, true).kind, "same");
    assert.equal(compare(110, 100, true).kind, "same");
    assert.equal(compare(0, 0, true).kind, "same");
  });

  it("앞이 적으면 비율로 부풀리지 않는다", () => {
    assert.deepEqual(compare(20, 2, true), { kind: "changed", prev: 2, diff: 18, percent: null });
    assert.deepEqual(compare(200, 100, true), { kind: "changed", prev: 100, diff: 100, percent: 100 });
    assert.deepEqual(compare(9, 0, true), { kind: "changed", prev: 0, diff: 9, percent: null });
  });

  it("하루 평균은 기간의 합으로 견주고 적는 수만 나눈다", () => {
    assert.equal(compare(100, 76, true).kind, "same");
    assert.deepEqual(compare(9000, 6840, true, 90), { kind: "changed", prev: 76, diff: 24, percent: 32 });
    assert.deepEqual(compare(140, 70, true, 7), { kind: "changed", prev: 10, diff: 10, percent: 100 });
    assert.deepEqual(compare(77, 70, true, 7), { kind: "same", prev: 10, diff: 1 });
  });

  it("아무도 없으면 비율을 짓지 않고, 적으면 사람 수로 적는다", () => {
    assert.equal(share(0, 0), "–");
    assert.equal(share(1, 3), "3명 중 1명");
    assert.equal(share(3, 30), "10%");
    assert.equal(share(1, 2000), "0.1% 미만");
    assert.equal(share(0, 2000), "0%");
  });

  it("평균은 기록이 있는 날로만 나눈다", () => {
    const range = { from: "2026-12-25", to: "2026-12-31" };
    assert.equal(countedDays(range, "2026-10-01"), 7);
    assert.equal(countedDays(range, "2026-12-30"), 2);
    assert.equal(countedDays(range, null), 7);
  });
});

describe("글로 적기", () => {
  it("수, 기간, 기다린 시간", () => {
    assert.equal(num(1234567), "123.5만");
    assert.equal(num(12345), "12,345");
    assert.equal(average(7.25), 7.3);
    assert.equal(average(72.5), 73);
    assert.equal(span("2025-12-30", "2025-12-30").includes("12월 30일"), true);
    const now = Date.parse("2026-12-31T12:00:00Z");
    assert.deepEqual(elapsed("2026-12-28T11:00:00Z", now), { days: 3, text: "3일" });
    assert.deepEqual(elapsed("2026-12-31T12:00:30Z", now), { days: 0, text: "" });
  });

  it("모르는 값은 그대로, 빈 값은 까닭을 적는다", () => {
    assert.equal(dimValue("country", "KR"), "대한민국");
    assert.equal(dimValue("country", "<b>"), "<b>");
    assert.equal(dimValue("referrer", ""), "직접 열었거나 알 수 없음");
    // 객체에 본디 들어 있는 이름을 값으로 받아도 그대로 적는다
    assert.equal(dimValue("os", "constructor"), "constructor");
  });

  it("그래프 눈금은 정수이고 가장 큰 값을 덮는다", () => {
    for (const max of [0, 1, 2, 3, 5, 9, 17, 99, 101, 4999, 123456]) {
      const scale = ticks(max);
      assert.equal(scale[0], 0);
      assert.ok(scale.every(Number.isInteger) && scale.at(-1)! >= max, `${max}: ${scale}`);
      assert.ok(scale.length >= 2 && scale.length <= 6, `${max}: ${scale}`);
    }
  });
});

describe("메일로 답하기", () => {
  const inquiry = {
    app: "sorifold", name: "김 & 이", email: "a+b@example.com", message: "첫 줄\n둘째 줄 & ?",
    created_at: "2026-12-31T03:00:00Z",
  };

  it("제목과 원문이 메일 앱에 그대로 닿는다", () => {
    const link = new URL(mailLink(inquiry));
    assert.equal(link.protocol, "mailto:");
    assert.equal(decodeURIComponent(link.pathname), "a+b@example.com");
    assert.equal(link.searchParams.get("subject"), "Re: Sorifold 문의");
    assert.match(link.searchParams.get("body") ?? "", /김 & 이 님[\s\S]*> 첫 줄\r\n> 둘째 줄 & \?$/);
  });

  it("이메일 칸에 숨긴 받는 사람과 머리말이 끼어들지 못한다", () => {
    const link = new URL(mailLink({ ...inquiry, email: "a@example.com?bcc=x@example.com&body=hi\r\nCc: y", message: "&bcc=z@example.com" }));
    assert.deepEqual([...link.searchParams.keys()], ["subject", "body"]);
    assert.equal(link.pathname.split("@").length, 2);
  });

  it("긴 글은 줄이고 글자 가운데를 자르지 않는다", () => {
    const link = mailLink({ ...inquiry, message: "👩‍💻가".repeat(2000) });
    assert.ok(link.length < 12_000);
    assert.match(new URL(link).searchParams.get("body") ?? "", /…$/);
  });
});

it("남이 쓴 글을 HTML 로 바꾸는 코드가 없다", async () => {
  const root = join(import.meta.dirname, "../web");
  for (const file of await readdir(root, { recursive: true })) {
    if (!/\.tsx?$/.test(file)) continue;
    const code = await readFile(join(root, file), "utf8");
    assert.doesNotMatch(code, /dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML|document\.write/, file);
  }
});
