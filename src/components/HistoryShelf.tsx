"use client";

// 最近寫過的回覆：工作區下方橫向排開，螢幕越寬一排越多張
// 刪除、清空、直接複製在 HistoryPanel（action 傳進來的「全部紀錄」按鈕）
import type { ReactNode } from "react";
import type { HistoryEntry } from "@/hooks/use-history";
import { getScenario } from "@/components/reply-generator/constants";
import { ScenarioIcon } from "@/components/reply-generator/ScenarioPicker";

const SHOWN = 8;

interface HistoryShelfProps {
  items: HistoryEntry[];
  onApply: (entry: HistoryEntry) => void;
  action?: ReactNode;
}

const ZH_TIME_FMT = new Intl.DateTimeFormat("zh-Hant", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function formatTime(ts: number): string {
  const now = Date.now();
  const diffMs = now - ts;
  const oneDay = 24 * 60 * 60 * 1000;
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const tsDate = new Date(ts);
  const tsDayStart = new Date(tsDate);
  tsDayStart.setHours(0, 0, 0, 0);

  if (tsDayStart.getTime() === todayStart.getTime()) {
    return ZH_TIME_FMT.format(tsDate);
  }
  if (todayStart.getTime() - tsDayStart.getTime() === oneDay) {
    return "昨天";
  }
  if (diffMs < 7 * oneDay) {
    return `${tsDate.getMonth() + 1}/${tsDate.getDate()}`;
  }
  return `${tsDate.getMonth() + 1}/${tsDate.getDate()}`;
}

function previewOf(reply: string, parentMessage: string): string {
  const src = (reply || parentMessage || "").trim();
  // 去掉 Markdown 記號，卡片上只看得到文字
  return src
    .replace(/[#*_>`]/g, "")
    .replace(/\s+/g, " ")
    .slice(0, 90);
}

export function HistoryShelf({ items, onApply, action }: HistoryShelfProps) {
  if (items.length === 0) return null;

  return (
    <section className="shelf" aria-labelledby="shelf-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="shelf-title" className="section-title">
            最近寫過的回覆
          </h2>
          <p className="mt-1 text-base text-muted-foreground">
            只存在這台裝置，點一張就能拿回來改
          </p>
        </div>
        {action}
      </div>
      <div className="shelf-grid">
        {items.slice(0, SHOWN).map((h) => {
          const sc = getScenario(h.scenario);
          return (
            <button key={h.id} type="button" className="shelf-card" onClick={() => onApply(h)}>
              <span className="flex w-full items-center gap-2 text-primary">
                <ScenarioIcon value={sc.value} className="h-5 w-5 shrink-0" />
                <strong className="font-semibold">{sc.shortLabel}</strong>
                <span className="ml-auto text-sm text-muted-foreground">{formatTime(h.ts)}</span>
              </span>
              <span className="line-clamp-2 text-base leading-relaxed text-foreground/90">
                {previewOf(h.reply, h.parentMessage)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
