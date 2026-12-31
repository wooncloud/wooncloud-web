import type { Metadata } from "next";
import { langPath, type Lang } from "@/lib/i18n";

/** wooncloud.com 은 www 로 넘어가므로 처음부터 www 를 적는다 */
export const SITE_URL = "https://www.wooncloud.com";

export const siteName: Record<Lang, string> = {
  ko: "운구름 | wooncloud",
  en: "wooncloud",
};

/** 같은 내용의 다른 언어 페이지. path 는 언어를 붙이지 않은 주소다 */
export const languageAlternates = (path: string) => ({
  ko: langPath("ko", path),
  en: langPath("en", path),
  "x-default": langPath("ko", path),
});

interface PageMetadata {
  lang: Lang;
  title: string;
  description: string;
  keywords?: string[];
  /** 언어를 붙이지 않은 주소. 예: /apps */
  path: string;
}

export function generatePageMetadata({
  lang,
  title,
  description,
  keywords = [],
  path,
}: PageMetadata): Metadata {
  const canonical = langPath(lang, path);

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
          url: `${SITE_URL}/og-image.png`,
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
      images: [`${SITE_URL}/og-image.png`],
    },
  };
}
