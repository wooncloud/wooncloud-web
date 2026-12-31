import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/LangLink";
import { ArrowUpRight } from "lucide-react";
import AppAction from "@/components/apps/AppAction";
import AppList from "@/components/apps/AppList";
import FoldedScreen from "@/components/apps/FoldedScreen";
import JsonLd from "@/components/site/JsonLd";
import { Button } from "@/components/ui/button";
import { BLOG_POSTS_URL, getRecentPosts } from "@/lib/blog";
import { appPath, apps } from "@/lib/data/apps";
import { langPath, type LangProps } from "@/lib/i18n";
import { languageAlternates, SITE_URL } from "@/lib/metadata";

export function generateMetadata({ params }: LangProps): Metadata {
  return {
    alternates: {
      canonical: langPath(params.lang, "/"),
      languages: languageAlternates("/"),
    },
  };
}

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "운구름",
  alternateName: "wooncloud",
  url: SITE_URL,
  inLanguage: "ko",
  author: { "@type": "Person", name: "운구름", url: `${SITE_URL}/portfolio` },
};

export default async function HomePage() {
  const [main, ...others] = apps;
  const posts = await getRecentPosts(4);

  return (
    <>
      <JsonLd data={structuredData} />

      <section className="mx-auto grid max-w-5xl items-end gap-x-12 gap-y-6 px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-16 md:grid-cols-[1fr_auto]">
        <div className="[word-break:keep-all]">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl sm:leading-tight">
            운구름이 만드는 맥 앱
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
            음악, 만화, 영상, Git, 노트를 다루는 macOS 앱을 만들어 하나씩
            내놓습니다.
          </p>
        </div>
        <div className="md:text-right">
          <p className="text-sm text-muted-foreground">
            경력과 프로젝트를 보러 오셨다면
          </p>
          <Button asChild variant="outline" size="lg" className="mt-2">
            <Link href="/portfolio">포트폴리오 보기</Link>
          </Button>
        </div>
      </section>

      <section aria-labelledby="main-app">
        <FoldedScreen screen={main.screens[0]}>
          <div className="mb-8 flex flex-col gap-x-10 gap-y-6 sm:mb-10 md:flex-row md:items-end md:justify-between">
            <div className="[word-break:keep-all]">
              <Image
                src={main.icon}
                alt=""
                width={80}
                height={80}
                priority
                className="h-16 w-16 rounded-[23%] ring-1 ring-white/20 sm:h-20 sm:w-20"
              />
              <h2
                id="main-app"
                className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
              >
                {main.name}
              </h2>
              <p className="mt-2 max-w-xl text-lg leading-relaxed text-white/80">
                {main.tagline}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <AppAction app={main} variant="secondary" />
              <Button
                asChild
                size="lg"
                variant={main.status === "released" ? "outline" : "secondary"}
                className={
                  main.status === "released"
                    ? "border-white/40 bg-transparent"
                    : undefined
                }
              >
                <Link href={appPath(main.slug)}>{main.name} 살펴보기</Link>
              </Button>
            </div>
          </div>
        </FoldedScreen>
      </section>

      <section className="mx-auto max-w-5xl px-4 pt-14 sm:px-6 sm:pt-20">
        <h2 className="mb-4 text-2xl font-bold tracking-tight">다른 앱</h2>
        <AppList apps={others} />
      </section>

      <div className="mx-auto grid max-w-5xl gap-x-16 gap-y-14 px-4 pt-14 sm:px-6 sm:pt-20 md:grid-cols-[3fr_2fr]">
        {posts.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold tracking-tight">블로그</h2>
            <ul className="mt-4">
              {posts.map((post) => (
                <li key={post.url}>
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener"
                    className="flex items-baseline justify-between gap-6 rounded-md py-2.5 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="[word-break:keep-all]">{post.title}</span>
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
            <a
              href={BLOG_POSTS_URL}
              target="_blank"
              rel="noopener"
              className="mt-2 inline-flex h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              전체 글 보기
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </section>
        )}
        <section className="[word-break:keep-all]">
          <h2 className="text-2xl font-bold tracking-tight">문의</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            앱을 쓰다 막힌 곳, 버그, 있었으면 하는 기능을 보내 주세요. 답은
            이메일로 드립니다.
          </p>
          <Button asChild size="lg" className="mt-5">
            <Link href="/support">문의 보내기</Link>
          </Button>
        </section>
      </div>
    </>
  );
}
