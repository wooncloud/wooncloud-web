import { apps } from "@/lib/data/apps";

/** 문의 폼과 /api/support 가 함께 쓰는 값과 규칙. DB 제약(supabase/migrations)과 맞춰 둔다 */

/** 앱과 무관한 문의. 앱 slug 로 쓰지 않는다 */
export const GENERAL = "general";

export const inquiryKinds = [
  { id: "question", label: "문의" },
  { id: "bug", label: "버그" },
  { id: "idea", label: "제안" },
] as const;

export type InquiryKind = (typeof inquiryKinds)[number]["id"];

export const inquiryApps = [
  ...apps.map((app) => ({ id: app.slug, label: app.name })),
  { id: GENERAL, label: "앱과 무관한 문의" },
];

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

/** DB 의 char_length 와 같게 글자를 센다. 이모지도 한 글자다 */
const length = (text: string) => Array.from(text).length;

const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

export function checkInquiry(
  input: Record<string, unknown>,
):
  | { ok: true; value: Inquiry }
  | { ok: false; field: InquiryField; error: string } {
  const fail = (field: InquiryField, error: string) =>
    ({ ok: false, field, error }) as const;

  const app = text(input.app);
  const kind = inquiryKinds.find(({ id }) => id === input.kind)?.id;
  const version = text(input.version);
  const os = text(input.os);
  const name = text(input.name);
  const email = text(input.email);
  const message = text(input.message);

  if (!inquiryApps.some(({ id }) => id === app))
    return fail("app", "어떤 앱에 대한 문의인지 골라 주세요.");
  if (!kind) return fail("kind", "문의 종류를 골라 주세요.");
  if (version && (length(version) > limits.version || !VERSION.test(version)))
    return fail("version", "버전은 0.1.0처럼 적어 주세요.");
  if (length(os) > limits.os)
    return fail("os", `OS 정보는 ${limits.os}자까지 보낼 수 있습니다.`);
  if (!name) return fail("name", "이름을 적어 주세요.");
  if (length(name) > limits.name)
    return fail("name", `이름은 ${limits.name}자까지 적을 수 있습니다.`);
  if (!email) return fail("email", "답을 받을 이메일을 적어 주세요.");
  if (length(email) > limits.email || !EMAIL.test(email))
    return fail("email", "이메일 주소가 맞는지 확인해 주세요.");
  if (!message) return fail("message", "내용을 적어 주세요.");
  if (length(message) > limits.message)
    return fail(
      "message",
      `내용은 ${limits.message.toLocaleString("ko-KR")}자까지 적을 수 있습니다.`,
    );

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
