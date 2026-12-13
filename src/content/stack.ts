import type { Locale } from "@/i18n/locale";
import type { StackGroup, StackGroupId } from "./types";

// Set this to true only if the lists below are placeholders.
export const stackIsSample = false;

const labels: Record<Locale, Record<StackGroupId, string>> = {
  en: { frontend: "Frontend", backend: "Backend and data", ai: "AI and LLM", infra: "Cloud and delivery" },
  ko: { frontend: "프론트엔드", backend: "백엔드 · 데이터", ai: "AI · LLM", infra: "인프라 · 배포" },
};

const items: Record<Locale, Record<StackGroupId, string[]>> = {
  en: {
    frontend: ["TypeScript", "JavaScript", "HTML/CSS", "React", "Next.js", "Vite", "Design systems", "Accessibility", "i18n", "Vitest", "Browser QA automation"],
    backend: ["Node.js", "NestJS", "Express", "TypeORM", "MySQL and Aurora", "Redis", "REST and SSE APIs", "FCM and APNs", "Python", "SQL", "C", "C#"],
    ai: ["LLM application development", "Agentic tool design", "RAG", "Evaluation on production data", "Natural-language-to-SQL", "Claude on AWS Bedrock", "Bedrock Agents", "MCP", "Claude Code plugins, skills and hooks", "Generative image and audio"],
    infra: ["AWS (EC2, S3, Aurora, CloudFront, CloudWatch, ELB, ElastiCache, SES, Bedrock)", "Docker", "nginx", "PM2", "GitLab CI"],
  },
  ko: {
    frontend: ["TypeScript", "JavaScript", "HTML/CSS", "React", "Next.js", "Vite", "디자인 시스템", "접근성", "다국어(i18n)", "Vitest", "브라우저 QA 자동화"],
    backend: ["Node.js", "NestJS", "Express", "TypeORM", "MySQL(Aurora)", "Redis", "REST · SSE API", "FCM, APNs", "Python", "SQL", "C", "C#"],
    ai: ["LLM 애플리케이션 개발", "에이전트 도구 설계", "RAG", "프로덕션 데이터 평가", "자연어 SQL 질의", "AWS Bedrock(Claude)", "Bedrock Agents", "MCP", "Claude Code(플러그인, 스킬, 훅)", "이미지·사운드 생성 연동"],
    infra: ["AWS (EC2, S3, Aurora, CloudFront, CloudWatch, ELB, ElastiCache, SES, Bedrock)", "Docker", "nginx", "PM2", "GitLab CI/CD"],
  },
};

/** One group per area, in the order of STACK_GROUP_ORDER. */
export function getStackGroups(locale: Locale): StackGroup[] {
  return (["frontend", "backend", "ai", "infra"] as const).map((id) => ({
    id,
    label: labels[locale][id],
    items: items[locale][id],
  }));
}
