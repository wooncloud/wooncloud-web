import Image from "next/image";
import Link from "@/components/LangLink";
import { notFound } from "next/navigation";
import AppAction from "@/components/apps/AppAction";
import FoldedScreen from "@/components/apps/FoldedScreen";
import JsonLd from "@/components/site/JsonLd";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/lib/i18n";
import { appPath, apps, getApp, supportPath } from "@/lib/data/apps";
import { generatePageMetadata, SITE_URL } from "@/lib/metadata";

interface Props {
  params: { lang: Lang; slug: string };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return apps.map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: Props) {
  const app = getApp(params.slug);
  if (!app) return {};
  return generatePageMetadata({
    lang: params.lang,
    title: app.name,
    description: `${app.tagline}. ${app.summary}`,
    path: appPath(app.slug),
  });
}

export default function AppPage({ params }: Props) {
  const app = getApp(params.slug);
  if (!app) notFound();

  const [mainScreen, ...otherScreens] = app.screens;

  return (
    <article className="[word-break:keep-all]">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: app.name,
          description: app.tagline,
          url: `${SITE_URL}${appPath(app.slug)}`,
          image: `${SITE_URL}${app.icon}`,
          operatingSystem: app.os,
          author: {
            "@type": "Person",
            name: "운구름",
            url: `${SITE_URL}/portfolio`,
          },
        }}
      />

      <header className="mx-auto max-w-5xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-14">
        <div className="flex flex-col gap-x-8 gap-y-5 sm:flex-row sm:items-center">
          <Image
            src={app.icon}
            alt=""
            width={128}
            height={128}
            priority
            className="h-24 w-24 sm:h-32 sm:w-32"
          />
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              {app.name}
            </h1>
            <p className="mt-2 text-lg text-muted-foreground sm:text-xl">
              {app.tagline}
            </p>
          </div>
        </div>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed">{app.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <AppAction app={app} />
          <p className="text-sm text-muted-foreground">
            {app.status === "released"
              ? app.os
              : "아직 내려받을 수 없습니다. 준비되면 이 자리에서 받을 수 있습니다."}
          </p>
        </div>
      </header>

      {mainScreen && <FoldedScreen screen={mainScreen} />}

      <div className="mx-auto max-w-5xl space-y-16 px-4 pt-14 sm:space-y-24 sm:px-6 sm:pt-20">
        <section aria-label="할 수 있는 일">
          <dl className="grid gap-x-16 gap-y-10 md:grid-cols-2">
            {app.features.map((feature) => (
              <div key={feature.title}>
                <dt className="text-xl font-bold">{feature.title}</dt>
                <dd className="mt-2 leading-relaxed text-muted-foreground">
                  {feature.body}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {otherScreens.length > 0 && (
          <section aria-label="화면" className="space-y-14 sm:space-y-20">
            {otherScreens.map((screen) => (
              <figure key={screen.src}>
                <a
                  href={screen.src}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${screen.title} 화면 크게 보기 (새 탭)`}
                  className="block overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Image
                    src={screen.src}
                    alt={screen.alt}
                    width={screen.width}
                    height={screen.height}
                    sizes="(min-width: 1024px) 976px, (min-width: 640px) 100vw, 640px"
                    className="h-64 w-full object-cover object-left-top sm:h-auto"
                  />
                </a>
                <figcaption className="mt-4 flex flex-col gap-x-6 gap-y-1 sm:flex-row sm:items-baseline">
                  <span className="shrink-0 text-lg font-bold">
                    {screen.title}
                  </span>
                  <span className="text-muted-foreground">
                    {screen.caption}
                  </span>
                </figcaption>
              </figure>
            ))}
          </section>
        )}

        <section>
          <h2 className="text-2xl font-bold tracking-tight">필요한 것</h2>
          <dl className="mt-5 grid gap-y-3 sm:grid-cols-[auto_1fr] sm:gap-x-10">
            {app.requirements.map(({ label, value }) => (
              <div key={label} className="sm:contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="text-2xl font-bold tracking-tight">문의</h2>
          <p className="mt-3 text-muted-foreground">
            궁금한 점이나 버그, 있었으면 하는 기능을 보내 주세요.
          </p>
          <Button asChild variant="outline" size="lg" className="mt-5">
            <Link href={supportPath(app.slug)}>{app.name} 문의 보내기</Link>
          </Button>
        </section>
      </div>
    </article>
  );
}
