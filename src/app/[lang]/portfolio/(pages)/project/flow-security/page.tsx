import ProjectPageShell from "@/components/ProjectPageShell";
import flowSecurity1 from "@/assets/images/project/flow/security1.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "flow-security",
  meta: {
    title: {
      ko: "flow 파일·로그인 보안 개발 | B2B SaaS 보안 정책",
      en: "flow file and login security | B2B SaaS security policies",
    },
    description: {
      ko: "협업툴 flow의 파일 보안 및 로그인 보안 시스템 개발 프로젝트입니다. PC와 모바일 환경별로 파일 다운로드 정책을 설정하고 IP 화이트리스트, 사용자 화이트리스트를 통한 접근 제어를 구현했습니다. 로그인 보안 정책 설정과 관리자 변경 이력, 파일 다운로드 이력 등 감사 로그를 통해 보안사고 대응 체계를 구축했습니다.",
      en: "File security and login security for the collaboration tool flow. Admins set file download policies separately for PC and mobile and control access with IP and user whitelists. Login policies and audit logs of admin changes and file downloads make it possible to respond to security incidents.",
    },
    keywords: {
      ko: [
        "flow 보안",
        "파일 보안",
        "로그인 보안",
        "IP 화이트리스트",
        "접근 제어",
        "다운로드 정책",
        "감사 로그",
        "B2B SaaS",
        "Java",
        "PostgreSQL",
        "Security Filter",
        "정보 보안",
      ],
      en: [
        "flow security",
        "file security",
        "login security",
        "IP whitelist",
        "access control",
        "download policy",
        "audit log",
        "B2B SaaS",
        "Java",
        "PostgreSQL",
        "Security Filter",
        "information security",
      ],
    },
  },
  title: { ko: "파일보안 / 로그인 보안", en: "File security / Login security" },
  company: {
    ko: "마드라스체크(주) · SaaS 개발부",
    en: "Madras Check Co., Ltd. · SaaS Development",
  },
  images: [
    {
      src: flowSecurity1,
      alt: {
        ko: "flow 파일 권한 설정 - 지정 IP 다운로드, 모바일 제한, 예외 유저",
        en: "flow file permission settings: download only from set IP addresses, mobile download limits and exempt users",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 배경", en: "Background" },
      body: [
        {
          ko: "B2B SaaS 서비스를 이용하는 기관들로부터 정보 보안 강화에 대한 요구가 있었습니다. 각 기관마다 자체적인 보안 정책이 있었고, 이를 협업툴에도 적용할 수 있는 기능이 필요했습니다.",
          en: "Organizations using our B2B SaaS asked for stronger information security. Each had its own security policy and needed a way to apply it in the collaboration tool as well.",
        },
      ],
    },
    {
      title: { ko: "핵심 기능", en: "Key features" },
      body: [
        {
          ko: "**파일 보안**: PC와 모바일 각 환경에서 파일 다운로드, 조회 등에 대한 정책을 설정할 수 있도록 했습니다. IP 화이트리스트와 사용자 화이트리스트를 통해 접근 제어를 구현했습니다.",
          en: "**File security:** policies for downloading and viewing files can be set separately for PC and mobile. IP and user whitelists control access.",
        },
        {
          ko: "**로그인 보안**: PC와 모바일 환경별로 로그인 정책을 지정할 수 있으며, IP 화이트리스트, 사용자 화이트리스트 등을 통해 보안을 강화했습니다.",
          en: "**Login security:** login policies can be set separately for PC and mobile, with IP and user whitelists for stronger protection.",
        },
        {
          ko: "**감사 로깅**: 관리자 변경 이력과 파일 다운로드 이력 등을 PostgreSQL에 기록하여 보안사고 발생 시 추적과 대응이 가능한 체계를 구축했습니다.",
          en: "**Audit logging:** admin changes and file downloads are recorded in PostgreSQL, so security incidents can be traced and handled.",
        },
      ],
    },
    {
      title: { ko: "핵심 기술 및 구현", en: "Technology and implementation" },
      body: [
        [
          {
            ko: "**Java Security Filter:** Jex Framework 기반 Servlet Filter를 통한 로그인 보안 검증",
            en: "**Java Security Filter:** login security checks through a Servlet Filter on the Jex Framework",
          },
          {
            ko: "**IP 기반 접근 제어:** 화이트리스트 방식의 IP 필터링 및 환경별 정책 관리",
            en: "**IP-based access control:** whitelist IP filtering and per-environment policies",
          },
          {
            ko: "**PostgreSQL 감사 로그:** 사용자 권한, 파일 다운로드 이력, 관리자 변경 이력 등 접근 로그 기록",
            en: "**PostgreSQL audit logs:** access records covering user permissions, file downloads and admin changes",
          },
          {
            ko: "**Frontend UI:** JavaScript, jQuery를 활용한 파일 보안 및 로그인 보안 설정 화면 구현",
            en: "**Frontend UI:** settings screens for file and login security in JavaScript and jQuery",
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(
    project.meta,
    "/portfolio/project/flow-security",
    (await params).lang,
  );

export default async function FlowSecurityProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
