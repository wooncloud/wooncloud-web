import Image from "next/image";
import talk from "@/assets/images/aboutme/am1.webp";
import RichText from "@/components/RichText";
import type { Line } from "@/lib/caseStudy";
import type { Lang } from "@/lib/i18n";

const lead = {
  ko: "VR/게임 클라이언트에서 출발해 엔터프라이즈 웹과 대형 SaaS까지 넓혀온 경력 8년+ 풀스택 개발자 우성호입니다.",
  en: "I'm wooncloud, a full-stack developer with 8+ years of experience. I started in VR and game clients and moved on to enterprise web and large-scale SaaS.",
};

const body: Line[] = [
  {
    ko: "현재는 협업툴 **flow(마드라스체크)**에서 React·TypeScript 프론트엔드부터 Java·Node.js 백엔드, PostgreSQL 데이터 계층까지 아우르며 업무·캘린더·파일 드라이브·AI/LLM·파일보안 등 제품 전반을 개발하고 있습니다.",
    en: "I currently work on the collaboration tool **flow (Madras Check)**, from the React and TypeScript front end to the Java and Node.js backend and the PostgreSQL data layer. I build across the product, including tasks, calendar, file drive, AI/LLM and file security.",
  },
  {
    ko: "**Unity·VR 시뮬레이션 → ASP.NET 기반 PMIS·ERP → 대형 협업 SaaS(flow)**로 이어지며 실감형·엔터프라이즈·SaaS를 모두 경험했고, 그 폭이 새로운 도메인을 빠르게 이해하고 사업성까지 함께 보는 시야로 이어졌습니다.",
    en: "My path ran from **Unity and VR simulation → PMIS and ERP on ASP.NET → a large collaboration SaaS (flow)**, covering immersive, enterprise and SaaS work. That range helps me understand new domains quickly and consider the business side as well.",
  },
  {
    ko: "복잡한 기능을 정리하고 동일 기능을 더 나은 품질로 마이그레이션하는 과정에서도 **우선순위를 명확히 하여 끝까지 마무리**합니다. 새로운 기술은 먼저 실험해 보고 경험을 정리해 팀에 공유하며, 팀의 생산성을 높이는 도구와 모니터링 환경을 직접 만드는 **학습형 개발자**입니다.",
    en: "Whether I am untangling a complex feature or moving an existing one to a better implementation, I **set clear priorities and see the work through**. I try new technology first, write up what I learn and share it with the team. I am a **developer who keeps learning**, and I build the tools and monitoring that make the team more productive.",
  },
];

const alt = {
  ko: "'기록을 해서 지식을 저장하자!'라고 적힌 화면 앞에서 발표하는 운구름",
  en: "wooncloud giving a talk in front of a slide about writing things down to keep what you learn",
};

export default function AboutMe({ lang }: { lang: Lang }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="max-w-[68ch] space-y-4 leading-relaxed text-muted-foreground">
        <p className="text-lg font-semibold leading-relaxed text-foreground">
          {lead[lang]}
        </p>
        {body.map((line) => (
          <p key={line.en}>
            <RichText>{line[lang]}</RichText>
          </p>
        ))}
      </div>
      <Image
        src={talk}
        alt={alt[lang]}
        sizes="(min-width: 1024px) 512px, 100vw"
        className="aspect-[4/3] w-full rounded-lg object-cover object-left lg:aspect-[4/5]"
      />
    </div>
  );
}
