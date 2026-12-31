import { useEffect, useState } from "preact/hooks";

/** 고른 조건은 모두 주소에 둔다. 그래야 새로 고치거나 뒤로 가도 그대로다 */
export function useUrl(): URL {
  const [href, setHref] = useState(location.href);
  useEffect(() => {
    const read = () => setHref(location.href);
    addEventListener("popstate", read);
    addEventListener("urlchange", read);
    return () => {
      removeEventListener("popstate", read);
      removeEventListener("urlchange", read);
    };
  }, []);
  return new URL(href);
}

export function go(href: string, { replace = false } = {}) {
  history[replace ? "replaceState" : "pushState"](null, "", href);
  dispatchEvent(new Event("urlchange"));
}

type Changes = Record<string, string | null>;

/** 지금 주소에서 몇 가지만 바꾼 주소. null 은 지운다. 빈 글자는 "값이 없음"이라는 뜻으로 남는다 */
export function withQuery(url: URL, changes: Changes): string {
  const next = new URLSearchParams(url.search);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) next.delete(key);
    else next.set(key, value);
  }
  const query = next.toString();
  return url.pathname + (query && `?${query}`);
}

const PERIOD = ["period", "from", "to"];

/** 화면을 옮겨도 고른 기간은 따라간다 */
export function pageHref(url: URL, path: string, extra: Changes = {}): string {
  const next = new URLSearchParams();
  for (const key of PERIOD) {
    const value = url.searchParams.get(key);
    if (value) next.set(key, value);
  }
  for (const [key, value] of Object.entries(extra))
    if (value !== null) next.set(key, value);
  const query = next.toString();
  return path + (query && `?${query}`);
}

/** 우리 화면 안의 링크를 누르면 페이지를 새로 받지 않고 옮긴다 */
export function followLinks() {
  document.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest?.("a");
    if (
      !link ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target ||
      link.origin !== location.origin ||
      link.pathname.startsWith("/cdn-cgi/") ||
      link.hash
    )
      return;
    event.preventDefault();
    const moved = link.pathname !== location.pathname;
    go(link.pathname + link.search);
    if (moved) scrollTo(0, 0);
  });
}
