import { afterEach, describe, expect, it, vi } from "vitest";
import { getDayPhase, GREETINGS, SKY_SCRIPT } from "@/lib/day-phase";

afterEach(() => {
  vi.useRealTimers();
  delete document.documentElement.dataset.sky;
});

describe("天色時段", () => {
  it.each([
    [4, "night"],
    [5, "morning"],
    [10, "morning"],
    [11, "noon"],
    [15, "noon"],
    [16, "dusk"],
    [18, "dusk"],
    [19, "night"],
  ] as const)("%i 點是 %s", (hour, phase) => {
    expect(getDayPhase(hour)).toBe(phase);
    expect(GREETINGS[phase].title).toContain("老師");
  });

  it("head 裡先執行的腳本，24 小時都和 getDayPhase 給一樣的天色", () => {
    vi.useFakeTimers();
    for (let hour = 0; hour < 24; hour++) {
      vi.setSystemTime(new Date(2026, 11, 30, hour, 30));
      new Function(SKY_SCRIPT)();
      expect(document.documentElement.dataset.sky).toBe(getDayPhase(hour));
    }
  });
});
