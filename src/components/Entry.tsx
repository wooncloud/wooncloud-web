import Link from "@/components/LangLink";

interface EntryProps {
  title: string;
  /** 제목의 단계. 앞에 묶음 제목(h3)이 있으면 h4 */
  as?: "h3" | "h4";
  href?: string;
  subtitle?: string;
  date: string;
  /** 화면에는 안 보이고 화면 낭독기가 날짜 앞에 읽는 말 */
  dateLabel: string;
  description?: string;
  tags?: string[];
}

/** 경력, 프로젝트, 자격증, 학력을 적는 한 줄. href 가 있으면 줄 전체가 링크다 */
export default function Entry({
  title,
  as: Heading = "h3",
  href,
  subtitle,
  date,
  dateLabel,
  description,
  tags,
}: EntryProps) {
  return (
    <li
      className={
        href &&
        "relative -mx-3 rounded-lg px-3 transition-colors hover:bg-muted/60"
      }
    >
      <div className="py-4">
        <div className="flex flex-col gap-x-6 gap-y-0.5 sm:flex-row sm:items-baseline sm:justify-between">
          <Heading className="text-balance text-lg font-semibold leading-snug">
            {href ? (
              <Link
                href={href}
                className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
              >
                {title}
              </Link>
            ) : (
              title
            )}
          </Heading>
          <p className="shrink-0 text-sm tabular-nums text-muted-foreground">
            <span className="sr-only">{dateLabel} </span>
            {date}
          </p>
        </div>
        {subtitle && <p className="mt-0.5 font-medium">{subtitle}</p>}
        {description && (
          <p className="mt-1.5 max-w-[68ch] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
        {tags && (
          <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-sm">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
