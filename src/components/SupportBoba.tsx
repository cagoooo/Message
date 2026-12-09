"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Heart, MessageSquareHeart } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const BOBA_URL = "https://cagoo.bobaboba.me";
const WISH_URL = "https://cagoooo.github.io/Akai/wish/";

/** 其他元件（例如右下角推薦面板）可用這個事件打開贊助說明窗 */
export const OPEN_SUPPORT_EVENT = "open-support-dialog";

type GtagWindow = Window & {
  gtag?: (...args: unknown[]) => void;
};

function track(name: string, source: string) {
  try {
    (window as GtagWindow).gtag?.("event", name, { source });
  } catch {
    // 追蹤失敗不影響使用
  }
}

/**
 * 頁尾「請我喝杯珍奶」＋「回饋與許願」區塊與說明窗。
 * 先看說明、再自己決定要不要前往，不直接跳付款頁。
 */
export function SupportBoba() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = () => {
      track("support_open", "floating");
      setOpen(true);
    };
    window.addEventListener(OPEN_SUPPORT_EVENT, handler);
    return () => window.removeEventListener(OPEN_SUPPORT_EVENT, handler);
  }, []);

  return (
    <>
      <div className="mx-auto mt-6 max-w-md rounded-2xl border border-primary/20 bg-card/80 p-4 shadow-sm backdrop-blur-sm">
        <p className="text-sm font-bold text-foreground">用得開心嗎？🧋</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          小幫手免費使用，也歡迎請阿凱老師喝杯珍奶，或告訴我還想要什麼功能。
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => {
              track("support_open", "footer");
              setOpen(true);
            }}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-sm font-bold text-accent-foreground shadow-md transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <span aria-hidden>🧋</span>
            請我喝杯珍奶
          </button>
          <a
            href={WISH_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("feedback_click", "footer")}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-primary/40 bg-card px-4 text-sm font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <MessageSquareHeart className="h-4 w-4" aria-hidden />
            回饋與許願
          </a>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] w-[calc(100vw-2rem)] max-w-md overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span aria-hidden>🧋</span>
              請阿凱老師喝杯珍奶
            </DialogTitle>
          </DialogHeader>

          {/* Radix 只認自己的 Description，不能用自訂 aria-describedby */}
          <DialogPrimitive.Description asChild>
            <div className="space-y-3 text-sm leading-relaxed text-foreground/90">
              <p>
                謝謝老師使用「教師回覆小幫手」！希望它讓您和家長溝通時更輕鬆、更有溫度。
              </p>
              <ul className="space-y-1.5 rounded-xl bg-secondary/50 p-3 text-[13px]">
                <li>✅ 小幫手免費使用，以後也一直免費</li>
                <li>
                  ☁️ 贊助會用在 AI 呼叫費用、雲端與資料庫，以及開發更多教學小工具
                </li>
                <li>💛 純屬心意，沒有任何交換條件；不贊助也能用全部功能</li>
              </ul>
              <p className="text-xs text-muted-foreground">
                付款方式為信用卡，金額由您自己選擇。
              </p>
            </div>
          </DialogPrimitive.Description>

          <div className="mt-1 flex flex-col gap-2">
            <a
              href={BOBA_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                track("support_click", "dialog");
                setOpen(false);
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-accent-foreground shadow-md transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <Heart className="h-4 w-4" aria-hidden />
              前往請我喝珍奶
              <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden />
            </a>
            <a
              href={WISH_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("feedback_click", "dialog")}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-primary/40 px-5 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <MessageSquareHeart className="h-4 w-4" aria-hidden />
              或是留下回饋、許個願
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
