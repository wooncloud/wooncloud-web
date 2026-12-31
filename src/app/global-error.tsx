"use client";

import { useEffect, useSyncExternalStore } from "react";
import { sendError } from "@/components/ErrorBeacon";
import ErrorScreen from "@/components/ErrorScreen";
import type { Lang } from "@/lib/i18n";
import "./globals.css";

const subscribe = () => () => {};
const pathLang = (): Lang =>
  /^\/en(\/|$)/.test(window.location.pathname) ? "en" : "ko";

/** 맨 바깥 layout 이 망가졌을 때. 라우터도 테마도 없으므로 주소와 저장된 값으로 언어와 색을 정한다 */
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  const lang = useSyncExternalStore(subscribe, pathLang, () => "ko" as const);

  useEffect(() => {
    let theme: string | null = null;
    try {
      theme = localStorage.getItem("theme");
    } catch {
      // 저장소를 막아 둔 브라우저에서는 기기 설정을 따른다
    }
    const dark =
      theme === "dark" ||
      (theme !== "light" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  useEffect(() => sendError(error), [error]);

  return (
    <html lang={lang}>
      <body>
        <ErrorScreen
          lang={lang}
          code={error.digest}
          onRetry={() => window.location.reload()}
        />
      </body>
    </html>
  );
}
