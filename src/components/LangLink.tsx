"use client";

import Link from "next/link";
import { langPath } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

type Props = Omit<React.ComponentPropsWithoutRef<typeof Link>, "href"> & {
  href: string;
};

/** 사이트 안의 링크. 언어를 붙이지 않은 주소(/support)를 주면 지금 언어의 주소로 잇는다 */
export default function LangLink({ href, ...props }: Props) {
  const lang = useLang();
  return (
    <Link
      href={href.startsWith("/") ? langPath(lang, href) : href}
      {...props}
    />
  );
}
