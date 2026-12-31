// 실행: node --test scripts/watch-report.test.mjs (Node 22.18 이상. .ts 를 그대로 읽는다)
// DB 를 흉내 내어 /api/error 가 무엇을 남기는지 본다.

import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { beforeEach, mock, test } from "node:test";

const stubs = {
  "server-only": "",
  "@/lib/supabase/client":
    "export const getSupabaseClient = () => globalThis.fakeDb",
};
registerHooks({
  resolve(name, context, next) {
    if (name in stubs)
      return {
        url: `data:text/javascript,${encodeURIComponent(stubs[name])}`,
        shortCircuit: true,
      };
    return next(
      name.startsWith("@/")
        ? new URL(`../src/${name.slice(2)}.ts`, import.meta.url).href
        : name,
      context,
    );
  },
});

let saved = [];
globalThis.fakeDb = {
  rpc: (_name, entry) => {
    saved.push(entry);
    return { abortSignal: async () => ({ error: null }) };
  },
};
process.env.TRACK_EVENTS = "1";
const { POST } = await import("../src/app/api/error/route.ts");

mock.timers.enable({ apis: ["Date"], now: Date.parse("2027-03-01") });
beforeEach(() => {
  saved = [];
  // 10분마다 새로 세는 한도를 비운다
  mock.timers.tick(11 * 60_000);
});

async function send(body, ip = "203.0.113.1") {
  const { status } = await POST(
    new Request("https://site.test/api/error", {
      method: "POST",
      headers: {
        origin: "https://site.test",
        host: "site.test",
        "user-agent": "Safari",
        "x-real-ip": ip,
      },
      body: JSON.stringify({ message: "", path: "/portfolio", ...body }),
    }),
  );
  return status;
}

test("서버에서 그리다 난 오류도 브라우저가 보낸 것으로 남기고 digest 로 가른다", async () => {
  assert.equal(await send({ digest: "1234567890" }), 204);
  assert.equal(await send({ digest: "9876543210" }), 204);
  assert.deepEqual(
    saved.map(({ p_source, p_name }) => [p_source, p_name]),
    [
      ["browser", "ServerRenderError 1234567890"],
      ["browser", "ServerRenderError 9876543210"],
    ],
  );
});

test("보낸 name 과 message 에서 사람을 알 수 있는 글을 지운다", async () => {
  await send({ name: "a@example.com", message: "b@example.com 없음" });
  assert.equal(saved.length, 1);
  assert.equal(saved[0].p_source, "browser");
  assert.ok(!JSON.stringify(saved).includes("example.com"));
});

test("한 곳에서 몰려온 것만 보안 신호로 남긴다", async () => {
  for (let i = 0; i < 40; i++)
    await send({ name: "TypeError", message: "x" }, `203.0.113.${i}`);
  assert.equal(saved.length, 15);
  assert.ok(saved.every(({ p_kind }) => p_kind === "error"));

  saved = [];
  mock.timers.tick(11 * 60_000);
  for (let i = 0; i < 40; i++) await send({ name: "TypeError", message: "x" });
  assert.deepEqual(
    saved.map(({ p_kind, p_name }) => `${p_kind} ${p_name}`),
    [...Array(5).fill("error TypeError"), "security BlockedTooMany"],
  );
});
