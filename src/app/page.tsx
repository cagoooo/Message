// src/app/page.tsx
import { ReplyGeneratorForm } from "@/components/ReplyGeneratorForm";

export default function Home() {
  return (
    <main className="relative flex flex-grow flex-col items-stretch pt-5 sm:pt-8 pb-10 px-3 sm:px-6 lg:px-8">
      {/* 精簡首屏：一行標題 + 一句說明，讓工作區直接進入第一屏 */}
      <section className="app-shell mb-5 sm:mb-7 animate-fade-up">
        <p className="inline-flex items-center gap-2 text-sm font-bold text-primary">
          <span className="inline-block h-2 w-2 rounded-full bg-accent" aria-hidden />
          AI · 親師溝通好夥伴
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.2] text-foreground">
          把<span className="text-primary">家長的話</span>，變成你<span className="text-accent">想說的回覆</span>
        </h1>
        <p className="mt-3 max-w-2xl text-base sm:text-lg text-foreground/75 leading-relaxed">
          選情境、貼訊息、調語氣與長度，小幫手幫你寫出有同理心又專業的回覆。
        </p>
      </section>

      <ReplyGeneratorForm />
    </main>
  );
}
