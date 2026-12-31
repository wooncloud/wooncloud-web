import ProjectPageShell from "@/components/ProjectPageShell";
import recruit1 from "@/assets/images/project/recruit/gdrs.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "recruit",
  meta: {
    title: { ko: "채용 시스템 프로젝트", en: "Recruitment system" },
    description: {
      ko: "Spring Framework 기반 채용 시스템 개발 프로젝트입니다. 채용 공고 작성부터 지원서 접수, 전형 결과 통보까지 전 과정을 관리할 수 있는 시스템을 구축했습니다.",
      en: "A recruitment system built with Spring Framework. It manages the whole process, from writing job postings and receiving applications to notifying applicants of results.",
    },
    keywords: {
      ko: [
        "채용 시스템",
        "Spring Framework",
        "Java",
        "Spring Security",
        "프로젝트",
      ],
      en: [
        "recruitment system",
        "Spring Framework",
        "Java",
        "Spring Security",
        "project",
      ],
    },
  },
  tags: [
    "Java 11",
    "Spring Framework 4.3",
    "Apache Tomcat 8.5",
    "Oracle Database 11g",
    "MyBatis",
    "jQuery",
    "SweetAlert2",
    "Spring Security",
  ],
  company: {
    ko: "구디아카데미 · 개발 및 프로젝트 매니저 · 2인 협업",
    en: "Goodee Academy · Developer and project manager · Team of 2",
  },
  images: [
    {
      src: recruit1,
      alt: {
        ko: "채용 시스템 화면 1",
        en: "Job postings list in the recruitment system, with the status of each posting",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 개요", en: "Overview" },
      body: [
        {
          ko: "채용 공고 작성부터 지원서 접수, 전형 결과 통보까지 전 과정을 관리할 수 있는 Spring 기반 채용 시스템을 2인 팀으로 개발했습니다. 공고·지원서 모듈과 공통 서비스, 화면 구조, 형상·DB 관리 등 전반을 맡으며 PM으로 프로젝트를 주도했습니다.",
          en: "A two-person team built this Spring-based recruitment system, which manages the whole process from writing job postings and receiving applications to notifying applicants of results. I was responsible for the posting and application modules, common services, screen structure, and version control and DB management, and led the project as project manager.",
        },
      ],
    },
    {
      title: { ko: "담당 역할", en: "Role" },
      body: [
        [
          {
            ko: "채용 공고 및 지원서 관리 모듈 설계·구현, 데이터 모델 정의",
            en: "Designed and built the job posting and application modules and defined the data model",
          },
          {
            ko: "공통 모듈 개발, 화면 구조 설계, 형상 관리 및 배포 프로세스 운영",
            en: "Developed common modules, designed the screen structure, and ran version control and deployment",
          },
          {
            ko: "Spring Security 기반 인증/인가, OAuth 연동, 메일링 시스템 구축",
            en: "Built Spring Security authentication and authorization, OAuth integration and a mailing system",
          },
        ],
      ],
    },
    {
      title: { ko: "업무 범위", en: "Scope of work" },
      body: [
        [
          {
            ko: "관리자: 공고 작성·공개 여부 관리, 지원서 열람, 전형 단계 설정 및 결과 통보 기능 구현",
            en: "Administrators: writing postings and setting their visibility, reading applications, configuring selection stages and sending results",
          },
          {
            ko: "지원자: 공개된 공고 조회, 지원서 작성, 진행 현황 확인 등 셀프 서비스 흐름 구성",
            en: "Applicants: a self-service flow for browsing open postings, submitting applications and checking progress",
          },
          {
            ko: "Filter/AOP/Interceptor를 활용한 로그, 예외, 트랜잭션, 권한 처리를 통한 CCC 구현",
            en: "Handled cross-cutting concerns (CCC) such as logging, exceptions, transactions and permissions with Filter/AOP/Interceptor",
          },
          {
            ko: "MyBatis Dynamic Query와 OCP 구조로 확장성 있는 데이터 접근 계층 설계",
            en: "Designed an extensible data access layer with MyBatis dynamic queries and an OCP structure",
          },
          {
            ko: "jQuery Ajax, SweetAlert2 등으로 비동기 UI 제작 및 사용자 피드백 향상",
            en: "Built an asynchronous UI with jQuery Ajax and SweetAlert2 for better user feedback",
          },
          {
            ko: "Notion, GitHub를 활용한 요구/이슈 관리와 협업 문화 정착",
            en: "Managed requirements and issues in Notion and GitHub and established a collaborative way of working",
          },
        ],
      ],
    },
    {
      title: { ko: "프로젝트 문서", en: "Project documents" },
      links: [
        {
          label: { ko: "GitHub 레포지토리", en: "GitHub repository" },
          href: "https://github.com/wooncloud/RecruitSystem",
        },
        {
          label: {
            ko: "테이블 정의 및 쿼리 테스트",
            en: "Table definitions and query tests",
          },
          href: "https://docs.google.com/spreadsheets/d/1TL6tcw55ejTB-Z5TIbEg-FtgyHEJx2ul3L0grO86sDA/edit?usp=sharing",
        },
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(project.meta, "/portfolio/project/recruit", (await params).lang);

export default async function RecruitProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
