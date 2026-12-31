import ProjectPageShell from "@/components/ProjectPageShell";
import flowAi1 from "@/assets/images/project/flow/ai1.webp";
import flowAi2 from "@/assets/images/project/flow/ai2.webp";
import { caseMetadata, type ProjectCase } from "@/lib/caseStudy";
import type { LangProps } from "@/lib/i18n";

const project: ProjectCase = {
  id: "flow-ai",
  meta: {
    title: {
      ko: "flow AI/LLM 서버 개발 | OpenAI Function Calling & Node.js",
      en: "flow AI/LLM server | OpenAI Function Calling & Node.js",
    },
    description: {
      ko: "OpenAI GPT-4 기반 협업 지능화 시스템입니다. Function Calling과 Few-shot Prompting으로 업무 검색 및 프로젝트 템플릿 자동 생성을 구현했습니다. Node.js + Express로 독립적인 LLM 서버를 구축하고 Java 백엔드와 연동하여 실시간 AI 응답을 제공합니다. PostgreSQL 기반 사용자 인터랙션 로그 분석으로 AI 품질을 지속적으로 개선하고 있습니다.",
      en: "An AI system for collaboration built on OpenAI GPT-4. Function Calling and few-shot prompting power task search and automatic project templates. A standalone LLM server on Node.js + Express connects to the Java backend to deliver AI responses in real time, and user interaction logs in PostgreSQL are analyzed to keep improving AI quality.",
    },
    keywords: {
      ko: [
        "flow AI",
        "OpenAI GPT-4",
        "Function Calling",
        "Few-shot Prompting",
        "LLM 서버",
        "Node.js",
        "Express",
        "AI 업무 검색",
        "템플릿 생성",
        "Java 연동",
        "PostgreSQL",
        "AI 로그 분석",
        "협업 AI",
        "SaaS AI",
      ],
      en: [
        "flow AI",
        "OpenAI GPT-4",
        "Function Calling",
        "Few-shot Prompting",
        "LLM server",
        "Node.js",
        "Express",
        "AI task search",
        "template generation",
        "Java integration",
        "PostgreSQL",
        "AI log analysis",
        "collaboration AI",
        "SaaS AI",
      ],
    },
  },
  company: {
    ko: "마드라스체크(주) · SaaS 개발부",
    en: "Madras Check Co., Ltd. · SaaS Development",
  },
  images: [
    {
      src: flowAi1,
      alt: {
        ko: "flow AI 어시스턴트 출시 화면 - AI로 회의록 작성",
        en: "Launch page for the flow AI assistant, with AI drafting meeting notes",
      },
    },
    {
      src: flowAi2,
      alt: {
        ko: "flow AI 프로젝트 템플릿 자동 생성 화면",
        en: "AI project creation in flow, with example prompts for templates",
      },
    },
  ],
  sections: [
    {
      title: { ko: "프로젝트 배경", en: "Background" },
      body: [
        {
          ko: "협업툴 flow의 사용자들이 업무 검색, 프로젝트 구조 설계 등에서 **AI의 창작과 생산성을 활용한 지원**을 받을 수 있도록 AI 기능을 개발했습니다.",
          en: "I built AI features so that flow users could get **help from AI's creativity and productivity** when searching for tasks or structuring projects.",
        },
      ],
    },
    {
      title: { ko: "핵심 기능", en: "Key features" },
      body: [
        {
          ko: "**AI 업무 검색:** OpenAI API(GPT-4 → GPT-4o)와 Function Calling, Structured Output을 활용하여 자연어로 업무를 검색하고 필터링할 수 있습니다.",
          en: "**AI task search:** users search and filter tasks in natural language, using the OpenAI API (GPT-4 → GPT-4o), Function Calling and Structured Output.",
        },
        {
          ko: "**프로젝트 템플릿 자동 생성:** Few-shot Prompting 기법으로 사용자 요구사항에 맞는 프로젝트 구조를 자동으로 생성합니다.",
          en: "**Automatic project templates:** few-shot prompting generates a project structure that fits what the user asks for.",
        },
        {
          ko: "**중간 LLM 서버:** Node.js + Express로 OpenAI API를 받아 flow WAS로 전달하는 중간 서버를 구축하여 유연한 확장이 가능한 아키텍처를 구성했습니다.",
          en: "**Intermediate LLM server:** I built a Node.js + Express server that takes OpenAI API responses and passes them to the flow WAS, giving an architecture that is easy to extend.",
        },
        {
          ko: "사용자의 AI 사용 로그를 PostgreSQL에 저장하고 분석하여 AI 응답 품질을 지속적으로 개선하고 있습니다.",
          en: "AI usage logs are stored in PostgreSQL and analyzed to keep improving response quality.",
        },
      ],
    },
    {
      title: { ko: "핵심 기술 및 구현", en: "Technology and implementation" },
      body: [
        [
          {
            ko: "**OpenAI API:** GPT-4, GPT-4o를 활용한 Function Calling, Structured Output, Few-shot Prompting 구현",
            en: "**OpenAI API:** Function Calling, Structured Output and few-shot prompting with GPT-4 and GPT-4o",
          },
          {
            ko: "**Node.js & Express:** OpenAI API와 flow WAS 간 중간 서버 역할 수행",
            en: "**Node.js & Express:** intermediate server between the OpenAI API and the flow WAS",
          },
          {
            ko: "**Java 연동:** flow WAS 백엔드와 Node.js AI 서버 간 RESTful API 통신",
            en: "**Java integration:** RESTful API communication between the flow WAS backend and the Node.js AI server",
          },
          {
            ko: "**PostgreSQL:** AI 사용 로그 저장 및 인터랙션 데이터 분석",
            en: "**PostgreSQL:** AI usage log storage and interaction data analysis",
          },
          {
            ko: "**Frontend Integration:** jQuery 기반 실시간 AI 응답 처리 및 스트리밍 UI",
            en: "**Frontend Integration:** real-time AI response handling and streaming UI in jQuery",
          },
        ],
      ],
    },
  ],
};

export const generateMetadata = async ({ params }: LangProps) =>
  caseMetadata(project.meta, "/portfolio/project/flow-ai", (await params).lang);

export default async function FlowAiProjectPage({ params }: LangProps) {
  const { lang } = await params;
  return <ProjectPageShell lang={lang} project={project} />;
}
