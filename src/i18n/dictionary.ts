import type { Locale } from "./locale";

/** Every piece of interface text, in both languages. Content (profile, projects) lives in src/content. */
const dictionaries = {
  en: {
    siteTitle: (name: string) => `${name}: portfolio and resume`,
    skip: "Skip to content",
    nav: { label: "Main", about: "About", projects: "Projects", stack: "Stack", experience: "Experience", contact: "Contact", resume: "Resume" },
    switchTo: { short: "KO", long: "한국어로 보기", lang: "ko" },
    language: { label: "Language", current: "EN" },
    hero: { note: "me, mid-thought", email: "Email", resume: "Resume" },
    sections: { about: "About", projects: "Projects", stack: "Stack", experience: "Experience", contact: "Contact" },
    builtWith: "Built with",
    contact: { lead: "The quickest way to reach me is email.", resume: "Resume" },
    footer: { credit: (name: string) => `Designed and built by ${name} with Next.js, GSAP and three.js.`, top: "Back to top" },
    project: {
      back: "Back to projects",
      live: "Visit the live site",
      code: "Read the code",
      role: "My role",
      when: "When",
      structure: "Structure",
      work: "What I did",
      outcome: "Outcome",
    },
    resume: {
      title: "Resume",
      description: (name: string, headline: string) => `Resume of ${name}. ${headline}`,
      back: "Back to site",
      download: "Download PDF",
      print: "Print or save as PDF",
      about: "About",
      experience: "Experience",
      education: "Education",
      projects: "Projects",
      stack: "Stack",
    },
    notFound: {
      title: "Page not found",
      body: "There is nothing at this address. The projects are on the home page.",
      home: "Go to the home page",
    },
  },
  ko: {
    siteTitle: (name: string) => `${name}: 포트폴리오와 이력서`,
    skip: "본문으로 건너뛰기",
    nav: { label: "주요 메뉴", about: "소개", projects: "프로젝트", stack: "기술 스택", experience: "경력", contact: "연락처", resume: "이력서" },
    switchTo: { short: "EN", long: "View in English", lang: "en" },
    language: { label: "언어", current: "KO" },
    hero: { note: "생각 중인 저예요", email: "이메일", resume: "이력서" },
    sections: { about: "소개", projects: "프로젝트", stack: "기술 스택", experience: "경력", contact: "연락처" },
    builtWith: "사용 기술",
    contact: { lead: "이메일로 연락 주시면 가장 빠릅니다.", resume: "이력서" },
    footer: { credit: (name: string) => `${name}이 Next.js, GSAP, three.js로 직접 디자인하고 만들었습니다.`, top: "맨 위로" },
    project: {
      back: "프로젝트 목록으로",
      live: "서비스 바로가기",
      code: "코드 보기",
      role: "맡은 역할",
      when: "기간",
      structure: "구조",
      work: "한 일",
      outcome: "성과",
    },
    resume: {
      title: "이력서",
      description: (name: string, headline: string) => `${name}의 이력서. ${headline}`,
      back: "사이트로 돌아가기",
      download: "PDF 내려받기",
      print: "인쇄 또는 PDF로 저장",
      about: "자기소개",
      experience: "경력",
      education: "학력",
      projects: "프로젝트",
      stack: "기술 스택",
    },
    notFound: {
      title: "페이지를 찾을 수 없습니다",
      body: "이 주소에는 아무것도 없습니다. 프로젝트는 홈 화면에 있습니다.",
      home: "홈으로 가기",
    },
  },
} satisfies Record<Locale, unknown>;

export type Dictionary = (typeof dictionaries)["en"];

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
