import Image from "next/image";
import Link from "@/components/LangLink";
import { appPath, type AppInfo } from "@/lib/data/apps";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** 앱마다 한 면씩 이어 접은 색종이. 가리키거나 초점을 두면 그 면이 펼쳐진다 */
export default function AppStrip({
  apps,
  lang,
  className,
}: {
  apps: AppInfo[];
  lang: Lang;
  className?: string;
}) {
  return (
    <ul className={cn("strip", className)}>
      {apps.map((app) => (
        <li key={app.slug} data-paper={app.paper} className="fold-down">
          <Link
            href={appPath(app.slug)}
            className="strip-face grid grid-cols-[5rem_1fr] items-center gap-x-4 px-6 py-5 focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-8 focus-visible:outline-current sm:grid-cols-[6rem_1fr] sm:gap-x-6 sm:px-10 lg:flex lg:min-h-[26rem] lg:flex-col lg:items-start lg:px-6 lg:pb-7 lg:pt-8"
          >
            <Image
              src={app.icon}
              alt=""
              width={112}
              height={112}
              preload
              fetchPriority="high"
              className="h-20 w-20 sm:h-24 sm:w-24 lg:h-28 lg:w-28"
            />
            <span className="lg:mt-auto lg:min-h-[8.5rem]">
              <span className="block text-2xl font-extrabold tracking-tight text-paper-mark sm:text-3xl">
                {app.name[lang]}
              </span>
              <span className="mt-1 block text-balance font-medium leading-snug sm:text-lg sm:leading-snug lg:mt-2">
                {app.tagline[lang]}
              </span>
              {app.status === "released" && (
                <span className="mt-2 block text-sm font-bold">
                  {lang === "ko" ? "내려받을 수 있습니다" : "Ready to download"}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
