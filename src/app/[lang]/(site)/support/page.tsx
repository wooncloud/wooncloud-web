import SupportForm from "./SupportForm";
import { generatePageMetadata } from "@/lib/metadata";
import type { LangProps } from "@/lib/i18n";
import { checkPrefill } from "@/lib/support";

export function generateMetadata({ params }: LangProps) {
  return generatePageMetadata({
    lang: params.lang,
    title: "문의",
    description:
      "운구름이 만든 앱에 대한 문의, 버그, 제안을 보내는 곳입니다. 답은 이메일로 드립니다.",
    path: "/support",
  });
}

export default function SupportPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 pt-10 [word-break:keep-all] sm:px-6 sm:pt-16">
      <h1 className="text-4xl font-extrabold tracking-tight">문의</h1>
      <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
        앱을 쓰다 막힌 곳, 버그, 있었으면 하는 기능을 보내 주세요. 답은 이메일로
        드립니다.
      </p>
      <SupportForm prefill={checkPrefill(searchParams)} />
    </div>
  );
}
