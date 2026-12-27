import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bootQuestPane, STAGES, type HostToWorker, type WorkerToHost } from "../features/quest";
import { mountQuestEditor, type QuestEditor } from "../features/quest/editor";
import { FakeElement, installFakeDom, type FakeDom } from "./fake-dom";

vi.mock("../features/quest/editor", () => ({ mountQuestEditor: vi.fn(), loadMonaco: vi.fn() }));
vi.mock("../render", () => ({
  CanvasRenderer: class {
    draw(): void {}
  },
}));

vi.mock("../features/quest/worker.ts?worker", () => ({ default: FakeWorker }));

/** Answers each request except the kind in `silentKind`. */
class FakeWorker {
  static created: FakeWorker[] = [];
  static silentKind: HostToWorker["kind"] = "tick";

  terminated = false;
  #listener: (event: { data: WorkerToHost }) => void = () => undefined;
  #silenced: HostToWorker | null = null;

  constructor() {
    FakeWorker.created.push(this);
  }

  addEventListener(type: string, listener: (event: { data: WorkerToHost }) => void): void {
    if (type === "message") this.#listener = listener;
  }

  removeEventListener(): void {}

  terminate(): void {
    this.terminated = true;
  }

  postMessage(message: HostToWorker): void {
    if (message.kind === FakeWorker.silentKind) this.#silenced = message;
    else this.#answer(message);
  }

  answerNow(): void {
    if (this.#silenced !== null) this.#answer(this.#silenced);
  }

  #answer({ id }: HostToWorker): void {
    queueMicrotask(() => {
      this.#listener({ data: { kind: "ok", id } });
    });
  }
}

const mount = vi.mocked(mountQuestEditor);

function fakeEditor(initial: string): QuestEditor & { type(text: string): void } {
  let value = initial;
  const listeners: (() => void)[] = [];
  const setValue = (text: string): void => {
    value = text;
    for (const listener of listeners) listener();
  };
  return {
    getValue: () => value,
    setValue,
    type: setValue,
    onDidChange(listener) {
      listeners.push(listener);
      return { dispose: () => undefined };
    },
    insertAtCursor: () => undefined,
    setRuntimeMarker: () => undefined,
    clearRuntimeMarker: () => undefined,
    dispose: () => undefined,
  };
}

let dom: FakeDom;
let toastEl: FakeElement;

function boot(landOn: "grid" | "stage"): ReturnType<typeof bootQuestPane> {
  return bootQuestPane({
    initialStageId: "first-floor",
    landOn,
    toastEl: toastEl as unknown as HTMLElement,
  });
}

function byId(id: string): FakeElement {
  return dom.document.getElementById(id);
}

function cards(): FakeElement[] {
  const grids = byId("quest-grid-sections").children.map((section) => section.children[1]);
  return grids.flatMap((grid) => grid?.children ?? []);
}

beforeEach(() => {
  vi.useFakeTimers();
  dom = installFakeDom();
  toastEl = new FakeElement();
  mount.mockReset();
  FakeWorker.created = [];
  FakeWorker.silentKind = "tick";
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("quest pane: the editor load", () => {
  it("shows the stage grid while the editor loads", () => {
    mount.mockReturnValue(new Promise(() => undefined));
    void boot("grid");
    expect(byId("quest-grid").classList.contains("flex")).toBe(true);
    expect(cards()).toHaveLength(STAGES.length);
  });

  it("tells the player when the editor does not load, and Run loads it again", async () => {
    mount.mockRejectedValueOnce(new Error("offline"));
    await boot("stage");
    expect(cards()).toHaveLength(STAGES.length);
    expect(byId("quest-result").textContent).toMatch(/editor did not load/);
    expect(toastEl.textContent).toMatch(/editor did not load/);
    expect(byId("quest-run").disabled).toBe(false);

    mount.mockImplementation(({ initialValue }) => Promise.resolve(fakeEditor(initialValue)));
    byId("quest-run").click();
    await vi.runAllTimersAsync();
    expect(mount).toHaveBeenCalledTimes(2);
    expect(byId("quest-result").textContent).toBe("");
    expect(byId("quest-snippets").children).toHaveLength(1);
  });

  it("gives the editor the code of the stage that is open when the load ends", async () => {
    let finish = (): void => undefined;
    let editor: QuestEditor | undefined;
    mount.mockImplementation(
      ({ initialValue }) =>
        new Promise((resolve) => {
          finish = () => {
            editor = fakeEditor(initialValue);
            resolve(editor);
          };
        }),
    );
    const booted = boot("grid");
    cards()[3]?.click();
    expect(byId("quest-result").textContent).toBe("Loading editor…");
    expect(byId("quest-run").disabled).toBe(true);
    finish();
    await booted;
    expect(editor?.getValue()).toBe(STAGES[3]?.starterCode);
    expect(byId("quest-result").textContent).toBe("");
  });
});

describe("quest pane: leaving a stage during its run", () => {
  const settle = (): Promise<unknown> => vi.advanceTimersByTimeAsync(10);

  async function startRun(): Promise<FakeWorker> {
    byId("quest-run").click();
    await settle();
    expect(byId("quest-run").disabled).toBe(true);
    const worker = FakeWorker.created.at(-1);
    if (!worker) throw new Error("the run has no worker");
    return worker;
  }

  beforeEach(async () => {
    Object.assign(dom.document, { baseURI: "https://example.test/" });
    mount.mockImplementation(({ initialValue }) => Promise.resolve(fakeEditor(initialValue)));
    await boot("stage");
  });

  it.each([
    ["a different stage", 1],
    ["the same stage", 0],
  ])("stops the run, and Run works in %s", async (_which, next) => {
    const worker = await startRun();

    byId("quest-back-to-grid").click();
    cards()[next]?.click();
    expect(byId("quest-run").disabled).toBe(false);
    await settle();

    expect(worker.terminated).toBe(true);
    expect(byId("quest-result").textContent).toBe("");
    expect(byId("quest-shaft-idle").hidden).toBe(false);
  });

  it("a run that stops late does not change the next run", async () => {
    FakeWorker.silentKind = "init";
    const left = await startRun();
    byId("quest-back-to-grid").click();
    cards()[1]?.click();
    FakeWorker.silentKind = "tick";
    const next = await startRun();

    left.answerNow();
    await settle();

    expect(left.terminated).toBe(true);
    expect(next.terminated).toBe(false);
    expect(byId("quest-run").disabled).toBe(true);
    expect(byId("quest-result").textContent).toBe("Running…");
    expect(byId("quest-shaft-idle").hidden).toBe(true);
  });

  it("only the newest run draws", async () => {
    const frames: (() => void)[] = [];
    vi.stubGlobal("requestAnimationFrame", (frame: () => void) => frames.push(frame));
    await startRun();
    byId("quest-back-to-grid").click();
    cards()[1]?.click();
    await startRun();
    expect(frames).toHaveLength(2);

    for (const frame of frames.splice(0)) frame();
    expect(frames).toHaveLength(1);
  });
});

describe("quest pane: code that is not saved yet", () => {
  it.each([
    ["the page closes", () => dom.window.dispatchEvent(new Event("pagehide"))],
    [
      "the tab goes to the background",
      () => {
        dom.document.visibilityState = "hidden";
        dom.document.dispatchEvent(new Event("visibilitychange"));
      },
    ],
  ])("is saved when %s", async (_when, leave) => {
    const editor = fakeEditor("");
    mount.mockResolvedValue(editor);
    await boot("stage");
    editor.type("// my code");
    leave();
    expect(dom.storage.get("quest:code:v1:first-floor")).toBe("// my code");
  });
});
