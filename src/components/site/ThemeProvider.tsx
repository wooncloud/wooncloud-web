"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ThemeProvider as NextThemes, useTheme } from "next-themes";
import { themeColor } from "@/lib/metadata";

/** 사람이 고른 테마가 기기 설정과 달라도 브라우저 창틀이 화면과 같은 색이 되게 한다 */
function ThemeColor() {
  const { resolvedTheme } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    const color = themeColor[resolvedTheme === "dark" ? "dark" : "light"];
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute("content", color));
  }, [resolvedTheme, pathname]);

  return null;
}

/** 처음에는 기기 설정을 따르고, 사람이 고르면 그것을 기억한다 */
export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NextThemes
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <ThemeColor />
      {children}
    </NextThemes>
  );
}
