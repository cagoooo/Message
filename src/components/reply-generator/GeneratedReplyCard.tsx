"use client";

import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  Copy,
  Heart,
  Plus,
  Scissors,
  Share2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GoogleSignInButton } from "@/components/auth/GoogleLogin";

export type RefineInstruction =
  | "再溫和一點"
  | "再正式一點"
  | "縮短"
  | "加更多細節";

const REFINE_OPTIONS: Array<{ key: RefineInstruction; icon: LucideIcon }> = [
  { key: "再溫和一點", icon: Heart },
  { key: "再正式一點", icon: Briefcase },
  { key: "縮短", icon: Scissors },
  { key: "加更多細節", icon: Plus },
];

interface GeneratedReplyCardProps {
  /** 信紙上目前的文字（純文字，老師可以直接改） */
  reply: string;
  /** 這張信紙一開始的內容，改過之後可以還原 */
  original: string;
  onChange: (text: string) => void;
  onCopy: () => void;
  onRefine?: (instruction: RefineInstruction) => void;
  /** refine 進行中時 disable 所有 refine 按鈕 */
  isRefining?: boolean;
  /** 沒 token / 等驗證時 disable */
  refineDisabled?: boolean;
  /** 尚未用 Google 帳號登入：調整按鈕下方改顯示登入提示與登入按鈕 */
  loginRequired?: boolean;
  onLogin?: () => void;
  signingIn?: boolean;
}

async function shareToLine(text: string) {
  // 手機 / 支援 Web Share API 的瀏覽器：直接叫出原生分享選單（含 LINE 好友列表）
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ text });
      return;
    } catch (err) {
      // 使用者取消（AbortError）就不再 fallback；其他錯誤才走網頁分享
      if ((err as Error)?.name === "AbortError") return;
    }
  }
  // 桌面 fallback：LINE Social Plugin。
  // social-plugins.line.me/lineit/share 必須有非空的 url 參數，否則會顯示錯誤頁。
  const pageUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}`
      : "https://cagoooo.github.io/Message/";
  const url = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(text)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

/** 寫好的回覆：複製放在最上面；信紙本身就是輸入框，點進去直接改字 */
export function GeneratedReplyCard({
  reply,
  original,
  onChange,
  onCopy,
  onRefine,
  isRefining = false,
  refineDisabled = false,
  loginRequired = false,
  onLogin,
  signingIn = false,
}: GeneratedReplyCardProps) {
  const blank = !reply.trim();
  const edited = reply !== original;

  return (
    <div className="flex flex-1 flex-col gap-5">
      <div className="flex flex-wrap gap-2.5">
        <Button
          type="button"
          onClick={onCopy}
          disabled={isRefining || blank}
          className="btn-main flex-1"
        >
          <Copy aria-hidden />
          複製回覆
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            void shareToLine(reply);
          }}
          disabled={isRefining || blank}
          aria-label="分享到 LINE"
          className="btn-quiet"
        >
          <Share2 aria-hidden />
          傳到 LINE
        </Button>
      </div>

      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p id="letter-hint" className="text-base text-muted-foreground">
          {edited ? "改好的內容存在這台裝置了" : "點信紙就能直接改字"}
        </p>
        {edited && !isRefining && (
          <button type="button" onClick={() => onChange(original)} className="auth-out text-base">
            <Undo2 className="h-4 w-4" aria-hidden />
            還原
          </button>
        )}
      </div>

      {/* 換一封回覆才淡入；data-text 用來撐開高度，做法見 globals.css 的 .letter-edit */}
      <motion.div
        key={original}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className={cn("letter-lines letter-edit font-letter", isRefining && "opacity-50")}
        data-text={reply}
      >
        <textarea
          value={reply}
          onChange={(e) => onChange(e.target.value)}
          readOnly={isRefining}
          rows={1}
          spellCheck={false}
          aria-label="回覆內容，可以直接修改"
          aria-describedby="letter-hint"
        />
      </motion.div>

      {onRefine && (
        <div className="space-y-3">
          <p className="text-base font-semibold text-foreground">
            {isRefining ? "正在幫你調整" : "想再調整一下"}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {REFINE_OPTIONS.map(({ key, icon: Icon }) => (
              <Button
                key={key}
                type="button"
                variant="outline"
                disabled={isRefining || refineDisabled || blank}
                onClick={() => onRefine(key)}
                className="btn-quiet"
              >
                <Icon aria-hidden />
                {key}
              </Button>
            ))}
          </div>
          {loginRequired && !isRefining ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-base text-muted-foreground">用 Google 帳號登入後，就能再調整</p>
              {onLogin && (
                <GoogleSignInButton
                  onClick={onLogin}
                  signingIn={signingIn}
                  className="w-full sm:w-auto"
                />
              )}
            </div>
          ) : (
            refineDisabled &&
            !isRefining && (
              <p className="text-base text-muted-foreground">人機驗證完成後就能再調整</p>
            )
          )}
        </div>
      )}
    </div>
  );
}
