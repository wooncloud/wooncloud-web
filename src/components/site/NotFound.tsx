"use client";

import Image from "next/image";
import Link from "@/components/LangLink";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { Button } from "@/components/ui/button";
import { appPath, apps } from "@/lib/data/apps";
import { useLang } from "@/lib/useLang";

const text = {
  ko: {
    title: "페이지를 찾을 수 없습니다",
    body: "옮겼거나 없는 페이지입니다. 주소를 다시 확인하거나 아래에서 골라 주세요.",
    home: "홈으로 가기",
    support: "문의 보내기",
    apps: "앱",
  },
  en: {
    title: "Page not found",
    body: "It may have moved, or it may not exist. Check the address or pick a place to go from here.",
    home: "Go to the home page",
    support: "Send a message",
    apps: "Apps",
  },
};

export default function NotFound() {
  const lang = useLang();
  const t = text[lang];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="wrap flex-1 pt-8 sm:pt-12">
        <h1 className="text-[clamp(2.25rem,6vw,4rem)] font-extrabold leading-[1.15] tracking-[-0.03em]">
          {t.title}
        </h1>
        <p className="mt-4 max-w-[40rem] text-lg leading-relaxed text-muted-foreground">
          {t.body}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/">{t.home}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/support">{t.support}</Link>
          </Button>
        </div>
        <nav aria-label={t.apps} className="mt-14">
          <ul className="strip strip-folded">
            {apps.map((app) => (
              <li key={app.slug} data-paper={app.paper}>
                <Link
                  href={appPath(app.slug)}
                  className="strip-face flex h-32 items-center justify-center focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-8 focus-visible:outline-current sm:h-40"
                >
                  <Image
                    src={app.icon}
                    alt={app.name[lang]}
                    width={72}
                    height={72}
                    className="h-12 w-12 sm:h-[4.5rem] sm:w-[4.5rem]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
