"use client";

import type { User } from "firebase/auth";
import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Google 官方四色 G 標誌 */
function GoogleG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={className}>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function GoogleSignInButton({
  onClick,
  signingIn,
  size = "default",
  className,
}: {
  onClick: () => void;
  signingIn: boolean;
  size?: "default" | "lg" | "sm";
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      onClick={onClick}
      disabled={signingIn}
      className={cn(
        "h-12 rounded-full border-foreground/25 bg-white px-5 text-base font-semibold text-foreground hover:bg-secondary",
        size === "lg" && "h-14 px-7 text-lg",
        className,
      )}
    >
      {signingIn ? (
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
      ) : (
        <GoogleG className="mr-2 h-5 w-5" />
      )}
      {signingIn ? "登入中" : "使用 Google 帳號登入"}
    </Button>
  );
}

/**
 * 頁首右上角的登入狀態：
 * - 未登入：小小的「登入」按鈕（完整說明放在表單的送出區）
 * - 已登入：頭像、名字、今天還能寫幾次、登出
 */
export function AuthChip({
  user,
  loading,
  signingIn,
  remaining,
  onSignIn,
  onSignOut,
}: {
  user: User | null;
  loading: boolean;
  signingIn: boolean;
  /** 今天剩餘次數；還不知道時是 null */
  remaining: number | null;
  onSignIn: () => void;
  onSignOut: () => void;
}) {
  if (loading) {
    return (
      <span className="auth-chip" role="status">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
        <span className="sr-only">確認登入狀態中</span>
      </span>
    );
  }

  if (!user) {
    return (
      <button type="button" className="auth-chip" onClick={onSignIn} disabled={signingIn}>
        {signingIn ? (
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
        ) : (
          <GoogleG className="h-5 w-5" />
        )}
        {signingIn ? "登入中" : "登入"}
      </button>
    );
  }

  const name = user.displayName || user.email || "Google 使用者";
  return (
    <div className="auth-chip" title={user.email ?? undefined}>
      {user.photoURL ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.photoURL}
          alt=""
          referrerPolicy="no-referrer"
          className="h-8 w-8 shrink-0 rounded-full"
        />
      ) : (
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
          {name.slice(0, 1)}
        </span>
      )}
      <span className="hidden min-w-0 max-w-[10rem] truncate sm:inline">{name}</span>
      {remaining !== null && (
        <span className="whitespace-nowrap font-normal text-muted-foreground">
          <span className="hidden sm:inline">今天</span>還有 {remaining} 次
        </span>
      )}
      <button type="button" onClick={onSignOut} className="auth-out" aria-label="登出">
        <LogOut className="h-4 w-4" aria-hidden />
        <span className="hidden md:inline">登出</span>
      </button>
    </div>
  );
}
