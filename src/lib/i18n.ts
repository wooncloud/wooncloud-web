/**
 * 언어와 주소. 한국어는 앞에 아무것도 붙이지 않고(/support), 영어는 /en 을 붙인다(/en/support).
 * 안에서는 모두 src/app/[lang] 이 그리고, next.config.mjs 의 rewrites 가 한국어 주소를 /ko 로 잇는다.
 */
export const langs = ["ko", "en"] as const;
export type Lang = (typeof langs)[number];
export type Localized<T = string> = Record<Lang, T>;

/** src/app/[lang] 아래 페이지가 받는 값 */
export interface LangProps {
  params: Promise<{ lang: Lang }>;
}

export const isLang = (value: unknown): value is Lang =>
  langs.includes(value as Lang);

/**
 * 주소의 언어 자리에는 아무 글이나 올 수 있다. 없는 페이지로 답할 때 layout 과 404 화면이 쓴다.
 * 대소문자만 다르면(/En) 그 언어로, 나머지는 한국어로 본다.
 */
export function toLang(value: unknown): Lang {
  const lang = String(value).toLowerCase();
  return isLang(lang) ? lang : "ko";
}

/** 언어를 붙이지 않은 주소(/support)를 그 언어의 주소로 바꾼다 */
export function langPath(lang: Lang, path: string): string {
  if (lang === "ko") return path;
  return path === "/" ? "/en" : `/en${path}`;
}

/** 주소에서 언어를 떼어 낸다. 서버가 보는 /ko/support 와 브라우저가 보는 /support 를 같게 만든다 */
export function barePath(pathname: string): string {
  return pathname.replace(/^\/(ko|en)(?=\/|$)/, "") || "/";
}
