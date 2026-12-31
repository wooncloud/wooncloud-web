import ExperiencePageShell from "@/components/ExperiencePageShell";
import itm from "@/assets/images/experience/itm.webp";
import { caseMetadata, type ExperienceCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const experience: ExperienceCase = {
  path: "/portfolio/experience/itmcorp",
  meta: {
    title: { ko: "itm Corporation 경력", en: "Experience at itm Corporation" },
    description: {
      ko: "itm Corporation에서 솔루션 웹 개발자로 근무하며 ASP.NET 기반 PMIS 및 ERP 시스템 개발을 담당했습니다. 건설사업관리 시스템과 사내 ERP 인트라넷 개발 경험을 쌓았습니다.",
      en: "Web solutions developer at itm Corporation, where I developed PMIS and ERP systems with ASP.NET. I worked on a construction project management system and an in-house ERP intranet.",
    },
    keywords: {
      ko: [
        "itm Corporation",
        "PMIS",
        "ERP",
        "ASP.NET",
        "건설사업관리",
        "웹 개발자",
        "경력",
      ],
      en: [
        "itm Corporation",
        "PMIS",
        "ERP",
        "ASP.NET",
        "construction project management",
        "web developer",
        "experience",
      ],
    },
  },
  title: "itm Corporation",
  role: {
    ko: "관리팀 / 솔루션 웹 개발자",
    en: "Web Solutions Developer, Management Team",
  },
  period: { ko: "2019.03.15. - 2020.11.20.", en: "2019.03.15 - 2020.11.20" },
  logos: [
    { src: itm, alt: { ko: "itm Corporation", en: "itm Corporation logo" } },
  ],
  intro: [
    {
      ko: "ASP.NET 기반 PMIS 및 ERP 시스템의 신규 개발과 유지보수를 담당하며, 백엔드·프론트엔드 전반을 개발했습니다.",
      en: "I handled new development and maintenance of ASP.NET-based PMIS and ERP systems, working across the backend and front end.",
    },
  ],
  sections: [
    {
      title: { ko: "주요 업무", en: "Responsibilities" },
      body: [
        [
          {
            ko: "사내 ERP 시스템 개발 - 인사관리, 사업관리, 경력관리 등",
            en: "Built the in-house ERP system, including HR, project and career record management",
          },
          {
            ko: "PMIS 건설사업관리 시스템 유지보수 및 어드민 페이지 개발",
            en: "Maintained the PMIS construction project management system and built its admin pages",
          },
          {
            ko: "이전 구버전 PMIS에서 UI 현대화 작업 및 크로스 플랫폼을 위한 PMIS 신규 개발",
            en: "Developed a new PMIS to modernize the UI of the older version and support multiple platforms",
          },
        ],
      ],
    },
  ],
  projects: {
    title: { ko: "관련 프로젝트", en: "Related projects" },
    items: [{ id: "erp" }, { id: "pmis" }, { id: "pmis-new" }],
  },
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(experience.meta, experience.path, (await params).lang);

export default async function ItmCorpExperiencePage({ params }: LangProps) {
  const { lang } = await params;
  return <ExperiencePageShell lang={lang} experience={experience} />;
}
