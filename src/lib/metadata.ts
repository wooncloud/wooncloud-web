import type { Metadata } from "next";
import { langPath, type Lang } from "@/lib/i18n";

/** wooncloud.com 은 www 로 넘어가므로 처음부터 www 를 적는다 */
export const SITE_URL = "https://www.wooncloud.com";

export const siteName: Record<Lang, string> = {
  ko: "운구름 | wooncloud",
  en: "wooncloud",
};

/** globals.css 의 --background 와 같은 색. 브라우저 창틀에 쓴다 */
export const themeColor = { light: "#ffffff", dark: "#000000" };

export const ogImage: Record<Lang, string> = {
  ko: `${SITE_URL}/og-image.png`,
  en: `${SITE_URL}/og-image-en.png`,
};

/** 같은 내용의 다른 언어 페이지. 한국어도 영어도 아니면 영어를 보인다. path 는 언어를 붙이지 않은 주소다 */
export const languageAlternates = (path: string) => ({
  ko: langPath("ko", path),
  en: langPath("en", path),
  "x-default": langPath("en", path),
});

interface PageMetadata {
  lang: Lang;
  title: string;
  description: string;
  keywords?: string[];
  /** 언어를 붙이지 않은 주소. 예: /support */
  path: string;
  /** 링크를 나눌 때 보이는 그림(1200×630). 없으면 사이트의 것 */
  image?: string;
}

export function generatePageMetadata({
  lang,
  title,
  description,
  keywords = [],
  path,
  image,
}: PageMetadata): Metadata {
  const canonical = langPath(lang, path);
  const shared = image ? `${SITE_URL}${image}` : ogImage[lang];

  return {
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    alternates: { canonical, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      url: `${SITE_URL}${canonical}`,
      title,
      description,
      siteName: siteName[lang],
      locale: lang === "ko" ? "ko_KR" : "en_US",
      images: [
        {
          url: shared,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shared],
    },
  };
}
