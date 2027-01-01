"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { langPath, type Lang } from "@/lib/i18n";
import { useBarePath, useLang } from "@/lib/useLang";

const text = {
  ko: { to: "en", name: "English", hint: "로 보기" },
  en: { to: "ko", name: "한국어", hint: " (view in Korean)" },
} as const;

/** 고른 언어를 1년 동안 기억한다. next.config.mjs 의 redirects 가 읽는다 */
const remember = (lang: Lang) => {
  document.cookie = `lang=${lang}; path=/; max-age=31536000; samesite=lax; secure`;
};

function Switch({ query }: { query: string }) {
  const { to, name, hint } = text[useLang()];
  const path = useBarePath();

  return (
    <Link
      href={langPath(to, path) + (query && `?${query}`)}
      hrefLang={to}
      scroll={false}
      onClick={() => remember(to)}
      className="flex h-11 items-center rounded-md px-2.5 text-[0.9375rem] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span lang={to}>{name}</span>
      <span className="sr-only">{hint}</span>
    </Link>
  );
}

function SwitchWithQuery() {
  return <Switch query={useSearchParams().toString()} />;
}

/** 지금 페이지의 다른 언어로 간다. 앱이 붙여 보낸 ?app=&v=&os= 도 함께 옮긴다 */
export default function LangSwitch() {
  return (
    // 미리 만들어 둔 페이지는 물음표 뒤를 모르므로, 읽을 때까지 주소만 든 링크를 둔다
    <Suspense fallback={<Switch query="" />}>
      <SwitchWithQuery />
    </Suspense>
  );
}
