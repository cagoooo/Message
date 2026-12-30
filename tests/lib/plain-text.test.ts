import { describe, expect, it } from "vitest";
import { toPlainText } from "@/lib/plain-text";

describe("toPlainText", () => {
  it("粗體、斜體、標題、清單都變成可以直接貼到 LINE 的文字", () => {
    expect(
      toPlainText(
        "## 今天的情況\n\n**家長您好**，孩子*右膝*有擦傷\n\n* 已經**清洗傷口**\n- 有冰敷\n1. 明天再觀察\n\n---\n\n__陳老師__ 敬上",
      ),
    ).toBe(
      "今天的情況\n\n家長您好，孩子右膝有擦傷\n\n・已經清洗傷口\n・有冰敷\n1. 明天再觀察\n\n陳老師 敬上",
    );
  });

  it("清單開頭就是粗體時不會搞混，縮排保留", () => {
    expect(toPlainText("*   **學校**：會留意\n    *   **家裡**：多休息")).toBe(
      "・學校：會留意\n    ・家裡：多休息",
    );
  });

  it("連結留下網址，引用、程式碼記號和跳脫字元拿掉", () => {
    expect(
      toPlainText("> 請看[學校網站](https://example.com/a_b_c)\n`2 樓`\\*健康中心\\*"),
    ).toBe("請看學校網站（https://example.com/a_b_c）\n2 樓*健康中心*");
  });

  it("不是排版記號的符號原樣留著", () => {
    const text = "分數 5*3*2 = 30，檔名 a_b_c.pdf\n簽名：____________\n電話#123，天氣 -3 度\n**注意";
    expect(toPlainText(text)).toBe(text);
  });

  it("一般文字、換行和空字串不受影響", () => {
    expect(toPlainText("您好\n\n謝謝")).toBe("您好\n\n謝謝");
    expect(toPlainText("您好\r\n\r\n\r\n\r\n謝謝  ")).toBe("您好\n\n謝謝");
    expect(toPlainText("")).toBe("");
  });
});
