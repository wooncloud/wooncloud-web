import { notFound } from "next/navigation";
import AppShot from "@/components/apps/AppShot";
import CopyLine from "@/components/apps/CopyLine";
import Link from "@/components/LangLink";
import RichText from "@/components/RichText";
import { getApp, helpPath, localImage, supportPath } from "@/lib/data/apps";
import { helps, LINK, type HelpBlock } from "@/lib/data/help";
import type { Lang } from "@/lib/i18n";
import { generatePageMetadata } from "@/lib/metadata";

interface Props {
  params: Promise<{ lang: Lang; slug: string }>;
}

const text = {
  ko: {
    title: (name: string) => `${name} 도움말`,
    description: (name: string) =>
      `${name} 설치부터 AI 연결, 첫 곡 만들기, 내보내기까지.`,
    contents: "차례",
    newTab: "새 탭",
    ask: "찾는 답이 없으면 ",
    support: "문의해 주세요",
  },
  en: {
    title: (name: string) => `${name} help`,
    description: (name: string) =>
      `Install ${name}, connect an AI, make your first song and export it.`,
    contents: "Contents",
    newTab: "new tab",
    ask: "Can’t find your answer? ",
    support: "Get in touch",
  },
};

const linkClass =
  "rounded-sm text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(helps).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params;
  const app = getApp(slug);
  if (!app) return {};
  const t = text[lang];
  return generatePageMetadata({
    lang,
    title: t.title(app.name[lang]),
    description: t.description(app.name[lang]),
    path: helpPath(slug),
    image: app.og?.[lang],
  });
}

/** 링크와 **굵게**를 알아듣는 글 */
function HelpText({ lang, children }: { lang: Lang; children: string }) {
  const parts = children.split(LINK);
  return parts.map((part, i) => {
    if (i % 3 === 0) return <RichText key={i}>{part}</RichText>;
    if (i % 3 === 2) return null;
    const href = parts[i + 1];
    if (href.startsWith("https:"))
      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener"
          className={linkClass}
        >
          {part}
          <span className="sr-only"> ({text[lang].newTab})</span>
        </a>
      );
    // 다운로드는 누른 횟수를 세는 주소라, 미리 불러오는 Link 를 쓰지 않는다
    return (
      <a
        key={i}
        href={href}
        rel={href.startsWith("/") ? "nofollow" : undefined}
        className={linkClass}
      >
        {part}
      </a>
    );
  });
}

function Block({ lang, block }: { lang: Lang; block: HelpBlock }) {
  if ("text" in block)
    return (
      <p>
        <HelpText lang={lang}>{block.text[lang]}</HelpText>
      </p>
    );
  if ("image" in block)
    return (
      <AppShot
        image={localImage(block.image, lang)}
        alt={block.image.alt[lang]}
        sizes="(min-width: 656px) 608px, 100vw"
      />
    );
  if ("copy" in block)
    return (
      <ul className="space-y-2">
        {block.copy.map((line) => (
          <li key={line.en}>
            <CopyLine lang={lang}>{line[lang]}</CopyLine>
          </li>
        ))}
      </ul>
    );

  const [List, lines, marker] =
    "steps" in block
      ? (["ol", block.steps, "list-decimal marker:tabular-nums"] as const)
      : (["ul", block.list, "list-disc"] as const);
  return (
    <List className={`${marker} space-y-1.5 pl-5`}>
      {lines.map((line) => (
        <li key={line.en}>
          <HelpText lang={lang}>{line[lang]}</HelpText>
        </li>
      ))}
    </List>
  );
}

function Body({ lang, blocks }: { lang: Lang; blocks: HelpBlock[] }) {
  return (
    blocks.length > 0 && (
      <div className="mt-2 space-y-3">
        {blocks.map((block, i) => (
          <Block key={i} lang={lang} block={block} />
        ))}
      </div>
    )
  );
}

export default async function HelpPage({ params }: Props) {
  const { lang, slug } = await params;
  const app = getApp(slug);
  const sections = helps[slug];
  if (!app || !sections) notFound();
  const t = text[lang];

  return (
    <article className="wrap max-w-[41rem] pt-10 md:pt-16 lg:max-w-[55rem]">
      <h1 className="text-[1.625rem] font-bold leading-tight tracking-[-0.03em] md:text-[2rem]">
        {t.title(app.name[lang])}
      </h1>

      <div className="mt-6 lg:mt-10 lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-x-12">
        <nav
          aria-label={t.contents}
          className="lg:sticky lg:top-8 lg:self-start"
        >
          <ul className="grid grid-cols-2 gap-x-4 lg:-mt-1.5 lg:grid-cols-1">
            {sections.map(({ id, title }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="flex min-h-11 items-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:min-h-9"
                >
                  {title[lang]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-10 space-y-14 leading-relaxed text-muted-foreground md:space-y-16 lg:mt-0">
          {sections.map(({ id, title, body, parts = [] }) => (
            <section key={id} id={id} className="scroll-mt-8">
              <h2 className="text-xl font-bold leading-snug tracking-tight text-foreground">
                {title[lang]}
              </h2>
              <Body lang={lang} blocks={body} />
              {parts.map((part) => (
                <div key={part.title.en} className="mt-6">
                  <h3 className="font-semibold text-foreground">
                    {part.title[lang]}
                  </h3>
                  <Body lang={lang} blocks={part.body} />
                </div>
              ))}
            </section>
          ))}
          <p className="border-t pt-8">
            {t.ask}
            <Link href={supportPath(slug)} className={linkClass}>
              {t.support}
            </Link>
            .
          </p>
        </div>
      </div>
    </article>
  );
}
