"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bot, ExternalLink, Wand2 } from "lucide-react";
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
    badgeCls: "bg-sun/25 text-accent",
  },
] as const;

/**
 * 右下角收合式推薦工具入口：
 * - 電腦版是貼在畫面右緣的直式書籤，剛好落在版面兩側的留白裡，不會蓋到信紙
 * - 平板與手機是一顆 56px 的小圓章，兩行兩字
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
      className="tools-dock"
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
            className="w-72 rounded-2xl border border-primary/20 bg-card/95 backdrop-blur-md shadow-xl p-2 space-y-1"
          >
            <p className="px-2.5 pt-1 pb-0.5 text-sm font-semibold text-muted-foreground">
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
                  <span className="block text-base font-bold text-foreground leading-tight truncate">
                    {title}
                  </span>
                  <span className="block text-sm text-muted-foreground leading-snug truncate mt-0.5">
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
                <span className="block text-base font-bold text-foreground leading-tight truncate">
                  請我喝杯珍奶
                </span>
                <span className="block text-sm text-muted-foreground leading-snug truncate mt-0.5">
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
        className="tools-tab"
      >
        {open ? "收合" : "推薦工具"}
      </button>
    </div>
  );
}
