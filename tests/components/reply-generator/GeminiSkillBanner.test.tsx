import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  GEMINI_SKILL_GUIDE_URL,
  GEMINI_SKILL_SHARE_URL,
  GEMINI_SKILL_URL,
  GeminiSkillBanner,
  safeSkillUrl,
} from "@/components/reply-generator/GeminiSkillBanner";

const EXPECTED_SHARE_URL =
  "https://gemini.google.com/customize/skills/d/1Oervgz90YsvHy4nuzpU2fdTIiMcVkmxD?usp=sharing";

const writeText = vi.fn();

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
});

describe("GeminiSkillBanner 與一鍵分享超連結常數", () => {
  it("鎖定單一來源常數與白名單檢查", () => {
    expect(GEMINI_SKILL_SHARE_URL).toBe(EXPECTED_SHARE_URL);
    expect(GEMINI_SKILL_URL).toBe(EXPECTED_SHARE_URL);
    expect(GEMINI_SKILL_GUIDE_URL).toBe("https://cagoooo.github.io/message-skill/");

    expect(safeSkillUrl(EXPECTED_SHARE_URL)).toBe(EXPECTED_SHARE_URL);
    expect(safeSkillUrl("https://evil.example/phish")).toBe(EXPECTED_SHARE_URL);
    expect(safeSkillUrl("javascript:alert(1)")).toBe(EXPECTED_SHARE_URL);
  });

  it("顯示每日額度用完引導、一鍵分享直跳連結與複製分享連結按鈕", async () => {
    render(<GeminiSkillBanner limit={3} />);

    expect(screen.getByText(/今天的 3 次額度已用完/)).toBeInTheDocument();
    expect(screen.getByText(/免下載、免上傳、免申請金鑰/)).toBeInTheDocument();

    const shareLink = screen.getByRole("link", { name: /一鍵加入 Gemini 技能/ });
    expect(shareLink).toHaveAttribute("href", EXPECTED_SHARE_URL);
    expect(shareLink).toHaveAttribute("target", "_blank");
    expect(shareLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(shareLink).not.toHaveAttribute("download");

    // 點擊分享連結後顯示三步操作提示
    fireEvent.click(shareLink);
    expect(screen.getByRole("status")).toHaveTextContent(/確認右上角/);
    expect(screen.getByRole("status")).toHaveTextContent(/加入／複製到我的技能/);

    // 點擊複製分享連結按鈕
    const copyBtn = screen.getByRole("button", { name: /複製分享連結/ });
    fireEvent.click(copyBtn);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(EXPECTED_SHARE_URL));
    expect(await screen.findByText("已複製連結")).toBeInTheDocument();

    // 配套說明頁連結
    const guideLink = screen.getByRole("link", { name: /使用說明與免安裝替代法/ });
    expect(guideLink).toHaveAttribute("href", GEMINI_SKILL_GUIDE_URL);
  });

  it("全站前後端文案與結構化資料禁用舊下載流程字樣與錯字", () => {
    const root = process.cwd();
    const filesToCheck = [
      "src/lib/gemini-skill.ts",
      "src/components/reply-generator/GeminiSkillBanner.tsx",
      "src/components/ReplyGeneratorForm.tsx",
      "src/components/SiteFooter.tsx",
      "src/app/page.tsx",
      "src/app/layout.tsx",
      "public/llms.txt",
    ];
    const forbidden = [
      'download="SKILL.md"',
      'download="message-skill.zip"',
      "下載 Gemini 技能檔",
      "下載 SKILL.md",
      "下載 #149",
      "建立 ▾",
      "SKILL.md 技能包",
      "新明",
    ];

    for (const rel of filesToCheck) {
      const content = readFileSync(resolve(root, rel), "utf8");
      for (const word of forbidden) {
        expect(content, `${rel} 不應包含禁用字樣：${word}`).not.toContain(word);
      }
      // 確保不用 window.open 開啟 Gemini 技能頁
      expect(content, `${rel} 不應使用 window.open 開啟技能頁`).not.toMatch(
        /window\.open\([^)]*customize\/skills/,
      );
    }

    // 確保 llms.txt 也同步包含目標分享連結
    expect(readFileSync(resolve(root, "public/llms.txt"), "utf8")).toContain(EXPECTED_SHARE_URL);
  });
});
