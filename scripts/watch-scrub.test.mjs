// 실행: node --test scripts/watch-scrub.test.mjs (Node 22.18 이상. .ts 를 그대로 읽는다)
// 여기 나오는 이메일, 번호, 토큰은 모두 지어낸 것이다.

import assert from "node:assert/strict";
import { test } from "node:test";
import { scrub, scrubPath } from "../src/lib/scrub.ts";

const JWT = `ey${"J0eXAiOiJKV1Qi".repeat(3)}.abc123.def456`;

test("이메일, 토큰, 물음표 뒤, IP, 번호를 지운다", () => {
  const leaks = [
    ["보낸 이 hong.gildong+x@example.com 저장 실패", "hong"],
    ["/u/hong%40example.com 없음", "hong"],
    ["Key (email)=(hong@example.com) already exists", "hong"],
    ["postgres://admin:pa55word@localhost/db", "pa55word"],
    ["GET https://a.test/x?email=hong&k=1 실패", "hong"],
    ["GET /callback?code=q1w2e3 실패", "q1w2e3"],
    ["주소 ?code=q1w2e3", "q1w2e3"],
    ["https://a.test/x#access=q1w2e3", "q1w2e3"],
    ["Authorization: Bearer q1w2e3", "q1w2e3"],
    ['{"password": "q1w2e3"}', "q1w2e3"],
    ["api_key=q1w2e3", "q1w2e3"],
    [`jwt ${JWT}`, "J0eX"],
    ["id 9f8b7c6d-1234-4abc-9def-001122334455", "9f8b7c6d"],
    ["from 203.0.113.42 refused", "203.0"],
    ["from 2001:db8:85a3::8a2e:370 refused", "2001"],
    ["전화 010-1234-5678", "5678"],
    ["전화 010 1234 5678", "5678"],
    ["전화 01012345678", "5678"],
  ];
  for (const [message, secret] of leaks) {
    const cleaned = scrub(message);
    assert.ok(!cleaned.includes(secret), `${message} → ${cleaned}`);
  }
});

test("고치는 데 필요한 글은 남긴다", () => {
  for (const message of [
    "Cannot read properties of undefined (reading 'slug')",
    "Minified React error #31; visit https://react.dev/errors/31",
    "getServerSideBootstrapState is not a function",
    'insert on table "app_inquiries" violates check constraint',
    "Loading chunk 123 failed. (missing: https://a.test/_next/static/chunks/12.js)",
  ])
    assert.equal(scrub(message), message);
});

test("긴 글은 자르되, 잘린 자리에 이메일이나 토큰의 앞부분을 남기지 않는다", () => {
  assert.equal(scrub("가 ".repeat(5000)).length, 1000);
  const cut = `${"x@y ".repeat(995)}${" ".repeat(12)}secretname@example.com`;
  assert.ok(!scrub(cut, 9999).includes("secret"));
});

test("지어낸 글로 오래 붙잡지 못한다", () => {
  const started = performance.now();
  for (const piece of ["a", "/", "@", "1.", ":", "a:", "- 1", "?=", "%40"])
    scrub(piece.repeat(4000));
  assert.ok(performance.now() - started < 1000);
});

test("경로만 남긴다", () => {
  assert.equal(scrubPath("/en/apps?x=1#y"), "/en/apps");
  assert.equal(scrubPath("/u/hong@example.com"), "/u/[이메일]");
  assert.equal(scrubPath("/a\n/b"), "/a /b");
  assert.equal(scrubPath("https://a.test/"), undefined);
  assert.equal(scrubPath(null), undefined);
});
