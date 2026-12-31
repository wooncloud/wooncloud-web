import ProjectPageShell from "@/components/ProjectPageShell";
import flowMaster from "@/assets/images/project/flow/master-admin.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "flow-master",
  meta: {
    title: {
      ko: "flow 마스터어드민 통합 개발 | CX팀 지원 시스템",
      en: "flow master admin integration | CX team support system",
    },
    description: {
      ko: "분산된 2개의 마스터어드민을 하나로 통합한 SaaS 운영 플랫폼입니다. 고객 및 기업 관리에 중점을 둔 CX팀 지원 시스템으로, 전체 시스템 모니터링, 사용자/조직 관리, 고객 지원, 시스템 설정 등 핵심 관리 기능을 제공합니다. 운영 효율성을 높이고 고객 응대 품질을 향상시켰습니다.",
      en: "A SaaS operations platform that merged two separate master admins into one. It is a CX team support system focused on customer and company management, with system-wide monitoring, user and organization management, customer support and system settings. It made operations more efficient and improved the quality of customer support.",
    },
    keywords: {
      ko: [
        "flow 마스터어드민",
        "CX 시스템",
        "고객 관리",
        "기업 관리",
        "관리자 시스템",
        "SaaS 운영",
        "Java",
        "PostgreSQL",
        "시스템 통합",
        "고객 지원",
      ],
      en: [
        "flow master admin",
        "CX system",
        "customer management",
        "company management",
        "admin system",
        "SaaS operations",
        "Java",
        "PostgreSQL",
        "system integration",
        "customer support",
      ],
    },
  },
  title: { ko: "마스터어드민", en: "Master admin" },
  company: {
    ko: "마드라스체크(주) · SaaS 개발부",
    en: "Madras Check Co., Ltd. · SaaS Development",
  },
  images: [
    {
      src: flowMaster,
      alt: {
        ko: "flow 마스터어드민의 기능관리 화면",
        en: "Feature flag admin screen in the flow master admin",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 배경", en: "Background" },
      body: [
        {
          ko: "협업툴 flow에는 각자 다른 기능을 가진 마스터어드민 2개가 분산되어 운영되고 있었습니다. 관리자들이 시스템 관리를 위해 여러 어드민을 오가야 하는 불편함이 있었고, 특히 **CX팀의 고객 지원 업무 효율성이 저하**되는 문제가 발생했습니다.",
          en: "flow was running two separate master admins, each with different features. Administrators had to move between them to manage the system, and in particular **the CX team's customer support work became less efficient**.",
        },
      ],
    },
    {
      title: { ko: "해결 방안", en: "Solution" },
      body: [
        {
          ko: "분산된 2개의 마스터어드민을 하나로 통합하고, 기존 기능을 모두 유지하면서 **고객 및 기업 관리 기능을 중점적으로 강화**했습니다. CX팀과 고객 대응팀이 원활하게 고객 지원을 할 수 있는 통합 관리 시스템을 구축했습니다.",
          en: "I merged the two master admins into one, kept every existing feature and **focused on strengthening customer and company management**. The result is a single system that lets the CX and customer response teams support customers smoothly.",
        },
      ],
    },
    {
      title: { ko: "핵심 기술 및 구현", en: "Technology and implementation" },
      body: [
        [
          {
            ko: "**Java & Jex Framework:** 통합 마스터 어드민 백엔드 API 개발",
            en: "**Java & Jex Framework:** backend APIs for the unified master admin",
          },
          {
            ko: "**PostgreSQL 쿼리:** 시스템 전반의 데이터 및 고객·기업 정보 관리",
            en: "**PostgreSQL queries:** system-wide data and customer and company information",
          },
          {
            ko: "**Frontend UI:** JavaScript, jQuery 기반 관리자 대시보드 및 통계 UI 구현",
            en: "**Frontend UI:** admin dashboard and statistics UI in JavaScript and jQuery",
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/flow-master",
    (await params).lang,
  );

export default async function FlowMasterProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
