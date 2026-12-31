import { getSupabaseClient } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

/** 누구나 보는 값이라 여기 적은 것만 내보낸다. 메시지, 경로, 버전은 어드민에서만 본다 */
interface OpenError {
  fingerprint: string;
  kind: string;
  source: string;
  count: number;
  first_seen: string;
  last_seen: string;
}

interface Health {
  site: "ok";
  db: "ok" | "down";
  checkedAt: string;
  /** 풀리지 않은 오류. 읽지 못했으면 null */
  errors: OpenError[] | null;
}

async function check(): Promise<Health> {
  const health: Health = {
    site: "ok",
    db: "down",
    checkedAt: new Date().toISOString(),
    errors: null,
  };
  try {
    const { data, error } = await getSupabaseClient()
      .rpc("open_errors")
      .abortSignal(AbortSignal.timeout(3000));
    if (error) {
      console.error("상태 확인 실패:", error.code, error.message);
      // 함수를 찾지 못했다는 답은 DB 가 살아 있고 마이그레이션만 빠졌다는 뜻이다
      if (error.code === "PGRST202") health.db = "ok";
      return health;
    }
    health.db = "ok";
    health.errors = (data as OpenError[]).map((row) => ({
      fingerprint: row.fingerprint,
      kind: row.kind,
      source: row.source,
      count: row.count,
      first_seen: row.first_seen,
      last_seen: row.last_seen,
    }));
  } catch (error) {
    console.error(
      "상태 확인 실패:",
      error instanceof Error ? error.name : "알 수 없는 오류",
    );
  }
  return health;
}

// 마구 불러도 DB 에는 서버 한 대가 10초에 한 번만 묻는다
const KEEP_MS = 10_000;
let latest: { at: number; health: Promise<Health> } | null = null;

/** 사이트와 DB 가 살아 있는지. scripts/watch.mjs 가 본다 */
export async function GET() {
  if (!latest || Date.now() - latest.at > KEEP_MS)
    latest = { at: Date.now(), health: check() };
  const health = await latest.health;
  return Response.json(health, {
    status: health.db === "ok" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
