import { appPath, downloadUrl, getApp, isAppOs } from "@/lib/data/apps";
import { readAgent, referrerHost, track } from "@/lib/track";

export const dynamic = "force-dynamic";

/**
 * 최신 설치 파일이나 스토어로 보낸다. 아직 내놓지 않은 앱이거나 맥용이 아직이면 앱 페이지로 보낸다.
 * 어디로 보낼지는 브라우저의 운영체제를 보고 고르고, ?os=mac 이나 ?os=windows 가 있으면 그것을 따른다
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const app = getApp((await params).slug);
  if (!app) return new Response(null, { status: 404 });

  const asked = new URL(request.url).searchParams.get("os");
  const { os } = readAgent(request.headers.get("user-agent") ?? "");
  const url = downloadUrl(
    app,
    isAppOs(asked) ? asked : os === "windows" ? "windows" : "mac",
  );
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
