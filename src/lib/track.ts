import "server-only";
import { getSupabaseClient } from "@/lib/supabase/client";

/**
 * 방문, 다운로드, 업데이트 확인을 남긴다. 쿠키를 쓰지 않고, IP 는 DB 가 하루짜리 지문을 만드는 데만 쓴다.
 * 값의 규칙은 supabase/migrations 의 site_events 와 맞춰 둔다.
 */
export type SiteEvent =
  | {
      kind: "view";
      path: string;
      app?: string;
      lang: "ko" | "en";
      referrer?: string;
      utmSource?: string;
    }
  /** 앱을 다운로드하거나 게임을 연 것 */
  | { kind: "download"; app: string; referrer?: string }
  | { kind: "update_check"; app: string; version?: string };

const BOT =
  /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios|node-fetch|facebookexternalhit|kakaotalk-scrap|yeti\/|\bdaum\/|googleother|google-inspectiontool|mediapartners/i;

/** 운영 사이트에서만 남긴다. 다른 곳에서 시험하려면 TRACK_EVENTS=1 */
const enabled = () =>
  process.env.VERCEL_ENV === "production" || process.env.TRACK_EVENTS === "1";

/** 기기와 운영체제, 브라우저. 다운로드(download/route.ts)도 이것으로 보낼 곳을 고른다 */
export function readAgent(agent: string) {
  const tablet = /iPad|Tablet|Android(?!.*Mobile)/i.test(agent);
  const device = tablet
    ? "tablet"
    : /Mobi|iPhone|Android/i.test(agent)
      ? "mobile"
      : "desktop";
  const os = /iPhone|iPad/i.test(agent)
    ? "ios"
    : /Android/i.test(agent)
      ? "android"
      : /Mac OS X|Macintosh/i.test(agent)
        ? "macos"
        : /Windows/i.test(agent)
          ? "windows"
          : /Linux|X11/i.test(agent)
            ? "linux"
            : "other";
  const browser = /SamsungBrowser/i.test(agent)
    ? "samsung"
    : /Edg/i.test(agent)
      ? "edge"
      : /Firefox|FxiOS/i.test(agent)
        ? "firefox"
        : /Chrome|CriOS/i.test(agent)
          ? "chrome"
          : /Safari/i.test(agent)
            ? "safari"
            : "other";
  return { device, os, browser };
}

/** 들어온 곳의 호스트만 남긴다. 우리 사이트 안에서 옮겨 다닌 것은 뺀다 */
export function referrerHost(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  try {
    const host = new URL(value).hostname.replace(/^www\./, "");
    return host && host !== "wooncloud.com" ? host.slice(0, 120) : undefined;
  } catch {
    return undefined;
  }
}

export async function track(headers: Headers, event: SiteEvent): Promise<void> {
  const agent = headers.get("user-agent") ?? "";
  if (!enabled()) return;
  // 감시(scripts/watch.mjs)가 살펴본 것은 세지 않는다
  if (agent.startsWith("wooncloud-watch")) return;
  // 업데이트 확인은 앱이 보내므로 브라우저 이름이 없다
  const fromApp = event.kind === "update_check";
  if (!fromApp && (!agent || BOT.test(agent))) return;

  const country = headers.get("x-vercel-ip-country") ?? "";
  const version = fromApp ? event.version : undefined;

  try {
    const { error } = await getSupabaseClient()
      .rpc("record_event", {
        p_kind: event.kind,
        p_ip:
          headers.get("x-real-ip") ??
          headers.get("x-forwarded-for")?.split(",")[0].trim() ??
          "",
        p_agent: agent.slice(0, 400),
        p_path: event.kind === "view" ? event.path.slice(0, 200) : null,
        p_app: event.app ?? null,
        p_app_version:
          version && /^[0-9A-Za-z.+-]{1,32}$/.test(version) ? version : null,
        p_lang: event.kind === "view" ? event.lang : null,
        p_referrer: fromApp ? null : (event.referrer ?? null),
        p_utm_source:
          event.kind === "view"
            ? (event.utmSource?.slice(0, 60) ?? null)
            : null,
        p_country: /^[A-Z]{2}$/.test(country) ? country : null,
        ...(fromApp
          ? { p_device: null, p_os: null, p_browser: null }
          : (({ device, os, browser }) => ({
              p_device: device,
              p_os: os,
              p_browser: browser,
            }))(readAgent(agent))),
      })
      .abortSignal(AbortSignal.timeout(1500));
    if (error) console.error("기록 실패:", error.code, error.message);
  } catch (error) {
    // 기록하지 못해도 페이지와 다운로드는 그대로 되어야 한다
    console.error(
      "기록 실패:",
      error instanceof Error ? error.name : "알 수 없는 오류",
    );
  }
}
