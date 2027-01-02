import { ReplyGeneratorForm } from "@/components/ReplyGeneratorForm";
import { GEMINI_SKILL_GUIDE_URL, GEMINI_SKILL_SHARE_URL } from "@/lib/gemini-skill";

const PAGE_FAQS = [
  {
    q: "教師回覆小幫手 Pro 版適合處理哪些親師溝通狀況？",
    a: "內建 12 種常見狀況：孩童受傷、嚴重衝突、不理性訊息、學業問題、行為問題、正面回饋、要求會面、缺交作業、活動詢問、健康問題、一般詢問與其他，幼兒園到高中導師、科任與行政同仁都能使用。",
  },
  {
    q: "一定要手動把家長訊息全部打字進去嗎？",
    a: "不用，可以直接貼上文字、用自己的話描述狀況，或直接上傳對話截圖，並自由切換回覆長度（簡短／標準／詳細）與 5 段語氣。",
  },
  {
    q: "產出的回覆可以直接改字嗎？貼到 LINE 會不會跑出星號亂碼？",
    a: "點選右側回覆信紙就能直接修改文字、改壞了也能還原；按「複製回覆」或「傳到 LINE」都會輸出乾淨純文字，不會夾帶 Markdown 星號。",
  },
  {
    q: "免費嗎？想在自己的 Gemini 帳號不限次數練習怎麼辦？",
    a: "登入後可使用站內每日免費次數；如果想在自己的 Gemini 帳號長期不限次數使用，可直接點頁面或頁尾的「🚀 一鍵加入 Gemini 技能」官方分享連結加入，免下載也免上傳，10 秒即可開始用。",
  },
  {
    q: "貼上家長訊息或截圖時，個資要注意什麼？",
    a: "請先遮蔽或拿掉學生真實姓名、電話與敏感家庭隱私再送出；寫過的回覆紀錄只留在這台裝置的瀏覽器，最後寄出前一律由老師本人確認。",
  },
];

export default function Home() {
  return (
    <main className="relative flex-grow">
      <ReplyGeneratorForm />
      <section
        aria-labelledby="teacher-reply-faq-title"
        className="shell pb-12 pt-4"
      >
        <div className="rounded-2xl border border-border/70 bg-card/85 p-6 shadow-sm">
          <h2
            id="teacher-reply-faq-title"
            className="font-letter text-xl font-bold text-foreground"
          >
            親師溝通與常見問題（FAQ）
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            專為幼兒園到高中導師、科任與行政同仁打造的親師回覆草稿工具，先深呼吸 30 秒，再把 AI 草稿改寫成自己的語氣。
          </p>
          <div className="mt-4 divide-y divide-border/60">
            {PAGE_FAQS.map((item) => (
              <details key={item.q} open className="py-3">
                <summary className="cursor-pointer text-base font-semibold text-foreground">
                  {item.q}
                </summary>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
          <nav
            aria-label="延伸閱讀"
            className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-border/60 pt-3 text-sm font-semibold text-primary"
          >
            <a
              href="https://cagoooo.github.io/Akai/blog/teacher-reply-89-pro-parent-message/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              閱讀完整親師回覆使用教學
            </a>
            <a
              href="https://cagoooo.github.io/Akai/tool/89/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              #89 工具介紹頁
            </a>
            <a
              href={GEMINI_SKILL_SHARE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              🚀 一鍵加入 Gemini 技能
            </a>
            <a
              href={GEMINI_SKILL_GUIDE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              Gemini 技能說明與免安裝版（#149）
            </a>
            <a
              href="https://cagoooo.github.io/Akai/term-end/#family"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              親師溝通檢查表
            </a>
          </nav>
        </div>
      </section>
    </main>
  );
}
