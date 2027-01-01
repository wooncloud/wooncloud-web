const WATCH =
  "https://api.github.com/repos/wooncloud/wooncloud-web/actions/workflows/watch.yml/dispatches";

/**
 * GitHub 의 예약 실행은 자주 빠진다. 그래서 여기서 15분마다 사이트 감시를 깨운다.
 * 토큰은 이 저장소의 Actions 만 켤 수 있는 것을 쓴다. 없으면 GitHub 의 예약에만 맡긴다.
 */
export async function wakeWatch(env: Pick<Env, "WATCH_TOKEN">): Promise<void> {
  if (!env.WATCH_TOKEN) {
    console.warn(JSON.stringify({ message: "감시를 깨울 토큰이 없음" }));
    return;
  }
  const response = await fetch(WATCH, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${env.WATCH_TOKEN}`,
      "Content-Type": "application/json",
      "User-Agent": "wooncloud-admin",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    // 의존성 취약점은 하루 한 번 도는 예약이 본다
    body: JSON.stringify({ ref: "master", inputs: { audit: "false" } }),
    signal: AbortSignal.timeout(10_000),
  });
  await response.body?.cancel();
  // 던지면 Cloudflare 의 실행 기록에 실패로 남는다. 답의 본문은 남기지 않는다
  if (!response.ok) throw new Error(`감시를 깨우지 못함: ${response.status}`);
}
