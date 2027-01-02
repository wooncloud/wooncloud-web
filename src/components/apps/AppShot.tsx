import Image from "next/image";
import type { AppImage } from "@/lib/data/apps";
import { preview } from "@/lib/preview";
import { cn } from "@/lib/utils";

/** 앱 화면 한 장. 밝은 화면도 어두운 화면도 바탕과 갈리게 가는 테두리를 두른다 */
export default async function AppShot({
  image,
  alt,
  sizes,
  priority,
  className,
  children,
}: {
  image: Pick<AppImage, "src" | "width" | "height">;
  alt: string;
  sizes: string;
  /** 첫 화면에 보이는 그림. 나머지는 가까이 왔을 때 불러온다 */
  priority?: boolean;
  className?: string;
  /** 그림 위에 겹쳐 놓을 것 */
  children?: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "relative block overflow-hidden rounded-[10px] bg-muted after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-black/15 dark:after:ring-white/20 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 outline-offset-4 has-[:focus-visible]:outline-ring",
        className,
      )}
    >
      <Image
        src={image.src}
        alt={alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        placeholder="blur"
        blurDataURL={await preview(image.src)}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className="h-auto w-full"
      />
      {children}
    </span>
  );
}
