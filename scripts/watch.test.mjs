// 실행: node --test scripts/watch.test.mjs
// 사이트, 어드민, GitHub API 를 흉내 내는 로컬 서버로 확인한다. 실제 이슈를 만들지 않는다.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { after, before, beforeEach, test } from "node:test";
import { code, readAudit, readHealth, run } from "./watch.mjs";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse("2027-03-01T03:00:00Z");
const iso = (ms) => new Date(ms).toISOString();

/** 이슈와 실행 기록에 절대 나오면 안 되는 글 */
const SECRET = "비밀 someone@example.com https://evil.example/?token=abc";

let site, admin, hub, servers;

const page = (status, body = "", headers = {}) => ({ status, body, headers });

function healthySite() {
  const html = page(200, "<title>Sorifold | wooncloud</title>");
  return {
    "/": html,
    "/en": html,
    "/apps/sorifold": html,
    "/support": html,
    "/portfolio": html,
    "/apps/sorifold/latest.json": page(204),
    "/apps/sorifold/download": page(302, "", { location: "/apps/sorifold" }),
    "/apps/sorifold/download?os=windows": page(302, "", {
      location: "https://apps.microsoft.com/detail/TEST",
    }),
    "/sitemap.xml": page(200, '<?xml version="1.0"?><urlset></urlset>'),
    "/api/health": health([]),
  };
}

const health = (errors, rest) =>
  page(200, JSON.stringify({ site: "ok", db: "ok", errors, ...rest }));

const row = (change) => ({
  fingerprint: "0123456789abcdef",
  kind: "error",
  source: "server",
  count: 1,
  first_seen: iso(NOW - 2 * DAY),
  last_seen: iso(NOW - 60_000),
  ...change,
});

const listen = (handler) =>
  new Promise((resolve) => {
    const server = createServer(handler).listen(0, "127.0.0.1", () =>
      resolve({ server, url: `http://127.0.0.1:${server.address().port}` }),
    );
  });

const send = (response, { status, body = "", headers = {} }) =>
  response.writeHead(status, headers).end(body);

/** 이슈를 메모리에 두는 가짜 GitHub */
async function github(request, response) {
  const url = new URL(request.url, "http://x");
  const route = url.pathname.replace("/repos/wooncloud/test", "");
  let raw = "";
  for await (const chunk of request) raw += chunk;
  const body = raw ? JSON.parse(raw) : undefined;
  const reply = (status, value) =>
    send(response, { status, body: JSON.stringify(value) });
  hub.calls.push(`${request.method} ${route}`);

  if (hub.fail?.(request.method, route)) return reply(500, { message: SECRET });
  assert.equal(request.headers.authorization, "Bearer test");

  const number = Number(route.match(/^\/issues\/(\d+)/)?.[1]);
  const issue = hub.issues.find((one) => one.number === number);
  if (request.method === "GET" && route === "/commits")
    return reply(200, [{ commit: { committer: { date: hub.lastCommit } } }]);
  if (request.method === "GET" && route === "/issues") {
    const from = (Number(url.searchParams.get("page") ?? 1) - 1) * 100;
    return reply(
      200,
      hub.issues
        .filter(({ state }) => state === url.searchParams.get("state"))
        .slice(from, from + 100),
    );
  }
  if (request.method === "GET" && route.startsWith("/labels/"))
    return hub.labels.has(decodeURIComponent(route.slice(8)))
      ? reply(200, {})
      : reply(404, {});
  if (request.method === "POST" && route === "/labels") {
    hub.labels.add(body.name);
    return reply(201, {});
  }
  if (request.method === "POST" && route === "/issues")
    return reply(201, addIssue(body));
  if (request.method === "POST" && route.endsWith("/comments")) {
    issue.comments.push(body.body);
    return reply(201, {});
  }
  if (request.method === "PATCH" && issue) {
    Object.assign(issue, body);
    if (body.state === "closed") closeIssue(issue, "github-actions[bot]");
    return reply(200, issue);
  }
  reply(404, {});
}

