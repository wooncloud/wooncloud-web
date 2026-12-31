// 실행: node --test scripts/support.test.mjs (Node 22.18 이상. .ts 를 그대로 읽는다)
// DB 를 흉내 내어 /api/support 가 무엇을 받고 무엇을 막는지 본다.

import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { beforeEach, mock, test } from "node:test";

const inline = (code) => `data:text/javascript,${encodeURIComponent(code)}`;
const stubs = {
  "server-only": "",
  "next/server":
    "export const NextResponse = { json: (body, init) => Response.json(body, init) }",
  "@/lib/supabase/client":
    "export const getSupabaseClient = () => globalThis.fakeDb",
  "@/lib/notify":
    "export const notifyInquiry = async (value) => { globalThis.notified.push(value) }",
};
registerHooks({
  resolve(name, context, next) {
    if (name in stubs) return { url: inline(stubs[name]), shortCircuit: true };
    return next(
      name.startsWith("@/")
        ? new URL(`../src/${name.slice(2)}.ts`, import.meta.url).href
        : name,
      context,
    );
  },
});

let saved, reported, answer;
globalThis.fakeDb = {
  from: () => ({
    insert: (value) => {
      saved.push(value);
      return { abortSignal: async () => ({ error: answer }) };
    },
  }),
  rpc: (_name, entry) => {
    reported.push(entry);
    return { abortSignal: async () => ({ error: null }) };
  },
};
process.env.TRACK_EVENTS = "1";
const { POST } = await import("../src/app/api/support/route.ts");

mock.method(console, "error", () => {});
mock.timers.enable({ apis: ["Date"], now: Date.parse("2027-03-01") });
beforeEach(() => {
  saved = [];
  reported = [];
  answer = null;
  globalThis.notified = [];
  mock.timers.tick(11 * 60_000);
});

const inquiry = {
  app: "sorifold",
  kind: "question",
  name: "하늘",
  email: "sky@example.com",
  message: "잘 쓰고 있어요",
  lang: "ko",
};
const send = (
  body = {},
  { ip = "203.0.113.1", origin = "https://site.test" } = {},
) =>
  POST(
    new Request("https://site.test/api/support", {
      method: "POST",
      headers: {
        host: "site.test",
        "x-real-ip": ip,
        ...(origin && { origin }),
      },
      body: JSON.stringify({ ...inquiry, ...body }),
    }),
  );

test("우리 페이지에서 보낸 문의를 저장하고 알린다", async () => {
  assert.equal((await send()).status, 201);
  assert.equal(saved.length, 1);
  assert.equal(globalThis.notified.length, 1);
});

test("다른 사이트에서 보낸 것은 저장하지 않는다", async () => {
  for (const origin of ["https://evil.example", "null", ""])
    assert.equal((await send({}, { origin })).status, 403, origin);
  assert.equal(saved.length, 0);
});

test("한 사람은 10분에 다섯 번까지 보낸다. 잘못 적은 것은 세지 않는다", async () => {
  for (let i = 0; i < 8; i += 1)
    assert.equal((await send({ email: "틀림" })).status, 400);
  for (let i = 0; i < 5; i += 1) assert.equal((await send()).status, 201);
  const blocked = await send();
  assert.equal(blocked.status, 429);
  assert.match((await blocked.json()).error, /10분/);
  assert.equal((await send({}, { ip: "203.0.113.2" })).status, 201);
  assert.equal(saved.length, 6);
  mock.timers.tick(11 * 60_000);
  assert.equal((await send()).status, 201);
});

test("잠깐 많이 오면 429 로 답하고, 가득 찼거나 고장이면 오류로 남긴다", async () => {
  answer = { code: "PT429", message: "too many inquiries" };
  assert.equal((await send({ lang: "en" })).status, 429);
  assert.equal(globalThis.notified.length, 0);
  assert.equal(reported.length, 0);
  answer = { code: "PT507", message: "app_inquiries is full" };
  assert.equal((await send()).status, 502);
  assert.match(reported[0].p_message, /app_inquiries is full/);
  answer = { code: "57014", message: "timeout" };
  assert.equal((await send()).status, 502);
  assert.equal(reported.length, 2);
});
