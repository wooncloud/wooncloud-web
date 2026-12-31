"use client";

import { useEffect, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useLang } from "@/lib/useLang";
import { cn } from "@/lib/utils";

const text = {
  ko: { label: "프로젝트 그림", previous: "이전 그림", next: "다음 그림" },
  en: {
    label: "Project images",
    previous: "Previous image",
    next: "Next image",
  },
};

interface ImageCarouselProps {
  images: { src: StaticImageData; alt: string }[];
}

export default function ImageCarousel({ images }: ImageCarouselProps) {
  const t = text[useLang()];
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <Carousel setApi={setApi} aria-label={t.label}>
      <CarouselContent>
        {images.map((image, i) => (
          <CarouselItem key={i} aria-hidden={i !== current}>
            <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                preload={i === 0}
                fetchPriority={i === 0 ? "high" : undefined}
                sizes="(min-width: 1024px) 976px, 100vw"
                className="object-contain"
              />
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="mt-3 flex items-center gap-2">
        <ul className="flex min-w-0 flex-1 gap-2 overflow-x-auto p-1">
          {images.map((image, i) => (
            <li key={i} className="shrink-0">
              <button
                type="button"
                onClick={() => api?.scrollTo(i)}
                aria-label={`${i + 1}. ${image.alt}`}
                aria-current={i === current}
                className={cn(
                  "relative block h-11 w-[4.75rem] overflow-hidden rounded border bg-muted transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  i === current
                    ? "ring-2 ring-primary"
                    : "opacity-60 hover:opacity-100",
                )}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="76px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
        <p
          aria-live="polite"
          className="shrink-0 px-1 text-sm tabular-nums text-muted-foreground"
        >
          {current + 1} / {images.length}
        </p>
        <Button
          size="icon"
          variant="outline"
          className="h-11 w-11 shrink-0"
          disabled={current === 0}
          onClick={() => api?.scrollPrev()}
          aria-label={t.previous}
        >
          <ArrowLeft />
        </Button>
        <Button
          size="icon"
          variant="outline"
          className="h-11 w-11 shrink-0"
          disabled={current === images.length - 1}
          onClick={() => api?.scrollNext()}
          aria-label={t.next}
        >
          <ArrowRight />
        </Button>
      </div>
    </Carousel>
  );
}
