"use client";

import Image from "next/image";
import Link from "@/components/LangLink";
import LangSwitch from "@/components/site/LangSwitch";
import ThemeSwitch from "@/components/site/ThemeSwitch";
import logo from "@/assets/images/logo.webp";
import { siteNav } from "@/lib/data/navigation";
import { useBarePath, useLang } from "@/lib/useLang";

const text = {
  ko: { name: "운구름", nav: "사이트 메뉴", newTab: "새 탭" },
  en: { name: "wooncloud", nav: "Site", newTab: "new tab" },
};

const linkClass =
  "flex h-11 min-w-11 items-center rounded-md px-2.5 text-[0.9375rem] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current]:text-foreground aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-8 sm:justify-center sm:px-3";

export default function SiteHeader() {
  const lang = useLang();
  const pathname = useBarePath();
  const t = text[lang];

  return (
    <header className="wrap flex flex-wrap items-center pt-2 sm:h-20 sm:flex-nowrap sm:pt-0">
      <Link
        href="/"
        className="-ml-1 flex h-11 items-center gap-1.5 rounded-md pr-2 text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {/* 로고는 흰 바탕 위의 검은 선이라, 바탕을 화면에 녹여 선만 남긴다 */}
        <Image
          src={logo}
          alt=""
          width={40}
          height={40}
          className="mix-blend-multiply dark:mix-blend-screen dark:invert"
        />
        {t.name}
      </Link>
      <nav
        aria-label={t.nav}
        className="order-last -mx-2.5 flex w-[calc(100%+1.25rem)] sm:order-none sm:mx-0 sm:ml-auto sm:w-auto"
      >
        {siteNav.map(({ href, label, external }) =>
          external ? (
            // noreferrer 는 빼서 블로그 방문 통계에 유입 경로가 남게 한다
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener"
              className={linkClass}
            >
              {label[lang]}
              <span className="sr-only"> ({t.newTab})</span>
            </a>
          ) : (
            <Link
              key={href}
              href={href}
              className={linkClass}
              aria-current={
                pathname === href
                  ? "page"
                  : pathname.startsWith(`${href}/`)
                    ? "true"
                    : undefined
              }
            >
              {label[lang]}
            </Link>
          ),
        )}
      </nav>
      <div className="-mr-2.5 ml-auto flex items-center sm:ml-4">
        <LangSwitch />
        <ThemeSwitch />
      </div>
    </header>
  );
}
