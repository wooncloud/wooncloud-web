import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "@/components/LangLink";
import AppAction from "@/components/apps/AppAction";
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
    features: "할 수 있는 일",
    screens: "화면",
    requirements: "필요한 것",
    support: "문의",
    supportLead: "궁금한 점이나 버그, 있었으면 하는 기능을 보내 주세요.",
    supportButton: (name: string) => `${name} 문의 보내기`,
  },
  en: {
    person: "wooncloud",
    features: "What it does",
    screens: "Screens",
    requirements: "What you need",
    support: "Support",
    supportLead: "Send a question, a bug or a feature you’d like to see.",
    supportButton: (name: string) => `Send a message about ${name}`,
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

/** 왼쪽에 제목, 오른쪽에 내용. 앱 페이지의 모든 묶음이 같은 세로줄에 맞춰 선다 */
function Row({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-x-12 gap-y-6 lg:grid-cols-[14rem_1fr]">
      <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export default async function AppPage({ params }: Props) {
  const { lang, slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();

  const t = text[lang];
  const name = app.name[lang];
  const [mainScreen, ...otherScreens] = app.screens;

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name,
          description: app.tagline[lang],
          url: `${SITE_URL}${langPath(lang, appPath(app.slug))}`,
          image: `${SITE_URL}${app.icon}`,
          operatingSystem: app.os[lang],
          author: {
            "@type": "Person",
            name: t.person,
            url: `${SITE_URL}${langPath(lang, "/portfolio")}`,
          },
        }}
      />

      <header
        data-paper={app.paper}
        className="sheet mx-auto max-w-[82rem] pt-3 sm:pt-0"
      >
        <div className="sheet-upper">
          <div className="wrap flex flex-col gap-x-10 gap-y-5 pb-8 pt-10 sm:flex-row sm:items-center sm:pb-12 sm:pt-14">
            <Image
              src={app.icon}
              alt=""
              width={176}
              height={176}
              preload
              fetchPriority="high"
              className="h-24 w-24 sm:h-36 sm:w-36 lg:h-44 lg:w-44"
            />
            <div>
              <h1 className="text-[clamp(3.25rem,10vw,7rem)] font-extrabold leading-none tracking-[-0.04em] text-paper-mark">
                {name}
              </h1>
              <p className="mt-4 text-balance text-xl font-semibold leading-snug sm:text-2xl sm:leading-snug">
                {app.tagline[lang]}
              </p>
            </div>
          </div>
        </div>
        <div className="sheet-lower">
          <div
            className={`wrap grid gap-x-12 gap-y-6 pt-8 sm:pt-10 lg:grid-cols-[1fr_22rem] ${mainScreen ? "pb-44 sm:pb-64" : "pb-12 sm:pb-16"}`}
          >
            <p className="max-w-[44rem] text-lg leading-relaxed">
              {app.summary[lang]}
            </p>
            <AppAction app={app} lang={lang} />
          </div>
        </div>
      </header>

      {mainScreen && (
        <div className="wrap relative -mt-32 sm:-mt-52">
          <AppWindow
            screen={mainScreen}
            lang={lang}
            priority
            sizes="(min-width: 1216px) 1168px, 100vw"
          />
          <p className="mt-4 text-muted-foreground">
            {mainScreen.caption[lang]}
          </p>
        </div>
      )}

      <div className="wrap space-y-20 pt-20 sm:space-y-28 sm:pt-28">
        <Row title={t.features}>
          <dl className="space-y-8">
            {app.features.map(({ title, body }) => (
              <div
                key={title.en}
                className="grid gap-x-10 gap-y-1.5 md:grid-cols-[16rem_1fr]"
              >
                <dt className="text-balance text-lg font-bold leading-relaxed">
                  {title[lang]}
                </dt>
                <dd className="max-w-[36rem] leading-relaxed text-muted-foreground md:pt-0.5">
                  {body[lang]}
                </dd>
              </div>
            ))}
          </dl>
        </Row>

        {otherScreens.length > 0 && (
          <Row title={t.screens}>
            <div className="space-y-14 sm:space-y-20">
              {otherScreens.map((screen) => (
                <figure key={screen.src}>
                  <AppWindow
                    screen={screen}
                    lang={lang}
                    sizes="(min-width: 1216px) 896px, 100vw"
                  />
                  <figcaption className="mt-5 grid gap-x-10 gap-y-1 md:grid-cols-[16rem_1fr]">
                    <span className="text-lg font-bold leading-relaxed">
                      {screen.title[lang]}
                    </span>
                    <span className="max-w-[36rem] leading-relaxed text-muted-foreground md:pt-0.5">
                      {screen.caption[lang]}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Row>
        )}

        <Row title={t.requirements}>
          <dl className="space-y-4">
            {app.requirements.map(({ label, value }) => (
              <div
                key={label.en}
                className="grid gap-x-10 gap-y-0.5 md:grid-cols-[16rem_1fr]"
              >
                <dt className="font-bold">{label[lang]}</dt>
                <dd className="max-w-[36rem] text-muted-foreground">
                  {value[lang]}
                </dd>
              </div>
            ))}
          </dl>
        </Row>

        <Row title={t.support}>
          <p className="text-muted-foreground">{t.supportLead}</p>
          <Button asChild variant="outline" size="lg" className="mt-5">
            <Link href={supportPath(app.slug)}>{t.supportButton(name)}</Link>
          </Button>
        </Row>
      </div>
    </article>
  );
}
