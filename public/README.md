# public/ 資料夾說明

這裡的檔案會原封不動放到網站根目錄

| 檔案 | 用途 | 怎麼重做 |
|---|---|---|
| `og-image.png` | LINE／Facebook 分享時的預覽圖（1200×630） | 改 `scripts/og-image.html`，執行 `npm run gen:og` |
| `favicon.svg`、`favicon.ico`、`icon-*.png`、`apple-touch-icon.png` | 分頁與手機桌面圖示 | 改 `scripts/generate-favicon.mjs`，執行 `npm run gen:favicon` |
| `manifest.json` | 安裝到手機桌面的設定 | 直接編輯 |
| `sw.template.js` | 離線與更新通知，建置時會產生 `sw.js` | 直接編輯 |

分享圖換過之後，LINE 和 Facebook 會先顯示舊圖一陣子，可以用 [Sharing Debugger](https://developers.facebook.com/tools/debug/) 重新抓取
