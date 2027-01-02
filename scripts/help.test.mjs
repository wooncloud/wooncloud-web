// 실행: node --test scripts/help.test.mjs (Node 22.18 이상. .ts 를 그대로 읽는다)
// 도움말에 적은 그림과 링크가 실제로 있는지, 두 언어가 빠짐없는지, 도움말이 없는 앱에서 길을 내지 않는지 본다.

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({
  resolve: (name, context, next) =>
    next(
      name.startsWith("@/")
        ? new URL(`../src/${name.slice(2)}.ts`, import.meta.url).href
        : name,
      context,
    ),
});

const { apps, downloadPath } = await import("../src/lib/data/apps.ts");
const { helps, LINK } = await import("../src/lib/data/help.ts");
const { default: sitemap } = await import("../src/app/sitemap.ts");

/** 절과 그 아래 작은 절을 한 줄로 */
const parts = (sections) =>
  sections.flatMap((section) => [section, ...(section.parts ?? [])]);
const blocks = (sections) => parts(sections).flatMap(({ body }) => body);
const images = (sections) =>
  blocks(sections).flatMap(({ image }) => image ?? []);
/** 사람이 읽는 글 모두 */
const texts = (sections) => [
  ...parts(sections).map(({ title }) => title),
  ...blocks(sections).flatMap(({ text, list, steps, copy, image }) =>
    image ? image.alt : (text ?? list ?? steps ?? copy),
  ),
];
const links = (text) =>
  text
    .split(LINK)
    .map((part, i) => i % 3 === 2 && part)
    .filter(Boolean);

test("도움말에 적은 그림이 모두 있다", async () => {
  for (const sections of Object.values(helps))
    for (const { src, en, width, height } of images(sections)) {
      assert.ok(width > 0 && height > 0, src);
      for (const path of [src, en].filter(Boolean)) {
        const file = await readFile(
          new URL(`../public${path}`, import.meta.url),
        );
        assert.equal(file.toString("latin1", 8, 12), "WEBP", path);
      }
    }
});

test("두 언어의 글이 빠짐없고, 굵은 글과 링크가 서로 같은 수만큼 있다", () => {
  for (const sections of Object.values(helps))
    for (const text of texts(sections)) {
      for (const lang of ["ko", "en"]) {
        assert.ok(text[lang]?.trim(), JSON.stringify(text));
        assert.equal(text[lang].split("**").length % 2, 1, text[lang]);
      }
      assert.doesNotMatch(text.en, /[가-힣]/);
      assert.deepEqual(links(text.ko), links(text.en), text.en);
    }
});

test("복사하는 글에는 굵게나 링크를 적지 않는다", () => {
  for (const sections of Object.values(helps))
    for (const line of blocks(sections).flatMap(({ copy }) => copy ?? []))
      assert.doesNotMatch(line.ko + line.en, /\*\*|\]\(/);
});

test("차례의 자리가 겹치지 않고, 앱이 여는 자리가 그대로 있다", () => {
  for (const [slug, sections] of Object.entries(helps)) {
    const ids = sections.map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length, slug);
    for (const id of ids) assert.match(id, /^[a-z]+$/);
  }
  assert.deepEqual(
    helps.sorifold.map(({ id }) => id),
    ["install", "connect", "ask", "change", "screens", "make", "export", "faq"],
  );
});

test("링크는 이 페이지의 자리, 그 앱의 다운로드, https 주소만 가리킨다", () => {
  for (const [slug, sections] of Object.entries(helps)) {
    const known = new Set([
      ...sections.map(({ id }) => `#${id}`),
      downloadPath(slug, "mac"),
      downloadPath(slug, "windows"),
    ]);
    for (const href of texts(sections).flatMap(({ ko }) => links(ko)))
      assert.ok(known.has(href) || /^https:\/\/[a-z]/.test(href), href);
  }
});

test("도움말은 적어 둔 앱에만 있고, sitemap 에 두 언어로 나온다", () => {
  const urls = sitemap().map(({ url }) => new URL(url).pathname);
  for (const { slug } of apps)
    for (const path of [`/apps/${slug}/help`, `/en/apps/${slug}/help`])
      assert.equal(urls.includes(path), slug in helps, path);
  for (const slug of Object.keys(helps))
    assert.ok(
      apps.some((app) => app.slug === slug),
      slug,
    );
});
