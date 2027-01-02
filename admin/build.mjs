// 화면을 dist/web 에 모은다. wrangler 가 dev 와 deploy 앞에서 저절로 부른다.
import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { build } from "esbuild";
import { getApp } from "../src/lib/data/apps.ts";
import { apps } from "./shared/apps.ts";

const root = new URL(".", import.meta.url);
const out = new URL("dist/web/", root);
// 앱 아이콘은 사이트의 것을 그대로 쓴다
const copied = {
  "index.html": "web/index.html",
  "icon.png": "web/icon.png",
  ...Object.fromEntries(apps.map(({ slug }) => [`icons/${slug}.webp`, `../public${getApp(slug).icon}`])),
};

await mkdir(new URL("icons/", out), { recursive: true });
const { metafile } = await build({
  absWorkingDir: root.pathname,
  entryPoints: { app: "web/main.tsx", theme: "web/theme.ts", styles: "web/styles.css" },
  outdir: "dist/web",
  bundle: true,
  format: "iife",
  minify: true,
  target: ["es2023", "safari17"],
  jsx: "automatic",
  jsxImportSource: "preact",
  legalComments: "none",
  // 글꼴은 styles.css 가 사이트의 src/assets/fonts 에서 불러온다. 이름에 내용의 지문이 붙는다
  loader: { ".woff2": "file" },
  assetNames: "fonts/[name]-[hash]",
  publicPath: "/",
  metafile: true,
});
await Promise.all(Object.entries(copied).map(([to, from]) => cp(new URL(from, root), new URL(to, out))));

// 폴더를 통째로 지우면 켜져 있는 wrangler dev 가 빈 폴더를 읽는다. 남은 것만 골라 지운다
const made = [...Object.keys(copied), ...Object.keys(metafile.outputs).map((file) => file.slice("dist/web/".length))];
for (const file of await readdir(out, { recursive: true }))
  if (!made.some((path) => path === file || path.startsWith(`${file}/`)))
    await rm(new URL(file, out), { recursive: true, force: true });
