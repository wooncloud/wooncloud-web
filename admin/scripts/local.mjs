// 로컬에서 어드민을 연다. 임시 DB 에 가짜 자료를 채우고 wrangler dev 를 켠다. 끄면 띄운 것을 모두 지운다.
//   npm run dev             90일치 가짜 자료
//   npm run dev -- --empty  아무 기록도 없는 첫날
//   npm run dev -- --few    막 시작해 자료가 적을 때
import { spawn } from "node:child_process";
import { rm, writeFile } from "node:fs/promises";
import { insertSql, makeErrors, makeEvents, makeInquiries } from "./seed.mjs";
import { startStack } from "./stack.mjs";

const args = process.argv.slice(2);
const port = Number(args.find((arg) => /^--port=\d+$/.test(arg))?.slice(7) ?? 3103);
const kind = args.includes("--empty") ? "empty" : args.includes("--few") ? "few" : "full";
const root = new URL("../", import.meta.url);
// 여러 개를 함께 켜도 섞이지 않게 포트마다 따로 둔다
const vars = new URL(`.dev.vars.${port}`, root);

console.log("임시 DB 를 켜는 중…");
const stack = await startStack({ name: `dev-${port}` });
let wrangler;
let closing = false;
async function close(code = 0) {
  if (closing) return;
  closing = true;
  wrangler?.kill("SIGTERM");
  await Promise.all([stack.stop(), rm(vars, { force: true })]);
  process.exit(code);
}
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => void close());

try {
  const now = Date.now();
  if (kind !== "empty") {
    const events = makeEvents(kind === "few" ? { now, days: 4, scale: 0.08 } : { now });
    await stack.sql(insertSql("site_events", events));
    await stack.sql(insertSql("app_inquiries", makeInquiries(now).slice(kind === "few" ? -2 : 0)));
    await stack.sql(insertSql("site_errors", makeErrors(now).slice(kind === "few" ? -1 : 0)));
  }
  // 이 스크립트가 만든 임시 DB 의 열쇠다. 끄면 쓸모가 없어진다
  await writeFile(vars, `SUPABASE_URL=${stack.url}\nSUPABASE_SECRET_KEY=${stack.key}\n`, { mode: 0o600 });
  wrangler = spawn(
    "node_modules/.bin/wrangler",
    [
      "dev", "-c", "wrangler.dev.jsonc",
      "--env-file", `.dev.vars.${port}`,
      "--persist-to", `.wrangler/local-${port}`,
      "--ip", "127.0.0.1", "--port", String(port),
      "--show-interactive-dev-session=false",
    ],
    { cwd: root, stdio: ["ignore", "inherit", "inherit"] },
  );
  wrangler.on("exit", (code) => void close(code ?? 0));
} catch (error) {
  console.error(error);
  await close(1);
}
