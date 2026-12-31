import ProjectPageShell from "@/components/ProjectPageShell";
import pmis1 from "@/assets/images/project/pmis/pmis1.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "pmis",
  meta: {
    title: { ko: "PMIS 유지보수 프로젝트", en: "PMIS maintenance" },
    description: {
      ko: "ASP.NET 기반 PMIS 건설사업관리시스템 유지보수 프로젝트입니다. 관리자 및 공문 모듈을 재구축하고 UI를 현대화하여 안정성과 사용성을 향상시켰습니다.",
      en: "Maintenance of an ASP.NET-based PMIS for construction project management. I rebuilt the admin and official document modules and modernized the UI, improving stability and usability.",
    },
    keywords: {
      ko: ["PMIS", "건설사업관리", "ASP.NET", "C#", "유지보수", "프로젝트"],
      en: [
        "PMIS",
        "construction project management",
        "ASP.NET",
        "C#",
        "maintenance",
        "project",
      ],
    },
  },
  images: [
    {
      src: pmis1,
      alt: {
        ko: "PMIS 전자결재 화면 - 출장명령서 목록",
        en: "Electronic approval screen in the PMIS listing business trip orders",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 개요", en: "Overview" },
      body: [
        {
          ko: "기존 PMIS 건설사업관리 시스템의 안정성과 사용성을 향상시키기 위해 관리자 및 공문 모듈을 재구축하고 UI를 현대화한 유지보수 프로젝트입니다.",
          en: "A maintenance project that rebuilt the admin and official document modules and modernized the UI to improve the stability and usability of an existing PMIS for construction project management.",
        },
        {
          ko: "건축사·시공사·발주처 등 여러 이해관계자가 사용하는 사업 관리 플랫폼으로, 프로젝트 개설부터 인력 투입, 전자결재, 공문 발행, 다양한 업무 문서 양식을 제공하는 통합 시스템입니다. 사용자 역할별 권한과 결재 프로세스가 촘촘히 얽혀 있어 기능 간 안정성이 무엇보다 중요한 환경이었습니다.",
          en: "Architects, contractors, clients and other stakeholders use the platform to manage projects. It covers project setup, staffing, electronic approval, official documents and many business document forms. Role-based permissions and approval processes are closely interwoven, so stability between features mattered most.",
        },
      ],
    },
    {
      title: { ko: "담당 역할", en: "Role" },
      body: [
        [
          {
            ko: "**백엔드** — 관리자 시스템 기능, 공문 결재 프로세스, 휴가원·인사명령 처리 로직 재개발",
            en: "**Backend** — redeveloped admin features, the approval process for official documents, and the logic for leave requests and personnel orders",
          },
          {
            ko: "**프론트엔드** — 관리자 UI, 휴가원 및 인사명령 화면 개편, 레거시 플래시 제거",
            en: "**Front end** — redesigned the admin UI and the leave request and personnel order screens, and removed legacy Flash",
          },
        ],
      ],
    },
    {
      title: { ko: "업무 범위", en: "Scope of work" },
      body: [
        {
          ko: "잦은 오류와 하드코딩으로 서버가 불안정했던 기존 코드를 리팩토링하고 예외 처리를 보강해 다운타임을 크게 줄였습니다. 부족했던 관리자 기능을 확장해 사용자 요청에 유연하게 대응할 수 있게 하였으며, 공문 결재 흐름을 휴가원·인사명령 등 실제 업무 절차에 맞게 재설계했습니다.",
          en: "Frequent errors and hard-coding had made the server unstable. I refactored the existing code and strengthened exception handling, which greatly reduced downtime. I extended the limited admin features so we could respond flexibly to user requests, and redesigned document approval to match real procedures such as leave requests and personnel orders.",
        },
        {
          ko: "플래시로 구현되었던 UI는 Canvas 기반으로 교체해 보안과 호환성 문제를 해결했고, 재물관리 등 부가 시스템을 추가 개발해 운영 효율을 높였습니다. 또한 자동화 도구와 FAQ 페이지를 도입해 반복 문의를 줄이고 고객 대응 시간을 단축했습니다.",
          en: "I replaced the Flash UI with a Canvas-based one, which resolved security and compatibility problems, and added supporting systems such as asset management to make operations more efficient. Automation tools and an FAQ page reduced repeat inquiries and shortened customer response time.",
        },
      ],
    },
    {
      title: { ko: "주요 기여", en: "Contributions" },
      body: [
        [
          {
            ko: "상시 발생하던 오류를 제거하고 FAQ·자동화 기능을 도입해 문의 대응 시간을 절감",
            en: "Removed errors that had been occurring constantly, and cut inquiry response time with an FAQ and automation",
          },
          {
            ko: "공문·로그·서명·인감·팝업·설문 등 관리자 페이지를 구축하여 운영 업무 효율화",
            en: "Built admin pages for official documents, logs, signatures, seals, pop-ups and surveys to make operations more efficient",
          },
          {
            ko: "공문 시스템을 재설계해 휴가원·인사명령 처리 프로세스와 화면을 사용자 중심으로 개선",
            en: "Redesigned the official document system so that leave request and personnel order processes and screens center on the user",
          },
          {
            ko: "플래시 기반 요소를 canvas 애니메이션으로 대체하고 재물관리 등 부가 시스템을 추가 개발",
            en: "Replaced Flash elements with canvas animation and added supporting systems such as asset management",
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
  caseMetadata(project.meta, "/portfolio/project/pmis", (await params).lang);

export default async function PmisMaintenancePage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
