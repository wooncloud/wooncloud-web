import { notFound } from "next/navigation";
import SupportForm from "./SupportForm";
import { helps } from "@/lib/data/help";
import { isLang, type Lang } from "@/lib/i18n";
import { generatePageMetadata } from "@/lib/metadata";
import { checkPrefill } from "@/lib/support";

const text = {
  ko: {
    title: "문의",
    description:
      "운구름이 만든 앱과 게임에 대한 질문, 버그, 제안을 보내는 곳입니다. 답은 이메일로 드립니다.",
  },
  en: {
    title: "Support",
    description:
      "Send a question, bug report or idea about wooncloud’s apps and games. Replies come by email.",
  },
};

interface Props {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * 물음표 뒤를 읽느라 요청마다 그리는 페이지에서는 layout 의 dynamicParams = false 가
 * 없는 언어(/En/support)를 막아 주지 않는다. 여기서 404 로 답한다.
 */
async function readLang(params: Props["params"]): Promise<Lang> {
  const { lang } = await params;
  return isLang(lang) ? lang : notFound();
}

export async function generateMetadata({ params }: Props) {
  const lang = await readLang(params);
  const { title, description } = text[lang];
  return generatePageMetadata({ lang, title, description, path: "/support" });
}

export default async function SupportPage({ params, searchParams }: Props) {
  const lang = await readLang(params);
  const prefill = checkPrefill(await searchParams);
  const t = text[lang];

  return (
    <div className="wrap max-w-[41rem] pt-10 md:pt-16">
      <h1 className="text-[1.625rem] font-bold leading-tight tracking-[-0.03em] md:text-[2rem]">
        {t.title}
      </h1>
      {/* 연 앱이 바뀌면 폼을 새로 만든다. 남겨 두면 고른 앱과 적던 글이 서로 다른 문의에서 온다 */}
      <SupportForm
        key={prefill.app}
        lang={lang}
        prefill={prefill}
        helped={Object.keys(helps)}
      />
    </div>
  );
}
