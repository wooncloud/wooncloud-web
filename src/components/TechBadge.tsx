import Image from "next/image";
import { techLookup, normalizeTechKey } from "@/lib/data/skills";
import { cn, getContrastTextColor } from "@/lib/utils";

/** 로고는 제 색 바탕 위에 놓아 라이트와 다크에서 똑같이 보인다 */
export default function TechBadge({ name }: { name: string }) {
  const tech = techLookup.get(normalizeTechKey(name));
  return (
    <span className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md border bg-card px-2 text-xs font-medium text-card-foreground">
      {tech?.imageUrl && (
        <span
          className="flex h-4 w-4 items-center justify-center rounded-[3px] ring-1 ring-foreground/10"
          style={{ backgroundColor: tech.color }}
        >
          <Image
            src={tech.imageUrl}
            alt=""
            width={12}
            height={12}
            className={cn(
              "h-3 w-3 object-contain",
              getContrastTextColor(tech.color) === "#ffffff" &&
                "brightness-0 invert",
            )}
          />
        </span>
      )}
      {name}
    </span>
  );
}
