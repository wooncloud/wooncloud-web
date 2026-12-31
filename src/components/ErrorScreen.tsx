"use client";

import { Button } from "@/components/ui/button";
import { langPath, type Lang } from "@/lib/i18n";

const text = {
  ko: {
    title: "화면을 보여 드리지 못했습니다",
    body: "잠깐 생긴 문제일 수 있습니다. 다시 시도해 보시고, 그래도 안 되면 홈으로 가 주세요.",
    retry: "다시 시도",
    home: "홈으로",
    code: "오류 번호",
  },
  en: {
    title: "This page didn't load",
    body: "It may be a brief problem. Try again, or go to the home page if it keeps happening.",
    retry: "Try again",
    home: "Go to the home page",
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
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-6 bg-background px-4 text-center text-foreground">
      <div role="alert" className="space-y-2 [word-break:keep-all]">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <p className="max-w-md text-muted-foreground">{t.body}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={onRetry}>{t.retry}</Button>
        <Button asChild variant="outline">
          {/* 망가진 화면의 상태를 물려받지 않게 페이지를 새로 연다 */}
          <a href={langPath(lang, "/")}>{t.home}</a>
        </Button>
      </div>
      {code && (
        <p className="text-sm text-muted-foreground">
          {t.code} {code}
        </p>
      )}
    </main>
  );
}
