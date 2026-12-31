import ProjectPageShell from "@/components/ProjectPageShell";
import flowCalendar from "@/assets/images/project/flow/calendar.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "flow-calendar",
  meta: {
    title: {
      ko: "flow 통합 캘린더 개발 프로젝트 | Google Calendar 연동 일정관리",
      en: "flow unified calendar | Scheduling with Google Calendar integration",
    },
    description: {
      ko: "개인 캘린더와 프로젝트 캘린더를 통합한 협업 일정 관리 시스템입니다. Google Calendar 연동, 타임존 지원, RRULE 기반 반복일정, Indexed DB 캐싱을 통한 성능 최적화로 대규모 일정 데이터를 효율적으로 관리합니다. FullCalendar 기반의 직관적인 UI와 모바일 웹뷰 지원으로 크로스 플랫폼 협업 환경을 제공합니다.",
      en: "A collaborative scheduling system that unifies personal and project calendars. It handles large volumes of events efficiently with Google Calendar integration, time zone support, RRULE-based recurring events and Indexed DB caching. An intuitive FullCalendar UI and mobile web view support make it work across platforms.",
    },
    keywords: {
      ko: [
        "flow 캘린더",
        "통합 일정관리",
        "Google Calendar 연동",
        "FullCalendar",
        "협업 캘린더",
        "RRULE 반복일정",
        "타임존 지원",
        "Indexed DB",
        "일정 동기화",
        "Java",
        "PostgreSQL",
        "모바일 웹뷰",
        "크로스플랫폼",
        "SaaS 캘린더",
      ],
      en: [
        "flow Calendar",
        "unified scheduling",
        "Google Calendar integration",
        "FullCalendar",
        "collaborative calendar",
        "RRULE recurring events",
        "time zone support",
        "Indexed DB",
        "event sync",
        "Java",
        "PostgreSQL",
        "mobile web view",
        "cross-platform",
        "SaaS calendar",
      ],
    },
  },
  tags: [
    "Java",
    "JavaScript",
    "PostgreSQL",
    "jQuery",
    "Jex Framework",
    "FullCalendar",
  ],
  company: {
    ko: "마드라스체크(주) · SaaS 개발부",
    en: "Madras Check Co., Ltd. · SaaS Development",
  },
  images: [
    {
      src: flowCalendar,
      alt: {
        ko: "flow 캘린더 소개 그림 - 팀 일정을 보는 월간 달력",
        en: "flow Calendar promotional image with a monthly view of team events",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 배경", en: "Background" },
      body: [
        {
          ko: "기존 flow 캘린더는 각 프로젝트에 종속되어 있어, 사용자가 일정을 확인하거나 수정하려면 해당 프로젝트에 직접 접근해야 하는 구조적 한계가 있었습니다. 이는 **일정이 여러 프로젝트에 분산**되어 있을 때 전체 스케줄 파악이 어렵고, 업무 효율성을 저하시키는 주요 원인이었습니다.",
          en: "The old flow calendar was tied to individual projects, so users had to open a project to see or edit its events. When **events were spread across several projects**, it was hard to see the whole schedule, and this was a major drag on efficiency.",
        },
      ],
    },
    {
      title: { ko: "핵심 기능", en: "Key features" },
      body: [
        {
          ko: "이를 해결하기 위해 **개인 캘린더와 프로젝트 캘린더를 통합**한 새로운 캘린더 시스템을 설계하고 개발했습니다. Google Calendar, Notion Calendar와 유사한 UX를 제공하며, 개인 캘린더 생성, 팀원과의 공유, 참여자 초대 등의 협업 기능을 구현했습니다.",
          en: "To solve this, I designed and built a new calendar system that **unifies personal and project calendars**. Its UX is similar to Google Calendar and Notion Calendar, with collaboration features such as creating personal calendars, sharing them with teammates and inviting participants.",
        },
        {
          ko: "타임존 지원, 반복일정(RRULE 표준), 알림 설정 등 실무에 필수적인 기능들을 제공했습니다.",
          en: "It also provides features that real work depends on, including time zone support, recurring events (RRULE standard) and reminders.",
        },
      ],
    },
    {
      title: { ko: "성능 최적화", en: "Performance" },
      body: [
        {
          ko: "수십 개의 캘린더를 구독하고 방대한 일정 데이터를 다루는 환경에서도 원활한 사용 경험을 제공하기 위해 **백엔드 병렬 스레드 처리, 페이징, 쿼리 최적화**를 적용했습니다. 또한 Indexed DB를 활용한 클라이언트 캐싱으로 데이터 조회 속도를 대폭 향상시켰으며, 모바일 웹뷰 최적화를 통해 크로스 플랫폼 지원을 완성했습니다.",
          en: "To keep the experience smooth for people who subscribe to dozens of calendars with large volumes of events, I applied **parallel backend threads, paging and query optimization**. Client-side caching with Indexed DB made lookups much faster, and mobile web view optimization completed cross-platform support.",
        },
      ],
    },
    {
      title: { ko: "핵심 기술 및 구현", en: "Technology and implementation" },
      body: [
        [
          {
            ko: "**Java & Jex Framework:** 병렬 스레드 처리 및 대용량 일정 데이터 핸들링을 위한 백엔드 아키텍처 설계",
            en: "**Java & Jex Framework:** backend architecture for parallel threads and large volumes of event data",
          },
          {
            ko: "**PostgreSQL 최적화:** 복잡한 일정 쿼리 및 RRULE 처리를 위한 데이터베이스 스키마 설계 및 인덱싱",
            en: "**PostgreSQL optimization:** database schema design and indexing for complex event queries and RRULE processing",
          },
          {
            ko: "**FullCalendar Library:** 직관적인 일정 관리 UI 및 드래그 앤 드롭 기반 일정 조정 기능",
            en: "**FullCalendar library:** intuitive scheduling UI with drag-and-drop editing",
          },
          {
            ko: "**Indexed DB 캐싱:** 클라이언트 사이드 데이터 캐싱으로 반복 조회 성능 향상",
            en: "**Indexed DB caching:** client-side data caching for faster repeat lookups",
          },
          {
            ko: "**모바일 웹뷰 최적화:** 반응형 디자인 및 터치 인터랙션 지원",
            en: "**Mobile web view optimization:** responsive design and touch interaction",
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/flow-calendar",
    (await params).lang,
  );

export default async function FlowCalendarProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