function addIssue(change) {
  const issue = {
    number: hub.issues.length + 1,
    state: "open",
    state_reason: null,
    user: { login: "github-actions[bot]", type: "Bot" },
    created_at: iso(hub.now),
    closed_at: null,
    comments: [],
    ...change,
  };
  hub.issues.push(issue);
  return issue;
}

const closeIssue = (issue, login, reason = "completed") =>
  Object.assign(issue, {
    state: "closed",
    state_reason: reason,
    closed_by: { login },
    closed_at: iso(hub.now),
  });

before(async () => {
  servers = await Promise.all([
    listen(({ url }, response) => {
      const answer = site[url] ?? site[url.split("?")[0]] ?? page(404);
      // 함수면 부를 때마다 다른 답을 준다
      send(response, typeof answer === "function" ? answer() : answer);
    }),
    listen((_request, response) => send(response, admin)),
    listen(github),
  ]);
});
after(() => servers.forEach(({ server }) => server.close()));

beforeEach(() => {
  site = healthySite();
  admin = page(302, "", {
    location: "https://team.cloudflareaccess.com/cdn-cgi/access/login/x",
  });
  hub = {
    now: NOW,
    issues: [],
    labels: new Set(),
    calls: [],
    lastCommit: iso(NOW - DAY),
  };
});

/** 한 번 돌리고, 바깥에 나간 글에 비밀이 없는지 늘 함께 본다 */
async function watch(change = {}) {
  const lines = [];
  hub.now = change.now ?? hub.now;
  const did = await run({
    site: servers[0].url,
    admin: servers[1].url,
    api: servers[2].url,
    repo: "wooncloud/test",
    token: "test",
    runUrl: "https://github.com/wooncloud/test/actions/runs/1",
    docsUrl: "https://github.com/wooncloud/test/blob/HEAD/docs/watch.md",
    delayMs: 5,
    retryMs: 5,
    now: hub.now,
    log: (line) => lines.push(line),
    ...change,
  });
  const said = JSON.stringify([lines, hub.issues]);
  for (const word of ["비밀", "example.com", "evil", "token=abc"])
    assert.ok(!said.includes(word), `새어 나감: ${word}`);
  return { ...did, lines };
}

const open = () => hub.issues.filter(({ state }) => state === "open");
const titles = () => open().map(({ title }) => title);

test("정상이면 아무것도 쓰지 않는다", async () => {
  const did = await watch();
  assert.equal(hub.issues.length, 0);
  assert.equal(did.failed, 0);
  assert.ok(hub.calls.every((call) => call.startsWith("GET ")));
});

test("한 번 실패했다가 돌아오면 이슈를 만들지 않는다", async () => {
  let times = 0;
  const fine = site["/en"];
  site["/en"] = () => (++times === 1 ? page(500, SECRET) : fine);
  await watch();
  assert.equal(times, 2);
  assert.equal(hub.issues.length, 0);
});

test("장애 하나: 이슈 하나, 이어져도 그대로, 풀리면 댓글을 남기고 닫는다", async () => {
  const fine = site["/support"];
  site["/support"] = page(500, SECRET);
  await watch();
  assert.deepEqual(titles(), ["장애: 문의 페이지가 열리지 않습니다"]);
  assert.deepEqual(hub.issues[0].labels, ["장애"]);
  assert.ok(hub.labels.has("장애"));
  assert.match(hub.issues[0].body, /500/);
  assert.match(hub.issues[0].body, /2027년 3월 1일/);
  assert.match(hub.issues[0].body, /actions\/runs\/1/);

  await watch({ now: NOW + 60 * 60_000 });
  await watch({ now: NOW + 2 * 60 * 60_000 });
  assert.equal(hub.issues.length, 1);
  assert.equal(hub.issues[0].comments.length, 0);

  site["/support"] = fine;
  const did = await watch({ now: NOW + 3 * 60 * 60_000 });
  assert.equal(did.closed, 1);
  assert.equal(hub.issues[0].state, "closed");
  assert.equal(hub.issues[0].comments.length, 1);
  assert.match(hub.issues[0].comments[0], /3시간 0분/);
});

