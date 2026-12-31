import ProjectPageShell from "@/components/ProjectPageShell";
import flowPlan1 from "@/assets/images/project/flow/plan1.webp";
import flowPlan2 from "@/assets/images/project/flow/plan2.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "flow-plan",
  meta: {
    title: {
      ko: "flow 플랜 관리 시스템 개발 | SaaS 구독 및 과금 정책",
      en: "flow plan management system | SaaS subscription and billing policies",
    },
    description: {
      ko: "유연한 SaaS 비즈니스 모델을 지원하는 플랜 관리 시스템입니다. 기존 단일 플랜 구조의 한계를 극복하고 다양한 요금제를 생성할 수 있는 시스템을 구축했습니다. 플랜별 기능 제한, 사용자 권한 매칭, 구독 관리, 자동 결제, 플랜 변경 이력 추적 기능을 통해 고객 맞춤형 서비스를 제공하고 유연한 정책 변경이 가능합니다.",
      en: "A plan management system that supports a flexible SaaS business model. It replaced a single-plan structure with one where many pricing plans can be created. Feature limits per plan, user permission mapping, subscription management, automatic payments and plan change history allow services tailored to each customer and flexible policy changes.",
    },
    keywords: {
      ko: [
        "flow 플랜",
        "SaaS 요금제",
        "구독 관리",
        "과금 정책",
        "플랜 매칭",
        "기능 제한",
        "자동 결제",
        "Java",
        "PostgreSQL",
        "사용자 권한",
        "정책 변경",
        "구독 모델",
      ],
      en: [
        "flow plans",
        "SaaS pricing",
        "subscription management",
        "billing policy",
        "plan mapping",
        "feature limits",
        "automatic payments",
        "Java",
        "PostgreSQL",
        "user permissions",
        "policy changes",
        "subscription model",
      ],
    },
  },
  title: { ko: "플랜", en: "Plans" },
  company: {
    ko: "마드라스체크(주) · SaaS 개발부",
    en: "Madras Check Co., Ltd. · SaaS Development",
  },
  images: [
    {
      src: flowPlan1,
      alt: {
        ko: "flow 플랜 선택 화면 - 요금제별 기능 비교",
        en: "flow pricing page comparing the Guest, Business and Enterprise plans",
      },
    },
    {
      src: flowPlan2,
      alt: {
        ko: "flow 요금제별 기능 비교표",
        en: "Feature comparison table for each flow plan",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 배경", en: "Background" },
      body: [
        {
          ko: "기존 협업툴 flow에는 유료와 무료로 구분되는 단일 플랜 구조만 존재했습니다. 새로운 요금제가 생기더라도 **요금제별 기능 제한을 동적으로 적용할 수 없는 구조적 한계**가 있었고, 다양한 고객의 니즈에 맞춘 유연한 서비스 제공이 어려웠습니다.",
          en: "flow had a single plan structure, split only into paid and free. Even when a new pricing plan was added, there was **no way to apply feature limits per plan dynamically**, which made it hard to serve customers with different needs.",
        },
      ],
    },
    {
      title: { ko: "해결 방안", en: "Solution" },
      body: [
        {
          ko: "다양한 요금제를 생성하고 관리할 수 있는 플랜 시스템을 구축했습니다. **플랜별로 제공되는 기능을 매칭**하여 고객 맞춤형 서비스를 제공하고, 정책 변경이 필요할 때 유연하게 대응할 수 있는 구조를 만들었습니다.",
          en: "I built a plan system for creating and managing many pricing plans. It **maps features to each plan**, so we can tailor the service to customers and respond flexibly when policies change.",
        },
      ],
    },
    {
      title: { ko: "핵심 기술 및 구현", en: "Technology and implementation" },
      body: [
        [
          {
            ko: "**Java & Jex Framework:** 플랜 관리 및 결제 연동 API 개발",
            en: "**Java & Jex Framework:** APIs for plan management and payment integration",
          },
          {
            ko: "**PostgreSQL:** 플랜별 사용자 권한 및 제약 조건 관리",
            en: "**PostgreSQL:** user permissions and constraints per plan",
          },
          {
            ko: "**구독 시스템:** 구독 관리, 자동 결제, 플랜 변경 이력 추적",
            en: "**Subscription system:** subscription management, automatic payments and plan change history",
          },
          {
            ko: "**Frontend UI:** jQuery 기반 플랜 선택 및 업그레이드 UI 구현",
            en: "**Frontend UI:** plan selection and upgrade UI in jQuery",
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/flow-plan",
    (await params).lang,
  );

export default async function FlowPlanProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
