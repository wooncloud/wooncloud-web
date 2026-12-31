import ProjectPageShell from "@/components/ProjectPageShell";
import flowTask from "@/assets/images/project/flow/task.webp";
import flowGantt from "@/assets/images/project/flow/gantt.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "flow-task",
  meta: {
    title: {
      ko: "flow 업무·간트차트 리뉴얼 프로젝트 | Preact 기반 SaaS 개발",
      en: "flow tasks and Gantt chart renewal | SaaS development with Preact",
    },
    description: {
      ko: "협업툴 flow의 업무 관리 시스템을 Preact로 전면 리뉴얼한 프로젝트입니다. 커스텀 컬럼, 다중 하위업무, 커스텀 상태 관리 등 유연한 기능을 제공하여 다양한 업종의 업무 프로세스를 지원합니다. WebSocket 실시간 동기화와 Dnd Kit 기반 직관적인 UX로 생산성을 향상시켰습니다.",
      en: "A full rebuild of task management in the collaboration tool flow, using Preact. Custom columns, multi-level subtasks and custom statuses support the work processes of many industries, and real-time WebSocket sync and an intuitive Dnd Kit interface improve productivity.",
    },
    keywords: {
      ko: [
        "flow 업무관리",
        "간트차트",
        "Preact",
        "SaaS",
        "협업툴",
        "프로젝트 관리 시스템",
        "WebSocket",
        "실시간 동기화",
        "Dnd Kit",
        "Signal 상태관리",
        "Java",
        "PostgreSQL",
        "커스텀 워크플로우",
        "업무 자동화",
        "NPM 패키지",
      ],
      en: [
        "flow task management",
        "Gantt chart",
        "Preact",
        "SaaS",
        "collaboration tool",
        "project management system",
        "WebSocket",
        "real-time sync",
        "Dnd Kit",
        "Signal state management",
        "Java",
        "PostgreSQL",
        "custom workflow",
        "work automation",
        "NPM package",
      ],
    },
  },
  tags: [
    "Preact",
    "Java",
    "JavaScript",
    "PostgreSQL",
    "jQuery",
    "Jex Framework",
    "WebSocket",
    "Dnd Kit",
    "Artillery",
  ],
  company: {
    ko: "마드라스체크(주) · SaaS 개발부",
    en: "Madras Check Co., Ltd. · SaaS Development",
  },
  images: [
    {
      src: flowTask,
      alt: {
        ko: "flow 업무 대시보드 - 커스텀 컬럼과 다중 하위업무",
        en: "flow task board with custom columns and multi-level subtasks",
      },
    },
    {
      src: flowGantt,
      alt: {
        ko: "flow 간트차트 - 프로젝트 일정 시각화",
        en: "flow Gantt chart showing a project schedule",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 배경", en: "Background" },
      body: [
        {
          ko: "협업툴 flow의 사용자들은 제조, 유통, 서비스 등 다양한 업종에서 활동하며, 각 업종마다 고유한 업무 프로세스를 가지고 있습니다. 그러나 기존 업무 시스템은 고정된 상태 값, 단일 하위업무, 제한적인 컬럼 구조로 인해 사용자들이 불편함을 느끼고 있었습니다.",
          en: "People use flow in manufacturing, distribution, services and many other industries, each with its own work processes. The old task system had fixed statuses, a single level of subtasks and a limited column structure, and users found it inconvenient.",
        },
      ],
    },
    {
      title: { ko: "문제 해결", en: "Solution" },
      body: [
        {
          ko: "이러한 한계를 극복하기 위해 **커스텀 컬럼, 다중 하위업무, 커스텀 상태 관리** 등 유연한 구조를 지원하는 업무 시스템으로 전면 리뉴얼했습니다. 동시에 jQuery 기반 레거시 코드를 Preact로 마이그레이션하여 성능과 유지보수성을 크게 개선했습니다.",
          en: "We rebuilt it as a flexible task system that supports **custom columns, multi-level subtasks and custom statuses**. At the same time we migrated the jQuery-based legacy code to Preact, which greatly improved performance and maintainability.",
        },
        {
          ko: "서비스의 핵심 기능인만큼 대규모 코드 변경과 데이터 마이그레이션 작업은 높은 리스크를 동반했지만, 체계적인 테스트와 단계적 배포를 통해 **장애 없이 성공적으로 오픈**했습니다.",
          en: "As a core feature of the service, it carried high risk: a large code change plus a data migration. With systematic testing and a staged rollout, we **launched it without an outage**.",
        },
      ],
    },
    {
      title: { ko: "프로젝트 성과", en: "Results" },
      body: [
        {
          ko: "리뉴얼 이후 사용자들은 각자의 업종과 조직에 최적화된 방식으로 업무를 관리할 수 있게 되었으며, 이는 **상위 플랜으로의 업셀링 증가**로 직접적인 비즈니스 성과를 창출했습니다.",
          en: "After the renewal, users could manage tasks in the way that best fits their industry and organization. This led directly to business results through **more upsells to higher plans**.",
        },
      ],
    },
    {
      title: { ko: "핵심 기술 및 구현", en: "Technology and implementation" },
      body: [
        [
          {
            ko: "**Preact + Signal:** React 대비 가벼운 번들 크기와 효율적인 상태 관리로 프론트엔드 성능 최적화",
            en: "**Preact + Signal:** a lighter bundle than React and efficient state management for better front-end performance",
          },
          {
            ko: "**Java & Jex Framework:** 안정적인 백엔드 API 개발 및 PostgreSQL 기반 복잡한 데이터 쿼리 처리",
            en: "**Java & Jex Framework:** stable backend APIs and complex data queries on PostgreSQL",
          },
          {
            ko: "**Dnd Kit:** 직관적인 드래그 앤 드롭 인터페이스로 업무 관리 UX 개선",
            en: "**Dnd Kit:** an intuitive drag-and-drop interface for managing tasks",
          },
          {
            ko: "**모듈 패키지화:** NPM 패키지로 배포하여 웹뷰 및 다른 애플리케이션에서 재사용 가능한 구조 구축",
            en: "**Packaged modules:** published as NPM packages so web views and other applications can reuse them",
          },
          {
            ko: "**WebSocket 실시간 동기화:** 프로젝트 설정 변경사항을 실시간으로 모든 사용자에게 반영",
            en: "**Real-time WebSocket sync:** project setting changes reach every user in real time",
          },
          {
            ko: "**Artillery 부하 테스트:** 대규모 트래픽 환경에서의 시스템 안정성 검증",
            en: "**Artillery load testing:** verified system stability under heavy traffic",
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/flow-task",
    (await params).lang,
  );

export default async function FlowTaskProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
