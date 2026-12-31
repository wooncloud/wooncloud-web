import { ArrowUpRight } from "lucide-react";
import { BLOG_POSTS_URL, type BlogPost } from "@/lib/blog";
import type { Lang } from "@/lib/i18n";

interface BlogPostsProps {
  lang: Lang;
  posts: BlogPost[];
}

// 외부 블로그 링크: 새 탭으로 열되 noreferrer 는 빼서 블로그 방문 통계에 유입 경로가 남게 한다.
export default function BlogPosts({ lang, posts }: BlogPostsProps) {
  return (
    <>
      {lang === "en" && (
        <p className="mb-2 text-muted-foreground">
          The blog is written in Korean.
        </p>
      )}
      <ul className="-my-2.5">
        {posts.map((post) => (
          <li key={post.url}>
            <a
              href={post.url}
              target="_blank"
              rel="noopener"
              lang="ko"
              hrefLang="ko"
              className="flex flex-col gap-x-6 rounded-md py-2.5 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-baseline sm:justify-between"
            >
              <span className="font-medium">{post.title}</span>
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
        className="mt-4 inline-flex h-11 items-center gap-1 rounded-md text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {{ ko: "전체 글 보기", en: "All posts" }[lang]}
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </>
  );
}
