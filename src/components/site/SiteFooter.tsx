"use client";

import { links } from "@/lib/data/links";
import type { Localized } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

/** links 의 id 마다 푸터에 보일 이름 */
const names: Record<string, Localized> = {
  blog: { ko: "블로그", en: "Blog" },
  github: { ko: "깃허브", en: "GitHub" },
  linkedin: { ko: "링크드인", en: "LinkedIn" },
  tistory: { ko: "티스토리", en: "Tistory" },
};

const text = {
  ko: { owner: "운구름이 만듭니다.", newTab: "새 탭" },
  en: { owner: "Made by wooncloud.", newTab: "new tab" },
};

export default function SiteFooter() {
  const lang = useLang();
  const t = text[lang];

  return (
    <footer className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 pb-8 pt-24 text-sm text-muted-foreground sm:pt-32">
      <p>{t.owner}</p>
      <ul className="-mx-2.5 flex flex-wrap">
        {links.map(({ id, url }) => (
          <li key={id}>
            <a
              href={url}
              target="_blank"
              rel="noopener"
              className="flex h-11 items-center rounded-md px-2.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {names[id]?.[lang] ?? id}
              <span className="sr-only"> ({t.newTab})</span>
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
