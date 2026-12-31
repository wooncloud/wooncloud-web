import ProjectPageShell from "@/components/ProjectPageShell";

import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "hyundai-pms",
  meta: {
    title: {
      ko: "현대자동차 PMS 개발 | 엔터프라이즈 프로젝트 관리 시스템",
      en: "Hyundai Motor Company PMS | Enterprise project management system",
    },
    description: {
      ko: "현대자동차와 마드라스체크가 함께 추진하는 엔터프라이즈 PMS 구축 프로젝트입니다. 향후 마드라스체크의 PMS 사업 확장을 이끌 대형 전략 프로젝트이며, TypeScript · Next.js · NestJS · PostgreSQL 기반으로 개발 중입니다.",
      en: "An enterprise PMS that Hyundai Motor Company and Madras Check are building together. It is a large strategic project that will lead Madras Check's expansion into the PMS business, and it is in development with TypeScript, Next.js, NestJS and PostgreSQL.",
    },
    keywords: {
      ko: [
        "현대자동차",
        "현대차",
        "PMS",
        "프로젝트 관리 시스템",
        "엔터프라이즈",
        "TypeScript",
        "Next.js",
        "NestJS",
        "PostgreSQL",
        "pnpm",
      ],
      en: [
        "Hyundai Motor Company",
        "Hyundai",
        "PMS",
        "project management system",
        "enterprise",
        "TypeScript",
        "Next.js",
        "NestJS",
        "PostgreSQL",
        "pnpm",
      ],
    },
  },
  company: {
    ko: "마드라스체크(주) · SaaS 개발부 · 개발 참여",
    en: "Madras Check Co., Ltd. · SaaS Development · Developer",
  },
  sections: [
    {
      title: { ko: "프로젝트 개요", en: "Overview" },
      body: [
        {
          ko: "현대자동차와 마드라스체크가 함께 추진하는 **엔터프라이즈 PMS(Project Management System)** 구축 프로젝트입니다. 향후 마드라스체크의 PMS 사업 확장을 이끌 **대형 엔터프라이즈 전략 프로젝트**의 시작점입니다.",
          en: "An **enterprise PMS (Project Management System)** that Hyundai Motor Company and Madras Check are building together. It is the starting point of a **large strategic enterprise project** that will lead Madras Check's expansion into the PMS business.",
        },
        {
          ko: "개발 참여 인원으로 합류하여 TypeScript와 Next.js 기반의 프론트엔드, NestJS 기반의 백엔드, PostgreSQL 데이터 계층을 아우르는 풀스택 개발에 기여했습니다.",
          en: "I joined as a developer and contributed to full-stack development across the TypeScript and Next.js front end, the NestJS backend and the PostgreSQL data layer.",
        },
        {
          ko: "이후 Flow 드라이브 합류를 위한 **TFT 발령**으로 2026년 4월 본 프로젝트에서 이탈했습니다.",
          en: "I left the project in April 2026 when I was **assigned to a task force** to join flow Drive.",
        },
      ],
    },
    {
      title: { ko: "핵심 기술", en: "Core technology" },
      body: [
        [
          {
            ko: "**TypeScript:** 프론트엔드 ·백엔드 전반의 타입 안정성 확보",
            en: "**TypeScript:** type safety across the front end and backend",
          },
          {
            ko: "**Next.js:** 엔터프라이즈 환경에 적합한 SSR 기반 UI 구축",
            en: "**Next.js:** SSR-based UI suited to an enterprise environment",
          },
          {
            ko: "**NestJS:** 모듈화된 아키텍처로 유지보수성 높은 백엔드 API 설계",
            en: "**NestJS:** maintainable backend APIs on a modular architecture",
          },
          {
            ko: "**PostgreSQL:** 관계형 데이터 설계 및 트랜잭션 기반 비즈니스 로직 지원",
            en: "**PostgreSQL:** relational data design and transaction-based business logic",
          },
          {
            ko: "**pnpm:** 모노레포 친화적 패키지 매니저로 의존성 효율화",
            en: "**pnpm:** a monorepo-friendly package manager for efficient dependencies",
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/hyundai-pms",
    (await params).lang,
  );

export default async function HyundaiPmsProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
