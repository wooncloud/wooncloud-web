import AppList from "@/components/apps/AppList";
import { apps } from "@/lib/data/apps";
import { generatePageMetadata } from "@/lib/metadata";
import type { LangProps } from "@/lib/i18n";

export function generateMetadata({ params }: LangProps) {
  return generatePageMetadata({
    lang: params.lang,
    title: "앱",
    description: `운구름이 만드는 macOS 앱. ${apps.map((app) => app.name).join(", ")}.`,
    path: "/apps",
  });
}

export default function AppsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 sm:pt-16">
      <h1 className="mb-6 text-4xl font-extrabold tracking-tight">앱</h1>
      <AppList apps={apps} />
    </div>
  );
}