test("풀린 지 하루 안에 다시 생기면 그 이슈를 다시 연다. 하루가 지났으면 새로 만든다", async () => {
  const fine = site["/en"];
  const broken = page(500);
  site["/en"] = broken;
  await watch();
  site["/en"] = fine;
  await watch();
  site["/en"] = broken;
  const did = await watch({ now: NOW + 60 * 60_000 });
  assert.equal(did.reopened, 1);
  assert.equal(hub.issues.length, 1);
  assert.equal(hub.issues[0].state, "open");

  site["/en"] = fine;
  await watch();
  site["/en"] = broken;
  await watch({ now: NOW + 3 * DAY });
  assert.equal(hub.issues.length, 2);
});

test("사이트가 통째로 내려가면 이슈 하나로 묶고, 더 나빠지면 한 번만 댓글을 단다", async () => {
  const fine = site;
  const failing = [
    "/",
    "/en",
    "/apps/sorifold",
    "/portfolio",
    "/support",
    "/api/health",
  ];
  site = { ...fine };
  for (const path of failing) site[path] = page(503, SECRET);
  await watch();
  assert.deepEqual(titles(), ["장애: 사이트가 열리지 않습니다"]);

  site = {};
  await watch();
  await watch();
  assert.equal(hub.issues.length, 1);
  assert.equal(hub.issues[0].comments.length, 1);

  // 홈만 아직이면 같은 이슈로 이어 간다
  site = { ...fine, "/": page(503) };
  await watch();
  assert.deepEqual(titles(), ["장애: 사이트가 열리지 않습니다"]);

  site = fine;
  await watch();
  assert.equal(open().length, 0);
});

test("다운로드와 새 버전 확인 주소가 약속과 다르면 장애다", async () => {
  site["/apps/sorifold/download"] = page(200, "wooncloud");
  site["/apps/sorifold/latest.json"] = page(200, "<html>");
  await watch();
  assert.equal(open().length, 2);
});

test("윈도우 다운로드가 Microsoft Store로 넘기지 않으면 장애다", async () => {
  const windows = "/apps/sorifold/download?os=windows";
  const fine = site[windows];
  for (const wrong of [
    page(302, "", { location: "/Sorifold.dmg" }),
    page(302),
    page(500, SECRET),
  ]) {
    site[windows] = wrong;
    await watch();
    assert.deepEqual(titles(), [
      "장애: 윈도우용 Sorifold를 다운로드하지 못합니다",
    ]);
    site[windows] = fine;
    await watch();
    assert.equal(open().length, 0);
  }
});

test("앱을 내놓은 뒤에는 최신 릴리스로 넘겨주는지만 보고 파일은 받지 않는다", async () => {
  const asked = [];
  const say = (name, answer) => () => {
    asked.push(name);
    return answer;
  };
  site["/apps/sorifold/download"] = page(302, "", { location: "/dmg" });
  site["/apps/sorifold/latest.json"] = page(302, "", { location: "/latest" });
  site["/dmg"] = say("dmg", page(200));
  site["/latest"] = say("latest", page(302, "", { location: "/file" }));
  site["/file"] = say("file", page(200, '{"version":"1.0.0"}'));
  await watch();
  assert.equal(hub.issues.length, 0);
  assert.deepEqual(asked, ["latest"]);

  // 내놓은 릴리스가 없다
  delete site["/latest"];
  await watch();
  assert.deepEqual(titles(), ["장애: 설치된 앱이 새 버전을 확인하지 못합니다"]);
  assert.match(hub.issues[0].body, /릴리스의 답이 404/);
});

test("게임이 열리지 않으면 게임마다 이슈를 열고, 풀리면 닫는다", async () => {
  const url = `${servers[0].url}/game`;
  const games = [
    { slug: "a", url, down: "가 게임이 열리지 않습니다", text: "가", todo: "" },
    { slug: "b", url, down: "나 게임이 열리지 않습니다", text: "나", todo: "" },
  ];
  site["/game"] = page(200, "<title>가</title>");
  await watch({ games });
  assert.deepEqual(titles(), ["장애: 나 게임이 열리지 않습니다"]);

  site["/game"] = page(502, SECRET);
  await watch({ games });
  assert.equal(open().length, 2);

  site["/game"] = page(200, "<title>가나</title>");
  await watch({ games });
  assert.equal(open().length, 0);
});

