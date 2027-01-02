"use client";

import Link from "@/components/LangLink";
import { links } from "@/lib/data/links";
import { useLang } from "@/lib/useLang";

export default function SiteFooter() {
  const lang = useLang();
  const newTab = lang === "ko" ? "새 탭" : "new tab";
  const linkClass =
    "flex h-11 items-center rounded-md px-2.5 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <footer className="wrap pb-8 pt-20 text-[0.9375rem] text-muted-foreground md:pt-28">
      <ul className="-mx-2.5 flex flex-wrap md:justify-center">
        {links
          // 블로그는 메뉴에 있다
          .filter(({ id }) => id !== "blog")
          .map(({ id, url, label, en }) => (
            <li key={id}>
              <a
                href={url}
                target="_blank"
                rel="noopener"
                className={linkClass}
              >
                {lang === "ko" ? label : en.label}
                <span className="sr-only"> ({newTab})</span>
              </a>
            </li>
          ))}
        <li>
          <Link href="/privacy" className={linkClass}>
            {lang === "ko" ? "개인정보 처리방침" : "Privacy"}
          </Link>
        </li>
      </ul>
    </footer>
  );
}
