import type { Metadata, Viewport } from "next";
import Script from "next/script";
import ErrorBeacon from "@/components/ErrorBeacon";
import ThemeProvider from "@/components/site/ThemeProvider";
import VisitBeacon from "@/components/site/VisitBeacon";
import { games, tools, type AppInfo } from "@/lib/data/apps";
import { langPath, langs, toLang, type Lang } from "@/lib/i18n";
import { ogImage, SITE_URL, siteName, themeColor } from "@/lib/metadata";
import "../globals.css";

const names = (list: AppInfo[], lang: Lang) =>
  list.map((app) => app.name[lang]).join(", ");

const text = {
  ko: {
    title: "운구름 | wooncloud",
    description: `운구름이 만드는 앱 ${names(tools, "ko")}, 게임 ${names(games, "ko")}, 그리고 개발자 포트폴리오.`,
    keywords: ["운구름", "wooncloud", "앱", "게임", "포트폴리오"],
    author: "운구름",
    locale: "ko_KR",
  },
  en: {
    title: "wooncloud",
    description: `Apps (${names(tools, "en")}) and games (${names(games, "en")}) by wooncloud, and a developer portfolio.`,
    keywords: ["wooncloud", "apps", "games", "portfolio"],
    author: "wooncloud",
    locale: "en_US",
  },
};

/** 없는 언어(/En)여도 404 화면을 감싸려고 불린다 */
interface Props {
  params: Promise<{ lang: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return langs.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLang((await params).lang);
  const { title, description, keywords, author, locale } = text[lang];
  const url = `${SITE_URL}${langPath(lang, "/")}`;
  const image = ogImage[lang];

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: "%s | wooncloud" },
    description,
    keywords,
    authors: [{ name: author, url: SITE_URL }],
    creator: author,
    publisher: author,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: siteName[lang],
      locale,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    category: "technology",
  };
}

/** 첫 화면의 글자를 늦지 않게 부른다. 주소는 wanted-sans.css 가 부르는 파일과 같다 */
const latin = new URL(
  "../../assets/fonts/wanted-sans-latin.woff2",
  import.meta.url,
).toString();
const korean = new URL(
  "../../assets/fonts/wanted-sans-ko-site.woff2",
  import.meta.url,
).toString();
const fonts = { ko: [latin, korean], en: [latin] };

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: themeColor.light },
    { media: "(prefers-color-scheme: dark)", color: themeColor.dark },
  ],
};

export default async function RootLayout({
  children,
  params,
}: Props & { children: React.ReactNode }) {
  const lang = toLang((await params).lang);

  return (
    // next-themes 가 그리기 전에 class 를 붙이므로 서버가 만든 것과 다를 수 있다
    <html lang={lang} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        {fonts[lang].map((href) => (
          <link
            key={href}
            rel="preload"
            href={href}
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        ))}

        {/* Google AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1003422907558705"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
        <VisitBeacon />
        <ErrorBeacon />

        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-ZMDV15DWKY"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-ZMDV15DWKY');
          `}
        </Script>
      </body>
    </html>
  );
}
