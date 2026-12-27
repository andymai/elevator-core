import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bootQuestPane, STAGES } from "../features/quest";
import { mountQuestEditor, type QuestEditor } from "../features/quest/editor";
import { FakeElement, installFakeDom, type FakeDom } from "./fake-dom";

vi.mock("../features/quest/editor", () => ({ mountQuestEditor: vi.fn(), loadMonaco: vi.fn() }));
vi.mock("../render", () => ({
  CanvasRenderer: class {
    draw(): void {}
  },
}));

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
    finish();
    await booted;
    expect(editor?.getValue()).toBe(STAGES[3]?.starterCode);
    expect(byId("quest-result").textContent).toBe("");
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
