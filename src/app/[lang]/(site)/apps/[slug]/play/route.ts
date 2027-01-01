import { appPath, getApp } from "@/lib/data/apps";
import { isLang, langPath } from "@/lib/i18n";
import { referrerHost, track } from "@/lib/track";

export const dynamic = "force-dynamic";

/**
 * 브라우저에서 하는 게임으로 보낸다. 다운로드하는 앱이면 앱 페이지로 보낸다.
 * 게임을 연 것도 다운로드와 같은 종류로 남긴다. 둘은 앱 이름으로 가른다
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ lang: string; slug: string }> },
) {
  const { lang, slug } = await params;
  const app = getApp(slug);
  if (!app || !isLang(lang)) return new Response(null, { status: 404 });

  const url = app.status === "web" ? app.url[lang] : null;
  // HEAD 로 주소만 살펴본 것은 연 것이 아니다
  if (url && request.method === "GET")
    await track(request.headers, {
      kind: "download",
      app: app.slug,
      referrer: referrerHost(request.headers.get("referer")),
    });

  return new Response(null, {
    status: 302,
    headers: {
      Location: url ?? langPath(lang, appPath(app.slug)),
      "Cache-Control": "no-store",
    },
  });
}
