import { api } from "./api.ts";

const POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");

/** 모든 답에 붙는 머리말. 문의가 오가는 곳이라 어디에도 남기지 않는다. 공개 사이트에도 있는 글꼴만 브라우저에 둔다 */
export function secure(response: Response): Response {
  const headers = new Headers(response.headers);
  const font = response.ok && headers.get("Content-Type") === "font/woff2";
  headers.set("Content-Security-Policy", POLICY);
  headers.set("Cache-Control", font ? "private, max-age=31536000, immutable" : "no-store");
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  headers.set("Permissions-Policy", "camera=(), geolocation=(), microphone=()");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("Strict-Transport-Security", "max-age=31536000");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/** 확인을 마친 요청을 다룬다 */
export async function handle(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/"))
    return secure(await api(request, url, env));
  if (request.method !== "GET" && request.method !== "HEAD")
    return secure(new Response(null, { status: 405 }));
  return secure(await env.ASSETS.fetch(request));
}
