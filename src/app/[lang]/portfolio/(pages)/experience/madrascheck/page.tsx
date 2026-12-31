import ExperiencePageShell from "@/components/ExperiencePageShell";
import madrascheck from "@/assets/images/experience/madrascheck.webp";
import flow1 from "@/assets/images/experience/flow.webp";
import flow2 from "@/assets/images/experience/flow2.webp";
import { caseMetadata, type ExperienceCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const experience: ExperienceCase = {
  path: "/portfolio/experience/madrascheck",
  meta: {
    title: { ko: "마드라스체크 경력", en: "Experience at Madras Check" },
    description: {
      ko: "마드라스체크에서 SaaS 풀스택 개발자로 근무하며 협업툴 플로우(flow) 개발을 담당하고 있습니다. 업무 모듈, 캘린더, 파일 드라이브, AI/LLM 서버, 보안 기능 등을 개발했습니다.",
      en: "Full-stack SaaS developer at Madras Check, working on the collaboration tool flow. I have built its task module, calendar, file drive, AI/LLM server and security features.",
    },
    keywords: {
      ko: [
        "마드라스체크",
        "flow",
        "플로우",
        "SaaS",
        "협업툴",
        "경력",
        "풀스택 개발자",
        "파일관리",
        "드라이브",
        "AI",
        "LLM",
      ],
      en: [
        "Madras Check",
        "flow",
        "SaaS",
        "collaboration tool",
        "experience",
        "full-stack developer",
        "file management",
        "drive",
        "AI",
        "LLM",
      ],
    },
  },
  title: { ko: "마드라스체크", en: "Madras Check" },
  role: { ko: "SaaS 서비스 풀스택 개발자", en: "Full-Stack Developer, SaaS" },
  period: { ko: "2021.10.12 - 현재", en: "2021.10.12 - Present" },
  logos: [
    { src: madrascheck, alt: { ko: "마드라스체크", en: "Madras Check logo" } },
    { src: flow1, alt: { ko: "플로우 로고", en: "flow logo" } },
  ],
  intro: [
    {
      ko: "협업툴 플로우(flow) SaaS 서비스의 기능 개발과 모니터링 및 장애 대응 등 안정적인 운영을 담당하며 제품 가치 향상에 기여하고 있습니다.",
      en: "I develop features for the collaboration tool flow, a SaaS product, and keep it running reliably through monitoring and incident response, helping to raise the value of the product.",
    },
    {
      ko: "업무, 캘린더, 파일·로그인 보안, AI/LLM 서버, 웹소켓 기반 실시간 처리, 마스터 어드민, 공지·배너, 플랜, 각종 어드민과 파트너 시스템 등 서비스 전반을 책임지고 있습니다.",
      en: "I am responsible for work across the service, including tasks, calendar, file and login security, the AI/LLM server, WebSocket-based real-time processing, the master admin, notices and banners, plans, other admin tools and the partner system.",
    },
  ],
  image: {
    src: flow2,
    alt: {
      ko: "플로우 화면 2",
      en: "flow task list grouped by sales team, with status, owner and expected revenue",
    },
  },
  sections: [
    {
      title: { ko: "주요 업무", en: "Responsibilities" },
      body: [
        [
          {
            ko: "플로우 SaaS 서비스의 신규 기능 개발 및 기존 모듈 개선",
            en: "New features and improvements to existing modules in the flow SaaS",
          },
          {
            ko: "운영 환경에서 이슈 대응 및 서비스 성능·안정성 모니터링",
            en: "Issue response in production, and monitoring of service performance and stability",
          },
        ],
      ],
    },
  ],
  projects: {
    title: { ko: "담당 및 참여 프로젝트", en: "Projects" },
    items: [
      {
        id: "hyundai-pms",
        description: {
          ko: "현대자동차와 마드라스체크가 함께 추진하는 엔터프라이즈 PMS 구축 프로젝트로, 향후 PMS 사업 확장을 이끌 대형 전략 사업",
          en: "An enterprise project management system (PMS) that Hyundai Motor Company and Madras Check are building together, a large strategic business that will lead the expansion into PMS",
        },
      },
      {
        id: "cj-ontner",
        title: {
          ko: "CJ 온트너 플로우 커스텀",
          en: "CJ Ontner, customized from flow",
        },
        description: {
          ko: "CJ ENM 커머스의 엔터프라이즈 파트너스 플랫폼으로 플로우를 커스텀한 프로젝트. 서버 개발 및 PL로 참여",
          en: "Customized flow into an enterprise partner platform for CJ ENM's commerce business. Took part as a server developer and project lead",
        },
      },
      {
        id: "flow-drive",
        description: {
          ko: "협업툴 flow에 통합되는 엔터프라이즈 파일 관리 제품을 약 1개월간 풀스택 개발 주도하여 미리보기·전문검색·버전관리·외부 임베드까지 구현",
          en: "Led full-stack development, over about one month, of an enterprise file management product integrated into the collaboration tool flow, covering previews, full-text search, versioning and external embedding",
        },
      },
      {
        id: "flow-task",
        description: {
          ko: "커스텀 컬럼, 다중 하위업무, 커스텀 상태 관리 등을 지원하는 업무 시스템을 Preact 기반으로 리뉴얼",
          en: "Rebuilt the task system on Preact with custom columns, multi-level subtasks and custom statuses",
        },
      },
      { id: "flow-calendar" },
      { id: "flow-ai" },
      { id: "flow-security" },
      { id: "flow-plan" },
      { id: "flow-master" },
      { id: "flow-notice" },
      { id: "flow-qa" },
    ],
  },
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(experience.meta, experience.path, (await params).lang);

export default async function MadrasCheckExperiencePage({ params }: LangProps) {
  const { lang } = await params;
  return <ExperiencePageShell lang={lang} experience={experience} />;
}
