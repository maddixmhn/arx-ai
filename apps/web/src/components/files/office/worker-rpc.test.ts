import { expect, it, vi } from "vite-plus/test";
import { serveWorker } from "./worker-rpc";

it("only dispatches methods owned by the worker", async () => {
  const reply = vi.fn();
  const worker = Object.assign(new EventTarget(), { postMessage: reply });
  vi.stubGlobal("self", worker);
  try {
    serveWorker<{ read: { input: string; output: string } }>({ read: (input) => input });
    for (const method of ["constructor", "toString", "read"]) {
      worker.dispatchEvent(new MessageEvent("message", { data: { id: 1, method, input: "ok" } }));
    }
    await vi.waitFor(() => expect(reply).toHaveBeenCalledTimes(3));
    expect(reply.mock.calls.map(([response]) => response.ok)).toEqual([false, false, true]);
    expect(reply.mock.calls[0]?.[0].message).toBe("Unknown method constructor");
  } finally {
    vi.unstubAllGlobals();
  }
});
