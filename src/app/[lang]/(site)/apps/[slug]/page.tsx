import { notFound } from "next/navigation";
import Link from "@/components/LangLink";
import AppAction from "@/components/apps/AppAction";
import AppIcon from "@/components/apps/AppIcon";
import AppShot from "@/components/apps/AppShot";
import Lightbox, { EnlargeButton } from "@/components/apps/Lightbox";
import JsonLd from "@/components/site/JsonLd";
import { Button } from "@/components/ui/button";
import {
  appPath,
  apps,
  getApp,
  helpPath,
  localImage,
  supportPath,
  systems,
  type AppFeature,
} from "@/lib/data/apps";
import { helps } from "@/lib/data/help";
import { langPath, type Lang } from "@/lib/i18n";
import { generatePageMetadata, SITE_URL } from "@/lib/metadata";
import { preview } from "@/lib/preview";
import { cn } from "@/lib/utils";

interface Props {
  params: Promise<{ lang: Lang; slug: string }>;
}

const text = {
  ko: {
    person: "운구름",
    features: "기능",
    more: "그 밖의 기능",
    requirements: "요구 사항",
    game: {
      features: "게임 화면",
      more: "그 밖에",
      requirements: "게임 정보",
    },
    os: "운영체제",
    help: (name: string) => `${name} 도움말`,
    support: (name: string) => `${name} 문의하기`,
  },
  en: {
    person: "wooncloud",
    features: "Features",
    more: "More features",
    requirements: "Requirements",
    game: {
      features: "In the game",
      more: "Also in the game",
      requirements: "Details",
    },
    os: "System",
    help: (name: string) => `${name} help`,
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
    description: `${app.tagline[lang].replace(/\.$/, "")}. ${app.summary[lang]}`,
    path: appPath(app.slug),
    image: app.og?.[lang],
  });
}

/**
 * 맨 위의 큰 화면 다음은 한 줄에 둘, 그다음은 한 줄에 셋씩 놓아 뒤로 갈수록 작아진다.
 * 몇 개가 와도 줄이 비지 않게 둘씩 놓는 개수를 정한다. 태블릿에서는 모두 둘씩이고, 홀수면 첫 번째가 한 줄을 쓴다
 */
function gridLayout(count: number) {
  const pairs = count === 3 ? 0 : [6, 4, 2][count % 3];
  return (index: number) => {
    const wide = count % 2 === 1 && index === 0;
    return {
      className: cn(
        wide && "sm:col-span-2",
        index < pairs ? "lg:col-span-3" : "lg:col-span-2",
      ),
      sizes: `(min-width: 1216px) ${index < pairs ? 568 : 368}px, (min-width: 1024px) ${index < pairs ? 50 : 33}vw, (min-width: 640px) ${wide ? 100 : 50}vw, 100vw`,
    };
  };
}

