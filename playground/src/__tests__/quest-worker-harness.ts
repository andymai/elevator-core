import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { vi } from "vitest";
import type { HostToWorker, WorkerToHost } from "../features/quest";

type MessageListener = (event: { data: unknown }) => void;

const workerListeners: MessageListener[] = [];
let active: InProcessWorker | null = null;

/**
 * Runs `worker.ts` against the real wasm package in the test process.
 * `worker.ts` keeps one sim in module state, so run one stage at a time.
 */
export class InProcessWorker {
  static created: InProcessWorker[] = [];

  terminated = false;
  readonly #listeners: MessageListener[] = [];

  constructor() {
    // eslint-disable-next-line @typescript-eslint/no-this-alias -- the worker scope answers the newest host
    active = this;
    InProcessWorker.created.push(this);
  }

  addEventListener(type: string, listener: MessageListener): void {
    if (type === "message") this.#listeners.push(listener);
  }

  removeEventListener(): void {}

  terminate(): void {
    this.terminated = true;
  }

  postMessage(message: HostToWorker): void {
    const data = structuredClone(message);
    void import("../features/quest/worker").then(() => {
      for (const listener of workerListeners) listener({ data });
    });
  }

  receive(message: WorkerToHost): void {
    if (this.terminated) return;
    const data = structuredClone(message);
    for (const listener of this.#listeners) listener({ data });
  }
}

export function installWorkerGlobals(): void {
  vi.stubGlobal("document", { baseURI: new URL("../../public/", import.meta.url).href });
  vi.stubGlobal("fetch", async (url: string) => {
    const bytes = await readFile(fileURLToPath(url));
    return new Response(bytes, { headers: { "Content-Type": "application/wasm" } });
  });
  vi.stubGlobal("self", {
    addEventListener(type: string, listener: MessageListener): void {
      if (type === "message") workerListeners.push(listener);
    },
    postMessage(message: WorkerToHost): void {
      active?.receive(message);
    },
  });
}
