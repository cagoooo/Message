import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FloatingAdButton } from '@/components/FloatingAdButton';
import { SiteFooter } from '@/components/SiteFooter';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';
import { InstallPrompt } from '@/components/InstallPrompt';
import { AdminAccessButton } from '@/components/AdminAccessButton';
import { INAPP_BROWSER_ESCAPE_SCRIPT } from '@/lib/inapp-browser-escape';
import { SKY_SCRIPT } from '@/lib/day-phase';

const siteTitle = "教師回覆小幫手 Pro版";
const siteDescription = "家長訊息不知道怎麼回？免費親師溝通 AI 草稿工具，內建 12 種親師狀況、貼文字或截圖、5 段語氣與長度自訂、信紙直接改字並複製乾淨純文字貼到 LINE。";
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://cagoooo.github.io/Message").replace(/\/+$/, "");
const canonicalUrl = `${siteUrl}/`;
// 必須與 next.config.ts 的 basePath 同步（GitHub Pages 部署在 /Message/ 子路徑）
const basePath = process.env.NODE_ENV === "production" ? "/Message" : "";
// 每次 build 變動的 hash，用來 cache-bust og:image / icon URL，
// 避免 LINE / FB 永遠顯示舊圖。
const buildId = (process.env.NEXT_PUBLIC_BUILD_VERSION || Date.now().toString(36)).slice(0, 10);
const siteImage = `${siteUrl}/og-image.png?v=${buildId}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: `%s | ${siteTitle}`,
  },
  description: siteDescription,
  keywords: [
    "教師",
    "教育",
    "家長溝通",
    "親師溝通",
    "AI 回覆",
    "小幫手",
    "Gemini",
    "桃園市石門國小",
  ],
  authors: [{ name: "阿凱老師", url: "https://cagoooo.github.io/Akai/" }],
  creator: "阿凱老師",
  publisher: "桃園市龍潭區石門國民小學",
  alternates: {
    canonical: canonicalUrl,
    languages: { "zh-TW": canonicalUrl },
  },
  manifest: `${basePath}/manifest.json`,
  applicationName: siteTitle,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: siteTitle,
  },
  icons: {
    icon: [
      { url: `${basePath}/favicon.svg`, type: "image/svg+xml" },
      { url: `${basePath}/favicon.ico`, sizes: "48x48" },
      { url: `${basePath}/icon-192.png`, sizes: "192x192", type: "image/png" },
      { url: `${basePath}/icon-512.png`, sizes: "512x512", type: "image/png" },
    ],
    apple: { url: `${basePath}/apple-touch-icon.png`, sizes: "180x180" },
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: siteTitle,
    images: [
      {
        url: siteImage,
        width: 1200,
        height: 630,
        alt: `${siteTitle} — ${siteDescription}`,
      },
    ],
    locale: "zh_Hant",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [siteImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#d9ebee", // 頁首天空的顏色
  // 本站只有淺色版；寫 "light dark" 會讓深色系統的捲軸與人機驗證變成黑色
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

const MESSAGE_FAQS = [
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

// JSON-LD 結構化資料 — WebApplication + FAQPage + BreadcrumbList
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${canonicalUrl}#app`,
      name: siteTitle,
      alternateName: "教師回應訊息建議小幫手",
      description: siteDescription,
      url: canonicalUrl,
      image: siteImage,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      inLanguage: "zh-Hant-TW",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "TWD" },
      creator: {
        "@type": "Person",
        name: "阿凱老師",
        url: "https://cagoooo.github.io/Akai/",
        affiliation: {
          "@type": "EducationalOrganization",
          name: "桃園市龍潭區石門國民小學",
          alternateName: "Shih Men Elementary School",
          url: "https://www.smes.tyc.edu.tw/",
        },
      },
      audience: {
        "@type": "EducationalAudience",
        educationalRole: "teacher",
      },
      subjectOf: [
        { "@type": "Article", url: "https://cagoooo.github.io/Akai/blog/teacher-reply-89-pro-parent-message/" },
        { "@type": "WebPage", url: "https://cagoooo.github.io/Akai/tool/89/" },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${canonicalUrl}#faq`,
      mainEntity: MESSAGE_FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "阿凱老師教育科技創新專區", item: "https://cagoooo.github.io/Akai/" },
        { "@type": "ListItem", position: 2, name: siteTitle, item: canonicalUrl },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-Hant"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      // SKY_SCRIPT 會在畫面出現前補上 data-sky，屬於預期中的差異
      suppressHydrationWarning
    >
      <head>
        <script
          // 安全：固定字串常數，沒有外來輸入；要在登入程式之前跑，所以放 head 最前面
          dangerouslySetInnerHTML={{ __html: INAPP_BROWSER_ESCAPE_SCRIPT }}
        />
        <script
          // 安全：固定字串常數；先決定天色，避免畫面出現後才變色
          dangerouslySetInnerHTML={{ __html: SKY_SCRIPT }}
        />
        {/* 霞鶩文楷：只用在標題與信紙。中文字型已依常用字切片，瀏覽器只下載用到的部分 */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@400;700&display=swap"
        />
        <script
          type="application/ld+json"
          // 安全：jsonLd 是上面靜態定義的常數，沒有外來輸入
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`flex flex-col min-h-screen font-sans antialiased bg-background`}>
        {children}
        <Toaster />
        <FloatingAdButton />
        <ServiceWorkerRegister />
        <InstallPrompt />
        <AdminAccessButton />
        <SiteFooter />
      </body>
    </html>
  );
}
