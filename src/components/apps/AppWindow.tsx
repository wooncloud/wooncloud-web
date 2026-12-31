import Image from "next/image";
import type { AppScreen } from "@/lib/data/apps";
import type { Lang } from "@/lib/i18n";

/** 책상 위에 놓은 앱 창. 누르면 원본 크기로 연다 */
export default function AppWindow({
  screen,
  lang,
  sizes,
  priority,
}: {
  screen: AppScreen;
  lang: Lang;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <a
      href={screen.src}
      target="_blank"
      rel="noopener"
      className="block overflow-hidden rounded-[10px] bg-muted shadow-[0_24px_60px_-20px_rgb(27_28_34/0.45)] ring-1 ring-black/15 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-ring dark:shadow-[0_24px_60px_-10px_rgb(0_0_0/0.6)] dark:ring-white/15"
    >
      {/* 좁은 화면에서는 줄이지 않고 왼쪽 위부터 잘라 보여 준다. 글자가 읽히는 크기를 지키기 위해서다 */}
      <Image
        src={screen.src}
        alt={screen.alt[lang]}
        width={screen.width}
        height={screen.height}
        preload={priority}
        fetchPriority={priority ? "high" : undefined}
        sizes={`(min-width: 640px) ${sizes}, 640px`}
        className="h-80 w-full object-cover object-left-top sm:h-auto"
      />
      <span className="sr-only">
        {lang === "ko" ? "크게 보기 (새 탭)" : "Open full size (new tab)"}
      </span>
    </a>
  );
}
