import type { Metadata } from "next";
import Link from "@/components/LangLink";
import AppIcon from "@/components/apps/AppIcon";
import AppWindow from "@/components/apps/AppWindow";
import JsonLd from "@/components/site/JsonLd";
import { appPath, apps } from "@/lib/data/apps";
import { langPath, type LangProps } from "@/lib/i18n";
import { languageAlternates, SITE_URL } from "@/lib/metadata";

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
    title: "맥 앱을 만듭니다",
    soon: "곧 하나씩 공개합니다",
    released: "내려받기 가능",
    caption: (name: string) => `${name} 작곡 화면`,
    more: (name: string) => `${name} 소개`,
  },
  en: {
    person: "wooncloud",
    title: "I make Mac apps",
    soon: "Coming soon, one by one",
    released: "Available now",
    caption: (name: string) => `Composing in ${name}`,
    more: (name: string) => `About ${name}`,
  },
};

export default async function HomePage({ params }: LangProps) {
  const { lang } = await params;
  const t = text[lang];
  const [main] = apps;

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

      <div className="pt-10 md:pt-20 lg:text-center">
        <h1 className="text-[1.875rem] font-bold leading-tight tracking-[-0.03em] md:text-[2.5rem]">
          {t.title}
        </h1>
        {apps.every((app) => app.status === "soon") && (
          <p className="mt-2 text-[1.0625rem] text-muted-foreground">
            {t.soon}
          </p>
        )}
      </div>

      <ul className="mx-auto mt-6 max-w-[62rem] sm:grid sm:grid-cols-2 sm:gap-x-4 md:mt-10 lg:mt-14 lg:grid-cols-5 lg:gap-x-1 lg:gap-y-10">
        {apps.map((app) => (
          <li key={app.slug}>
            <Link
              href={appPath(app.slug)}
              className="group flex items-center gap-4 rounded-xl py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:flex-col lg:gap-5 lg:py-0 lg:text-center"
            >
              <AppIcon
                app={app}
                size={128}
                priority
                className="w-16 transition-transform duration-200 ease-out motion-safe:group-hover:scale-105 lg:w-32"
              />
              <span>
                <span className="block text-[1.0625rem] font-semibold leading-snug">
                  {app.name[lang]}
                </span>
                <span className="mt-0.5 block text-balance text-[0.9375rem] leading-snug text-muted-foreground">
                  {app.tagline[lang]}
                </span>
                {app.status === "released" && (
                  <span className="mt-1 block text-[0.9375rem] font-semibold leading-snug">
                    {t.released}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <figure className="mt-12 md:mt-20">
        <AppWindow
          screen={main.screens[1]}
          lang={lang}
          priority
          sizes="(min-width: 1216px) 1168px, 100vw"
          link={{ href: appPath(main.slug), label: t.more(main.name[lang]) }}
          className="sm:aspect-[2/1]"
        />
        <figcaption className="mt-3.5 text-[0.9375rem] text-muted-foreground lg:text-center">
          {t.caption(main.name[lang])}
        </figcaption>
      </figure>
    </div>
  );
}
