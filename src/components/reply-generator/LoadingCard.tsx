"use client";

import { BreathingSun } from "@/components/scene/BreathingSun";
import { useBreathing } from "@/hooks/use-breathing";

/** 等 AI 寫回覆的時候：不放轉圈圈，讓老師跟著太陽呼吸一次，差不多就寫好了 */
export function LoadingCard({ progress }: { progress: number }) {
  const { phase } = useBreathing({ rounds: Infinity, autoStart: true });

  return (
    <div className="waiting" role="status">
      <BreathingSun phase={phase} className="sun-large" />
      <div className="text-center">
        <p className="font-letter text-2xl text-foreground">
          {phase === "out" ? "輕輕吐氣" : "慢慢吸氣"}
        </p>
        <p className="mt-2 text-base text-muted-foreground">
          小幫手正在寫，大約一兩次呼吸的時間
        </p>
      </div>
      <div className="waiting-bar" aria-hidden>
        <span style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
