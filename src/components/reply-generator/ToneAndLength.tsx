"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import * as SliderPrimitive from "@radix-ui/react-slider";

export type ReplyLength = "short" | "standard" | "detailed";

export const TONE_LABELS = ["極正式", "正式", "平衡", "親切", "非常親切"] as const;

const LENGTH_OPTIONS: Array<{ value: ReplyLength; label: string; hint: string }> = [
  { value: "short", label: "簡短", hint: "1–2 句" },
  { value: "standard", label: "標準", hint: "1 段" },
  { value: "detailed", label: "詳細", hint: "完整版" },
];

interface ToneAndLengthProps {
  length: ReplyLength;
  onLengthChange: (v: ReplyLength) => void;
  /** 0（極正式）～ 4（非常親切），對應 TONE_LABELS */
  tone: number;
  onToneChange: (v: number) => void;
}

export function ToneAndLength({ length, onLengthChange, tone, onToneChange }: ToneAndLengthProps) {
  return (
    <div className="tune">
      <div className="min-w-0">
        <p id="length-label" className="tune-label">
          寫多長
        </p>
        <RadioGroupPrimitive.Root
          value={length}
          onValueChange={(v) => onLengthChange(v as ReplyLength)}
          aria-labelledby="length-label"
          className="length-seg"
        >
          {LENGTH_OPTIONS.map((o) => (
            <RadioGroupPrimitive.Item key={o.value} value={o.value} className="length-opt">
              <span className="font-semibold">{o.label}</span>
              <span className="text-sm opacity-80">{o.hint}</span>
            </RadioGroupPrimitive.Item>
          ))}
        </RadioGroupPrimitive.Root>
      </div>

      <div className="min-w-0">
        <p id="tone-label" className="tune-label">
          用什麼語氣
          <strong className="ml-2 font-semibold text-primary">{TONE_LABELS[tone]}</strong>
        </p>
        <SliderPrimitive.Root
          value={[tone]}
          onValueChange={([v]) => onToneChange(v)}
          min={0}
          max={TONE_LABELS.length - 1}
          step={1}
          className="tone-slider"
        >
          <SliderPrimitive.Track className="tone-track">
            <SliderPrimitive.Range className="tone-range" />
          </SliderPrimitive.Track>
          <SliderPrimitive.Thumb
            className="tone-thumb"
            aria-labelledby="tone-label"
            aria-valuetext={TONE_LABELS[tone]}
          />
        </SliderPrimitive.Root>
        <div className="flex justify-between text-sm text-muted-foreground" aria-hidden>
          <span>正式</span>
          <span>親切</span>
        </div>
      </div>
    </div>
  );
}
