import type { Text } from "@/lib/caseStudy";

/** 일하거나 배운 곳. 프로젝트가 여기에 묶인다 */
export interface Place {
  /** 짧은 이름 */
  name: Text;
  period: Text;
  /** 자세한 페이지가 있으면 그 주소 */
  path?: string;
}

export interface Experience extends Place {
  id: string;
  company: Text;
  position: Text;
  description: Text;
  path: string;
}

export interface Education extends Place {
  course: Text;
}

export const madrascheck: Experience = {
  id: "madrascheck",
  name: { ko: "마드라스체크", en: "Madras Check" },
  company: { ko: "마드라스체크(주)", en: "Madras Check Co., Ltd." },
  position: {
    ko: "SaaS 서비스 풀스택 개발자",
    en: "Full-Stack Developer, SaaS",
  },
  period: { ko: "2021.10.12 - 현재", en: "2021.10.12 - Present" },
  description: {
    ko: "협업툴 플로우 SaaS 서비스 기능 개발 및 유지보수.",
    en: "Feature development and maintenance for the collaboration tool flow, a SaaS product.",
  },
  path: "/portfolio/experience/madrascheck",
};

export const itmcorp: Experience = {
  id: "Itm Corporation",
  name: "itm Corporation",
  company: {
    ko: "(주) 아이티엠건축사사무소 (itm Corporation)",
    en: "itm Corporation",
  },
  position: {
    ko: "관리팀 / 솔루션 웹 개발자",
    en: "Web Solutions Developer, Management Team",
  },
  period: "2019.03.15 - 2020.11.20",
  description: {
    ko: "ASP.NET을 이용한 PMIS 시스템 및 ERP 시스템 개발. 유지보수 및 기능 추가.",
    en: "Developed PMIS and ERP systems with ASP.NET, including maintenance and new features.",
  },
  path: "/portfolio/experience/itmcorp",
};

export const hangilcnc: Experience = {
  id: "hangil C&C",
  name: { ko: "한길씨앤씨", en: "Hangil C&C" },
  company: { ko: "한길씨앤씨(주) (Hangil C&C)", en: "Hangil C&C" },
  position: { ko: "유니티 클라이언트 개발자", en: "Unity Client Developer" },
  period: "2017.11.01 - 2019.03.09",
  description: {
    ko: "VR 시뮬레이션 & 유니티를 이용한 시뮬레이션 개발.",
    en: "Developed VR and Unity simulations.",
  },
  path: "/portfolio/experience/hangilcnc",
};

export const experiences: Experience[] = [madrascheck, itmcorp, hangilcnc];

const dongguk: Education = {
  name: { ko: "동국대학교 경주", en: "Dongguk University, Gyeongju" },
  period: "2011.03 - 2018.02",
  course: { ko: "컴퓨터공학과", en: "Department of Computer Engineering" },
};

export const goodee: Education = {
  name: { ko: "구디아카데미", en: "Goodee Academy" },
  period: "2021.02 - 2021.08",
  course: {
    ko: "응용SW기반 빅데이터UI전문가 과정",
    en: "Big Data UI Specialist course, based on applied software",
  },
};

export const education: Education[] = [dongguk, goodee];

export const certifications: { name: Text; note?: Text; date: string }[] = [
  {
    name: {
      ko: "정보처리기사",
      en: "Engineer Information Processing",
    },
    date: "2021.06.03",
  },
  { name: { ko: "SQLD", en: "SQL Developer (SQLD)" }, date: "2021.06.25" },
  {
    name: { ko: "GTQ1급", en: "GTQ Level 1" },
    note: {
      ko: "GTQ그래픽기술자격 1급",
      en: "Graphic Technology Qualification, Level 1",
    },
    date: "2013.02.15",
  },
];
