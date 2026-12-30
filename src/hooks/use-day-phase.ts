"use client";

import { useEffect, useState } from "react";
import { getDayPhase, type DayPhase } from "@/lib/day-phase";

/**
 * 老師現在是一天中的哪個時段。
 * 靜態網站在伺服器端不知道使用者的時間，所以第一次畫面先回 null，載入後才給答案。
 */
export function useDayPhase(): DayPhase | null {
  const [phase, setPhase] = useState<DayPhase | null>(null);

  useEffect(() => {
    const update = () => {
      const next = getDayPhase(new Date().getHours());
      document.documentElement.dataset.sky = next;
      setPhase(next);
    };
    update();
    const id = window.setInterval(update, 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  return phase;
}
