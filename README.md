# 🎓 教師回應訊息建議小幫手

> 為親師溝通提供 AI 輔助回覆建議的 Web App
> **設計：桃園市石門國小資訊組 [阿凱老師](https://cagoooo.github.io/Akai/)**

[![Deploy Status](https://github.com/cagoooo/Message/actions/workflows/deploy.yml/badge.svg)](https://github.com/cagoooo/Message/actions/workflows/deploy.yml)
![Next.js](https://img.shields.io/badge/Next.js-15.5-black?logo=next.js)
![Firebase](https://img.shields.io/badge/Firebase-Functions-orange?logo=firebase)
![Gemini](https://img.shields.io/badge/Gemini-2.5%20Flash--Lite-blue?logo=google)

> 📌 **目前版本：v1.3.0**（版本管理自 2026-09-06 起，依據 `package.json`）
>
> v1.3.0（2027-01-02）：Gemini 技能入口全面升級為官方一鍵分享超連結（免下載、免上傳、10 秒直接加入），新增複製分享連結鈕、點擊三步引導與回歸鎖定測試
>
> v1.2.1（2026-12-30）：AI 寫失敗時的 LINE 錯誤通知不再帶出家長訊息，只留情境和錯誤原因；README 的技術說明與後端部署指令改成現況
>
> v1.2.0（2026-12-30）：信紙可以直接改字；複製與傳到 LINE 改為純文字；修正只附截圖時不能調整、不會存進紀錄，以及從紀錄拿回來會清掉學校和老師
>
> v1.1.1（2026-12-30）：修正 Safari 第一次打開就跳出「有新版本可用」
>
> v1.1.0（2026-12-30）：全站版面重新設計：電腦版三欄滿版、字級放大、湖光山色主題、可跟著太陽呼吸 30 秒、手機與平板排版重做
>
> v1.0.2（2026-11-19）：AI 每人每天次數由 5 次下修為 3 次（台北時間午夜重置）
>
> v1.0.1（2026-11-17）：立即更新／自我修復只清除本工具的快取與註冊，不再影響同網域其他工具

---

## 🌐 線上 Demo

👉 **https://cagoooo.github.io/Message/**

---

## 🎯 功能簡介

老師三步驟取得家長訊息的同理心 AI 回覆稿：

1. **貼上家長訊息**，或附一張對話截圖
2. **選擇情境**（孩童受傷、嚴重衝突、家長正面回饋等 12 種），需要的話再調長度和語氣
3. **點「幫我寫回覆」** → AI 用繁中寫好回覆 → 在信紙上直接改字 → 一鍵複製（純文字，貼到 LINE 不會有星號）

---

## 🏗️ 架構（Serverless + 全部跑在 GitHub）

```
┌────────────────────────────────────┐
│  GitHub Pages (純靜態前端，免費)   │
│  Next.js 15 static export          │
└──────────────┬─────────────────────┘
               │ httpsCallable
               ▼
┌────────────────────────────────────┐
│  Firebase Cloud Functions v2       │
│  (asia-east1, Node 22, callable)   │
│  + Gemini 2.5 Flash-Lite           │
└──────────────┬─────────────────────┘
               │
       ┌───────┴────────┐
       ▼                ▼
┌───────────┐   ┌───────────────┐
│ Firestore │   │ Secret Manager│
│ (次數統計)│   │ GEMINI_API_KEY│
└───────────┘   └───────────────┘
```

### 為什麼這樣設計？

- **GitHub Pages**：免費、Code 與部署都在 GitHub 一條鞭管理
- **Firebase Functions**：保護 `GEMINI_API_KEY`，不會洩漏到瀏覽器
- **靜態前端**：CDN 加速、無 SSR 成本、不會被 vendor lock-in

---

## 🚀 快速開始（本機開發）

### 1. 取得程式碼

```bash
git clone https://github.com/cagoooo/Message.git
cd Message
npm install
cd functions && npm install && cd ..
```

### 2. 設定環境變數

```bash
cp .env.local.example .env.local
# 編輯 .env.local，填入 Firebase Web SDK 設定
# (取得方式：firebase apps:sdkconfig WEB <appId>)
```

### 3. 啟動

```bash
# 前端 (Next.js dev server)
npm run dev
# 開 http://localhost:9002

# 改 functions 後本地測試（emulator）
firebase emulators:start --only functions
```

> 完整使用說明請看 [docs/USAGE.md](docs/USAGE.md)

---

## 📦 部署流程

### 前端（自動）
推到 `main` branch → GitHub Actions 自動 build → GitHub Pages 自動上線。
**Secret 已設好**，零手動操作。

### Functions（手動）
```bash
npm --prefix functions ci
firebase deploy --only functions:generateParentReply,functions:getStats \
  --project=teachers-ai-assistant-g4iph \
  --account=ipad@mail2.smes.tyc.edu.tw
```

> ⚠️ 這個 Firebase 專案和 coolclass 共用，**一定要點名函式**，不要用不點名的 `--only functions` 或 `--force`，否則可能刪掉 coolclass 的函式

> 完整部署指南請看 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

---

## 📚 文件

| 文件 | 內容 |
|---|---|
| [docs/USAGE.md](docs/USAGE.md) | 使用說明、常見問題（早期版本寫的，技術細節以本 README 和程式碼為準） |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | 三條部署路線比較與步驟（早期版本寫的，後端部署以上面的指令為準） |
| [docs/IMPROVEMENTS.md](docs/IMPROVEMENTS.md) | 後續優化改良建議（25 項，分 P0-P3 優先級） |
| [docs/blueprint.md](docs/blueprint.md) | 原始 App 設計藍圖 |

---

## 🧱 技術棧

| 層級 | 技術 |
|---|---|
| **前端** | Next.js 15.5 (App Router, static export) ・ React 18 ・ TypeScript ・ Tailwind ・ shadcn/ui |
| **AI** | Google Gen AI SDK（`@google/genai`）・ 預設 `gemini-2.5-flash-lite`（可用 `GEMINI_MODEL` 覆寫） |
| **後端** | Firebase Cloud Functions v2 (Node 22, asia-east1) |
| **資料庫** | Firestore (Native mode, asia-east1) |
| **密鑰管理** | GCP Secret Manager |
| **部署** | GitHub Pages (前端) ・ Firebase (Functions) |
| **CI/CD** | GitHub Actions |

---

## 🔐 安全要點

- ✅ `GEMINI_API_KEY` 透過 Secret Manager 注入 Function，**不寫在程式碼或前端**
- ✅ Firebase Web API Key 設定 HTTP referrer 限制（只允許 `cagoooo.github.io/Message/*` 與 localhost）
- ✅ Cloud Function CORS 限制只接受 `cagoooo.github.io` 與 localhost 來源
- ✅ Firestore 預設 deny-all rules（前端不直接讀寫；後端只存每日次數與使用統計，不存家長訊息）
- ✅ Functions Artifact Registry 1 天清理政策，避免容器映像費用累積
- ✅ 要用 Google 帳號登入，每人每天 3 次（台北時間午夜重置）
- ✅ Cloudflare Turnstile 人機驗證，防腳本攻擊
- ✅ LINE 錯誤通知與 Google Chat 使用通知都不帶家長訊息

---

## 💰 預期費用

| 服務 | 免費額度 | 學校用量 | 月費 |
|---|---|---|---|
| GitHub Pages | 100GB 流量 | < 1GB | $0 |
| Firebase Functions v2 | 200 萬次/月 | < 1 萬次 | $0 |
| Firestore | 1GB 儲存 + 5 萬讀/天 | 個人用量 | $0 |
| Gemini API（`gemini-2.5-flash-lite`） | 不走免費層，每百萬 token：輸入 US$0.10、輸出 US$0.40 | 近 30 天 73 次 | 估計不到 US$0.1 |
| Cloud Storage (容器) | 5GB + 1 天清理政策 | 幾 MB | $0 |

**預算警示**：這個 Firebase 專案每月設 NT$50，用到 50%、90%、100% 會通知；Gemini 費用算在金鑰所屬的另一個專案，那邊另設預算警示

> Gemini 額度說明（2026-12-30 查證）
>
> - 目前的金鑰屬於付費方案，沒有每日免費次數，用多少算多少，再用「每人每天 3 次」控制用量
> - 費用是用 [Google 官方價格](https://ai.google.dev/gemini-api/docs/pricing)和實際用量估算的，不是帳單金額
> - 如果自己架一份並改用免費層，`gemini-2.5-flash-lite` 查到的上限是每天 20 次、每分鐘 10 次，`gemini-3.5-flash-lite` 是每天 500 次、每分鐘 15 次，都是整個專案共用；Google 會調整，請以 [AI Studio 額度頁](https://aistudio.google.com/rate-limit)為準
> - 依 Google 說明，免費層的內容會用來改善產品，付費方案不會；家長訊息可能有個資，不建議改用免費層
> - `gemini-2.5-flash-lite` 只開放給用過 Gemini 2.5 系列的專案，新專案請用 `GEMINI_MODEL` 改成 `gemini-3.5-flash-lite`

---

## 📜 授權與致謝

© 2025 桃園市石門國小資訊組

**Made with ❤️ by [阿凱老師](https://cagoooo.github.io/Akai/)**

---

<!-- BEGIN:PROJECT_GUIDE -->
## 專案導覽

教師回應訊息建議小幫手Pro版

- 專案定位：教育科技／教學支援專案
- Repository：`cagoooo/Message`
- 可見性：公開
- 主要技術：TypeScript、React、Next.js、Firebase、Tailwind CSS
- 線上入口：<https://cagoooo.github.io/Message/>

### 可以怎麼應用

- 教師備課、課堂示範與學生自主練習
- 依年級、領域或校本課程替換內容，建立可重複使用的教學版本
- 作為教育科技活動、學習成效觀察或 AI 輔助教學的原型

這些是依目前專案定位整理的延伸方向，不代表所有情境都已內建完成；實作前請先確認現有功能與資料格式。

### 技術與專案結構

- `README.md`
- `docs`
- `firebase.json`
- `functions`
- `package.json`
- `public`
- `scripts`
- `src`

檔案結構會隨版本演進；若本節與程式碼不一致，以目前預設分支的原始碼為準。

### 本機執行

```bash
npm install
# dev
npm run dev
# start
npm run start
# build
npm run build
# test
npm run test
# lint
npm run lint
```
請以 `package.json` 的 `scripts` 為準；若專案需要雲端服務，請先建立自己的環境變數與測試專案。

### 給 AI Agent 的接手指南

1. 先閱讀本 README、`AGENTS.md`（若有）、套件腳本與部署設定。
2. 先辨識教材、題庫、提示詞或設定資料的單一來源，避免只改畫面上的副本。
3. 調整內容時維持適齡、可讀性、無障礙與個資保護。
4. 修改後驗證教師操作流程、學生操作流程，以及桌機、平板、手機的可用性。
5. 不要捏造尚未存在的功能；README 與實作有落差時，應同時更新文件。
6. 提交前只納入本次任務檔案，並記錄實際執行過的驗證。

### 安全與資料注意事項

- 不要提交 `.env`、服務帳號、API 金鑰、token、學生個資或正式環境匯出資料。
- 使用 Firebase、Supabase、Google API 或其他雲端服務時，請建立自己的測試專案並套用最小權限。
- 若要公開衍生作品，請先確認程式碼、圖片、音訊、字型與教材內容的授權。

### 貢獻與客製化

歡迎依教學現場、活動或工作流程需求進行 fork／客製化。建議在變更說明中交代使用情境、主要修改、測試方式，以及是否影響資料格式或部署設定。
<!-- END:PROJECT_GUIDE -->

<!-- akai-edu-tools:backlink -->

---

## 🔗 阿凱老師教育工具集

這個專案是[阿凱老師教育工具集](https://cagoooo.github.io/Akai/)的 **#89 教師回覆小幫手 Pro版**，由桃園市龍潭區石門國民小學阿凱老師開發。

- 工具介紹頁：[https://cagoooo.github.io/Akai/tool/89/](https://cagoooo.github.io/Akai/tool/89/)
- 線上使用：[https://cagoooo.github.io/Message/](https://cagoooo.github.io/Message/)
- 教學情境文章：[https://cagoooo.github.io/Akai/blog/teacher-reply-89-pro-parent-message/](https://cagoooo.github.io/Akai/blog/teacher-reply-89-pro-parent-message/)
- 全部工具（上百個教育工具與原始碼）：[https://cagoooo.github.io/Akai/](https://cagoooo.github.io/Akai/)

想改造成自己的版本？到上面的教學情境文章，按左下角「複製 AI 開發提示詞」，貼給 ChatGPT、Claude、Gemini 等 AI 助手，就能參考這份原始碼開始規劃。
