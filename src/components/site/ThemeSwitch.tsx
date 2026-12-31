"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useLang } from "@/lib/useLang";

const text = {
  ko: { label: "테마", system: "기기 설정", light: "라이트", dark: "다크" },
  en: { label: "Theme", system: "System", light: "Light", dark: "Dark" },
};

/** 서버와 브라우저의 값이 다를 뿐 도중에 바뀌지 않으므로 들을 것이 없다 */
const subscribe = () => () => {};

/** 아이콘 위에 기본 선택 상자를 투명하게 덮는다. 고르는 목록은 기기의 것을 그대로 쓴다 */
export default function ThemeSwitch() {
  const t = text[useLang()];
  const { theme, setTheme } = useTheme();
  // 고른 값은 브라우저만 알기 때문에 서버가 그린 것과 맞춘 뒤에 바꾼다
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <label className="relative flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground has-[:focus-visible]:text-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
      <span className="sr-only">{t.label}</span>
      <Sun className="h-5 w-5 dark:hidden" aria-hidden="true" />
      <Moon className="hidden h-5 w-5 dark:block" aria-hidden="true" />
      <select
        value={ready ? theme : "system"}
        onChange={(event) => setTheme(event.target.value)}
        // overflow-hidden 이 없으면 Safari 에서 고른 글자가 상자 밖으로 나가 페이지가 옆으로 밀린다
        className="absolute inset-0 cursor-pointer appearance-none overflow-hidden bg-popover text-base text-popover-foreground opacity-0"
      >
        <option value="system">{t.system}</option>
        <option value="light">{t.light}</option>
        <option value="dark">{t.dark}</option>
      </select>
    </label>
  );
}
