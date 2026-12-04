"use client";

import { ExternalLink, Sparkles } from "lucide-react";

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
      className={`group block rounded-2xl border-2 border-primary/40 bg-gradient-to-r from-primary/10 via-secondary/60 to-accent/15 px-4 py-4 sm:px-5 shadow-md transition-all duration-200 hover:border-primary hover:shadow-lg ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="flex items-center gap-1.5 text-base sm:text-lg font-extrabold text-primary">
            <Sparkles className="h-5 w-5 shrink-0" />
            今天的 {limit} 次額度已用完？改用自己的 Gemini 免費繼續寫
          </p>
          <p className="text-sm text-foreground/85 leading-relaxed">
            把「教師回覆小幫手」做成 <strong>SKILL.md 技能包</strong> 裝進你的 Gemini，完整保留 12 種情境、語氣長度、LINE 截圖與微調功能，改用自己 Gemini 的免費額度、不受每日 {limit} 次限制！
          </p>
        </div>
        <span className="inline-flex items-center justify-center gap-1.5 shrink-0 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
          前往下載技能包
          <ExternalLink className="h-4 w-4" />
        </span>
      </div>
    </a>
  );
}