test("DB 가 답하지 않으면 장애다. 그동안 열린 오류 이슈는 건드리지 않는다", async () => {
  site["/api/health"] = health([row()]);
  await watch();
  site["/api/health"] = page(
    503,
    JSON.stringify({ site: "ok", db: "down", errors: null }),
  );
  await watch();
  assert.deepEqual(titles(), [
    "오류: 서버에서 오류가 났습니다 (01234567)",
    "장애: DB가 답하지 않습니다",
  ]);
  site["/api/health"] = health([row()]);
  await watch();
  assert.equal(open().length, 1);
});

test("새 오류: 어드민 링크와 지문이 있고, 열 배로 늘면 댓글을 단다", async () => {
  site["/api/health"] = health([row({ count: 2 })]);
  await watch();
  assert.equal(hub.issues.length, 1);
  assert.deepEqual(hub.issues[0].labels, ["오류"]);
  assert.match(hub.issues[0].body, /`0123456789abcdef`/);
  assert.ok(hub.issues[0].body.includes(servers[1].url));
  assert.match(hub.issues[0].body, /2번 났고/);
  assert.match(hub.issues[0].body, /2027년 2월 27일/);

  site["/api/health"] = health([row({ count: 19 })]);
  await watch();
  assert.equal(hub.issues[0].comments.length, 0);
  site["/api/health"] = health([row({ count: 20 })]);
  await watch();
  await watch();
  assert.equal(hub.issues.length, 1);
  assert.equal(hub.issues[0].comments.length, 1);
});

test("어드민에서 해결로 표시하면 닫고, 다시 나면 다시 연다", async () => {
  site["/api/health"] = health([row()]);
  await watch();
  site["/api/health"] = health([]);
  await watch();
  assert.equal(open().length, 0);
  assert.match(hub.issues[0].comments[0], /해결로 표시/);

  site["/api/health"] = health([row({ count: 2 })]);
  await watch({ now: NOW + 60_000 });
  assert.equal(hub.issues.length, 1);
  assert.equal(open().length, 1);
});

test("브라우저 오류와 막아 낸 요청은 한두 번으로 이슈가 되지 않는다", async () => {
  // open_errors() 가 거르는 수와 어긋나면 이슈가 될 오류를 놓치거나 목록이 쓸데없이 찬다
  const least = Number(
    readFileSync(
      new URL(
        "../supabase/migrations/20261231160000_open_errors.sql",
        import.meta.url,
      ),
      "utf8",
    ).match(/e\.count >= (\d+)/)[1],
  );
  const browser = { fingerprint: "a".repeat(16), source: "browser" };
  const blocked = { fingerprint: "b".repeat(16), kind: "security" };
  site["/api/health"] = health([
    row({ ...browser, count: least - 1 }),
    row({ ...blocked, count: 2 }),
  ]);
  await watch();
  assert.equal(hub.issues.length, 0);

  site["/api/health"] = health([
    row({ ...browser, count: least }),
    row({ ...blocked, count: 3 }),
  ]);
  await watch();
  assert.deepEqual(
    open().map(({ labels }) => labels[0]),
    ["오류", "보안"],
  );
});

/** 서로 다른 오류 여럿 */
const rows = (length, letter, change) =>
  Array.from({ length }, (_, i) =>
    row({
      fingerprint: `${letter}${i.toString(16).padStart(15, "0")}`,
      ...change,
    }),
  );

test("오류가 쏟아지면 한 번에 다섯, 모두 열 개까지만 열고 나머지는 하나에 모은다", async () => {
  site["/api/health"] = health(rows(40, "0"));
  assert.equal((await watch()).opened, 5);
  assert.equal((await watch()).opened, 5);
  assert.equal((await watch()).opened, 1);
  assert.equal((await watch()).opened, 0);
  assert.equal(open().length, 11);
  assert.match(open().at(-1).body, /30가지/);
});

