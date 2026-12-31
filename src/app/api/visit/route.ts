import { apps } from "@/lib/data/apps";
import { sameOrigin } from "@/lib/guard";
import { reportBlocked } from "@/lib/report";
import { referrerHost, track } from "@/lib/track";

export const dynamic = "force-dynamic";

const done = () => new Response(null, { status: 204 });

/** 페이지를 볼 때마다 VisitBeacon 이 부른다 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    await reportBlocked("BlockedCrossSite", "/api/visit");
    return new Response(null, { status: 403 });
  }

  const raw = await request.text();
  if (raw.length > 2000) {
    await reportBlocked("BlockedTooLarge", "/api/visit");
    return new Response(null, { status: 413 });
  }
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }

  const path = typeof body?.path === "string" ? body.path : "";
  if (!/^\/[^?#\s]*$/.test(path)) return new Response(null, { status: 400 });

  const slug = path.match(/^(?:\/en)?\/apps\/([^/]+)$/)?.[1];
  await track(request.headers, {
    kind: "view",
    path,
    app: apps.find((app) => app.slug === slug)?.slug,
    lang: body.lang === "en" ? "en" : "ko",
    referrer: referrerHost(body.referrer),
    utmSource: typeof body.utm === "string" && body.utm ? body.utm : undefined,
  });
  return done();
}
