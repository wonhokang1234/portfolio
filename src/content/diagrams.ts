import type { Locale } from "@/i18n/locale";

/** One box in a structure diagram. */
export interface FlowStep {
  id: string;
  label: string;
  /** What it runs on or what it holds. */
  detail?: string;
  /** A margin note, set in handwriting. */
  note?: string;
}

/** How a project is put together: the path a request takes, top to bottom. */
export interface Diagram {
  /** One line saying what the path is. Also the diagram's accessible name. */
  caption: string;
  steps: FlowStep[];
  /** A way back up: `from` a later step `to` an earlier one. */
  loop?: { from: string; to: string; label: string };
}

type Text = string | Record<Locale, string>;
interface Source {
  caption: Text;
  steps: { id: string; label: Text; detail?: Text; note?: Text }[];
  loop?: { from: string; to: string; label: Text };
}

/** Each structure is written once, with both languages side by side, so the two cannot drift apart. */
const sources: Record<string, Source> = {
  youslot: {
    caption: { en: "From a chat message to a published game.", ko: "채팅 한 줄에서 게시된 게임까지." },
    steps: [
      { id: "chat", label: { en: "Chat", ko: "채팅" }, detail: { en: "someone describes a game", ko: "유저가 게임을 설명" } },
      { id: "web", label: { en: "Web app", ko: "웹 앱" }, detail: "React, Vite" },
      {
        id: "generation",
        label: { en: "Generation services", ko: "생성 서비스" },
        detail: { en: "text, image, sound, maths", ko: "텍스트, 이미지, 사운드, 수학 모델" },
        note: { en: "each one is its own service", ko: "각각 별도 서비스" },
      },
      { id: "slot", label: { en: "Playable slot", ko: "플레이 가능한 슬롯" } },
      {
        id: "editor",
        label: { en: "Editor with an AI assistant", ko: "AI 어시스턴트 에디터" },
        detail: { en: "versioned tool catalog, patch schema", ko: "버전 관리되는 도구 카탈로그, 패치 스키마" },
        note: { en: "a hash check at build time catches contract drift", ko: "빌드 시 해시 검사로 계약 불일치 차단" },
      },
      {
        id: "publish",
        label: { en: "Publish", ko: "게시" },
        detail: { en: "NestJS, MySQL, Redis: sign-in, credits, rankings", ko: "NestJS, MySQL, Redis: 로그인, 크레딧, 랭킹" },
      },
    ],
  },
  "collusion-detection": {
    caption: { en: "From raw match logs to a lead a person decides on.", ko: "원천 로그에서 사람이 판정하는 의심 케이스까지." },
    steps: [
      { id: "scheduler", label: { en: "Scheduler", ko: "스케줄러" }, detail: { en: "runs every hour", ko: "매시간 실행" } },
      {
        id: "sessions",
        label: { en: "Session rebuild", ko: "세션 재구성" },
        detail: { en: "raw logs, MySQL", ko: "원천 로그, MySQL" },
        note: { en: "about 2,100 matches a run", ko: "한 번에 약 2,100경기" },
      },
      {
        id: "prefilter",
        label: { en: "Pre-filter", ko: "사전 필터" },
        detail: "fail-open",
        note: { en: "ran in shadow mode first", ko: "shadow mode로 먼저 검증" },
      },
      { id: "llm", label: { en: "LLM scoring", ko: "LLM 추론" }, detail: "Claude, AWS Bedrock" },
      {
        id: "cases",
        label: { en: "Case store", ko: "케이스 저장" },
        detail: { en: "evidence and a confidence score", ko: "근거와 신뢰도 점수" },
      },
      {
        id: "console",
        label: { en: "Admin console", ko: "관리자 콘솔" },
        detail: { en: "a reviewer gives the verdict", ko: "검토자가 판정" },
        note: { en: "verdicts become the test set for the next prompt", ko: "판정은 다음 프롬프트의 평가셋" },
      },
    ],
    loop: {
      from: "console",
      to: "llm",
      label: {
        en: "Reviewer verdicts are stored as an evaluation set and replayed against the prompt.",
        ko: "검토자 판정은 평가셋으로 저장되어 프롬프트 개선과 재실행에 다시 쓰입니다.",
      },
    },
  },
  "db-chatbot": {
    caption: { en: "A question in plain language becomes a query on production data.", ko: "자연어 질문이 프로덕션 데이터 조회가 됩니다." },
    steps: [
      { id: "ui", label: { en: "Chat UI", ko: "채팅 UI" }, detail: "React" },
      {
        id: "api",
        label: { en: "API server", ko: "API 서버" },
        detail: { en: "Node.js, SSE streaming", ko: "Node.js, SSE 스트리밍" },
        note: { en: "stream errors are retried", ko: "스트림 오류는 재시도" },
      },
      {
        id: "llm",
        label: "LLM",
        detail: "Bedrock Claude, Converse API",
        note: { en: "prompt caching, long chats summarised", ko: "프롬프트 캐싱, 긴 대화는 요약" },
      },
      {
        id: "knowledge",
        label: { en: "Structured knowledge base", ko: "구조화 지식 베이스" },
        detail: { en: "schema, rules, terms", ko: "스키마, 규칙, 용어" },
        note: { en: "this replaced the vector DB", ko: "Vector DB를 대체" },
      },
      { id: "db", label: { en: "Database query", ko: "DB 조회" }, detail: "Aurora MySQL" },
      { id: "answer", label: { en: "Answer", ko: "답변" }, detail: { en: "with the reasoning shown", ko: "추론 과정 표시" } },
    ],
  },
  acesignal: {
    caption: { en: "From a campaign in the admin to a push on a phone.", ko: "어드민의 캠페인에서 휴대폰의 푸시까지." },
    steps: [
      { id: "admin", label: { en: "Admin", ko: "어드민" }, detail: "React, Refine" },
      { id: "api", label: { en: "API server", ko: "API 서버" }, detail: "NestJS, TypeORM" },
      {
        id: "db",
        label: "Aurora MySQL",
        detail: { en: "campaigns and segment rules", ko: "캠페인, 세그먼트 규칙" },
        note: { en: "segment conditions live as JSON", ko: "세그먼트 조건은 JSON으로 저장" },
      },
      {
        id: "scheduler",
        label: { en: "Scheduler", ko: "스케줄러" },
        detail: { en: "every minute, 500 at a time", ko: "1분 주기, 500건 단위" },
        note: { en: "a “sending” state stops double sends", ko: "“발송 중” 상태로 중복 발송 차단" },
      },
      { id: "push", label: { en: "FCM and APNs", ko: "FCM, APNs" }, detail: { en: "Android and iOS", ko: "Android, iOS" } },
      { id: "stats", label: { en: "Statistics", ko: "통계" }, detail: { en: "read from a replica", ko: "리플리카에서 읽기" } },
    ],
  },
  "team-tools": {
    caption: { en: "From eight AWS sources to one dashboard and one alert channel.", ko: "AWS 소스 8개에서 대시보드 하나와 알림 채널 하나로." },
    steps: [
      {
        id: "sources",
        label: { en: "CloudWatch metrics", ko: "CloudWatch 지표" },
        detail: { en: "CloudFront, Aurora, ElastiCache, ELB, EC2 and more", ko: "CloudFront, Aurora, ElastiCache, ELB, EC2 등" },
        note: { en: "eight sources", ko: "소스 8개" },
      },
      {
        id: "collector",
        label: { en: "Collector service", ko: "수집 서비스" },
        detail: "Node.js, TypeScript",
        note: { en: "used to be 15 to 30 minutes by hand, daily", ko: "원래는 매일 15~30분 수작업" },
      },
      { id: "dashboard", label: { en: "Dashboard", ko: "대시보드" }, detail: "React" },
      {
        id: "thresholds",
        label: { en: "Threshold check", ko: "임계치 검사" },
        detail: { en: "status and likely cause, kept apart", ko: "상태와 추정 원인을 분리" },
      },
      { id: "alert", label: { en: "Google Chat alert", ko: "Google Chat 알림" }, detail: { en: "duplicates suppressed", ko: "중복 알림 억제" } },
    ],
  },
};

