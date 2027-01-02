/**
 * 教師回覆小幫手 Gemini 技能單一來源常數（純資料模組，Server / Client 元件與測試皆可安全匯入）
 */

export const GEMINI_SKILL_PREFIX = "https://gemini.google.com/customize/skills/";

/** 官方一鍵分享超連結（免下載、免上傳、10 秒直接加入成老師自己的 Gemini 技能） */
export const GEMINI_SKILL_SHARE_URL =
  "https://gemini.google.com/customize/skills/d/1Oervgz90YsvHy4nuzpU2fdTIiMcVkmxD?usp=sharing";

/** 配套說明與免額度指令組裝頁（#149） */
export const GEMINI_SKILL_GUIDE_URL = "https://cagoooo.github.io/message-skill/";

/** 向下相容別名：指向官方一鍵分享超連結 */
export const GEMINI_SKILL_URL = GEMINI_SKILL_SHARE_URL;

export const GEMINI_SKILL_TOAST_TITLE = "已開啟 Gemini 技能分享頁";
export const GEMINI_SKILL_TOAST_DESCRIPTION =
  "確認右上角 Google 帳號 → 按「加入／複製到我的技能」→ 開新對話（先別開 Canvas）打 @ 就能呼叫";

/** 網址白名單：僅允許 Gemini 官方技能分享前綴，防止外部注入 */
export function safeSkillUrl(url: string): string {
  return url.startsWith(GEMINI_SKILL_PREFIX) ? url : GEMINI_SKILL_SHARE_URL;
}
