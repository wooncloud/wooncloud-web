import assert from "node:assert/strict";
import { afterEach, it, mock } from "node:test";
import { wakeWatch } from "../worker/wake.ts";

afterEach(() => mock.restoreAll());

const answer = (status: number) => {
  const sent: { url: string; init: RequestInit }[] = [];
  mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    sent.push({ url, init });
    return new Response(null, { status });
  });
  return sent;
};

it("감시 워크플로만, 의존성은 빼고 깨운다", async () => {
  const sent = answer(204);
  await wakeWatch({ WATCH_TOKEN: "t0ken" });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].url, "https://api.github.com/repos/wooncloud/wooncloud-web/actions/workflows/watch.yml/dispatches");
  assert.equal(new Headers(sent[0].init.headers).get("authorization"), "Bearer t0ken");
  assert.deepEqual(JSON.parse(String(sent[0].init.body)), { ref: "master", inputs: { audit: "false" } });
});

it("토큰이 없으면 아무것도 보내지 않는다", async () => {
  const sent = answer(204);
  const warn = mock.method(console, "warn", () => {});
  await wakeWatch({});
  assert.equal(sent.length, 0);
  assert.equal(warn.mock.callCount(), 1);
});

it("실패하면 상태만 알리고 토큰은 드러내지 않는다", async () => {
  answer(401);
  await assert.rejects(wakeWatch({ WATCH_TOKEN: "t0ken" }), (error: Error) => {
    assert.match(error.message, /401/);
    assert.doesNotMatch(error.message, /t0ken/);
    return true;
  });
});