test("지어낸 오류와 막아 낸 요청이 자리를 채워도 서버 오류는 이슈가 된다", async () => {
  const noise = [
    ...rows(12, "b", { kind: "security", count: 3 }),
    ...rows(40, "f", { source: "browser", count: 3 }),
  ];
  site["/api/health"] = health(noise);
  for (let i = 0; i < 6; i++) await watch();
  assert.equal(open().length, 21);

  site["/api/health"] = health([row(), ...noise]);
  assert.equal((await watch()).opened, 1);
  assert.equal(titles().at(-1), "오류: 서버에서 오류가 났습니다 (01234567)");
});

test("오류 목록이 꽉 차서 잘렸으면 보이지 않는다고 닫지 않는다", async () => {
  site["/api/health"] = health([row()]);
  await watch();
  const others = rows(100, "f", { source: "browser" });
  site["/api/health"] = health(others);
  await watch();
  assert.deepEqual(titles(), ["오류: 서버에서 오류가 났습니다 (01234567)"]);
});

test("손으로 닫은 오류는 하루 동안, 또 그 뒤로 다시 나지 않으면 묻지 않는다", async () => {
  site["/api/health"] = health([row()]);
  await watch();
  closeIssue(hub.issues[0], "wooncloud");
  await watch({ now: NOW + 60_000 });
  await watch({ now: NOW + 5 * DAY });
  assert.equal(hub.issues.length, 1);

  site["/api/health"] = health([row({ last_seen: iso(NOW + 4 * DAY) })]);
  await watch({ now: NOW + 5 * DAY });
  assert.equal(hub.issues.length, 2);

  closeIssue(hub.issues[1], "wooncloud", "not_planned");
  site["/api/health"] = health([row({ last_seen: iso(NOW + 9 * DAY) })]);
  await watch({ now: NOW + 9 * DAY });
  assert.equal(hub.issues.length, 2);
});

test("어드민이 로그인 없이 열리면 이슈도 까닭도 남기지 않고 실패로 끝낸다", async () => {
  const fine = await watch();
  admin = page(200, SECRET);
  const { failed, lines } = await watch();
  assert.equal(failed, 1);
  assert.equal(hub.issues.length, 0);
  assert.deepEqual(lines, fine.lines);

  admin = page(403);
  assert.equal((await watch()).failed, 0);
});

test("어드민이 열려 있어도 다른 문제는 그대로 알린다", async () => {
  admin = page(200);
  site["/en"] = page(500);
  const did = await watch();
  assert.equal(did.failed, 1);
  assert.deepEqual(titles(), ["장애: 영어 홈이 열리지 않습니다"]);
});

test("어드민이 자기 안에서 돌리다 내용을 열어도 알아챈다", async () => {
  let hops = 0;
  const server = await listen((_request, response) =>
    send(
      response,
      ++hops % 2 ? page(302, "", { location: "/inbox" }) : page(200, "x"),
    ),
  );
  const did = await watch({ admin: server.url });
  server.server.close();
  assert.equal(did.failed, 1);
});

test("어드민 주소가 없거나 판단할 수 없으면 넘어간다", async () => {
  assert.equal((await watch({ admin: "http://admin.invalid" })).failed, 0);
  admin = page(500);
  assert.equal((await watch()).failed, 0);
  assert.equal(hub.issues.length, 0);
});

test("health 가 이상한 값을 주면 통째로 버리고, 그 글을 옮기지 않는다", async () => {
  site["/api/health"] = health([row()]);
  await watch();
  const strange = [
    page(500, SECRET),
    page(200, "null"),
    page(200, "[]"),
    health(null),
    health({}),
    health([row(), null]),
    health([row({ fingerprint: `0123456789abcdef ${SECRET}` })]),
    health([row({ fingerprint: ["0123456789abcdef"] })]),
    health([row({ kind: SECRET })]),
    health([row({ source: "@wooncloud" })]),
    health([row({ count: "3" })]),
    health([row({ count: -1 })]),
    health([row({ last_seen: SECRET })]),
    health([row({ first_seen: iso(NOW), last_seen: iso(NOW - DAY) })]),
    health(Array.from({ length: 101 }, () => row())),
    health([], { db: SECRET }),
  ];
  for (const answer of strange) {
    site["/api/health"] = answer;
    const did = await watch();
    assert.equal(did.failed, 0);
    assert.deepEqual(titles(), [
      "오류: 서버에서 오류가 났습니다 (01234567)",
      "장애: 상태 확인 주소가 제대로 답하지 않습니다",
    ]);
  }
  site["/api/health"] = health([]);
  await watch();
  assert.equal(open().length, 0);
});

