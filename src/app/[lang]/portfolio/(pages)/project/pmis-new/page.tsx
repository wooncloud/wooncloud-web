import ProjectPageShell from "@/components/ProjectPageShell";
import pmis2 from "@/assets/images/project/pmis-new/pmis2.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "pmis-new",
  meta: {
    title: { ko: "PMIS 신규 개발 프로젝트", en: "PMIS new development" },
    description: {
      ko: "ASP.NET MVC 기반 차세대 PMIS 건설사업관리시스템 신규 개발 프로젝트입니다. 기존 시스템을 분석하고 요구사항 및 데이터 구조를 재정의하며 UI/UX 방향성을 수립했습니다.",
      en: "New development of a next-generation PMIS for construction project management on ASP.NET MVC. I analyzed the existing system, redefined requirements and data structures, and set the UI/UX direction.",
    },
    keywords: {
      ko: [
        "PMIS",
        "건설사업관리",
        "ASP.NET MVC",
        "C#",
        "신규 개발",
        "프로젝트",
      ],
      en: [
        "PMIS",
        "construction project management",
        "ASP.NET MVC",
        "C#",
        "new development",
        "project",
      ],
    },
  },
  images: [
    {
      src: pmis2,
      alt: {
        ko: "신규 PMIS 문서처리함 화면 - 미결 문서 목록",
        en: "Document inbox in the new itm PMIS, listing documents waiting for approval",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 개요", en: "Overview" },
      body: [
        {
          ko: "차세대 PMIS 시스템 구축을 위해 기존 서비스를 분석하고 요구사항 및 데이터 구조를 재정의하며 UI/UX 방향성을 수립한 프로젝트입니다.",
          en: "To prepare a next-generation PMIS, this project analyzed the existing service, redefined requirements and data structures, and set the UI/UX direction.",
        },
      ],
    },
    {
      title: { ko: "담당 역할", en: "Role" },
      body: [
        [
          {
            ko: "**프론트엔드** — UI/UX와 레이아웃 디자인 컨셉 설계, Bootstrap4 기반 테마 커스터마이징",
            en: "**Front end** — UI/UX and layout design concept, and customization of a Bootstrap4 theme",
          },
          {
            ko: "**백엔드** — 기존 시스템 분석, 요구사항 정의, 데이터베이스 테이블 정의서 작성",
            en: "**Backend** — analysis of the existing system, requirements definition and database table specifications",
          },
        ],
      ],
    },
    {
      title: { ko: "주요 기여", en: "Contributions" },
      body: [
        [
          {
            ko: "레거시 시스템을 정밀 분석해 신규 PMIS 구축을 위한 기능 요구사항과 사용자 플로우를 정리",
            en: "Analyzed the legacy system in detail and documented functional requirements and user flows for the new PMIS",
          },
          {
            ko: "부트스트랩4 기반 유료 CSS 프레임워크를 커스터마이징해 현업 친화적인 UI 가이드라인 수립",
            en: "Customized a paid CSS framework based on Bootstrap 4 and set UI guidelines suited to the people doing the work",
          },
          {
            ko: "데이터베이스 테이블을 재설계하고 정의서를 작성해 향후 개발 단계의 기준을 마련",
            en: "Redesigned the database tables and wrote their specifications as the basis for later development",
          },
        ],
      ],
    },
    {
      title: { ko: "참고 링크", en: "Links" },
      links: [
        {
          label: { ko: "참고 시연 영상", en: "Reference demo video" },
          href: "https://www.itm.co.kr/upload/main/icis.mp4",
        },
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/pmis-new",
    (await params).lang,
  );

export default async function PmisNewDevelopmentPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
