import Image from "next/image";
import type { AppScreen } from "@/lib/data/apps";

function Half({
  screen,
  side,
}: {
  screen: AppScreen;
  side: "upper" | "lower";
}) {
  const upper = side === "upper";
  // 좁은 화면에서는 줄이지 않고 왼쪽부터 잘라 보여 준다. 글자가 읽히는 크기를 지키기 위해서다
  return (
    <div
      className={`relative h-56 overflow-hidden sm:h-auto sm:aspect-[--half] ${upper ? "rounded-t-xl" : "rounded-b-xl"}`}
      style={
        {
          "--half": `${screen.width} / ${screen.height / 2}`,
        } as React.CSSProperties
      }
    >
      <Image
        src={screen.src}
        alt={upper ? screen.alt : ""}
        width={screen.width}
        height={screen.height}
        priority
        sizes="(min-width: 1024px) 976px, (min-width: 640px) 100vw, 720px"
        className={`absolute left-0 h-[200%] w-auto max-w-none sm:w-full ${upper ? "top-0" : "bottom-0"}`}
      />
    </div>
  );
}

/**
 * 반으로 접힌 색종이 위에 놓인 앱 화면. 내려 볼수록 아래쪽 반이 펼쳐진다.
 * 종이의 두 색과 접힌 자리는 Sorifold 아이콘에서 가져왔다.
 */
export default function FoldedScreen({
  screen,
  children,
}: {
  screen: AppScreen;
  children?: React.ReactNode;
}) {
  return (
    <div className="text-white">
      <div className="bg-paper-upper">
        <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 sm:pt-14">
          {children}
          <Half screen={screen} side="upper" />
        </div>
      </div>
      <div className="bg-paper-lower">
        <div className="mx-auto max-w-5xl px-4 pb-10 [perspective:1600px] sm:px-6 sm:pb-14">
          <div className="unfold">
            <Half screen={screen} side="lower" />
          </div>
        </div>
      </div>
    </div>
  );
}
