// 사이트를 살펴보고 문제마다 GitHub 이슈를 하나씩 연다. .github/workflows/watch.yml 이 돌린다.
// 저장소가 공개라 이슈도 실행 기록도 누구나 본다. 오류 메시지처럼 바깥에서 온 글은 어느 쪽에도 쓰지 않는다.
// 무엇을 보고 어떻게 고치는지는 docs/watch.md 에 있다.

import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { connect } from "node:tls";
import { pathToFileURL } from "node:url";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

const BOT = "github-actions[bot]";
const AGENT = "wooncloud-watch (monitor)";
const TIMEOUT_MS = 15_000;

/** 이만큼 거듭 실패해야 문제로 본다 */
const ATTEMPTS = 3;
/** 한 번 돌 때 새로 여는 이슈의 한도 */
const MAX_NEW = 5;
/**
 * 함께 열어 두는 오류 이슈의 한도. 넘친 것은 이슈 하나에 모은다.
 * 브라우저 오류는 누구나 지어낼 수 있어, 서버 오류의 자리를 뺏지 못하게 갈래마다 따로 센다
 */
const MAX_ERRORS = 10;
/**
 * 이슈를 만드는 가장 적은 횟수. 브라우저 오류와 막아 낸 요청은 한두 번이면 넘어간다.
 * browser 는 supabase/migrations 의 open_errors() 에 적힌 수와 맞춰 둔다
 */
const LEAST = { server: 1, browser: 3, security: 3 };
/** open_errors() 가 한 번에 주는 가장 많은 수. 꽉 차면 목록에 없다고 해서 풀린 것이 아니다 */
const LIST_LIMIT = 100;
const CERT_DAYS = 10;
const IDLE_DAYS = 45;

const PAGES = [
  { path: "/", down: "홈이 열리지 않습니다", text: "wooncloud" },
  { path: "/en", down: "영어 홈이 열리지 않습니다", text: "wooncloud" },
  {
    path: "/apps/sorifold",
    down: "Sorifold 소개가 열리지 않습니다",
    text: "Sorifold",
  },
  {
    path: "/support",
    query: "?app=sorifold&v=1.0.0&os=macOS",
    down: "문의 페이지가 열리지 않습니다",
    text: "wooncloud",
  },
  {
    path: "/portfolio",
    down: "포트폴리오가 열리지 않습니다",
    text: "wooncloud",
  },
  {
    // 앱을 내놓은 뒤에는 GitHub 릴리스로 넘긴다
    path: "/apps/sorifold/latest.json",
    down: "설치된 앱이 새 버전을 확인하지 못합니다",
    ok: [204, 302],
    release: true,
  },
  {
    path: "/apps/sorifold/download",
    down: "Sorifold를 다운로드하지 못합니다",
    ok: [302],
  },
  {
    // 윈도우용을 못 찾으면 맥 파일로 넘기므로 어디로 넘기는지까지 본다
    path: "/apps/sorifold/download?os=windows",
    down: "윈도우용 Sorifold를 다운로드하지 못합니다",
    ok: [302],
    to: "https://apps.microsoft.com/detail/",
  },
  {
    path: "/sitemap.xml",
    down: "sitemap이 제대로 나오지 않습니다",
    text: "<urlset",
  },
];

/** 다른 곳에서 도는 게임. 주소는 src/lib/data/apps.ts 와 같아야 한다(apps.test.mjs 가 본다) */
export const GAMES = [
  {
    slug: "proxy",
    url: "https://pimo-pi.vercel.app/",
    down: "PROXY가 열리지 않습니다",
    text: "PROXY",
    todo: "게임의 Vercel 프로젝트에서 배포 목록과 로그를 봅니다.",
  },
  {
    slug: "ddengkun-world",
    url: "https://ddengkun.wooncloud.com/",
    down: "뗑컨월드가 열리지 않습니다",
    text: "뗑컨월드",
    todo: "게임을 돌리는 컴퓨터가 켜져 있고 인터넷에 이어져 있는지 봅니다.",
  },
];

// ---------------------------------------------------------------- 글

/** 바깥에서 온 글. 코드로 감싸 @ 와 링크가 살아나지 않게 한다 */
export const code = (text) =>
  `\`${String(text)
    .replace(/[`|\p{C}]/gu, " ")
    .slice(0, 100)}\``;

const when = (ms) =>
  `${new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    dateStyle: "long",
    timeStyle: "short",
  }).format(ms)} (한국 시간)`;

