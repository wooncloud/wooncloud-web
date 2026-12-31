"use client";

import { useEffect } from "react";

/** 한 번 연 페이지에서 보내는 가장 많은 수 */
const MAX_REPORTS = 5;
const sent = new Set<string>();

/**
 * 고장이 아니거나 우리가 고칠 수 없는 것.
 * React 418~425 는 서버와 브라우저의 화면이 다를 때 나는데, 거의 번역기와 확장 프로그램이 글을 바꿔서 난다.
 * 화면은 저절로 다시 그려진다.
 */
const NOISE =
  /ResizeObserver loop|^Script error\.?$|Minified React error #(?:418|419|421|422|423|425)\b|Hydration failed|did not match|while hydrating|Failed to fetch|Load failed|NetworkError|network connection was lost|AbortError|The operation was aborted/i;

/** 브라우저에서 난 오류를 서버에 알린다. 지워야 할 글은 서버가 지운다 */
export function sendError(error: unknown): void {
  const { name, message, digest } = (
    error && typeof error === "object" ? error : { message: String(error) }
  ) as { name?: unknown; message?: unknown; digest?: unknown };
  // digest 가 있으면 서버에서 난 오류다. 서버가 메시지까지 이미 남겼다(src/instrumentation.ts)
  if (digest) return;
  const report = {
    name: String(name ?? "Error").slice(0, 120),
    message: String(message ?? "").slice(0, 1000),
    path: window.location.pathname.slice(0, 200),
  };
  const key = JSON.stringify(report);
  if (!navigator.onLine || sent.has(key) || sent.size >= MAX_REPORTS) return;
  sent.add(key);
  navigator.sendBeacon?.(
    "/api/error",
    new Blob([key], { type: "application/json" }),
  );
}

/** 우리 코드에서 난 것만. 광고, 방문 통계, 확장 프로그램의 오류는 뺀다 */
function isOurs(error: unknown, file = ""): boolean {
  const {
    name = "",
    message = "",
    stack = "",
  } = (error ?? {}) as Partial<Error>;
  const from = `${file}\n${stack}`;
  return (
    from.includes(`${window.location.origin}/_next/`) &&
    !/-extension:\/\/|webkit-masked-url:/.test(from) &&
    !NOISE.test(`${name}: ${message}`) &&
    !NOISE.test(message)
  );
}

/** 화면이 멈추지 않아 오류 화면이 뜨지 않은 오류를 듣는다 */
export default function ErrorBeacon() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      const error = event.error ?? { message: event.message };
      if (isOurs(error, event.filename)) sendError(error);
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      if (isOurs(event.reason)) sendError(event.reason);
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
