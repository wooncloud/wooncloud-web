import ProjectPageShell from "@/components/ProjectPageShell";
import flowMain from "@/assets/images/project/flow/main.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "flow-qa",
  meta: {
    title: {
      ko: "flow 서비스 운영 및 개선 | SaaS 안정성 & 성능 최적화",
      en: "flow service operations and improvement | SaaS stability & performance",
    },
    description: {
      ko: "flow SaaS 서비스의 지속적인 운영 및 개선을 담당한 프로젝트입니다. AWS SES 이메일 시스템, 퇴사자 관리 어드민, flow partner 시스템, 알림/댓글 필터, Google Analytics 사용자 분석, 실시간 모니터링 구축 등 다양한 기능을 개발했습니다. Scouter, Datadog, Grafana 기반 모니터링으로 장애를 빠르게 감지하고 PostgreSQL 쿼리 최적화로 서비스 안정성과 성능을 지속적으로 향상시켰습니다.",
      en: "Continuous operation and improvement of the flow SaaS. I built an AWS SES email system, an admin tool for departed employees, the flow partner system, notification and comment filters, Google Analytics user analysis and real-time monitoring. Monitoring with Scouter, Datadog and Grafana catches failures quickly, and PostgreSQL query optimization keeps improving stability and performance.",
    },
    keywords: {
      ko: [
        "flow 유지보수",
        "SaaS 운영",
        "서비스 안정성",
        "AWS SES",
        "이메일 시스템",
        "파트너 시스템",
        "Google Analytics",
        "사용자 분석",
        "모니터링",
        "Scouter",
        "Datadog",
        "Grafana",
        "PostgreSQL 최적화",
        "성능 개선",
        "장애 대응",
        "Java",
        "WebSocket",
      ],
      en: [
        "flow maintenance",
        "SaaS operations",
        "service stability",
        "AWS SES",
        "email system",
        "partner system",
        "Google Analytics",
        "user analysis",
        "monitoring",
        "Scouter",
        "Datadog",
        "Grafana",
        "PostgreSQL optimization",
        "performance improvement",
        "incident response",
        "Java",
        "WebSocket",
      ],
    },
  },
  title: {
    ko: "그 외 어드민, 파트너 시스템, 웹소켓 및 플로우 전반적인 유지보수",
    en: "Other admin tools, partner system, WebSocket and overall flow maintenance",
  },
  company: {
    ko: "마드라스체크(주) · SaaS 개발부",
    en: "Madras Check Co., Ltd. · SaaS Development",
  },
  images: [
    {
      src: flowMain,
      alt: {
        ko: "flow 프로젝트 화면 - 간트차트와 AI 입력창, 오픈링크 초대",
        en: "flow project screen with a Gantt chart, AI prompt and open link invitation",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 개요", en: "Overview" },
      body: [
        {
          ko: "협업툴 flow의 지속적인 운영과 개선을 담당하며 서비스의 안정성과 사용자 만족도를 높이는 역할을 수행했습니다.",
          en: "I handled the continuous operation and improvement of the collaboration tool flow, raising service stability and user satisfaction.",
        },
        {
          ko: "AWS SES 이메일 시스템, 퇴사자 관리 어드민, flow partner 시스템, 알림·댓글 필터, Google Analytics 사용자 분석, 실시간 모니터링 구축 등 **다양한 부가 기능을 개발**했습니다.",
          en: "I **built a range of supporting features**, including an AWS SES email system, an admin tool for departed employees, the flow partner system, notification and comment filters, Google Analytics user analysis and real-time monitoring.",
        },
        {
          ko: "Scouter, Datadog, Grafana를 활용한 모니터링으로 빠른 장애 대응 체계를 구축하고, PostgreSQL 쿼리 최적화를 통해 서비스 성능을 지속적으로 개선했습니다.",
          en: "I set up fast incident response with Scouter, Datadog and Grafana monitoring, and kept improving service performance through PostgreSQL query optimization.",
        },
      ],
    },
    {
      title: { ko: "주요 업무", en: "Responsibilities" },
      body: [
        [
          {
            ko: "**이메일 시스템:** AWS SES를 활용한 이메일 발송 시스템 개발",
            en: "**Email system:** built an email delivery system with AWS SES",
            note: "2022. 07. 18 - 2022. 07. 27",
          },
          {
            ko: "**퇴사자 관리:** 관리자가 퇴사자의 데이터를 관리할 수 있는 어드민 시스템 개발",
            en: "**Departed employees:** built an admin system for managing the data of employees who have left",
            note: "2023. 07. 13 - 2023. 08. 07",
          },
          {
            ko: "**파트너 시스템 개발:** 플로우를 홍보하는 flow partner 시스템 개발",
            en: "**Partner system:** built the flow partner system for promoting flow",
            note: "2024. 07. 25 - 2024. 08. 23",
          },
          {
            ko: "**알림 개선:** 알림 필터 개발",
            en: "**Notifications:** built notification filters",
            note: "2024. 05. 16 - 2024. 05. 24",
          },
          {
            ko: "**댓글 필터:** 댓글 필터 개발",
            en: "**Comments:** built comment filters",
            note: "2024. 04. 29 - 2024. 05. 14",
          },
          {
            ko: "**유지보수:** 버그 수정, 성능 개선, 코드 리팩토링, 기술 부채 해소",
            en: "**Maintenance:** bug fixes, performance improvements, code refactoring and technical debt reduction",
            note: { ko: "지속적인 유지보수", en: "Ongoing maintenance" },
          },
          {
            ko: "**모니터링:** 사내 모니터링 화면 구축 및 스카우터, 데이터독, 그라파나 등 모니터링 도구를 활용한 지속적인 서비스 모니터링을 통한 빠른 장애 대응",
            en: "**Monitoring:** built internal monitoring screens, and monitored the service continuously with Scouter, Datadog, Grafana and other tools for fast incident response",
            note: { ko: "지속적인 유지보수", en: "Ongoing maintenance" },
          },
          {
            ko: "**사용자 분석:** 서비스 내 GA 구축, GA를 통한 사용자 분석 및 통계 시스템 개발",
            en: "**User analysis:** set up GA in the service and built a system for user analysis and statistics with it",
            note: "2024. 07. 03 - 2024. 07. 24",
          },
          {
            ko: "**데이터베이스:** PostgreSQL 쿼리 최적화 및 데이터베이스 성능 튜닝",
            en: "**Database:** PostgreSQL query optimization and database performance tuning",
            note: { ko: "지속적인 유지보수", en: "Ongoing maintenance" },
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(project.meta, "/portfolio/project/flow-qa", (await params).lang);

export default async function FlowQaProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
