// 로컬에서 보는 가짜 자료. 같은 씨앗이면 언제나 같은 자료가 나온다. 사람과 주소는 모두 지어냈다.

const DAY = 86_400_000;
const KST = 9 * 3_600_000;

/** 작은 난수기(mulberry32) */
function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 한국 시간 0시부터 시각마다 사람이 몰리는 정도 */
const HOURS = [5, 3, 2, 1, 1, 1, 2, 3, 5, 7, 8, 8, 7, 8, 8, 7, 7, 6, 5, 6, 8, 10, 11, 8];

const APPS = ["sorifold", "nemokan", "clipmate", "commitfold", "nabifold"];
const VERSIONS = [
  { version: "0.9.0", from: 80 },
  { version: "1.0.0", from: 62 },
  { version: "1.1.0", from: 30 },
  { version: "1.2.0", from: 6 },
];

export function makeEvents({ days = 90, now = Date.now(), seed = 7, scale = 1 } = {}) {
  const next = random(seed);
  const pick = (pairs) => {
    let at = next() * pairs.reduce((sum, [, weight]) => sum + weight, 0);
    for (const [value, weight] of pairs) if ((at -= weight) < 0) return value;
    return pairs[0][0];
  };
  const hex = () =>
    Array.from({ length: 4 }, () =>
      Math.floor(next() * 2 ** 32).toString(16).padStart(8, "0"),
    ).join("");
  // 앞 기간은 "지금과 같은 시각"에서 잘린다. 그 언저리를 비워 두어야 시험이 몇 초 차이로 흔들리지 않는다
  const nowClock = (now + KST) % DAY;
  const nearCut = (ms) => {
    const gap = Math.abs(((ms + KST) % DAY) - nowClock);
    return Math.min(gap, DAY - gap) < 10 * 60_000;
  };

  const today = Math.floor((now + KST) / DAY);
  const rows = [];
  const add = (ms, row) => {
    if (ms >= now || nearCut(ms)) return;
    rows.push({
      created_at: new Date(ms).toISOString(),
      path: null, app: null, app_version: null, lang: null, referrer: null,
      utm_source: null, country: null, device: null, os: null, browser: null,
      ...row,
    });
  };

  for (let back = days - 1; back >= 0; back -= 1) {
    const start = (today - back) * DAY - KST;
    const weekday = new Date((today - back) * DAY).getUTCDay();
    const grown = 1 + ((days - back) / days) * 1.6;
    const weekend = weekday === 0 || weekday === 6 ? 0.65 : 1;
    // 40일 전쯤 어딘가에 소개되어 사람이 몰렸다가 빠진다
    const spike = back <= 40 && back > 33 ? 1 + (back - 33) * 0.5 : 1;
    const people = Math.round((14 + next() * 9) * grown * weekend * spike * scale);

    for (let i = 0; i < people; i += 1) {
      const visitor = hex();
      const hour = pick(HOURS.map((weight, at) => [at, weight]));
      let ms = start + hour * 3_600_000 + Math.floor(next() * 3_600_000);
      const country = pick([["KR", 62], ["US", 12], ["JP", 9], ["DE", 3], ["VN", 2], ["TW", 2], ["GB", 2], ["FR", 1], ["CA", 1], [null, 1]]);
      const [device, os, browser] = pick([
        [["desktop", "macos", "chrome"], 26], [["desktop", "macos", "safari"], 17],
        [["desktop", "windows", "chrome"], 14], [["desktop", "windows", "edge"], 6],
        [["mobile", "ios", "safari"], 18], [["mobile", "android", "samsung"], 7],
        [["mobile", "android", "chrome"], 8], [["tablet", "ios", "safari"], 2],
        [["desktop", "linux", "firefox"], 2],
      ]);
      const lang = country === "KR" || country === null ? "ko" : pick([["en", 5], ["ko", 1]]);
      const referrer =
        spike > 1
          ? pick([["news.hada.io", 7], ["google.com", 2], [null, 2]])
          : pick([
              ["google.com", 24], [null, 34], ["blog.example.com", 11], ["github.com", 8],
              ["news.hada.io", 5], ["t.co", 4], ["youtube.com", 4], ["m.search.naver.com", 7],
              ["reddit.com", 2], ["a-very-long-subdomain.of-some-community.example.com", 1],
            ]);
      const utm = pick([[null, 88], ["youtube", 6], ["newsletter", 3], ["discord", 3]]);
      const prefix = lang === "en" ? "/en" : "";
      const favorite = pick([["sorifold", 42], ["nemokan", 18], ["clipmate", 16], ["commitfold", 12], ["nabifold", 9], ["proxy", 14], ["ddengkun-world", 11]]);
      const base = { visitor, country, device, os, browser };
      const pages = pick([[1, 46], [2, 26], [3, 15], [4, 8], [6, 5]]);
      for (let page = 0; page < pages; page += 1) {
        const app = page === 1 || (page === 0 && next() < 0.35) ? favorite : page > 2 && next() < 0.4 ? pick(APPS.map((slug) => [slug, 1])) : null;
        const path = app
          ? `${prefix}/apps/${app}`
          : pick([[prefix || "/", 10], [`${prefix}/apps`, 5], [`${prefix}/portfolio`, 4], [`${prefix}/support`, 2], [`${prefix}/portfolio/project/flow-drive`, 2]]);
        add(ms, {
          ...base, kind: "view", path, app, lang,
          referrer: page === 0 ? referrer : null,
          utm_source: page === 0 ? utm : null,
        });
        ms += 5_000 + Math.floor(next() * 90_000);
        if (app && next() < (os === "macos" ? 0.34 : 0.04) && back < 80)
          add(ms, { ...base, kind: "download", app });
      }
      if (next() < 0.012)
        add(ms, { ...base, visitor: hex(), kind: "download", app: favorite, referrer: "github.com" });
    }

    // 깔린 앱이 하루에 두어 번 새 버전을 묻는다
    for (const [index, app] of APPS.entries()) {
      const installed = Math.round(((80 - back) / 80) * (30 / (index + 1)) * scale);
      for (let i = 0; i < installed; i += 1) {
        const visitor = hex();
        const open = VERSIONS.filter((item) => back <= item.from);
        const newest = open.at(-1);
        const version =
          next() < 0.6 ? newest?.version : pick(open.map((item, at) => [item.version, at + 1]));
        const country = pick([["KR", 78], ["US", 10], ["JP", 7], ["DE", 2]]);
        for (let call = 0; call < 1 + Math.floor(next() * 3); call += 1)
          add(start + Math.floor(next() * DAY), {
            visitor, kind: "update_check", app, country,
            app_version: next() < 0.02 ? null : (version ?? null),
          });
      }
    }
  }
  return rows.sort((a, b) => a.created_at.localeCompare(b.created_at));
}

