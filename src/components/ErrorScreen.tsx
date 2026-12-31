"use client";

import { Button } from "@/components/ui/button";
import { langPath, type Lang } from "@/lib/i18n";

const text = {
  ko: {
    title: "화면을 보여 드리지 못했습니다",
    retry: "다시 시도",
    home: "홈으로",
    code: "오류 번호",
  },
  en: {
    title: "This page didn’t load",
    retry: "Try again",
    home: "Home",
    code: "Error code",
  },
};

/** error.tsx 와 global-error.tsx 가 함께 쓰는 화면 */
export default function ErrorScreen({
  lang,
  code,
  onRetry,
}: {
  lang: Lang;
  code?: string;
  onRetry: () => void;
}) {
  const t = text[lang];
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 bg-background px-4 text-center text-foreground">
      <div role="alert">
        <h1 className="text-[1.625rem] font-bold leading-tight tracking-[-0.03em] md:text-[2rem]">
          {t.title}
        </h1>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="lg" onClick={onRetry}>
          {t.retry}
        </Button>
        <Button asChild size="lg" variant="outline">
          {/* 망가진 화면의 상태를 물려받지 않게 페이지를 새로 연다 */}
          <a href={langPath(lang, "/")}>{t.home}</a>
        </Button>
      </div>
      {code && (
        <p className="text-[0.9375rem] text-muted-foreground">
          {t.code} {code}
        </p>
      )}
    </main>
  );
}
