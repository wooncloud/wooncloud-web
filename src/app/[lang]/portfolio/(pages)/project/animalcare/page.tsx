import ProjectPageShell from "@/components/ProjectPageShell";

import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "animalcare",
  meta: {
    title: {
      ko: "동물병원 예약 시스템 프로젝트",
      en: "Animal hospital reservation system",
    },
    description: {
      ko: "Spring Framework 기반 동물병원 예약 시스템 개발 프로젝트입니다. 사용자, 병원 관계자, 관리자를 위한 통합 예약/결제/진료 관리 시스템을 구축했습니다.",
      en: "An animal hospital reservation system built with Spring Framework. It brings booking, payment and care management together for pet owners, hospital staff and administrators.",
    },
    keywords: {
      ko: [
        "동물병원",
        "예약 시스템",
        "Spring Framework",
        "Java",
        "MyBatis",
        "프로젝트",
      ],
      en: [
        "animal hospital",
        "reservation system",
        "Spring Framework",
        "Java",
        "MyBatis",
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
  ],
  company: {
    ko: "구디아카데미 · 개발 및 프로젝트 매니저 · 5인 협업",
    en: "Goodee Academy · Developer and project manager · Team of 5",
  },
  sections: [
    {
      title: { ko: "프로젝트 개요", en: "Overview" },
      body: [
        {
          ko: "사용자·병원 관계자·관리자 3가지 유스케이스를 설계해 예약, 결제, 진료 관리까지 통합 제공하는 동물병원 예약 시스템을 Spring Framework 기반으로 구축했습니다. 프로젝트 설계와 공통 모듈, 화면 구조, 형상·데이터베이스 관리를 총괄하며 PM 역할을 수행했습니다.",
          en: "An animal hospital reservation system built with Spring Framework. I designed three sets of use cases, for users, hospital staff and administrators, covering booking, payment and care management in one service. As project manager I oversaw project design, common modules, screen structure, and version control and database management.",
        },
      ],
    },
    {
      title: { ko: "담당 역할", en: "Role" },
      body: [
        [
          {
            ko: "시스템 아키텍처 설계, 공통 모듈 및 화면 레이아웃 템플릿 구축",
            en: "Designed the system architecture and built common modules and screen layout templates",
          },
          {
            ko: "로그인·회원 관리, 권한 처리, 예약/결제 흐름 등 핵심 비즈니스 로직 개발",
            en: "Developed core business logic, including login and member management, permissions, and the booking and payment flow",
          },
          {
            ko: "형상 관리, DB 스키마 설계와 운영, 협업 도구(Slack/Notion/GitHub) 운영",
            en: "Ran version control, DB schema design and operation, and collaboration tools (Slack/Notion/GitHub)",
          },
        ],
      ],
    },
    {
      title: { ko: "업무 범위", en: "Scope of work" },
      body: [
        [
          {
            ko: "사용자: 반려동물 등록, 병원 예약 및 결제, 진료 결과 확인 등 케어 전 과정을 관리할 수 있도록 유스케이스 설계",
            en: "Users: designed use cases that cover the whole care process, from registering a pet to booking and paying for a hospital visit and checking treatment results",
          },
          {
            ko: "병원 관계자: 일정·예약 관리와 만족도 설문 분석을 통해 서비스 니즈를 파악할 수 있는 관리 화면 구현",
            en: "Hospital staff: built management screens for schedules and bookings, with satisfaction survey analysis to show what customers need",
          },
          {
            ko: "관리자: 병원·회원·컨텐츠 관리 기능과 모니터링 대시보드를 제공해 운영 효율 향상",
            en: "Administrators: improved operations with hospital, member and content management and a monitoring dashboard",
          },
          {
            ko: "Filter/AOP/Interceptor를 활용해 로그, 예외 처리, 트랜잭션, 권한 등 공통 관심사를 모듈화",
            en: "Modularized cross-cutting concerns such as logging, exceptions, transactions and permissions with Filter/AOP/Interceptor",
          },
          {
            ko: "Oracle DB와 MyBatis 기반으로 Dynamic Query, OCP 구조를 적용해 확장 가능한 데이터 계층 구현",
            en: "Built an extensible data layer on Oracle DB and MyBatis with dynamic queries and an OCP structure",
          },
          {
            ko: "jQuery Ajax, SweetAlert2, Toast Editor, Calendar, Billboard.js, I'mport, Kakao Map/주소, jTree 등 라이브러리를 활용한 사용자 친화적 UI/UX 구현",
            en: "Built a user-friendly UI/UX with libraries including jQuery Ajax, SweetAlert2, Toast Editor, Calendar, Billboard.js, I'mport, Kakao Map/Address and jTree",
          },
        ],
      ],
    },
    {
      title: { ko: "프로젝트 문서", en: "Project documents" },
      links: [
        {
          label: { ko: "프로젝트 발표 PPT", en: "Project presentation (PPT)" },
          href: "https://docs.google.com/presentation/d/1JmCzvVMhP2Tbe_ICLakQBPeML2yS50rIDLIBc2zuRFw/edit?usp=sharing",
        },
        {
          label: { ko: "GitHub 레포지토리", en: "GitHub repository" },
          href: "https://github.com/wooncloud/animalcare",
        },
        {
          label: { ko: "프로젝트 아키텍처", en: "Project architecture" },
          href: "https://www.notion.so/f3d6b610bbdb40d49bdc3c608baf243e?pvs=21",
        },
        {
          label: { ko: "개발 표준 정의서", en: "Development standards" },
          href: "https://www.notion.so/5ee91a6edaa24bfe90a20bac364bae11?pvs=21",
        },
        {
          label: { ko: "요구분석서", en: "Requirements analysis" },
          href: "https://docs.google.com/document/d/16124ZbV_380DrzetiUFVqnpBuYltu99G4pPFp4hzY64/edit?usp=sharing",
        },
        {
          label: { ko: "시나리오 작성", en: "Scenarios" },
          href: "https://docs.google.com/presentation/d/12vmyEEe1XwouCh1yZLkd-SMYTABBWUimrJWy76MZuP0/edit?usp=sharing",
        },
        {
          label: { ko: "UI/UX 문서", en: "UI/UX document" },
          href: "https://docs.google.com/presentation/d/15gKnlrKf_TG0kc2E9nzRu1hApr6HXll6k1XOJubkxHc/edit?usp=sharing",
        },
        {
          label: "FBS / WBS",
          href: "https://docs.google.com/spreadsheets/d/1-1IxanJA8WPOOMKxqml67BidmpgE9G0OQNzdDUbndiM/edit?usp=sharing",
        },
        {
          label: "ERD",
          href: "https://www.notion.so/0a6b3c1f3a384721ab6c1e0e6c025e33?pvs=21",
        },
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/animalcare",
    (await params).lang,
  );

export default async function AnimalCareProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
