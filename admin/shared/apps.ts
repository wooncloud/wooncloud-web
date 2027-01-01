/**
 * 어드민이 아는 앱. 사이트의 src/lib/data/apps.ts 와 slug 를 맞춘다.
 * 여기에 없는 앱의 기록도 버리지 않고 slug 그대로 보여 준다.
 */
export interface AdminApp {
  slug: string;
  name: string;
  /** 설치 파일을 올리는 공개 저장소. 있으면 파일별 다운로드 수도 보여 준다 */
  releases?: string;
  /** 브라우저에서 바로 하는 게임. 다운로드 대신 연 것을 세고, 버전과 쓰는 기기는 없다 */
  web?: true;
}

export const apps: AdminApp[] = [
  {
    slug: "sorifold",
    name: "Sorifold",
    releases: "wooncloud/sorifold-releases",
  },
  { slug: "nemokan", name: "네모칸" },
  { slug: "clipmate", name: "clipmate" },
  { slug: "commitfold", name: "Commitfold" },
  { slug: "nabifold", name: "Nabifold" },
  { slug: "proxy", name: "PROXY", web: true },
  { slug: "ddengkun-world", name: "뗑컨월드", web: true },
];

/** 앱과 무관한 문의에 쓰는 값 */
export const GENERAL = "general";

export const isWeb = (slug: string) => apps.some((app) => app.slug === slug && app.web);

export const appName = (slug: string) =>
  slug === GENERAL
    ? "앱과 무관"
    : (apps.find((app) => app.slug === slug)?.name ?? slug);