function howLong(ms) {
  const minutes = Math.max(1, Math.round(ms / MINUTE));
  if (minutes < 60) return `${minutes}분`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours}시간 ${minutes % 60}분`;
  return `${Math.floor(hours / 24)}일`;
}

/** 이슈 맨 아래에 숨겨 두는 줄. 다음에 돌 때 같은 문제의 이슈를 이것으로 찾는다 */
const mark = (key, size) =>
  `<!-- wooncloud-watch ${JSON.stringify({ key, size })} -->`;

function readMark(body) {
  const found = [
    ...(body ?? "").matchAll(/<!-- wooncloud-watch (\{[^\r\n]*\}) -->/g),
  ].at(-1)?.[1];
  try {
    const { key, size } = JSON.parse(found);
    return typeof key === "string" && Number.isFinite(size)
      ? { key, size }
      : null;
  } catch {
    return null;
  }
}

function render(problem, { since, runUrl, docsUrl }) {
  return [
    "### 무슨 일인가요",
    problem.what,
    "### 언제부터인가요",
    problem.since ?? `${when(since)}에 처음 확인했습니다.`,
    "### 무엇을 하면 되나요",
    ...[...problem.todo, `[이번 확인의 실행 기록](${runUrl})을 봅니다.`].map(
      (line) => `- ${line}`,
    ),
    "",
    `저장소의 감시 워크플로가 쓴 이슈입니다. ${problem.ends ?? "풀리면 저절로 닫힙니다."} [감시 설명서](${docsUrl})`,
    "",
    mark(problem.key, problem.size),
  ].join("\n");
}

// ---------------------------------------------------------------- 살펴보기

const ok = { state: "ok" };
const unknown = { state: "unknown" };
const bad = (why, rest) => ({ state: "bad", why, ...rest });

const get = (url, method = "GET") =>
  fetch(url, {
    method,
    redirect: "manual",
    // 한국어가 아니면 한국어 주소가 영어 페이지로 넘긴다
    headers: { "user-agent": AGENT, "accept-language": "ko" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

function whyFailed(error) {
  const reason = `${error?.name} ${error?.cause?.code}`;
  if (/TIMEOUT|TimeoutError/.test(reason)) return "15초 안에 답이 없습니다";
  if (/ENOTFOUND|EAI_AGAIN/.test(reason)) return "주소를 찾지 못합니다(DNS)";
  if (/CERT|TLS|SSL|ALTNAME|SELF_SIGNED|UNABLE_TO/.test(reason))
    return "인증서가 올바르지 않습니다";
  return "연결하지 못했습니다";
}

async function checkPage(site, page) {
  try {
    const response = await get(`${site}${page.path}${page.query ?? ""}`);
    const body = await response.text();
    if (!(page.ok ?? [200]).includes(response.status))
      return bad(`서버의 답이 ${response.status}입니다`);
    if (page.text && !body.includes(page.text))
      return bad("엉뚱한 내용이 나옵니다");
    const location = response.headers.get("location");
    if (page.to && !location?.startsWith(page.to))
      return bad("엉뚱한 곳으로 넘깁니다");
    const next = page.release && location;
    if (next) {
      // 파일까지 받으면 GitHub 가 세는 다운로드 수가 늘어난다. 최신 릴리스로 넘겨주는 데까지만 본다
      const { status } = await get(new URL(next, site), "HEAD");
      if (status !== 302) return bad(`GitHub 릴리스의 답이 ${status}입니다`);
    }
    return ok;
  } catch (error) {
    return bad(whyFailed(error));
  }
}

/** /api/health 의 답. 약속한 모양이 조금이라도 어긋나면 통째로 믿지 않는다 */
export function readHealth(value) {
  if (!value || (value.db !== "ok" && value.db !== "down")) return null;
  if (value.db === "down") return { db: "down", errors: null };
  if (!Array.isArray(value.errors) || value.errors.length > LIST_LIMIT)
    return null;

  const errors = [];
  for (const row of value.errors) {
    const { fingerprint, kind, source, count } = row ?? {};
    const first = Date.parse(row?.first_seen);
    const last = Date.parse(row?.last_seen);
    if (
      typeof fingerprint !== "string" ||
      !/^[0-9a-f]{16}$/.test(fingerprint) ||
      (kind !== "error" && kind !== "security") ||
      (source !== "server" && source !== "browser") ||
      !Number.isSafeInteger(count) ||
      count < 1 ||
      !(first <= last)
    )
      return null;
    errors.push({ fingerprint, kind, source, count, first, last });
  }
  return { db: "ok", errors };
}

async function checkHealth(site) {
  let health = null;
  try {
    const response = await get(`${site}/api/health`);
    health = readHealth(await response.json());
  } catch {
    // 답이 없거나 JSON 이 아닌 것도 이상한 답으로 친다
  }
  if (!health) return bad("odd");
  return health.db === "down" ? bad("db") : { ...ok, errors: health.errors };
}

/**
 * 어드민은 Cloudflare Access 에 막혀 있어야 정상이다. 로그인 없이 내용이 열리는지만 본다.
 * 아직 배포하지 않아 주소가 없거나 판단할 수 없으면 넘어간다.
 */
async function checkAdmin(admin) {
  try {
    let url = new URL("/", admin);
    for (let hop = 0; hop < 5; hop++) {
      const response = await get(url);
      await response.body?.cancel();
      if (response.ok) return bad();
      if (response.status === 401 || response.status === 403) return ok;
      const location = response.headers.get("location");
      if (!location) return unknown;
      const next = new URL(location, url);
      if (next.hostname.endsWith(".cloudflareaccess.com")) return ok;
      if (next.origin !== url.origin) return unknown;
      url = next;
    }
  } catch {
    // 주소가 없다
  }
  return unknown;
}

/** 인증서가 끝나는 날. 끝난 인증서의 날짜도 읽어야 하므로 올바른지는 따지지 않는다 */
function readCertificate(host) {
  return new Promise((resolve) => {
    const socket = connect(
      {
        host,
        port: 443,
        servername: host,
        rejectUnauthorized: false,
        timeout: TIMEOUT_MS,
      },
      () => {
        const { valid_to: until } = socket.getPeerCertificate();
        socket.destroy();
        resolve(until ? Date.parse(until) : NaN);
      },
    );
    socket.on("error", () => resolve(NaN));
    socket.on("timeout", () => {
      socket.destroy();
      resolve(NaN);
    });
  });
}

async function checkCertificate(host, certificate, now) {
  const days = Math.floor(((await certificate(host)) - now) / DAY);
  if (Number.isNaN(days)) return unknown;
  return days > CERT_DAYS ? ok : bad("", { days });
}

/** 한 번 실패했다고 문제로 보지 않고, 잠시 뒤 실패한 것만 다시 본다 */
async function checkAll(probes, delayMs) {
  const results = new Map();
  let left = Object.entries(probes);
  for (let attempt = 1; attempt <= ATTEMPTS && left.length; attempt++) {
    if (attempt > 1) await sleep(delayMs);
    await Promise.all(
      left.map(async ([id, probe]) => results.set(id, await probe())),
    );
    left = left.filter(([id]) => results.get(id).state === "bad");
  }
  return results;
}

const WEIGHT = { high: 1, critical: 1000 };
const NPM_NAME = /^(@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*$/i;

/** npm audit --json 의 답에서 high 이상만 고른다. 읽지 못하면 null */
export function readAudit(report) {
  const found = report?.vulnerabilities;
  if (!found || typeof found !== "object") return null;
  return Object.values(found)
    .filter(({ severity }) => severity === "high" || severity === "critical")
    .map(({ name, severity, via, fixAvailable }) => ({
      name: NPM_NAME.test(name) ? name : "이름을 읽지 못한 패키지",
      severity,
      // 이미 critical 인 패키지에 새 권고가 더해져도 알아채게 패키지가 아니라 권고를 센다.
      // 다른 패키지 때문에 걸린 것은 via 에 그 이름만 있다
      size:
        via.reduce((sum, one) => sum + (WEIGHT[one.severity] ?? 0), 0) ||
        WEIGHT[severity],
      fix: !fixAvailable
        ? "고친 버전이 아직 없음"
        : fixAvailable.isSemVerMajor
          ? "큰 버전을 올려야 함"
          : "`npm audit fix`",
    }));
}

/** 운영에 쓰이는 의존성만 본다. 설치하지 않고 잠금 파일만 읽는다 */
async function auditAll() {
  const places = [
    ["사이트", "."],
    ["어드민", "admin"],
  ].filter(([, dir]) => existsSync(`${dir}/package-lock.json`));

  const rows = [];
  for (const [place, cwd] of places) {
    const stdout = await new Promise((resolve) =>
      execFile(
        "npm",
        ["audit", "--omit=dev", "--package-lock-only", "--json"],
        {
          cwd,
          timeout: 2 * MINUTE,
          maxBuffer: 32 * 1024 * 1024,
          // 토큰을 넘기지 않는다
          env: { PATH: process.env.PATH, HOME: process.env.HOME },
        },
        // 취약점이 있으면 1 로 끝나므로 오류로 보지 않는다
        (_error, out) => resolve(out),
      ),
    );
    let list = null;
    try {
      list = readAudit(JSON.parse(stdout));
    } catch {
      // 아래에서 null 로 알린다
    }
    if (!list) return null;
    rows.push(...list.map((row) => ({ ...row, place })));
  }
  return rows;
}

// ---------------------------------------------------------------- 문제로 옮기기

const never = () => false;
const grewTen = (size) => (last) => size >= last * 10;

function siteProblems(results, site, open) {
  const failed = PAGES.filter(({ path }) => results.get(path).state === "bad");
  const total = failed.length === PAGES.length;
  // 여럿이 한꺼번에 안 열리면 주소마다 이슈를 만들지 않고 하나로 묶는다
  const down =
    results.get("/").state === "bad" &&
    (failed.length * 2 >= PAGES.length || open.has("site"));
  const hints = [
    "Vercel의 배포 목록과 로그를 봅니다. 방금 배포했다면 바로 앞 배포로 되돌립니다.",
  ];

  if (down)
    return {
      down,
      problems: [
        {
          key: "site",
          label: "장애",
          title: "장애: 사이트가 열리지 않습니다",
          what: [
            `주요 주소 ${PAGES.length}곳 가운데 ${failed.length}곳이 열리지 않습니다.`,
            "",
            ...failed.map(
              ({ path }) =>
                `- ${code(new URL(path, site).href)}: ${results.get(path).why}`,
            ),
          ].join("\n"),
          todo: [
            ...hints,
            "[Vercel 상태](https://www.vercel-status.com)에 장애 소식이 있는지 봅니다.",
          ],
          size: failed.length,
          worse: (last) => total && last < PAGES.length,
          worseText: "더 나빠졌습니다. 이제 주요 주소가 모두 열리지 않습니다.",
        },
      ],
    };

  return {
    down,
    problems: failed.map(({ path, down: title }) => ({
      key: `page:${path}`,
      label: "장애",
      title: `장애: ${title}`,
      what: `${code(new URL(path, site).href)}: ${results.get(path).why}. 잠시 뒤 다시 봐도 같았습니다.`,
      todo: hints,
      size: 1,
      worse: never,
    })),
  };
}

function gameProblems(results, games) {
  return games
    .filter(({ slug }) => results.get(`game:${slug}`).state === "bad")
    .map(({ slug, url, down, todo }) => ({
      key: `game:${slug}`,
      label: "장애",
      title: `장애: ${down}`,
      what: `${code(url)}: ${results.get(`game:${slug}`).why}. 잠시 뒤 다시 봐도 같았습니다. 홈페이지의 "바로 하기"가 이 주소를 엽니다.`,
      todo: [todo],
      size: 1,
      worse: never,
    }));
}

function healthProblems({ state, why }) {
  if (state !== "bad") return [];
  return [
    why === "db"
      ? {
          key: "db",
          label: "장애",
          title: "장애: DB가 답하지 않습니다",
          what: "사이트는 열리지만 DB가 답하지 않습니다. 그동안 문의가 저장되지 않고, 방문과 오류도 기록되지 않습니다.",
          todo: [
            "Supabase 대시보드에서 프로젝트가 멈춰(Paused) 있는지 봅니다. 멈췄으면 다시 켭니다.",
            "[Supabase 상태](https://status.supabase.com)에 장애 소식이 있는지 봅니다.",
          ],
          size: 1,
          worse: never,
        }
      : {
          key: "health",
          label: "장애",
          title: "장애: 상태 확인 주소가 제대로 답하지 않습니다",
          what: `${code("/api/health")}가 답하지 않거나 약속한 모양과 다르게 답합니다. 고칠 때까지는 새 오류가 나도 이슈가 생기지 않습니다.`,
          todo: [
            "Vercel 로그에서 `상태 확인 실패`를 찾습니다.",
            "`supabase/migrations`의 `open_errors`가 DB에 적용됐는지 봅니다.",
          ],
          size: 1,
          worse: never,
        },
  ];
}

const errorKey = ({ fingerprint }) => `error:${fingerprint}`;
const errorGroup = ({ kind, source }) =>
  kind === "security" ? "security" : source;

function errorProblem(error, admin) {
  const { fingerprint, kind, source, count, first, last } = error;
  const short = fingerprint.slice(0, 8);
  const security = kind === "security";
  const count10 = `지금까지 ${count.toLocaleString("ko-KR")}번 ${security ? "있었고" : "났고"} 마지막은 ${when(last)}입니다.`;
  return {
    key: errorKey(error),
    group: errorGroup(error),
    label: security ? "보안" : "오류",
    title: security
      ? `보안: 이상한 요청이 몰려와 사이트가 막았습니다 (${short})`
      : source === "server"
        ? `오류: 서버에서 오류가 났습니다 (${short})`
        : `오류: 방문자의 브라우저에서 오류가 나고 있습니다 (${short})`,
    what: security
      ? `사이트가 막아 낸 요청이라 사이트는 그대로 돌아갑니다. 10분 안에 20번 넘게 몰려온 일이 ${count10}`
      : count10,
    since: `${when(first)}에 처음 났습니다.`,
    todo: [
      `[어드민](${admin})에서 지문 ${code(fingerprint)}을 찾아 자세한 내용을 봅니다. 공개된 곳이라 여기에는 적지 않습니다.`,
      "고쳤거나 넘어가도 되면 어드민에서 해결로 표시합니다.",
    ],
    ends: "어드민에서 해결로 표시하면 저절로 닫힙니다.",
    size: count,
    worse: grewTen(count),
    worseText: `크게 늘었습니다. ${count10}`,
    // 손으로 닫은 뒤 다시 나지 않았거나, "계획 없음"으로 닫은 것은 다시 묻지 않는다
    quiet: (closed) =>
      closed.reason === "not_planned" || last <= closed.closedAt,
  };
}

/** 이슈로 만들 오류를 고른다. open 은 이미 열린 이슈의 key 다 */
function errorProblems(errors, admin, open, isMuted) {
  const wanted = errors
    .filter((error) => error.count >= LEAST[errorGroup(error)])
    .map((error) => errorProblem(error, admin));
  const old = wanted.filter(({ key }) => open.has(key));
  const fresh = wanted.filter(({ key }) => !open.has(key));
  const news = fresh.filter((problem) => !isMuted(problem));

  const left = {
    server: MAX_ERRORS,
    browser: MAX_ERRORS,
    security: MAX_ERRORS,
  };
  for (const { group } of old) left[group] -= 1;
  const fits = news.filter(({ group }) => left[group]-- > 0);
  const rest = news.length - fits.length;
  const problems = [...old, ...fits];
  if (rest > 0)
    problems.push({
      key: "errors-more",
      label: "오류",
      title: "오류: 이슈로 옮기지 않은 오류가 더 있습니다",
      what: `열린 오류가 많아 ${rest}가지는 이슈로 만들지 않았습니다. 큰 고장이 났거나, 누가 오류를 지어내 보내고 있을 수 있습니다.`,
      todo: [`[어드민](${admin})의 오류 목록을 봅니다.`],
      size: rest,
      worse: grewTen(rest),
      worseText: `크게 늘었습니다. 이제 ${rest}가지입니다.`,
    });
  return problems;
}

function certProblem(host, days) {
  const left =
    days < 0
      ? "이미 끝났습니다"
      : days === 0
        ? "오늘 끝납니다"
        : `${days}일 뒤 끝납니다`;
  const size = days < 0 ? 3 : days <= 3 ? 2 : 1;
  return {
    key: `cert:${host}`,
    label: "장애",
    title: `장애: ${host} 인증서가 갱신되지 않고 있습니다`,
    what: `인증서가 ${left}. 보통은 Vercel이 미리 갱신합니다. 끝나면 브라우저가 사이트를 막습니다.`,
    todo: [
      "Vercel의 Domains에서 이 주소에 오류가 있는지 봅니다. DNS를 바꿨다면 되돌립니다.",
    ],
    size,
    worse: (last) => size > last,
    worseText: `인증서가 ${left}.`,
  };
}

const idleProblem = (days) => ({
  key: "idle",
  label: "장애",
  title: "장애: 곧 감시가 멈춥니다",
  what: `${days}일 동안 새 커밋이 없습니다. GitHub는 공개 저장소에 60일 동안 활동이 없으면 예약 실행을 끕니다. 그러면 장애가 나도 이슈가 생기지 않습니다.`,
  todo: [
    "아무 커밋이나 기본 브랜치에 올립니다. 밀린 Dependabot PR을 합쳐도 됩니다.",
    "이미 꺼졌다면 Actions 탭에서 watch를 골라 Enable workflow를 누릅니다.",
  ],
  size: 1,
  worse: never,
});

const auditSize = (rows) => rows.reduce((sum, row) => sum + row.size, 0);

function auditProblem(rows) {
  const size = auditSize(rows);
  return {
    key: "audit",
    label: "보안",
    title: "보안: 업데이트가 필요한 의존성이 있습니다",
    what: [
      `운영에 쓰이는 패키지 가운데 심각도가 high 이상인 것이 ${rows.length}개 있습니다. 알려진 취약점이 있다는 뜻이고, 이 사이트가 뚫렸다는 뜻은 아닙니다.`,
      "",
      "| 패키지 | 심각도 | 쓰는 곳 | 고치는 법 |",
      "| --- | --- | --- | --- |",
      ...rows
        .slice(0, 50)
        .map(
          ({ name, severity, place, fix }) =>
            `| ${code(name)} | ${severity} | ${place} | ${fix} |`,
        ),
    ].join("\n"),
    todo: [
      "`npm audit --omit=dev`로 자세한 내용을 보고 업데이트합니다.",
      "이 사이트에 해당하지 않는 것뿐이면 이슈를 닫습니다. 늘어나면 다시 알립니다.",
    ],
    size,
    refresh: true,
    worse: (last) => size > last,
    worseText:
      "새 권고가 나왔거나 더 심각해졌습니다. 위의 표를 고쳐 두었습니다. 이미 있던 패키지에 더해진 것은 `npm audit --omit=dev`에 나옵니다.",
    quiet: (closed) => size <= closed.size,
  };
}

function closingText(key, issue, now) {
  if (key === "audit") return "심각도가 high 이상인 것이 더는 없어 닫습니다.";
  if (key === "idle") return "새 커밋이 올라와 닫습니다.";
  if (key.startsWith("error:"))
    return "해결로 표시되어 닫습니다. 다시 나면 이슈도 다시 열립니다.";
  return `풀린 것을 확인해 닫습니다. 이슈를 연 지 ${howLong(now - issue.createdAt)} 만입니다.`;
}

// ---------------------------------------------------------------- GitHub

function github({ api, repo, token, dryRun, log, retryMs }) {
  const labelled = new Set();

  async function call(method, route, body) {
    if (dryRun && method !== "GET") {
      log(`(연습) ${method} ${route}\n${JSON.stringify(body, null, 2)}`);
      return {};
    }
    for (let attempt = 1; ; attempt++) {
      const response = await fetch(`${api}/repos/${repo}${route}`, {
        method,
        headers: {
          accept: "application/vnd.github+json",
          "user-agent": AGENT,
          "x-github-api-version": "2022-11-28",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
          ...(body ? { "content-type": "application/json" } : {}),
        },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }).catch(() => null);
      if (response?.ok) return response.json();
      // 쓰기를 되풀이하면 같은 이슈가 둘 생길 수 있어 읽기만 다시 해 본다
      const again = method === "GET" && !(response?.status < 500);
      if (!again || attempt === 3)
        throw Object.assign(
          new Error(
            `GitHub API ${method} ${route.split("?")[0]}: ${response?.status ?? "연결 실패"}`,
          ),
          { status: response?.status },
        );
      await sleep(retryMs);
    }
  }

  const list = async (query) => {
    const found = await call(
      "GET",
      `/issues?creator=${encodeURIComponent(BOT)}&per_page=100&${query}`,
    );
    return found.map((issue) => ({
      ...readMark(issue.body),
      body: issue.body,
      number: issue.number,
      createdAt: Date.parse(issue.created_at),
      closedAt: Date.parse(issue.closed_at),
      closedByBot: issue.closed_by?.login === BOT,
      reason: issue.state_reason,
      // 누구나 이슈를 쓸 수 있으므로 이 워크플로가 쓴 것만 믿는다
      ours:
        issue.user?.login === BOT &&
        issue.user?.type === "Bot" &&
        !issue.pull_request &&
        readMark(issue.body) !== null,
    }));
  };

  return {
    async open() {
      const all = [];
      for (let page = 1; ; page++) {
        const found = await list(`state=open&page=${page}`);
        all.push(...found);
        if (found.length < 100) return all.filter(({ ours }) => ours);
      }
    },
    async closed() {
      const found = await list("state=closed&sort=updated&direction=desc");
      return found
        .filter(({ ours }) => ours)
        .sort((a, b) => b.closedAt - a.closedAt);
    },
    async lastCommit() {
      const [commit] = await call("GET", "/commits?per_page=1");
      return Date.parse(commit?.commit?.committer?.date);
    },
    async create({ title, label }, body) {
      if (!labelled.has(label)) {
        await call("GET", `/labels/${encodeURIComponent(label)}`).catch(
          (error) => {
            if (error.status !== 404) throw error;
            return call("POST", "/labels", { name: label, ...LABELS[label] });
          },
        );
        labelled.add(label);
      }
      return call("POST", "/issues", { title, body, labels: [label] });
    },
    update: (number, change) => call("PATCH", `/issues/${number}`, change),
    comment: (number, body) =>
      call("POST", `/issues/${number}/comments`, { body }),
  };
}

const LABELS = {
  장애: { color: "d73a4a", description: "사이트나 감시가 제대로 돌지 않음" },
  오류: { color: "fbca04", description: "사이트를 쓰다 난 오류" },
  보안: { color: "b60205", description: "보안에서 확인할 것" },
};

// ---------------------------------------------------------------- 한 번 돌기

export async function run({
  site,
  admin,
  api,
  repo,
  token,
  runUrl,
  docsUrl,
  dryRun = false,
  audit = null,
  games = [],
  certHosts = [],
  certificate = readCertificate,
  delayMs = MINUTE,
  retryMs = 5000,
  now = Date.now(),
  log = console.log,
}) {
  const did = {
    opened: 0,
    reopened: 0,
    commented: 0,
    updated: 0,
    closed: 0,
    failed: 0,
  };
  const hub = github({ api, repo, token, dryRun, log, retryMs });

  const results = await checkAll(
    {
      ...Object.fromEntries(
        PAGES.map((page) => [page.path, () => checkPage(site, page)]),
      ),
      ...Object.fromEntries(
        games.map(({ slug, url, text }) => [
          `game:${slug}`,
          () => checkPage("", { path: url, text }),
        ]),
      ),
      health: () => checkHealth(site),
      admin: () => checkAdmin(admin),
      ...Object.fromEntries(
        certHosts.map((host) => [
          `cert:${host}`,
          () => checkCertificate(host, certificate, now),
        ]),
      ),
    },
    delayMs,
  );
  const names = { ok: "정상", bad: "문제", unknown: "모름" };
  for (const [id, { state }] of results)
    // 이슈도 실행 기록도 누구나 본다. 어드민이 열려 있으면 까닭은 적지 않고 실행만 실패로 끝낸다
    if (id !== "admin") log(`${names[state]}  ${id}`);
  if (results.get("admin").state === "bad") did.failed += 1;

  const vulnerable = audit ? await audit() : null;
  if (audit) log(vulnerable ? "읽음  npm audit" : "모름  npm audit");

  let open, closed, lastCommit;
  try {
    [open, closed, lastCommit] = await Promise.all([
      hub.open(),
      hub.closed(),
      hub.lastCommit(),
    ]);
  } catch (error) {
    // 이미 연 이슈를 모르면 같은 이슈를 또 만들게 되므로 아무것도 쓰지 않는다
    log(`이슈를 읽지 못해 그만둡니다. ${error.message}`);
    return { ...did, failed: 1 };
  }

  const openKeys = new Set(open.map(({ key }) => key));
  const lastClosed = (key) => closed.find((issue) => issue.key === key);
  /** 사람이 손으로 닫았으면 하루는 다시 열지 않는다 */
  const isMuted = (problem) => {
    const last = lastClosed(problem.key);
    if (!last || last.closedByBot) return false;
    return now - last.closedAt < DAY || Boolean(problem.quiet?.(last));
  };

  const health = results.get("health");
  const idleDays = Math.floor((now - lastCommit) / DAY);
  const pages = siteProblems(results, site, openKeys);
  // 급한 것부터. 한 번에 여는 수에 한도가 있어 차례가 뜻을 가진다
  const problems = [
    ...pages.problems,
    ...(pages.down ? [] : healthProblems(health)),
    ...gameProblems(results, games),
    ...certHosts.flatMap((host) => {
      const { state, days } = results.get(`cert:${host}`);
      return state === "bad" ? [certProblem(host, days)] : [];
    }),
    ...(idleDays >= IDLE_DAYS ? [idleProblem(idleDays)] : []),
    ...(health.errors
      ? errorProblems(health.errors, admin, openKeys, isMuted)
      : []),
    ...(vulnerable?.length ? [auditProblem(vulnerable)] : []),
  ];

  /** 확인해서 괜찮은 것만 닫는다. 확인하지 못했으면 열어 둔다 */
  const isFine = (key) => {
    const [family, id] = [key.split(":")[0], key.slice(key.indexOf(":") + 1)];
    if (family === "error")
      return (
        health.errors != null &&
        health.errors.length < LIST_LIMIT &&
        !health.errors.some(({ fingerprint }) => fingerprint === id)
      );
    if (key === "errors-more") return health.errors != null;
    if (key === "db" || key === "health") return health.state === "ok";
    if (key === "site") return !pages.down;
    // 이제 보지 않는 주소의 이슈도 닫는다
    if (family === "page") return (results.get(id) ?? ok).state === "ok";
    if (family === "cert" || family === "game")
      return (results.get(key) ?? ok).state === "ok";
    if (key === "idle") return idleDays < IDLE_DAYS;
    if (key === "audit") return vulnerable != null;
    return false;
  };

  const links = { runUrl, docsUrl };
  const act = async (name, title, work) => {
    try {
      await work();
      did[name] += 1;
      log(`${name}: ${title}`);
    } catch (error) {
      did.failed += 1;
      log(`실패: ${title}. ${error.message}`);
    }
  };

  // 손으로 닫아 둔 뒤 줄었으면 적어 둔 크기도 낮춘다. 그대로 두면 그 뒤에 나온 권고가 예전 합에 가려진다
  const shelved = openKeys.has("audit") ? null : lastClosed("audit");
  const left = vulnerable && auditSize(vulnerable);
  if (vulnerable && shelved && !shelved.closedByBot && left < shelved.size)
    await act("updated", `#${shelved.number}`, () =>
      hub.update(shelved.number, {
        body: shelved.body.replace(
          mark("audit", shelved.size),
          mark("audit", left),
        ),
      }),
    );

  let room = MAX_NEW;
  for (const problem of problems) {
    const { key, title, size } = problem;
    const issue = open.find((one) => one.key === key);

    if (issue) {
      const body = render(problem, { since: issue.createdAt, ...links });
      if (problem.worse(issue.size))
        await act("commented", title, async () => {
          await hub.update(issue.number, { body });
          await hub.comment(issue.number, problem.worseText);
        });
      else if (problem.refresh && size !== issue.size)
        await act("updated", title, () => hub.update(issue.number, { body }));
      continue;
    }

    if (isMuted(problem)) continue;
    if (room === 0) {
      log(`다음에 엽니다: ${title}`);
      continue;
    }
    room -= 1;

    const body = render(problem, { since: now, ...links });
    const last = lastClosed(key);
    // 풀렸다가 하루 안에 다시 생긴 것은 이슈를 새로 만들지 않고 이어 쓴다
    if (last?.closedByBot && now - last.closedAt < DAY)
      await act("reopened", title, async () => {
        await hub.update(last.number, { state: "open", body });
        await hub.comment(last.number, "다시 생겨서 이슈를 다시 엽니다.");
      });
    else await act("opened", title, () => hub.create(problem, body));
  }

  const present = new Set(problems.map(({ key }) => key));
  for (const issue of open)
    if (!present.has(issue.key) && isFine(issue.key))
      await act("closed", `#${issue.number}`, async () => {
        await hub.comment(issue.number, closingText(issue.key, issue, now));
        await hub.update(issue.number, {
          state: "closed",
          state_reason: "completed",
        });
      });

  return did;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { env } = process;
  const site = env.WATCH_SITE || "https://www.wooncloud.com";
  const server = env.GITHUB_SERVER_URL || "https://github.com";
  const repo = env.GITHUB_REPOSITORY || "wooncloud/wooncloud-web";
  const { hostname } = new URL(site);

  const did = await run({
    site,
    admin: env.WATCH_ADMIN || "https://admin.wooncloud.com",
    api: env.GITHUB_API_URL || "https://api.github.com",
    repo,
    token: env.GITHUB_TOKEN,
    runUrl: `${server}/${repo}/actions/runs/${env.GITHUB_RUN_ID || ""}`,
    docsUrl: `${server}/${repo}/blob/HEAD/docs/watch.md`,
    // 토큰 없이 손으로 돌리면 언제나 연습이다
    dryRun: env.WATCH_DRY_RUN === "true" || !env.GITHUB_TOKEN,
    audit: env.WATCH_AUDIT === "true" ? auditAll : null,
    games: GAMES,
    certHosts: site.startsWith("https:")
      ? [...new Set([hostname, hostname.replace(/^www\./, "")])]
      : [],
  });
  console.log(JSON.stringify(did));
  // 실패로 끝내면 GitHub 가 이메일로 알린다
  if (did.failed) {
    console.log(
      "실패로 끝냅니다. docs/watch.md 의 '실행이 실패하면'을 봅니다.",
    );
    process.exitCode = 1;
  }
}
