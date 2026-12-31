import type { Metadata } from "next";
import type { StaticImageData } from "next/image";
import type { Lang, Localized } from "@/lib/i18n";
import { generatePageMetadata } from "@/lib/metadata";

/** 화면에 놓는 글. 두 언어가 같으면 글자 하나만 적는다 */
export type Text = string | Localized;

export const pick = (text: Text, lang: Lang): string =>
  typeof text === "string" ? text : text[lang];

/** 문단이나 목록의 한 줄. **굵게** 를 쓸 수 있고, note 는 아래에 작게 붙는다 */
export type Line = Localized & { note?: Text };

export interface CaseSection {
  title: Localized;
  /** 한 줄이면 문단, 배열이면 목록 */
  body?: (Line | Line[])[];
  links?: { label: Text; href: string }[];
}

export interface CaseImage {
  src: StaticImageData;
  alt: Text;
}

export interface CaseMeta {
  title: Text;
  description: Localized;
  keywords: Localized<string[]>;
}

/** src/lib/data/projects.ts 의 프로젝트 하나를 자세히 적은 페이지 */
export interface ProjectCase {
  id: string;
  meta: CaseMeta;
  /** 목록과 다르게 적을 때만 쓴다 */
  title?: Text;
  tags?: string[];
  /** 없으면 프로젝트를 한 곳의 이름을 쓴다 */
  company?: Localized;
  /** YouTube 영상 주소 */
  video?: string;
  images?: CaseImage[];
  sections: CaseSection[];
}

/** src/lib/data/experiences.ts 의 경력 하나를 자세히 적은 페이지 */
export interface ExperienceCase {
  path: string;
  meta: CaseMeta;
  title: Text;
  role: Localized;
  period: Text;
  logos: CaseImage[];
  intro: Line[];
  image?: CaseImage;
  sections: CaseSection[];
  projects: {
    title: Localized;
    /** title 과 description 은 목록과 다르게 적을 때만 쓴다 */
    items: { id: string; title?: Localized; description?: Localized }[];
  };
}

export const caseMetadata = (
  { title, description, keywords }: CaseMeta,
  path: string,
  lang: Lang,
): Metadata =>
  generatePageMetadata({
    lang,
    title: pick(title, lang),
    description: description[lang],
    keywords: keywords[lang],
    path,
  });