const pick = (text: Text, locale: Locale) => (typeof text === "string" ? text : text[locale]);

/** The structure diagram for a project, in one language. Null when the project has none. */
export function getDiagram(locale: Locale, slug: string): Diagram | null {
  const source = Object.hasOwn(sources, slug) ? sources[slug] : null;
  if (!source) return null;
  return {
    caption: pick(source.caption, locale),
    steps: source.steps.map((step) => ({
      id: step.id,
      label: pick(step.label, locale),
      ...(step.detail ? { detail: pick(step.detail, locale) } : null),
      ...(step.note ? { note: pick(step.note, locale) } : null),
    })),
    ...(source.loop ? { loop: { from: source.loop.from, to: source.loop.to, label: pick(source.loop.label, locale) } } : null),
  };
}

/**
 * The rows a diagram's loop runs alongside, counted from 1: from the earlier
 * step it returns to, down to the later step it leaves. Null when there is no
 * loop or it does not point back up at a real step.
 */
export function loopRows(diagram: Diagram): { first: number; last: number } | null {
  if (!diagram.loop) return null;
  const ids = diagram.steps.map((step) => step.id);
  const to = ids.indexOf(diagram.loop.to);
  const from = ids.indexOf(diagram.loop.from);
  if (to < 0 || from < 0 || to >= from) return null;
  return { first: to + 1, last: from + 1 };
}
