import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FloatingAdButton } from "@/components/FloatingAdButton";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("FloatingAdButton", () => {
  it("預設收合為單一推薦工具小按鈕，點擊後才展開兩個工具連結", () => {
    render(<FloatingAdButton />);

    const toggle = screen.getByRole("button", { name: "展開推薦工具" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: /創建專屬助手/ })).not.toBeInTheDocument();

    fireEvent.click(toggle);

    expect(screen.getByRole("button", { name: "收合推薦工具" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("link", { name: /創建專屬助手/ })).toHaveAttribute(
      "href",
      "https://document-ai-companion-ipad4.replit.app",
    );
    expect(screen.getByRole("link", { name: /點『石』成金/ })).toHaveAttribute(
      "href",
      "https://line.me/R/ti/p/@733oiboa?oat_content=url&ts=05120012",
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("button", { name: "展開推薦工具" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});
