import { denyReason } from "./access.ts";
import { handle, secure } from "./app.ts";
import { wakeWatch } from "./wake.ts";

/** 배포하는 입구. 화면 파일까지 모든 요청이 여기를 지난다(wrangler.jsonc 의 run_worker_first) */
export default {
  async fetch(request, env) {
    const reason = await denyReason(request, env);
    if (reason) {
      console.warn(JSON.stringify({ message: "막은 요청", reason }));
      return secure(
        new Response("들어올 수 없습니다. 로그인을 다시 해 주세요.", {
          status: 403,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        }),
      );
    }
    return handle(request, env);
  },

  async scheduled(_controller, env) {
    await wakeWatch(env);
  },
} satisfies ExportedHandler<Env>;
