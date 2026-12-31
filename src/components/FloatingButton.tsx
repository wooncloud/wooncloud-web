"use client";

import { useState } from "react";
import { ArrowUp, ListTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLang } from "@/lib/useLang";

const text = {
  ko: {
    contents: "목차",
    open: "목차 열기",
    close: "닫기",
    top: "맨 위로 이동",
  },
  en: {
    contents: "Contents",
    open: "Open contents",
    close: "Close",
    top: "Back to top",
  },
};

interface FloatingButtonProps {
  sections: { id: string; title: string }[];
}

export default function FloatingButton({ sections }: FloatingButtonProps) {
  const [open, setOpen] = useState(false);
  const t = text[useLang()];

  return (
    <div className="fixed bottom-4 right-4 z-10 flex flex-col gap-2">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            size="icon"
            variant="outline"
            className="h-11 w-11 rounded-full bg-background shadow-sm"
            aria-label={t.open}
          >
            <ListTree />
          </Button>
        </SheetTrigger>
        <SheetContent aria-describedby={undefined} closeLabel={t.close}>
          <SheetTitle>{t.contents}</SheetTitle>
          <ul className="mt-4 space-y-1">
            {sections.map(({ id, title }) => (
              <li key={id}>
                <Button
                  asChild
                  variant="ghost"
                  size="lg"
                  className="w-full justify-start px-3 text-base"
                >
                  <a href={`#${id}`} onClick={() => setOpen(false)}>
                    {title}
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
      <Button
        size="icon"
        variant="outline"
        className="h-11 w-11 rounded-full bg-background shadow-sm"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label={t.top}
      >
        <ArrowUp />
      </Button>
    </div>
  );
}
