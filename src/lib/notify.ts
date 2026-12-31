import "server-only";
import { inquiryApps, inquiryKinds, type Inquiry } from "@/lib/support";

/**
 * 새 문의가 왔다는 것만 Discord 로 알린다. 이름, 이메일, 내용은 보내지 않는다.
 * 웹훅 주소는 서버에서만 읽고, 없으면 알리지 않는다.
 */
export async function notifyInquiry(
  inquiry: Pick<Inquiry, "app" | "app_version" | "kind">,
): Promise<void> {
  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return;

  const app = inquiryApps.find(({ id }) => id === inquiry.app)?.label;
  const kind = inquiryKinds.find(({ id }) => id === inquiry.kind)?.label;

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        allowed_mentions: { parse: [] },
        embeds: [
          {
            title: "새 문의가 왔습니다",
            color: 0x5865f2,
            fields: [
              { name: "앱", value: app, inline: true },
              { name: "종류", value: kind, inline: true },
              {
                name: "버전",
                value: inquiry.app_version ?? "적지 않음",
                inline: true,
              },
            ],
            timestamp: new Date().toISOString(),
          },
        ],
      }),
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) console.error("Discord 알림 실패: HTTP", response.status);
  } catch (error) {
    // 오류 글에 웹훅 주소가 섞일 수 있어 종류만 남긴다
    console.error(
      "Discord 알림 실패:",
      error instanceof Error ? error.name : "알 수 없는 오류",
    );
  }
}
