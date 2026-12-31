import { handle, secure } from "./app.ts";

/**
 * 로컬에서만 쓰는 입구. 로그인 확인이 없다.
 * 배포하는 입구(index.ts)는 이 파일을 불러오지 않으므로 배포본에는 확인을 건너뛰는 코드가 아예 없다.
 * 이 파일을 쓰는 wrangler.dev.jsonc 에는 주소가 없고, 잘못 올라가더라도 localhost 가 아니면 답하지 않는다.
 */
const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);

export default {
  async fetch(request, env) {
    if (!LOCAL.has(new URL(request.url).hostname))
      return secure(new Response("local-entry-only", { status: 403 }));
    return handle(request, env);
  },
} satisfies ExportedHandler<Env>;
