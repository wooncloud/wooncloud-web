import "server-only";
import { scrub, scrubPath } from "@/lib/scrub";
import { getSupabaseClient } from "@/lib/supabase/client";

/**
 * 오류와 보안 신호를 Supabase 의 site_errors 에 남긴다. 읽는 곳은 어드민이고, 이슈에는 횟수만 나간다.
 * 값의 규칙은 supabase/migrations 의 site_errors 와 맞춰 둔다.
 *
 * Next 14 는 POST fetch 도 데이터 캐시에 담는다. 부르는 라우트에
 * `export const fetchCache = "force-no-store"` 가 없으면 같은 오류의 횟수가 늘지 않는다.
 *
 * Next 14 에는 서버 오류를 한곳에서 받는 onRequestError 가 없다(15 부터 있다). 그래서
 *  - 라우트에서 잡은 오류는 reportError 로,
 *  - 라우트에서 못 잡은 오류는 withReport 로,
 *  - 페이지를 그리다 난 오류는 error.tsx 가 digest 를 /api/error 로 보내서 남긴다.
 */

/** 운영 사이트에서만 남긴다. 다른 곳에서 시험하려면 방문 기록과 같이 TRACK_EVENTS=1 */
const enabled = () =>
  process.env.VERCEL_ENV === "production" || process.env.TRACK_EVENTS === "1";

type Kind = "error" | "security";
type Source = "server" | "browser";

async function record(entry: {
  kind: Kind;
  source: Source;
  /** name 과 message 는 바깥에서 온 글이면 scrub 을 거친 뒤 넘긴다 */
  name: string;
  message: string;
  path?: string;
}): Promise<void> {
  if (!enabled()) return;
  const release = process.env.VERCEL_GIT_COMMIT_SHA ?? "";

  try {
    const { error } = await getSupabaseClient()
      .rpc("record_error", {
        p_kind: entry.kind,
        p_source: entry.source,
        p_name: entry.name,
        p_message: entry.message,
        p_path: scrubPath(entry.path) ?? null,
        p_release: /^[0-9a-f]{7,40}$/.test(release) ? release : null,
      })
      .abortSignal(AbortSignal.timeout(1500));
    if (error) console.error("오류 기록 실패:", error.code, error.message);
  } catch (error) {
    // 기록하지 못해도 사이트는 하던 대로 답해야 한다
    console.error(
      "오류 기록 실패:",
      error instanceof Error ? error.name : "알 수 없는 오류",
    );
  }
}

/** notFound(), redirect(), 동적 렌더링 전환은 Next 가 오류처럼 던지지만 고장이 아니다 */
function isNextSignal(error: unknown): boolean {
  const digest = (error as { digest?: unknown } | null)?.digest;
  return (
    typeof digest === "string" &&
    /^(NEXT_|DYNAMIC_SERVER_USAGE|BAILOUT_TO_CLIENT_SIDE_RENDERING)/.test(
      digest,
    )
  );
}

const text = (value: unknown) => (typeof value === "string" ? value : "");

export async function reportError(
  error: unknown,
  {
    path,
    kind = "error",
    source = "server",
  }: { path?: string; kind?: Kind; source?: Source } = {},
): Promise<void> {
  if (isNextSignal(error)) return;
  // Supabase 는 Error 가 아닌 { code, message } 를 돌려주기도 한다
  const { name, message } = (
    error && typeof error === "object" ? error : { message: String(error) }
  ) as { name?: unknown; message?: unknown };
  await record({
    kind,
    source,
    name: scrub(text(name), 120) || "Error",
    message: scrub(text(message)),
    path,
  });
}

/**
 * 서버가 페이지를 그리다 난 오류. 브라우저에는 메시지 없이 digest 만 온다.
 * digest 는 로그에서 찾을 번호라 지우지 않는다. 숫자인지는 부르는 쪽이 확인한다.
 * 지문은 message 의 숫자를 빼고 만들므로, 서로 다른 오류가 합쳐지지 않게 name 에도 넣는다.
 * 브라우저가 보낸 값은 지어낼 수 있어 source 는 browser 다.
 */
export const reportRenderError = (digest: string, path: string) =>
  record({
    kind: "error",
    source: "browser",
    name: `ServerRenderError ${digest}`,
    message: `Vercel 로그에서 digest ${digest} 를 찾으면 메시지가 있다`,
    path,
  });

/** 라우트에서 못 잡은 오류를 남기고 그대로 다시 던진다. 답은 전과 같이 500 이다 */
export function withReport<Args extends unknown[]>(
  path: string,
  handler: (...args: Args) => Response | Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args) => {
    try {
      return await handler(...args);
    } catch (error) {
      await reportError(error, { path });
      throw error;
    }
  };
}

const BURST = 20;
const WINDOW_MS = 10 * 60 * 1000;
const bursts = new Map<string, { since: number; count: number }>();

const blockedReasons = {
  BlockedCrossSite: "다른 곳에서 보낸 요청",
  BlockedTooLarge: "지나치게 큰 요청",
  BlockedTooMany: "지나치게 잦은 요청",
};

/**
 * 사이트가 막아 낸 요청을 센다. 흔한 봇이 한두 번 찔러 보는 것은 남기지 않고,
 * 10분 안에 20번이 되면 한 번만 남긴다. 그래서 site_errors 의 count 는 몰려온 횟수다.
 * 서버가 여러 대면 대마다 세므로 어림이다. path 에는 코드에 적힌 주소만 넣는다.
 */
export async function reportBlocked(
  reason: keyof typeof blockedReasons,
  path: string,
): Promise<void> {
  const key = `${reason} ${path}`;
  const now = Date.now();
  const last = bursts.get(key);
  const burst =
    last && now - last.since < WINDOW_MS ? last : { since: now, count: 0 };
  burst.count += 1;
  bursts.set(key, burst);
  if (burst.count !== BURST) return;

  await record({
    kind: "security",
    source: "server",
    name: reason,
    message: `${blockedReasons[reason]}을 10분 안에 ${BURST}번 막음`,
    path,
  });
}