const quote = (value) =>
  value === null || value === undefined ? "null" : `'${String(value).replaceAll("'", "''")}'`;

export function insertSql(table, rows) {
  const columns = Object.keys(rows[0]);
  const chunks = [];
  for (let at = 0; at < rows.length; at += 1000)
    chunks.push(
      `insert into public.${table} (${columns.join(", ")}) values\n` +
        rows
          .slice(at, at + 1000)
          .map((row) => `(${columns.map((column) => quote(row[column])).join(", ")})`)
          .join(",\n") +
        ";",
    );
  return chunks.join("\n");
}

export function makeInquiries(now = Date.now()) {
  const ago = (days) => new Date(now - days * DAY).toISOString();
  const base = { app_version: null, os: null, status: "new", replied_at: null, memo: "" };
  const rows = [
    { ...base, created_at: ago(6.2), app: "sorifold", app_version: "1.1.0", os: "macOS 26.2 (arm64)", kind: "bug", name: "김하늘", email: "sky@example.com", message: "내보내기를 누르면 90%에서 멈춥니다.\n\n1. 새 곡을 만들고\n2. 트랙을 12개쯤 넣은 다음\n3. WAV 48kHz 로 내보내기를 누르면\n\n진행 막대가 90%에서 더 움직이지 않아요. 앱을 껐다 켜도 같습니다. 로그가 필요하면 말씀해 주세요." },
    { ...base, created_at: ago(2.4), app: "nemokan", kind: "question", name: "Alex Kim", email: "alex@example.com", message: "Is there an English version planned? I would love to use it for my webcomic." },
    { ...base, created_at: ago(0.3), app: "general", kind: "idea", name: "<b>박서준</b>", email: "seo.jun+wc@example.com", message: "<script>alert('x')</script> 이렇게 적어도 글자로만 보여야 합니다. 그리고 아주긴단어가띄어쓰기없이이어지는경우에도칸을넘지않아야합니다".padEnd(420, "가나다라마바사") },
    { ...base, created_at: ago(9), app: "sorifold", app_version: "1.0.0", kind: "idea", name: "이도윤", email: "doyun@example.com", message: "MIDI 키보드로 바로 녹음할 수 있으면 좋겠습니다.", status: "replied", replied_at: ago(8.1), memo: "1.3 에서 넣기로 함. 나오면 다시 알려 주기." },
    { ...base, created_at: ago(15), app: "clipmate", kind: "question", name: "정유나", email: "yuna@example.com", message: "whisper-cpp 는 어떤 모델을 써야 하나요?", status: "replied", replied_at: ago(14.8) },
    { ...base, created_at: ago(21), app: "commitfold", app_version: "0.9.0", os: "macOS 15.4", kind: "bug", name: "Sam", email: "sam@example.com", message: "Submodule 이 있는 저장소에서 그래프가 비어 보입니다.", status: "closed", memo: "1.0 에서 고쳤고 같은 사람이 해결됐다고 알려 옴" },
  ];
  const kinds = ["question", "bug", "idea"];
  for (let i = 0; i < 60; i += 1)
    rows.push({ ...base, created_at: ago(25 + i), app: [...APPS, "general"][i % 6], kind: kinds[i % 3], name: `보낸 사람 ${i + 1}`, email: `person${i + 1}@example.com`, message: `${i + 1}번째 지난 문의입니다. 잘 쓰고 있습니다.`, status: "replied", replied_at: ago(24 + i) });
  return rows;
}

