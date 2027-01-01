import { Play } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { playPath, type AppInfo } from "@/lib/data/apps";
import { langPath, type Lang } from "@/lib/i18n";

const text = {
  ko: { play: "바로 하기", tab: (name: string) => `${name}, 새 탭에서 열기` },
  en: {
    play: "Play now",
    tab: (name: string) => `${name}, opens in a new tab`,
  },
};

/** 게임을 새 탭에서 연다. 누른 횟수를 세는 주소를 거치므로 미리 불러오는 Link 를 쓰지 않는다 */
export default function PlayButton({
  app,
  lang,
  ...button
}: { app: AppInfo; lang: Lang } & Pick<
  ButtonProps,
  "className" | "size" | "variant"
>) {
  const t = text[lang];
  return (
    <Button asChild {...button}>
      <a
        href={langPath(lang, playPath(app.slug))}
        target="_blank"
        rel="noopener nofollow"
      >
        <Play aria-hidden="true" className="fill-current" />
        {t.play}
        <span className="sr-only"> ({t.tab(app.name[lang])})</span>
      </a>
    </Button>
  );
}
