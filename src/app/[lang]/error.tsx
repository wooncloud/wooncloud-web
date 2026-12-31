"use client";

import { useEffect } from "react";
import { sendError } from "@/components/ErrorBeacon";
import ErrorScreen from "@/components/ErrorScreen";
import { useLang } from "@/lib/useLang";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const lang = useLang();

  useEffect(() => sendError(error), [error]);

  return <ErrorScreen lang={lang} code={error.digest} onRetry={retry} />;
}
