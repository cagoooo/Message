"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bot, ExternalLink, Sparkles, Wand2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { OPEN_SUPPORT_EVENT } from "@/components/SupportBoba";

const RECOMMENDED_TOOLS = [
  {
    href: "https://document-ai-companion-ipad4.replit.app",
    title: "創建專屬助手 🦄",
    subtitle: "打造班級專屬 AI 助教",
    icon: Bot,
    badgeCls: "bg-primary/12 text-primary",
  },
  {
    href: "https://line.me/R/ti/p/@733oiboa?oat_content=url&ts=05120012",
    title: "點『石』成金 🐝",
    subtitle: "學生期末評語正向優化",
    icon: Wand2,
    badgeCls: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  },
] as const;

/**
 * 右下角精巧收合式推薦工具入口：
 * - 預設收合成單一小膠囊（高 36px），避免遮擋表單按鈕與頁尾署名
 * - 點擊後向上展開兩個推薦工具卡片；點外部空白處或按 Esc 自動收合
 */
export function FloatingAdButton() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (pathname?.includes("/stats")) return null;

  return (
    <div
      ref={containerRef}
      style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      className="fixed right-3 sm:right-5 z-40 flex flex-col items-end gap-2"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            id="recommended-tools-panel"
            role="region"
            aria-label="阿凱老師推薦工具"
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="w-60 sm:w-64 rounded-2xl border border-primary/20 bg-card/95 backdrop-blur-md shadow-xl p-2 space-y-1"
          >
            <p className="px-2.5 pt-1 pb-0.5 text-[11px] font-semibold tracking-wider text-muted-foreground">
              阿凱老師推薦工具
            </p>
            {RECOMMENDED_TOOLS.map(({ href, title, subtitle, icon: Icon, badgeCls }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="group flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-colors hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span
                  className={cn(
                    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                    badgeCls,
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-foreground leading-tight truncate">
                    {title}
                  </span>
                  <span className="block text-[11px] text-muted-foreground leading-snug truncate mt-0.5">
                    {subtitle}
                  </span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70 group-hover:text-primary transition-colors" />
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                window.dispatchEvent(new Event(OPEN_SUPPORT_EVENT));
              }}
              className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-base">
                🧋
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-foreground leading-tight truncate">
                  請我喝杯珍奶
                </span>
                <span className="block text-[11px] text-muted-foreground leading-snug truncate mt-0.5">
                  支持阿凱老師開發小工具
                </span>
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="recommended-tools-panel"
        aria-label={open ? "收合推薦工具" : "展開推薦工具"}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs sm:text-sm font-semibold",
          "border shadow-md backdrop-blur-md transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
          open
            ? "bg-primary text-primary-foreground border-primary shadow-primary/25"
            : "bg-card/90 text-primary border-primary/30 hover:bg-primary hover:text-primary-foreground hover:border-primary",
        )}
      >
        {open ? (
          <>
            <X className="h-3.5 w-3.5" />
            收合
          </>
        ) : (
          <>
            <Sparkles className="h-3.5 w-3.5" />
            推薦工具
          </>
        )}
      </button>
    </div>
  );
}
