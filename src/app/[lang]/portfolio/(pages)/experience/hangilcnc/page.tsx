import ExperiencePageShell from "@/components/ExperiencePageShell";
import hangil from "@/assets/images/experience/hangil.webp";
import { caseMetadata, type ExperienceCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const experience: ExperienceCase = {
  path: "/portfolio/experience/hangilcnc",
  meta: {
    title: { ko: "한길씨앤씨 경력", en: "Experience at Hangil C&C" },
    description: {
      ko: "한길씨앤씨에서 유니티 클라이언트 개발자로 근무하며 VR 시뮬레이션 개발을 담당했습니다. 텔레프레젠스, 블랙이글스, 세스나 정비 훈련 시뮬레이션 등 다양한 VR 콘텐츠 제작 경험을 쌓았습니다.",
      en: "Unity client developer at Hangil C&C, where I developed VR simulations. I worked on a range of VR content, including telepresence, Black Eagles and Cessna maintenance training simulations.",
    },
    keywords: {
      ko: [
        "한길씨앤씨",
        "Unity",
        "VR",
        "시뮬레이션",
        "유니티",
        "경력",
        "텔레프레젠스",
        "블랙이글스",
      ],
      en: [
        "Hangil C&C",
        "Unity",
        "VR",
        "simulation",
        "experience",
        "telepresence",
        "Black Eagles",
      ],
    },
  },
  title: { ko: "한길씨앤씨", en: "Hangil C&C" },
  role: { ko: "유니티 클라이언트 개발자", en: "Unity Client Developer" },
  period: { ko: "2017.11.01. - 2019.03.09.", en: "2017.11.01 - 2019.03.09" },
  logos: [{ src: hangil, alt: { ko: "한길씨앤씨", en: "Hangil C&C logo" } }],
  intro: [
    {
      ko: "VR 시뮬레이션 & 유니티를 이용한 시뮬레이션 개발을 담당하며 실감형 콘텐츠 제작 경험을 쌓았습니다.",
      en: "I developed VR and Unity simulations and gained experience producing immersive content.",
    },
  ],
  sections: [
    {
      title: { ko: "주요 업무", en: "Responsibilities" },
      body: [
        [
          {
            ko: "텔레프레젠스 소셜 VR 프로젝트에서 내부 콘텐츠 개발 및 인터랙션 UI 설계와 구현",
            en: "Telepresence social VR: developed in-world content and designed and built the interaction UI",
          },
          {
            ko: "블랙이글스 체험형 VR 시뮬레이션 구축, 어트랙션 하드웨어 연동 및 편대 편집 툴 개발",
            en: "Black Eagles VR simulation: built the experience, integrated the attraction hardware and developed a formation editing tool",
          },
          {
            ko: "경운대학교 세스나 경량항공기 정비 훈련 VR 시뮬레이션의 핵심 정비 절차 콘텐츠 제작",
            en: "Kyungwoon University Cessna light aircraft maintenance training VR simulation: produced content for the core maintenance procedures",
          },
        ],
      ],
    },
  ],
  projects: {
    title: { ko: "관련 프로젝트", en: "Related projects" },
    items: [{ id: "telepresence" }, { id: "blackeagles" }, { id: "cessna" }],
  },
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(experience.meta, experience.path, (await params).lang);

export default async function HangilCncExperiencePage({ params }: LangProps) {
  const { lang } = await params;
  return <ExperiencePageShell lang={lang} experience={experience} />;
}
