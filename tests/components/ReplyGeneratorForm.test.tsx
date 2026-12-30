import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReplyGeneratorForm } from "@/components/ReplyGeneratorForm";
import { SCENARIOS } from "@/components/reply-generator/constants";
import { SCENARIO_NOTES } from "@/components/reply-generator/scenario-notes";

const { generateReply, auth } = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "test-site-key";
  return {
    generateReply: vi.fn(),
    auth: { user: null as null | { displayName: string; email: string; photoURL: null } },
  };
});

vi.mock("@/lib/actions", () => ({ generateReply, DAILY_LIMIT: 3 }));
vi.mock("@/hooks/use-google-auth", () => ({
  useGoogleAuth: () => ({
    user: auth.user,
    loading: false,
    signingIn: false,
    signIn: vi.fn(),
    signOut: vi.fn(),
  }),
}));
vi.mock("@/components/reply-generator/TurnstileWidget", async () => {
  const { forwardRef, useEffect, useImperativeHandle } = await import("react");
  return {
    TurnstileWidget: forwardRef(function Fake({ onVerify }: { onVerify: (t: string) => void }, ref) {
      // 跟真的驗證框一樣：用過一次就要重新驗證，過一下子才給新的
      useImperativeHandle(ref, () => ({ reset: () => setTimeout(() => onVerify("test-token"), 0) }));
      // eslint-disable-next-line react-hooks/exhaustive-deps
      useEffect(() => onVerify("test-token"), []);
      return <div data-testid="turnstile" />;
    }),
  };
});

vi.mock("@/components/reply-generator/ImageUpload", () => ({
  ImageUpload: ({ onChange }: { onChange: (v: unknown) => void }) => (
    <button type="button" onClick={() => onChange({ dataUrl: "data:image/png;base64,AAAA" })}>
      附上截圖
    </button>
  ),
}));

const writeText = vi.fn();

async function press(name: string) {
  await waitFor(() => expect(screen.getByRole("button", { name })).toBeEnabled());
  fireEvent.click(screen.getByRole("button", { name }));
}
const letter = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: /回覆內容/ });
const saved = () => JSON.parse(localStorage.getItem("teachers-ai-history-v1") ?? "[]");

beforeEach(() => {
  localStorage.clear();
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  generateReply.mockReset();
  auth.user = { displayName: "測試老師", email: "teacher@example.com", photoURL: null };
  Element.prototype.scrollIntoView = vi.fn();
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

describe("情境資料", () => {
  it("每種情境都有自己的小紙條，格子上的短名稱不超過 5 個字", () => {
    expect(SCENARIOS).toHaveLength(12);
    for (const s of SCENARIOS) {
      expect(SCENARIO_NOTES[s.value], s.value).toBeDefined();
      expect(SCENARIO_NOTES[s.value].points).toHaveLength(3);
      expect(s.shortLabel.length, s.shortLabel).toBeLessThanOrEqual(5);
    }
  });
});

describe("ReplyGeneratorForm", () => {
  it("還沒登入時請老師先登入，也不顯示人機驗證", () => {
    auth.user = null;
    render(<ReplyGeneratorForm />);
    expect(screen.getByRole("button", { name: "使用 Google 帳號登入" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "幫我寫回覆" })).not.toBeInTheDocument();
    expect(screen.queryByTestId("turnstile")).not.toBeInTheDocument();
  });

  it("貼訊息、選狀況、送出後，回覆寫在信紙上並存進最近紀錄", async () => {
    generateReply.mockResolvedValue({ reply: "家長您好，孩子今天在學校一切平安", remaining: 2 });
    render(<ReplyGeneratorForm />);

    fireEvent.change(screen.getByLabelText("家長說了什麼"), {
      target: { value: "請問孩子今天在學校還好嗎" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "孩童受傷" }));
    expect(screen.getByText(SCENARIO_NOTES["Child Injury"].points[0])).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "幫我寫回覆" }));

    expect(await screen.findByRole("button", { name: "複製回覆" })).toBeInTheDocument();
    expect(generateReply).toHaveBeenCalledTimes(1);
    expect(generateReply.mock.calls[0][0]).toMatchObject({
      scenario: "Child Injury",
      turnstileToken: "test-token",
      parentMessage: expect.stringContaining("請問孩子今天在學校還好嗎"),
    });
    await waitFor(() => expect(screen.getByText("最近寫過的回覆")).toBeInTheDocument());
    expect(screen.getByText(/還有 2 次/)).toBeInTheDocument();
  });

  it("沒選狀況就送出，會提醒而且不會花掉次數", async () => {
    render(<ReplyGeneratorForm />);
    fireEvent.change(screen.getByLabelText("家長說了什麼"), {
      target: { value: "請問孩子今天在學校還好嗎" },
    });
    fireEvent.click(screen.getByRole("button", { name: "幫我寫回覆" }));
    expect(await screen.findByText("請選一個最接近的狀況")).toBeInTheDocument();
    expect(generateReply).not.toHaveBeenCalled();
  });
});

