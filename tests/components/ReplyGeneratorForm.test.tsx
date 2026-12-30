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
  const { forwardRef, useEffect } = await import("react");
  return {
    TurnstileWidget: forwardRef(function Fake({ onVerify }: { onVerify: (t: string) => void }, _ref) {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      useEffect(() => onVerify("test-token"), []);
      return <div data-testid="turnstile" />;
    }),
  };
});

beforeEach(() => {
  localStorage.clear();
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
    expect(screen.getByText(/今天還有 2 次/)).toBeInTheDocument();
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
