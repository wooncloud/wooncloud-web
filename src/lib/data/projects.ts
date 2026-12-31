import type { Text } from "@/lib/caseStudy";
import {
  goodee,
  hangilcnc,
  itmcorp,
  madrascheck,
  type Place,
} from "@/lib/data/experiences";

export interface Project {
  id: string;
  title: Text;
  /** 프로젝트를 한 회사나 교육기관 */
  place: Place;
  /** 연표가 한국어 기간의 날짜를 읽는다. 끝나지 않았으면 "현재", 시작을 모르면 "~" 로 적는다 */
  period: Text;
  description: Text;
  tags: string[];
  path: string;
}

/** 최근 것부터, 한 곳에서 한 것끼리 이어서 적는다 */
export const projects: Project[] = [
  {
    id: "flow-drive",
    title: { ko: "플로우 드라이브 개발", en: "flow Drive" },
    place: madrascheck,
    period: "2026.05.27 - 2026.06.25",
    description: {
      ko: "협업툴 flow에 통합되는 엔터프라이즈 파일 관리 제품을 약 1개월간 풀스택 개발 주도하여 문서·동영상 미리보기, 전문검색, 버전관리, 외부 임베드와 정책 기반 권한·멀티테넌시까지 구현",
      en: "Led full-stack development, over about one month, of an enterprise file management product integrated into the collaboration tool flow, covering document and video previews, full-text search, versioning, external embedding, policy-based permissions and multi-tenancy",
    },
    tags: [
      "TypeScript",
      "React",
      "Vite",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Redis",
      "AWS S3",
      "BullMQ",
    ],
    path: "/portfolio/project/flow-drive",
  },
  {
    id: "cj-ontner",
    title: {
      ko: "CJ 온트너 (CJ Onstyle Partner) 플로우 커스텀",
      en: "CJ Ontner (CJ Onstyle Partner), customized from flow",
    },
    place: madrascheck,
    period: {
      ko: "2025.10.30 - 2026.04.21 (유지보수 중)",
      en: "2025.10.30 - 2026.04.21 (in maintenance)",
    },
    description: {
      ko: "CJ ENM 커머스의 엔터프라이즈 사업을 위한 플로우 커스텀 파트너스 플랫폼으로, 대형 엔터프라이즈 프로젝트에서 서버 개발 및 PL 담당",
      en: "A partner platform customized from flow for the enterprise business of CJ ENM's commerce division; server developer and project lead on a large enterprise project",
    },
    tags: [
      "Java",
      "JavaScript",
      "PostgreSQL",
      "MongoDB",
      "jQuery",
      "Jex Framework",
      "Node.js",
      "Express",
      "SvelteKit",
      "Next.js",
      "Artillery",
    ],
    path: "/portfolio/project/cj-ontner",
  },
  {
    id: "hyundai-pms",
    title: { ko: "현대자동차 PMS 개발", en: "Hyundai Motor Company PMS" },
    place: madrascheck,
    period: {
      ko: "~ 2026.04 (TFT 발령으로 이탈)",
      en: "~ 2026.04 (left to join a task force)",
    },
    description: {
      ko: "현대자동차와 마드라스체크가 함께 추진하는 엔터프라이즈 PMS 구축 프로젝트로, 향후 PMS 사업 확장을 이끌 대형 전략 사업의 시작점",
      en: "An enterprise project management system (PMS) that Hyundai Motor Company and Madras Check are building together, and the starting point of a large strategic business that will lead the expansion into PMS",
    },
    tags: ["TypeScript", "Next.js", "NestJS", "PostgreSQL", "pnpm"],
    path: "/portfolio/project/hyundai-pms",
  },
  {
    id: "flow-task",
    title: {
      ko: "업무, 간트차트 리뉴얼 개발",
      en: "Task and Gantt chart renewal",
    },
    place: madrascheck,
    period: { ko: "2025.03.21 - 현재", en: "2025.03.21 - Present" },
    description: {
      ko: "커스텀 컬럼, 다중 하위업무, 커스텀 상태 관리 등을 지원하는 업무 시스템을 Preact 기반으로 리뉴얼하여 업종별 맞춤 프로젝트 관리 제공",
      en: "Rebuilt the task system on Preact with custom columns, multi-level subtasks and custom statuses, giving each industry project management that fits",
    },
    tags: [
      "Preact",
      "Java",
      "JavaScript",
      "PostgreSQL",
      "jQuery",
      "Jex Framework",
    ],
    path: "/portfolio/project/flow-task",
  },
  {
    id: "flow-calendar",
    title: { ko: "플로우 캘린더 개발", en: "flow Calendar" },
    place: madrascheck,
    period: "2024.12.01 - 2025.03.21",
    description: {
      ko: "개인 및 프로젝트 캘린더를 통합하고 구글 캘린더 연동, 타임존, 반복일정 등을 지원하는 통합 캘린더 시스템 개발",
      en: "A unified calendar system that brings personal and project calendars together, with Google Calendar integration, time zones and recurring events",
    },
    tags: ["Java", "JavaScript", "PostgreSQL", "jQuery", "Jex Framework"],
    path: "/portfolio/project/flow-calendar",
  },
  {
    id: "flow-ai",
    title: { ko: "플로우 AI / LLM 서버 개발", en: "flow AI / LLM server" },
    place: madrascheck,
    period: "2024.01.22 - 2024.04.05",
    description: {
      ko: "OpenAI API와 Function Calling을 활용한 업무 검색 및 프로젝트 템플릿 생성 AI 기능 개발 및 Node.js 기반 LLM 서버 구축",
      en: "AI task search and project template generation with the OpenAI API and Function Calling, and an LLM server built on Node.js",
    },
    tags: [
      "OpenAI",
      "Node.js",
      "Express",
      "Java",
      "JavaScript",
      "PostgreSQL",
      "jQuery",
      "Jex Framework",
    ],
    path: "/portfolio/project/flow-ai",
  },
  {
    id: "flow-security",
    title: {
      ko: "파일보안 / 로그인 보안 개발",
      en: "File security / Login security",
    },
    place: madrascheck,
    period: "2023.01.25 - 2023.04.19",
    description: {
      ko: "환경별 다운로드 정책, IP 화이트리스트, 로그인 보안 등 철저한 로깅을 통한 기업 데이터 보안 체계 구축",
      en: "A data security system for companies, with download policies per environment, IP whitelists, login security and thorough logging",
    },
    tags: ["Java", "JavaScript", "PostgreSQL", "jQuery", "Jex Framework"],
    path: "/portfolio/project/flow-security",
  },
  {
    id: "flow-plan",
    title: {
      ko: "요금 정책 및 플랜 관리 시스템 개발",
      en: "Pricing policy and plan management system",
    },
    place: madrascheck,
    period: "2022.11.30 - 2023.01.06",
    description: {
      ko: "다양한 요금제 생성 및 플랜별 기능 제한 매칭 시스템 개발로 유연한 정책 변경 및 고객 맞춤 서비스 제공",
      en: "A system for creating pricing plans and mapping feature limits to each one, allowing flexible policy changes and services tailored to customers",
    },
    tags: ["Java", "JavaScript", "PostgreSQL", "jQuery", "Jex Framework"],
    path: "/portfolio/project/flow-plan",
  },
  {
    id: "flow-notice",
    title: {
      ko: "공지, 배너 관리 시스템 개발",
      en: "Notice and banner management system",
    },
    place: madrascheck,
    period: "2021.11.10 - 2022.01.05",
    description: {
      ko: "타겟팅, 다국어 지원, 타임존 기반 예약 게시를 통한 공지사항 및 배너 관리 시스템 개발",
      en: "A system for managing notices and banners with targeting, multilingual support and scheduled publishing by time zone",
    },
    tags: ["Java", "JavaScript", "PostgreSQL", "jQuery", "Jex Framework"],
    path: "/portfolio/project/flow-notice",
  },
  {
    id: "flow-master",
    title: { ko: "마스터어드민 고도화", en: "Master admin upgrade" },
    place: madrascheck,
    period: "2022.11.07 - 2022.11.29",
    description: {
      ko: "분산된 2개의 마스터어드민을 통합하고 고객 및 기업 관리에 중점을 둔 CX팀 지원 시스템 개발",
      en: "Merged two separate master admins into a CX team support system focused on customer and company management",
    },
    tags: ["Java", "JavaScript", "PostgreSQL", "jQuery", "Jex Framework"],
    path: "/portfolio/project/flow-master",
  },
  {
    id: "flow-qa",
    title: {
      ko: "플로우 전반적인 유지보수 및 개선",
      en: "Maintaining and improving flow",
    },
    place: madrascheck,
    period: { ko: "2021.10.12 - 현재", en: "2021.10.12 - Present" },
    description: {
      ko: "SES 이메일, 퇴사자 관리, 파트너 시스템, 알림/댓글 필터, GA 사용자 분석, 모니터링 구축 등 서비스 안정성 및 성능 개선",
      en: "Service stability and performance work, including SES email, departed employee management, the partner system, notification and comment filters, GA user analysis and monitoring",
    },
    tags: ["Java", "JavaScript", "PostgreSQL", "jQuery", "Jex Framework"],
    path: "/portfolio/project/flow-qa",
  },
  {
    id: "animalcare",
    title: {
      ko: "동물병원 예약 시스템",
      en: "Animal hospital reservation system",
    },
    place: goodee,
    period: "2021.07.02 - 2021.08.06",
    description: {
      ko: "사용자·병원·관리자 유스케이스 기반 예약, 결제, 진료 관리 통합 시스템 개발 및 PM 수행",
      en: "An integrated system for booking, payment and care management based on user, hospital and administrator use cases; developer and PM",
    },
    tags: ["Java", "Spring Framework", "Oracle DB", "MyBatis", "jQuery"],
    path: "/portfolio/project/animalcare",
  },
  {
    id: "recruit",
    title: { ko: "채용 시스템 개발", en: "Recruitment system" },
    place: goodee,
    period: "2021.06.09 - 2021.07.01",
    description: {
      ko: "채용 공고 작성부터 지원서 관리, 전형 결과 통보까지 자동화한 Spring 기반 채용 시스템 개발 및 PM 수행",
      en: "A Spring-based recruitment system that automates everything from job postings to application management and result notices; developer and PM",
    },
    tags: ["Java", "Spring Framework", "MyBatis", "jQuery", "Spring Security"],
    path: "/portfolio/project/recruit",
  },
  {
    id: "erp",
    title: { ko: "사내 ERP 시스템 개발", en: "In-house ERP system" },
    place: itmcorp,
    period: "2019.05 - 2019.10",
    description: {
      ko: "인사·프로젝트·경력 관리 REST API 개발 및 Infragistics 기반 UI, 문서 출력 시스템 구축",
      en: "REST APIs for HR, project and career record management, an Infragistics-based UI and a document printing system",
    },
    tags: [
      "C#",
      "ASP.NET WebForms",
      "MS-SQL",
      "JavaScript",
      "jQuery",
      "Infragistics",
    ],
    path: "/portfolio/project/erp",
  },
  {
    id: "pmis",
    title: {
      ko: "PMIS 건설사업관리시스템 유지보수",
      en: "PMIS maintenance (construction management system)",
    },
    place: itmcorp,
    period: "2019.03 - 2020.11",
    description: {
      ko: "시스템 안정화 및 관리자 공문·서명 모듈 재개발, 플래시 제거 후 Canvas 기반 UI로 전환",
      en: "Stabilized the system, redeveloped the admin modules for official documents and signatures, and replaced Flash with a Canvas-based UI",
    },
    tags: [
      "C#",
      "ASP.NET WebForms",
      "MS-SQL",
      "ASP",
      "Visual Basic",
      "JavaScript",
      "jQuery",
      "Infragistics",
    ],
    path: "/portfolio/project/pmis",
  },
  {
    id: "pmis-new",
    title: {
      ko: "PMIS 건설사업관리시스템 신규 개발",
      en: "New PMIS (construction management system)",
    },
    place: itmcorp,
    period: "2020.04 - 2020.11",
    description: {
      ko: "차세대 PMIS 시스템 분석 및 요구사항·테이블 정의서 작성, Bootstrap4 기반 현업 맞춤 UI/UX 설계",
      en: "Analyzed the system for a next-generation PMIS, wrote requirements and table specifications, and designed a Bootstrap4-based UI/UX suited to the people doing the work",
    },
    tags: [
      "C#",
      "ASP.NET MVC",
      "MS-SQL",
      "JavaScript",
      "jQuery",
      "Infragistics",
    ],
    path: "/portfolio/project/pmis-new",
  },
  {
    id: "telepresence",
    title: { ko: "텔레프레젠스 소셜 VR", en: "Telepresence social VR" },
    place: hangilcnc,
    period: {
      ko: "2017.11 - 2018.12 (1년 2개월)",
      en: "2017.11 - 2018.12 (1 year 2 months)",
    },
    description: {
      ko: "국가과제 소셜 VR 내부 콘텐츠 및 인터랙션 UI 개발, VR 기기 위치·각도 기반 알고리즘 구현 및 특허 출원",
      en: "In-world content and interaction UI for a government-funded social VR project, with algorithms based on VR device position and angle, and a patent application",
    },
    tags: ["Unity", "C#", ".NET", "VIVE VR"],
    path: "/portfolio/project/telepresence",
  },
  {
    id: "blackeagles",
    title: {
      ko: "블랙이글스 - 어트랙션 체험 VR 시뮬레이션",
      en: "Black Eagles attraction VR simulation",
    },
    place: hangilcnc,
    period: {
      ko: "2018.05 - 2018.10 (6개월)",
      en: "2018.05 - 2018.10 (6 months)",
    },
    description: {
      ko: "Sym4d 어트랙션 연동 VR 시뮬레이션 개발, 편대 편집 툴 및 Bing 맵 기반 지형 구현, 전국 시연 수행",
      en: "A VR simulation connected to a Sym4d attraction, with a formation editing tool, terrain based on Bing Maps and demos across the country",
    },
    tags: ["C#", "Unity", ".NET", "VIVE VR", "Sym4d"],
    path: "/portfolio/project/blackeagles",
  },
  {
    id: "cessna",
    title: {
      ko: "경운대학교 세스나 경량항공기 정비 훈련 시뮬레이션",
      en: "Cessna light aircraft maintenance training simulation, Kyungwoon University",
    },
    place: hangilcnc,
    period: {
      ko: "2018.10 - 2018.12 (3개월)",
      en: "2018.10 - 2018.12 (3 months)",
    },
    description: {
      ko: "경량 항공기 정비 훈련용 VR 시뮬레이션 콘텐츠 개발 및 60개 이상 정비 절차 구현",
      en: "VR simulation content for light aircraft maintenance training, covering more than 60 maintenance procedures",
    },
    tags: ["C#", "Unity", ".NET", "VIVE VR"],
    path: "/portfolio/project/cessna",
  },
];
