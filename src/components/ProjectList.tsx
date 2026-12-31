import Entry from "@/components/Entry";
import { pick } from "@/lib/caseStudy";
import type { Project } from "@/lib/data/projects";
import type { Lang } from "@/lib/i18n";

interface ProjectListProps {
  lang: Lang;
  projects: Project[];
  as?: "h3" | "h4";
}

export default function ProjectList({ lang, projects, as }: ProjectListProps) {
  return (
    <ul className="-my-4">
      {projects.map((project) => (
        <Entry
          key={project.id}
          as={as}
          href={project.path}
          title={pick(project.title, lang)}
          date={pick(project.period, lang)}
          dateLabel={{ ko: "기간", en: "Period" }[lang]}
          description={pick(project.description, lang)}
          tags={project.tags}
        />
      ))}
    </ul>
  );
}
