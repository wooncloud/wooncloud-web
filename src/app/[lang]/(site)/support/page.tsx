import { notFound } from "next/navigation";
import SupportForm from "./SupportForm";
import { isLang, type Lang } from "@/lib/i18n";
import { generatePageMetadata } from "@/lib/metadata";
import { checkPrefill } from "@/lib/support";

const text = {
  ko: {
    title: "문의",
    lead: "앱을 쓰다 막힌 곳, 버그, 있었으면 하는 기능을 보내 주세요. 답은 이메일로 드립니다.",
    description:
      "운구름이 만든 앱에 대한 문의, 버그, 제안을 보내는 곳입니다. 답은 이메일로 드립니다.",
  },
  en: {
    title: "Support",
    lead: "Stuck on something, found a bug, or want a feature? Send a message and I’ll reply by email.",
    description:
      "Send a question, bug report or idea about wooncloud’s apps. Replies come by email.",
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
    <div className="wrap grid gap-x-16 gap-y-8 pt-8 sm:pt-12 lg:grid-cols-[1fr_38rem]">
      <div>
        <h1 className="text-[clamp(2.5rem,7.2vw,5rem)] font-extrabold leading-[1.12] tracking-[-0.03em]">
          {t.title}
        </h1>
        <p className="mt-4 max-w-[28rem] text-lg leading-relaxed text-muted-foreground">
          {t.lead}
        </p>
      </div>
      <SupportForm lang={lang} prefill={prefill} />
    </div>
  );
}
