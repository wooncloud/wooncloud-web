import type { Metadata } from "next";
import Link from "@/components/LangLink";
import AppStrip from "@/components/apps/AppStrip";
import AppWindow from "@/components/apps/AppWindow";
import JsonLd from "@/components/site/JsonLd";
import { Button } from "@/components/ui/button";
import { BLOG_POSTS_URL, getRecentPosts } from "@/lib/blog";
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
    title: "운구름이 만드는 맥 앱",
    lead: "음악, 만화, 영상, Git, 노트를 다루는 macOS 앱을 만들어 하나씩 내놓습니다.",
    career: ["경력과 프로젝트는 ", "포트폴리오", "에 있습니다."],
    apps: "앱",
    soon: "아직 내려받을 수 있는 앱은 없습니다. 완성되는 앱부터 이곳에 올립니다.",
    more: (name: string) => `${name} 살펴보기`,
    blog: "블로그",
    allPosts: "전체 글 보기",
    newTab: "새 탭",
    support: "문의",
    supportLead:
      "앱을 쓰다 막힌 곳, 버그, 있었으면 하는 기능을 보내 주세요. 답은 이메일로 드립니다.",
    supportButton: "문의 보내기",
  },
  en: {
    person: "wooncloud",
    title: "Mac apps by wooncloud",
    lead: "Apps for music, comics, video, Git and notes, released one at a time.",
    career: ["My work history and projects are in the ", "portfolio", "."],
    apps: "Apps",
    soon: "Nothing is ready to download yet. Each app will be posted here as it’s finished.",
    more: (name: string) => `More about ${name}`,
    blog: "Blog",
    allPosts: "Read the blog in Korean",
    newTab: "new tab",
    support: "Support",
    supportLead:
      "Stuck on something, found a bug, or want a feature? Send a message and I’ll reply by email.",
    supportButton: "Send a message",
  },
};

export default async function HomePage({ params }: LangProps) {
  const { lang } = await params;
  const t = text[lang];
  const [main] = apps;
  // 블로그 글은 한국어뿐이라 영어 홈에는 목록을 놓지 않고 그렇다고 알린다
  const posts = lang === "ko" ? await getRecentPosts(4) : [];

  return (
    <>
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

      <div className="wrap pt-8 sm:pt-12">
        <h1 className="text-[clamp(2.5rem,7.2vw,5rem)] font-extrabold leading-[1.12] tracking-[-0.03em]">
          {t.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-12 gap-y-2 text-muted-foreground sm:mt-5">
          <p className="max-w-[40rem] text-lg leading-relaxed sm:text-xl sm:leading-relaxed">
            {t.lead}
          </p>
          <p>
            {t.career[0]}
            <Link
              href="/portfolio"
              className="rounded-sm font-semibold text-foreground underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
            >
              {t.career[1]}
            </Link>
            {t.career[2]}
          </p>
        </div>
      </div>

      <section
        aria-label={t.apps}
        className="mx-auto max-w-[76rem] pt-8 sm:px-6 lg:pt-10"
      >
        <AppStrip apps={apps} lang={lang} className="strip-open" />
        {apps.every((app) => app.status === "soon") && (
          <p className="px-4 pt-5 text-muted-foreground sm:px-0">{t.soon}</p>
        )}
      </section>

      <section className="wrap pt-20 sm:pt-28" aria-labelledby="main-app">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div className="max-w-[44rem]">
            <h2
              id="main-app"
              className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl"
            >
              {main.name[lang]}
            </h2>
            <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
              {main.summary[lang]}
            </p>
          </div>
          <Button asChild size="lg">
            <Link href={appPath(main.slug)}>{t.more(main.name[lang])}</Link>
          </Button>
        </div>
        <div className="mt-10">
          <AppWindow
            screen={main.screens[0]}
            lang={lang}
            sizes="(min-width: 1216px) 1168px, 100vw"
          />
        </div>
      </section>

      <div className="wrap grid gap-x-20 gap-y-16 pt-20 sm:pt-28 md:grid-cols-[3fr_2fr]">
        <section className="md:order-last">
          <h2 className="text-2xl font-extrabold tracking-tight">
            {t.support}
          </h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            {t.supportLead}
          </p>
          <Button asChild size="lg" variant="outline" className="mt-5">
            <Link href="/support">{t.supportButton}</Link>
          </Button>
        </section>
        <section>
          <h2 className="text-2xl font-extrabold tracking-tight">{t.blog}</h2>
          {posts.length > 0 && (
            <ul className="mt-2">
              {posts.map((post) => (
                <li key={post.url}>
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener"
                    className="flex items-baseline justify-between gap-6 rounded-md py-2.5 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>
                      {post.title}
                      <span className="sr-only"> ({t.newTab})</span>
                    </span>
                    <time
                      dateTime={post.date.replaceAll(".", "-")}
                      className="shrink-0 text-sm tabular-nums text-muted-foreground"
                    >
                      {post.date}
                    </time>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {lang === "en" && (
            <p className="mt-3 leading-relaxed text-muted-foreground">
              I write about development, in Korean only for now.
            </p>
          )}
          <a
            href={BLOG_POSTS_URL}
            target="_blank"
            rel="noopener"
            hrefLang="ko"
            className="mt-1 inline-flex h-11 items-center rounded-md font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t.allPosts}
            <span className="sr-only"> ({t.newTab})</span>
          </a>
        </section>
      </div>
    </>
  );
}