describe("信紙", () => {
  async function writeOne(reply: string) {
    generateReply.mockResolvedValue({ reply, remaining: 2 });
    render(<ReplyGeneratorForm />);
    fireEvent.change(screen.getByLabelText("家長說了什麼"), {
      target: { value: "請問孩子今天在學校還好嗎" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "孩童受傷" }));
    await press("幫我寫回覆");
    await waitFor(() => expect(letter()).toBeInTheDocument());
  }

  it("信紙和複製出來的都是純文字，不會有星號", async () => {
    await writeOne("**家長您好**\n\n* 已經*冰敷*");
    expect(letter().value).toBe("家長您好\n\n・已經冰敷");
    await press("複製回覆");
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("家長您好\n\n・已經冰敷"));
  });

  it("直接改字：複製、再調整、最近紀錄都用改過的版本，也能還原", async () => {
    await writeOne("家長您好");
    fireEvent.change(letter(), { target: { value: "媽媽您好" } });
    expect(saved()).toHaveLength(1);
    expect(saved()[0].reply).toBe("媽媽您好");

    await press("複製回覆");
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("媽媽您好"));

    generateReply.mockResolvedValue({ reply: "媽媽您好，辛苦了", remaining: 1 });
    await press("再溫和一點");
    await waitFor(() => expect(letter().value).toBe("媽媽您好，辛苦了"));
    expect(generateReply.mock.calls[1][0].previousReply).toBe("媽媽您好");
    expect(saved().map((h: { reply: string }) => h.reply)).toEqual(["媽媽您好，辛苦了", "媽媽您好"]);

    fireEvent.change(letter(), { target: { value: "改壞了" } });
    await press("還原");
    expect(letter().value).toBe("媽媽您好，辛苦了");
    expect(screen.queryByRole("button", { name: "還原" })).not.toBeInTheDocument();
  });

  it("整張刪光時信紙還在，不能複製空白，紀錄保留上一版，也還原得回來", async () => {
    await writeOne("家長您好");
    fireEvent.change(letter(), { target: { value: "" } });
    expect(letter()).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "複製回覆" })).toBeDisabled();
    expect(saved()[0].reply).toBe("家長您好");
    await press("還原");
    expect(letter().value).toBe("家長您好");
  });

  it("只附截圖、沒打字，也能調整並存進紀錄", async () => {
    generateReply.mockResolvedValue({ reply: "家長您好", remaining: 2 });
    render(<ReplyGeneratorForm />);
    fireEvent.click(screen.getByRole("button", { name: "附上截圖" }));
    fireEvent.click(screen.getByRole("radio", { name: "孩童受傷" }));
    await press("幫我寫回覆");
    await waitFor(() => expect(letter().value).toBe("家長您好"));
    expect(saved()).toHaveLength(1);

    generateReply.mockResolvedValue({ reply: "家長您好，辛苦了", remaining: 1 });
    await press("再溫和一點");
    await waitFor(() => expect(letter().value).toBe("家長您好，辛苦了"));
    expect(generateReply.mock.calls[1][0].parentMessage).toContain("只附了對話截圖");
  });

  it("從最近紀錄拿回來，學校和老師還在；舊紀錄的星號也會清掉", async () => {
    localStorage.setItem(
      "teachers-ai-defaults-v1",
      JSON.stringify({ schoolName: "測試國小", teacherName: "測試老師" }),
    );
    localStorage.setItem(
      "teachers-ai-history-v1",
      JSON.stringify([
        { id: "1", ts: 1, scenario: "Child Injury", scenarioLabel: "孩童受傷", parentMessage: "舊的訊息", reply: "**舊的**回覆" },
      ]),
    );
    generateReply.mockResolvedValue({ reply: "新的回覆", remaining: 1 });
    render(<ReplyGeneratorForm />);
    fireEvent.click((await screen.findByText("舊的回覆")).closest("button")!);
    expect(letter().value).toBe("舊的回覆");
    await press("再溫和一點");
    await waitFor(() => expect(generateReply).toHaveBeenCalled());
    expect(generateReply.mock.calls[0][0]).toMatchObject({
      parentMessage: expect.stringContaining("舊的訊息"),
      previousReply: "舊的回覆",
      schoolName: "測試國小",
      teacherName: "測試老師",
    });
  });
});
