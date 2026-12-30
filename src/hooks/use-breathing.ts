"use client";

import { useCallback, useEffect, useState } from "react";

export type BreathPhase = "idle" | "in" | "out" | "done";

/** 吸 4 秒、吐 6 秒：吐氣比吸氣長，比較容易放鬆 */
export const BREATH_IN_MS = 4000;
export const BREATH_OUT_MS = 6000;

interface UseBreathingOptions {
  /** 做幾次就結束；Infinity 代表一直循環（等待 AI 回覆時用） */
  rounds?: number;
  autoStart?: boolean;
}

/** 呼吸引導的節奏：只管「現在該吸還是吐、第幾次」，畫面由元件自己畫 */
export function useBreathing({ rounds = 3, autoStart = false }: UseBreathingOptions = {}) {
  const [state, setState] = useState<{ phase: BreathPhase; round: number }>({
    phase: autoStart ? "in" : "idle",
    round: autoStart ? 1 : 0,
  });

  const start = useCallback(() => setState({ phase: "in", round: 1 }), []);
  const stop = useCallback(() => setState({ phase: "idle", round: 0 }), []);

  useEffect(() => {
    if (state.phase !== "in" && state.phase !== "out") return;
    const wait = state.phase === "in" ? BREATH_IN_MS : BREATH_OUT_MS;
    const timer = setTimeout(() => {
      setState((s) => {
        if (s.phase === "in") return { ...s, phase: "out" };
        return s.round >= rounds
          ? { phase: "done", round: s.round }
          : { phase: "in", round: s.round + 1 };
      });
    }, wait);
    return () => clearTimeout(timer);
  }, [state, rounds]);

  return {
    ...state,
    active: state.phase === "in" || state.phase === "out",
    start,
    stop,
  };
}
