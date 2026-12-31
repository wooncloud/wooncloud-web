import type { Metadata } from "next";
import NotFound from "@/components/site/NotFound";
import { toLang } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const lang = toLang((await params).lang);
  return {
    title: lang === "ko" ? "페이지를 찾을 수 없습니다" : "Page not found",
    robots: { index: false },
  };
}

export default NotFound;
