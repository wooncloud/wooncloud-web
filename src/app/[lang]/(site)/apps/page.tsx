import Image from "next/image";
import Link from "@/components/LangLink";
import { appPath, apps } from "@/lib/data/apps";
import type { LangProps } from "@/lib/i18n";
import { generatePageMetadata } from "@/lib/metadata";

const text = {
  ko: {
    title: "앱",
    description: (names: string) => `운구름이 만드는 macOS 앱. ${names}.`,
    soon: "준비 중",
    released: "내려받을 수 있습니다",
  },
  en: {
    title: "Apps",
    description: (names: string) => `macOS apps by wooncloud: ${names}.`,
    soon: "Coming soon",
    released: "Ready to download",
  },
};

export async function generateMetadata({ params }: LangProps) {
  const { lang } = await params;
  const t = text[lang];
  return generatePageMetadata({
    lang,
    title: t.title,
    description: t.description(apps.map((app) => app.name[lang]).join(", ")),
    path: "/apps",
  });
}

export default async function AppsPage({ params }: LangProps) {
  const { lang } = await params;
  const t = text[lang];

  return (
    <div className="wrap pt-8 sm:pt-12">
      <h1 className="text-[clamp(2.5rem,7.2vw,5rem)] font-extrabold leading-[1.12] tracking-[-0.03em]">
        {t.title}
      </h1>
      <ul className="mt-8 sm:mt-10">
        {apps.map((app) => (
          <li key={app.slug} data-paper={app.paper} className="spine">
            <Link
              href={appPath(app.slug)}
              className="group -mr-4 grid grid-cols-[6rem_1fr] gap-x-5 rounded-md focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-4 focus-visible:outline-ring sm:mr-0 sm:grid-cols-[11rem_1fr] sm:gap-x-8 lg:grid-cols-[18rem_1fr] lg:gap-x-12"
            >
              <span className="spine-face flex items-center justify-center py-8 sm:py-10">
                <Image
                  src={app.icon}
                  alt=""
                  width={128}
                  height={128}
                  className="h-16 w-16 sm:h-24 sm:w-24 lg:h-32 lg:w-32"
                />
              </span>
              <span className="self-center py-6 pr-4 sm:pr-0">
                <span className="block text-2xl font-extrabold tracking-tight underline-offset-8 group-hover:underline group-hover:decoration-2 sm:text-3xl">
                  {app.name[lang]}
                </span>
                <span className="mt-1 block font-medium leading-snug sm:text-lg">
                  {app.tagline[lang]}
                </span>
                <span className="mt-3 hidden max-w-[40rem] leading-relaxed text-muted-foreground sm:block">
                  {app.summary[lang]}
                </span>
                <span className="mt-3 flex flex-wrap gap-x-5 text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {app.status === "released" ? t.released : t.soon}
                  </span>
                  <span>{app.os[lang]}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
