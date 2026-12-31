import assert from "node:assert/strict";
import { before, describe, it, mock } from "node:test";
import { exportJWK, generateKeyPair, SignJWT, type CryptoKey } from "jose";
import worker from "../worker/index.ts";
import dev from "../worker/dev.ts";

const TEAM = "https://team.cloudflareaccess.com";
const AUD = "f".repeat(64);
const HOME = "https://admin.example.com/";

const served: string[] = [];
const env = (rest: Partial<Env> = {}): Env => ({
  ACCESS_TEAM_DOMAIN: TEAM,
  ACCESS_AUD: AUD,
  SUPABASE_URL: "https://db.example.com",
  SUPABASE_SECRET_KEY: "sb_secret_local",
  ASSETS: {
    fetch: async (request: Request) => {
      served.push(request.url);
      return new Response("<!doctype html>");
    },
  },
  ...rest,
}) as Env;

describe("Access 토큰 확인", () => {
  let good: CryptoKey;
  let stranger: CryptoKey;
  let certs = 0;

  before(async () => {
    const ours = await generateKeyPair("RS256", { extractable: true });
    good = ours.privateKey;
    stranger = (await generateKeyPair("RS256")).privateKey;
    const jwk = { ...(await exportJWK(ours.publicKey)), kid: "k1", alg: "RS256", use: "sig" };
    mock.method(console, "warn", () => {});
    mock.method(globalThis, "fetch", async (input: string | URL | Request) => {
      const url = String(input instanceof Request ? input.url : input);
      if (url === `${TEAM}/cdn-cgi/access/certs`) {
        certs += 1;
        return Response.json({ keys: [jwk] });
      }
      if (url.startsWith("https://db.example.com/")) return Response.json({ inquiries: {}, errors: {} });
      throw new Error(`부르면 안 되는 주소: ${url}`);
    });
  });

  const token = (
    key: CryptoKey,
    { aud = AUD as string | string[], iss = TEAM, exp = "5m", header = {} } = {},
  ) =>
    new SignJWT({ email: "me@example.com", type: "app" })
      .setProtectedHeader({ alg: "RS256", kid: "k1", ...header })
      .setIssuedAt(Math.floor(Date.now() / 1000) - 600)
      .setIssuer(iss)
      .setAudience(aud)
      .setExpirationTime(exp)
      .sign(key);

  const visit = async (jwt: string | null, rest: Partial<Env> = {}, path = "") => {
    served.length = 0;
    const headers = new Headers(jwt === null ? {} : { "Cf-Access-Jwt-Assertion": jwt });
    const response = await worker.fetch(
      new Request(HOME + path, { headers }) as Parameters<typeof worker.fetch>[0],
      env(rest),
    );
    return { response, served: served.length };
  };

  it("맞는 토큰은 들어온다. 공개 키는 한 번만 받는다", async () => {
    for (const aud of [AUD, ["다른 앱", AUD]]) {
      const got = await visit(await token(good, { aud }));
      assert.equal(got.response.status, 200);
      assert.equal(got.served, 1);
    }
    assert.equal((await visit(await token(good), {}, "api/todo")).response.status, 200);
    assert.equal(certs, 1);
  });

  const past = Math.floor(Date.now() / 1000) - 60;
  const refused: [string, () => Promise<string | null>, Partial<Env>?][] = [
    ["토큰이 없다", async () => null],
    ["토큰이 빈 글자다", async () => ""],
    ["토큰이 아니다", async () => "a.b.c"],
    ["다른 키로 서명했다", () => token(stranger)],
    ["내용을 고쳤다", async () => {
      const [head, , sign] = (await token(good)).split(".");
      const body = Buffer.from(JSON.stringify({ aud: AUD, iss: TEAM, iat: 1, exp: 9_999_999_999 })).toString("base64url");
      return `${head}.${body}.${sign}`;
    }],
    ["서명이 없는 alg none", async () => {
      const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
      return `${part({ alg: "none" })}.${part({ aud: AUD, iss: TEAM, iat: 1, exp: 9_999_999_999 })}.`;
    }],
    ["aud 가 다르다", () => token(good, { aud: "e".repeat(64) })],
    ["iss 가 다르다", () => token(good, { iss: "https://other.cloudflareaccess.com" })],
    ["만료됐다", () => token(good, { exp: past as unknown as string })],
    ["모르는 kid", () => token(good, { header: { kid: "k2" } })],
    ["aud 설정이 비었다", () => token(good), { ACCESS_AUD: "" as Env["ACCESS_AUD"] }],
    ["팀 설정이 비었다", () => token(good), { ACCESS_TEAM_DOMAIN: "" as Env["ACCESS_TEAM_DOMAIN"] }],
    ["설정이 아예 없다", () => token(good), { ACCESS_AUD: undefined, ACCESS_TEAM_DOMAIN: undefined }],
    ["팀 주소가 https 가 아니다", () => token(good, { iss: "http://team.cloudflareaccess.com" }), { ACCESS_TEAM_DOMAIN: "http://team.cloudflareaccess.com" as Env["ACCESS_TEAM_DOMAIN"] }],
  ];
  for (const [name, make, rest] of refused)
    it(`막는다: ${name}`, async () => {
      const jwt = await make();
      // 화면 파일도 API 도 똑같이 막고, 까닭은 알려 주지 않는다
      for (const path of ["", "app.js", "api/inquiries"]) {
        const got = await visit(jwt, rest, path);
        assert.equal(got.response.status, 403);
        assert.equal(got.served, 0);
        assert.equal(await got.response.text(), "들어올 수 없습니다. 로그인을 다시 해 주세요.");
        assert.match(got.response.headers.get("Content-Security-Policy") ?? "", /default-src 'none'/);
      }
    });

  it("로컬 입구는 localhost 가 아니면 답하지 않는다", async () => {
    const ask = (url: string) =>
      dev.fetch(new Request(url) as Parameters<typeof dev.fetch>[0], env()).then((response) => response.status);
    assert.equal(await ask("http://localhost:3103/"), 200);
    assert.equal(await ask("https://admin.wooncloud.com/"), 403);
    assert.equal(await ask("https://localhost.example.com/"), 403);
  });
});
