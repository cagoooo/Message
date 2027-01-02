"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { generateReply, DAILY_LIMIT, type ActionResult } from "@/lib/actions";
import { useHistory, type HistoryEntry } from "@/hooks/use-history";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useFakeProgress } from "@/hooks/use-fake-progress";
import { useFormDefaults } from "@/hooks/use-form-defaults";
import { useToast } from "@/hooks/use-toast";
import { useGoogleAuth } from "@/hooks/use-google-auth";
import { AuthChip, GoogleSignInButton } from "@/components/auth/GoogleLogin";
import { detectPII, maskPII, type PIIWarning } from "@/lib/pii-detector";
import { toPlainText } from "@/lib/plain-text";
import { HistoryPanel } from "@/components/HistoryPanel";
import { HistoryShelf } from "@/components/HistoryShelf";
import { BrandMark } from "@/components/scene/BrandMark";
import { LakeScene } from "@/components/scene/LakeScene";
import { Welcome } from "@/components/scene/Welcome";
import {
  GeneratedReplyCard,
  type RefineInstruction,
} from "@/components/reply-generator/GeneratedReplyCard";
import { AdvancedSettings } from "@/components/reply-generator/AdvancedSettings";
import { ImageUpload } from "@/components/reply-generator/ImageUpload";
import type { ProcessedImage } from "@/lib/image-processor";
import { LoadingCard } from "@/components/reply-generator/LoadingCard";
import { ScenarioPicker } from "@/components/reply-generator/ScenarioPicker";
import { TeacherNote } from "@/components/reply-generator/TeacherNote";
import { ToneAndLength, type ReplyLength } from "@/components/reply-generator/ToneAndLength";
import { getScenarioLabel } from "@/components/reply-generator/constants";
import { GeminiSkillBanner } from "@/components/reply-generator/GeminiSkillBanner";
import {
  GEMINI_SKILL_SHARE_URL,
  GEMINI_SKILL_TOAST_DESCRIPTION,
  GEMINI_SKILL_TOAST_TITLE,
  safeSkillUrl,
} from "@/lib/gemini-skill";
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from "@/components/reply-generator/TurnstileWidget";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle, Feather, Loader2, RotateCcw } from "lucide-react";

const formSchema = z.object({
  scenario: z
    .string({ error: "請選一個最接近的狀況" })
    .min(1, "請選一個最接近的狀況"),
  // 訊息長度的條件式驗證（有圖片可不填、無圖片至少 5 字）改在 handleSubmit 自訂處理，
  // schema 本身不擋空字串。
  parentMessage: z.string(),
  // 進階情境（皆 optional）
  schoolName: z.string().max(100).optional(),
  teacherName: z.string().max(50).optional(),
  studentGrade: z.string().max(30).optional(),
  notes: z.string().max(500).optional(),
});
type FormSchemaType = z.infer<typeof formSchema>;

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

// 長度與語氣：把老師的選擇拼到訊息前綴，
// 由 LLM 自然遵守，零後端 schema 改動。
const LENGTH_INSTRUCTIONS = {
  short:    "請寫成簡短版本，僅 1–2 句、不超過 60 字。",
  standard: "請寫成標準版本，約 1 段、120–250 字。",
  detailed: "請寫成完整版本，含問候、背景描述、行動方案、收尾，約 300–500 字。",
} as const;
const TONE_INSTRUCTIONS = [
  "用極正式、公文式的語氣，使用敬語與書面用語。",
  "用正式、客氣、中性的語氣。",
  "用平衡的語氣，兼具專業與親切。",
  "用親切、溫暖的語氣，可以用一些口語但仍保持專業。",
  "用非常親切、溫暖、像對朋友一樣的口吻，但仍尊重彼此。",
] as const;
function wrapWithInstructions(
  raw: string,
  length: ReplyLength,
  /** 0（極正式）～ 4（非常親切） */
  tone: number,
): string {
  return [
    "【寫作指示】",
    `- 長度：${LENGTH_INSTRUCTIONS[length]}`,
    `- 語氣：${TONE_INSTRUCTIONS[tone]}`,
    "",
    "【家長原始訊息／情境敘述】",
    raw,
  ].join("\n");
}

