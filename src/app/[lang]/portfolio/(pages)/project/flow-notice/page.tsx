import ProjectPageShell from "@/components/ProjectPageShell";
import flowNotice1 from "@/assets/images/project/flow/notice1.webp";
import flowNotice2 from "@/assets/images/project/flow/notice2.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "flow-notice",
  meta: {
    title: {
      ko: "flow 공지·배너 관리 시스템 | 타겟팅 & 다국어 지원",
      en: "flow notice and banner management | Targeting & multilingual support",
    },
    description: {
      ko: "글로벌 SaaS를 위한 정교한 공지사항 및 배너 관리 시스템입니다. 환경, 플랜, 기업, 사용자 유형별 타겟팅과 국가별 다국어 콘텐츠 지원으로 맞춤형 정보 전달이 가능합니다. 타임존 기반 예약 게시 기능으로 각국 사용자에게 최적의 시간에 공지를 노출하여 중요한 업데이트와 이벤트를 효율적으로 전달합니다.",
      en: "A notice and banner management system for a global SaaS. Notices can be targeted by environment, plan, company and user type, with separate content for each country. Scheduling by time zone shows notices at the right time in each country, so important updates and events reach users efficiently.",
    },
    keywords: {
      ko: [
        "flow 공지",
        "배너 관리",
        "타겟팅",
        "다국어 지원",
        "타임존",
        "예약 게시",
        "Java",
        "PostgreSQL",
        "공지사항 시스템",
        "SaaS 마케팅",
        "사용자 세분화",
      ],
      en: [
        "flow notices",
        "banner management",
        "targeting",
        "multilingual support",
        "time zone",
        "scheduled publishing",
        "Java",
        "PostgreSQL",
        "notice system",
        "SaaS marketing",
        "user segmentation",
      ],
    },
  },
  title: { ko: "공지, 배너", en: "Notices and banners" },
  company: {
    ko: "마드라스체크(주) · SaaS 개발부",
    en: "Madras Check Co., Ltd. · SaaS Development",
  },
  images: [
    {
      src: flowNotice1,
      alt: {
        ko: "flow 9월 업데이트 공지 팝업",
        en: "Update notice pop-up in flow listing the September changes",
      },
    },
    {
      src: flowNotice2,
      alt: {
        ko: "flow 공지 관리 어드민 - 타겟팅 및 국가별 내용 설정",
        en: "flow notice admin screen with audience targeting and content per country",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 배경", en: "Background" },
      body: [
        {
          ko: "flow 운영에 중요한 업데이트와 이벤트를 효율적으로 전달하기 위해서는 **사용자 세분화와 다국어 지원이 가능한 공지 시스템**이 필요했습니다.",
          en: "To deliver important updates and events efficiently, flow needed **a notice system with user segmentation and multilingual support**.",
        },
      ],
    },
    {
      title: { ko: "핵심 기능", en: "Key features" },
      body: [
        {
          ko: "**정교한 타겟팅:** 환경, 플랜, 기업, 사용자 유형 등 다양한 조건으로 공지 대상을 세분화할 수 있습니다.",
          en: "**Precise targeting:** the audience for a notice can be narrowed by environment, plan, company, user type and other conditions.",
        },
        {
          ko: "**다국어 콘텐츠:** 국가별로 다른 공지 이미지와 텍스트를 작성하여 현지화된 정보를 제공합니다.",
          en: "**Multilingual content:** each country can have its own notice images and text, so information is localized.",
        },
        {
          ko: "**타임존 기반 예약:** 각 국가의 타임존에 맞춰 예약된 시간에 공지를 자동으로 게시합니다.",
          en: "**Scheduling by time zone:** notices are published automatically at the scheduled time in each country's time zone.",
        },
      ],
    },
    {
      title: { ko: "핵심 기술 및 구현", en: "Technology and implementation" },
      body: [
        [
          {
            ko: "**Java & Jex Framework:** 공지사항 및 배너 관리 API 개발",
            en: "**Java & Jex Framework:** APIs for managing notices and banners",
          },
          {
            ko: "**PostgreSQL:** 공지 데이터, 노출 이력, 타겟팅 조건 관리",
            en: "**PostgreSQL:** notice data, display history and targeting conditions",
          },
          {
            ko: "**Frontend UI:** jQuery 기반 동적 배너 및 공지사항 표시 UI 구현",
            en: "**Frontend UI:** dynamic banner and notice display UI in jQuery",
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/flow-notice",
    (await params).lang,
  );

export default async function FlowNoticeProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
