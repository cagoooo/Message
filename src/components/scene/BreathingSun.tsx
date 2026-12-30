"use client";

import type { BreathPhase } from "@/hooks/use-breathing";
import { cn } from "@/lib/utils";

const WORDS: Partial<Record<BreathPhase, string>> = { in: "吸氣", out: "吐氣" };

/** 太陽本體：吸氣變大、吐氣縮小，節奏寫在 globals.css 的 .sun[data-breath] */
export function BreathingSun({ phase, className }: { phase: BreathPhase; className?: string }) {
  return (
    <span className={cn("sun", className)} data-breath={phase} aria-hidden>
      <span className="sun-disc" />
      <span className="sun-word">{WORDS[phase] ?? ""}</span>
    </span>
  );
}
