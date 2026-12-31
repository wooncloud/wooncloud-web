import AboutMe from "@/components/AboutMe";
import BlogPosts from "@/components/BlogPosts";
import Entry from "@/components/Entry";
import FloatingButton from "@/components/FloatingButton";
import Profile from "@/components/Profile";
import ProjectList from "@/components/ProjectList";
import ProjectTimeline from "@/components/ProjectTimeline";
import Section from "@/components/Section";
import SkillStack from "@/components/SkillStack";
import JsonLd from "@/components/site/JsonLd";
import { getRecentPosts } from "@/lib/blog";
import { pick } from "@/lib/caseStudy";
import {
  certifications,
  education,
  experiences,
  madrascheck,
} from "@/lib/data/experiences";
import { projects } from "@/lib/data/projects";
import { langPath, type LangProps } from "@/lib/i18n";
import { generatePageMetadata, SITE_URL } from "@/lib/metadata";

const text = {
  ko: {
    name: "운구름",
    title: "포트폴리오",
    description:
      "풀스택 개발자 운구름의 포트폴리오. JavaScript·TypeScript·Java 기반 SaaS 프로젝트, 경력, 기술 스택, 토이 프로젝트와 연락처 정보를 확인하세요.",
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
    collaborationTool: "협업툴",
    project: "Project",
    certification: "Certification",
    period: "기간",
    acquired: "취득일",
  },
  en: {
    name: "wooncloud",
    title: "Portfolio",
    description:
      "Portfolio of wooncloud, a full-stack developer. See SaaS projects in JavaScript, TypeScript and Java, work experience, tech stack, toy projects and contact details.",
    keywords: [
      "wooncloud",
      "full-stack developer",
      "flow",
      "SaaS",
      "web development portfolio",
      "JavaScript",
      "TypeScript",
      "Java",
      "React",
      "Next.js",
      "Node.js",
      "Spring",
      "web server development",
      "work experience",
      "projects",
    ],
    collaborationTool: "collaboration tools",
    project: "Projects",
    certification: "Certifications",
    period: "Period",
    acquired: "Acquired",
  },
};

export async function generateMetadata({ params }: LangProps) {
  const { lang } = await params;
  const { title, description, keywords } = text[lang];
  return generatePageMetadata({
    lang,
    title,
    description,
    keywords,
    path: "/portfolio",
  });
}

export default async function PortfolioPage({ params }: LangProps) {
  const { lang } = await params;
  const t = text[lang];
  const posts = await getRecentPosts();
  const places = [...new Set(projects.map(({ place }) => place))];

  const sections = [
    {
      id: "about-me",
      title: "About Me",
      content: <AboutMe lang={lang} />,
    },
    {
      id: "experience",
      title: "Experience",
      content: (
        <ul className="-my-4">
          {experiences.map((experience) => (
            <Entry
              key={experience.id}
              href={experience.path}
              title={pick(experience.company, lang)}
              subtitle={pick(experience.position, lang)}
              date={pick(experience.period, lang)}
              dateLabel={t.period}
              description={pick(experience.description, lang)}
            />
          ))}
        </ul>
      ),
    },
    {
      id: "project",
      title: t.project,
      content: (
        <div className="space-y-14">
          {places.map((place) => (
            <div key={pick(place.name, lang)}>
              <h3 className="mb-6 text-sm font-semibold text-muted-foreground">
                {pick(place.name, lang)}
              </h3>
              <ProjectList
                lang={lang}
                as="h4"
                projects={projects.filter((p) => p.place === place)}
              />
            </div>
          ))}
        </div>
      ),
    },
    { id: "skill-stack", title: "Skill Stack", content: <SkillStack /> },
    // 블로그가 응답하지 않으면 이 묶음만 빠진다
    ...(posts.length > 0
      ? [
          {
            id: "blog",
            title: "Recent Posts",
            content: <BlogPosts lang={lang} posts={posts} />,
          },
        ]
      : []),
    {
      id: "activities",
      title: "Activities",
      content: (
        <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
          <div>
            <h3 className="mb-6 text-sm font-semibold text-muted-foreground">
              {t.certification}
            </h3>
            <ul className="-my-4">
              {certifications.map(({ name, note, date }) => (
                <Entry
                  key={date}
                  as="h4"
                  title={pick(name, lang)}
                  date={date}
                  dateLabel={t.acquired}
                  description={note && pick(note, lang)}
                />
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-6 text-sm font-semibold text-muted-foreground">
              Education
            </h3>
            <ul className="-my-4">
              {education.map(({ name, course, period }) => (
                <Entry
                  key={pick(name, lang)}
                  as="h4"
                  title={pick(name, lang)}
                  date={pick(period, lang)}
                  dateLabel={t.period}
                  description={pick(course, lang)}
                />
              ))}
            </ul>
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: t.name,
          alternateName: t.name,
          url: `${SITE_URL}${langPath(lang, "/portfolio")}`,
          sameAs: [
            "https://blog.wooncloud.com",
            "https://wooncloud.tistory.com",
            "https://github.com/wooncloud",
          ],
          jobTitle: "SaaS Full-Stack Developer",
          worksFor: [
            {
              "@type": "Organization",
              name: pick(madrascheck.company, lang),
            },
          ],
          knowsAbout: [
            "SaaS",
            t.collaborationTool,
            "JavaScript",
            "TypeScript",
            "React",
            "Next.js",
            "Node.js",
            "Java",
            "Spring",
          ],
          knowsLanguage: ["ko", "en"],
          description: t.description,
        }}
      />
      <Profile lang={lang} />
      <ProjectTimeline lang={lang} />
      {sections.map(({ id, title, content }) => (
        <Section key={id} id={id} title={title}>
          {content}
        </Section>
      ))}
      <FloatingButton
        sections={sections.map(({ id, title }) => ({ id, title }))}
      />
    </>
  );
}
