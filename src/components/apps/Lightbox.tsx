"use client";

import { createContext, useContext, useState } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AppImage } from "@/lib/data/apps";
import { useLang } from "@/lib/useLang";

const text = {
  ko: {
    open: (title: string) => `${title} 크게 보기`,
    previous: "이전 화면",
    next: "다음 화면",
    close: "닫기",
  },
  en: {
    open: (title: string) => `Enlarge ${title}`,
    previous: "Previous screen",
    next: "Next screen",
    close: "Close",
  },
};

export interface Shot extends Omit<AppImage, "alt" | "en"> {
  id: string;
  alt: string;
  title: string;
  body: string;
  preview: string;
}

const OpenContext = createContext<(id: string) => void>(() => {});

const buttonId = (id: string) => `enlarge-${id}`;

/** AppShot 위를 덮는 단추. 그림의 설명은 그림이 그대로 갖고, 초점 표시는 AppShot 이 두른다 */
export function EnlargeButton({ id, title }: { id: string; title: string }) {
  const open = useContext(OpenContext);
  return (
    <button
      type="button"
      id={buttonId(id)}
      aria-haspopup="dialog"
      aria-label={text[useLang()].open(title)}
      onClick={() => open(id)}
      className="absolute inset-0 cursor-zoom-in outline-none"
    />
  );
}

/** 안에 있는 EnlargeButton 을 누르면 그 화면을 창 가득 보여 주고, 앞뒤로 넘긴다 */
export default function Lightbox({
  shots,
  children,
}: {
  shots: Shot[];
  children: React.ReactNode;
}) {
  const t = text[useLang()];
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const count = shots.length;
  const shot = shots[index];
  const move = (step: number) => setIndex((index + step + count) % count);

  return (
    <OpenContext.Provider
      value={(id) => {
        setIndex(shots.findIndex((item) => item.id === id));
        setOpen(true);
      }}
    >
      {children}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Content
            className="fixed inset-0 z-50 flex flex-col bg-background outline-none motion-safe:data-[state=open]:animate-fade-in"
            onOpenAutoFocus={(event) => {
              // 단추 말고 창에 초점을 두어 화살표로 바로 넘길 수 있게 한다
              event.preventDefault();
              (event.currentTarget as HTMLElement).focus();
            }}
            onCloseAutoFocus={(event) => {
              // 넘겨 보던 화면의 자리로 돌아간다
              event.preventDefault();
              document.getElementById(buttonId(shot.id))?.focus();
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") move(-1);
              else if (event.key === "ArrowRight") move(1);
            }}
          >
            {/* 좁은 화면에서는 높이를 채우고 옆으로 밀어 본다 */}
            <div
              className="flex min-h-0 flex-1 items-center overflow-x-auto p-4 pb-px sm:justify-center"
              onClick={(event) => {
                if (event.target === event.currentTarget) setOpen(false);
              }}
            >
              {/* 앞뒤 화면을 미리 불러 둔다 */}
              {shots.map((item, i) => {
                const away = Math.min(
                  (i - index + count) % count,
                  (index - i + count) % count,
                );
                if (away > 1) return null;
                return (
                  <Image
                    key={item.id}
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    sizes="(min-width: 640px) 100vw, 200vw"
                    placeholder="blur"
                    blurDataURL={item.preview}
                    loading="eager"
                    hidden={i !== index}
                    style={
                      {
                        "--ratio": item.width / item.height,
                      } as React.CSSProperties
                    }
                    className="h-auto w-[calc(60dvh*var(--ratio))] max-w-none shrink-0 rounded-[10px] bg-muted ring-1 ring-black/15 dark:ring-white/20 sm:w-[min(100%,calc((100dvh-6.625rem)*var(--ratio)))]"
                  />
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:h-[5.5rem] sm:flex-nowrap sm:px-6">
              <div
                aria-live="polite"
                className="min-w-0 basis-full text-[0.9375rem] leading-snug sm:flex-1 sm:basis-0"
              >
                <Dialog.Title className="font-semibold">
                  {shot.title}
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 text-muted-foreground">
                  {shot.body}
                </Dialog.Description>
              </div>
              <p className="text-[0.9375rem] tabular-nums text-muted-foreground">
                {index + 1} / {count}
              </p>
              <div className="-mr-2.5 ml-auto flex sm:ml-0">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-11 w-11"
                  onClick={() => move(-1)}
                  aria-label={t.previous}
                >
                  <ArrowLeft />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-11 w-11"
                  onClick={() => move(1)}
                  aria-label={t.next}
                >
                  <ArrowRight />
                </Button>
                <Dialog.Close asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-11 w-11"
                    aria-label={t.close}
                  >
                    <X />
                  </Button>
                </Dialog.Close>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </OpenContext.Provider>
  );
}
