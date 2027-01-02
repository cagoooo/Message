import { Laptop, PenLine, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/scene/BrandMark";
import { SupportBoba } from "@/components/SupportBoba";
import { GEMINI_SKILL_GUIDE_URL, GEMINI_SKILL_SHARE_URL } from "@/lib/gemini-skill";

const POINTS = [
  {
    icon: ShieldCheck,
    title: "先替孩子保密",
    text: "訊息會送到 Google Gemini 寫成草稿，姓名和電話請先拿掉",
  },
  {
    icon: Laptop,
    title: "紀錄只留在這台裝置",
    text: "寫過的回覆不會上傳，清除瀏覽器資料就會一起清空",
  },
  {
    icon: PenLine,
    title: "最後由老師決定",
    text: "小幫手只負責起草，傳出去之前請再看一遍",
  },
];

const LINKS = [
  { href: GEMINI_SKILL_SHARE_URL, label: "🚀 一鍵加入 Gemini 技能" },
  { href: GEMINI_SKILL_GUIDE_URL, label: "技能說明與免安裝版" },
  { href: "https://cagoooo.github.io/Akai/", label: "更多教學小工具" },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="flex items-start gap-4">
          <BrandMark className="h-14 w-14 shrink-0" />
          <div>
            <p className="font-letter text-2xl font-bold text-foreground">教師回覆小幫手</p>
            <p className="mt-1 text-base leading-relaxed text-muted-foreground">
              陪老師把難回的訊息，好好說清楚
            </p>
            <nav aria-label="相關連結" className="mt-3 flex flex-wrap gap-2.5">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-link"
                >
                  {l.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        <ul className="footer-points">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon className="mt-0.5 h-6 w-6 shrink-0 text-primary" aria-hidden />
              <div>
                <p className="text-base font-semibold text-foreground">{title}</p>
                <p className="mt-0.5 text-base leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>

        <SupportBoba />
      </div>

      <div className="shell footer-bottom">
        <p>
          Made with <span aria-label="愛心">❤️</span> by{" "}
          <a
            href="https://cagoooo.github.io/Akai/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-author"
          >
            阿凱老師
          </a>
        </p>
        <p>桃園市龍潭區石門國民小學 資訊組</p>
        <p className="version-tag">v{process.env.NEXT_PUBLIC_APP_VERSION}</p>
      </div>
    </footer>
  );
}
