import { NextResponse } from "next/server";
import { clientIp, createLimit, sameOrigin } from "@/lib/guard";
import { isLang, type Lang } from "@/lib/i18n";
import { notifyInquiry } from "@/lib/notify";
import { reportBlocked, reportError } from "@/lib/report";
import { getSupabaseClient } from "@/lib/supabase/client";
import { checkInquiry, TRAP_FIELD } from "@/lib/support";

export const dynamic = "force-dynamic";

/** 가장 긴 문의(한글 5,000자)도 넉넉히 들어가는 크기 */
const MAX_BYTES = 32 * 1024;

const overLimit = createLimit({ each: 5, all: 60 });

/** 보낸 사람이 보던 페이지의 언어로 답한다 */
const text = {
  ko: {
    unreadable: "보낸 내용을 읽지 못했습니다. 다시 보내 주세요.",
    trapped:
      "자동으로 보낸 문의로 보여 받지 않았습니다. 페이지를 새로 고친 뒤 다시 보내 주세요.",
    tooMany: "문의가 너무 자주 왔습니다. 10분 뒤에 다시 보내 주세요.",
    unsaved: "문의를 저장하지 못했습니다. 잠시 뒤에 다시 보내 주세요.",
  },
  en: {
    unreadable: "Your message couldn’t be read. Send it again.",
    trapped:
      "This looked like an automated message, so it wasn’t accepted. Reload the page and send it again.",
    tooMany: "Too many messages. Try again in 10 minutes.",
    unsaved: "Your message couldn’t be saved. Try again in a little while.",
  },
};

/** 본문을 읽지 못했을 때만 쓴다. 문의 폼은 언제나 lang 을 함께 보낸다 */
const browserLang = (request: Request): Lang =>
  /^\s*en\b/i.test(request.headers.get("accept-language") ?? "") ? "en" : "ko";

const reject = (error: string, status: number, field?: string) =>
  NextResponse.json({ error, field }, { status });

async function readBody(
  request: Request,
): Promise<Record<string, unknown> | null> {
  const raw = await request.text();
  if (Buffer.byteLength(raw) > MAX_BYTES) {
    await reportBlocked("BlockedTooLarge", "/api/support");
    return null;
  }
  try {
    const body: unknown = JSON.parse(raw);
    return body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    await reportBlocked("BlockedCrossSite", "/api/support");
    return reject(text[browserLang(request)].unreadable, 403);
  }

  const body = await readBody(request);
  const lang = isLang(body?.lang) ? body.lang : browserLang(request);
  const t = text[lang];
  if (!body) return reject(t.unreadable, 400);

  // 자동 완성이 숨은 칸을 채웠을 수도 있으니, 보낸 척하지 않고 실패로 알린다
  if (body[TRAP_FIELD]) return reject(t.trapped, 400);

  const checked = checkInquiry(body, lang);
  if (!checked.ok) return reject(checked.error, 400, checked.field);

  // 잘못 적어 다시 보내는 것은 세지 않도록 저장하기 바로 앞에서 센다
  const over = overLimit(clientIp(request));
  if (over === "one") await reportBlocked("BlockedTooMany", "/api/support");
  if (over) return reject(t.tooMany, 429);

  try {
    // anon 에게는 읽기 권한이 없으므로 저장한 행을 돌려받지 않는다
    const { error } = await getSupabaseClient()
      .from("app_inquiries")
      .insert(checked.value)
      .abortSignal(AbortSignal.timeout(8000));
    // 잠깐 많이 온 것은 고장이 아니다. 테이블이 가득 찬 것(PT507)은 기다려도 풀리지 않으니 오류로 남겨 이슈를 연다
    if (error?.code === "PT429") {
      await reportBlocked("BlockedTooMany", "/api/support");
      return reject(t.tooMany, 429);
    }
    if (error) throw new Error(`${error.code ?? ""} ${error.message}`);
  } catch (error) {
    console.error(
      "문의 저장 실패:",
      error instanceof Error ? error.message : "알 수 없는 오류",
    );
    await reportError(error, { path: "/api/support" });
    return reject(t.unsaved, 502);
  }

  await notifyInquiry(checked.value);
  return NextResponse.json({ ok: true }, { status: 201 });
}
