// 실행: node --test scripts/apps.test.mjs (Node 22.18 이상. .ts 를 그대로 읽는다)
// 앱 목록에 적은 그림이 실제로 있는지, 게임의 "바로 하기"가 어디로 보내고 무엇을 남기는지 본다.

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";

const inline = (code) => `data:text/javascript,${encodeURIComponent(code)}`;
const stubs = {
  "server-only": "",
  "@/lib/supabase/client":
    "export const getSupabaseClient = () => globalThis.fakeDb",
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

let recorded;
beforeEach(() => {
  recorded = [];
});
globalThis.fakeDb = {
  rpc: (_name, entry) => {
    recorded.push(entry);
    return { abortSignal: async () => ({ error: null }) };
  },
};
process.env.TRACK_EVENTS = "1";

const { apps, games } = await import("../src/lib/data/apps.ts");
const { GAMES } = await import("./watch.mjs");
const { GET } =
  await import("../src/app/[lang]/(site)/apps/[slug]/play/route.ts");

const play = (
  lang,
  slug,
  { method = "GET", agent = "Mozilla/5.0 (Macintosh) Safari/605" } = {},
) =>
  GET(
    new Request(`https://site.test/apps/${slug}/play`, {
      method,
      headers: {
        "user-agent": agent,
        referer: "https://www.wooncloud.com/",
      },
    }),
    { params: Promise.resolve({ lang, slug }) },
  );

test("바로 하기는 보던 언어의 게임으로 보내고 한 번 남긴다", async () => {
  for (const game of games)
    for (const lang of ["ko", "en"]) {
      recorded = [];
      const response = await play(lang, game.slug);
      assert.equal(response.status, 302);
      assert.equal(response.headers.get("location"), game.url[lang]);
      assert.equal(response.headers.get("cache-control"), "no-store");
      assert.equal(recorded.length, 1);
      assert.equal(recorded[0].p_kind, "download");
      assert.equal(recorded[0].p_app, game.slug);
      assert.equal(recorded[0].p_referrer, null);
    }
});

test("로봇이 따라온 것과 주소만 살펴본 것은 세지 않는다", async () => {
  const robots = [
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd) Chrome/138.0.0.0 Safari/537.36",
    "Mozilla/5.0 (compatible; Daum/4.1; +http://cs.daum.net/faq/)",
    "Mozilla/5.0 (compatible; GoogleOther) Chrome/138.0.0.0 Safari/537.36",
    "Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)",
    "Mediapartners-Google",
  ];
  for (const agent of robots)
    assert.equal((await play("ko", "proxy", { agent })).status, 302);
  assert.equal((await play("ko", "proxy", { method: "HEAD" })).status, 302);
  assert.equal(recorded.length, 0);

  // 다음과 네이버 앱 안의 브라우저로 온 사람은 센다
  await play("ko", "proxy", {
    agent: "Mozilla/5.0 (Linux; Android 16) Chrome/138 DaumApps/10.2",
  });
  await play("ko", "proxy", {
    agent: "Mozilla/5.0 (iPhone) Safari/604.1 NAVER(inapp; search; 1100)",
  });
  assert.equal(recorded.length, 2);
});

test("다운로드하는 앱은 앱 페이지로 보내고, 없는 것은 404 로 답한다", async () => {
  const app = await play("en", "sorifold");
  assert.equal(app.headers.get("location"), "/en/apps/sorifold");
  assert.equal((await play("ko", "nothing")).status, 404);
  assert.equal((await play("En", "proxy")).status, 404);
  assert.equal(recorded.length, 0);
});

test("적어 둔 그림이 모두 있고 홈에 놓을 화면이 기능 가운데 있다", async () => {
  const read = (path) => readFile(new URL(`../public${path}`, import.meta.url));
  for (const app of apps) {
    assert.ok(
      app.features.some(({ id }) => id === app.home),
      app.slug,
    );
    await read(app.icon);
    for (const path of new Set(Object.values(app.og ?? {}))) await read(path);
    for (const { image } of app.features)
      for (const src of [image.src, image.en].filter(Boolean))
        assert.equal((await read(src)).toString("latin1", 8, 12), "WEBP", src);
  }
});

test("감시가 보는 게임 주소가 홈페이지에 적은 것과 같다", () => {
  assert.deepEqual(
    GAMES.map(({ slug, url }) => [slug, url]),
    games.map(({ slug, url }) => [slug, url.en]),
  );
});
