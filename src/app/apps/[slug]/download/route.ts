import { appPath, downloadUrl, getApp } from "@/lib/data/apps";
import { referrerHost, track } from "@/lib/track";

export const dynamic = "force-dynamic";

/** 최신 설치 파일이나 앱스토어로 보낸다. 아직 내놓지 않은 앱이면 앱 페이지로 보낸다 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const app = getApp((await params).slug);
  if (!app) return new Response(null, { status: 404 });

  const url = downloadUrl(app);
  // HEAD 로 주소만 살펴본 것은 받은 것이 아니다
  if (url && request.method === "GET")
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
