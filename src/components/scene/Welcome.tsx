"use client";

import { BreathingSun } from "@/components/scene/BreathingSun";
import { useBreathing } from "@/hooks/use-breathing";
import { useDayPhase } from "@/hooks/use-day-phase";
import { DEFAULT_GREETING, GREETINGS } from "@/lib/day-phase";

const ROUNDS = 3;

/** 頁首：左邊跟老師打招呼，右邊的太陽按下去可以帶著呼吸 30 秒 */
export function Welcome() {
  const dayPhase = useDayPhase();
  const { phase, round, active, start, stop } = useBreathing({ rounds: ROUNDS });

  const greeting = dayPhase ? GREETINGS[dayPhase] : DEFAULT_GREETING;
  const sky = dayPhase === "night" ? "月亮" : "太陽";

  const title =
    phase === "in"
      ? "慢慢吸氣"
      : phase === "out"
        ? "輕輕吐氣"
        : phase === "done"
          ? "好一點了嗎"
          : greeting.title;
  const line = active
    ? `跟著${sky}的大小呼吸，第 ${round} 次，共 ${ROUNDS} 次`
    : phase === "done"
      ? "你願意好好回這則訊息，就已經很用心了"
      : greeting.line;

  return (
    <section className="welcome" aria-label="歡迎">
      <div className="min-w-0" aria-live="polite">
        <h1 className="welcome-title">{title}</h1>
        <p className="welcome-line">{line}</p>
      </div>
      <button
        type="button"
        className="sun-button"
        onClick={active ? stop : start}
        aria-label={active ? "停止呼吸練習" : `跟著${sky}呼吸 30 秒`}
      >
        <BreathingSun phase={phase} />
        <span className="sun-caption">
          {active ? "先到這裡" : phase === "done" ? "再呼吸一次" : `跟著${sky}呼吸 30 秒`}
        </span>
      </button>
    </section>
  );
}