export function ReplyGeneratorForm() {
  const [state, setState] = useState<ActionResult>({});
  const [isPending, startTransition] = useTransition();
  /** 信紙上的文字；undefined = 還沒有回覆，空字串 = 老師自己刪光了 */
  const [reply, setReply] = useState<string | undefined>();
  /** 這張信紙一開始的樣子（可以還原），以及它在歷史紀錄裡是哪一筆 */
  const [letter, setLetter] = useState<{ id: string; original: string } | null>(null);
  const hasReply = reply !== undefined;
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  /** 今日剩餘次數：呼叫過一次後由後端告知；還沒呼叫前是 null */
  const [remainingToday, setRemainingToday] = useState<number | null>(null);
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);
  const letterRef = useRef<HTMLElement>(null);
  const [uploadedImage, setUploadedImage] = useState<ProcessedImage | null>(null);

  // 回覆長度與語氣：透過 instruction 前綴注入到 prompt
  const [length, setLength] = useState<ReplyLength>("standard");
  const [tone, setTone] = useState<number>(2);

  // PII 警示狀態：偵測到敏感資料時暫停送出，等使用者確認
  const [piiDialog, setPiiDialog] = useState<{
    open: boolean;
    warnings: PIIWarning[];
    pendingData: FormSchemaType | null;
  }>({ open: false, warnings: [], pendingData: null });

  const { toast } = useToast();
  // Google 登入：產生／調整回覆都必須先登入（後端也會驗證 ID Token）
  const {
    user: authUser,
    loading: authLoading,
    signingIn,
    signIn,
    signOut,
  } = useGoogleAuth();
  const handleSignIn = useCallback(async () => {
    const r = await signIn();
    if (r.ok) {
      toast({
        title: "登入成功",
        description: "可以開始寫回覆了",
        variant: "success",
      });
    } else if (r.error) {
      toast({ variant: "destructive", title: "Google 登入沒有成功", description: r.error });
    }
  }, [signIn, toast]);
  const handleSignOut = useCallback(async () => {
    await signOut();
    setTurnstileToken(""); // 驗證框會跟著收起來，舊的 token 不能留著
    toast({ title: "已登出", description: "下次要寫回覆時，再用 Google 帳號登入就好" });
  }, [signOut, toast]);
  const remindLogin = useCallback(() => {
    toast({
      variant: "destructive",
      title: "請先用 Google 帳號登入",
      description: "按「使用 Google 帳號登入」，完成後就能寫回覆",
    });
  }, [toast]);
  // 電腦版信紙就在旁邊，看得到就不捲動；手機或信紙在畫面外才帶過去
  const revealLetter = useCallback(() => {
    setTimeout(() => {
      const el = letterRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top >= 0 && top < window.innerHeight * 0.5) return;
      const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }, 100);
  }, []);
  const copyToClipboard = useCopyToClipboard();
  const [skillLinkCopied, setSkillLinkCopied] = useState(false);
  const skillCopyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skillShareUrl = safeSkillUrl(GEMINI_SKILL_SHARE_URL);

  useEffect(() => {
    return () => {
      if (skillCopyTimerRef.current) clearTimeout(skillCopyTimerRef.current);
    };
  }, []);

  const handleOpenSkillShare = useCallback(() => {
    toast({
      title: GEMINI_SKILL_TOAST_TITLE,
      description: GEMINI_SKILL_TOAST_DESCRIPTION,
    });
  }, [toast]);

  const handleCopySkillLink = useCallback(async () => {
    const ok = await copyToClipboard(skillShareUrl, "Gemini 技能分享連結");
    if (ok) {
      setSkillLinkCopied(true);
      if (skillCopyTimerRef.current) clearTimeout(skillCopyTimerRef.current);
      skillCopyTimerRef.current = setTimeout(() => setSkillLinkCopied(false), 2500);
    }
  }, [copyToClipboard, skillShareUrl]);
  const progress = useFakeProgress(isPending, hasReply);
  const {
    items: historyItems,
    hydrated: historyHydrated,
    add: addHistory,
    updateReply: updateHistoryReply,
    remove: removeHistory,
    clear: clearHistory,
    max: historyMax,
  } = useHistory();

  const {
    defaults: savedDefaults,
    hydrated: defaultsHydrated,
    save: saveDefaults,
    clear: clearDefaults,
  } = useFormDefaults();

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      scenario: "",
      parentMessage: "",
      schoolName: "",
      teacherName: "",
      studentGrade: "",
      notes: "",
    },
  });

  // 偏好設定載入後，補回表單（不覆蓋使用者已輸入的）
  useEffect(() => {
    if (!defaultsHydrated) return;
    const current = form.getValues();
    if (savedDefaults.schoolName && !current.schoolName) {
      form.setValue("schoolName", savedDefaults.schoolName);
    }
    if (savedDefaults.teacherName && !current.teacherName) {
      form.setValue("teacherName", savedDefaults.teacherName);
    }
    if (savedDefaults.studentGrade && !current.studentGrade) {
      form.setValue("studentGrade", savedDefaults.studentGrade);
    }
  }, [defaultsHydrated, savedDefaults, form]);

  // 結果處理：成功 → 加入歷史 + scroll；錯誤 → toast；fieldErrors → form.setError
  useEffect(() => {
    if (state?.reply) {
      // AI 會用 Markdown 排版，先轉成純文字：信紙上看到的，就是貼到 LINE 的樣子
      const text = toPlainText(state.reply);
      const formData = form.getValues();
      const id = addHistory({
        scenario: formData.scenario,
        scenarioLabel: getScenarioLabel(formData.scenario),
        parentMessage: formData.parentMessage, // 只附截圖時是空字串
        reply: text,
      });
      setReply(text);
      setLetter({ id, original: text });
      toast({
        title: "回覆寫好了",
        description: "已經存進最近寫過的回覆，傳出去之前記得再看一遍",
        variant: "success",
      });
      revealLetter();
    }
    if (typeof state?.remaining === "number") setRemainingToday(state.remaining);
    if (state?.error && !state?.fieldErrors) {
      toast({
        variant: "destructive",
        title: state.needsLogin
          ? "請先用 Google 帳號登入"
          : state.quotaExceeded
            ? "今天的次數已用完"
            : "產生回覆時發生錯誤",
        description: state.error,
      });
    }
    if (state?.fieldErrors?.scenario) {
      form.setError("scenario", {
        type: "server",
        message: state.fieldErrors.scenario[0],
      });
    }
    if (state?.fieldErrors?.parentMessage) {
      form.setError("parentMessage", {
        type: "server",
        message: state.fieldErrors.parentMessage[0],
      });
    }
  }, [state, toast, form, addHistory, revealLetter]);

  const handleCopyReply = useCallback(() => {
    if (reply) void copyToClipboard(reply);
  }, [reply, copyToClipboard]);

  // 老師在信紙上改字：同一筆紀錄跟著更新，全部刪光時保留上一個版本
  const handleEditReply = useCallback(
    (text: string) => {
      setReply(text);
      if (letter && text.trim()) updateHistoryReply(letter.id, text);
    },
    [letter, updateHistoryReply],
  );

  // 換一則訊息，學校、老師、年級留著（清空和從紀錄拿回來都用這個）
  const loadMessage = useCallback(
    (scenario: string, parentMessage: string) => {
      const { schoolName = "", teacherName = "", studentGrade = "" } = form.getValues();
      form.reset({ scenario, parentMessage, schoolName, teacherName, studentGrade, notes: "" });
      setUploadedImage(null);
      setState({});
    },
    [form],
  );

  const handleApplyHistory = useCallback(
    (entry: HistoryEntry) => {
      loadMessage(entry.scenario, entry.parentMessage);
      setReply(entry.reply);
      setLetter({ id: entry.id, original: entry.reply });
      toast({
        title: "拿回來了",
        description: `已放回「${entry.scenarioLabel}」這則訊息和回覆`,
        variant: "success",
      });
      revealLetter();
    },
    [loadMessage, toast, revealLetter],
  );

  // refine 模式：把目前 reply + 修改方向送回 callable，產出修訂版回覆
  const handleRefine = useCallback(
    (instruction: RefineInstruction) => {
      if (!reply?.trim()) return;
      if (!authUser) {
        remindLogin();
        return;
      }
      if (!turnstileToken) {
        toast({
          variant: "destructive",
          title: "請先完成人機驗證",
          description: "調整回覆也需要驗證，等驗證框出現綠色「成功！」再按",
        });
        return;
      }
      const formData = form.getValues();
      setState({});
      startTransition(async () => {
        const result = await generateReply({
          scenario: formData.scenario,
          parentMessage: wrapWithInstructions(
            formData.parentMessage.trim() ||
              "（老師只附了對話截圖，沒有另外打字，請以先前的回覆內容為準）",
            length,
            tone,
          ),
          turnstileToken,
          refineInstruction: instruction,
          previousReply: reply, // 老師改過的字也會一起帶進去
          schoolName: formData.schoolName || undefined,
          teacherName: formData.teacherName || undefined,
          studentGrade: formData.studentGrade || undefined,
          notes: formData.notes || undefined,
          // refine 時不需要再傳一次圖（previousReply 已含 OCR 結果），
          // 省下一次 multimodal token 也避免延遲
        });
        setState(result);
        turnstileRef.current?.reset();
        setTurnstileToken("");
      });
    },
    [reply, authUser, remindLogin, turnstileToken, form, toast, length, tone],
  );

  const handleResetForm = useCallback(() => {
    loadMessage("", "");
    setReply(undefined);
    setLetter(null);
    setTurnstileToken("");
    turnstileRef.current?.reset();
    toast({
      title: "已清空",
      description: "學校、老師和年級有留著，可以寫下一則了",
    });
  }, [loadMessage, toast]);

  const handleSaveDefaults = useCallback(() => {
    const v = form.getValues();
    saveDefaults({
      schoolName: v.schoolName?.trim() || undefined,
      teacherName: v.teacherName?.trim() || undefined,
      studentGrade: v.studentGrade?.trim() || undefined,
    });
    toast({
      title: "已記住",
      description: "下次打開會自動帶入學校、老師和年級",
      variant: "success",
    });
  }, [form, saveDefaults, toast]);

  const handleClearDefaults = useCallback(() => {
    clearDefaults();
    toast({
      title: "已清除",
      description: "下次打開不會自動帶入，現在填的內容還在",
    });
  }, [clearDefaults, toast]);

  const hasSavedDefaults = !!(
    savedDefaults.schoolName ||
    savedDefaults.teacherName ||
    savedDefaults.studentGrade
  );

  const actuallySubmit = useCallback(
    (data: FormSchemaType) => {
      setReply(undefined);
      setLetter(null);
      setState({});
      revealLetter();
      startTransition(async () => {
        const result = await generateReply({
          scenario: data.scenario,
          parentMessage: wrapWithInstructions(data.parentMessage, length, tone),
          turnstileToken,
          schoolName: data.schoolName || undefined,
          teacherName: data.teacherName || undefined,
          studentGrade: data.studentGrade || undefined,
          notes: data.notes || undefined,
          imageDataUrl: uploadedImage?.dataUrl,
        });
        setState(result);
        // 用過的 token 立即重置（單次有效）
        turnstileRef.current?.reset();
        setTurnstileToken("");
      });
    },
    [turnstileToken, uploadedImage, length, tone, revealLetter],
  );

  const handleSubmit = (data: FormSchemaType) => {
    // 條件式驗證：訊息與截圖至少要有一個；只有訊息時要 ≥ 5 字
    const msg = (data.parentMessage ?? "").trim();
    const hasImage = !!uploadedImage;
    if (!msg && !hasImage) {
      form.setError("parentMessage", {
        type: "manual",
        message: "貼上家長訊息、寫一下狀況，或附一張對話截圖",
      });
      return;
    }
    if (!hasImage && msg.length < 5) {
      form.setError("parentMessage", {
        type: "manual",
        message: "沒有附截圖的話，至少寫 5 個字",
      });
      return;
    }

    if (!authUser) {
      remindLogin();
      return;
    }

    if (!turnstileToken) {
      toast({
        variant: "destructive",
        title: "請先完成人機驗證",
        description: "等按鈕下方的驗證框出現綠色「成功！」再按",
      });
      return;
    }

    // 個資警示：偵測到敏感資料時跳 confirm dialog 提醒（只有訊息有內容才檢查）
    if (msg) {
      const warnings = detectPII(msg);
      if (warnings.length > 0) {
        setPiiDialog({ open: true, warnings, pendingData: data });
        return;
      }
    }

    actuallySubmit(data);
  };

  const handlePiiConfirm = useCallback(() => {
    const data = piiDialog.pendingData;
    setPiiDialog({ open: false, warnings: [], pendingData: null });
    if (data) actuallySubmit(data);
  }, [piiDialog.pendingData, actuallySubmit]);

  const handlePiiCancel = useCallback(() => {
    setPiiDialog({ open: false, warnings: [], pendingData: null });
  }, []);

  const scenarioValue = form.watch("scenario") ?? "";
  const quotaUsedUp = remainingToday === 0 || !!state?.quotaExceeded;
  const needsLogin = !authLoading && !authUser;

  return (
    <>
      <LakeScene />
      <div className="shell relative">
        <header className="topbar">
          <p className="flex items-center gap-3 font-letter text-xl font-bold text-foreground sm:text-2xl">
            <BrandMark className="h-10 w-10 shrink-0" />
            教師回覆小幫手
          </p>
          <AuthChip
            user={authUser}
            loading={authLoading}
            signingIn={signingIn}
            remaining={remainingToday}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
          />
        </header>

        <Welcome />

        <div className="workbench">
          {/* === 書桌：左半貼訊息、右半選狀況 === */}
          <Form {...form}>
            <form
              className="desk"
              onSubmit={(e) => {
                e.preventDefault();
                form.handleSubmit(handleSubmit)();
              }}
            >
              <div className="desk-side">
                <FormField
                  control={form.control}
                  name="parentMessage"
                  render={({ field }) => {
                    const len = field.value?.length ?? 0;
                    const hasImage = !!uploadedImage;
                    const hint =
                      len > 1500
                        ? { text: `${len} 個字，比較長，會多等一下`, tone: "warn" as const }
                        : hasImage
                          ? { text: "有截圖了，文字可以不填", tone: "good" as const }
                          : len === 0
                            ? {
                                text: "寫上時間和現場狀況會更貼近，孩子姓名用「孩子」代替就好",
                                tone: "muted" as const,
                              }
                            : len < 5
                              ? { text: "再多寫一點，至少 5 個字", tone: "warn" as const }
                              : { text: `${len} 個字，可以了`, tone: "good" as const };
                    return (
                      <FormItem className="flex flex-1 flex-col space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <FormLabel className="section-title">家長說了什麼</FormLabel>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={handleResetForm}
                            className="auth-out text-base"
                          >
                            <RotateCcw className="h-4 w-4" aria-hidden />
                            清空
                          </button>
                        </div>
                        <FormControl>
                          <Textarea
                            placeholder={
                              hasImage
                                ? "想補充的再寫就好"
                                : "把家長的訊息貼在這裡，或用自己的話說說發生什麼事"
                            }
                            {...field}
                            className="message-box"
                          />
                        </FormControl>
                        <FormDescription className="hint" data-tone={hint.tone}>
                          {hint.text}
                        </FormDescription>
                        <FormMessage className="text-base" />
                      </FormItem>
                    );
                  }}
                />

                <ImageUpload
                  value={uploadedImage}
                  onChange={setUploadedImage}
                  disabled={isPending}
                />

                <AdvancedSettings
                  form={form}
                  onSaveDefaults={handleSaveDefaults}
                  onClearDefaults={handleClearDefaults}
                  hasDefaults={hasSavedDefaults}
                />
              </div>

              <div className="desk-side">
                <FormField
                  control={form.control}
                  name="scenario"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <h2 id="scenario-title" className="section-title">
                        這是哪一種狀況
                      </h2>
                      <ScenarioPicker
                        value={field.value ?? ""}
                        onChange={(v) => {
                          field.onChange(v);
                          form.clearErrors("scenario");
                        }}
                        labelledBy="scenario-title"
                        disabled={isPending}
                      />
                      <FormMessage className="text-base" />
                    </FormItem>
                  )}
                />

                <ToneAndLength
                  length={length}
                  onLengthChange={setLength}
                  tone={tone}
                  onToneChange={setTone}
                />

                <div className="send">
                  {needsLogin ? (
                    <GoogleSignInButton
                      size="lg"
                      onClick={() => void handleSignIn()}
                      signingIn={signingIn}
                    />
                  ) : (
                    <Button
                      type="submit"
                      disabled={isPending || authLoading}
                      className="btn-sun"
                    >
                      {isPending ? (
                        <Loader2 className="animate-spin" aria-hidden />
                      ) : (
                        <Feather aria-hidden />
                      )}
                      {isPending ? "正在寫" : "幫我寫回覆"}
                    </Button>
                  )}

                  {/* Cloudflare Turnstile：保護 Gemini API quota 不被腳本攻擊耗用；登入後才需要 */}
                  {TURNSTILE_SITE_KEY && authUser && (
                    <TurnstileWidget
                      ref={turnstileRef}
                      siteKey={TURNSTILE_SITE_KEY}
                      theme="light"
                      onVerify={(token) => setTurnstileToken(token)}
                      onExpire={() => setTurnstileToken("")}
                      onError={() => setTurnstileToken("")}
                    />
                  )}

                  <div className="text-base leading-relaxed text-muted-foreground">
                    <p>
                      {needsLogin
                        ? "登入後就能寫回覆，任何 Google 帳號都可以，不會讀取你的信件或檔案"
                        : `每人每天可以寫 ${DAILY_LIMIT} 次，調整回覆也算 1 次，半夜 12 點重新計算`}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <a
                        href={skillShareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleOpenSkillShare}
                        className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-primary underline decoration-1 underline-offset-4"
                      >
                        🚀 一鍵加入 Gemini 技能（免下載）
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleCopySkillLink()}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-primary/25 bg-card px-2.5 py-0.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary/70"
                      >
                        {skillLinkCopied ? "✅ 已複製連結" : "📋 複製分享連結"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </Form>

          {/* === 信紙：小紙條 → 等待 → 寫好的回覆 === */}
          <section ref={letterRef} className="letter" aria-labelledby="letter-title">
            <h2 id="letter-title" className="section-title">
              {hasReply ? "寫好的回覆" : "回覆信紙"}
            </h2>

            {state?.error && !state.fieldErrors && !isPending && (
              <Alert variant="destructive" className="bg-white">
                <AlertTriangle className="h-5 w-5" />
                <AlertTitle className="text-base">
                  {state.quotaExceeded ? "今天的次數用完了" : "這次沒有寫成功"}
                </AlertTitle>
                <AlertDescription className="text-base">{state.error}</AlertDescription>
              </Alert>
            )}
            {quotaUsedUp && !isPending && <GeminiSkillBanner limit={DAILY_LIMIT} />}

            {hasReply ? (
              <GeneratedReplyCard
                reply={reply}
                original={letter?.original ?? reply}
                onChange={handleEditReply}
                onCopy={handleCopyReply}
                onRefine={handleRefine}
                isRefining={isPending}
                refineDisabled={!turnstileToken || !authUser}
                loginRequired={needsLogin}
                onLogin={() => void handleSignIn()}
                signingIn={signingIn}
              />
            ) : isPending ? (
              <LoadingCard progress={progress} />
            ) : (
              <TeacherNote scenario={scenarioValue} />
            )}
          </section>
        </div>

        {historyHydrated && (
          <HistoryShelf
            items={historyItems}
            onApply={handleApplyHistory}
            action={
              <HistoryPanel
                items={historyItems}
                max={historyMax}
                onApply={handleApplyHistory}
                onRemove={removeHistory}
                onClear={clearHistory}
                onCopy={(text) => void copyToClipboard(text)}
              />
            }
          />
        )}
      </div>

      {/* PII 個資警示 Dialog */}
      <AlertDialog
        open={piiDialog.open}
        onOpenChange={(open) => {
          if (!open) handlePiiCancel();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-accent">
              <AlertTriangle className="h-5 w-5" />
              裡面好像有個資
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-left">
                <p>訊息裡有下面這些個資，建議拿掉再送出：</p>
                <ul className="space-y-1.5">
                  {piiDialog.warnings.map((w) => (
                    <li
                      key={w.type}
                      className="rounded-lg bg-muted px-3 py-2 text-base"
                    >
                      <span className="font-semibold">{w.type}</span>
                      <span className="ml-2 text-muted-foreground">
                        {w.matches.map(maskPII).join("、")}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-muted-foreground">
                  訊息會送到 Google Gemini 處理，個資也會一起送出，寫回覆用不到的話先拿掉比較安心
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handlePiiCancel}>
              回去修改
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handlePiiConfirm}
              className="bg-primary hover:bg-primary/90"
            >
              確認過了，繼續送出
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
