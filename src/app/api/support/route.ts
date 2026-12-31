import { NextResponse } from "next/server";
import { notifyInquiry } from "@/lib/notify";
import { getSupabaseClient } from "@/lib/supabase/client";
import { checkInquiry, TRAP_FIELD } from "@/lib/support";

export const dynamic = "force-dynamic";
// Next 14 는 POST fetch 도 데이터 캐시에 담는다. 저장과 알림은 매번 실제로 보내야 한다.
export const fetchCache = "force-no-store";

/** 가장 긴 문의(한글 5,000자)도 넉넉히 들어가는 크기 */
const MAX_BYTES = 32 * 1024;

const reject = (error: string, status: number, field?: string) =>
  NextResponse.json({ error, field }, { status });

async function readBody(
  request: Request,
): Promise<Record<string, unknown> | null> {
  const raw = await request.text();
  if (Buffer.byteLength(raw) > MAX_BYTES) return null;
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
  const body = await readBody(request);
  if (!body)
    return reject("보낸 내용을 읽지 못했습니다. 다시 보내 주세요.", 400);

  // 자동 완성이 숨은 칸을 채웠을 수도 있으니, 보낸 척하지 않고 실패로 알린다
  if (body[TRAP_FIELD])
    return reject(
      "자동으로 보낸 문의로 보여 받지 않았습니다. 페이지를 새로 고친 뒤 다시 보내 주세요.",
      400,
    );

  const checked = checkInquiry(body);
  if (!checked.ok) return reject(checked.error, 400, checked.field);

  try {
    // anon 에게는 읽기 권한이 없으므로 저장한 행을 돌려받지 않는다
    const { error } = await getSupabaseClient()
      .from("app_inquiries")
      .insert(checked.value)
      .abortSignal(AbortSignal.timeout(8000));
    if (error) throw new Error(`${error.code ?? ""} ${error.message}`);
  } catch (error) {
    console.error(
      "문의 저장 실패:",
      error instanceof Error ? error.message : "알 수 없는 오류",
    );
    return reject(
      "문의를 저장하지 못했습니다. 잠시 뒤에 다시 보내 주세요.",
      502,
    );
  }

  await notifyInquiry(checked.value);
  return NextResponse.json({ ok: true }, { status: 201 });
}
