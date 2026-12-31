import { Github, Rss, BookOpen } from "lucide-react";
import { LucideIcon } from "lucide-react";

export interface Link {
  id: string;
  url: string;
  icon?: LucideIcon;
  iconSrc?: string;
  label: string;
  ariaLabel: string;
  /** 영어 페이지에서 쓰는 이름 */
  en: { label: string; ariaLabel: string };
}

export const links: Link[] = [
  {
    id: "blog",
    url: "https://blog.wooncloud.com",
    icon: Rss,
    label: "블로그 (blog)",
    ariaLabel: "운구름의 개발 블로그로 이동",
    en: { label: "Blog", ariaLabel: "Go to the wooncloud development blog" },
  },
  {
    id: "github",
    url: "https://github.com/wooncloud",
    icon: Github,
    label: "깃허브 (github)",
    ariaLabel: "운구름의 GitHub 프로필로 이동",
    en: { label: "GitHub", ariaLabel: "Go to the wooncloud GitHub profile" },
  },
  {
    id: "linkedin",
    url: "https://www.linkedin.com/in/wooncloud/",
    iconSrc: "/resources/linkedin.svg",
    label: "링크드인 (linkedin)",
    ariaLabel: "운구름의 LinkedIn 프로필로 이동",
    en: {
      label: "LinkedIn",
      ariaLabel: "Go to the wooncloud LinkedIn profile",
    },
  },
  {
    id: "tistory",
    url: "https://wooncloud.tistory.com",
    icon: BookOpen,
    label: "티스토리 (tistory)",
    ariaLabel: "운구름의 티스토리 블로그로 이동",
    en: { label: "Tistory", ariaLabel: "Go to the wooncloud Tistory blog" },
  },
];
