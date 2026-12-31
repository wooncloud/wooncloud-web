"use client";

import { startTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { sendError } from "@/components/ErrorBeacon";
import ErrorScreen from "@/components/ErrorScreen";
import { useLang } from "@/lib/useLang";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const lang = useLang();
  const router = useRouter();

  useEffect(() => sendError(error), [error]);

  return (
    <ErrorScreen
      lang={lang}
      code={error.digest}
      onRetry={() =>
        // reset 만으로는 서버에서 난 오류가 그대로 다시 그려진다
        startTransition(() => {
          router.refresh();
          reset();
        })
      }
    />
  );
}
