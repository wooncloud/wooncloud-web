import SupportForm from "./SupportForm";
import type { LangProps } from "@/lib/i18n";
import { generatePageMetadata } from "@/lib/metadata";
import { checkPrefill } from "@/lib/support";

const text = {
  ko: {
    title: "문의",
    description:
      "운구름이 만든 앱에 대한 질문, 버그, 제안을 보내는 곳입니다. 답은 이메일로 드립니다.",
  },
  en: {
    title: "Support",
    description:
      "Send a question, bug report or idea about wooncloud’s apps. Replies come by email.",
  },
};

export function generateMetadata({ params: { lang } }: LangProps) {
  const { title, description } = text[lang];
  return generatePageMetadata({ lang, title, description, path: "/support" });
}

export default function SupportPage({
  params: { lang },
  searchParams,
}: LangProps & {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const t = text[lang];
  const prefill = checkPrefill(searchParams);

  return (
    <div className="wrap max-w-[41rem] pt-10 md:pt-16">
      <h1 className="text-[1.625rem] font-bold leading-tight tracking-[-0.03em] md:text-[2rem]">
        {t.title}
      </h1>
      {/* 연 앱이 바뀌면 폼을 새로 만든다. 남겨 두면 고른 앱과 적던 글이 서로 다른 문의에서 온다 */}
      <SupportForm key={prefill.app} lang={lang} prefill={prefill} />
    </div>
  );
}
