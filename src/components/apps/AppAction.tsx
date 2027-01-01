import { Download } from "lucide-react";
import PlayButton from "@/components/apps/PlayButton";
import { Button } from "@/components/ui/button";
import { downloadPath, systems, type AppInfo } from "@/lib/data/apps";
import type { Lang } from "@/lib/i18n";

const text = {
  ko: {
    download: "다운로드",
    store: "앱스토어에서 받기",
    web: "브라우저에서 열립니다. 설치하거나 가입하지 않아도 됩니다.",
    soon: "준비 중",
  },
  en: {
    download: "Download",
    store: "Get it on the App Store",
    web: "Runs in your browser. No install, no sign-up.",
    soon: "Coming soon",
  },
};

/** 내놓은 앱에는 다운로드 단추와 돌아가는 운영체제(둘이면 저마다 받는 곳으로 가는 링크)를, 게임에는 바로 하는 단추를, 아직인 앱에는 준비 중이라고 적는다 */
export default function AppAction({ app, lang }: { app: AppInfo; lang: Lang }) {
  const t = text[lang];

  if (app.status === "released") {
    const lines = systems(app, lang);
    return (
      <>
        <Button asChild size="lg" className="mt-6">
          <a href={downloadPath(app.slug)} rel="nofollow">
            <Download aria-hidden="true" />
            {"store" in app.release ? t.store : t.download}
          </a>
        </Button>
        {lines.length > 1 ? (
          <ul className="mt-2 flex flex-wrap justify-center gap-x-2 text-[0.9375rem] text-muted-foreground">
            {lines.map(({ os, name }) => (
              <li key={os}>
                <a
                  href={downloadPath(app.slug, os)}
                  rel="nofollow"
                  aria-label={`${name}, ${t.download}`}
                  className="flex min-h-11 items-center text-balance rounded-md px-2 py-1.5 underline decoration-input decoration-1 underline-offset-[6px] transition-colors hover:text-foreground hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">
            {lines[0].name}
          </p>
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
