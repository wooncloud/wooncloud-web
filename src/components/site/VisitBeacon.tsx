"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** 어떤 페이지를 봤는지 서버에 알린다. 쿠키나 저장소를 쓰지 않는다 */
export default function VisitBeacon() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const landed = first.current;
    first.current = false;
    navigator.sendBeacon?.(
      "/api/visit",
      new Blob(
        [
          JSON.stringify({
            path: window.location.pathname,
            lang: document.documentElement.lang,
            // 들어온 곳은 처음 연 페이지에서만 뜻이 있다
            referrer: landed ? document.referrer : "",
            utm: landed
              ? new URLSearchParams(window.location.search).get("utm_source")
              : "",
          }),
        ],
        { type: "application/json" },
      ),
    );
  }, [pathname]);

  return null;
}
