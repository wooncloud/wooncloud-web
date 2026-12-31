import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadPath, type AppInfo } from "@/lib/data/apps";
import type { Lang } from "@/lib/i18n";

const text = {
  ko: { download: "내려받기", store: "앱스토어에서 받기", soon: "준비 중" },
  en: {
    download: "Download",
    store: "Get it on the App Store",
    soon: "Coming soon",
  },
};

/** 내놓은 앱에는 내려받기 단추와 돌아가는 운영체제를, 아직인 앱에는 준비 중이라고 적는다 */
export default function AppAction({ app, lang }: { app: AppInfo; lang: Lang }) {
  const t = text[lang];

  if (app.status === "released")
    return (
      <>
        <Button asChild size="lg" className="mt-6">
          <a href={downloadPath(app.slug)}>
            <Download aria-hidden="true" />
            {"store" in app.release ? t.store : t.download}
          </a>
        </Button>
        <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">
          {app.os[lang]}
        </p>
      </>
    );

  return <p className="mt-3 text-[0.9375rem] font-semibold">{t.soon}</p>;
}
