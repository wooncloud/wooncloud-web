// 화면을 dist/web 에 모은다. wrangler 가 dev 와 deploy 앞에서 저절로 부른다.
import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { build } from "esbuild";

const out = new URL("dist/web/", import.meta.url);
const copied = ["index.html", "logo.webp", "icon.png"];
const made = ["app.js", "theme.js", "styles.css"];
await mkdir(out, { recursive: true });
// 폴더를 통째로 지우면 켜져 있는 wrangler dev 가 빈 폴더를 읽는다. 남은 것만 골라 지운다
for (const file of await readdir(out))
  if (!copied.includes(file) && !made.includes(file)) await rm(new URL(file, out), { recursive: true });
await build({
  absWorkingDir: new URL(".", import.meta.url).pathname,
  entryPoints: { app: "web/main.tsx", theme: "web/theme.ts", styles: "web/styles.css" },
  outdir: "dist/web",
  bundle: true,
  format: "iife",
  minify: true,
  target: ["es2023", "safari17"],
  jsx: "automatic",
  jsxImportSource: "preact",
  legalComments: "none",
});
await Promise.all(
  copied.map((file) =>
    cp(new URL(`web/${file}`, import.meta.url), new URL(file, out)),
  ),
);
