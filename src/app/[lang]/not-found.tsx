import type { Metadata } from "next";
import NotFound from "@/components/site/NotFound";
import type { LangProps } from "@/lib/i18n";

export function generateMetadata({ params }: LangProps): Metadata {
  return {
    title:
      params.lang === "ko" ? "페이지를 찾을 수 없습니다" : "Page not found",
    robots: { index: false },
  };
}

export default NotFound;
