import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { notifyLine } from "../lib/line-notify.js";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** 攔下要送給 LINE 的內容，不會真的發送 */
async function sentBy(event) {
  let body;
  globalThis.fetch = async (_url, init) => {
    body = init.body;
    return { ok: true };
  };
  await notifyLine(event, "test-token", "test-user");
  return body;
}

test("AI 失敗通知只有情境和錯誤原因，就算誤傳家長訊息也不會送出去", async () => {
  const body = await sentBy({
    kind: "ai_error",
    scenario: "Child Injury",
    errorMessage: "503 overloaded",
    parentMessage: "這是虛構的家長訊息",
    reply: "這是虛構的回覆",
  });
  assert.ok(!body.includes("虛構"));
  const rows = JSON.parse(body).messages[0].contents.body.contents
    .filter((c) => c.type === "box")
    .map((c) => c.contents.map((t) => t.text));
  assert.deepEqual(rows, [
    ["情境", "Child Injury"],
    ["錯誤訊息", "503 overloaded"],
  ]);
});

test("LINE 停用時不發送", async () => {
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    return { ok: true };
  };
  await notifyLine({ kind: "validation_error", errorMessage: "x" }, "DISABLED", "test-user");
  assert.equal(called, false);
});
