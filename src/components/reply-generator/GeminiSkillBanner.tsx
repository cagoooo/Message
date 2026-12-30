"use client";

import { ExternalLink } from "lucide-react";

/** 教師回覆小幫手 Gemini 技能（SKILL.md）下載與安裝教學網站 */
export const GEMINI_SKILL_URL = "https://cagoooo.github.io/message-skill/";

interface GeminiSkillBannerProps {
  limit: number;
  className?: string;
}

/**
 * 每日 3 次額度用完時顯示的引導卡片：
 * 引導老師下載 SKILL.md 裝進自己的 Gemini，用免費額度繼續產出一模一樣的專業家長回覆。
 */
export function GeminiSkillBanner({ limit, className = "" }: GeminiSkillBannerProps) {
  return (
    <a
      href={GEMINI_SKILL_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`block rounded-2xl bg-secondary p-5 transition-colors hover:bg-secondary/70 ${className}`}
    >
      <p className="text-lg font-bold text-foreground">今天的 {limit} 次額度已用完，先休息一下吧</p>
      <p className="mt-1.5 text-base leading-relaxed text-foreground/85">
        還想繼續寫，可以把 SKILL.md 技能包裝進自己的 Gemini，12 種情境、語氣長度和截圖都能用，不受每天 {limit} 次限制
      </p>
      <span className="mt-3 inline-flex items-center gap-2 text-base font-semibold text-primary underline underline-offset-4">
        看怎麼安裝
        <ExternalLink className="h-4 w-4" aria-hidden />
      </span>
    </a>
  );
}
