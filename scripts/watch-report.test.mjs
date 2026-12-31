// 실행: node --test scripts/watch-report.test.mjs (Node 22.18 이상. .ts 를 그대로 읽는다)
// DB 를 흉내 내어 /api/error 와 onRequestError 가 무엇을 남기는지 본다.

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
const { onRequestError } = await import("../src/instrumentation.ts");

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

test("못 잡은 서버 오류는 글을 지우고 화면에 나오는 번호를 붙여 남긴다", async () => {
  const error = Object.assign(new TypeError("a@example.com 없음"), {
    digest: "1234567890@E394",
  });
  await onRequestError(error, { path: "/support?email=a@example.com" });
  await onRequestError(Object.assign(new Error("가".repeat(5000)), error), {
    path: "/",
  });
  assert.deepEqual(
    [saved[0].p_source, saved[0].p_name, saved[0].p_message, saved[0].p_path],
    ["server", "TypeError", "[이메일] 없음 (digest 1234567890)", "/support"],
  );
  assert.ok(saved[1].p_message.length <= 1000);
  assert.ok(saved[1].p_message.endsWith(" (digest 1234567890)"));
});

test("고장이 아닌 것과 지어낸 머리글 때문에 난 것은 남기지 않는다", async () => {
  for (const error of [
    Object.assign(new Error("x"), { digest: "NEXT_HTTP_ERROR_FALLBACK;404" }),
    new Error("The router state header was sent but could not be parsed."),
  ])
    await onRequestError(error, { path: "/support" });
  assert.deepEqual(saved, []);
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
