import type { MetadataRoute } from "next";
import { appPath, apps, helpPath } from "@/lib/data/apps";
import { experiences } from "@/lib/data/experiences";
import { helps } from "@/lib/data/help";
import { projects } from "@/lib/data/projects";
import { langPath, langs } from "@/lib/i18n";
import { SITE_URL } from "@/lib/metadata";

type Page = {
  path: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
};

const pages: Page[] = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  ...apps.map((app): Page => ({
    path: appPath(app.slug),
    changeFrequency: "weekly",
    priority: 0.9,
  })),
  ...Object.keys(helps).map((slug): Page => ({
    path: helpPath(slug),
    changeFrequency: "monthly",
    priority: 0.7,
  })),
  { path: "/portfolio", changeFrequency: "weekly", priority: 0.9 },
  { path: "/support", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.3 },
  ...experiences.map(({ path }): Page => ({
    path,
    changeFrequency: "monthly",
    priority: 0.7,
  })),
  ...projects.map(({ path }): Page => ({
    path,
    changeFrequency: "monthly",
    priority: 0.6,
  })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return pages.flatMap(({ path, ...page }) => {
    const languages = Object.fromEntries(
      langs.map((lang) => [lang, `${SITE_URL}${langPath(lang, path)}`]),
    );
    return langs.map((lang) => ({
      url: languages[lang],
      lastModified,
      ...page,
      alternates: { languages: { ...languages, "x-default": languages.en } },
    }));
  });
}
