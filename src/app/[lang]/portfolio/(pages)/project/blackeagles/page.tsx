import ProjectPageShell from "@/components/ProjectPageShell";
import be1 from "@/assets/images/project/be/be1.webp";
import be2 from "@/assets/images/project/be/be2.webp";
import be3 from "@/assets/images/project/be/be3.webp";
import be4 from "@/assets/images/project/be/be4.webp";
import be5 from "@/assets/images/project/be/be5.webp";
import be6 from "@/assets/images/project/be/be6.webp";
import be7 from "@/assets/images/project/be/be7.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "blackeagles",
  meta: {
    title: {
      ko: "블랙이글스 VR 시뮬레이션 프로젝트",
      en: "Black Eagles VR simulation",
    },
    description: {
      ko: "Unity 기반 블랙이글스 어트랙션 체험 VR 시뮬레이션 프로젝트입니다. Sym4d 하드웨어를 연동하여 현실감 있는 비행 체험을 구현했습니다.",
      en: "A Black Eagles attraction VR simulation built with Unity. It connects to Sym4d hardware for a realistic flight experience.",
    },
    keywords: {
      ko: [
        "블랙이글스",
        "VR",
        "Unity",
        "시뮬레이션",
        "Sym4d",
        "어트랙션",
        "프로젝트",
      ],
      en: [
        "Black Eagles",
        "VR",
        "Unity",
        "simulation",
        "Sym4d",
        "attraction",
        "project",
      ],
    },
  },
  tags: ["C#", "Unity", ".NET", "VIVE VR", "Visual Studio", "Sym4d"],
  images: [
    {
      src: be1,
      alt: {
        ko: "블랙이글스 VR 시뮬레이션 화면 1",
        en: "View from the cockpit over mountains in the Black Eagles VR simulation",
      },
    },
    {
      src: be2,
      alt: {
        ko: "블랙이글스 VR 시뮬레이션 화면 2",
        en: "Black Eagles jets in formation, seen from the cockpit",
      },
    },
    {
      src: be3,
      alt: {
        ko: "블랙이글스 VR 시뮬레이션 화면 3",
        en: "Jets flying ahead in a line, seen from the cockpit",
      },
    },
    {
      src: be4,
      alt: {
        ko: "블랙이글스 VR 시뮬레이션 화면 4",
        en: "Three jets banking together ahead of the cockpit",
      },
    },
    {
      src: be5,
      alt: {
        ko: "블랙이글스 VR 시뮬레이션 화면 5",
        en: "Jets passing over a town, seen from the cockpit",
      },
    },
    {
      src: be6,
      alt: {
        ko: "블랙이글스 VR 시뮬레이션 화면 6",
        en: "Close formation above the cockpit",
      },
    },
    {
      src: be7,
      alt: {
        ko: "블랙이글스 VR 시뮬레이션 화면 7",
        en: "Eight Black Eagles jets in formation over a valley",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 개요", en: "Overview" },
      body: [
        {
          ko: "Sym4d 어트랙션 하드웨어를 연동한 블랙이글스 체험형 VR 시뮬레이션을 구축하며 하드웨어 제어부터 콘텐츠 제작까지 전반을 이끈 프로젝트입니다.",
          en: "A Black Eagles VR simulation connected to Sym4d attraction hardware. I led the project end to end, from hardware control to content production.",
        },
      ],
    },
    {
      title: { ko: "담당 역할", en: "Role" },
      body: [
        {
          ko: "프로젝트 구축, 편집 툴 개발, 콘텐츠 개발, 하드웨어 연동 개발, 프로그램 시연 및 발표",
          en: "Project setup, editing tools, content, hardware integration, and program demos and presentations",
        },
      ],
    },
    {
      title: { ko: "주요 기여", en: "Contributions" },
      body: [
        [
          {
            ko: "어트랙션 하드웨어를 시뮬레이션과 동기화해 현실감 있는 비행 체험 구현",
            en: "Synchronized the attraction hardware with the simulation for a realistic flight experience",
          },
          {
            ko: "Sym4d 하드웨어 SDK를 활용해 항공기 움직임과 플랫폼 모션을 정밀하게 매핑",
            en: "Mapped aircraft movement precisely to platform motion with the Sym4d hardware SDK",
          },
          {
            ko: "Bing 맵 데이터와 위성 이미지를 결합해 실제 지형과 지표를 모사한 환경 제작",
            en: "Combined Bing Maps data and satellite imagery to build an environment that reproduces real terrain and ground surfaces",
          },
          {
            ko: "항공기 편대 편집 툴과 항로 편집 에셋을 활용해 제작 효율과 연출의 유연성 확보",
            en: "Used a formation editing tool and a flight path editing asset to speed up production and allow flexible staging",
          },
          {
            ko: "프로젝트 완료 후 전국 투어 시연과 발표를 통해 고객 체험 프로그램 운영",
            en: "Ran customer experience programs after completion, with demos and presentations on a nationwide tour",
          },
        ],
      ],
    },
    {
      title: { ko: "참고 링크", en: "Links" },
      // 영상 소유자가 다른 사이트에서의 재생을 막아 페이지에 넣지 않고 링크로 잇는다
      links: [
        {
          label: { ko: "참고 시연 영상", en: "Reference demo video" },
          href: "https://www.youtube.com/watch?v=jw37Vd0hMY8",
        },
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/blackeagles",
    (await params).lang,
  );

export default async function BlackEaglesVRSimulationPage({
  params,
}: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
