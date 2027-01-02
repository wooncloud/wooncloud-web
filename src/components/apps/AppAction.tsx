import { Download } from "lucide-react";
import PlayButton from "@/components/apps/PlayButton";
import { Button } from "@/components/ui/button";
import { downloadPath, systems, type AppInfo } from "@/lib/data/apps";
import type { Lang } from "@/lib/i18n";

const text = {
  ko: {
    download: "다운로드",
    mac: "Mac용 다운로드",
    windows: "Microsoft Store에서 받기",
    windowsNot: "미국, 중국, 러시아에서는 아직 받을 수 없습니다.",
    store: "앱스토어에서 받기",
    web: "브라우저에서 열립니다. 설치하거나 가입하지 않아도 됩니다.",
    soon: "준비 중",
    macSoon: "Mac용은 준비 중",
  },
  en: {
    download: "Download",
    mac: "Download for Mac",
    windows: "Get it from Microsoft Store",
    windowsNot: "Not available in the US, China, or Russia yet.",
    store: "Get it on the App Store",
    web: "Runs in your browser. No install, no sign-up.",
    soon: "Coming soon",
    macSoon: "Mac version coming soon",
  },
};

/** 내놓은 앱에는 다운로드 단추와 돌아가는 운영체제를(운영체제가 둘이면 저마다 하나씩, 윈도우용뿐이면 맥용은 준비 중이라고), 게임에는 바로 하는 단추를, 아직인 앱에는 준비 중이라고 적는다 */
export default function AppAction({ app, lang }: { app: AppInfo; lang: Lang }) {
  const t = text[lang];

  if (app.status === "released") {
    const lines = systems(app, lang);
    const several = lines.length > 1;
    const label = {
      mac: "store" in app.release ? t.store : several ? t.mac : t.download,
      windows: t.windows,
    };
    if (several)
      return (
        <ul className="mt-6 grid gap-x-4 gap-y-5 sm:grid-cols-2">
          {lines.map(({ os, name }) => (
            <li key={os}>
              <Button asChild size="lg" className="w-full">
                <a href={downloadPath(app.slug, os)} rel="nofollow">
                  <Download aria-hidden="true" />
                  {label[os]}
                </a>
              </Button>
              <p className="mt-2.5 text-balance text-[0.9375rem] text-muted-foreground">
                {name}
              </p>
              {os === "windows" && (
                <p className="mt-1 text-balance text-[0.9375rem] text-muted-foreground">
                  {t.windowsNot}
                </p>
              )}
            </li>
          ))}
        </ul>
      );
    const [{ os, name }] = lines;
    return (
      <>
        <Button asChild size="lg" className="mt-6">
          <a href={downloadPath(app.slug, os)} rel="nofollow">
            <Download aria-hidden="true" />
            {label[os]}
          </a>
        </Button>
        <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">{name}</p>
        {os === "windows" && (
          <>
            <p className="mt-1 text-[0.9375rem] text-muted-foreground">
              {t.windowsNot}
            </p>
            <p className="mt-1 text-[0.9375rem] text-muted-foreground">
              {t.macSoon}
            </p>
          </>
        )}
      </>
    );
  }

  if (app.status === "web")
    return (
      <>
        <PlayButton app={app} lang={lang} size="lg" className="mt-6" />
        <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">{t.web}</p>
      </>
    );

  return <p className="mt-3 text-[0.9375rem] font-semibold">{t.soon}</p>;
}
