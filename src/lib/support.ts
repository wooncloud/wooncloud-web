import { apps } from "@/lib/data/apps";
import type { Lang, Localized } from "@/lib/i18n";

/** 문의 폼과 /api/support 가 함께 쓰는 값과 규칙. DB 제약(supabase/migrations)과 맞춰 둔다 */

/** 앱과 무관한 문의. 앱 slug 로 쓰지 않는다 */
export const GENERAL = "general";

export type InquiryKind = "question" | "bug" | "idea";

const kindNames: Record<InquiryKind, Localized> = {
  question: { ko: "질문", en: "Question" },
  bug: { ko: "버그", en: "Bug" },
  idea: { ko: "제안", en: "Idea" },
};

const appNames: Record<string, Localized> = {
  ...Object.fromEntries(apps.map((app) => [app.slug, app.name])),
  [GENERAL]: { ko: "그 밖에", en: "Something else" },
};

const choices = <T extends string>(names: Record<T, Localized>, lang: Lang) =>
  (Object.keys(names) as T[]).map((id) => ({ id, label: names[id][lang] }));

export const getInquiryKinds = (lang: Lang) => choices(kindNames, lang);
export const getInquiryApps = (lang: Lang) => choices(appNames, lang);

/** 값을 확인할 때와 운영자에게 알릴 때 쓰는 목록 */
export const inquiryKinds = getInquiryKinds("ko");
export const inquiryApps = getInquiryApps("ko");

export const limits = {
  version: 32,
  os: 80,
  name: 60,
  email: 254,
  message: 5000,
} as const;

/** 사람 눈에는 보이지 않는 칸. 채워져 있으면 봇으로 본다 */
export const TRAP_FIELD = "homepage";

export interface Inquiry {
  app: string;
  app_version: string | null;
  os: string | null;
  kind: InquiryKind;
  name: string;
  email: string;
  message: string;
}

export type InquiryField =
  | "app"
  | "version"
  | "os"
  | "kind"
  | "name"
  | "email"
  | "message";

const VERSION = /^[0-9A-Za-z.+-]+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const count = (value: number, lang: Lang) =>
  value.toLocaleString(lang === "ko" ? "ko-KR" : "en-US");

/** 보낸 사람에게 보여 주는 오류 */
const errors = {
  ko: {
    app: "어떤 앱이나 게임에 대한 문의인지 골라 주세요.",
    kind: "문의 종류를 골라 주세요.",
    version: "버전은 0.1.0처럼 적어 주세요.",
    osLong: `OS 정보는 ${count(limits.os, "ko")}자까지 보낼 수 있습니다.`,
    name: "이름을 적어 주세요.",
    nameLong: `이름은 ${count(limits.name, "ko")}자까지 적을 수 있습니다.`,
    email: "답을 받을 이메일을 적어 주세요.",
    emailWrong: "이메일 주소가 맞는지 확인해 주세요.",
    message: "내용을 적어 주세요.",
    messageLong: `내용은 ${count(limits.message, "ko")}자까지 적을 수 있습니다.`,
  },
  en: {
    app: "Choose the app or game your message is about.",
    kind: "Choose what kind of message this is.",
    version: "Write the version like this: 0.1.0",
    osLong: `System details can be up to ${count(limits.os, "en")} characters.`,
    name: "Enter your name.",
    nameLong: `Names can be up to ${count(limits.name, "en")} characters.`,
    email: "Enter an email address for the reply.",
    emailWrong: "Check that the email address is correct.",
    message: "Write your message.",
    messageLong: `Messages can be up to ${count(limits.message, "en")} characters.`,
  },
} satisfies Localized<Record<string, string>>;

/** DB 의 char_length 와 같게 글자를 센다. 이모지도 한 글자다 */
const length = (text: string) => Array.from(text).length;

/** DB 가 받지 않는 글자(제어 문자, 짝이 없는 서로게이트). 줄바꿈과 탭은 남긴다 */
const UNSTORABLE = /(?![\t\n\r])[\p{Cc}\p{Cs}]/gu;

const text = (value: unknown) =>
  typeof value === "string" ? value.replace(UNSTORABLE, "").trim() : "";

export function checkInquiry(
  input: Record<string, unknown>,
  lang: Lang,
):
  | { ok: true; value: Inquiry }
  | { ok: false; field: InquiryField; error: string } {
  const fail = (field: InquiryField, error: string) =>
    ({ ok: false, field, error }) as const;

  const t = errors[lang];
  const app = text(input.app);
  const kind = inquiryKinds.find(({ id }) => id === input.kind)?.id;
  const version = text(input.version);
  const os = text(input.os);
  const name = text(input.name);
  const email = text(input.email);
  const message = text(input.message);

  if (!inquiryApps.some(({ id }) => id === app)) return fail("app", t.app);
  if (!kind) return fail("kind", t.kind);
  if (version && (length(version) > limits.version || !VERSION.test(version)))
    return fail("version", t.version);
  if (length(os) > limits.os) return fail("os", t.osLong);
  if (!name) return fail("name", t.name);
  if (length(name) > limits.name) return fail("name", t.nameLong);
  if (!email) return fail("email", t.email);
  if (length(email) > limits.email || !EMAIL.test(email))
    return fail("email", t.emailWrong);
  if (!message) return fail("message", t.message);
  if (length(message) > limits.message) return fail("message", t.messageLong);

  return {
    ok: true,
    value: {
      app,
      app_version: version || null,
      os: os || null,
      kind,
      name,
      email,
      message,
    },
  };
}

export interface Prefill {
  app: string;
  version: string;
  os: string;
}

/** 앱이 붙여 보낸 주소(?app=&v=&os=)에서 쓸 수 있는 값만 고른다 */
export function checkPrefill(
  query: Record<string, string | string[] | undefined>,
): Prefill {
  const version = text(query.v);
  const os = text(query.os);
  return {
    app: inquiryApps.find(({ id }) => id === query.app)?.id ?? "",
    version:
      length(version) <= limits.version && VERSION.test(version) ? version : "",
    os: length(os) <= limits.os ? os : "",
  };
}