test("health 에 약속에 없는 값이 끼어 있어도 쓰지 않는다", async () => {
  site["/api/health"] = health([row({ message: SECRET, name: SECRET })]);
  await watch();
  assert.equal(open().length, 1);
});

test("이슈를 읽지 못하면 아무것도 쓰지 않고 실패로 끝낸다", async () => {
  site["/en"] = page(500);
  hub.fail = (method, route) => method === "GET" && route === "/issues";
  const did = await watch();
  assert.equal(did.failed, 1);
  assert.ok(hub.calls.every((call) => call.startsWith("GET ")));
});

test("이슈를 쓰지 못하면 되풀이하지 않고 실패로 알리고, 나머지는 이어 간다", async () => {
  site["/en"] = page(500);
  site["/portfolio"] = page(500);
  let posts = 0;
  hub.fail = (method, route) =>
    method === "POST" && route === "/issues" && ++posts === 1;
  const did = await watch();
  assert.equal(did.failed, 1);
  assert.equal(did.opened, 1);
  assert.equal(posts, 2);

  hub.fail = null;
  await watch();
  assert.equal(open().length, 2);
});

test("남이 같은 표시를 넣어 쓴 이슈에 속지 않는다", async () => {
  site["/en"] = page(500);
  await watch();
  const body = hub.issues[0].body;
  hub.issues = [];
  addIssue({ title: "가짜", body, user: { login: "someone", type: "User" } });
  await watch();
  assert.equal(open().length, 2);
  site = healthySite();
  await watch();
  assert.deepEqual(titles(), ["가짜"]);
});

test("인증서가 열흘 안에 끝나면 알리고, 사흘 남으면 댓글을 단다", async () => {
  const cert = (days) => ({
    certHosts: ["www.wooncloud.test"],
    certificate: async () => NOW + days * DAY + 1000,
  });
  await watch(cert(30));
  assert.equal(hub.issues.length, 0);
  await watch(cert(10));
  await watch(cert(8));
  assert.equal(open().length, 1);
  assert.equal(hub.issues[0].comments.length, 0);
  await watch(cert(3));
  assert.match(hub.issues[0].comments[0], /3일 뒤/);
  await watch({ ...cert(0), certificate: async () => NaN });
  assert.equal(open().length, 1);
  await watch(cert(80));
  assert.equal(open().length, 0);
});

test("커밋이 오래 없으면 예약 실행이 꺼지기 전에 알린다", async () => {
  hub.lastCommit = iso(NOW - 44 * DAY);
  await watch();
  assert.equal(hub.issues.length, 0);
  hub.lastCommit = iso(NOW - 46 * DAY);
  await watch();
  assert.deepEqual(titles(), ["장애: 곧 감시가 멈춥니다"]);
  hub.lastCommit = iso(NOW);
  await watch();
  assert.equal(open().length, 0);
});

/** npm audit 에서 고른 줄 하나 */
const pack = (name, severity = "high", size = 1) => ({
  name,
  severity,
  size,
  place: "사이트",
  fix: "`npm audit fix`",
});
const audit = (rows) => ({ audit: async () => rows });

