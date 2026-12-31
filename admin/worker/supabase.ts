interface SupabaseConfig {
  SUPABASE_URL?: string;
  SUPABASE_SECRET_KEY?: string;
}

/** 화면에 그대로 보여 줘도 되는 말만 담는다 */
export class Failure extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** DB 함수를 부른다. 키는 여기서만 쓰고 밖으로 내보내지 않는다 */
export async function rpc<T>(
  env: SupabaseConfig,
  name: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  const url = env.SUPABASE_URL;
  const key = env.SUPABASE_SECRET_KEY;
  if (!url || !key)
    throw new Failure(503, "Supabase 주소나 키가 설정되지 않았습니다.");

  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
    // 새 secret 키는 브라우저에서 온 것처럼 보이면 거절된다
    "User-Agent": "admin-worker",
  };
  // 옛 service_role 키는 JWT 라서 Authorization 에도 넣어야 한다. 새 키(sb_secret_)는 넣으면 안 된다
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;

  let response: Response;
  try {
    response = await fetch(new URL(`/rest/v1/rpc/${name}`, url), {
      method: "POST",
      headers,
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error(
      JSON.stringify({
        message: "Supabase 에 닿지 못함",
        rpc: name,
        error: error instanceof Error ? error.name : "unknown",
      }),
    );
    throw new Failure(502, "자료를 가져오지 못했습니다. 잠시 뒤 다시 해 주세요.");
  }

  if (!response.ok) {
    // PostgREST 의 message 와 details 에는 문의 내용이 섞일 수 있어 코드만 남긴다
    const body: { code?: unknown } = await response
      .json<{ code?: unknown }>()
      .catch(() => ({}));
    const code = typeof body?.code === "string" ? body.code.slice(0, 20) : "";
    console.error(
      JSON.stringify({
        message: "Supabase 가 거절함",
        rpc: name,
        status: response.status,
        code,
      }),
    );
    throw new Failure(
      502,
      code === "PGRST202"
        ? "DB 에 어드민 함수가 없습니다. 마이그레이션을 적용했는지 확인해 주세요."
        : `자료를 가져오지 못했습니다 (${code || response.status}).`,
    );
  }
  return response.json<T>();
}
