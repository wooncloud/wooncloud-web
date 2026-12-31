import Link from "@/components/LangLink";
import { pick, type Text } from "@/lib/caseStudy";
import type { Place } from "@/lib/data/experiences";
import { projects } from "@/lib/data/projects";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** "2021.10.12 - 현재" 를 연도 소수로 읽는다. 시작을 모르면("~ 2026.04") start 가 없다 */
function readPeriod(period: Text, now: number) {
  const text = pick(period, "ko");
  const [first, second] = [
    ...text.matchAll(/(\d{4})\.(\d{2})(?:\.(\d{2}))?/g),
  ].map(([, year, month, day]) => ({
    from: +year + (+month - 1) / 12 + (day ? +day - 1 : 0) / 365,
    to: +year + (+month - 1) / 12 + (day ? +day : 30) / 365,
  }));
  return text.startsWith("~")
    ? { end: first.to }
    : { start: first.from, end: second ? second.to : now };
}

interface RowProps {
  title: string;
  period: Text;
  href?: string;
  lang: Lang;
  place?: boolean;
  scale: { from: number; to: number };
}

function Row({ title, period, href, lang, place, scale }: RowProps) {
  const { start, end } = readPeriod(period, scale.to);
  const at = (year: number) =>
    ((year - scale.from) / (scale.to - scale.from)) * 100;
  // 시작을 모르는 일은 왼쪽이 흐려지는 막대로 그린다
  const left = at(start ?? end - 0.5);
  const content = (
    <>
      {/* relative 가 없으면 잘린 제목 뒤의 sr-only 글자가 화면을 옆으로 넓힌다 */}
      <span
        className={cn(
          "relative truncate text-sm",
          place
            ? "font-semibold"
            : "text-muted-foreground group-hover:text-foreground md:pl-4",
        )}
      >
        {title}
        <span className="sr-only">, {pick(period, lang)}</span>
      </span>
      <span className="relative h-1.5 md:h-2.5" aria-hidden="true">
        <span
          className={cn(
            "absolute inset-y-0 min-w-1.5 rounded-sm",
            place
              ? "bg-muted-foreground/30"
              : start
                ? "bg-primary"
                : "bg-gradient-to-r from-transparent to-primary",
          )}
          style={{ left: `${left}%`, right: `${100 - at(end)}%` }}
        />
      </span>
    </>
  );
  const className =
    "grid gap-x-6 gap-y-0.5 py-2 md:h-7 md:grid-cols-[21rem_minmax(0,1fr)] md:items-center md:py-0 lg:grid-cols-[24rem_minmax(0,1fr)] [@media(pointer:coarse)]:md:h-11";
  return href ? (
    <Link
      href={href}
      className={cn(
        className,
        "group rounded-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      )}
    >
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

/** 모든 프로젝트를 일한 곳별로 묶어 한눈에 보이는 간트차트 */
export default function ProjectTimeline({ lang }: { lang: Lang }) {
  const now = new Date();
  const places = [...new Set<Place>(projects.map(({ place }) => place))];
  const scale = {
    from: Math.min(...places.map((p) => readPeriod(p.period, 0).start!)),
    to: now.getFullYear() + (now.getMonth() + 1) / 12,
  };
  // 오른쪽 끝에 걸린 해는 숫자가 밖으로 넘치므로 뺀다
  const years = Array.from(
    { length: Math.ceil(scale.to - 0.5) - Math.ceil(scale.from) },
    (_, i) => Math.ceil(scale.from) + i,
  );

  return (
    <nav
      aria-label={{ ko: "프로젝트 연표", en: "Project timeline" }[lang]}
      className="relative pb-12 pt-6 md:pb-16"
    >
      {/* 해마다 긋는 세로줄 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 right-0 bottom-12 md:bottom-16 md:left-[22.5rem] lg:left-[25.5rem]"
      >
        {years.map((year) => (
          <span
            key={year}
            className="absolute inset-y-0 border-l pl-1 text-[0.6875rem] leading-none tabular-nums text-muted-foreground"
            style={{
              left: `${((year - scale.from) / (scale.to - scale.from)) * 100}%`,
            }}
          >
            {year}
          </span>
        ))}
      </div>
      <ul className="relative space-y-3">
        {places.map((place) => (
          <li key={pick(place.name, lang)}>
            <Row
              place
              lang={lang}
              scale={scale}
              title={pick(place.name, lang)}
              period={place.period}
              href={place.path}
            />
            <ul>
              {projects
                .filter((project) => project.place === place)
                .map((project) => (
                  <li key={project.id}>
                    <Row
                      lang={lang}
                      scale={scale}
                      title={pick(project.title, lang)}
                      period={project.period}
                      href={project.path}
                    />
                  </li>
                ))}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}
