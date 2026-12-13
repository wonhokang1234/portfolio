import type { Locale } from "@/i18n/locale";
import type { ExperienceEntry } from "./types";

// Set this to true only if the entries below are placeholders.
export const experienceIsSample = false;

// Newest first. Both languages list the same entries with the same dates.
const experience: Record<Locale, ExperienceEntry[]> = {
  en: [
    {
      kind: "work",
      title: "Applied AI Engineer, Web Development Lead",
      org: "GameSpring Inc., AI Center of Excellence, Seoul",
      start: "2024-09",
      end: null,
      points: [
        "Lead web development for YouSlot, a consumer subscription platform where users create and publish slot games by chatting with an AI assistant.",
        "Built an hourly Claude pipeline that scores about 2,100 poker matches per run for collusion. It has made 46,000+ detections across 6,400+ accounts.",
        "Designed and shipped AceSignal, in-house push and in-app messaging that replaced OneSignal and saves about $800 to $1,000 a month.",
        "Built and own a natural-language query assistant over the production database, and a monitoring service across 8 CloudWatch sources.",
        "Built a Claude Code plugin marketplace for the engineering team.",
      ],
    },
    {
      kind: "work",
      title: "Software Engineering Intern",
      org: "Spelix Inc., Seoul",
      start: "2022-06",
      end: "2022-08",
      points: [
        "Led development of a TigerGraph graph database for academic papers, modelling the data and tuning queries with TigerGraph Korea.",
      ],
    },
    {
      kind: "education",
      title: "M.S. and B.S., Electrical & Computer Engineering; Minor, Game Design",
      org: "Carnegie Mellon University, Pittsburgh, PA",
      start: null,
      end: "2024",
      points: [],
    },
  ],
  ko: [
    {
      kind: "work",
      title: "Applied AI Engineer · 웹 개발 리드",
      org: "GameSpring Inc., AI Center of Excellence, 서울",
      start: "2024-09",
      end: null,
      points: [
        "채팅으로 슬롯 게임을 만들고 게시하는 구독형 플랫폼 YouSlot의 웹 개발을 리드하고 있습니다.",
        "매시간 약 2,100건의 포커 매치를 평가하는 Claude 기반 어뷰징 탐지 파이프라인을 만들었고, 6,400개 이상 계정에서 46,000건 이상을 탐지했습니다.",
        "푸시와 인앱 메시징 플랫폼 AceSignal을 자체 구축해 OneSignal을 대체하고 월 $800~1,000를 절감했습니다.",
        "프로덕션 데이터베이스에 자연어로 질의하는 챗봇과 8개 소스의 CloudWatch 지표를 수집하는 모니터링 서비스를 만들어 운영하고 있습니다.",
        "엔지니어링 팀을 위한 Claude Code 플러그인 마켓플레이스를 만들어 배포했습니다.",
      ],
    },
    {
      kind: "work",
      title: "소프트웨어 엔지니어 인턴",
      org: "Spelix Inc., 서울",
      start: "2022-06",
      end: "2022-08",
      points: ["TigerGraph 기반 논문 그래프 데이터베이스 개발을 주도했고, TigerGraph Korea와 협업해 데이터 모델링과 쿼리 튜닝을 수행했습니다."],
    },
    {
      kind: "education",
      title: "전기컴퓨터공학 학사·석사 통합과정 (부전공: 게임 디자인)",
      org: "Carnegie Mellon University, 미국 피츠버그",
      start: null,
      end: "2024",
      points: [],
    },
  ],
};

export function getExperience(locale: Locale): ExperienceEntry[] {
  return experience[locale];
}
