import Image from "next/image";
import { CaseHeader, CaseSections, Paragraph } from "@/components/CaseStudy";
import ProjectList from "@/components/ProjectList";
import Section from "@/components/Section";
import { pick, type ExperienceCase } from "@/lib/caseStudy";
import { projects } from "@/lib/data/projects";
import type { Lang } from "@/lib/i18n";

interface ExperiencePageShellProps {
  lang: Lang;
  experience: ExperienceCase;
}

export default function ExperiencePageShell({
  lang,
  experience: {
    title,
    role,
    period,
    logos,
    intro,
    image,
    sections,
    projects: related,
  },
}: ExperiencePageShellProps) {
  const items = related.items.flatMap(({ id, ...text }) =>
    projects
      .filter((project) => project.id === id)
      .map((project) => ({
        ...project,
        title: text.title ?? project.title,
        description: text.description ?? project.description,
      })),
  );

  return (
    <article>
      <CaseHeader lang={lang} title={pick(title, lang)} back="experience">
        <p className="mt-3 text-lg font-semibold">{role[lang]}</p>
        <p className="mt-0.5 tabular-nums text-muted-foreground">
          {pick(period, lang)}
        </p>
        {/* 로고의 글자가 검거나 바탕이 희어서 다크에서도 밝은 판 위에 놓는다 */}
        <ul className="mt-6 flex flex-wrap gap-3">
          {logos.map(({ src, alt }) => (
            <li
              key={src.src}
              className="isolate flex h-16 items-center rounded-lg border bg-background px-5 dark:bg-foreground"
            >
              <Image
                src={src}
                alt={pick(alt, lang)}
                sizes="320px"
                className="h-8 w-auto mix-blend-multiply"
              />
            </li>
          ))}
        </ul>
        <div className="mt-6 space-y-4">
          {intro.map((line) => (
            <Paragraph key={line.en} line={line} lang={lang} />
          ))}
        </div>
      </CaseHeader>
      {image && (
        <Image
          src={image.src}
          alt={pick(image.alt, lang)}
          sizes="(min-width: 1024px) 976px, 100vw"
          className="mb-10 h-auto w-full max-w-[61rem] rounded-lg border bg-muted md:mb-14"
        />
      )}
      <CaseSections lang={lang} sections={sections} />
      <Section id="projects" title={related.title[lang]}>
        <ProjectList lang={lang} projects={items} />
      </Section>
    </article>
  );
}
