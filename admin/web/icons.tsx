import { apps, appName, GENERAL } from "../shared/apps.ts";

const icons = {
  alert: "M12 4 2.8 20h18.4zM12 10v4.5M12 17.3v.1",
  shield: "M12 3l8 3v6c0 4.5-3.4 7.7-8 9-4.6-1.3-8-4.5-8-9V6z",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v5M12 7.9v.1",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  chart: "M4 4v16h16M8 14l4-5 3 3 5-6",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5",
  device: "M3 5h18v11H3zM9 20h6M12 16v4",
  refresh: "M20 11a8 8 0 1 0-2 6M20 5v6h-6",
  close: "M6 6l12 12M18 6 6 18",
  back: "M15 5l-7 7 7 7",
  down: "M6 9l6 6 6-6",
  check: "M5 12.5 10 17.5 19.5 7",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3.5 2",
  note: "M5 4h14v11l-5 5H5zM14 20v-5h5M9 9h6M9 13h3",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M16 16l5 5",
  out: "M14 5h5v5M19 5l-9 9M17 14v5H5V7h5",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  leave: "M10 4H5v16h5M9 12h11M16 8l4 4-4 4",
};
export type IconName = keyof typeof icons;

export const Icon = ({ name, size = 18 }: { name: IconName; size?: number }) => (
  <svg class="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d={icons[name]} />
  </svg>
);

/** 운구름 로고. 글자색을 따라간다 */
export const Cloud = ({ width }: { width: number }) => (
  <svg class="icon" width={width} height={width * 0.7} viewBox="30 92 400 276" aria-hidden="true">
    <path
      style={{ strokeWidth: 28 }}
      d="M251 248A71.5 71.5 0 1 0 136 198A71 71 0 1 0 127 340H316M300 231A62 62 0 1 1 346 340"
    />
  </svg>
);

/** 앱을 아이콘으로만 보일 때 쓴다. 이름은 스크린 리더와 가리켰을 때 나온다 */
export function AppIcon({ slug, named = true }: { slug: string; named?: boolean }) {
  const name = named ? appName(slug) : "";
  if (apps.some((app) => app.slug === slug))
    return <img class="app-icon" src={`/icons/${slug}.webp`} width={24} height={24} alt={name} title={name || undefined} />;
  return (
    <span class="app-icon is-plain" title={name || undefined}>
      {slug === GENERAL ? <Cloud width={22} /> : <span aria-hidden="true">{slug.slice(0, 1).toUpperCase()}</span>}
      <span class="sr-only">{name}</span>
    </span>
  );
}
