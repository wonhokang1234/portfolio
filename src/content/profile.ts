import type { Locale } from "@/i18n/locale";
import type { Profile } from "./types";

const shared = {
  email: "wonhokang1234@gmail.com",
  links: {
    github: "https://github.com/wonhokang1234",
    linkedin: "https://www.linkedin.com/in/wonho-kang",
  },
  sample: false,
};

const profiles: Record<Locale, Profile> = {
  en: {
    ...shared,
    name: "Wonho Kang",
    headline: "Applied AI engineer who builds LLM products end to end, across frontend, backend and database.",
    about:
      "I'm an applied AI engineer with over two years building production LLM products at a mobile games studio. " +
      "I lead web development for YouSlot, a consumer platform where people create and publish slot games by chatting with an AI assistant. " +
      "I work across frontend, backend and database, and I build with Claude Code, including shared plugins for my engineering team.",
  },
  ko: {
    ...shared,
    name: "강원호",
    headline: "프론트엔드부터 백엔드, 데이터베이스까지 LLM 제품을 끝까지 직접 만드는 Applied AI 엔지니어입니다.",
    about:
      "모바일 게임사에서 2년 넘게 LLM 기반 제품을 프로덕션에 올리고 운영해 온 Applied AI 엔지니어입니다. " +
      "현재는 채팅으로 슬롯 게임을 만들고 게시하는 구독형 플랫폼 YouSlot의 웹 개발을 리드하고 있습니다. " +
      "프론트엔드와 백엔드, 데이터베이스를 가리지 않고 기능 하나를 끝까지 직접 만들며, 요청이 모호할 때는 문제를 다시 정의하고 프로덕션 데이터로 결과를 검증합니다. " +
      "Claude Code를 일상적으로 사용하고, 팀이 같은 방식으로 일할 수 있도록 공용 플러그인도 만들어 배포했습니다.",
  },
};

export function getProfile(locale: Locale): Profile {
  return profiles[locale];
}
