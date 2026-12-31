import { notFound } from "next/navigation";
import Link from "@/components/LangLink";
import AppAction from "@/components/apps/AppAction";
import AppIcon from "@/components/apps/AppIcon";
import AppWindow from "@/components/apps/AppWindow";
import JsonLd from "@/components/site/JsonLd";
import { Button } from "@/components/ui/button";
import { appPath, apps, getApp, supportPath } from "@/lib/data/apps";
import { langPath, type Lang } from "@/lib/i18n";
import { generatePageMetadata, SITE_URL } from "@/lib/metadata";

interface Props {
  params: Promise<{ lang: Lang; slug: string }>;
}

const text = {
  ko: {
    person: "운구름",
    features: "기능",
    screens: "화면",
    requirements: "요구 사항",
    os: "운영체제",
    support: (name: string) => `${name} 문의하기`,
  },
  en: {
    person: "wooncloud",
    features: "Features",
    screens: "Screens",
    requirements: "Requirements",
    os: "System",
    support: (name: string) => `Ask about ${name}`,
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return apps.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params;
  const app = getApp(slug);
  if (!app) return {};
  return generatePageMetadata({
    lang,
    title: app.name[lang],
    description: `${app.tagline[lang]}. ${app.summary[lang]}`,
    path: appPath(app.slug),
  });
}

export default async function AppPage({ params }: Props) {
  const { lang, slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();

  const t = text[lang];
  const name = app.name[lang];
  const [mainScreen, ...otherScreens] = app.screens;
  const released = app.status === "released";
  const requirements = [
    ...(released ? [{ label: t.os, value: app.os[lang] }] : []),
    ...app.requirements
      .filter(({ only }) => !only || only === lang)
      .map(({ label, value }) => ({ label: label[lang], value: value[lang] })),
  ];

  return (
    <article className="wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name,
          description: app.tagline[lang],
          url: `${SITE_URL}${langPath(lang, appPath(app.slug))}`,
          image: `${SITE_URL}${app.icon}`,
          ...(released && { operatingSystem: app.os[lang] }),
          author: {
            "@type": "Person",
            name: t.person,
            url: `${SITE_URL}${langPath(lang, "/portfolio")}`,
          },
        }}
      />

      <header className="flex flex-col items-center pt-10 text-center md:pt-16">
        <AppIcon app={app} size={128} priority className="w-24 md:w-32" />
        <h1 className="mt-5 text-[2rem] font-bold leading-tight tracking-[-0.03em] md:mt-6 md:text-[2.5rem]">
          {name}
        </h1>
        <p className="mt-1.5 text-[1.0625rem] text-muted-foreground">
          {app.tagline[lang]}
        </p>
        <AppAction app={app} lang={lang} />
      </header>

      {mainScreen && (
        <figure className="mt-12 md:mt-16">
          <AppWindow
            screen={mainScreen}
            lang={lang}
            priority
            sizes="(min-width: 1216px) 1168px, 100vw"
          />
          <figcaption className="mt-3.5 text-[0.9375rem] text-muted-foreground md:text-center">
            {mainScreen.caption[lang]}
          </figcaption>
        </figure>
      )}

      <section className="mt-16 grid gap-10 md:mt-24 lg:grid-cols-3">
        <p className="text-xl font-medium leading-relaxed tracking-tight">
          {app.summary[lang]}
        </p>
        <div className="grid gap-10 md:grid-cols-2 lg:col-span-2">
          <h2 className="sr-only">{t.features}</h2>
          {app.features.map(({ title, body }) => (
            <div key={title.en}>
              <h3 className="text-[1.0625rem] font-semibold leading-relaxed">
                {title[lang]}
              </h3>
              <p className="mt-1 text-[0.9375rem] leading-relaxed text-muted-foreground">
                {body[lang]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {otherScreens.length > 0 && (
        <section className="mt-16 md:mt-24">
          <h2 className="sr-only">{t.screens}</h2>
          <div className="grid gap-10 md:grid-cols-3">
            {otherScreens.map((screen) => (
              <figure key={screen.src}>
                <AppWindow
                  screen={screen}
                  lang={lang}
                  sizes="(min-width: 1216px) 363px, (min-width: 768px) 33vw, 100vw"
                />
                <figcaption className="mt-3.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {screen.title && (
                    <span className="block text-[1.0625rem] font-semibold text-foreground">
                      {screen.title[lang]}
                    </span>
                  )}
                  {screen.caption[lang]}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {requirements.length > 0 && (
        <section className="mt-16 grid gap-x-10 gap-y-5 border-t pt-10 md:mt-24 lg:grid-cols-3">
          <h2 className="text-xl font-bold leading-snug tracking-tight">
            {t.requirements}
          </h2>
          <dl className="space-y-3 text-[0.9375rem] leading-relaxed lg:col-span-2">
            {requirements.map(({ label, value }) => (
              <div
                key={label}
                className="grid grid-cols-[7rem_1fr] gap-x-6 sm:grid-cols-[11rem_1fr]"
              >
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="mt-16 text-center md:mt-20">
        <Button asChild variant="outline" size="lg">
          <Link href={supportPath(app.slug)}>{t.support(name)}</Link>
        </Button>
      </div>
    </article>
  );
}
