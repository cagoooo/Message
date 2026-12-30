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
const siteDescription = "為親師溝通提供同理心 AI 回覆建議，含 12 種情境、語氣與長度自訂、PWA 離線、OCR 識圖。";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://cagoooo.github.io/Message";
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
  authors: [{ name: "阿凱老師", url: "https://www.smes.tyc.edu.tw/" }],
  creator: "阿凱老師",
  publisher: "桃園市石門國小資訊組",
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

// JSON-LD 結構化資料 — 讓 Google / Bing 能正確分類這是免費教育類 Web App
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: siteTitle,
  alternateName: "教師回應訊息建議小幫手",
  description: siteDescription,
  url: siteUrl,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  inLanguage: "zh-Hant",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "TWD" },
  creator: {
    "@type": "Person",
    name: "阿凱老師",
    affiliation: {
      "@type": "EducationalOrganization",
      name: "桃園市石門國小資訊組",
      url: "https://www.smes.tyc.edu.tw/",
    },
  },
  audience: {
    "@type": "EducationalAudience",
    educationalRole: "teacher",
  },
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
