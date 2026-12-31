import { getApp, releaseFileUrl } from "@/lib/data/apps";
import { track } from "@/lib/track";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

/**
 * 앱 안의 업데이터가 새 버전을 물어보는 주소. 이미 설치된 앱에 박히므로 바꾸지 않는다.
 * 앱은 ?v=<쓰고 있는 버전> 을 붙여 묻는다. 어느 버전이 얼마나 쓰이는지 여기서 센다.
 * 아직 내놓지 않은 앱에는 204 로 답하고, Tauri 업데이터는 이를 "새 버전 없음"으로 읽는다.
 */
export async function GET(
  request: Request,
  { params }: { params: { slug: string } },
) {
  const app = getApp(params.slug);
  if (!app) return new Response(null, { status: 404 });

  await track(request.headers, {
    kind: "update_check",
    app: app.slug,
    version: new URL(request.url).searchParams.get("v") ?? undefined,
  });

  const headers = { "Cache-Control": "no-store" };
  const url = releaseFileUrl(app, "latest.json");
  return url
    ? new Response(null, {
        status: 302,
        headers: { ...headers, Location: url },
      })
    : new Response(null, { status: 204, headers });
}
