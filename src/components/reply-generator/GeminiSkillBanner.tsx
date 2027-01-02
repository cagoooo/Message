"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useToast } from "@/hooks/use-toast";
import {
  GEMINI_SKILL_GUIDE_URL,
  GEMINI_SKILL_SHARE_URL,
  GEMINI_SKILL_TOAST_DESCRIPTION,
  GEMINI_SKILL_TOAST_TITLE,
  GEMINI_SKILL_URL,
  safeSkillUrl,
} from "@/lib/gemini-skill";

export {
  GEMINI_SKILL_GUIDE_URL,
  GEMINI_SKILL_SHARE_URL,
  GEMINI_SKILL_URL,
  safeSkillUrl,
};

interface GeminiSkillBannerProps {
  limit: number;
  className?: string;
}

/**
 * 每日 3 次額度用完時顯示的引導卡片：
 * 透過 Gemini 官方一鍵分享超連結，讓老師 10 秒直接加入成自己的技能（免下載、免上傳、免申請金鑰）。
 */
export function GeminiSkillBanner({ limit, className = "" }: GeminiSkillBannerProps) {
  const { toast } = useToast();
  const copyToClipboard = useCopyToClipboard();
  const [copied, setCopied] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shareUrl = safeSkillUrl(GEMINI_SKILL_SHARE_URL);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleOpenShare = useCallback(() => {
    setShowTip(true);
    toast({
      title: GEMINI_SKILL_TOAST_TITLE,
      description: GEMINI_SKILL_TOAST_DESCRIPTION,
    });
  }, [toast]);

  const handleCopyLink = useCallback(async () => {
    const ok = await copyToClipboard(shareUrl, "Gemini 技能分享連結");
    if (ok) {
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2500);
    }
  }, [copyToClipboard, shareUrl]);

  return (
    <div
      className={`rounded-2xl border border-primary/20 bg-secondary p-5 text-foreground ${className}`}
    >
      <p className="text-lg font-bold text-foreground">今天的 {limit} 次額度已用完，先休息一下吧</p>
      <p className="mt-1.5 text-base leading-relaxed text-foreground/85">
        還想繼續寫？點一下官方分享連結就能把「教師回覆小幫手」直接加入自己的 Gemini 技能（免下載、免上傳、免申請金鑰），12 種情境、語氣長度和截圖都能用，不受每天 {limit} 次限制
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <a
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleOpenShare}
          className="inline-flex min-h-[2.75rem] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-base font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span>🚀 一鍵加入 Gemini 技能</span>
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden />
        </a>

        <button
          type="button"
          onClick={() => void handleCopyLink()}
          className="inline-flex min-h-[2.75rem] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-primary/30 bg-card px-4 py-2 text-base font-semibold text-primary transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 shrink-0" aria-hidden />
              <span>已複製連結</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0" aria-hidden />
              <span>複製分享連結</span>
            </>
          )}
        </button>
      </div>

      {showTip && (
        <p
          role="status"
          className="mt-3 rounded-xl border border-primary/20 bg-card/90 px-3.5 py-2.5 text-sm leading-relaxed text-foreground"
        >
          💡 三步完成：① 確認右上角是你要用的 Google 帳號 → ② 按「加入／複製到我的技能」→ ③ 開新對話（先別開 Canvas）打 <code>@</code> 就能呼叫
        </p>
      )}

      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-relaxed text-muted-foreground">
        <span>手機、平板、電腦都能 10 秒加入；多帳號可先複製連結貼到常用分頁。</span>
        <a
          href={GEMINI_SKILL_GUIDE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-4"
        >
          <span>使用說明與免安裝替代法</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
        </a>
      </p>
    </div>
  );
}
