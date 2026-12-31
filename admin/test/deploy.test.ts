import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it, mock } from "node:test";
import { promisify } from "node:util";
import { exportJWK, generateKeyPair, SignJWT, type CryptoKey } from "jose";
import { createTestHarness } from "wrangler";

const root = join(import.meta.dirname, "..");
const TEAM = "https://wooncloud.cloudflareaccess.com";
const AUD = "eec246ab06a649c84040f37830628dc13826a0110e07c94b54d0b9d699fa1f21";

/** 실제로 올라갈 묶음을 만들어 wrangler.jsonc 그대로 진짜 런타임(workerd)에서 돌린다. 바깥으로 나가는 요청은 모두 가로챈다 */
describe("배포본", () => {
  let out: string;
  let code: string;
  let server: ReturnType<typeof createTestHarness>;
  let key: CryptoKey;
  const outside: string[] = [];

  before(async () => {
    out = await mkdtemp(join(tmpdir(), "wc-admin-"));
    await promisify(execFile)("node_modules/.bin/wrangler", ["deploy", "--dry-run", "--outdir", out], { cwd: root });
    code = await readFile(join(out, "index.js"), "utf8");
    const pair = await generateKeyPair("RS256");
    key = pair.privateKey;
    const jwk = { ...(await exportJWK(pair.publicKey)), kid: "k1", alg: "RS256", use: "sig" };

    server = createTestHarness({
      root,
      workers: [{
        configPath: "wrangler.jsonc",
        prebuiltWorkerDir: out,
        secrets: { SUPABASE_URL: "https://db.example.com", SUPABASE_SECRET_KEY: "sb_secret_local" },
      }],
    });
    // Worker 가 밖으로 보내는 요청은 이쪽 fetch 를 지난다
    const real = globalThis.fetch;
    mock.method(globalThis, "fetch", async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input instanceof Request ? input.url : input);
      if (/^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(url)) return real(input, init);
      outside.push(url);
      if (url === `${TEAM}/cdn-cgi/access/certs`) return Response.json({ keys: [jwk] });
      if (url.startsWith("https://db.example.com/rest/v1/rpc/")) return Response.json({ ok: 1 });
      return new Response(null, { status: 404 });
    });
    await server.listen();
  });
  after(async () => {
    await server?.close();
    mock.restoreAll();
    if (out) await rm(out, { recursive: true, force: true });
  });

  const token = (audience = AUD) =>
    new SignJWT({}).setProtectedHeader({ alg: "RS256", kid: "k1" }).setIssuedAt().setIssuer(TEAM)
      .setAudience(audience).setExpirationTime("5m").sign(key);
  const font = async () => `/fonts/${(await readdir(join(root, "dist/web/fonts")))[0]}`;
  const visit = (path: string, jwt?: string) =>
    server.fetch(`https://admin.wooncloud.com${path}`, { headers: jwt ? { "Cf-Access-Jwt-Assertion": jwt } : {} });

  it("확인을 건너뛰는 로컬 입구가 들어 있지 않다", () => {
    assert.match(code, /Cf-Access-Jwt-Assertion/i);
    assert.doesNotMatch(code, /local-entry-only/);
  });

  it("화면 파일까지 로그인 없이는 아무것도 나가지 않는다", async () => {
    for (const path of ["/", "/index.html", "/app.js", "/styles.css", "/icon.png", "/icons/sorifold.webp", await font(), "/inquiries", "/api/todo", "/api/inquiries/1"])
      for (const jwt of [undefined, "a.b.c", await token("0".repeat(64))]) {
        const response = await visit(path, jwt);
        assert.equal(response.status, 403, path);
        assert.match(await response.text(), /^들어올 수 없습니다/);
        assert.equal(response.headers.get("cache-control"), "no-store");
      }
    assert.deepEqual(outside.filter((url) => !url.startsWith(TEAM)), []);
  });

  it("로그인하면 화면과 자료가 나온다", async () => {
    const jwt = await token();
    for (const path of ["/", "/inquiries?id=1", "/errors"]) {
      const response = await visit(path, jwt);
      assert.equal(response.status, 200, path);
      assert.match(await response.text(), /<div id="root">/);
      assert.match(response.headers.get("content-security-policy") ?? "", /default-src 'none'/);
      assert.equal(response.headers.get("cache-control"), "no-store");
    }
    const script = await visit("/app.js", jwt);
    assert.match(script.headers.get("content-type") ?? "", /javascript/);
    assert.equal(script.headers.get("cache-control"), "no-store");
    await script.arrayBuffer();
    // 글꼴은 함께 내보내고, 그것만 브라우저에 두게 한다
    const type = await visit(await font(), jwt);
    assert.equal(type.headers.get("content-type"), "font/woff2");
    assert.match(type.headers.get("cache-control") ?? "", /^private, max-age/);
    assert.match(type.headers.get("content-security-policy") ?? "", /font-src 'self'/);
    await type.arrayBuffer();
    const todo = await visit("/api/todo", jwt);
    assert.deepEqual(await todo.json(), { ok: 1 });
    assert.equal(outside.filter((url) => url.startsWith(TEAM)).length, 1, "공개 키는 한 번만 받는다");
  });
});
