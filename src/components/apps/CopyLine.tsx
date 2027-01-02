"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/lib/i18n";

const text = {
  ko: {
    copy: "복사",
    copied: "복사됨",
    done: "복사했습니다",
    failed: "복사하지 못했습니다. 선택된 글을 직접 복사해 주세요.",
  },
  en: {
    copy: "Copy",
    copied: "Copied",
    done: "Copied",
    failed: "Couldn’t copy. The text is selected, so copy it yourself.",
  },
};

/** AI 에 붙여 넣을 글 한 줄과, 그 글을 보이는 그대로 복사하는 단추 */
export default function CopyLine({
  lang,
  children,
}: {
  lang: Lang;
  children: string;
}) {
  const t = text[lang];
  const line = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<"done" | "failed" | null>(null);

  useEffect(() => {
    if (state !== "done") return;
    const timer = setTimeout(() => setState(null), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(children);
      setState("done");
    } catch {
      // 브라우저가 막으면 글을 골라 두어 사람이 바로 복사하게 한다
      if (line.current) getSelection()?.selectAllChildren(line.current);
      setState("failed");
    }
  };

  return (
    <div className="rounded-md bg-muted py-1 pl-4 pr-1">
      <div className="flex items-start gap-3">
        <p ref={line} className="min-w-0 flex-1 py-2.5 text-foreground">
          {children}
        </p>
        <Button
          variant="ghost"
          onClick={copy}
          className="h-11 min-w-[5.75rem] px-3 hover:bg-foreground/10"
        >
          {state === "done" ? <Check /> : <Copy />}
          {state === "done" ? t.copied : t.copy}
          <span className="sr-only">: {children}</span>
        </Button>
      </div>
      <p
        role="status"
        className={
          state === "failed"
            ? "pb-2 pr-3 text-[0.9375rem] text-destructive"
            : "sr-only"
        }
      >
        {state && t[state]}
      </p>
    </div>
  );
}
