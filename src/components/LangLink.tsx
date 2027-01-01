"use client";

import Link from "next/link";
import { showsAds } from "@/lib/ads";
import { langPath } from "@/lib/i18n";
import { useBarePath, useLang } from "@/lib/useLang";

type Props = Omit<React.ComponentPropsWithoutRef<typeof Link>, "href"> & {
  href: string;
};

/**
 * 사이트 안의 링크. 언어를 붙이지 않은 주소(/support)를 주면 지금 언어의 주소로 잇는다.
 * 한번 부른 광고 코드는 화면만 바꿔서는 사라지지 않는다. 광고가 있는 곳을 드나들 때는 페이지를 새로 열어,
 * 뒤로 가기로 돌아와도 남지 않게 한다
 */
export default function LangLink({ href, ...props }: Props) {
  const lang = useLang();
  const path = useBarePath();
  const inside = href.startsWith("/");
  const url = inside ? langPath(lang, href) : href;
  const reload = inside && showsAds(path) !== showsAds(href);

  return (
    <Link
      href={url}
      onNavigate={
        reload
          ? (event) => {
              event.preventDefault();
              window.location.assign(url);
            }
          : undefined
      }
      {...props}
    />
  );
}
