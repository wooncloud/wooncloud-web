"use client";

import Image from "next/image";
import Link from "@/components/LangLink";
import logo from "@/assets/images/logo.webp";
import { siteNav } from "@/lib/data/navigation";
import { useBarePath } from "@/lib/useLang";

const linkClass =
  "flex h-11 items-center rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current]:text-foreground sm:px-3.5";

export default function SiteHeader() {
  const pathname = useBarePath();

  return (
    <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
      <Link
        href="/"
        className="flex h-11 items-center gap-2 rounded-md font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Image
          src={logo}
          alt=""
          width={32}
          height={32}
          className="rounded-full dark:invert"
        />
        <span className="max-[359px]:sr-only">운구름</span>
      </Link>
      <nav aria-label="사이트 메뉴" className="-mr-2.5 flex sm:-mr-3.5">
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
              {label}
              <span className="sr-only"> (새 탭)</span>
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
              {label}
            </Link>
          ),
        )}
      </nav>
    </header>
  );
}
