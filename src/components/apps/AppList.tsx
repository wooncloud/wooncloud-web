import Image from "next/image";
import Link from "@/components/LangLink";
import { appPath, type AppInfo } from "@/lib/data/apps";

export default function AppList({ apps }: { apps: AppInfo[] }) {
  return (
    <ul className="-mx-3 grid gap-x-6 md:grid-cols-2">
      {apps.map((app) => (
        <li key={app.slug}>
          <Link
            href={appPath(app.slug)}
            className="grid grid-cols-[4rem_1fr] items-center gap-x-4 h-full rounded-2xl px-3 py-4 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[5rem_1fr] sm:gap-x-5"
          >
            <Image
              src={app.icon}
              alt=""
              width={80}
              height={80}
              className="h-16 w-16 sm:h-20 sm:w-20"
            />
            <span>
              <span className="flex items-baseline gap-2.5">
                <span className="text-lg font-bold sm:text-xl">{app.name}</span>
                <span className="text-sm text-muted-foreground">
                  {app.status === "released" ? "내려받기 가능" : "준비 중"}
                </span>
              </span>
              <span className="mt-0.5 block text-balance text-muted-foreground [word-break:keep-all]">
                {app.tagline}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
