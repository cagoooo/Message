/**
 * 「給老師的小紙條」：選好情境、還沒產生回覆時，寫在信紙上的內容。
 * comfort 是先安撫老師的一句話，points 是這種情境回覆時容易漏掉的重點。
 * key 必須和 constants.ts 的 SCENARIOS value 一致（有測試把關）。
 */
export interface ScenarioNote {
  comfort: string;
  points: [string, string, string];
}

export const SCENARIO_NOTES: Record<string, ScenarioNote> = {
  "Child Injury": {
    comfort: "孩子受傷，你一定也很心疼",
    points: ["先說孩子現在的狀況", "再說當時怎麼處理、誰陪著他", "約好後續觀察和聯絡的時間"],
  },
  "Serious Conflict": {
    comfort: "夾在兩邊中間最難受，你不用當場判定誰對誰錯",
    points: ["只寫你確定看到、查到的事", "不提另一位孩子的姓名", "說明接下來怎麼了解、什麼時候回報"],
  },
  "Irrational Message": {
    comfort: "對方的情緒，不等於你做得不好",
    points: ["先回應他的擔心，不回應指責", "把事實和下一步寫短、寫清楚", "需要時請主任或輔導室一起處理"],
  },
  "Academic Concern": {
    comfort: "會來問功課的家長，是想和你站在同一邊",
    points: ["先說孩子做得到的地方", "再說一個最需要加強的重點", "給家裡一件做得到的小事"],
  },
  "Behavioral Issue": {
    comfort: "談行為很容易被聽成責備，慢慢說就好",
    points: ["描述發生的行為，不替孩子貼標籤", "說說你在學校怎麼陪他調整", "邀請家長分享在家的觀察"],
  },
  "Positive Feedback": {
    comfort: "收到謝謝的這一刻，請好好收下",
    points: ["真心道謝就很好", "提一個孩子最近的亮點", "邀請家長繼續一起鼓勵孩子"],
  },
  "Request for Meeting": {
    comfort: "想見面，多半是想把話說清楚",
    points: ["給兩三個你方便的時段", "先問想聊什麼，彼此好準備", "說明地點和會一起參加的人"],
  },
  "Missed Homework/Assignment": {
    comfort: "追作業真的很耗力氣，辛苦了",
    points: ["寫清楚缺哪幾項、什麼時候補", "先問孩子有沒有遇到困難", "約定一個簡單的提醒方法"],
  },
  "Upcoming Event Inquiry": {
    comfort: "這一則比較輕鬆，把資訊寫齊就完成了",
    points: ["時間、地點、要帶的東西", "報名或回條的截止日", "還不確定的，先說會再確認"],
  },
  "Health Concern": {
    comfort: "你把孩子的身體放在心上，家長感受得到",
    points: ["確認症狀、用藥和過敏", "說明在學校會怎麼留意", "需要時請護理師一起協助"],
  },
  "General Inquiry": {
    comfort: "簡單的問題，簡單回就很好",
    points: ["直接回答他問的那件事", "補上家長可能接著會問的", "留下方便聯絡的時間"],
  },
  Other: {
    comfort: "說不上是哪一種，也沒有關係",
    points: ["多寫一點前因後果", "寫下你希望家長知道的事", "不方便提的事，也可以註明"],
  },
};

export const DEFAULT_NOTE: ScenarioNote = {
  comfort: "先不急著回，看完訊息喝口水也很好",
  points: ["把家長的訊息貼進來", "選一個最接近的狀況", "其他的交給小幫手先起草"],
};
