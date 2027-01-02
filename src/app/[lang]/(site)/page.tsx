import type { Metadata } from "next";
import Link from "@/components/LangLink";
import AppIcon from "@/components/apps/AppIcon";
import AppShot from "@/components/apps/AppShot";
import PlayButton from "@/components/apps/PlayButton";
import JsonLd from "@/components/site/JsonLd";
import {
  appPath,
  games,
  homeImage,
  tools,
  type AppInfo,
} from "@/lib/data/apps";
import { langPath, type Lang, type LangProps } from "@/lib/i18n";
import { languageAlternates, SITE_URL } from "@/lib/metadata";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: LangProps): Promise<Metadata> {
  const { lang } = await params;
  return {
    alternates: {
      canonical: langPath(lang, "/"),
      languages: languageAlternates("/"),
    },
  };
}

const text = {
  ko: {
    person: "운구름",
    title: "만들고 싶을 땐 앱, 놀고 싶을 땐 게임",
    apps: "앱",
    games: "게임",
    released: "다운로드 가능",
    windows: "Windows용 다운로드 가능",
    soon: "준비 중",
  },
  en: {
    person: "wooncloud",
    title: "Make something new. Or just play a game.",
    apps: "Apps",
    games: "Games",
    released: "Available now",
    windows: "Available on Windows",
    soon: "Coming soon",
  },
};

/** 이름 아래에 놓는 공개 여부. 게임은 옆의 "바로 하기" 단추가 대신한다 */
function statusText(app: AppInfo, lang: Lang) {
  const t = text[lang];
  if (app.status === "web") return null;
  if (app.status === "soon") return t.soon;
  // 맥 파일도 앱스토어 주소도 없이 내놓은 앱은 윈도우용뿐이다
  return "repo" in app.release || "store" in app.release
    ? t.released
    : t.windows;
}

/** 화면과 이름을 함께 누르는 한 칸 */
function AppLink({
  app,
  lang,
  sizes,
  priority,
  aside,
}: {
  app: AppInfo;
  lang: Lang;
  sizes: string;
  priority?: boolean;
  /** 이름 오른쪽에 단추를 겹쳐 놓을 자리를 비운다 */
  aside?: boolean;
}) {
  const status = statusText(app, lang);
  return (
    <Link
      href={appPath(app.slug)}
      className="group block rounded-[10px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      {/* 무슨 앱인지는 바로 아래 글이 말한다. 화면의 설명은 앱 페이지에 있다 */}
      <AppShot
        image={homeImage(app, lang)}
        alt=""
        priority={priority}
        sizes={sizes}
      />
      <span
        className={cn(
          "mt-4 flex min-h-[3.25rem] items-center gap-3.5",
          aside && "pr-32",
        )}
      >
        <AppIcon app={app} size={52} className="w-[3.25rem]" />
        <span className="min-w-0">
          <span className="block text-[1.0625rem] font-semibold leading-snug underline-offset-4 group-hover:underline">
            {app.name[lang]}
          </span>
          <span className="mt-0.5 block text-balance text-[0.9375rem] leading-snug text-muted-foreground">
            {app.tagline[lang]}
          </span>
          {status && (
            <span className="mt-0.5 block text-[0.9375rem] font-semibold leading-snug">
              {status}
            </span>
          )}
        </span>
      </span>
    </Link>
  );
}

export default async function HomePage({ params }: LangProps) {
  const { lang } = await params;
  const t = text[lang];

  return (
    <div className="wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: t.person,
          alternateName: lang === "ko" ? "wooncloud" : "운구름",
          url: `${SITE_URL}${langPath(lang, "/")}`,
          inLanguage: lang,
          author: {
            "@type": "Person",
            name: t.person,
            url: `${SITE_URL}${langPath(lang, "/portfolio")}`,
          },
        }}
      />

      <div className="pt-8 md:pt-12 lg:text-center">
        <h1 className="text-[1.875rem] font-bold leading-tight tracking-[-0.03em] md:text-[2.5rem]">
          {t.title}
        </h1>
      </div>

      <h2 className="sr-only">{t.apps}</h2>
      {/* 위에 둘, 아래에 셋을 놓아 줄을 채운다. 태블릿에서는 첫 번째가 한 줄을 쓴다 */}
      <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-10 lg:grid-cols-6 lg:gap-x-8 lg:gap-y-12">
        {tools.map((app, index) => {
          const large = index < 2;
          return (
            <li
              key={app.slug}
              className={cn(
                index === 0 && "sm:col-span-2",
                large ? "lg:col-span-3" : "lg:col-span-2",
              )}
            >
              <AppLink
                app={app}
                lang={lang}
                priority={large}
                sizes={`(min-width: 1216px) ${large ? 568 : 368}px, (min-width: 1024px) ${large ? 50 : 33}vw, (min-width: 640px) ${index === 0 ? 100 : 50}vw, 100vw`}
              />
            </li>
          );
        })}
      </ul>

      <section
        aria-labelledby="games-title"
        className="mt-16 border-t pt-10 md:mt-20 md:pt-12"
      >
        <h2
          id="games-title"
          className="text-[1.5rem] font-bold leading-tight tracking-[-0.03em] lg:text-center"
        >
          {t.games}
        </h2>
        <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-8 lg:gap-x-8">
          {games.map((app) => (
            <li key={app.slug} className="relative">
              <AppLink
                app={app}
                lang={lang}
                aside
                sizes="(min-width: 1216px) 568px, (min-width: 640px) 50vw, 100vw"
              />
              <PlayButton
                app={app}
                lang={lang}
                variant="outline"
                className="absolute bottom-1 right-0 h-11 px-4"
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
