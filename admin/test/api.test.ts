import assert from "node:assert/strict";
import { beforeEach, describe, it, mock } from "node:test";
import { handle } from "../worker/app.ts";

const ORIGIN = "https://admin.example.com";
const KEY = "sb_secret_" + "x".repeat(20);
let calls: { url: string; headers: Headers; body: Record<string, unknown> }[] = [];
let answer: () => Response | Promise<Response>;
const logs: string[] = [];

mock.method(console, "error", (line: string) => logs.push(line));
mock.method(globalThis, "fetch", async (input: string | URL, init: RequestInit = {}) => {
  calls.push({ url: String(input), headers: new Headers(init.headers), body: init.body ? JSON.parse(String(init.body)) : {} });
  return answer();
});
beforeEach(() => {
  calls = [];
  logs.length = 0;
  answer = () => Response.json({});
});

const ask = (path: string, init: RequestInit = {}, rest: Partial<Env> = {}) =>
  handle(new Request(ORIGIN + path, init), {
    SUPABASE_URL: "https://db.example.com",
    SUPABASE_SECRET_KEY: KEY,
    ASSETS: { fetch: async () => new Response("<!doctype html>") },
    ...rest,
  } as unknown as Env);
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  ask(path, {
    method: "POST",
    headers: { Origin: ORIGIN, "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

describe("Supabase 부르기", () => {
  it("새 키는 apikey 로만, 옛 JWT 키는 Authorization 에도 넣는다", async () => {
    await ask("/api/todo");
    assert.equal(calls[0].url, "https://db.example.com/rest/v1/rpc/admin_todo");
    assert.equal(calls[0].headers.get("apikey"), KEY);
    assert.equal(calls[0].headers.get("Authorization"), null);
    await ask("/api/todo", {}, { SUPABASE_SECRET_KEY: "eyJhbGciOi" });
    assert.equal(calls[1].headers.get("Authorization"), "Bearer eyJhbGciOi");
  });

  it("거절당해도 문의 내용과 키를 답이나 로그에 흘리지 않는다", async () => {
    answer = () => Response.json({ code: "23514", message: "비밀 이야기", details: "Failing row contains (sky@example.com)" }, { status: 400 });
    const response = await post("/api/inquiries/3", { memo: "비밀 메모" });
    const text = await response.text();
    assert.equal(response.status, 502);
    for (const leak of ["비밀", "sky@example.com", KEY])
      assert.ok(!text.includes(leak) && !logs.join().includes(leak), leak);
    assert.match(text, /23514/);
  });

  it("설정이 없거나 닿지 못하면 까닭을 말한다", async () => {
    assert.equal((await ask("/api/todo", {}, { SUPABASE_URL: undefined })).status, 503);
    answer = () => Promise.reject(new TypeError("network"));
    assert.equal((await ask("/api/todo")).status, 502);
    answer = () => Response.json({ code: "PGRST202" }, { status: 404 });
    assert.match(await (await ask("/api/todo")).text(), /마이그레이션/);
  });
});

describe("바꾸는 요청", () => {
  it("우리 화면이 보낸 JSON 만 받는다", async () => {
    const good = { status: "replied" };
    assert.equal((await post("/api/inquiries/3", good)).status, 200);
    assert.deepEqual(calls[0].body, { p_id: 3, p_status: "replied", p_memo: null });
    calls = [];
    assert.equal((await post("/api/inquiries/3", good, { Origin: "https://evil.example.com" })).status, 403);
    assert.equal((await post("/api/inquiries/3", good, { Origin: "null" })).status, 403);
    assert.equal((await ask("/api/inquiries/3", { method: "POST", body: "{}", headers: { "Content-Type": "application/json" } })).status, 403);
    assert.equal((await post("/api/inquiries/3", good, { "Content-Type": "text/plain" })).status, 415);
    assert.equal((await post("/api/inquiries/3", "{")).status, 400);
    assert.equal((await post("/api/inquiries/3", "[]")).status, 400);
    assert.equal((await ask("/api/inquiries/3", { method: "DELETE" })).status, 405);
    assert.equal(calls.length, 0);
  });

  it("값을 확인한다", async () => {
    for (const body of [{}, { status: "spam" }, { status: 1 }, { memo: 1 }, { memo: "가".repeat(2001) }])
      assert.equal((await post("/api/inquiries/3", body)).status, 400);
    for (const path of ["/api/inquiries/abc", "/api/inquiries/3/x", "/api/errors/xyz", "/api/todo"])
      assert.equal((await post(path, { status: "new" })).status, 404, path);
    assert.equal((await post("/api/errors/a1b2c3d4e5f60718", { resolved: "yes", count: 1 })).status, 400);
    assert.equal(calls.length, 0);
    assert.equal((await post("/api/inquiries/3", { memo: "" })).status, 200);
  });

  it("그사이 또 난 오류는 409 로 알린다", async () => {
    answer = () => Response.json(null);
    assert.equal((await post("/api/errors/a1b2c3d4e5f60718", { resolved: true, count: 3 })).status, 409);
    assert.equal((await post("/api/inquiries/3", { status: "new" })).status, 404);
  });
});

describe("읽는 요청", () => {
  it("조건을 확인해 넘긴다", async () => {
    await ask("/api/visits?from=2026-06-10&to=2026-06-11&country=KR&referrer=&evil=1");
    assert.deepEqual(calls[0].body, { p_from: "2026-06-10", p_to: "2026-06-11", p_filters: { country: "KR", referrer: "" } });
    await ask("/api/inquiries?status=new&q=%20하늘%20&offset=50");
    assert.deepEqual(calls[1].body, { p_status: "new", p_app: null, p_kind: null, p_query: "하늘", p_limit: 50, p_offset: 50 });
    calls = [];
    for (const path of ["/api/overview?period=1y", "/api/overview?from=2026-02-30&to=2026-03-01", "/api/overview?from=2026-03-02&to=2026-03-01", "/api/overview?from=2020-01-01&to=2026-01-01", "/api/overview?from=2999-01-01&to=2999-01-02", "/api/inquiries?status=x", "/api/app", "/api/app?app=../x"])
      assert.equal((await ask(path)).status, 400, path);
    assert.equal(calls.length, 0);
  });

  it("GitHub 저장소가 아직 없으면 없는 것으로 답한다", async () => {
    answer = () => Response.json({ message: "Not Found" }, { status: 404 });
    assert.deepEqual(await (await ask("/api/releases?app=sorifold")).json(), { found: false, releases: [] });
    answer = () => Response.json({}, { status: 403 });
    assert.equal((await ask("/api/releases?app=sorifold")).status, 502);
    calls = [];
    assert.deepEqual(await (await ask("/api/releases?app=nemokan")).json(), { found: false, releases: [] });
    assert.equal(calls.length, 0);
    answer = () => Response.json([
      { tag_name: "v1.0.0", html_url: "https://github.com/x/y/releases/tag/v1.0.0", published_at: "2026-12-01T00:00:00Z", draft: false, assets: [{ name: "Sorifold.dmg", download_count: 12 }] },
      { tag_name: "v2", html_url: "https://github.com/x/y", published_at: null, draft: true, assets: [] },
    ]);
    const got = (await (await ask("/api/releases?app=sorifold")).json()) as { releases: { files: object[] }[] };
    assert.equal(got.releases.length, 1);
    assert.deepEqual(got.releases[0].files, [{ name: "Sorifold.dmg", downloads: 12 }]);
  });

  it("모든 답에 보안 머리말이 붙고 담아 두지 않는다", async () => {
    for (const path of ["/", "/api/todo", "/api/none"]) {
      const { headers } = await ask(path);
      assert.equal(headers.get("Cache-Control"), "no-store");
      assert.match(headers.get("Content-Security-Policy") ?? "", /script-src 'self'/);
      assert.doesNotMatch(headers.get("Content-Security-Policy") ?? "", /unsafe/);
      assert.equal(headers.get("X-Content-Type-Options"), "nosniff");
    }
    assert.equal((await ask("/", { method: "POST" })).status, 405);
  });
});
