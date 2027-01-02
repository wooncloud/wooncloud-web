// 사이트의 그림을 크기마다 한 번씩 불러 둔다.
// 서버는 그림의 크기를 처음 부를 때 만드는데, 그 사이 방문자가 0.3~1초를 기다린다.
// 배포한 뒤에 돌린다: node scripts/warm-images.mjs [주소]
// 만들어 둔 것은 한 달쯤 남고, 다시 돌려도 새로 만드는 것은 없다.

const site = process.argv[2] ?? "https://www.wooncloud.com";

const text = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
};

const map = await text(`${site}/sitemap.xml`);
const pages = new Set(
  [...map.matchAll(/(?:<loc>|href=")([^<"]+)/g)].map(
    ([, url]) => new URL(url).pathname,
  ),
);

const images = new Set();
for (const page of pages)
  for (const [, set] of (await text(site + page)).matchAll(
    /srcset="([^"]+)"/gi,
  ))
    for (const item of set.replaceAll("&amp;", "&").split(", "))
      images.add(item.split(" ")[0]);

const made = [];
const failed = [];
const queue = [...images];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let image; (image = queue.pop());) {
      const start = performance.now();
      const res = await fetch(site + image, {
        headers: { accept: "image/webp,*/*" },
      });
      await res.arrayBuffer();
      if (!res.ok) failed.push(`${res.status} ${image}`);
      else if (res.headers.get("x-vercel-cache") === "MISS")
        made.push(performance.now() - start);
    }
  }),
);

const average = Math.round(made.reduce((sum, ms) => sum + ms, 0) / made.length);
console.log(
  `페이지 ${pages.size}개, 그림 ${images.size}개. 새로 만든 것 ${made.length}개` +
    (made.length ? `(평균 ${average}ms)` : ""),
);
if (failed.length) {
  console.error(failed.join("\n"));
  process.exitCode = 1;
}