export default async function AppPage({ params }: Props) {
  const { lang, slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();

  const t = { ...text[lang], ...(app.game && text[lang].game) };
  const name = app.name[lang];
  const [main, ...others] = app.features;
  const layout = gridLayout(others.length);
  const os = systems(app, lang).map(({ name }) => name);
  const requirements = [
    ...(os.length > 0 ? [{ label: t.os, values: os }] : []),
    ...app.requirements
      .filter(({ only }) => !only || only === lang)
      .map(({ label, value }) => ({
        label: label[lang],
        values: [value[lang]],
      })),
  ];

  const enlargeable = ({ id, title, image }: AppFeature, sizes: string) => (
    <AppShot
      image={localImage(image, lang)}
      alt={image.alt[lang]}
      sizes={sizes}
      priority={id === main.id}
      className="group-target:animate-found"
    >
      <EnlargeButton id={id} title={title[lang]} />
    </AppShot>
  );

  return (
    <article className="wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": app.game ? "VideoGame" : "SoftwareApplication",
          name,
          description: app.tagline[lang],
          url: `${SITE_URL}${langPath(lang, appPath(app.slug))}`,
          image: `${SITE_URL}${app.icon}`,
          ...(os.length > 0 && { operatingSystem: os }),
          ...(app.status === "web" && { gamePlatform: "Web browser" }),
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

      <Lightbox
        shots={await Promise.all(
          app.features.map(async ({ id, title, body, image }) => {
            const local = localImage(image, lang);
            return {
              ...local,
              id,
              alt: image.alt[lang],
              title: title[lang],
              body: body[lang],
              preview: await preview(local.src),
            };
          }),
        )}
      >
        <h2 className="sr-only">{t.features}</h2>
        <figure className="mt-12 md:mt-16">
          {enlargeable(main, "(min-width: 1216px) 1168px, 100vw")}
          <figcaption className="mt-3.5 text-[0.9375rem] leading-relaxed text-muted-foreground md:text-center">
            <h3 className="text-[1.0625rem] font-semibold text-foreground">
              {main.title[lang]}
            </h3>
            <p>{main.body[lang]}</p>
          </figcaption>
        </figure>

        <div className="mt-16 md:mt-24">
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-3">
            <p className="text-xl font-medium leading-relaxed tracking-tight">
              {app.summary[lang]}
            </p>
            <ul className="grid grid-cols-2 gap-x-6 text-[1.0625rem] sm:grid-cols-3 lg:col-span-2 lg:grid-cols-4">
              {others.map(({ id, title }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="flex min-h-11 items-center rounded-md font-semibold underline decoration-border decoration-1 underline-offset-[6px] transition-colors hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:min-h-9"
                  >
                    {title[lang]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-16 md:gap-y-14 lg:grid-cols-6 lg:gap-x-8">
            {others.map((feature, index) => {
              const { className, sizes } = layout(index);
              return (
                <figure
                  key={feature.id}
                  id={feature.id}
                  className={cn("group scroll-mt-6", className)}
                >
                  {enlargeable(feature, sizes)}
                  <figcaption className="mt-3.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                    <h3 className="text-[1.0625rem] font-semibold text-foreground">
                      {feature.title[lang]}
                    </h3>
                    <p>{feature.body[lang]}</p>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </Lightbox>

      {app.more.length > 0 && (
        <section className="mt-16 grid gap-x-10 gap-y-6 border-t pt-10 md:mt-24 lg:grid-cols-3">
          <h2 className="text-xl font-bold leading-snug tracking-tight">
            {t.more}
          </h2>
          <dl className="grid gap-x-10 gap-y-6 text-[0.9375rem] leading-relaxed sm:grid-cols-2 lg:col-span-2">
            {app.more.map(({ title, body }) => (
              <div key={title.en}>
                <dt className="font-semibold">{title[lang]}</dt>
                <dd className="text-muted-foreground">{body[lang]}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {requirements.length > 0 && (
        <section className="mt-16 grid gap-x-10 gap-y-5 border-t pt-10 md:mt-24 lg:grid-cols-3">
          <h2 className="text-xl font-bold leading-snug tracking-tight">
            {t.requirements}
          </h2>
          <dl className="space-y-3 text-[0.9375rem] leading-relaxed lg:col-span-2">
            {requirements.map(({ label, values }) => (
              <div
                key={label}
                className="grid grid-cols-[7rem_1fr] gap-x-6 gap-y-1 sm:grid-cols-[11rem_1fr]"
              >
                <dt className="text-muted-foreground">{label}</dt>
                {values.map((value) => (
                  <dd key={value} className="col-start-2">
                    {value}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="mt-16 flex flex-wrap justify-center gap-3 md:mt-20">
        {helps[app.slug] && (
          <Button asChild variant="outline" size="lg">
            <Link href={helpPath(app.slug)}>{t.help(name)}</Link>
          </Button>
        )}
        <Button asChild variant="outline" size="lg">
          <Link href={supportPath(app.slug)}>{t.support(name)}</Link>
        </Button>
      </div>
    </article>
  );
}
