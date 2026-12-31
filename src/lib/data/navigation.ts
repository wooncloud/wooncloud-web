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

/** 모든 페이지 맨 위에 놓는 길. 이력서로 들어온 사람도 여기서 포트폴리오를 찾는다 */
export const siteNav = [
  { href: "/apps", label: "앱" },
  { href: "/portfolio", label: "포트폴리오" },
  { href: "https://blog.wooncloud.com", label: "블로그", external: true },
  { href: "/support", label: "문의" },
];
