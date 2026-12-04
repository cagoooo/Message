import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  GEMINI_SKILL_URL,
  GeminiSkillBanner,
} from "@/components/reply-generator/GeminiSkillBanner";

describe("GeminiSkillBanner", () => {
  it("顯示每日額度用完引導並連往 message-skill 網站", () => {
    render(<GeminiSkillBanner limit={3} />);

    const link = screen.getByRole("link", { name: /今天的 3 次額度已用完/ });
    expect(link).toHaveAttribute("href", GEMINI_SKILL_URL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByText(/SKILL\.md 技能包/)).toBeInTheDocument();
  });
});
