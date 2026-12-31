import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "@/components/LangLink";
import RichText from "@/components/RichText";
import Section from "@/components/Section";
import { buttonVariants } from "@/components/ui/button";
import { pick, type CaseSection, type Line } from "@/lib/caseStudy";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface CaseHeaderProps {
  lang: Lang;
  title: string;
  /** 돌아갈 자리. 포트폴리오에서 이 페이지로 이어진 묶음 */
  back: "project" | "experience";
  children: React.ReactNode;
}

/** 경력과 프로젝트 페이지의 머리말 */
export function CaseHeader({ lang, title, back, children }: CaseHeaderProps) {
  return (
    <header className="pb-8 pt-4 sm:pb-10 sm:pt-8">
      <Link
        href={`/portfolio#${back}`}
        className="-ml-2 inline-flex h-11 items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {{ ko: "포트폴리오", en: "Portfolio" }[lang]}
      </Link>
      <h1 className="mt-3 max-w-3xl text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl sm:leading-tight">
        {title}
      </h1>
      {children}
    </header>
  );
}

export function Paragraph({ line, lang }: { line: Line; lang: Lang }) {
  return (
    <p className="max-w-[68ch] leading-relaxed text-foreground/80">
      <RichText>{line[lang]}</RichText>
    </p>
  );
}

interface CaseSectionsProps {
  lang: Lang;
  sections: CaseSection[];
}

export function CaseSections({ lang, sections }: CaseSectionsProps) {
  return sections.map(({ title, body, links }, i) => (
    <Section key={title.en} id={`section-${i + 1}`} title={title[lang]}>
      {body && (
        <div className="space-y-4">
          {body.map((block, j) =>
            Array.isArray(block) ? (
              <ul
                key={j}
                className="max-w-[68ch] list-disc space-y-2.5 pl-5 leading-relaxed text-foreground/80 marker:text-muted-foreground"
              >
                {block.map((line) => (
                  <li key={line.en}>
                    <RichText>{line[lang]}</RichText>
                    {line.note && (
                      <span className="block text-sm tabular-nums text-muted-foreground">
                        {pick(line.note, lang)}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <Paragraph key={j} line={block} lang={lang} />
            ),
          )}
        </div>
      )}
      {links && (
        <ul className="flex flex-wrap gap-2">
          {links.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "px-4",
                )}
              >
                {pick(label, lang)}
                <span className="sr-only">
                  {{ ko: "(새 탭)", en: "(new tab)" }[lang]}
                </span>
                <ArrowUpRight
                  className="text-muted-foreground"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
    </Section>
  ));
}
