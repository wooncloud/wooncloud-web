/** 바깥에서 오는 POST 를 받기 전에 보는 것 */

/** 우리 페이지가 보낸 요청인지. 브라우저는 POST 에 언제나 Origin 을 붙인다 */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  return Boolean(
    origin && host && URL.canParse(origin) && new URL(origin).host === host,
  );
}

export const clientIp = (request: Request): string =>
  request.headers.get("x-real-ip") ??
  request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
  "";

/**
 * 10분마다 새로 세는 횟수 제한. IP 는 메모리에만 둔다.
 * 서버가 여러 대면 대마다 따로 세므로 어림이고, 넘을 수 없는 한도는 DB 에 있다.
 * 넘으면 한 사람이 넘긴 것인지("one") 모두 합쳐 넘긴 것인지("all") 알려 준다
 */
export function createLimit({ each, all }: { each: number; all: number }) {
  const WINDOW_MS = 10 * 60 * 1000;
  let since = 0;
  let total = 0;
  const byIp = new Map<string, number>();

  return (ip: string): "one" | "all" | null => {
    const now = Date.now();
    if (now - since > WINDOW_MS) {
      since = now;
      total = 0;
      byIp.clear();
    }
    const mine = byIp.get(ip) ?? 0;
    if (mine >= each) return "one";
    if (total >= all) return "all";
    byIp.set(ip, mine + 1);
    total += 1;
    return null;
  };
}
