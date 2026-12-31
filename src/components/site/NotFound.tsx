"use client";

import Link from "@/components/LangLink";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/useLang";

const text = {
  ko: { title: "페이지를 찾을 수 없습니다", home: "홈으로" },
  en: { title: "Page not found", home: "Home" },
};

export default function NotFound() {
  const t = text[useLang()];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="wrap flex flex-1 flex-col items-center justify-center gap-6 pt-16 text-center">
        <h1 className="text-[1.625rem] font-bold leading-tight tracking-[-0.03em] md:text-[2rem]">
          {t.title}
        </h1>
        <Button asChild size="lg">
          <Link href="/">{t.home}</Link>
        </Button>
      </main>
      <SiteFooter />
    </div>
  );
}
