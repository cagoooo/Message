import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BREATH_IN_MS, BREATH_OUT_MS, useBreathing } from "@/hooks/use-breathing";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("useBreathing", () => {
  it("吸氣、吐氣輪三次，剛好 30 秒後結束", () => {
    const { result } = renderHook(() => useBreathing({ rounds: 3 }));
    expect(result.current.phase).toBe("idle");

    act(() => result.current.start());
    for (let round = 1; round <= 3; round++) {
      expect(result.current).toMatchObject({ phase: "in", round, active: true });
      pass(BREATH_IN_MS);
      expect(result.current).toMatchObject({ phase: "out", round });
      pass(BREATH_OUT_MS);
    }
    expect(result.current).toMatchObject({ phase: "done", active: false });
    expect(3 * (BREATH_IN_MS + BREATH_OUT_MS)).toBe(30_000);
  });

  it("中途按停止就回到一開始，不會自己又動起來", () => {
    const { result } = renderHook(() => useBreathing());
    act(() => result.current.start());
    pass(1000);
    act(() => result.current.stop());
    pass(60_000);
    expect(result.current.phase).toBe("idle");
  });

  it("等待 AI 時會自動開始而且一直循環", () => {
    const { result } = renderHook(() => useBreathing({ rounds: Infinity, autoStart: true }));
    expect(result.current.phase).toBe("in");
    for (let i = 0; i < 10; i++) {
      pass(BREATH_IN_MS);
      pass(BREATH_OUT_MS);
    }
    expect(result.current).toMatchObject({ phase: "in", round: 11 });
  });
});
