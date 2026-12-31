import Image from "next/image";
import { links } from "@/lib/data/links";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

// 영어 이름의 공식 표기가 정해지지 않아 영어에서는 wooncloud 만 쓴다
const text = {
  ko: {
    name: "운구름",
    handle: "wooncloud",
    title: "경력 8년+ 풀스택 개발자 · VR부터 엔터프라이즈 SaaS까지",
    now: "협업툴 flow(마드라스체크) 개발",
    open: "새로운 기회에 열려 있습니다",
    links: "소셜 링크",
  },
  en: {
    name: "wooncloud",
    handle: undefined,
    title:
      "Full-stack developer with 8+ years of experience, from VR to enterprise SaaS",
    now: "Building the collaboration tool flow at Madras Check",
    open: "Open to new opportunities",
    links: "Social links",
  },
};

export default function Profile({ lang }: { lang: Lang }) {
  const t = text[lang];
  return (
    <header className="grid items-end gap-x-12 gap-y-6 pb-8 pt-8 sm:pt-12 md:grid-cols-[minmax(0,1fr)_auto]">
      <div>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl sm:leading-tight">
          {t.name}
        </h1>
        {t.handle && <p className="text-muted-foreground">{t.handle}</p>}
        <p className="mt-3 text-balance text-lg font-semibold sm:text-xl">
          {t.title}
        </p>
        <p className="mt-1 text-balance text-muted-foreground">{t.now}</p>
        <p className="mt-3 flex items-center gap-2 text-sm font-medium">
          <span
            className="h-2 w-2 rounded-full bg-primary"
            aria-hidden="true"
          />
          {t.open}
        </p>
      </div>
      <nav aria-label={t.links} className="grid grid-cols-2 gap-2">
        {links.map(({ id, url, icon: Icon, iconSrc, en, ...ko }) => {
          const { label, ariaLabel } = lang === "ko" ? ko : en;
          return (
            // noreferrer 는 빼서 블로그 방문 통계에 유입 경로가 남게 한다
            <a
              key={id}
              href={url}
              target="_blank"
              rel="noopener"
              aria-label={ariaLabel}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "justify-start px-3",
              )}
            >
              {Icon ? (
                <Icon aria-hidden="true" />
              ) : (
                iconSrc && (
                  <Image
                    src={iconSrc}
                    alt=""
                    width={16}
                    height={16}
                    className="dark:invert"
                  />
                )
              )}
              {label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
