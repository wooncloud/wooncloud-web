"use client";

import { ThemeProvider as NextThemes } from "next-themes";

/** 처음에는 기기 설정을 따르고, 사람이 고르면 그것을 기억한다 */
export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NextThemes attribute="class" defaultTheme="system" enableSystem>
      {children}
    </NextThemes>
  );
}
