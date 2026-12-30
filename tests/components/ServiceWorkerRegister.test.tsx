import { render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const toast = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));

/** 模擬 Safari：安裝完成的通知送到時，新的 Service Worker 已經接手 */
async function openPage({ hadController }: { hadController: boolean }) {
  const worker = Object.assign(new EventTarget(), { state: "installing" });
  const reg = Object.assign(new EventTarget(), { installing: worker });
  const container = {
    controller: hadController ? {} : null,
    register: vi.fn().mockResolvedValue(reg),
  };
  Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: container });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => ({ version: "a" }) }));
  vi.stubEnv("NODE_ENV", "production");
  vi.resetModules();
  const { ServiceWorkerRegister } = await import("@/components/ServiceWorkerRegister");
  const onUpdateFound = vi.spyOn(reg, "addEventListener");
  render(<ServiceWorkerRegister />);
  await waitFor(() => expect(onUpdateFound).toHaveBeenCalled());

  reg.dispatchEvent(new Event("updatefound"));
  container.controller = {};
  worker.state = "installed";
  worker.dispatchEvent(new Event("statechange"));
}

afterEach(() => {
  toast.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, "serviceWorker");
});

describe("更新通知", () => {
  it("第一次來的訪客不會看到「有新版本可用」", async () => {
    await openPage({ hadController: false });
    expect(toast).not.toHaveBeenCalled();
  });

  it("本來就有舊版在，裝好新版才通知一次", async () => {
    await openPage({ hadController: true });
    expect(toast).toHaveBeenCalledTimes(1);
  });
});
