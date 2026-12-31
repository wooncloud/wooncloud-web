import type { Inquiry } from "../shared/types.ts";
import { appName, GENERAL } from "../shared/apps.ts";
import { when } from "./format.ts";

/** 메일 앱에 따라 긴 주소를 자르므로 원문은 앞부분만 옮긴다 */
const QUOTE = 500;

/** 메일 앱을 여는 주소. 이메일도 남이 적은 글자라, ?bcc= 같은 것이 끼어들지 못하게 모두 바꿔 적는다 */
export function mailLink({ email, app, name, message, created_at }: Pick<Inquiry, "email" | "app" | "name" | "message" | "created_at">): string {
  const letters = Array.from(message);
  const quoted = letters.slice(0, QUOTE).join("") + (letters.length > QUOTE ? "…" : "");
  const subject = app === GENERAL ? "Re: 운구름에게 보내신 문의" : `Re: ${appName(app)} 문의`;
  const body = [
    `${name} 님, 안녕하세요.`,
    "",
    "",
    "",
    `--- ${when(created_at)}에 보내신 글 ---`,
    ...quoted.split(/\r?\n/).map((line) => `> ${line}`),
  ].join("\r\n");
  const address = encodeURIComponent(email).replace("%40", "@");
  return `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
