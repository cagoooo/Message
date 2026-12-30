"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import {
  Bandage,
  BookOpen,
  CalendarHeart,
  CloudRain,
  Compass,
  Leaf,
  MessageCircle,
  MessagesSquare,
  NotebookPen,
  Sprout,
  Stethoscope,
  TentTree,
  type LucideIcon,
} from "lucide-react";
import { SCENARIOS } from "@/components/reply-generator/constants";

/** 全部用同一種線條圖示、同一個顏色，畫面才安靜 */
const ICONS: Record<string, LucideIcon> = {
  "Child Injury": Bandage,
  "Serious Conflict": MessagesSquare,
  "Irrational Message": CloudRain,
  "Academic Concern": BookOpen,
  "Behavioral Issue": Compass,
  "Positive Feedback": Sprout,
  "Request for Meeting": CalendarHeart,
  "Missed Homework/Assignment": NotebookPen,
  "Upcoming Event Inquiry": TentTree,
  "Health Concern": Stethoscope,
  "General Inquiry": MessageCircle,
  Other: Leaf,
};

export function ScenarioIcon({ value, className }: { value: string; className?: string }) {
  const Icon = ICONS[value] ?? Leaf;
  return <Icon className={className} aria-hidden />;
}

interface ScenarioPickerProps {
  value: string;
  onChange: (value: string) => void;
  labelledBy: string;
  disabled?: boolean;
}

/** 12 種情境直接攤開，點一下就選好，不用再打開下拉選單 */
export function ScenarioPicker({ value, onChange, labelledBy, disabled }: ScenarioPickerProps) {
  return (
    <RadioGroupPrimitive.Root
      value={value}
      onValueChange={onChange}
      aria-labelledby={labelledBy}
      disabled={disabled}
      className="scenario-grid"
    >
      {SCENARIOS.map((s) => (
        <RadioGroupPrimitive.Item
          key={s.value}
          value={s.value}
          aria-label={s.label}
          title={s.label}
          className="scenario-tile"
        >
          <ScenarioIcon value={s.value} className="h-6 w-6" />
          <span>{s.shortLabel}</span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}
