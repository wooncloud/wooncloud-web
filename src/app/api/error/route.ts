import { clientIp, createLimit, sameOrigin } from "@/lib/guard";
import { reportBlocked, reportError } from "@/lib/report";

export const dynamic = "force-dynamic";

const PATH = "/api/error";
const MAX_CHARS = 4000;
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview/i;

// 고장 하나가 모든 방문자에게서 쏟아져도 DB 가 받는 양을 막는다
const overLimit = createLimit({ each: 5, all: 15 });

const reply = (status: number) => new Response(null, { status });

/** 브라우저에서 난 오류를 ErrorBeacon 과 오류 화면이 보낸다 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    await reportBlocked("BlockedCrossSite", PATH);
    return reply(403);
  }

  const tooLarge =
    Number(request.headers.get("content-length")) > MAX_CHARS * 4;
  const raw = tooLarge ? "" : await request.text();
  if (tooLarge || raw.length > MAX_CHARS) {
    await reportBlocked("BlockedTooLarge", PATH);
    return reply(413);
  }

  let body: Record<string, unknown> | null;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400);
  }
  const { name, message, path } = body ?? {};
  if (typeof message !== "string" || typeof path !== "string")
    return reply(400);

  if (BOT.test(request.headers.get("user-agent") ?? "bot")) return reply(204);

  const over = overLimit(clientIp(request));
  // 모두의 합이 넘친 것은 고장이 퍼진 것이지 이상한 요청이 아니다
  if (over === "one") await reportBlocked("BlockedTooMany", PATH);
  if (over) return reply(429);

  await reportError({ name, message }, { path, source: "browser" });
  return reply(204);
}
