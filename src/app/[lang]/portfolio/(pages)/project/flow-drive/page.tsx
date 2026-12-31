import ProjectPageShell from "@/components/ProjectPageShell";

import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "flow-drive",
  meta: {
    title: {
      ko: "flow 드라이브 개발 | 엔터프라이즈 파일관리·문서 미리보기·전문검색 SaaS",
      en: "flow Drive | Enterprise file management, document preview and full-text search",
    },
    description: {
      ko: "협업툴 flow에 통합되는 엔터프라이즈 파일 관리 제품(드라이브)을 약 1개월간 풀스택 개발 주도한 프로젝트입니다. 모든 문서·동영상을 브라우저에서 미리보고 검색하는 경험을, 외부 시스템 무변경 제약 속에서 어댑터 기반 아키텍처로 설계해 미리보기·검색·버전관리·임베드까지 안정적으로 통합했습니다.",
      en: "flow Drive is an enterprise file management product built into the collaboration tool flow. I led its full-stack development for about one month. It lets people preview and search every document and video in the browser, and an adapter-based architecture brought previews, search, versioning and embedding together without changing the external system.",
    },
    keywords: {
      ko: [
        "flow 드라이브",
        "엔터프라이즈 파일관리",
        "파일 미리보기",
        "Synap 뷰어",
        "동영상 트랜스코딩",
        "PostgreSQL 전문검색",
        "pg_trgm",
        "파일 버전관리",
        "임베드 SDK",
        "멀티테넌시",
        "TypeScript",
        "React",
        "Node.js",
        "Express",
        "AWS S3",
        "Redis",
        "BullMQ",
      ],
      en: [
        "flow Drive",
        "enterprise file management",
        "file preview",
        "Synap viewer",
        "video transcoding",
        "PostgreSQL full-text search",
        "pg_trgm",
        "file versioning",
        "embed SDK",
        "multi-tenancy",
        "TypeScript",
        "React",
        "Node.js",
        "Express",
        "AWS S3",
        "Redis",
        "BullMQ",
      ],
    },
  },
  company: {
    ko: "마드라스체크(주) · SaaS 개발부 · 풀스택 개발 주도",
    en: "Madras Check Co., Ltd. · SaaS Development · Full-stack development lead",
  },
  sections: [
    {
      title: { ko: "프로젝트 배경", en: "Background" },
      body: [
        {
          ko: "이미 운영 중인 협업툴 flow에 **엔터프라이즈 파일 관리 제품(드라이브)**을 통합하는 프로젝트입니다. 워크스페이스 파일 첨부·미리보기, 외부 페이지 임베드용 파일 선택(File Picker) SDK, 정책 기반 권한, 한·영·일·스페인어 다국어를 목표로 했습니다.",
          en: "This project integrated **an enterprise file management product (Drive)** into flow, a collaboration tool already in production. The goals were workspace file attachments and previews, a File Picker SDK for embedding in external pages, policy-based permissions, and support for Korean, English, Japanese and Spanish.",
        },
        {
          ko: "가장 큰 제약은 기능이 아니라 정책이었습니다 — **기존 레거시 백엔드(WAS)는 한 줄도 변경하지 않고** 게이트웨이 호출과 postMessage 프로토콜로만 통합해야 했습니다. 이 제약이 모든 통합 지점을 명시적인 계약으로 만들도록 강제했고, 결과적으로 결합도가 낮은 설계로 이어졌습니다.",
          en: "The biggest constraint was policy, not features: **not one line of the legacy backend (WAS) could change**, so integration had to go through gateway calls and a postMessage protocol only. That forced every integration point to become an explicit contract, and led to a loosely coupled design.",
        },
      ],
    },
    {
      title: { ko: "주요 기능 구현", en: "Key features" },
      body: [
        {
          ko: "**미리보기 통일.** 포맷마다 제각각이던 클라이언트 렌더러를 외부 문서 변환 뷰어(Synap)로 통일하고, 변환·조회 실패 시 네이티브 폴백을 두었습니다. 모바일 웹뷰에서 원본 저장(long-press)을 차단해야 하는 보안 요구가 이 선택을 이끌었습니다.",
          en: "**Unified previews.** Each file format had its own client renderer. I consolidated them on an external document conversion viewer (Synap), with a native fallback when conversion or lookup fails. A security requirement drove the choice: saving originals by long-press had to be blocked in the mobile web view.",
        },
        {
          ko: "**동영상 재생.** 아이폰 HEVC/.MOV처럼 브라우저가 디코드하지 못하는 코덱은 ffprobe로 판별해 비호환 파일만 H.264로 서버 트랜스코딩하고, 첫 프레임을 포스터로 추출해 그리드 썸네일까지 복구했습니다.",
          en: "**Video playback.** Browsers cannot decode some codecs, such as iPhone HEVC/.MOV. ffprobe identifies the incompatible files, only those are transcoded to H.264 on the server, and the first frame is extracted as a poster, which also restored the grid thumbnails.",
        },
        {
          ko: "**썸네일 사전 생성.** 모바일에서 무겁던 office·PDF 썸네일을 클라이언트 풀파싱에서 서버 사전 생성(동영상 poster와 평행한 BullMQ 워커)으로 옮겨 목록과 함께 즉시 뜨도록 구현하고, 미설정 환경에서는 클라이언트 렌더로 폴백하게 했습니다.",
          en: "**Pre-generated thumbnails.** Office and PDF thumbnails were heavy on mobile because the client parsed the whole file. I moved them to server-side pre-generation (a BullMQ worker alongside the video poster worker) so they appear together with the list. Where it is not configured, the client renders them as a fallback.",
        },
        {
          ko: "**전문 검색.** 별도 검색 엔진 없이 PostgreSQL 전문검색(FTS)과 trigram(pg_trgm) 하이브리드로 한국어 부분 검색까지 지원하고, 접근 권한은 RECURSIVE CTE로 일괄 필터링했습니다.",
          en: "**Full-text search.** A hybrid of PostgreSQL full-text search (FTS) and trigrams (pg_trgm) supports partial matches in Korean without a separate search engine. Access permissions are filtered in one pass with a recursive CTE.",
        },
        {
          ko: "**파일 버전관리.** 최신본과 과거 버전을 분리하는 head/history 모델로, 기존 읽기 경로 코드를 바꾸지 않고 버전 히스토리를 구현해 회귀 위험을 제거했습니다.",
          en: "**File versioning.** A head/history model separates the latest file from past versions. It added version history without changing existing read-path code, which removed the regression risk.",
        },
        {
          ko: "**임베드 SDK.** postMessage 프로토콜과 티켓 기반 SSO로 외부 페이지에 파일 선택기(File Picker)와 파일함을 임베드하고, 내 드라이브와 동일한 멀티셀렉·드래그 이동·일괄 작업 UX를 그대로 제공했습니다.",
          en: "**Embed SDK.** A postMessage protocol and ticket-based SSO embed the File Picker and file library in external pages, with the same multi-select, drag-to-move and bulk actions as My Drive.",
        },
      ],
    },
    {
      title: { ko: "프로젝트 성과", en: "Results" },
      body: [
        {
          ko: "**약 1개월**이라는 짧은 기간에 미리보기·검색·버전관리·임베드·멀티테넌시를 아우르는 제품을 풀스택으로 구축하며, 속도만큼이나 안정성을 중요하게 다뤘습니다.",
          en: "In **about one month**, I built the product full stack, covering previews, search, versioning, embedding and multi-tenancy, and gave stability as much weight as speed.",
        },
        {
          ko: "핵심은 스토리지(로컬↔S3)·검색·큐를 어댑터로 격리해 의존성 하나가 빠져도 동기 폴백·클라이언트 렌더 폴백으로 **graceful하게 동작**하도록 설계한 것입니다. 덕분에 외부 시스템(WAS) 무변경 제약 속에서도 기능을 점진적으로 통합하고 기능 플래그로 안전하게 롤아웃할 수 있었습니다.",
          en: "The key was isolating storage (local ↔ S3), search and queues behind adapters. If one dependency is missing, synchronous and client-rendering fallbacks let the product **degrade gracefully**. This made it possible to integrate features step by step without changing the external system (WAS), and to roll them out safely behind feature flags.",
        },
        {
          ko: "운영 측면에서는 사용자 오류 제보를 분류·재현·수정까지 잇는 처리 파이프라인을 구축해 피드백 루프를 자동화했습니다.",
          en: "For operations, I built a pipeline that takes user error reports through triage, reproduction and fix, automating the feedback loop.",
        },
      ],
    },
    {
      title: { ko: "핵심 기술 및 구현", en: "Technology and implementation" },
      body: [
        [
          {
            ko: "**TypeScript 풀스택:** 프론트 React 18 + Vite, 백엔드 Node.js + Express를 빌드 산출물 없이 네이티브 type-stripping으로 직접 실행",
            en: "**Full-stack TypeScript:** React 18 + Vite on the front end and Node.js + Express on the back end, run directly with native type stripping and no build output",
          },
          {
            ko: "**데이터:** PostgreSQL 단일 풀 + raw SQL 레포 레이어(ORM 미사용), GENERATED tsvector·GIN 인덱스 기반 검색",
            en: "**Data:** a single PostgreSQL pool with a raw SQL repository layer (no ORM), and search built on GENERATED tsvector columns and GIN indexes",
          },
          {
            ko: "**스토리지:** AWS S3(presigned URL) ↔ 로컬 디스크 자동 분기 어댑터",
            en: "**Storage:** an adapter that switches automatically between AWS S3 (presigned URLs) and local disk",
          },
          {
            ko: "**비동기 처리:** Redis + BullMQ 기반 텍스트 추출·동영상 트랜스코딩·썸네일 생성 워커(미가용 시 동기 폴백)",
            en: "**Async processing:** Redis + BullMQ workers for text extraction, video transcoding and thumbnail generation (synchronous fallback when unavailable)",
          },
          {
            ko: "**보안·운영:** 정책 기반 권한, 멀티테넌시, 전수 감사 로깅, 환경별 어댑터 구성",
            en: "**Security and operations:** policy-based permissions, multi-tenancy, complete audit logging, per-environment adapter configuration",
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/flow-drive",
    (await params).lang,
  );

export default async function FlowDriveProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
