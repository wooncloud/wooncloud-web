import { getApp, updateUrl } from "@/lib/data/apps";
import { track } from "@/lib/track";

export const dynamic = "force-dynamic";

/**
 * 앱 안의 업데이터가 새 버전을 물어보는 주소. 이미 설치된 앱에 박히므로 바꾸지 않는다.
 * 앱은 ?v=<쓰고 있는 버전> 을 붙여 묻는다. 어느 버전이 얼마나 쓰이는지 여기서 센다.
 * 아직 내놓지 않은 앱에는 204 로 답하고, Tauri 업데이터는 이를 "새 버전 없음"으로 읽는다.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const app = getApp((await params).slug);
  // 브라우저에서 하는 게임에는 업데이터가 없다
  if (!app || app.status === "web") return new Response(null, { status: 404 });

  await track(request.headers, {
    kind: "update_check",
    app: app.slug,
    version: new URL(request.url).searchParams.get("v") ?? undefined,
  });

  const headers = { "Cache-Control": "no-store" };
  const url = updateUrl(app);
  return url
    ? new Response(null, {
        status: 302,
        headers: { ...headers, Location: url },
      })
    : new Response(null, { status: 204, headers });
}
