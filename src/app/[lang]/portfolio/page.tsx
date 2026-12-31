import { Button } from "@/components/ui/button";
import { links } from "@/lib/data/links";
import Link from "@/components/LangLink";
import Image from "next/image";
import CertificationCard from "@/components/CertificationCard";
import EducationCard from "@/components/EducationCard";
import Profile from "@/components/Profile";
import SkillStack from "@/components/SkillStack";
import AboutMe from "@/components/AboutMe";
import Experience from "@/components/Experience";
import Project from "@/components/Project";
import FloatingButton from "@/components/FloatingButton";
import Section from "@/components/Section";
import BlogPosts from "@/components/BlogPosts";
import JsonLd from "@/components/site/JsonLd";
import SiteHeader from "@/components/site/SiteHeader";
import { getRecentPosts } from "@/lib/blog";
import { generatePageMetadata, SITE_URL } from "@/lib/metadata";
import type { LangProps } from "@/lib/i18n";
import {
  UserRound,
  Wrench,
  Briefcase,
  FolderGit2,
  Sparkles,
  Award,
  GraduationCap,
  Newspaper,
} from "lucide-react";

const DESCRIPTION =
  "풀스택 개발자 운구름의 포트폴리오. JavaScript·TypeScript·Java 기반 SaaS 프로젝트, 경력, 기술 스택, 토이 프로젝트와 연락처 정보를 확인하세요.";

export function generateMetadata({ params }: LangProps) {
  return generatePageMetadata({
    lang: params.lang,
  title: "포트폴리오",
  description: DESCRIPTION,
  keywords: [
    "운구름",
    "wooncloud",
    "풀스택 개발자",
    "flow",
    "플로우",
    "SaaS",
    "웹 개발 포트폴리오",
    "JavaScript",
    "TypeScript",
    "Java",
    "React",
    "Next.js",
    "Node.js",
    "Spring",
    "웹 서버 개발",
    "경력 소개",
    "프로젝트",
  ],
  path: "/portfolio",
  });
}

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "운구름",
  alternateName: "운구름",
  url: `${SITE_URL}/portfolio`,
  sameAs: [
    "https://blog.wooncloud.com",
    "https://wooncloud.tistory.com",
    "https://github.com/wooncloud",
  ],
  jobTitle: "SaaS Full-Stack Developer",
  worksFor: [
    {
      "@type": "Organization",
      name: "마드라스체크(주)",
    },
  ],
  knowsAbout: [
    "SaaS",
    "협업툴",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Java",
    "Spring",
  ],
  knowsLanguage: ["ko", "en"],
  description: DESCRIPTION,
};

const certifications = [
  { title: "정보처리기사", date: "2021.06.03" },
  { title: "SQLD", date: "2021.06.25" },
  {
    title: "GTQ1급",
    description: "GTQ그래픽기술자격 1급",
    date: "2013.02.15",
  },
];

const education = [
  {
    title: "동국대학교 경주",
    startDate: "2011.03",
    endDate: "2018.02",
    description: "컴퓨터공학과",
  },
  {
    title: "구디아카데미",
    startDate: "2021.02",
    endDate: "2021.08",
    description: "응용SW기반 빅데이터UI전문가 과정",
  },
];

export default async function PortfolioPage() {
  const posts = await getRecentPosts();

  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader />
      <main className="mx-auto max-w-[700px] p-6 px-4">
        <header className="py-4">
          <Profile />
        </header>

        <nav className="py-4" aria-label="소셜 링크">
          {links.map((link) => {
            const IconComponent = link.icon;
            return (
              <div key={link.id} className="my-2">
                <Link href={link.url} target="_blank" rel="noopener noreferrer">
                  <Button
                    className="w-full"
                    variant="outline"
                    aria-label={link.ariaLabel}
                  >
                    {IconComponent ? (
                      <IconComponent size={18} className="mr-2" />
                    ) : link.iconSrc ? (
                      <Image
                        src={link.iconSrc}
                        alt=""
                        width={18}
                        height={18}
                        className="mr-2 dark:invert"
                      />
                    ) : null}
                    <span className="text-sm font-medium">{link.label}</span>
                  </Button>
                </Link>
              </div>
            );
          })}
        </nav>

        <Section id="about-me" title="About Me" icon={UserRound}>
          <AboutMe />
        </Section>

        <Section id="skill-stack" title="Skill Stack" icon={Wrench}>
          <SkillStack />
        </Section>

        <Section id="experience" title="Experience" icon={Briefcase}>
          <Experience />
        </Section>

        <Section id="project" title="Project" icon={FolderGit2}>
          <Project />
        </Section>

        {posts.length > 0 && (
          <Section id="blog" title="Recent Posts" icon={Newspaper}>
            <BlogPosts posts={posts} />
          </Section>
        )}

        <Section
          id="activities"
          title="Activities"
          icon={Sparkles}
          className="py-4"
        >
          <article className="py-3 flex flex-col gap-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Award className="h-5 w-5" aria-hidden="true" />
              Certification
            </h3>
            <div className="space-y-3">
              {certifications.map((cert) => (
                <CertificationCard key={cert.title} {...cert} />
              ))}
            </div>
          </article>
          <article className="py-3 flex flex-col gap-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
              Education
            </h3>
            <div className="space-y-3">
              {education.map((edu) => (
                <EducationCard key={edu.title} {...edu} />
              ))}
            </div>
          </article>
        </Section>

        <FloatingButton />
      </main>
    </>
  );
}
