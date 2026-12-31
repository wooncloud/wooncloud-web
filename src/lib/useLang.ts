"use client";

import { useParams, usePathname } from "next/navigation";
import { barePath, isLang, type Lang } from "@/lib/i18n";

/** 지금 페이지의 언어. 서버 컴포넌트는 params.lang 을 쓴다 */
export function useLang(): Lang {
  const { lang } = useParams();
  return isLang(lang) ? lang : "ko";
}

/** 언어를 뗀 지금 주소. usePathname 은 서버와 브라우저의 값이 달라 그대로 쓰지 않는다 */
export function useBarePath(): string {
  return barePath(usePathname());
}
