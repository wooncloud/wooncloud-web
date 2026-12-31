import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadPath, type AppInfo } from "@/lib/data/apps";
import type { Lang } from "@/lib/i18n";

/** 내놓은 앱에는 내려받기 단추를, 아직인 앱에는 준비 중이라는 말을 놓는다 */
export default function AppAction({ app, lang }: { app: AppInfo; lang: Lang }) {
  const name = app.name[lang];

  if (app.status === "released")
    return (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button
          asChild
          size="lg"
          className="bg-[#1b1c22] text-white hover:bg-[#1b1c22]/85 dark:bg-paper-day dark:text-[#1b1c22] dark:hover:bg-paper-day/85"
        >
          <a href={downloadPath(app.slug)}>
            <Download aria-hidden="true" />
            {lang === "ko" ? `${name} 내려받기` : `Download ${name}`}
          </a>
        </Button>
        <p>{app.os[lang]}</p>
      </div>
    );

  return (
    <p>
      <strong className="block text-lg font-bold leading-relaxed text-paper-mark">
        {lang === "ko" ? "준비 중입니다." : "Coming soon."}
      </strong>
      {lang === "ko"
        ? "완성되면 이 자리에서 내려받을 수 있습니다."
        : "You’ll be able to download it here when it’s finished."}
    </p>
  );
}
