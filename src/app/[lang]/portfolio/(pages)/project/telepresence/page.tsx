import ProjectPageShell from "@/components/ProjectPageShell";
import tele1 from "@/assets/images/project/tele/tele1.webp";
import tele2 from "@/assets/images/project/tele/tele2.webp";
import tele3 from "@/assets/images/project/tele/tele3.webp";
import tele4 from "@/assets/images/project/tele/tele4.webp";
import tele5 from "@/assets/images/project/tele/tele5.webp";
import tele6 from "@/assets/images/project/tele/tele6.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "telepresence",
  meta: {
    title: {
      ko: "텔레프레젠스 소셜 VR 프로젝트",
      en: "Telepresence social VR",
    },
    description: {
      ko: "Unity 기반 텔레프레젠스 소셜 VR 프로젝트입니다. 국가과제형 프로젝트에 참여하여 내부 콘텐츠와 인터랙션 UI를 구축하며 핵심 사용자 경험을 설계했습니다.",
      en: "A telepresence social VR project built with Unity. As part of a government-funded project, I built the in-world content and interaction UI and designed the core user experience.",
    },
    keywords: {
      ko: ["텔레프레젠스", "VR", "Unity", "소셜 VR", "VIVE", "프로젝트"],
      en: ["telepresence", "VR", "Unity", "social VR", "VIVE", "project"],
    },
  },
  tags: ["Unity", "C#", ".NET", "Visual Studio", "VIVE VR"],
  images: [
    {
      src: tele1,
      alt: {
        ko: "텔레프레젠스 소셜 VR 시연 화면 1",
        en: "Throwing a dart at a target in telepresence social VR",
      },
    },
    {
      src: tele2,
      alt: {
        ko: "텔레프레젠스 소셜 VR 시연 화면 2",
        en: "Holding a drone inside a virtual stadium",
      },
    },
    {
      src: tele3,
      alt: {
        ko: "텔레프레젠스 소셜 VR 시연 화면 3",
        en: "Holding a baseball cap in a virtual room",
      },
    },
    {
      src: tele4,
      alt: {
        ko: "텔레프레젠스 소셜 VR 시연 화면 4",
        en: "Radial menu on the hand after entering the stadium",
      },
    },
    {
      src: tele5,
      alt: {
        ko: "텔레프레젠스 소셜 VR 시연 화면 5",
        en: "Avatar in a virtual room, seen in the editor",
      },
    },
    {
      src: tele6,
      alt: {
        ko: "텔레프레젠스 소셜 VR 시연 화면 6",
        en: "Radial menu on the hand in front of a mirror",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 개요", en: "Overview" },
      body: [
        {
          ko: "국가과제형 텔레프레젠스 소셜 VR 프로젝트에 참여해 내부 콘텐츠와 인터랙션 UI를 구축하며 핵심 사용자 경험을 설계했습니다.",
          en: "I joined a government-funded telepresence social VR project, built the in-world content and interaction UI, and designed the core user experience.",
        },
      ],
    },
    {
      title: { ko: "담당 역할", en: "Role" },
      body: [
        {
          ko: "내부 콘텐츠 개발 및 인터랙션 UI 개발",
          en: "In-world content and interaction UI development",
        },
      ],
    },
    {
      title: { ko: "주요 기여", en: "Contributions" },
      body: [
        [
          {
            ko: "프로젝트 참여를 위해 채용되어 초기 프로토타입부터 운영 협업까지 전 과정에 기여",
            en: "Hired for this project, and contributed throughout, from the first prototype to working with operations",
          },
          {
            ko: "사용자 행동 기반으로 반응하는 인터랙션 UI 설계 및 구현",
            en: "Designed and built an interaction UI that responds to user behavior",
          },
          {
            ko: "VR 컨트롤러와 헤드셋의 위치·각도 데이터를 활용한 상호작용 알고리즘 개발 및 특허 출원",
            en: "Developed interaction algorithms using position and angle data from the VR controllers and headset, and filed a patent application",
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/telepresence",
    (await params).lang,
  );

export default async function TelepresenceSocialVRPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