test("의존성: 하나에 모으고, 늘 때만 댓글을 달고, 확인하지 못했으면 닫지 않는다", async () => {
  await watch(audit([pack("@supabase/x"), pack("ws")]));
  assert.deepEqual(titles(), ["보안: 업데이트가 필요한 의존성이 있습니다"]);
  assert.match(hub.issues[0].body, /\| `@supabase\/x` \| high \|/);

  await watch(audit([pack("ws")]));
  assert.equal(hub.issues[0].comments.length, 0);
  assert.doesNotMatch(hub.issues[0].body, /supabase/);

  await watch(audit([pack("ws"), pack("next", "critical", 1002)]));
  assert.equal(hub.issues[0].comments.length, 1);

  await watch(audit(null));
  await watch();
  assert.equal(open().length, 1);

  // 넘어가기로 하고 손으로 닫으면 늘어날 때까지 묻지 않는다
  closeIssue(hub.issues[0], "wooncloud");
  await watch({
    ...audit([pack("ws"), pack("next", "critical", 1002)]),
    now: NOW + 3 * DAY,
  });
  assert.equal(hub.issues.length, 1);
  await watch({
    ...audit([pack("ws"), pack("sharp"), pack("next", "critical", 1002)]),
    now: NOW + 3 * DAY,
  });
  assert.equal(hub.issues.length, 2);

  // 이미 critical 인 패키지에 권고만 더해져도 알린다
  await watch(
    audit([pack("ws"), pack("sharp"), pack("next", "critical", 2002)]),
  );
  assert.equal(hub.issues[1].comments.length, 1);
  await watch(audit([]));
  assert.equal(open().length, 0);
});

test("의존성: 손으로 닫은 뒤 고친 만큼 새 권고가 가려지지 않는다", async () => {
  await watch(audit([pack("ws"), pack("next", "critical", 3009)]));
  closeIssue(hub.issues[0], "wooncloud");

  await watch({ ...audit([pack("ws")]), now: NOW + 3 * DAY });
  await watch({ ...audit([pack("ws")]), now: NOW + 4 * DAY });
  assert.equal(open().length, 0);

  await watch({
    ...audit([pack("ws"), pack("next", "critical", 1000)]),
    now: NOW + 5 * DAY,
  });
  assert.equal(open().length, 1);
});

test("연습에서는 읽기만 한다", async () => {
  site["/en"] = page(500);
  const did = await watch({ dryRun: true });
  assert.equal(did.opened, 1);
  assert.equal(hub.issues.length, 0);
  assert.ok(hub.calls.every((call) => call.startsWith("GET ")));
});

test("npm audit 의 답에서 high 이상만 고르고 이상한 이름은 옮기지 않는다", () => {
  const rows = readAudit({
    vulnerabilities: {
      a: {
        name: "next",
        severity: "critical",
        via: [
          { severity: "critical" },
          { severity: "critical" },
          { severity: "high" },
          { severity: "low" },
          "postcss",
        ],
        fixAvailable: { isSemVerMajor: true },
      },
      b: {
        name: "`x` @wooncloud",
        severity: "high",
        via: ["next"],
        fixAvailable: false,
      },
      c: { name: "low", severity: "moderate", via: [], fixAvailable: true },
    },
  });
  assert.deepEqual(
    rows.map(({ name, size }) => [name, size]),
    [
      ["next", 2001],
      ["이름을 읽지 못한 패키지", 1],
    ],
  );
  assert.equal(readAudit({ error: { code: "ENOTFOUND" } }), null);
  assert.equal(readAudit(null), null);
});

test("바깥에서 온 글은 코드 안에 갇힌다", () => {
  const text = code("a` @wooncloud\n<!-- | https://evil.example");
  assert.match(text, /^`[^`\n|]*`$/);
  assert.equal(readHealth({ db: "ok" }), null);
});

test("워크플로: 권한은 둘뿐이고, 바깥 액션은 해시로 고정하고, 명령에 값을 끼워 넣지 않는다", () => {
  const file = readFileSync(
    new URL("../.github/workflows/watch.yml", import.meta.url),
    "utf8",
  );
  assert.match(
    file,
    /^permissions:\n {2}contents: read\n {2}issues: write\n\n/m,
  );
  assert.equal(file.match(/permissions:/g).length, 1);
  for (const [, ref] of file.matchAll(/uses: \S+@(\S+)/g))
    assert.match(ref, /^[0-9a-f]{40}$/);
  for (const [, command] of file.matchAll(/run: (.*)/g))
    assert.doesNotMatch(command, /\$\{\{/);
  assert.doesNotMatch(file, /pull_request|issue_comment|issues:\n/);
  // 의존성을 보는 예약의 cron 과 WATCH_AUDIT 의 값이 어긋나면 하루 한 번 보는 일이 멈춘다
  const daily = file.match(/github\.event\.schedule == '([^']+)'/)[1];
  assert.ok(file.includes(`- cron: "${daily}"`));
});
