import { skillsByCategory, skillCategories } from "@/lib/data/skills";
import TechBadge from "@/components/TechBadge";

export default function SkillStack() {
  return (
    <dl className="space-y-6">
      {skillCategories.map((category) => (
        <div
          key={category}
          className="grid gap-x-6 gap-y-2 sm:grid-cols-[8.5rem_minmax(0,1fr)]"
        >
          <dt className="text-sm font-semibold leading-7">{category}</dt>
          <dd className="flex flex-wrap gap-1.5">
            {skillsByCategory[category].map((skill) => (
              <TechBadge key={skill.id} name={skill.name} />
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
