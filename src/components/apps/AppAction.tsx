import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadPath, type AppInfo } from "@/lib/data/apps";
import type { Lang } from "@/lib/i18n";

const text = {
  ko: { download: "맥용 내려받기", soon: "맥 앱, 준비 중" },
  en: { download: "Download for Mac", soon: "Mac app, coming soon" },
};

/** 내놓은 앱에는 내려받기 단추를, 아직인 앱에는 준비 중이라고 적는다. 맥 앱이라는 것도 여기서 알린다 */
export default function AppAction({ app, lang }: { app: AppInfo; lang: Lang }) {
  const t = text[lang];

  if (app.status === "released")
    return (
      <Button asChild size="lg" className="mt-6">
        <a href={downloadPath(app.slug)}>
          <Download aria-hidden="true" />
          {t.download}
        </a>
      </Button>
    );

  return <p className="mt-3 text-[0.9375rem] font-semibold">{t.soon}</p>;
}
