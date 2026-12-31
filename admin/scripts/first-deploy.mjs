// 어드민을 처음 배포하거나 DB 키를 바꾼다. 키가 맞는지 먼저 확인하고 secret 과 함께 올린다.
//   npm run first-deploy -- https://<프로젝트>.supabase.co
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const stop = (message) => {
  console.error(`\n${message}`);
  process.exit(1);
};

const url = process.argv[2]?.replace(/\/$/, "");
if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url ?? ""))
  stop("Supabase 주소를 함께 적습니다: npm run first-deploy -- https://<프로젝트>.supabase.co");
if (!process.stdin.isTTY) stop("키를 직접 넣어야 하므로 터미널에서 실행합니다.");

/** 붙여 넣은 글을 화면에 보이지 않게 받는다 */
const askHidden = (question) =>
  new Promise((resolve) => {
    // 물음보다 먼저 가려야 바로 붙여 넣어도 보이지 않는다
    process.stdin.setRawMode(true).setEncoding("utf8").resume();
    process.stdout.write(question);
    let typed = "";
    process.stdin.on("data", function read(chunk) {
      for (const char of chunk) {
        if (char === "\u0003") {
          process.stdin.setRawMode(false);
          stop("그만뒀습니다. 배포하지 않았습니다.");
        }
        if (char === "\r" || char === "\n") {
          process.stdin.off("data", read).setRawMode(false).pause();
          console.log();
          return resolve(typed);
        }
        if (char === "\u007f") typed = typed.slice(0, -1);
        else if (char > " " && char <= "~") typed += char;
      }
    });
  });

const wrangler = (args, options = { stdio: "inherit" }) =>
  spawnSync("npx", ["wrangler", ...args], {
    cwd: new URL("../", import.meta.url),
    ...options,
  });

const who = wrangler(["whoami"], { encoding: "utf8" });
if (who.status !== 0 || /not authenticated/i.test(`${who.stdout}${who.stderr}`)) {
  console.log("브라우저에서 Cloudflare 로그인을 허용합니다.");
  if (wrangler(["login"]).status !== 0) stop("Cloudflare 에 로그인하지 못했습니다.");
}

const key = await askHidden("Supabase 비밀 키(sb_secret_…)를 붙여 넣고 Enter. 화면에는 보이지 않습니다: ");
if (!/^(sb_secret_|eyJ)/.test(key))
  stop("비밀 키가 아닙니다. Supabase 의 API Keys 화면에서 Secret key 를 복사합니다.");

// 공개 키를 넣으면 여기서 거절된다. admin_todo 는 읽기만 한다
const answer = await fetch(`${url}/rest/v1/rpc/admin_todo`, {
  method: "POST",
  headers: {
    apikey: key,
    "Content-Type": "application/json",
    "User-Agent": "admin-deploy",
    ...(key.startsWith("eyJ") && { Authorization: `Bearer ${key}` }),
  },
  body: "{}",
  signal: AbortSignal.timeout(10_000),
}).catch(() => stop("Supabase 에 닿지 못했습니다. 인터넷 연결과 주소를 확인합니다."));
if (!answer.ok)
  stop(`이 키로는 어드민 자료를 읽을 수 없습니다(HTTP ${answer.status}). 배포하지 않았습니다.`);
console.log("키를 확인했습니다. 배포합니다.");

// 배포 도중에 끊어도 키가 든 임시 파일을 지우고 끝나게 한다. 신호는 wrangler 가 받아 멈춘다
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => {});

const folder = mkdtempSync(join(tmpdir(), "wooncloud-admin-"));
let result;
try {
  const file = join(folder, "secrets.json");
  writeFileSync(file, JSON.stringify({ SUPABASE_URL: url, SUPABASE_SECRET_KEY: key }), {
    mode: 0o600,
  });
  result = wrangler(["deploy", "--secrets-file", file]);
} finally {
  rmSync(folder, { recursive: true, force: true });
}
if (result.status !== 0) stop("배포하지 못했습니다. 위의 글을 확인합니다.");
console.log("\n배포했습니다. https://admin.wooncloud.com 은 인증서가 준비되는 몇 분 뒤에 열립니다.");
