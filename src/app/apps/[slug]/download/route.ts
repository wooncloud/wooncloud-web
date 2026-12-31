import { appPath, getApp, releaseFileUrl } from "@/lib/data/apps";
import { referrerHost, track } from "@/lib/track";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

/** 최신 설치 파일로 보낸다. 아직 내놓지 않은 앱이면 앱 페이지로 보낸다 */
export async function GET(
  request: Request,
  { params }: { params: { slug: string } },
) {
  const app = getApp(params.slug);
  if (!app) return new Response(null, { status: 404 });

  const url = releaseFileUrl(app);
  if (url)
    await track(request.headers, {
      kind: "download",
      app: app.slug,
      referrer: referrerHost(request.headers.get("referer")),
    });

  return new Response(null, {
    status: 302,
    headers: {
      Location: url ?? appPath(app.slug),
      "Cache-Control": "no-store",
    },
  });
}
