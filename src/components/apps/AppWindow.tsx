import Image from "next/image";
import Link from "@/components/LangLink";
import type { AppScreen } from "@/lib/data/apps";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const frameClass =
  "relative block h-80 overflow-hidden rounded-[10px] bg-muted after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring dark:after:ring-white/20 sm:h-auto";

/** 앱 화면 한 장. 누르면 원본 크기로 열고, link 를 주면 그 페이지로 간다 */
export default function AppWindow({
  screen,
  lang,
  sizes,
  priority,
  link,
  className,
}: {
  screen: AppScreen;
  lang: Lang;
  sizes: string;
  priority?: boolean;
  link?: { href: string; label: string };
  /** 그림에 더할 class */
  className?: string;
}) {
  // 좁은 화면에서는 글자가 너무 작아지지 않게 그림을 640px 로 두고 왼쪽 위만 보여 준다
  const image = (
    <Image
      src={screen.src}
      alt={screen.alt[lang]}
      width={screen.width}
      height={screen.height}
      preload={priority}
      fetchPriority={priority ? "high" : undefined}
      sizes={`(max-width: 639.98px) 640px, ${sizes}`}
      className={cn(
        "absolute left-0 top-0 h-auto w-[640px] max-w-none object-cover object-left-top sm:static sm:w-full",
        className,
      )}
    />
  );

  if (link)
    return (
      <Link href={link.href} className={frameClass}>
        {image}
        <span className="sr-only">{link.label}</span>
      </Link>
    );

  return (
    <a href={screen.src} target="_blank" rel="noopener" className={frameClass}>
      {image}
      <span className="sr-only">
        {lang === "ko" ? "크게 보기 (새 탭)" : "Open full size (new tab)"}
      </span>
    </a>
  );
}
