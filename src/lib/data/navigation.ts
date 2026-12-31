import type { Localized } from "@/lib/i18n";

export interface NavSection {
  id: string;
  label: string;
}

export const navSections: NavSection[] = [
  { id: "about-me", label: "About Me" },
  { id: "skill-stack", label: "Skill Stack" },
  { id: "experience", label: "Experience" },
  { id: "project", label: "Project" },
  { id: "activities", label: "Activities" },
];

interface SiteNavItem {
  href: string;
  label: Localized;
  external?: boolean;
}

/** 모든 페이지 맨 위에 놓는 길. 이력서로 들어온 사람도 여기서 포트폴리오를 찾는다 */
export const siteNav: SiteNavItem[] = [
  { href: "/apps", label: { ko: "앱", en: "Apps" } },
  { href: "/portfolio", label: { ko: "포트폴리오", en: "Portfolio" } },
  {
    href: "https://blog.wooncloud.com",
    label: { ko: "블로그", en: "Blog" },
    external: true,
  },
  { href: "/support", label: { ko: "문의", en: "Support" } },
];