export function makeErrors(now = Date.now()) {
  const ago = (days) => new Date(now - days * DAY).toISOString();
  const release = "ccaced8f00d1234567890abcdef1234567890abc";
  return [
    { fingerprint: "a1b2c3d4e5f60718", first_seen: ago(4), last_seen: ago(0.05), count: 37, kind: "error", source: "server", name: "TypeError", message: "Cannot read properties of undefined (reading 'release')\n    at releaseFileUrl (src/lib/data/apps.ts:301:20)\n    at GET (src/app/apps/[slug]/download/route.ts:15:15)", path: "/apps/sorifold/download", release, resolved_at: null },
    { fingerprint: "b2c3d4e5f6071829", first_seen: ago(1.2), last_seen: ago(1.1), count: 2, kind: "error", source: "browser", name: "ChunkLoadError", message: "Loading chunk 482 failed. (error: https://wooncloud.com/_next/static/chunks/482-0f3c2f4d5c6b7a89.js)", path: "/en/apps/nemokan", release, resolved_at: null },
    { fingerprint: "c3d4e5f60718293a", first_seen: ago(30), last_seen: ago(0.4), count: 1284, kind: "security", source: "server", name: "이상한 문의 요청", message: "Origin 이 다른 곳에서 온 POST /api/support 를 막았다", path: "/api/support", release: null, resolved_at: null },
    { fingerprint: "d4e5f60718293a4b", first_seen: ago(50), last_seen: ago(41), count: 5, kind: "error", source: "server", name: "FetchError", message: "", path: null, release: null, resolved_at: ago(40) },
  ];
}
