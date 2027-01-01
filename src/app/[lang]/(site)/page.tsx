import type { Metadata } from "next";
import Link from "@/components/LangLink";
import AppIcon from "@/components/apps/AppIcon";
import AppShot from "@/components/apps/AppShot";
import JsonLd from "@/components/site/JsonLd";
import { appPath, apps, homeImage } from "@/lib/data/apps";
import { langPath, type LangProps } from "@/lib/i18n";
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
    title: "앱을 만듭니다",
    soon: "곧 하나씩 공개합니다",
    released: "내려받기 가능",
  },
  en: {
    person: "wooncloud",
    title: "I make apps",
    soon: "Coming soon, one by one",
    released: "Available now",
  },
};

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
        {apps.every((app) => app.status === "soon") && (
          <p className="mt-2 text-[1.0625rem] text-muted-foreground">
            {t.soon}
          </p>
        )}
      </div>

      {/* 위에 둘, 아래에 셋을 놓아 줄을 채운다. 태블릿에서는 첫 번째가 한 줄을 쓴다 */}
      <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-10 lg:grid-cols-6 lg:gap-x-8 lg:gap-y-12">
        {apps.map((app, index) => {
          const large = index < 2;
          return (
            <li
              key={app.slug}
              className={cn(
                index === 0 && "sm:col-span-2",
                large ? "lg:col-span-3" : "lg:col-span-2",
              )}
            >
              <Link
                href={appPath(app.slug)}
                className="group block rounded-[10px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {/* 무슨 앱인지는 바로 아래 글이 말한다. 화면의 설명은 앱 페이지에 있다 */}
                <AppShot
                  image={homeImage(app)}
                  alt=""
                  priority={large}
                  sizes={`(min-width: 1216px) ${large ? 568 : 368}px, (min-width: 1024px) ${large ? 50 : 33}vw, (min-width: 640px) ${index === 0 ? 100 : 50}vw, 100vw`}
                />
                <span className="mt-4 flex items-center gap-3.5">
                  <AppIcon app={app} size={52} className="w-[3.25rem]" />
                  <span className="min-w-0">
                    <span className="block text-[1.0625rem] font-semibold leading-snug underline-offset-4 group-hover:underline">
                      {app.name[lang]}
                    </span>
                    <span className="mt-0.5 block text-balance text-[0.9375rem] leading-snug text-muted-foreground">
                      {app.tagline[lang]}
                    </span>
                    {app.status === "released" && (
                      <span className="mt-0.5 block text-[0.9375rem] font-semibold leading-snug">
                        {t.released}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
