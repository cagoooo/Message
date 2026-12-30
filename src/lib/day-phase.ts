export type DayPhase = "morning" | "noon" | "dusk" | "night";

export function getDayPhase(hour: number): DayPhase {
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 16) return "noon";
  if (hour >= 16 && hour < 19) return "dusk";
  return "night";
}

/** 頁首問候：第一句招呼，第二句讓老師知道不用急 */
export const GREETINGS: Record<DayPhase, { title: string; line: string }> = {
  morning: {
    title: "早安，老師",
    line: "訊息可以一則一則慢慢回，先從這一則開始",
  },
  noon: {
    title: "午安，老師",
    line: "先喝口水，再來看這則訊息",
  },
  dusk: {
    title: "放學了，老師辛苦了",
    line: "忙了一整天，剩下這則我們一起回",
  },
  night: {
    title: "夜深了，老師",
    line: "先把草稿寫好放著，明天早上再傳也可以",
  },
};

export const DEFAULT_GREETING = {
  title: "老師，辛苦了",
  line: "慢慢來，這則訊息我們一起回",
};

/**
 * 放在 <head> 最前面執行：畫面出現前就先決定天色，避免載入後顏色跳一下。
 * 時段切點要和上面的 getDayPhase 一致。
 */
export const SKY_SCRIPT =
  '(function(){try{var h=new Date().getHours();document.documentElement.dataset.sky=h>=5&&h<11?"morning":h>=11&&h<16?"noon":h>=16&&h<19?"dusk":"night"}catch(e){}})();';
