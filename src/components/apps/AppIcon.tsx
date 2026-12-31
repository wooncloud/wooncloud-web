import Image from "next/image";
import type { AppInfo } from "@/lib/data/apps";
import { cn } from "@/lib/utils";

/** 아이콘이 모두 어두워서 다크에서는 가는 테두리로 바탕과 가른다. 이름은 곁에 글로 적는다 */
export default function AppIcon({
  app,
  size,
  className,
  priority,
}: {
  app: AppInfo;
  /** 가장 크게 보일 때의 px */
  size: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={cn(
        "relative block shrink-0 rounded-[22.6%] after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-transparent dark:after:ring-white/25",
        className,
      )}
    >
      <Image
        src={app.icon}
        alt=""
        width={size}
        height={size}
        preload={priority}
        fetchPriority={priority ? "high" : undefined}
        className="h-auto w-full"
      />
    </span>
  );
}
