import ProjectPageShell from "@/components/ProjectPageShell";
import itmERP1 from "@/assets/images/project/erp/itmerp-login.webp";
import itmERP2 from "@/assets/images/project/erp/itmerp2.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "erp",
  meta: {
    title: { ko: "ERP 시스템 프로젝트", en: "In-house ERP system" },
    description: {
      ko: "ASP.NET 기반 회사 내부 ERP 인트라넷 시스템 개발 프로젝트입니다. 인사, 프로젝트, 경력 관리를 통합하는 시스템을 구축했습니다.",
      en: "An internal ERP intranet built with ASP.NET. It brings HR, project and career record management into one system.",
    },
    keywords: {
      ko: [
        "ERP",
        "인트라넷",
        "ASP.NET",
        "C#",
        "MS-SQL",
        "프로젝트",
        "인사관리",
      ],
      en: [
        "ERP",
        "intranet",
        "ASP.NET",
        "C#",
        "MS-SQL",
        "project",
        "HR management",
      ],
    },
  },
  tags: [
    "C#",
    "ASP.NET WebForms",
    "MS-SQL",
    "JavaScript",
    "Visual Studio",
    "jQuery",
    "Infragistics",
  ],
  images: [
    {
      src: itmERP1,
      alt: {
        ko: "itm ERP System 로그인 화면",
        en: "itm ERP System login screen",
      },
    },
    {
      src: itmERP2,
      alt: {
        ko: "ERP 프로젝트 관리 대시보드 - KPI 시각화",
        en: "ERP dashboard with charts of headcount, sites and staffing",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 개요", en: "Overview" },
      body: [
        {
          ko: "사내 인사·프로젝트·경력 관리를 통합하는 ERP 인트라넷 시스템을 구축하며 백엔드와 프론트엔드 전반을 담당했습니다.",
          en: "An ERP intranet that brings HR, project and career record management together. I worked across the backend and front end.",
        },
        {
          ko: "기존 MS Access 기반으로 운영되던 내부 시스템의 제약과 불편을 해결하기 위해 착수한 프로젝트로, PM 1명과 개발자 2명으로 구성된 팀에서 백엔드와 프론트엔드를 모두 책임졌습니다. 인사·프로젝트·경력 관리 전반의 업무 흐름을 재정비하고, REST API부터 화면 설계까지 일관된 구조를 마련했습니다.",
          en: "The project set out to remove the limits and inconvenience of an internal system that ran on MS Access. In a team of one PM and two developers, I was responsible for both backend and front end. I reorganized the workflows for HR, project and career record management and set up a consistent structure from REST API to screen design.",
        },
      ],
    },
    {
      title: { ko: "담당 역할", en: "Role" },
      body: [
        [
          {
            ko: "**백엔드** — 인사관리, 프로젝트, 경력관리 컨트롤러 개발과 복잡한 쿼리 작성, REST API, 파일 업로드 및 엑셀 데이터 추출 기능 구현",
            en: "**Backend** — HR, project and career record controllers, complex queries, REST APIs, file upload and Excel data export",
          },
          {
            ko: "**프론트엔드** — UI 컨셉 설계, HTML/CSS 템플릿 구축, Infragistics 데이터 바인딩과 시각화, 각종 증명서 출력 문서화 작업 수행",
            en: "**Front end** — UI concept, HTML/CSS templates, Infragistics data binding and visualization, and printable certificates",
          },
        ],
      ],
    },
    {
      title: { ko: "업무 범위", en: "Scope of work" },
      body: [
        {
          ko: "인사관리 모듈에서는 인사명령, 휴가, 인사 정보 관리 등 인사팀 업무를 자동화했고, 프로젝트 관리 모듈은 진행/발주/완료 상태와 투입 인력·기간·비용을 추적할 수 있도록 구성했습니다. 경력 관리 모듈은 기술자 현황과 발주 대응 자료를 즉시 확인할 수 있게 데이터를 중앙화했습니다.",
          en: "The HR module automated the HR team's work, including personnel orders, leave and employee records. The project module tracks status (in progress, ordered, completed) along with staffing, duration and cost. The career record module centralized data so that engineer status and bid materials can be checked right away.",
        },
        {
          ko: "복잡한 데이터를 다루기 위해 컨트롤러와 쿼리를 직접 작성하고 저장 프로시저를 설계해 일괄 처리와 조건 검색을 구현했으며, 각 화면에는 CRUD, Validation, 파일 업로드, 페이징, 엑셀·PDF 추출 기능을 제공했습니다.",
          en: "To handle complex data, I wrote the controllers and queries myself and designed stored procedures for batch processing and conditional search. Each screen provides CRUD, validation, file upload, paging, and Excel and PDF export.",
        },
        {
          ko: "또한 D3.js 기반 그래프로 KPI를 시각화하고, 퍼블리셔 없이 전체 레이아웃과 디자인 컨셉을 정의해 사용자 경험을 개선했습니다.",
          en: "I also visualized KPIs with D3.js charts, and defined the overall layout and design concept without a dedicated markup developer to improve the user experience.",
        },
      ],
    },
    {
      title: { ko: "주요 기여", en: "Contributions" },
      body: [
        [
          {
            ko: "ASP.NET WebForms 기반 컨트롤러와 저장 프로시저를 통해 대량 데이터 입력·삭제 및 조건 검색 기능 지원",
            en: "Supported bulk data insert and delete and conditional search with ASP.NET WebForms controllers and stored procedures",
          },
          {
            ko: "사내 디자인 가이드에 맞춘 HTML/CSS 레이아웃과 재사용 가능한 컴포넌트 템플릿 설계",
            en: "Designed HTML/CSS layouts and reusable component templates that follow the in-house design guide",
          },
          {
            ko: "Infragistics 프레임워크와 외부 API를 활용해 표·그래프 등 업무 데이터를 직관적으로 시각화",
            en: "Visualized business data in clear tables and charts with the Infragistics framework and external APIs",
          },
          {
            ko: "문서 업로드/다운로드와 엑셀 추출 파이프라인을 구축해 인사·프로젝트 관리 효율 극대화",
            en: "Built document upload/download and Excel export pipelines to make HR and project management more efficient",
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
  caseMetadata(project.meta, "/portfolio/project/erp", (await params).lang);

export default async function ErpIntranetSystemPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
