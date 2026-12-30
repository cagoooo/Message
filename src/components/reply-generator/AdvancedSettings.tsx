"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Settings2,
  Save,
  RotateCcw,
  Building2,
  User,
  GraduationCap,
  StickyNote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UseFormReturn } from "react-hook-form";

const GRADES = [
  "幼兒園",
  "國小一年級",
  "國小二年級",
  "國小三年級",
  "國小四年級",
  "國小五年級",
  "國小六年級",
  "國中一年級",
  "國中二年級",
  "國中三年級",
  "高中一年級",
  "高中二年級",
  "高中三年級",
];

export interface AdvancedFormValues {
  scenario: string;
  parentMessage: string;
  schoolName?: string;
  teacherName?: string;
  studentGrade?: string;
  notes?: string;
}

interface AdvancedSettingsProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: UseFormReturn<any>;
  onSaveDefaults: () => void;
  onClearDefaults: () => void;
  hasDefaults: boolean;
}

// 共用：欄位 label 帶圖示
function FieldLabel({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <FormLabel className="flex items-center gap-2 text-base font-semibold text-foreground">
      <Icon className="h-4 w-4 text-primary" />
      {children}
    </FormLabel>
  );
}

// 共用：input className（md:text-base 是為了蓋掉 shadcn 預設在電腦版縮小成 14px）
const inputCls = "h-12 rounded-xl bg-white text-base md:text-base";

export function AdvancedSettings({
  form,
  onSaveDefaults,
  onClearDefaults,
  hasDefaults,
}: AdvancedSettingsProps) {
  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="advanced" className="extra">
        <AccordionTrigger className="px-4 py-3.5 text-left hover:no-underline">
          <span className="flex min-w-0 items-center gap-3">
            <Settings2 className="h-5 w-5 shrink-0 text-primary" aria-hidden />
            <span className="min-w-0">
              <span className="block text-base font-semibold text-foreground">
                加上學校和班級資料
              </span>
              <span className="block text-sm font-normal text-muted-foreground">
                可以不填，填了回覆會更像你寫的
              </span>
            </span>
          </span>
        </AccordionTrigger>

        <AccordionContent className="space-y-5 px-4 pb-5 pt-1">
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="schoolName"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FieldLabel icon={Building2}>學校</FieldLabel>
                    <FormControl>
                      <Input
                        placeholder="例：桃園市石門國小"
                        {...field}
                        value={field.value ?? ""}
                        className={inputCls}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="teacherName"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FieldLabel icon={User}>老師姓名</FieldLabel>
                    <FormControl>
                      <Input
                        placeholder="例：阿凱老師"
                        {...field}
                        value={field.value ?? ""}
                        className={inputCls}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="studentGrade"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FieldLabel icon={GraduationCap}>學生年級</FieldLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || undefined}
                  >
                    <FormControl>
                      <SelectTrigger className={inputCls}>
                        <SelectValue placeholder="選擇年級（選填）" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="rounded-xl border-border/70">
                      {GRADES.map((g) => (
                        <SelectItem
                          key={g}
                          value={g}
                          className="cursor-pointer rounded-lg py-2.5 text-base focus:bg-secondary focus:text-secondary-foreground"
                        >
                          {g}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <Button type="button" variant="outline" onClick={onSaveDefaults} className="btn-quiet">
                <Save aria-hidden />
                記住這些資料
              </Button>
              {hasDefaults && (
                <Button type="button" variant="ghost" onClick={onClearDefaults} className="h-12 text-base">
                  <RotateCcw aria-hidden />
                  不要記住
                </Button>
              )}
              <p className="text-sm text-muted-foreground">只存在這台裝置，下次自動帶入</p>
            </div>
          </div>

          <div>
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FieldLabel icon={StickyNote}>這次想特別提醒小幫手的事</FieldLabel>
                  <FormControl>
                    <Textarea
                      placeholder="例：這位家長重視書面紀錄、這件事已經談過兩次"
                      rows={3}
                      {...field}
                      value={field.value ?? ""}
                      className="rounded-xl bg-white text-base md:text-base"
                    />
                  </FormControl>
                  <FormDescription className="text-sm">只用在這一則，不會記住</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
