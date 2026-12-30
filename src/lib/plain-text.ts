/**
 * 把 AI 回覆的 Markdown 轉成可以直接貼到 LINE 的純文字。
 * LINE、簡訊、聯絡簿都不認得 Markdown，不轉的話家長會看到 **這種星號**
 *
 * 只拿掉「成對」的記號：填空的底線、5*3*2 這類算式要原樣留著
 * （不用 lookbehind，舊款 iPad 的 Safari 看不懂）
 */
export function toPlainText(markdown: string): string {
  return markdown
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map(plainLine)
    .filter((line): line is string => line !== null)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// \* 這種跳脫字元要照原樣顯示：先換成用不到的字元躲起來，最後再換回來
const HIDE = 0xe000;
const hideEscaped = (s: string) =>
  s.replace(/\\([\\*_#>`~\-+.[\]()])/g, (_, c: string) => String.fromCharCode(HIDE + c.charCodeAt(0)));
const showEscaped = (s: string) =>
  s.replace(/[\ue000-\ue07f]/g, (c) => String.fromCharCode(c.charCodeAt(0) - HIDE));

function plainLine(raw: string): string | null {
  if (/^\s*```/.test(raw)) return null;
  if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(raw)) return ""; // 分隔線

  const line = hideEscaped(raw)
    .replace(/^(\s*>)+\s?/, "") // 引用
    .replace(/^\s*#{1,6}\s+(.*?)\s*#*\s*$/, "$1") // 標題
    .replace(/^(\s*)[-*+]\s+/, "$1・"); // 項目符號

  const text = line
    .replace(/!\[([^\]]*)\]\([^)\s]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text: string, url: string) =>
      text === url ? url : `${text}（${url}）`,
    )
    .replace(/\*\*([^\s*](?:.*?[^\s*])?)\*\*/g, "$1")
    .replace(/__([^\s_](?:.*?[^\s_])?)__/g, "$1")
    .replace(/~~([^\s~](?:.*?[^\s~])?)~~/g, "$1")
    .replace(/(^|[^\w*])\*([^\s*](?:[^*]*[^\s*])?)\*(?![\w*])/g, "$1$2")
    .replace(/(^|[^\w])_([^\s_](?:[^_]*[^\s_])?)_(?!\w)/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\\?\s*$/, "");
  return showEscaped(text);
}
