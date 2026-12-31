import Image from "next/image";
import { CaseHeader, CaseSections } from "@/components/CaseStudy";
import ImageCarousel from "@/components/ImageCarousel";
import Link from "@/components/LangLink";
import TechBadge from "@/components/TechBadge";
import { pick, type ProjectCase } from "@/lib/caseStudy";
import { projects, type Project } from "@/lib/data/projects";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface ProjectPageShellProps {
  lang: Lang;
  project: ProjectCase;
}

export default function ProjectPageShell({
  lang,
  project,
}: ProjectPageShellProps) {
  const index = projects.findIndex(({ id }) => id === project.id);
  const listed = projects[index];
  const { place } = listed;
  const title = pick(project.title ?? listed.title, lang);
  const company = pick(project.company ?? place.name, lang);
  const { video } = project;
  const images = (project.images ?? []).map(({ src, alt }) => ({
    src,
    alt: pick(alt, lang),
  }));

  return (
    <article>
      <CaseHeader lang={lang} title={title} back="project">
        <div className="mt-3 flex flex-col gap-x-6 gap-y-1 text-muted-foreground sm:flex-row">
          <p className="shrink-0 tabular-nums">{pick(listed.period, lang)}</p>
          <p>
            {place.path ? (
              <Link
                href={place.path}
                className="rounded-sm underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {company}
              </Link>
            ) : (
              company
            )}
          </p>
        </div>
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {(project.tags ?? listed.tags).map((tag) => (
            <li key={tag}>
              <TechBadge name={tag} />
            </li>
          ))}
        </ul>
      </CaseHeader>

      {(video || images.length > 0) && (
        <div className="max-w-[61rem] space-y-6 pb-10 md:pb-14">
          {video && (
            <iframe
              className="aspect-video w-full rounded-lg border bg-muted"
              src={video}
              title={`${title} (YouTube)`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
          {images.length > 1 ? (
            <ImageCarousel images={images} />
          ) : (
            images.map(({ src, alt }) => (
              <Image
                key={src.src}
                src={src}
                alt={alt}
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 976px, 100vw"
                className="h-auto w-full rounded-lg border bg-muted"
              />
            ))
          )}
        </div>
      )}

      <CaseSections lang={lang} sections={project.sections} />

      <nav
        aria-label={{ ko: "다른 프로젝트", en: "Other projects" }[lang]}
        className="grid gap-x-6 border-t py-6 sm:grid-cols-2"
      >
        <Neighbor
          label={{ ko: "이전", en: "Previous" }[lang]}
          project={projects[index - 1]}
          lang={lang}
        />
        <Neighbor
          label={{ ko: "다음", en: "Next" }[lang]}
          project={projects[index + 1]}
          lang={lang}
          className="sm:col-start-2 sm:items-end sm:text-right"
        />
      </nav>
    </article>
  );
}

interface NeighborProps {
  label: string;
  project?: Project;
  lang: Lang;
  className?: string;
}

function Neighbor({ label, project, lang, className }: NeighborProps) {
  if (!project) return null;
  return (
    <Link
      href={project.path}
      className={cn(
        "-mx-3 flex flex-col rounded-lg px-3 py-3 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-balance font-semibold">
        {pick(project.title, lang)}
      </span>
    </Link>
  );
}
