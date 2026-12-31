import { reportBlocked, reportError, reportRenderError } from "@/lib/report";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

const PATH = "/api/error";
const MAX_CHARS = 4000;
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview/i;

// 고장 하나가 모든 방문자에게서 쏟아져도 DB 가 받는 양을 막는다. IP 는 10분 동안 메모리에만 둔다
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ALL = 15;
const MAX_EACH = 5;
const recent = { since: 0, all: 0, each: new Map<string, number>() };

function overLimit(ip: string): "one" | "all" | null {
  const now = Date.now();
  if (now - recent.since > WINDOW_MS) {
    recent.since = now;
    recent.all = 0;
    recent.each.clear();
  }
  const mine = recent.each.get(ip) ?? 0;
  if (mine >= MAX_EACH) return "one";
  if (recent.all >= MAX_ALL) return "all";
  recent.each.set(ip, mine + 1);
  recent.all += 1;
  return null;
}

const reply = (status: number) => new Response(null, { status });

/** 브라우저에서 난 오류를 ErrorBeacon 과 오류 화면이 보낸다 */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (
    !origin ||
    !host ||
    !URL.canParse(origin) ||
    new URL(origin).host !== host
  ) {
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
  const { name, message, path, digest } = body ?? {};
  if (typeof message !== "string" || typeof path !== "string")
    return reply(400);

  if (BOT.test(request.headers.get("user-agent") ?? "bot")) return reply(204);

  const ip =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "";
  const over = overLimit(ip);
  // 모두의 합이 넘친 것은 고장이 퍼진 것이지 이상한 요청이 아니다
  if (over === "one") await reportBlocked("BlockedTooMany", PATH);
  if (over) return reply(429);

  if (typeof digest === "string" && /^\d{1,20}$/.test(digest))
    await reportRenderError(digest, path);
  else await reportError({ name, message }, { path, source: "browser" });
  return reply(204);
}
