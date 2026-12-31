import { useCallback, useEffect, useRef, useState } from "preact/hooks";

/** 로그인이 끝나면 Access 가 요청을 로그인 화면으로 돌린다. 그때는 새로 고쳐야 다시 들어온다 */
export class LoggedOut extends Error {
  constructor() {
    super("로그인이 끝났습니다. 새로 고치면 다시 로그인할 수 있습니다.");
  }
}

async function send<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, { ...init, redirect: "manual" });
  } catch (error) {
    if ((error as Error).name === "AbortError") throw error;
    throw new Error("서버에 닿지 못했습니다. 인터넷 연결을 확인해 주세요.");
  }
  const json = response.headers.get("Content-Type")?.includes("json");
  if (response.type === "opaqueredirect" || (!json && [401, 403].includes(response.status)))
    throw new LoggedOut();
  if (!json) throw new Error(`서버가 알 수 없는 답을 보냈습니다 (${response.status}).`);
  const body = await response.json();
  if (!response.ok) throw new Error(body?.error ?? `요청이 실패했습니다 (${response.status}).`);
  return body as T;
}

export const post = <T>(path: string, body: unknown) =>
  send<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export interface Loaded<T> {
  data?: T;
  error?: Error;
  loading: boolean;
  /** 자료를 받은 시각 */
  at?: number;
  reload: () => void;
  replace: (data: T) => void;
}

/**
 * 자료를 받아 온다. path 가 바뀌면 다시 받는다.
 * 다시 받는 동안 앞서 받은 것을 그대로 두어 화면이 튀지 않게 한다. keep 을 끄면 비운다.
 */
export function useApi<T>(path: string | null, { keep = true } = {}): Loaded<T> {
  const [state, setState] = useState<{ path: string | null; data?: T; error?: Error; loading: boolean; at?: number }>({
    path,
    loading: path !== null,
  });
  const [turn, setTurn] = useState(0);
  const shown = useRef<string | null>(null);

  useEffect(() => {
    if (path === null) {
      setState({ path, loading: false });
      return;
    }
    const abort = new AbortController();
    const same = shown.current === path;
    setState((now) => ({ path, data: keep || same ? now.data : undefined, at: now.at, loading: true }));
    send<T>(path, { signal: abort.signal }).then(
      (data) => {
        shown.current = path;
        setState({ path, data, loading: false, at: Date.now() });
      },
      (error: Error) => {
        if (!abort.signal.aborted)
          // 새로 고침에 실패했을 때, 옛 자료를 지금 것처럼 두지 않는다
          setState({ path, error, loading: false });
      },
    );
    return () => abort.abort();
  }, [path, turn, keep]);

  const reload = useCallback(() => setTurn((value) => value + 1), []);
  const replace = useCallback((data: T) => setState((now) => ({ ...now, data })), []);
  // path 가 막 바뀌어 아직 effect 가 돌기 전에도 남의 자료를 보이지 않는다
  const stale = state.path !== path;
  return {
    data: stale && !keep ? undefined : state.data,
    error: stale ? undefined : state.error,
    loading: stale ? path !== null : state.loading,
    at: state.at,
    reload,
    replace,
  };
}
