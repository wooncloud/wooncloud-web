import ProjectPageShell from "@/components/ProjectPageShell";
import ses1 from "@/assets/images/project/ses/ses1.webp";
import ses2 from "@/assets/images/project/ses/ses2.webp";
import ses3 from "@/assets/images/project/ses/ses3.webp";
import ses4 from "@/assets/images/project/ses/ses4.webp";
import ses5 from "@/assets/images/project/ses/ses5.webp";
import ses6 from "@/assets/images/project/ses/ses6.webp";
import ses7 from "@/assets/images/project/ses/ses7.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "cessna",
  meta: {
    title: {
      ko: "세스나 정비 훈련 시뮬레이션 프로젝트",
      en: "Cessna maintenance training simulation",
    },
    description: {
      ko: "Unity 기반 경운대학교 세스나 경량항공기 정비 훈련 시뮬레이션 프로젝트입니다. 실제 정비 절차를 VR 환경으로 전환하여 학습 효율을 높였습니다.",
      en: "A Cessna light aircraft maintenance training simulation built with Unity for Kyungwoon University. It moved real maintenance procedures into VR to make learning more efficient.",
    },
    keywords: {
      ko: [
        "세스나",
        "VR",
        "Unity",
        "시뮬레이션",
        "정비 훈련",
        "경운대학교",
        "프로젝트",
      ],
      en: [
        "Cessna",
        "VR",
        "Unity",
        "simulation",
        "maintenance training",
        "Kyungwoon University",
        "project",
      ],
    },
  },
  tags: ["C#", "Unity", ".NET", "Visual Studio", "VIVE VR"],
  video:
    "https://www.youtube.com/embed/J5uD6_XIzyw?si=YeN-pNUKCgvaZCXJ&controls=0",
  images: [
    {
      src: ses1,
      alt: {
        ko: "세스나 정비 훈련 시뮬레이션 장면 1",
        en: "Cessna light aircraft in a hangar with a mechanic and tool carts",
      },
    },
    {
      src: ses2,
      alt: {
        ko: "세스나 정비 훈련 시뮬레이션 장면 2",
        en: "Cessna light aircraft seen from the front, low angle",
      },
    },
    {
      src: ses3,
      alt: {
        ko: "세스나 정비 훈련 시뮬레이션 장면 3",
        en: "Menu of maintenance procedures grouped by aircraft system",
      },
    },
    {
      src: ses4,
      alt: {
        ko: "세스나 정비 훈련 시뮬레이션 장면 4",
        en: "Cessna with the engine cowling removed",
      },
    },
    {
      src: ses5,
      alt: {
        ko: "세스나 정비 훈련 시뮬레이션 장면 5",
        en: "Close-up of the engine compartment",
      },
    },
    {
      src: ses6,
      alt: {
        ko: "세스나 정비 훈련 시뮬레이션 장면 6",
        en: "Gloved hand working inside the engine compartment",
      },
    },
    {
      src: ses7,
      alt: {
        ko: "세스나 정비 훈련 시뮬레이션 장면 7",
        en: "Gloved hand turning a screwdriver on the fuselage",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 개요", en: "Overview" },
      body: [
        {
          ko: "경운대학교의 세스나 경량항공기 정비 훈련 과정을 가상현실로 전환해 학습 효율을 높이는 시뮬레이션 개발 프로젝트입니다.",
          en: "A simulation that moved Kyungwoon University's Cessna light aircraft maintenance training into virtual reality to make learning more efficient.",
        },
      ],
    },
    {
      title: { ko: "담당 역할", en: "Role" },
      body: [{ ko: "콘텐츠 개발", en: "Content development" }],
    },
    {
      title: { ko: "주요 기여", en: "Contributions" },
      body: [
        [
          {
            ko: "세스나 경량항공기 정비 훈련 시나리오를 VR 환경에 맞춰 재구성하고 구현",
            en: "Reworked Cessna light aircraft maintenance training scenarios for VR and implemented them",
          },
          {
            ko: "60개 이상의 정비 절차 중 핵심 과정을 선별해 인터랙티브 학습 콘텐츠로 제작",
            en: "Selected the core steps from more than 60 maintenance procedures and turned them into interactive learning content",
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(project.meta, "/portfolio/project/cessna", (await params).lang);

export default async function KyungwoonCessnaMaintenanceSimPage({
  params,
}: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
